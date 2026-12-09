import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, BookMarked, GraduationCap, Printer } from 'lucide-react';
import { BookPaginationBar } from '../../components/book/BookPaginationBar';
import { OfficialLogoSlot } from '../../components/brand/OfficialLogoSlot';
import { CLASS_STREAM_NAMES } from '../../constants/classes';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import { FORM_LEVEL_OPTIONS, MAX_RECORDS_PER_SEMESTER } from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import type { BookPageMode } from '../../types/database';

interface BookCoverPageProps {
  mode?: BookPageMode;
}

/**
 * Kulit Utama Buku Rekod Digital BACAANKU (Konsep A – Emerald Academic).
 * Menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 5.1–5.3.
 */
export function BookCoverPage({ mode = 'screen' }: BookCoverPageProps) {
  const { authProfile, coverIdentity, updateCoverIdentity, activeSemester, filledRecordCount } =
    useAppShell();
  const isReadOnly = mode === 'readonly' || mode === 'print' || Boolean(authProfile);

  return (
    <div className="mx-auto max-w-4xl">
      {mode === 'screen' && <BookPaginationBar currentView="cover" />}

      {mode === 'screen' && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] px-4 py-3 text-xs text-[#064B3B]">
          <div>
            <strong>Kulit Utama Buku Rekod Digital (Semester {activeSemester} · {coverIdentity.academicYear}):</strong>{' '}
            {authProfile
              ? 'Maklumat identiti dipautkan daripada profil rasmi pelajar yang log masuk.'
              : 'Apabila pelajar log masuk melalui Supabase Auth, maklumat profil, tingkatan dan kelas dijana automatik tanpa perlu ditaip semula.'}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#087A55]/30 bg-white px-3 py-1.5 font-semibold text-[#064B3B] hover:bg-[#EDF7F3]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak Kulit
          </button>
        </div>
      )}

      {/* Digital Book Cover – Portrait Academic Sheet */}
      <article className="relative overflow-hidden rounded-2xl border-4 border-[#D6A63A] bg-gradient-to-br from-[#0A1C2E] via-[#102A43] to-[#064B3B] text-white shadow-2xl emerald-geo-pattern">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-b from-[#E2B854] via-[#D6A63A] to-[#B7791F] opacity-90" />

        <div className="relative z-10 flex flex-col justify-between px-6 py-8 sm:px-12 sm:py-12 min-h-[760px]">
          {/* Header: Official MARA & MRSM Logos + Institution Name */}
          <header className="text-center space-y-5">
            <div className="flex items-center justify-center gap-5 sm:gap-8">
              <OfficialLogoSlot institution="MARA" variant="dark" size="lg" />
              <div className="h-14 w-px bg-[#D6A63A]/50" />
              <OfficialLogoSlot institution="MRSM" variant="dark" size="lg" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#F2DC9B]">
                Maktab Rendah Sains MARA Kuantan
              </p>
              <div className="mx-auto h-0.5 w-48 bg-gradient-to-r from-transparent via-[#D6A63A] to-transparent" />
            </div>
          </header>

          {/* Centerpiece: Title & Tagline */}
          <div className="my-8 text-center space-y-4">
            <div className="mx-auto inline-flex items-center gap-2.5 rounded-full border border-[#20B7A5]/40 bg-[#087A55]/45 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#EDF7F3]">
              <BookOpen className="h-4 w-4 text-[#D6A63A]" />
              BUKU REKOD BACAAN DIGITAL · {DSKP_KSSM_THEMES.length} TEMA DSKP KSSM
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold tracking-wider text-white drop-shadow">
              BACAANKU
            </h1>

            <p className="text-base sm:text-lg font-semibold uppercase tracking-[0.22em] text-[#F2DC9B]">
              Amalan Membaca, Nadi Ilmu
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5 pt-2 text-[#D2EFE4]">
              <div className="flex items-center gap-1.5 text-xs">
                <BookMarked className="h-4 w-4 text-[#D6A63A]" />
                <span>Semester {coverIdentity.semesterNumber}</span>
              </div>
              <span className="text-[#D6A63A]/60">•</span>
              <div className="flex items-center gap-1.5 text-xs">
                <GraduationCap className="h-4 w-4 text-[#D6A63A]" />
                <span>{MAX_RECORDS_PER_SEMESTER} Set Rekod / Semester</span>
              </div>
              <span className="text-[#D6A63A]/60">•</span>
              <div className="font-mono text-xs">
                Rekod Semasa: {filledRecordCount}/{MAX_RECORDS_PER_SEMESTER}
              </div>
            </div>
          </div>

          {/* Student Identity Panel */}
          <section
            aria-label="Maklumat Pemilik Buku Rekod"
            className="mx-auto w-full max-w-2xl rounded-2xl border border-[#D6A63A]/60 bg-white/95 p-5 sm:p-6 text-[#172B3A] shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#D8E1E8] pb-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#064B3B]">
                Identiti Pelajar &amp; Buku Rekod
              </h2>
              <span className="font-mono text-xs font-semibold text-[#B7791F]">
                SEMESTER {coverIdentity.semesterNumber} · {coverIdentity.academicYear}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="cover-fullname"
                  className="block text-[11px] font-bold uppercase tracking-wide text-[#657786] mb-1"
                >
                  Nama Penuh Pelajar
                </label>
                <input
                  id="cover-fullname"
                  type="text"
                  readOnly={isReadOnly}
                  value={coverIdentity.fullName}
                  onChange={(e) => updateCoverIdentity({ fullName: e.target.value })}
                  placeholder="Nama penuh mengikut profil berdaftar"
                  className="book-input font-semibold"
                />
              </div>

              <div>
                <label
                  htmlFor="cover-nickname"
                  className="block text-[11px] font-bold uppercase tracking-wide text-[#657786] mb-1"
                >
                  Nama Timangan (Username)
                </label>
                <input
                  id="cover-nickname"
                  type="text"
                  readOnly={isReadOnly}
                  value={coverIdentity.nickname}
                  onChange={(e) => updateCoverIdentity({ nickname: e.target.value })}
                  placeholder="Username unik pelajar"
                  className="book-input font-mono"
                />
              </div>

              <div>
                <label
                  htmlFor="cover-year"
                  className="block text-[11px] font-bold uppercase tracking-wide text-[#657786] mb-1"
                >
                  Tahun Akademik
                </label>
                <input
                  id="cover-year"
                  type="text"
                  readOnly={isReadOnly}
                  value={coverIdentity.academicYear}
                  onChange={(e) => updateCoverIdentity({ academicYear: e.target.value })}
                  placeholder="2027"
                  className="book-input font-mono"
                />
              </div>

              <div>
                <label
                  htmlFor="cover-form"
                  className="block text-[11px] font-bold uppercase tracking-wide text-[#657786] mb-1"
                >
                  Tingkatan
                </label>
                <select
                  id="cover-form"
                  disabled={isReadOnly}
                  value={coverIdentity.formLevel}
                  onChange={(e) => updateCoverIdentity({ formLevel: e.target.value })}
                  className="book-input"
                >
                  <option value="">Pilih Tingkatan</option>
                  {FORM_LEVEL_OPTIONS.map((level) => (
                    <option key={level.value} value={level.label}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="cover-class"
                  className="block text-[11px] font-bold uppercase tracking-wide text-[#657786] mb-1"
                >
                  Kelas
                </label>
                <select
                  id="cover-class"
                  disabled={isReadOnly}
                  value={coverIdentity.className}
                  onChange={(e) => updateCoverIdentity({ className: e.target.value })}
                  className="book-input"
                >
                  <option value="">Pilih Kelas</option>
                  {CLASS_STREAM_NAMES.map((stream) => (
                    <option key={stream} value={stream}>
                      {stream}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Official Footer */}
          <footer className="mt-8 pt-5 border-t border-[#D6A63A]/35 text-center space-y-1">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.22em] text-[#F2DC9B]">
              Unit Bahasa Melayu MRSM Kuantan
            </p>
            <p className="text-[11px] text-slate-300">
              Dokumen Rekod Bacaan Digital Rasmi · 1 Kulit Utama + Daftar Kandungan + 100 Rekod + 100 Lampiran
            </p>
          </footer>
        </div>
      </article>

      {mode === 'screen' && (
        <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#657786]">
            Susunan rasmi: Kulit Utama → Daftar Kandungan → Rekod Bacaan 001 → Lampiran 001
          </p>
          <Link to="/buku/daftar-kandungan" className="btn-primary">
            Buka Daftar Kandungan (1–100)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
