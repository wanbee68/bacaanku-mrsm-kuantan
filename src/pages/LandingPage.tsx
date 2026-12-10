import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { OfficialCoverArtwork } from '../components/book/OfficialCoverArtwork';
import { DashboardFooter } from '../components/layout/DashboardFooter';
import { DSKP_KSSM_THEMES } from '../constants/dskpThemes';
import { ROLE_LABELS } from '../constants/navigation';
import { MAX_RECORDS_PER_SEMESTER } from '../constants/readingSources';
import { useAppShell } from '../context/AppShellContext';
import { isSupabaseConfigured } from '../lib/supabase';
import type { UserRoleCode } from '../types/database';

interface PortalRoleOption {
  role: UserRoleCode;
  title: string;
  badge: string;
  description: string;
  previewPath: string;
  allowedFor: UserRoleCode[];
}

const PORTAL_ROLES: PortalRoleOption[] = [
  {
    role: 'student',
    title: 'Peranan Pelajar',
    badge: `${MAX_RECORDS_PER_SEMESTER} Rekod / Semester`,
    description:
      'Buku Rekod Digital, Daftar Kandungan, Rekod Bacaan, Lampiran JPEG/PDF, Pencapaian & Muat Turun PDF.',
    previewPath: '/pelajar/dashboard',
    allowedFor: ['student', 'super_admin'],
  },
  {
    role: 'teacher',
    title: 'Peranan Guru',
    badge: 'Dilindungi teacher_access',
    description:
      'Semakan laporan bacaan individu murid, ulasan rasmi, perakuan digital diaudit & laporan kelas.',
    previewPath: '/guru/dashboard',
    allowedFor: ['teacher', 'super_admin'],
  },
  {
    role: 'super_admin',
    title: 'Peranan Super Admin',
    badge: 'Kawalan Pentadbir',
    description:
      'Pengaktifan akaun, 30 kelas, tema DSKP, takwim semester 2027 (Date Picker), akses guru & audit log.',
    previewPath: '/admin/dashboard',
    allowedFor: ['super_admin'],
  },
];

