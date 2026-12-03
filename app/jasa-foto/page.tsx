'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, X, ArrowRight, Calendar, Clock, MapPin, Palette, KeyRound } from 'lucide-react';
import { FOTO_CATEGORIES, FOTO_PACKAGES, FOTO_BOOKING_RULES, FotoPackage } from '@/data/fotoPricelist';
import { formatRupiah } from '@/lib/whatsapp';
import { validateSpecialPackageCode } from '@/lib/googleSheets';

export default function JasaFotoCatalogPage() {
  const router = useRouter();
  const [activeCategoryId, setActiveCategoryId] = useState<(typeof FOTO_CATEGORIES)[number]['id'] | null>(null);
  const [selectedPkgId, setSelectedPkgId] = useState<string>('');

  // Special package state inside modal
  const [specialCodeInput, setSpecialCodeInput] = useState('');
  const [specialPkg, setSpecialPkg] = useState<FotoPackage | null>(null);
  const [specialCode, setSpecialCode] = useState('');
  const [specialLoading, setSpecialLoading] = useState(false);
  const [specialError, setSpecialError] = useState<string | null>(null);

  const activeCategory = FOTO_CATEGORIES.find((c) => c.id === activeCategoryId) || null;
  const categoryPackages = FOTO_PACKAGES.filter((p) => p.category === activeCategoryId);
  const activeModalPkg =
    activeCategoryId === 'Paket Khusus'
      ? specialPkg
      : categoryPackages.find((p) => p.id === selectedPkgId) || null;

  const openModal = (catId: (typeof FOTO_CATEGORIES)[number]['id']) => {
    setActiveCategoryId(catId);
    setSpecialCodeInput('');
    setSpecialPkg(null);
    setSpecialCode('');
    setSpecialError(null);
    if (catId !== 'Paket Khusus') {
      const first = FOTO_PACKAGES.find((p) => p.category === catId && p.recommended) ||
        FOTO_PACKAGES.find((p) => p.category === catId);
      setSelectedPkgId(first?.id || '');
    } else {
      setSelectedPkgId('');
    }
  };

  const handleCheckSpecial = async () => {
    if (!specialCodeInput.trim()) {
      setSpecialError('Masukkan kode paket khusus terlebih dahulu.');
      return;
    }
    setSpecialLoading(true);
    setSpecialError(null);
    const res = await validateSpecialPackageCode(specialCodeInput.trim());
    setSpecialLoading(false);
    if (res.valid && res.package && res.code) {
      setSpecialPkg(res.package);
      setSpecialCode(res.code);
      setSpecialError(null);
    } else {
      setSpecialPkg(null);
      setSpecialCode('');
      setSpecialError(res.message || 'Kode paket khusus tidak ditemukan.');
    }
  };

  const handleProceed = () => {
    if (!activeCategoryId || !activeModalPkg) return;
    const params = new URLSearchParams({ kategori: activeCategoryId });
    if (activeCategoryId === 'Paket Khusus') {
      params.set('kode', specialCode);
    } else {
      params.set('paket', activeModalPkg.id);
    }
    router.push(`/jasa-foto/order?${params.toString()}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Header Page (Gold Theme) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Fotonic · Jasa Foto &amp; Video</p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl leading-[1.1] text-white">
            Katalog layanan<br />jasa foto
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Pilih kategori sesi foto di bawah untuk melihat detail paket, memilih durasi/varian, lalu lanjut mengisi formulir pemesanan.
          </p>
        </div>

        <Link
          href="/kalender"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-gold/40 bg-gold/10 text-gold-light text-xs font-semibold hover:bg-gold/20 transition self-start sm:self-end shrink-0"
        >
          <Calendar className="w-4 h-4" />
          <span>Cek Jadwal Terisi</span>
        </Link>
      </div>

      {/* Catalog Grid with Supporting Photos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {FOTO_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => openModal(cat.id)}
            className="group text-left bg-stone-900/80 border border-stone-800 hover:border-gold/60 rounded-lg overflow-hidden transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-950 border-b border-stone-800">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-stone-950/85 border border-gold/40 text-gold-light">
                  {cat.id === 'Paket Khusus' ? 'Kode Khusus' : 'Jasa Foto'}
                </span>
              </div>

              <div className="p-4 space-y-1.5">
                <h2 className="font-display text-xl text-white group-hover:text-gold-light transition-colors">
                  {cat.title}
                </h2>
                <p className="text-xs text-stone-400 leading-relaxed">{cat.summary}</p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-3 border-t border-white/5 flex items-center justify-between gap-2">
              <div>
                <span className="block text-[10px] text-stone-400">
                  {cat.startingPrice > 0 ? 'Mulai dari' : 'Akses via'}
                </span>
                <span className="font-mono font-extrabold text-sm text-gold">
                  {cat.startingPrice > 0 ? formatRupiah(cat.startingPrice) : 'Kode Paket'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-gold/15 border border-gold/40 text-gold-light text-xs font-bold group-hover:bg-gold group-hover:text-stone-950 transition">
                <span>{cat.id === 'Paket Khusus' ? 'Isi Kode' : 'Pilih Paket'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Booking Rules */}
      <div className="mt-8 bg-stone-900/60 border border-stone-800 rounded-lg p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gold mb-3">
          Ketentuan Layanan Jasa Foto
        </h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-stone-300">
          {FOTO_BOOKING_RULES.terms.map((t, idx) => (
            <li key={idx} className="p-2.5 rounded-md bg-stone-950/70 border border-stone-800 flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
              <span className="leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Popup Detail Modal to Pick Package or Special Code */}
      {activeCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveCategoryId(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-stone-950 border border-gold/40 rounded-t-xl sm:rounded-xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 sm:h-48 w-full bg-stone-900 shrink-0">
              <Image src={activeCategory.image} alt={activeCategory.title} fill className="object-cover" />
              <button
                type="button"
                onClick={() => setActiveCategoryId(null)}
                aria-label="Tutup popup"
                className="absolute top-3 right-3 size-8 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gold font-semibold">Kategori Layanan</p>
                <h2 className="font-display text-2xl text-white mt-0.5">{activeCategory.title}</h2>
                <p className="text-xs text-stone-400 mt-1">{activeCategory.subtitle}</p>
              </div>

              {activeCategoryId === 'Paket Khusus' ? (
                <div className="space-y-3">
                  <label className="block text-[11px] font-semibold text-stone-300 uppercase tracking-wider">
                    Masukkan Kode Paket Khusus <span className="text-rose-400">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={specialCodeInput}
                      onChange={(e) => {
                        setSpecialCodeInput(e.target.value.toUpperCase());
                        if (specialError) setSpecialError(null);
                      }}
                      placeholder="Contoh: VIPWISUDA"
                      className="flex-1 min-w-0 px-3 py-2 bg-stone-900 border border-stone-800 rounded-md text-xs sm:text-sm text-white uppercase placeholder:normal-case focus:outline-none focus:border-gold"
                    />
                    <button
                      type="button"
                      disabled={specialLoading || !specialCodeInput.trim()}
                      onClick={handleCheckSpecial}
                      className="px-4 py-2 rounded-md bg-gold hover:brightness-105 text-stone-950 font-bold text-xs disabled:opacity-40 shrink-0"
                    >
                      {specialLoading ? 'Mengecek...' : 'Cek Paket'}
                    </button>
                  </div>
                  {specialError && <p className="text-xs text-rose-400">{specialError}</p>}

                  {specialPkg && (
                    <div className="p-3.5 rounded-md border border-gold bg-gold/10 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-gold" />
                          {specialPkg.name}
                        </span>
                        <span className="font-mono font-extrabold text-sm text-gold-light">
                          {formatRupiah(specialPkg.price)}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-300">{specialPkg.description}</p>
                      <div className="flex flex-wrap gap-2 text-[10px] text-stone-300 pt-1">
                        <span>⏱ {specialPkg.duration}</span>
                        <span>📍 {specialPkg.spots}</span>
                        <span>🎨 Edit {specialPkg.editedPhotos} Foto</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-stone-300 uppercase tracking-wider">
                    Pilih Varian Paket <span className="text-rose-400">*</span>
                  </label>
                  {categoryPackages.map((pkg) => {
                    const isSelected = pkg.id === selectedPkgId;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => setSelectedPkgId(pkg.id)}
                        className={`p-3 rounded-md border cursor-pointer transition ${
                          isSelected
                            ? 'border-gold bg-gold/10 ring-1 ring-gold/40'
                            : 'border-stone-800 bg-stone-900/60 hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-gold bg-gold' : 'border-stone-600'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 text-stone-950 stroke-[3]" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs sm:text-sm text-white">{pkg.name}</span>
                                {pkg.badge && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-gold/15 border border-gold/30 text-gold-light">
                                    {pkg.badge}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-2 text-[10px] text-stone-300 mt-1">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-gold" /> {pkg.duration}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-gold" /> {pkg.spots}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Palette className="w-3 h-3 text-gold" /> Edit {pkg.editedPhotos} Foto
                                </span>
                              </div>
                              <p className="text-[11px] text-stone-400 mt-1">{pkg.description}</p>
                            </div>
                          </div>
                          <span className="font-mono font-extrabold text-xs sm:text-sm text-gold shrink-0">
                            {formatRupiah(pkg.price)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Footer CTA */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] text-stone-400">Paket Terpilih</span>
                  <span className="font-mono font-extrabold text-base text-gold-light">
                    {activeModalPkg ? formatRupiah(activeModalPkg.price) : 'Rp 0'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!activeModalPkg}
                  onClick={handleProceed}
                  className="px-5 py-2.5 rounded-md bg-gold hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed text-stone-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 transition"
                >
                  <span>Lanjut Isi Data &amp; Pesan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
