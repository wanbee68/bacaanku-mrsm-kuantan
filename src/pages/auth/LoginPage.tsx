import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info, LogIn, ShieldCheck } from 'lucide-react';
import { OfficialLogoSlot } from '../../components/brand/OfficialLogoSlot';
import { ROLE_LABELS } from '../../constants/navigation';
import { useAppShell } from '../../context/AppShellContext';
import { supabase } from '../../lib/supabase';
import { authService } from '../../services/authService';
import type { UserRoleCode } from '../../types/database';

const ALLOWED_FOR_PORTAL: Record<UserRoleCode, UserRoleCode[]> = {
  student: ['student', 'super_admin'],
  teacher: ['teacher', 'super_admin'],
  super_admin: ['super_admin'],
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const rawPeranan = searchParams.get('peranan') as UserRoleCode | null;
  const requestedRole: UserRoleCode | null =
    rawPeranan && rawPeranan in ALLOWED_FOR_PORTAL ? rawPeranan : null;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const navigate = useNavigate();
  const { refreshAuthProfile } = useAppShell();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (cooldownSeconds > 0) {
      setFeedback(
        `Terlalu banyak percubaan gagal. Sila tunggu ${cooldownSeconds} saat sebelum mencuba lagi.`
      );
      return;
    }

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

    if (res.error || !res.data) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= MAX_FAILED_ATTEMPTS && authService.isReady()) {
        setCooldownSeconds(LOCKOUT_SECONDS);
        setFailedAttempts(0);
        setFeedback(
          `Percubaan log masuk gagal berulang. Akses borang dikunci selama ${LOCKOUT_SECONDS} saat demi keselamatan.`
        );
      } else {
        setFeedback(res.error ?? 'Log masuk gagal. Sila cuba semula.');
      }
      return;
    }

    // Semakan ketat peranan: sekat cubaan masuk ke portal peranan yang tidak dibenarkan
    if (requestedRole && !ALLOWED_FOR_PORTAL[requestedRole].includes(res.data.role)) {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setFeedback(
        `Akses ditolak: Akaun anda berdaftar sebagai ${ROLE_LABELS[res.data.role]} dan tidak dibenarkan log masuk melalui Portal ${ROLE_LABELS[requestedRole]}.`
      );
      return;
    }

    setFailedAttempts(0);
    await refreshAuthProfile();
    // Selepas berjaya log masuk, paparkan Gerbang Kulit Buku Rasmi BACAANKU
    navigate('/gerbang', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#657786] hover:text-[#087A55]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Kulit Utama BACAANKU
        </Link>

        <div className="rounded-2xl border border-[#D8E1E8] bg-white shadow-book overflow-hidden">
          <div className="bg-gradient-to-r from-[#102A43] to-[#064B3B] px-6 py-6 text-white">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <OfficialLogoSlot institution="MARA" variant="dark" size="sm" />
                <OfficialLogoSlot institution="MRSM" variant="dark" size="sm" />
              </div>
              {requestedRole && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D6A63A]/60 bg-[#D6A63A]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#F2DC9B]">
                  <ShieldCheck className="h-3 w-3" />
                  Portal {ROLE_LABELS[requestedRole]}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold">
              {requestedRole
                ? `Log Masuk ${ROLE_LABELS[requestedRole]}`
                : 'Log Masuk BACAANKU'}
            </h1>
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
                  Sistem tidak menggunakan login olokan bagi menjaga integriti keselamatan.
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                {requestedRole === 'student'
                  ? 'Username Pelajar Berdaftar'
                  : requestedRole === 'teacher'
                    ? 'ID Guru / E-mel Rasmi'
                    : requestedRole === 'super_admin'
                      ? 'ID Super Admin / E-mel Rasmi'
                      : 'Username / ID Pengguna (Pelajar, Guru atau Super Admin)'}
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  requestedRole === 'student'
                    ? 'Contoh: ahmad_faris'
                    : requestedRole === 'teacher'
                      ? 'Contoh: guruku1'
                      : requestedRole === 'super_admin'
                        ? 'Contoh: sadminbacaktn68'
                        : 'Contoh: ahmad_faris, guruku1 atau sadminbacaktn68'
                }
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

            <button
              type="submit"
              disabled={submitting || cooldownSeconds > 0}
              className="btn-primary w-full"
            >
              <LogIn className="h-4 w-4" />
              {cooldownSeconds > 0
                ? `Tunggu ${cooldownSeconds}s…`
                : submitting
                  ? 'Mengesahkan…'
                  : 'Log Masuk Selamat'}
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
