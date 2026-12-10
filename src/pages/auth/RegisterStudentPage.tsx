import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, UserPlus } from 'lucide-react';
import { OfficialLogoSlot } from '../../components/brand/OfficialLogoSlot';
import {
  DEFAULT_ACADEMIC_YEAR,
  getClassesByFormLevel,
} from '../../constants/classes';
import { FORM_LEVEL_OPTIONS } from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import {
  authService,
  isValidUsername,
  normalizeUsername,
} from '../../services/authService';
import type { ClassRow } from '../../types/database';

/**
 * Borang Pendaftaran Khas Pelajar BACAANKU MRSM Kuantan.
 * Maklumat wajib: Nama Penuh, Tingkatan (1–5), Kelas (Amanah/Bestari/Cemerlang/Dinamik/Efisyen/Fasih),
 * Username unik dinamik, Kata Laluan & Pengesahan Kata Laluan.
 */
export function RegisterStudentPage() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [formLevel, setFormLevel] = useState<number | ''>('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [dbClasses, setDbClasses] = useState<ClassRow[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { refreshAuthProfile } = useAppShell();

  useEffect(() => {
    void (async () => {
      const res = await authService.fetchActiveClasses();
      if (res.data) {
        setDbClasses(res.data);
      }
    })();
  }, []);

  const usingLiveClasses = dbClasses.length > 0;
  const availableClasses =
    formLevel === ''
      ? []
      : usingLiveClasses
        ? dbClasses
            .filter((c) => c.form_level === formLevel)
            .map((c) => ({ id: c.id, label: c.name }))
        : getClassesByFormLevel(formLevel).map((c) => ({
            id: c.code,
            label: c.displayName,
          }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSuccessMessage(null);

    const cleanName = fullName.trim();
    const cleanUser = normalizeUsername(username);

    if (cleanName.length < 3) {
      setFeedback('Nama penuh wajib diisi (minimum 3 aksara).');
      return;
    }
    if (!isValidUsername(cleanUser)) {
      setFeedback(
        'Username mestilah 3–32 aksara menggunakan huruf kecil, nombor, titik (.), sengkang (-) atau garis bawah (_) tanpa ruang kosong.'
      );
      return;
    }
    if (formLevel === '' || !selectedClassId) {
      setFeedback('Sila pilih Tingkatan dan Kelas rasmi MRSM Kuantan.');
      return;
    }
    if (password.length < 8) {
      setFeedback('Kata laluan dinamik mestilah sekurang-kurangnya 8 aksara.');
      return;
    }
    if (password !== confirmPassword) {
      setFeedback('Pengesahan kata laluan tidak sepadan.');
      return;
    }

    setSubmitting(true);
    const res = await authService.registerStudent({
      fullName: cleanName,
      username: cleanUser,
      formLevel,
      classId: selectedClassId,
      password,
    });
    setSubmitting(false);

    if (res.error) {
      setFeedback(res.error);
      return;
    }

    if (res.data?.autoLoggedIn) {
      await refreshAuthProfile();
      navigate('/gerbang', { replace: true });
      return;
    }

    setSuccessMessage(
      `Pendaftaran akaun pelajar "${res.data?.username}" berjaya! Anda kini boleh terus log masuk menggunakan username dan kata laluan anda.`
    );
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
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
            <h1 className="text-2xl font-bold">Daftar Akses Pelajar BACAANKU</h1>
            <p className="mt-1 text-xs text-[#D2EFE4]">
              Sesi Akademik {DEFAULT_ACADEMIC_YEAR} · Tingkatan 1–5 (Amanah, Bestari, Cemerlang, Dinamik, Efisyen, Fasih)
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3] p-3 text-xs text-[#064B3B] flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#21865B]" />
              <span>
                <strong>Tiada e-mel diperlukan &amp; terus aktif:</strong> Pelajar
                mendaftar terus menggunakan Nama Penuh, Tingkatan, Kelas, Username unik
                dan Kata Laluan sendiri lalu boleh terus menggunakan BACAANKU serta-merta.
              </span>
            </div>

            {!authService.isReady() && (
              <div className="rounded-lg border border-[#F2DC9B] bg-[#FDF8EC] p-3 text-xs text-[#975A16] flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B7791F]" />
                <span>
                  Borang ini disambung terus kepada Supabase Auth &amp; trigger{' '}
                  <code className="font-mono">handle_new_auth_user()</code>. Tetapkan{' '}
                  <code className="font-mono">VITE_SUPABASE_URL</code> dan{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> untuk mengaktifkan
                  pendaftaran sebenar.
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                Nama Penuh Pelajar <span className="text-[#C0392B]">*</span>
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama penuh rasmi (dipaparkan pada kulit buku rekod)"
                className="book-input"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-form"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
                >
                  Tingkatan <span className="text-[#C0392B]">*</span>
                </label>
                <select
                  id="reg-form"
                  value={formLevel}
                  onChange={(e) => {
                    const nextVal = e.target.value === '' ? '' : Number(e.target.value);
                    setFormLevel(nextVal);
                    setSelectedClassId('');
                  }}
                  className="book-input"
                >
                  <option value="">— Pilih Tingkatan —</option>
                  {FORM_LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="reg-class"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
                >
                  Kelas <span className="text-[#C0392B]">*</span>
                </label>
                <select
                  id="reg-class"
                  disabled={formLevel === ''}
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="book-input"
                >
                  <option value="">
                    {formLevel === '' ? 'Pilih tingkatan dahulu' : '— Pilih Kelas —'}
                  </option>
                  {availableClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                Username Dinamik / Nama Timangan Unik{' '}
                <span className="text-[#C0392B]">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: iris_sofia5b (huruf kecil & nombor, unik)"
                className="book-input font-mono"
              />
              <p className="mt-1 text-[11px] text-[#657786]">
                Dinormalisasi kepada huruf kecil bagi mengelakkan pendaftaran berganda.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
                >
                  Kata Laluan Dinamik <span className="text-[#C0392B]">*</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 aksara"
                  className="book-input"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
                >
                  Sahkan Kata Laluan <span className="text-[#C0392B]">*</span>
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulang kata laluan"
                  className="book-input"
                />
              </div>
            </div>

            {feedback && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-[#C0392B]"
              >
                {feedback}
              </div>
            )}

            {successMessage && (
              <div className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-2.5 text-xs text-[#064B3B] flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#21865B]" />
                <span>{successMessage}</span>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Mendaftarkan Akaun…' : 'Daftar Akaun Pelajar'}
            </button>

            <div className="pt-2 text-center text-xs text-[#657786]">
              Sudah mempunyai akaun?{' '}
              <Link
                to="/log-masuk"
                className="font-bold text-[#087A55] hover:underline"
              >
                Log masuk di sini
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
