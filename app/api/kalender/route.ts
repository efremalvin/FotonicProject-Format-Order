import { NextResponse } from 'next/server';
import {
  ensureOrderSheetsExist,
  getGoogleAccessToken,
  getGoogleConfig,
  getSheetRows,
  normalizeExpiryDate,
} from '@/lib/googleApi';

export const dynamic = 'force-dynamic';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export interface CalendarScheduleItem {
  bookingId: string;
  date: string;
  startDate: string;
  endDate?: string;
  time: string;
  type: 'foto' | 'sewa' | 'libur';
  label: string;
}

const MONTH_MAP: Record<string, string> = {
  jan: '01', januari: '01', january: '01',
  feb: '02', februari: '02', february: '02', peb: '02',
  mar: '03', maret: '03', march: '03',
  apr: '04', april: '04',
  mei: '05', may: '05',
  jun: '06', juni: '06', june: '06',
  jul: '07', juli: '07', july: '07',
  agu: '08', ags: '08', aug: '08', agustus: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  okt: '10', oct: '10', oktober: '10', october: '10',
  nov: '11', nop: '11', november: '11',
  des: '12', dec: '12', desember: '12', december: '12',
};

function normalizeSheetDate(raw: string | undefined): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const isoFromExpiry = normalizeExpiryDate(s);
  if (isoFromExpiry) return isoFromExpiry;

  // Handle "05 Des 2026" / "5 Desember 2026" / "05-Dec-2026"
  const textMatch = s.match(/^(\d{1,2})[\s/-]+([A-Za-z]+)[\s,/-]+(\d{4})$/);
  if (textMatch) {
    const day = textMatch[1].padStart(2, '0');
    const month = MONTH_MAP[textMatch[2].toLowerCase()];
    const year = textMatch[3];
    if (month) return `${year}-${month}-${day}`;
  }

  // Handle Google Sheets serial number
  const num = Number(s.replace(',', '.'));
  if (Number.isFinite(num) && num > 40000 && num < 70000) {
    const utcMs = Math.round((num - 25569) * 86400 * 1000);
    return new Date(utcMs).toISOString().slice(0, 10);
  }
  return '';
}

