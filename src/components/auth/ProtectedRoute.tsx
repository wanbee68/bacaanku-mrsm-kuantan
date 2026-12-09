import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { LoadingState } from '../common/UiStates';
import { ROLE_LABELS } from '../../constants/navigation';
import { useAppShell } from '../../context/AppShellContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import type { UserRoleCode } from '../../types/database';

interface ProtectedRouteProps {
  allowedRoles: UserRoleCode[];
  children: ReactNode;
}

/**
 * Pengawal Laluan Berasaskan Peranan (RBAC Route Guard).
 * - Apabila Supabase Auth disambungkan (produksi / staging):
 *   1. Pengguna yang belum log masuk diarahkan terus ke `/log-masuk` dengan parameter `?peranan=...`.
 *   2. Akaun berstatus bukan `active` disekat sepenuhnya.
 *   3. Pengguna yang cuba menceroboh laluan peranan lain (cth. Pelajar cuba buka /guru atau /admin)
 *      disekat serta-merta dan dipaparkan skrin Akses Tidak Dibenarkan.
 * - Pertahanan berlapis: Kawalan sebenar data turut dikuatkuasakan di PostgreSQL RLS & RPC.
 */
export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { authProfile, authLoading } = useAppShell();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="mx-auto max-w-xl py-12 px-4">
        <LoadingState label="Mengesahkan sesi identiti & kebenaran peranan…" />
      </div>
    );
  }

  // Mod produksi / staging (Supabase disambungkan): penguatkuasaan ketat 100%
  if (isSupabaseConfigured) {
    if (!authProfile) {
      const requestedRole = allowedRoles[0] ?? 'student';
      const nextParam = encodeURIComponent(location.pathname + location.search);
      return (
        <Navigate
          to={`/log-masuk?peranan=${requestedRole}&next=${nextParam}`}
          replace
        />
      );
    }

    if (authProfile.account_status !== 'active') {
      return (
        <div className="mx-auto max-w-xl py-12 px-4">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#C0392B]" />
            <h1 className="text-lg font-bold text-[#102A43]">
              Akaun Belum Aktif atau Digantung
            </h1>
            <p className="text-sm text-[#657786]">
              Status akaun anda ialah <strong>{authProfile.account_status}</strong>. Hanya
              akaun berstatus <strong>active</strong> dibenarkan mengakses sistem BACAANKU.
            </p>
            <Link to="/log-masuk" className="btn-primary inline-flex">
              Kembali ke Halaman Log Masuk
            </Link>
          </div>
        </div>
      );
    }

    if (!allowedRoles.includes(authProfile.role)) {
      return (
        <div className="mx-auto max-w-xl py-12 px-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-[#C0392B]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-[#102A43]">
              Akses Disekat – Tiada Kebenaran Peranan
            </h1>
            <p className="text-sm text-[#657786]">
              Akaun anda berdaftar sebagai{' '}
              <strong className="text-[#102A43]">{ROLE_LABELS[authProfile.role]}</strong>{' '}
              dan tidak mempunyai kebenaran untuk membuka bahagian{' '}
              <strong>{allowedRoles.map((r) => ROLE_LABELS[r]).join(' / ')}</strong>.
            </p>
            <div className="pt-2 flex justify-center gap-2">
              <Link to="/gerbang" className="btn-primary">
                Kembali ke Gerbang Kulit BACAANKU
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
