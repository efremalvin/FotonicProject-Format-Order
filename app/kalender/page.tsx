'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Camera, Image as ImageIcon, Ban, Clock, Loader2 } from 'lucide-react';
import type { CalendarScheduleItem } from '@/app/api/kalender/route';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function KalenderPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(
    toIsoDate(now.getFullYear(), now.getMonth(), now.getDate())
  );
  const [filter, setFilter] = useState<'all' | 'foto' | 'sewa' | 'libur'>('all');
  const [items, setItems] = useState<CalendarScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/kalender', { cache: 'no-store' });
      const data = (await res.json()) as { items?: CalendarScheduleItem[] };
      if (Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      // keep existing items
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarScheduleItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.date) || [];
      list.push(item);
      map.set(item.date, list);
    }
    return map;
  }, [filteredItems]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDayItems = itemsByDate.get(selectedDate) || [];
  const hasHoliday = selectedDayItems.some((i) => i.type === 'libur');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      {/* Editorial White-Themed Header */}
      <div className="max-w-2xl mb-8 sm:mb-10">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-400">Fotonic · Kalender Jadwal</p>
        <h1 className="mt-3 font-display text-3xl sm:text-5xl leading-[1.1] text-white">
          Ketersediaan jadwal<br />&amp; hari libur
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-zinc-400">
          Pantau tanggal yang sudah terisi untuk Jasa Foto dan Sewa Kamera, serta hari libur resmi Fotonic sebelum melakukan pemesanan.
        </p>
      </div>

      {/* Legend + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/15 text-zinc-200">
            <span className="size-2.5 rounded-full bg-[#d6a85a]" />
            Jasa Foto
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/15 text-zinc-200">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            Sewa Kamera
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/15 text-zinc-200">
            <span className="size-2.5 rounded-full bg-rose-500" />
            Hari Libur
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'foto', label: 'Jasa Foto' },
            { id: 'sewa', label: 'Sewa Kamera' },
            { id: 'libur', label: 'Hari Libur' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id as 'all' | 'foto' | 'sewa' | 'libur')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition ${
                filter === f.id
                  ? 'bg-white text-zinc-950 border-white font-semibold'
                  : 'bg-zinc-950 text-zinc-400 border-white/10 hover:border-white/30 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid (7 Cols) */}
        <div className="lg:col-span-7 bg-zinc-950/90 border border-white/15 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl sm:text-2xl text-white">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-md border border-white/15 text-zinc-300 hover:bg-white hover:text-zinc-950 transition"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDate(todayIso);
                }}
                className="px-3 py-1.5 rounded-md border border-white/15 text-xs font-medium text-white hover:bg-white hover:text-zinc-950 transition"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-md border border-white/15 text-zinc-300 hover:bg-white hover:text-zinc-950 transition"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {DAY_NAMES.map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-14 sm:h-16 rounded-md bg-white/[0.01]" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const dayItems = itemsByDate.get(iso) || [];
              const hasFoto = dayItems.some((i) => i.type === 'foto');
              const hasSewa = dayItems.some((i) => i.type === 'sewa');
              const hasLibur = dayItems.some((i) => i.type === 'libur');
              const isSelected = selectedDate === iso;
              const isToday = todayIso === iso;

              let cellTone = 'border-white/10 bg-zinc-900/50 text-zinc-200 hover:border-white/30';
              if (hasLibur) {
                cellTone = 'border-rose-500/60 bg-rose-500/15 text-rose-100 hover:border-rose-400';
              } else if (hasFoto && hasSewa) {
                cellTone = 'border-white/40 bg-white/10 text-white hover:border-white/60';
              } else if (hasFoto) {
                cellTone = 'border-[#d6a85a]/60 bg-[#d6a85a]/15 text-[#f0cf8e] hover:border-[#d6a85a]';
              } else if (hasSewa) {
                cellTone = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400';
              }

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={loading}
                  onClick={() => setSelectedDate(iso)}
                  className={`h-14 sm:h-16 rounded-md border p-1.5 flex flex-col items-center justify-between transition text-left ${
                    loading
                      ? 'border-white/10 bg-white/[0.06] text-zinc-400 animate-pulse cursor-wait'
                      : isSelected
                        ? 'border-white bg-white/20 text-white ring-2 ring-white/70'
                        : cellTone
                  }`}
                >
                  <span
                    className={`text-xs sm:text-sm font-semibold ${
                      isToday && !loading ? 'underline underline-offset-4 decoration-white' : ''
                    }`}
                  >
                    {day}
                  </span>
                  <div className="flex items-center gap-1 min-h-[10px]">
                    {loading ? (
                      <span className="h-1.5 w-5 rounded-full bg-white/20" />
                    ) : (
                      <>
                        {hasFoto && <span className="size-2 rounded-full bg-[#d6a85a]" title="Jasa Foto" />}
                        {hasSewa && <span className="size-2 rounded-full bg-emerald-500" title="Sewa Kamera" />}
                        {hasLibur && <span className="size-2 rounded-full bg-rose-500" title="Hari Libur" />}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail (5 Cols) */}
        <div className="lg:col-span-5 bg-zinc-950/90 border border-white/15 rounded-lg p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-white" />
              <h3 className="font-bold text-sm sm:text-base text-white">
                Jadwal Tanggal {selectedDate}
              </h3>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Memuat jadwal...</span>
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-2.5 animate-pulse">
              <div className="h-14 rounded-md bg-white/10 border border-white/10" />
              <div className="h-14 rounded-md bg-white/[0.06] border border-white/10" />
            </div>
          ) : selectedDayItems.length === 0 ? (
            <div className="py-6 text-center space-y-2 border border-dashed border-white/15 rounded-md px-4">
              <p className="text-sm font-semibold text-white">Tanggal Tersedia</p>
              <p className="text-xs text-zinc-400">
                Belum ada jadwal Jasa Foto, Sewa Kamera, maupun Hari Libur pada tanggal ini.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedDayItems.map((item, idx) => {
                const badgeStyle =
                  item.type === 'foto'
                    ? 'border-[#d6a85a]/40 bg-[#d6a85a]/10 text-[#f0cf8e]'
                    : item.type === 'sewa'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-500/50 bg-rose-500/15 text-rose-300';

                return (
                  <div key={idx} className={`p-3 rounded-md border ${badgeStyle} space-y-1`}>
                    <div className="flex items-center gap-1.5">
                      {item.type === 'foto' && <ImageIcon className="w-3.5 h-3.5 shrink-0" />}
                      {item.type === 'sewa' && <Camera className="w-3.5 h-3.5 shrink-0" />}
                      {item.type === 'libur' && <Ban className="w-3.5 h-3.5 shrink-0" />}
                      <span className="text-xs font-bold">{item.label}</span>
                    </div>
                    <p className="text-[11px] opacity-90 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{item.time}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Order Links */}
          {!hasHoliday && (
            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
              <Link
                href="/sewa-kamera"
                className="py-2.5 px-3 rounded-md bg-emerald-500 hover:brightness-105 text-stone-950 font-bold text-xs text-center transition"
              >
                Pesan Sewa Kamera
              </Link>
              <Link
                href="/jasa-foto"
                className="py-2.5 px-3 rounded-md bg-[#d6a85a] hover:brightness-105 text-stone-950 font-bold text-xs text-center transition"
              >
                Pesan Jasa Foto
              </Link>
            </div>
          )}

          {/* Monthly Schedule Summary */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Jadwal Terisi Bulan {MONTH_NAMES[viewMonth]}
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={loadSchedule}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white disabled:opacity-50 underline underline-offset-2"
              >
                {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>Refresh</span>
              </button>
            </div>
            {loading ? (
              <div className="space-y-1.5 animate-pulse">
                <div className="h-9 rounded bg-white/10 border border-white/10" />
                <div className="h-9 rounded bg-white/[0.07] border border-white/10" />
                <div className="h-9 rounded bg-white/[0.05] border border-white/10" />
              </div>
            ) : (() => {
              const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
              const seen = new Set<string>();
              const groupedBookings: CalendarScheduleItem[] = [];
              for (const item of filteredItems) {
                if (!item.date.startsWith(monthPrefix)) continue;
                if (seen.has(item.bookingId)) continue;
                seen.add(item.bookingId);
                groupedBookings.push(item);
              }
              groupedBookings.sort((a, b) => a.startDate.localeCompare(b.startDate));

              if (groupedBookings.length === 0) {
                return <p className="text-xs text-zinc-500">Belum ada jadwal di bulan ini.</p>;
              }
              return (
                <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                  {groupedBookings.map((m) => {
                    const rangeLabel =
                      m.endDate && m.endDate !== m.startDate
                        ? `${m.startDate} s/d ${m.endDate}`
                        : m.startDate;
                    return (
                      <button
                        key={m.bookingId}
                        type="button"
                        onClick={() => setSelectedDate(m.date)}
                        className="w-full text-left px-2.5 py-2 rounded border border-white/10 bg-zinc-900/60 hover:border-white/30 flex items-center justify-between gap-2 text-xs transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`size-2 rounded-full shrink-0 ${
                              m.type === 'foto' ? 'bg-[#d6a85a]' : m.type === 'sewa' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          <span className="truncate text-white font-medium">{m.label}</span>
                        </span>
                        <span className="font-mono text-[10px] text-zinc-300 shrink-0">{rangeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
