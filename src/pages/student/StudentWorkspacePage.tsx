import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  KeyRound,
  Printer,
} from 'lucide-react';
import { StatusBadge } from '../../components/brand/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UiStates';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import {
  formatRecordNumber,
  MAX_RECORDS_PER_SEMESTER,
  RECORD_STATUS_META,
} from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { BookCoverPage } from '../book/BookCoverPage';
import { TableOfContentsPage } from '../book/TableOfContentsPage';
import { bookService, type BookSummaryDto } from '../../services/bookService';
import { recordService } from '../../services/recordService';
import {
  downloadRecordsCsv,
  mapReadingRecordsForExport,
} from '../../services/reportService';
import type { ReadingRecordRow } from '../../types/database';

/**
 * Dashboard Pelajar Sebenar – mengira statistik daripada PostgreSQL Supabase (`get_book_summary`).
 * Tiada angka demo hardcoded; memaparkan empty state apabila belum login / tiada rekod.
 */
export function StudentDashboardPage() {
  const { authProfile, activeSemester, coverIdentity } = useAppShell();
  const [summary, setSummary] = useState<BookSummaryDto | null>(null);
  const [records, setRecords] = useState<ReadingRecordRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStudentData = async () => {
    if (!isSupabaseConfigured || !authProfile) return;
    setLoading(true);
    setErrorMsg(null);

    const booksRes = await bookService.getStudentBooks(authProfile.id);
    if (booksRes.error) {
      setErrorMsg(booksRes.error);
      setLoading(false);
      return;
    }

    const activeBook = booksRes.data?.[0];
    if (!activeBook) {
      setSummary(null);
      setRecords([]);
      setLoading(false);
      return;
    }

    const [sumRes, recRes] = await Promise.all([
      bookService.getBookSummary(activeBook.id),
      recordService.listBookRecords(activeBook.id),
    ]);

    setLoading(false);
    if (sumRes.error) setErrorMsg(sumRes.error);
    if (sumRes.data) setSummary(sumRes.data);
    if (recRes.data) setRecords(recRes.data);
  };

  useEffect(() => {
    void loadStudentData();
  }, [authProfile?.id, activeSemester]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-gradient-to-r from-[#102A43] to-[#064B3B] p-6 text-white shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F2DC9B]">
          Portal Pelajar · MRSM Kuantan
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">
          {authProfile
            ? `Selamat Datang, ${authProfile.full_name}`
            : 'Dashboard Pelajar BACAANKU'}
        </h1>
        <p className="mt-1 text-xs text-[#D2EFE4]">
          Semester {activeSemester} · Tahun Akademik {coverIdentity.academicYear} · Kapasiti{' '}
          {MAX_RECORDS_PER_SEMESTER} rekod per semester
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/buku/kulit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#087A55] px-4 py-2 text-xs font-bold text-white hover:bg-[#076849] transition"
          >
            <BookOpen className="h-4 w-4" />
            Buka Buku Rekod Saya
          </Link>
          <Link
            to="/buku/rekod/1"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6A63A] px-4 py-2 text-xs font-bold text-[#102A43] hover:bg-[#E2B854] transition"
          >
            Isi Rekod Bacaan
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/pelajar/eksport-pdf"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition"
          >
            <FileDown className="h-4 w-4" />
            Muat Turun PDF
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured || !authProfile ? (
        <EmptyState
          title="Log Masuk Diperlukan untuk Statistik Sebenar"
          description={`Dashboard pelajar tidak memaparkan angka rekaan. Sebaik sahaja projek Supabase disambungkan (.env) dan anda log masuk menggunakan akaun pelajar aktif, jumlah rekod, status pengesahan guru dan baki daripada ${MAX_RECORDS_PER_SEMESTER} akan dikira secara langsung daripada pangkalan data.`}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/log-masuk" className="btn-primary">
                Log Masuk Pelajar
              </Link>
              <Link to="/buku/kulit" className="btn-secondary">
                Semak Templat Buku Rekod
              </Link>
            </div>
          }
        />
      ) : loading ? (
        <LoadingState label="Memuatkan ringkasan buku rekod anda…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadStudentData()} />
      ) : !summary ? (
        <EmptyState
          title="Tiada Buku Rekod Aktif Ditemui"
          description="Buku rekod bagi semester ini belum diwujudkan. Hubungi guru kelas atau Super Admin jika pendaftaran kelas anda baru disahkan."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <div className="rounded-xl border border-[#D8E1E8] bg-white p-4">
              <p className="text-xs font-semibold text-[#657786]">Jumlah Rekod</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#102A43]">
                {summary.total_records}
              </p>
            </div>
            <div className="rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4">
              <p className="text-xs font-semibold text-[#064B3B]">Disahkan Guru</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#21865B]">
                {summary.approved_count}
              </p>
            </div>
            <div className="rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-4">
              <p className="text-xs font-semibold text-[#975A16]">Menunggu Semakan</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#B7791F]">
                {summary.submitted_count + summary.in_review_count}
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
              <p className="text-xs font-semibold text-orange-800">Perlu Pembetulan</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-orange-700">
                {summary.revision_requested_count}
              </p>
            </div>
            <div className="rounded-xl border border-[#D8E1E8] bg-white p-4 col-span-2 md:col-span-1">
              <p className="text-xs font-semibold text-[#657786]">
                Baki / {summary.capacity}
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#087A55]">
                {summary.remaining_capacity}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#102A43] mb-4">
              Rekod Bacaan Terkini
            </h2>
            {records.length === 0 ? (
              <EmptyState
                title="Belum Ada Rekod Bacaan"
                description={`Mulakan rekod bacaan pertama anda daripada kapasiti ${MAX_RECORDS_PER_SEMESTER} rekod semester ini.`}
                action={
                  <Link to="/buku/rekod/1" className="btn-primary">
                    Cipta Rekod Bacaan #001
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-[#D8E1E8]">
                {records.slice(0, 10).map((rec) => (
                  <Link
                    key={rec.id}
                    to={`/buku/rekod/${rec.sequence_no}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-[#F4F7F5] px-2 rounded-lg transition"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#087A55] mr-2">
                        #{formatRecordNumber(rec.sequence_no)}
                      </span>
                      <span className="text-sm font-semibold text-[#102A43]">
                        {rec.material_title || '(Tanpa Tajuk)'}
                      </span>
                      <p className="text-xs text-[#657786]">
                        {rec.reading_date ?? '—'} · {rec.theme_name_snapshot ?? 'Tema belum dipilih'}
                      </p>
                    </div>
                    <StatusBadge status={rec.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Pencapaian & Liputan Tema DSKP Rasmi */
export function StudentAchievementsPage() {
  const { activeSemester, recordsBySemester } = useAppShell();
  const semRecords = Object.values(recordsBySemester[activeSemester]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Pencapaian &amp; Liputan Tema DSKP (Semester {activeSemester})
            </h1>
            <p className="text-xs text-[#657786]">
              Kiraan liputan merentas {DSKP_KSSM_THEMES.length} tema rasmi yang disahkan
              oleh Unit Bahasa Melayu MRSM Kuantan.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DSKP_KSSM_THEMES.map((theme) => {
            const count = semRecords.filter(
              (r) => r.themeSequenceNo === theme.sequenceNo
            ).length;
            return (
              <div
                key={theme.sequenceNo}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#087A55] font-mono text-xs font-bold text-white">
                    {theme.sequenceNo}
                  </span>
                  <span className="truncate text-sm font-medium text-[#102A43]">
                    {theme.name}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-white border border-[#D8E1E8] px-2.5 py-0.5 font-mono text-xs font-bold text-[#064B3B]">
                  {count} rekod
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Muat Turun Buku Rekod PDF Potret & CSV/Excel */
export function StudentExportPdfPage() {
  const { activeSemester, coverIdentity, recordsBySemester } = useAppShell();
  const filledRecords = Object.values(recordsBySemester[activeSemester]).filter(
    (r) => r.materialTitle.trim() !== '' || r.readingDate !== ''
  );

  const handleExportCsv = () => {
    downloadRecordsCsv(
      filledRecords.map((r) => ({
        studentName: coverIdentity.fullName,
        className: `${coverIdentity.formLevel} ${coverIdentity.className}`.trim(),
        sequenceNo: r.sequenceNo,
        readingDate: r.readingDate,
        themeName: r.themeNameSnapshot,
        materialTitle: r.materialTitle,
        sourceType: r.sourceType,
        sourceDetail: r.sourceOther,
        synopsis: r.synopsis,
        statusLabel: RECORD_STATUS_META[r.status].label,
        submittedAt: r.submittedAt ?? '',
      })),
      `BACAANKU-Sem${activeSemester}-${coverIdentity.academicYear}`
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="no-print rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Muat Turun Buku Rekod PDF &amp; Eksport Data
        </h1>
        <p className="mt-1 text-sm text-[#657786]">
          Susunan cetakan potret rasmi: Kulit Utama → Daftar Kandungan → Rekod Bacaan &amp;
          Lampiran (tanpa butang atau bar navigasi).
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary"
          >
            <Printer className="h-4 w-4" />
            Cetak / Simpan sebagai PDF Potret
          </button>
          <button
            type="button"
            disabled={filledRecords.length === 0}
            onClick={handleExportCsv}
            className="btn-secondary"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Eksport Senarai ke Excel / CSV ({filledRecords.length} rekod)
          </button>
        </div>
      </div>

      {/* Print-Mode Preview Container */}
      <div className="space-y-8">
        <BookCoverPage mode="print" />
        <div className="break-before-page">
          <TableOfContentsPage mode="print" />
        </div>
      </div>
    </div>
  );
}

/** Profil Pelajar & Tukar Kata Laluan Selamat */
export function StudentProfilePage() {
  const { authProfile, coverIdentity } = useAppShell();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (newPassword.length < 8) {
      setMsg('Kata laluan baharu mestilah sekurang-kurangnya 8 aksara.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsg('Pengesahan kata laluan tidak sepadan.');
      return;
    }
    if (!supabase || !authProfile) {
      setMsg('Tukar kata laluan memerlukan sesi Supabase Auth yang aktif.');
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setMsg('Kata laluan berjaya dikemas kini.');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">Profil Pelajar</h1>
        <p className="mt-1 text-xs text-[#657786]">
          Pertukaran kelas, tingkatan dan peranan hanya boleh dilakukan oleh Super Admin
          Unit Bahasa Melayu MRSM Kuantan.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-3.5">
            <p className="text-[11px] font-bold uppercase text-[#657786]">Nama Penuh</p>
            <p className="mt-1 text-sm font-bold text-[#102A43]">
              {authProfile?.full_name || coverIdentity.fullName || '— Belum log masuk —'}
            </p>
          </div>
          <div className="rounded-xl border border-[#D8E1E8] bg-[#F4F7F5]/60 p-3.5">
            <p className="text-[11px] font-bold uppercase text-[#657786]">Username</p>
            <p className="mt-1 font-mono text-sm font-bold text-[#087A55]">
              {authProfile?.username || coverIdentity.nickname || '—'}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#087A55]" />
          <h2 className="text-base font-bold text-[#102A43]">Tukar Kata Laluan</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">
              Kata Laluan Baharu
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 aksara"
              className="book-input"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">
              Sahkan Kata Laluan Baharu
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulang kata laluan baharu"
              className="book-input"
            />
          </div>
        </div>

        {msg && (
          <div className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-2 text-xs text-[#064B3B] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Menyimpan…' : 'Kemas Kini Kata Laluan'}
        </button>
      </form>
    </div>
  );
}

export { mapReadingRecordsForExport };
