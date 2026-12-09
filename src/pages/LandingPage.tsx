import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FilePenLine,
  ListOrdered,
  Paperclip,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DashboardFooter } from '../components/layout/DashboardFooter';
import { DSKP_KSSM_THEMES } from '../constants/dskpThemes';
import { OfficialLogoSlot } from '../components/brand/OfficialLogoSlot';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Portal Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldAcademic-800 text-goldAcademic-200 font-serif text-lg font-extrabold shadow-sm">
              B
            </div>
            <div>
              <div className="font-serif text-lg font-bold text-navyAcademic-900 leading-tight">
                BACAANKU
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emeraldAcademic-800">
                MRSM Kuantan · Unit Bahasa Melayu
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/log-masuk" className="btn-secondary text-xs sm:text-sm py-2 px-3 sm:px-4">
              Log Masuk
            </Link>
            <Link to="/daftar-pelajar" className="btn-primary text-xs sm:text-sm py-2 px-3 sm:px-4">
              Daftar Pelajar
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section – Konsep A: Emerald Academic */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navyAcademic-950 via-navyAcademic-900 to-emeraldAcademic-900 text-white emerald-geo-pattern">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <OfficialLogoSlot institution="MARA" variant="dark" size="sm" />
                <OfficialLogoSlot institution="MRSM" variant="dark" size="sm" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-goldAcademic-500/40 bg-goldAcademic-500/10 px-3 py-1 text-xs font-semibold text-goldAcademic-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sistem Rekod Bacaan Digital Rasmi
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-emeraldAcademic-200">
                  Maktab Rendah Sains MARA Kuantan
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                  BACAANKU
                </h1>
                <p className="text-lg sm:text-xl font-medium text-goldAcademic-200">
                  Amalan Membaca, Nadi Ilmu
                </p>
                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-200">
                  Platform buku rekod bacaan digital khusus untuk pelajar dan guru
                  Unit Bahasa Melayu MRSM Kuantan. Mengekalkan susun atur rasmi buku
                  rekod dalam bentuk digital dengan sokongan {DSKP_KSSM_THEMES.length} Tema DSKP KSSM,
                  muat naik bukti bacaan serta perakuan digital guru.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/buku/kulit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emeraldAcademic-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emeraldAcademic-950/30 hover:bg-emeraldAcademic-500 transition"
                >
                  <BookOpen className="h-4 w-4" />
                  Buka Buku Rekod Digital
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/buku/daftar-kandungan"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  <ListOrdered className="h-4 w-4" />
                  Daftar Kandungan (1–100)
                </Link>
              </div>

              {/* Key Specifications Strip */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15 max-w-xl">
                <div>
                  <div className="font-mono text-lg sm:text-xl font-bold text-goldAcademic-200">
                    {DSKP_KSSM_THEMES.length} Tema
                  </div>
                  <div className="text-[11px] text-slate-300">DSKP KSSM BM</div>
                </div>
                <div>
                  <div className="font-mono text-lg sm:text-xl font-bold text-goldAcademic-200">
                    100 Set
                  </div>
                  <div className="text-[11px] text-slate-300">Setiap Semester</div>
                </div>
                <div>
                  <div className="font-mono text-lg sm:text-xl font-bold text-goldAcademic-200">
                    301 M/S
                  </div>
                  <div className="text-[11px] text-slate-300">Per Buku Semester</div>
                </div>
              </div>
            </div>

            {/* Right Preview Card of the Digital Book Structure */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-goldAcademic-500/35 bg-navyAcademic-900/80 p-6 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-goldAcademic-200">
                    Struktur Buku Rekod Digital
                  </span>
                  <span className="rounded bg-emeraldAcademic-700/80 px-2 py-0.5 text-[10px] font-bold text-white">
                    Fasa 1 Aktif
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <Link
                    to="/buku/kulit"
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 hover:bg-white/10 transition"
                  >
                    <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-goldAcademic-400" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        1. Kulit Utama Buku Rekod
                      </div>
                      <p className="text-xs text-slate-300">
                        Identiti pelajar, kelas, tingkatan, semester &amp; logo rasmi.
                      </p>
                    </div>
                  </Link>

                  <Link
                    to="/buku/daftar-kandungan"
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 hover:bg-white/10 transition"
                  >
                    <ListOrdered className="mt-0.5 h-5 w-5 shrink-0 text-emeraldAcademic-200" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        2. Halaman Daftar Kandungan
                      </div>
                      <p className="text-xs text-slate-300">
                        Indeks 5 lajur rasmi untuk 100 rekod bacaan setiap semester.
                      </p>
                    </div>
                  </Link>

                  <Link
                    to="/buku/rekod/1"
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 hover:bg-white/10 transition"
                  >
                    <FilePenLine className="mt-0.5 h-5 w-5 shrink-0 text-emeraldAcademic-200" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        3. Halaman Rekod Bacaan
                      </div>
                      <p className="text-xs text-slate-300">
                        Bahagian A (Maklumat), B (Fokus 1 &amp; 2), C (5 Kosa Kata) &amp; Perakuan.
                      </p>
                    </div>
                  </Link>

                  <Link
                    to="/buku/lampiran/1"
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 hover:bg-white/10 transition"
                  >
                    <Paperclip className="mt-0.5 h-5 w-5 shrink-0 text-emeraldAcademic-200" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        4. Halaman Lampiran Bahan Bacaan
                      </div>
                      <p className="text-xs text-slate-300">
                        Muat naik bukti bergambar/PDF terikat pada nombor rekod.
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Portals Overview */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 flex-1">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-navyAcademic-900">
              Seni Bina Tiga Kategori Pengguna
            </h2>
            <p className="text-sm text-slate-600">
              Navigasi penuh bagi ketiga-tiga peranan telah disediakan dan akan
              dilindungi Supabase Auth &amp; Row Level Security (RLS) pada Fasa 2.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldAcademic-50 text-emeraldAcademic-800">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-navyAcademic-900">
              Portal Pelajar
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Mengurus buku rekod individu (Semester 1 &amp; 2), menaip rekod bacaan,
              memuat naik lampiran bukti serta memantau status pengesahan guru.
            </p>
            <Link
              to="/buku/kulit"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emeraldAcademic-800 hover:text-emeraldAcademic-700"
            >
              Semak Paparan Pelajar <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-goldAcademic-50 text-goldAcademic-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-navyAcademic-900">
              Portal Guru
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Menyemak rekod dan bukti bacaan pelajar, memberi ulasan, membuat
              perakuan digital rasmi serta menjana laporan kelas &amp; tema.
            </p>
            <Link
              to="/guru/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emeraldAcademic-800 hover:text-emeraldAcademic-700"
            >
              Semak Struktur Guru <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navyAcademic-100 text-navyAcademic-900">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-navyAcademic-900">
              Portal Super Admin
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Mengurus akaun guru dan pelajar, tingkatan, kelas, 18 tema DSKP,
              sesi semester, kebenaran akses, tetapan sistem dan audit log.
            </p>
            <Link
              to="/admin/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emeraldAcademic-800 hover:text-emeraldAcademic-700"
            >
              Semak Struktur Admin <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <DashboardFooter />
    </div>
  );
}
