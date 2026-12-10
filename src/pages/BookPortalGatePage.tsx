import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { OfficialCoverArtwork } from '../components/book/OfficialCoverArtwork';
import { DashboardFooter } from '../components/layout/DashboardFooter';
import { ROLE_LABELS } from '../constants/navigation';
import { MAX_RECORDS_PER_SEMESTER } from '../constants/readingSources';
import { useAppShell } from '../context/AppShellContext';
import { isSupabaseConfigured } from '../lib/supabase';
import type { UserRoleCode } from '../types/database';

interface RolePortalCard {
  role: UserRoleCode;
  title: string;
  subtitle: string;
  destination: string;
  allowedFor: UserRoleCode[];
}

const ROLE_CARDS: RolePortalCard[] = [
  {
    role: 'student',
    title: 'Portal Pelajar',
    subtitle:
      `Buka Dashboard Pelajar, Buku Rekod Digital (${MAX_RECORDS_PER_SEMESTER} rekod/semester), Daftar Kandungan, Rekod Bacaan, Lampiran dan Muat Turun PDF.`,
    destination: '/pelajar/dashboard',
    allowedFor: ['student', 'super_admin'],
  },
  {
    role: 'teacher',
    title: 'Portal Guru',
    subtitle:
      'Semak laporan bacaan individu murid dalam skop teacher_access, beri ulasan, buat perakuan digital dan eksport laporan.',
    destination: '/guru/dashboard',
    allowedFor: ['teacher', 'super_admin'],
  },
  {
    role: 'super_admin',
    title: 'Portal Super Admin',
    subtitle:
      'Aktifkan akaun pengguna, urus 30 kelas MRSM Kuantan, 17 tema DSKP, takwim semester 2027, akses lalai guru dan audit log.',
    destination: '/admin/dashboard',
    allowedFor: ['super_admin'],
  },
];

/**
 * Gerbang Kulit Buku Selepas Log Masuk (`/gerbang`).
 * Pengguna yang berjaya log masuk akan melihat kulit rasmi BACAANKU bersama identiti mereka
 * serta 3 kad peranan di mana HANYA peranan yang sah di sisi server dibuka (peranan lain dikunci).
 */
export function BookPortalGatePage() {
  const { authProfile, coverIdentity, signOut, setPreviewRole } = useAppShell();
  const navigate = useNavigate();

  const handleOpenRole = (card: RolePortalCard) => {
    setPreviewRole(card.role);
    navigate(card.destination);
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col">
      <header className="border-b border-[#D8E1E8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div>
            <div className="text-lg font-extrabold text-[#102A43]">
              BACAANKU · Gerbang Pengguna
            </div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#087A55]">
              MRSM Kuantan · Unit Bahasa Melayu
            </div>
          </div>

          <div className="flex items-center gap-3">
            {authProfile ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1 text-xs font-bold text-[#064B3B]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {authProfile.full_name} ({ROLE_LABELS[authProfile.role]})
                </span>
                <button
                  type="button"
                  onClick={() => void signOut().then(() => navigate('/'))}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Keluar
                </button>
              </>
            ) : (
              <Link to="/log-masuk" className="btn-primary py-2 px-4 text-xs">
                Log Masuk Rasmi
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Kulit Rasmi BACAANKU (Maklumat identiti dipaparkan HANYA bagi Pelajar) */}
          <div className="lg:col-span-5 mx-auto w-full max-w-[400px]">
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
            />
          </div>

          {/* Pilihan Peranan Berkawal */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1 text-xs font-bold text-[#064B3B]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Pengesahan Identiti &amp; Kawalan Akses Berlapis (RBAC + RLS)
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-[#102A43]">
                {authProfile
                  ? `Selamat Datang, ${authProfile.full_name}`
                  : 'Gerbang Kulit Buku BACAANKU'}
              </h1>
              <p className="mt-1.5 text-sm text-[#657786]">
                {authProfile
                  ? `Akaun anda disahkan sebagai ${ROLE_LABELS[authProfile.role]}. Klik bahagian peranan yang dibenarkan di bawah untuk meneruskan ke dashboard anda.`
                  : 'Sila klik bahagian peranan yang berkenaan. Sebaik sahaja Supabase Auth disambungkan, setiap bahagian peranan hanya boleh dibuka oleh akaun rasmi yang disahkan.'}
              </p>

              <div className="mt-6 space-y-3">
                {ROLE_CARDS.map((card) => {
                  const isUnlocked = authProfile
                    ? card.allowedFor.includes(authProfile.role)
                    : !isSupabaseConfigured;

                  const icon =
                    card.role === 'student' ? (
                      <BookOpen className="h-5 w-5" />
                    ) : card.role === 'teacher' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" />
                    );

                  if (!isUnlocked) {
                    return (
                      <div
                        key={card.role}
                        aria-disabled="true"
                        className="flex items-start justify-between gap-4 rounded-xl border border-[#D8E1E8] bg-[#F4F7F5] p-4 opacity-70 cursor-not-allowed"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
                            <Lock className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-sm font-bold text-[#102A43]">
                                {card.title}
                              </h2>
                              <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-[#C0392B]">
                                Terkunci – Peranan Tidak Dibenarkan
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#657786]">{card.subtitle}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={card.role}
                      type="button"
                      onClick={() => handleOpenRole(card)}
                      className="w-full text-left flex items-start justify-between gap-4 rounded-xl border-2 border-[#087A55]/30 bg-white p-4 hover:border-[#087A55] hover:bg-[#EDF7F3]/50 shadow-sm transition group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55] group-hover:bg-[#087A55] group-hover:text-white transition">
                          {icon}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-bold text-[#102A43]">
                              {card.title}
                            </h2>
                            <span className="rounded-full bg-[#EDF7F3] border border-[#A5DFC9] px-2 py-0.5 text-[10px] font-bold text-[#064B3B]">
                              {authProfile ? 'Akses Disahkan' : 'Mod Semakan UI'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#657786]">{card.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className="mt-2 h-5 w-5 shrink-0 text-[#087A55] group-hover:translate-x-0.5 transition" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      <DashboardFooter />
    </div>
  );
}
