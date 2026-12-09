import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, LogIn } from 'lucide-react';
import { OfficialLogoSlot } from '../../components/brand/OfficialLogoSlot';
import { useAppShell } from '../../context/AppShellContext';
import { authService } from '../../services/authService';
import type { UserRoleCode } from '../../types/database';

const ROLE_HOME: Record<UserRoleCode, string> = {
  student: '/buku/kulit',
  teacher: '/guru/pelajar',
  super_admin: '/admin/dashboard',
};

export function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshAuthProfile } = useAppShell();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!identifier.trim() || !password) {
      setFeedback('Sila masukkan username / e-mel rasmi dan kata laluan anda.');
      return;
    }

    setSubmitting(true);
    const res = await authService.signIn({
      identifier: identifier.trim(),
      password,
    });
    setSubmitting(false);

    if (res.error) {
      setFeedback(res.error);
      return;
    }

    if (res.data) {
      await refreshAuthProfile();
      navigate(ROLE_HOME[res.data.role], { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#657786] hover:text-[#087A55]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Portal Utama
        </Link>

        <div className="rounded-2xl border border-[#D8E1E8] bg-white shadow-book overflow-hidden">
          <div className="bg-gradient-to-r from-[#102A43] to-[#064B3B] px-6 py-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <OfficialLogoSlot institution="MARA" variant="dark" size="sm" />
              <OfficialLogoSlot institution="MRSM" variant="dark" size="sm" />
            </div>
            <h1 className="text-2xl font-bold">Log Masuk BACAANKU</h1>
            <p className="mt-1 text-xs text-[#D2EFE4]">
              Maktab Rendah Sains MARA Kuantan · Unit Bahasa Melayu
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {!authService.isReady() && (
              <div className="rounded-lg border border-[#F2DC9B] bg-[#FDF8EC] p-3 text-xs text-[#975A16] flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B7791F]" />
                <span>
                  Sambungan <strong>Supabase Auth</strong> belum ditetapkan dalam{' '}
                  <code className="font-mono">.env</code> / Netlify Environment Variables.
                  Sistem tidak menggunakan login olokan.
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                Username Pelajar atau E-mel Rasmi Guru/Admin
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Contoh: ahmad_faris atau guru@mrsmkuantan.edu.my"
                className="book-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43]"
                >
                  Kata Laluan
                </label>
                <Link
                  to="/lupa-kata-laluan"
                  className="text-xs font-semibold text-[#087A55] hover:underline"
                >
                  Lupa kata laluan?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="book-input"
              />
            </div>

            {feedback && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-[#C0392B]"
              >
                {feedback}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Mengesahkan…' : 'Log Masuk'}
            </button>

            <div className="pt-2 flex flex-col items-center gap-1.5 text-xs text-[#657786]">
              <p>
                Pelajar baharu MRSM Kuantan?{' '}
                <Link
                  to="/daftar-pelajar"
                  className="font-bold text-[#087A55] hover:underline"
                >
                  Daftar akses pengguna BACAANKU
                </Link>
              </p>
              <Link to="/bantuan" className="text-[#657786] hover:text-[#102A43] underline">
                Bantuan &amp; Soalan Lazim (FAQ)
              </Link>
            </div>
          </form>
        </div>
        <p className="mt-5 text-center text-xs text-[#657786]">
          Dashboard BACAANKU dibangunkan oleh CikguWanBee ©2026
        </p>
      </div>
    </div>
  );
}
