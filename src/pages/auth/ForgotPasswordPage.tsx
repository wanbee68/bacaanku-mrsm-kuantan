import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { OfficialLogoSlot } from '../../components/brand/OfficialLogoSlot';
import { authService } from '../../services/authService';

/**
 * Halaman Lupa Kata Laluan menepati docs/BACAANKU_MASTER_SPECIFICATION.md Seksyen 6.3
 * & docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 4.
 */
export function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim()) {
      setErrorMsg('Sila masukkan e-mel rasmi atau username berdaftar anda.');
      return;
    }

    setLoading(true);
    const res = await authService.requestPasswordReset(identifier.trim());
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/log-masuk"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#657786] hover:text-[#087A55]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Log Masuk
        </Link>

        <div className="rounded-2xl border border-[#D8E1E8] bg-white shadow-book overflow-hidden">
          <div className="bg-gradient-to-r from-[#102A43] to-[#064B3B] px-6 py-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <OfficialLogoSlot institution="MARA" variant="dark" size="sm" />
              <OfficialLogoSlot institution="MRSM" variant="dark" size="sm" />
            </div>
            <h1 className="text-xl font-bold">Pemulihan Kata Laluan</h1>
            <p className="mt-1 text-xs text-[#D2EFE4]">
              BACAANKU · Unit Bahasa Melayu MRSM Kuantan
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {submitted ? (
              <div className="rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4 text-xs text-[#064B3B] flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#21865B]" />
                <div>
                  <p className="font-bold">Permintaan Dihantar</p>
                  <p className="mt-1 leading-relaxed">
                    Jika akaun dengan e-mel yang dimasukkan wujud, pautan tetapan semula
                    kata laluan telah dihantar. Bagi pelajar yang menggunakan username
                    tanpa e-mel peribadi, sila hubungi guru kelas atau Super Admin Unit
                    Bahasa Melayu untuk bantuan penetapan semula kata laluan.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-[#657786]">
                  Masukkan e-mel rasmi anda untuk menerima pautan tetapan semula kata
                  laluan daripada Supabase Auth. Pelajar tanpa e-mel rasmi boleh meminta
                  Super Admin menetapkan semula akses akaun.
                </p>
                <div>
                  <label
                    htmlFor="reset-identifier"
                    className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
                  >
                    E-mel Rasmi / Username
                  </label>
                  <input
                    id="reset-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Masukkan e-mel atau username anda"
                    className="book-input"
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-[#C0392B]">
                    {errorMsg}
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn-primary w-full">
                  <KeyRound className="h-4 w-4" />
                  {loading ? 'Menghantar…' : 'Hantar Pautan Pemulihan'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
