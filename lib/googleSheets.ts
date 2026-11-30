export type OrderStatus = 'Pending' | 'DP' | 'Confirmed' | 'Lunas' | 'Selesai' | 'Batal';

export interface SewaOrderPayload {
  type: 'sewa';
  status?: OrderStatus;
  nama: string;
  whatsapp: string;
  instagram: string;
  alamatDomisili: string;
  paketId?: string;
  paketNama: string;
  detailUnit: string;
  durasiTipe: string;
  tanggalAmbil: string;
  jamAmbil: string;
  tanggalKembali: string;
  jamKembali: string;
  opsiPengantaran: string;
  jaminanIdentitas: string;
  subtotalTarif?: number;
  kodePromo?: string;
  potonganPromo?: number;
  tarifTotal: number;
  skemaBayar: string;
}

export interface FotoOrderPayload {
  type: 'foto';
  status?: OrderStatus;
  nama: string;
  whatsapp: string;
  kampus: string;
  paketId?: string;
  specialPackageCode?: string;
  paketKategori: string;
  paketNama: string;
  addOnsText: string;
  tanggalSesi: string;
  jamSesi: string;
  lokasiTipe: string;
  lokasiDetail: string;
  jumlahOrang: string;
  catatanKhusus: string;
  subtotalHarga?: number;
  kodePromo?: string;
  potonganPromo?: number;
  totalHarga: number;
  skemaBayar: string;
}

export interface PromoValidationRequest {
  code: string;
  serviceType: 'sewa' | 'foto';
  packageId: string;
  packageName: string;
  packageCategory: string;
  subtotal: number;
}

export interface PromoValidationResponse {
  valid: boolean;
  code?: string;
  discountAmount?: number;
  discountLabel?: string;
  description?: string;
  message?: string;
}

export async function validatePromoCode(payload: PromoValidationRequest): Promise<PromoValidationResponse> {
  try {
    const res = await fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as PromoValidationResponse;
    return data;
  } catch {
    return { valid: false, message: 'Gagal memvalidasi kode promo. Coba lagi.' };
  }
}

export interface SpecialPackageValidationResponse {
  valid: boolean;
  code?: string;
  package?: {
    id: string;
    name: string;
    category: 'Paket Khusus';
    price: number;
    duration: string;
    durationMinutes: number;
    spots: string;
    editedPhotos: number;
    includes: string[];
    description: string;
    badge?: string;
  };
  message?: string;
}

export async function validateSpecialPackageCode(code: string): Promise<SpecialPackageValidationResponse> {
  try {
    const res = await fetch('/api/paket-khusus/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    return (await res.json()) as SpecialPackageValidationResponse;
  } catch {
    return { valid: false, message: 'Gagal memvalidasi kode paket khusus. Coba lagi.' };
  }
}

export type OrderSyncPayload = SewaOrderPayload | FotoOrderPayload;

/**
 * Mengirim pesanan ke API internal (/api/orders) yang mencatat ke Google Sheets & Google Calendar.
 * Didesain non-blocking dengan timeout singkat agar tidak menghambat pembukaan WhatsApp.
 */
export async function submitOrderToSheet(payload: OrderSyncPayload): Promise<{ ok: boolean; orderId?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { ok?: boolean; orderId?: string };
    return { ok: Boolean(data.ok), orderId: data.orderId };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
