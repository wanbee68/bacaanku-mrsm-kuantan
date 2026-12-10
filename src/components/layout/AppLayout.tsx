import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileDown,
  FilePenLine,
  History,
  Layers,
  LayoutDashboard,
  ListOrdered,
  LogIn,
  LogOut,
  Menu,
  Paperclip,
  Search,
  Settings,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import { DashboardFooter } from './DashboardFooter';
import {
  ROLE_LABELS,
  ROLE_NAVIGATION,
  type NavItemConfig,
} from '../../constants/navigation';
import { useAppShell } from '../../context/AppShellContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import type { SemesterNumber, UserRoleCode } from '../../types/database';

function NavIcon({ name, className }: { name: NavItemConfig['icon']; className?: string }) {
  const props = { className: className ?? 'h-4 w-4 shrink-0' };
  switch (name) {
    case 'layout-dashboard':
      return <LayoutDashboard {...props} />;
    case 'book-open':
      return <BookOpen {...props} />;
    case 'list-ordered':
      return <ListOrdered {...props} />;
    case 'file-pen':
      return <FilePenLine {...props} />;
    case 'paperclip':
      return <Paperclip {...props} />;
    case 'award':
      return <Award {...props} />;
    case 'file-down':
      return <FileDown {...props} />;
    case 'user':
      return <User {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'search':
      return <Search {...props} />;
    case 'check-circle':
      return <CheckCircle2 {...props} />;
    case 'bar-chart':
      return <BarChart3 {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'history':
      return <History {...props} />;
  }
}

const DEFAULT_PATH_BY_ROLE: Record<UserRoleCode, string> = {
  student: '/buku/kulit',
  teacher: '/guru/dashboard',
  super_admin: '/admin/dashboard',
};

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { authProfile, signOut, previewRole, setPreviewRole, activeSemester, setActiveSemester } = useAppShell();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (authProfile) return;
    if (location.pathname.startsWith('/guru/')) {
      setPreviewRole('teacher');
    } else if (location.pathname.startsWith('/admin/')) {
      setPreviewRole('super_admin');
    } else if (location.pathname.startsWith('/pelajar/')) {
      setPreviewRole('student');
    }
  }, [authProfile, location.pathname, setPreviewRole]);

  const navItems = ROLE_NAVIGATION[previewRole];
  const mobileBottomItems = navItems.slice(0, 5);

  const handleSwitchRole = (role: UserRoleCode) => {
    setPreviewRole(role);
    setMobileMenuOpen(false);
    navigate(DEFAULT_PATH_BY_ROLE[role]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-navyAcademic-900 text-slate-100 border-r border-navyAcademic-800">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldAcademic-700 text-goldAcademic-200 ring-1 ring-goldAcademic-500/40 font-serif text-lg font-extrabold">
              B
            </div>
            <div>
              <div className="font-serif text-lg font-bold tracking-wide text-white group-hover:text-goldAcademic-200 transition">
                BACAANKU
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-emeraldAcademic-200">
                MRSM Kuantan
              </div>
            </div>
          </Link>
        </div>

        {/* Identiti Sesi atau Penukar Struktur Navigasi (HANYA bila pra-Supabase tempatan) */}
        <div className="px-4 py-3 border-b border-white/10 bg-navyAcademic-950/60">
          {authProfile ? (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-goldAcademic-200">
                Sesi Disahkan ({ROLE_LABELS[authProfile.role]})
              </p>
              <p className="truncate text-sm font-bold text-white">
                {authProfile.full_name}
              </p>
              <p className="truncate font-mono text-[11px] text-emeraldAcademic-200">
                @{authProfile.username}
              </p>
              <Link
                to="/gerbang"
                className="mt-1 inline-block text-[11px] font-semibold text-goldAcademic-200 underline hover:text-white"
              >
                Kembali ke Kulit &amp; Gerbang
              </Link>
            </div>
          ) : isSupabaseConfigured ? (
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-goldAcademic-200">
                Mod Keselamatan Aktif
              </p>
              <p className="text-[11px] text-slate-300">
                Akses dikawal sepenuhnya oleh Supabase Auth &amp; RLS.
              </p>
            </div>
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-goldAcademic-200/90 mb-2">
                Semakan Navigasi Tempatan
              </p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/5 p-1">
                {(['student', 'teacher', 'super_admin'] as UserRoleCode[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSwitchRole(role)}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition ${
                      previewRole === role
                        ? 'bg-emeraldAcademic-700 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {ROLE_LABELS[role]}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-slate-400">
                Dikunci automatik apabila Supabase Auth disambungkan.
              </p>
            </>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navigasi Utama">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-emeraldAcademic-800 text-white shadow-sm ring-1 ring-goldAcademic-500/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <NavIcon name={item.icon} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.phaseTag && (
                <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-goldAcademic-200">
                  {item.phaseTag}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          {authProfile ? (
            <button
              type="button"
              onClick={() => {
                void signOut().then(() => navigate('/log-masuk'));
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/20 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Keluar
            </button>
          ) : (
            <Link
              to="/log-masuk"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Log Masuk / Daftar Akaun
            </Link>
          )}
          <p className="text-center text-[10px] text-slate-400">
            Unit Bahasa Melayu · MRSM Kuantan
          </p>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navyAcademic-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-col bg-navyAcademic-900 text-white shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <div>
                <div className="font-serif text-lg font-bold">BACAANKU</div>
                <div className="text-[10px] uppercase tracking-widest text-emeraldAcademic-200">
                  MRSM Kuantan · Unit Bahasa Melayu
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Tutup menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!authProfile && !isSupabaseConfigured && (
              <div className="px-4 py-3 border-b border-white/10 bg-navyAcademic-950/60">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-goldAcademic-200 mb-2">
                  Semakan Navigasi Tempatan
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/5 p-1">
                  {(['student', 'teacher', 'super_admin'] as UserRoleCode[]).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleSwitchRole(role)}
                      className={`rounded-md px-2 py-1.5 text-[11px] font-semibold ${
                        previewRole === role
                          ? 'bg-emeraldAcademic-700 text-white'
                          : 'text-slate-300'
                      }`}
                    >
                      {ROLE_LABELS[role]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-emeraldAcademic-800 text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <NavIcon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                  {item.phaseTag && (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-goldAcademic-200">
                      {item.phaseTag}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-white/10 p-4">
              {authProfile ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOut().then(() => navigate('/log-masuk'));
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Keluar
                </button>
              ) : (
                <Link
                  to="/log-masuk"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Log Masuk / Daftar Akaun
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-navyAcademic-900 hover:bg-slate-50"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-base font-bold text-navyAcademic-900 lg:hidden">
                    BACAANKU
                  </span>
                  <span className="inline-flex items-center rounded-md bg-emeraldAcademic-50 border border-emeraldAcademic-200 px-2 py-0.5 text-[11px] font-bold text-emeraldAcademic-800">
                    Peranan: {ROLE_LABELS[previewRole]}
                  </span>
                  <span className="hidden sm:inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                    Unit Bahasa Melayu · MRSM Kuantan
                  </span>
                </div>
              </div>
            </div>

            {/* Pemilih Semester (Semester 1 / Semester 2) */}
            <div className="flex items-center gap-2">
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                role="group"
                aria-label="Pemilih Semester"
              >
                {([1, 2] as SemesterNumber[]).map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setActiveSemester(sem)}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      activeSemester === sem
                        ? 'bg-emeraldAcademic-800 text-white shadow-sm'
                        : 'text-slate-600 hover:text-navyAcademic-900'
                    }`}
                  >
                    Sem {sem}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 px-4 py-6 pb-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <div className="pb-16 lg:pb-0">
          <DashboardFooter />
        </div>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Navigasi Pantas Telefon"
          className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white px-1 py-1.5 shadow-lg lg:hidden"
        >
          {mobileBottomItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                  isActive
                    ? 'text-emeraldAcademic-800 bg-emeraldAcademic-50'
                    : 'text-slate-500 hover:text-navyAcademic-900'
                }`
              }
            >
              <NavIcon name={item.icon} className="h-4 w-4" />
              <span className="truncate max-w-[60px]">{item.shortLabel}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
