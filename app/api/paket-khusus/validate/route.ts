import { NextRequest, NextResponse } from 'next/server';
import { getGoogleAccessToken, getGoogleConfig } from '@/lib/googleApi';
import { validateSpecialPackageInSheet } from '@/lib/specialPackage';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

export async function POST(req: NextRequest) {
  const config = getGoogleConfig();
  if (!config) {
    return NextResponse.json(
      { valid: false, message: 'Konfigurasi Google Spreadsheet belum tersedia di server.' },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as { code?: string };
    const token = await getGoogleAccessToken(config, SCOPES);
    const result = await validateSpecialPackageInSheet(config, token, body.code || '');
    return NextResponse.json(result);
  } catch (err) {
    console.error('[api/paket-khusus/validate] Error:', err);
    return NextResponse.json(
      { valid: false, message: 'Gagal mengecek kode paket khusus. Pastikan tab Paket Khusus dapat diakses.' },
      { status: 500 }
    );
  }
}
