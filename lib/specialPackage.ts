import { FotoPackage } from '@/data/fotoPricelist';
import {
  GoogleConfig,
  ensureOrderSheetsExist,
  getSheetRows,
  getTodayWib,
  normalizeExpiryDate,
  parseIndoNumber,
  updateSheetRange,
} from './googleApi';

export interface SpecialPackageResult {
  valid: boolean;
  code?: string;
  package?: FotoPackage;
  rowNumber?: number;
  currentUsedCount?: number;
  message?: string;
}

export async function validateSpecialPackageInSheet(
  config: GoogleConfig,
  token: string,
  rawCode: string
): Promise<SpecialPackageResult> {
  const cleanCode = String(rawCode || '').trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, message: 'Masukkan kode paket khusus terlebih dahulu.' };
  }

  await ensureOrderSheetsExist(config, token);
  const rows = await getSheetRows(config, token, 'Paket Khusus');

  let matchedRow: string[] | null = null;
  let matchedRowNum = -1;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[0]) continue;
    if (String(row[0]).trim().toUpperCase() === cleanCode) {
      matchedRow = row;
      matchedRowNum = i + 1;
      break;
    }
  }

  if (!matchedRow) {
    return { valid: false, message: `Kode paket "${cleanCode}" tidak ditemukan.` };
  }

  const active = String(matchedRow[1] || '').trim().toLowerCase();
  if (active !== 'ya' && active !== 'aktif' && active !== 'true' && active !== 'yes') {
    return { valid: false, message: `Paket khusus "${cleanCode}" sedang tidak aktif.` };
  }

  const expiry = normalizeExpiryDate(matchedRow[10]);
  if (expiry) {
    const todayWib = getTodayWib();
    if (todayWib > expiry) {
      return { valid: false, message: `Paket khusus "${cleanCode}" sudah melewati masa berlaku (${matchedRow[10]}).` };
    }
  }

  const quota = parseIndoNumber(matchedRow[11]);
  const usedCount = parseIndoNumber(matchedRow[12]);
  if (quota > 0 && usedCount >= quota) {
    return { valid: false, message: `Kuota pemakaian paket khusus "${cleanCode}" sudah habis.` };
  }

  const name = String(matchedRow[2] || '').trim();
  const price = parseIndoNumber(matchedRow[3]);
  const duration = String(matchedRow[4] || '60 Menit').trim();
  const spots = String(matchedRow[5] || '1 Spot Foto').trim();
  const editedPhotos = parseIndoNumber(matchedRow[6]);
  const includesRaw = String(matchedRow[7] || 'All Files RAW & JPG via Google Drive').trim();
  const includes = includesRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const description = String(matchedRow[8] || `Paket khusus berdasarkan kode ${cleanCode}.`).trim();
  const badge = String(matchedRow[9] || 'Paket Khusus').trim();

  if (!name || price <= 0) {
    return { valid: false, message: `Detail paket "${cleanCode}" di Spreadsheet belum lengkap.` };
  }

  const pkg: FotoPackage = {
    id: `khusus-${cleanCode.toLowerCase()}`,
    name,
    category: 'Paket Khusus',
    price,
    duration,
    durationMinutes: 60,
    spots,
    editedPhotos,
    includes: includes.length > 0 ? includes : ['All Files RAW & JPG via Google Drive'],
    description,
    badge: badge || undefined,
  };

  return {
    valid: true,
    code: cleanCode,
    package: pkg,
    rowNumber: matchedRowNum,
    currentUsedCount: usedCount,
  };
}

export async function incrementSpecialPackageUsage(
  config: GoogleConfig,
  token: string,
  rowNumber: number,
  currentUsedCount: number
): Promise<void> {
  if (rowNumber < 2) return;
  await updateSheetRange(config, token, 'Paket Khusus', `M${rowNumber}`, [[currentUsedCount + 1]]);
}