function normalizeSheetTime(raw: string | undefined, fallback: string): string {
  const s = String(raw || '').trim();
  if (!s) return fallback;
  const timeMatch = s.match(/(\d{1,2})[:.](\d{2})/);
  if (timeMatch) {
    return `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`;
  }
  const num = Number(s.replace(',', '.'));
  if (Number.isFinite(num) && num >= 0 && num < 1) {
    const totalMinutes = Math.round(num * 24 * 60);
    const hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  return fallback;
}

function addDaysIso(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export async function GET() {
  const config = getGoogleConfig();
  if (!config) {
    return NextResponse.json({ ok: true, items: [] });
  }

  try {
    const token = await getGoogleAccessToken(config, SCOPES);
    await ensureOrderSheetsExist(config, token);

    const [fotoRows, sewaRows, liburRows] = await Promise.all([
      getSheetRows(config, token, 'Jasa Foto'),
      getSheetRows(config, token, 'Sewa Kamera'),
      getSheetRows(config, token, 'Hari Libur'),
    ]);

    const items: CalendarScheduleItem[] = [];
    const activeStatuses = new Set(['pending', 'dp', 'confirmed', 'lunas']);

    // 1. Jasa Foto (Tanggal Sesi = col I / idx 8, Jam Mulai = col J / idx 9, Paket = col G / idx 6, Status = col Q / idx 16)
    for (let i = 1; i < fotoRows.length; i++) {
      const r = fotoRows[i];
      if (!r || !r[0]) continue;
      const status = String(r[16] || 'Pending').trim();
      if (!activeStatuses.has(status.toLowerCase())) continue;
      const date = normalizeSheetDate(r[8]);
      if (!date) continue;
      const time = normalizeSheetTime(r[9], '09:00');
      const paket = String(r[6] || 'Jasa Foto').trim();
      items.push({
        bookingId: `foto-${i}`,
        date,
        startDate: date,
        endDate: date,
        time: `${time} WIB`,
        type: 'foto',
        label: `Jasa Foto · ${paket}`,
      });
    }

    // 2. Sewa Kamera (Tgl Ambil = col J / idx 9, Jam Ambil = col K / idx 10, Tgl Kembali = col L / idx 11, Jam Kembali = col M / idx 12, Paket = col G / idx 6, Status = col R / idx 17)
    for (let i = 1; i < sewaRows.length; i++) {
      const r = sewaRows[i];
      if (!r || !r[0]) continue;
      const status = String(r[17] || 'Pending').trim();
      if (!activeStatuses.has(status.toLowerCase())) continue;
      const startDate = normalizeSheetDate(r[9]);
      if (!startDate) continue;
      const endDate = normalizeSheetDate(r[11]) || startDate;
      const safeEndDate = endDate >= startDate ? endDate : startDate;
      const timeStart = normalizeSheetTime(r[10], '08:00');
      const timeEnd = normalizeSheetTime(r[12], timeStart);
      const paket = String(r[6] || 'Sewa Kamera').trim();

      let cursor = startDate;
      let guard = 0;
      while (cursor <= safeEndDate && guard < 31) {
        const timeLabel =
          startDate === safeEndDate
            ? `${timeStart} – ${timeEnd} WIB`
            : cursor === startDate
              ? `Ambil ${timeStart} WIB (s/d ${safeEndDate})`
              : cursor === safeEndDate
                ? `Kembali ${timeEnd} WIB`
                : `Unit Terpakai (${startDate} s/d ${safeEndDate})`;

        items.push({
          bookingId: `sewa-${i}`,
          date: cursor,
          startDate,
          endDate: safeEndDate,
          time: timeLabel,
          type: 'sewa',
          label: `Sewa Kamera · ${paket}`,
        });
        cursor = addDaysIso(cursor, 1);
        guard++;
      }
    }

    // 3. Hari Libur (Tanggal Mulai = col A / idx 0, Tanggal Selesai = col B / idx 1, Aktif = col C / idx 2, Keterangan = col D / idx 3, Layanan = col E / idx 4)
    for (let i = 1; i < liburRows.length; i++) {
      const r = liburRows[i];
      const active = String(r[2] || '').trim().toLowerCase();
      if (active !== 'ya' && active !== 'aktif' && active !== 'true') continue;
      const startDate = normalizeSheetDate(r[0]);
      if (!startDate) continue;
      const endDate = normalizeSheetDate(r[1]) || startDate;
      const safeEndDate = endDate >= startDate ? endDate : startDate;
      const rawKet = String(r[3] || '').trim();
      const ket =
        !rawKet || rawKet.toLowerCase() === 'semua'
          ? 'Libur (Jasa Foto & Sewa Kamera)'
          : rawKet;
      const scope = String(r[4] || 'Semua').trim();
      const scopeLabel =
        scope.toLowerCase() === 'semua'
          ? 'Libur (Jasa Foto & Sewa Kamera)'
          : `Libur ${scope}`;

      let cursor = startDate;
      let guard = 0;
      while (cursor <= safeEndDate && guard < 60) {
        const rangeText = startDate === safeEndDate ? 'Seharian' : `${startDate} s/d ${safeEndDate}`;
        const timeText = ket === scopeLabel ? rangeText : `${scopeLabel} · ${rangeText}`;
        items.push({
          bookingId: `libur-${i}`,
          date: cursor,
          startDate,
          endDate: safeEndDate,
          time: timeText,
          type: 'libur',
          label: ket,
        });
        cursor = addDaysIso(cursor, 1);
        guard++;
      }
    }

    return NextResponse.json({ ok: true, items });
  } catch (err) {
    console.error('[api/kalender] Error:', err);
    return NextResponse.json({ ok: false, items: [], error: 'Gagal memuat jadwal kalender' }, { status: 500 });
  }
}
