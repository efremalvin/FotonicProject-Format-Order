'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, X, Plus, Minus, ArrowRight, ShieldAlert, Calendar } from 'lucide-react';
import { KAMERA_PACKAGES, STANDARD_ACCESSORIES, RENTAL_RULES, KameraPackage } from '@/data/kameraCatalog';
import { formatRupiah } from '@/lib/whatsapp';

type DurationKey = 'fullDay' | 'multiDay' | 'halfDay' | 'shortTime';

export default function SewaKameraCatalogPage() {
  const router = useRouter();
  const [activePkg, setActivePkg] = useState<KameraPackage | null>(null);
  const [durationKey, setDurationKey] = useState<DurationKey>('fullDay');
  const [rentalDays, setRentalDays] = useState(2);
  const [lensChoice, setLensChoice] = useState('');

  const openModal = (pkg: KameraPackage) => {
    setActivePkg(pkg);
    setDurationKey('fullDay');
    setRentalDays(2);
    setLensChoice(pkg.lensOptions?.[0] || '');
  };

  const getModalPrice = () => {
    if (!activePkg) return 0;
    if (durationKey === 'multiDay') return activePkg.pricing.fullDay * rentalDays;
    return activePkg.pricing[durationKey];
  };

  const handleProceed = () => {
    if (!activePkg) return;
    if (activePkg.id === 'paket-single-lens' && !lensChoice) return;
    const params = new URLSearchParams({
      paket: activePkg.id,
      durasi: durationKey,
      days: String(durationKey === 'multiDay' ? rentalDays : 1),
    });
    if (activePkg.id === 'paket-single-lens' && lensChoice) {
      params.set('lens', lensChoice);
    }
    router.push(`/sewa-kamera/order?${params.toString()}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Header Page (Green Theme) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-400">Fotonic · Sewa Kamera</p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl leading-[1.1] text-white">
            Katalog sewa<br />Nikon Z50 Mark II
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Pilih paket alat di bawah untuk melihat detail kelengkapan, memilih durasi sewa, lalu lanjut mengisi formulir pemesanan.
          </p>
        </div>

        <Link
          href="/kalender"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition self-start sm:self-end shrink-0"
        >
          <Calendar className="w-4 h-4" />
          <span>Cek Jadwal Terisi</span>
        </Link>
      </div>

      {/* Catalog Grid with Supporting Photos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {KAMERA_PACKAGES.map((pkg) => (
          <button
            key={pkg.id}
            type="button"
            onClick={() => openModal(pkg)}
            className="group text-left bg-stone-900/80 border border-stone-800 hover:border-emerald-500/60 rounded-lg overflow-hidden transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-950 border-b border-stone-800">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {pkg.badge && (
                  <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-stone-950/85 border border-emerald-500/40 text-emerald-300">
                    {pkg.badge}
                  </span>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-2">
                <p className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">{pkg.category}</p>
                <h2 className="font-display text-xl text-white group-hover:text-emerald-300 transition-colors">
                  {pkg.name}
                </h2>
                <p className="text-xs text-stone-400 leading-relaxed">{pkg.description}</p>
              </div>
            </div>

            <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-white/5 flex items-center justify-between">
              <div>
                <span className="block text-[10px] text-stone-400">Mulai dari</span>
                <span className="font-mono font-extrabold text-sm sm:text-base text-emerald-400">
                  {formatRupiah(pkg.pricing.shortTime)}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold group-hover:bg-emerald-500 group-hover:text-stone-950 transition">
                <span>Pilih Durasi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Standard Inclusions & Rules */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-stone-900/60 border border-stone-800 rounded-lg p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-3">
            <CheckCircle2 className="w-4 h-4" />
            Kelengkapan Bawaan Unit (Gratis)
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-300">
            {STANDARD_ACCESSORIES.map((acc) => (
              <li key={acc} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{acc}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-stone-900/60 border border-stone-800 rounded-lg p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-3">
            <ShieldAlert className="w-4 h-4" />
            Ketentuan Singkat Sewa
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
            {RENTAL_RULES.map((rule, idx) => (
              <div key={idx} className="p-2.5 rounded-md bg-stone-950/70 border border-stone-800">
                <span className="font-semibold text-emerald-300 block mb-0.5">{rule.title}</span>
                <p className="text-stone-400 leading-relaxed">{rule.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popup Detail Modal to Pick Duration & Lens */}
      {activePkg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActivePkg(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-stone-950 border border-emerald-500/40 rounded-t-xl sm:rounded-xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 sm:h-52 w-full bg-stone-900 shrink-0">
              <Image src={activePkg.image} alt={activePkg.name} fill className="object-cover" />
              <button
                type="button"
                onClick={() => setActivePkg(null)}
                aria-label="Tutup popup"
                className="absolute top-3 right-3 size-8 rounded-full bg-black/75 border border-white/15 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">{activePkg.category}</p>
                <h2 className="font-display text-2xl text-white mt-0.5">{activePkg.name}</h2>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">{activePkg.description}</p>
              </div>

              {/* Duration Choice */}
              <div>
                <label className="block text-[11px] font-semibold text-stone-300 uppercase tracking-wider mb-2">
                  Pilih Durasi Sewa <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'fullDay', label: '1 Hari (24 Jam)', sub: formatRupiah(activePkg.pricing.fullDay) },
                    { key: 'multiDay', label: '> 1 Hari (Multi-Hari)', sub: `${formatRupiah(activePkg.pricing.fullDay)}/hari` },
                    { key: 'halfDay', label: 'Setengah Hari (6–12 Jam)', sub: formatRupiah(activePkg.pricing.halfDay) },
                    { key: 'shortTime', label: 'Short Time (Maks 4 Jam)', sub: formatRupiah(activePkg.pricing.shortTime) },
                  ].map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setDurationKey(d.key as DurationKey)}
                      className={`p-2.5 rounded-md border text-left transition ${
                        durationKey === d.key
                          ? 'border-emerald-500 bg-emerald-500/15 text-white ring-1 ring-emerald-500/40'
                          : 'border-stone-800 bg-stone-900/70 text-stone-400 hover:border-stone-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{d.label}</div>
                      <div className="text-[11px] text-emerald-400 font-mono mt-0.5">{d.sub}</div>
                    </button>
                  ))}
                </div>

                {durationKey === 'multiDay' && (
                  <div className="mt-2.5 p-2.5 rounded-md bg-stone-900 border border-emerald-500/40 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">Jumlah Hari Sewa</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={rentalDays <= 2}
                        onClick={() => setRentalDays((d) => Math.max(2, d - 1))}
                        className="w-7 h-7 rounded bg-stone-800 text-white flex items-center justify-center disabled:opacity-30"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[54px] text-center text-xs font-mono font-bold text-emerald-300">
                        {rentalDays} Hari
                      </span>
                      <button
                        type="button"
                        disabled={rentalDays >= 30}
                        onClick={() => setRentalDays((d) => Math.min(30, d + 1))}
                        className="w-7 h-7 rounded bg-emerald-500/20 text-emerald-300 flex items-center justify-center disabled:opacity-30"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Single Lens Choice */}
              {activePkg.id === 'paket-single-lens' && activePkg.lensOptions && (
                <div>
                  <label className="block text-[11px] font-semibold text-emerald-300 uppercase tracking-wider mb-1.5">
                    Pilih 1 Lensa (Wajib) <span className="text-rose-400">*</span>
                  </label>
                  <div className="space-y-1.5">
                    {activePkg.lensOptions.map((lens) => (
                      <label
                        key={lens}
                        className={`flex items-center gap-2.5 p-2.5 rounded-md border text-xs cursor-pointer transition ${
                          lensChoice === lens
                            ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                            : 'border-stone-800 bg-stone-900/60 text-stone-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="modalLens"
                          checked={lensChoice === lens}
                          onChange={() => setLensChoice(lens)}
                          className="accent-emerald-500"
                        />
                        <span>{lens}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer CTA */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] text-stone-400">Estimasi Tarif Alat</span>
                  <span className="font-mono font-extrabold text-base text-emerald-400">
                    {formatRupiah(getModalPrice())}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleProceed}
                  className="px-5 py-2.5 rounded-md bg-emerald-500 hover:brightness-105 text-stone-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 transition"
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