export function LandingPage() {
  const { authProfile, coverIdentity, setPreviewRole } = useAppShell();
  const navigate = useNavigate();

  const handleRoleAction = (opt: PortalRoleOption) => {
    // Jika pengguna sudah log masuk secara sah
    if (authProfile) {
      if (!opt.allowedFor.includes(authProfile.role)) return;
      navigate(opt.previewPath);
      return;
    }

    // Jika belum log masuk, bawa ke halaman Log Masuk khusus bagi peranan tersebut
    navigate(`/log-masuk?peranan=${opt.role}&next=${encodeURIComponent(opt.previewPath)}`);
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col">
      {/* Top Portal Header */}
      <header className="border-b border-[#D8E1E8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087A55] text-[#F2DC9B] text-lg font-extrabold shadow-sm">
              B
            </div>
            <div>
              <div className="text-lg font-extrabold text-[#102A43] leading-tight">
                BACAANKU
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#087A55]">
                MRSM Kuantan · Unit Bahasa Melayu
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {authProfile ? (
              <Link to="/gerbang" className="btn-primary text-xs sm:text-sm py-2 px-3 sm:px-4">
                Gerbang ({ROLE_LABELS[authProfile.role]})
              </Link>
            ) : (
              <>
                <Link to="/log-masuk" className="btn-secondary text-xs sm:text-sm py-2 px-3 sm:px-4">
                  Log Masuk
                </Link>
                <Link to="/daftar-pelajar" className="btn-primary text-xs sm:text-sm py-2 px-3 sm:px-4">
                  <UserPlus className="h-4 w-4 hidden sm:inline" />
                  Daftar Pelajar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Showcase: Official Book Cover + Protected Role Portal Entry */}
      <section className="relative overflow-hidden text-white emerald-geo-pattern">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Kiri: Kulit Rasmi BACAANKU MRSM Kuantan (Maklumat identiti HANYA bagi Pelajar) */}
            <div className="lg:col-span-5 mx-auto w-full max-w-[390px]">
              <OfficialCoverArtwork
                identity={
                  authProfile?.role === 'student'
                    ? coverIdentity
                    : {
                        fullName: '',
                        nickname: '',
                        className: '',
                        formLevel: '',
                        semesterNumber: coverIdentity.semesterNumber,
                        academicYear: coverIdentity.academicYear,
                      }
                }
                showSemesterBadge
              />
            </div>

            {/* Kanan: Gerbang Peranan Berkawal Keselamatan Tinggi */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6A63A]/50 bg-[#D6A63A]/15 px-3 py-1 text-xs font-bold text-[#F2DC9B]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Gerbang Selamat Berasaskan Peranan (RBAC + PostgreSQL RLS)
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Portal Rasmi BACAANKU MRSM Kuantan
                </h1>
                <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                  Klik bahagian peranan anda di bawah untuk log masuk dan mengakses
                  dashboard rasmi. Setiap bahagian dilindungi pengesahan identiti,
                  kawalan peranan dan polisi keselamatan pangkalan data bagi mencegah
                  pencerobohan tanpa kebenaran.
                </p>
              </div>

              {/* 3 Kad Peranan: Pelajar, Guru, Super Admin */}
              <div className="space-y-3">
                {PORTAL_ROLES.map((opt) => {
                  const isLockedForCurrentUser =
                    Boolean(authProfile) && !opt.allowedFor.includes(authProfile!.role);

                  const icon =
                    opt.role === 'student' ? (
                      <BookOpen className="h-5 w-5" />
                    ) : opt.role === 'teacher' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    );

                  return (
                    <div
                      key={opt.role}
                      className={`rounded-2xl border p-4 transition ${
                        isLockedForCurrentUser
                          ? 'border-white/10 bg-[#0A1C2E]/60 opacity-65'
                          : 'border-[#D6A63A]/35 bg-[#102A43]/85 hover:border-[#D6A63A] hover:bg-[#102A43]'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              isLockedForCurrentUser
                                ? 'bg-white/10 text-slate-400'
                                : 'bg-[#087A55] text-[#F2DC9B]'
                            }`}
                          >
                            {isLockedForCurrentUser ? <Lock className="h-5 w-5" /> : icon}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-base font-bold text-white">
                                {opt.title}
                              </h2>
                              <span className="rounded-full border border-[#20B7A5]/40 bg-[#20B7A5]/15 px-2 py-0.5 text-[10px] font-bold text-[#D2EFE4]">
                                {opt.badge}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                              {opt.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          {isLockedForCurrentUser ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200">
                              <Lock className="h-3.5 w-3.5" />
                              Terkunci
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRoleAction(opt)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#087A55] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#076849] transition"
                            >
                              {authProfile ? 'Buka Portal' : 'Log Masuk'}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* Pautan semakan UI tempatan HANYA apabila Supabase belum disambungkan */}
                          {!isSupabaseConfigured && !authProfile && (
                            <button
                              type="button"
                              onClick={() => {
                                setPreviewRole(opt.role);
                                navigate(opt.previewPath);
                              }}
                              className="text-[11px] font-semibold text-[#F2DC9B] underline hover:text-white"
                            >
                              Pratonton UI Tempatan
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ringkasan Spesifikasi */}
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15">
                <div>
                  <div className="font-mono text-lg font-bold text-[#F2DC9B]">
                    {DSKP_KSSM_THEMES.length} Tema
                  </div>
                  <div className="text-[11px] text-slate-300">DSKP KSSM Rasmi</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-[#F2DC9B]">
                    {MAX_RECORDS_PER_SEMESTER} Rekod
                  </div>
                  <div className="text-[11px] text-slate-300">Pelajar / Semester</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-[#F2DC9B]">
                    RLS + Audit
                  </div>
                  <div className="text-[11px] text-slate-300">Keselamatan Berlapis</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lapisan Keselamatan & Integriti Sistem */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 flex-1">
        <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E1E8] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#102A43]">
                  Jaminan Keselamatan &amp; Kawalan Akses BACAANKU
                </h2>
                <p className="text-xs text-[#657786]">
                  Perlindungan menyeluruh di peringkat frontend, autentikasi, pangkalan data dan storan fail.
                </p>
              </div>
            </div>
            <Link to="/bantuan" className="text-xs font-bold text-[#087A55] hover:underline">
              Panduan &amp; FAQ →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 text-xs text-[#657786]">
            <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4">
              <p className="font-bold text-[#102A43] mb-1">
                1. Pengesahan Identiti &amp; Pengaktifan Akaun
              </p>
              <p>
                Kata laluan diproses secara hash melalui Supabase Auth. Pelajar
                mendaftar menggunakan nama penuh, kelas dan username unik untuk akses
                terus, manakala akaun guru diaktifkan oleh Super Admin. Percubaan log
                masuk gagal dihadkan secara automatik.
              </p>
            </div>
            <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4">
              <p className="font-bold text-[#102A43] mb-1">
                2. Pengasingan Data Ketat (RBAC + 17 Jadual RLS)
              </p>
              <p>
                Pelajar hanya boleh membaca rekod sendiri. Guru hanya mengakses pelajar
                dalam <code className="font-mono">teacher_access</code>. Trigger server
                menyekat cubaan menaik taraf <code className="font-mono">role</code> sendiri.
              </p>
            </div>
            <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-4">
              <p className="font-bold text-[#102A43] mb-1">
                3. Storan Bukti Peribadi &amp; Jejak Audit Kekal
              </p>
              <p>
                Fail lampiran disimpan dalam bucket peribadi (<code className="font-mono">reading-evidence</code>)
                dengan signed URL berjangka pendek, manakala setiap pengesahan guru
                direkodkan dalam <code className="font-mono">record_reviews</code> &amp;{' '}
                <code className="font-mono">audit_logs</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <DashboardFooter />
    </div>
  );
}
