import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Paperclip,
  Printer,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '../../components/brand/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/UiStates';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import {
  formatRecordNumber,
  MAX_RECORDS_PER_SEMESTER,
  RECORD_STATUS_META,
} from '../../constants/readingSources';
import { isSupabaseConfigured } from '../../lib/supabase';
import { downloadRecordsCsv } from '../../services/reportService';
import {
  verificationService,
  type AccessibleStudentSummary,
  type ReviewQueueItem,
  type TeacherStudentRecordDetail,
} from '../../services/verificationService';
import {
  countWords,
  getSynopsisWordStatus,
  SYNOPSIS_MAX_WORDS,
  SYNOPSIS_MIN_WORDS,
} from '../../utils/wordCount';
import type {
  RecordStatus,
  ReviewDecision,
} from '../../types/database';

/** Dashboard Guru Sebenar – statistik dikira daripada rekod sebenar dalam skop teacher_access */
export function TeacherDashboardPage() {
  const [queue, setQueue] = useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOverview = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await verificationService.fetchReviewQueue('all');
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setQueue(res.data);
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const submittedCount = queue.filter((r) => r.status === 'submitted').length;
  const inReviewCount = queue.filter((r) => r.status === 'in_review').length;
  const revisionCount = queue.filter((r) => r.status === 'revision_requested').length;
  const approvedCount = queue.filter((r) => r.status === 'approved').length;
  const rejectedRecords = queue.filter((r) => r.status === 'rejected');
  const rejectedCount = rejectedRecords.length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-gradient-to-r from-[#102A43] to-[#064B3B] p-6 text-white shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F2DC9B]">
          Portal Guru · Unit Bahasa Melayu MRSM Kuantan
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">
          Dashboard Pemantauan &amp; Perakuan Digital Guru
        </h1>
        <p className="mt-1 text-xs text-[#D2EFE4]">
          Semua statistik dan senarai rekod di bawah tertakluk kepada polisi RLS{' '}
          <code className="font-mono">teacher_access</code>.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/guru/pelajar"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#087A55] px-4 py-2 text-xs font-bold text-white hover:bg-[#076849]"
          >
            <Search className="h-4 w-4" />
            Semak Laporan Individu Murid
          </Link>
          <Link
            to="/guru/semakan"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6A63A] px-4 py-2 text-xs font-bold text-[#102A43] hover:bg-[#E2B854]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Senarai Semakan ({submittedCount})
          </Link>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Dashboard guru tidak memaparkan statistik palsu. Sambungkan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY dan log masuk dengan akaun guru aktif untuk melihat bilangan rekod menunggu semakan, dalam semakan, perlu pembetulan dan disahkan secara langsung."
        />
      ) : loading ? (
        <LoadingState label="Memuatkan ringkasan semakan guru…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadOverview()} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <Link
              to="/guru/semakan?status=submitted"
              className="rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-4 transition hover:shadow-md"
            >
              <p className="text-xs font-semibold text-[#975A16]">Menunggu Semakan</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#B7791F]">
                {submittedCount}
              </p>
            </Link>
            <Link
              to="/guru/semakan?status=in_review"
              className="rounded-xl border border-[#A5DFC9] bg-[#E6F8F5] p-4 transition hover:shadow-md"
            >
              <p className="text-xs font-semibold text-[#064B3B]">Dalam Semakan</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#087A55]">
                {inReviewCount}
              </p>
            </Link>
            <Link
              to="/guru/semakan?status=revision_requested"
              className="rounded-xl border border-orange-200 bg-orange-50 p-4 transition hover:shadow-md"
            >
              <p className="text-xs font-semibold text-orange-800">Perlu Pembetulan</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-orange-700">
                {revisionCount}
              </p>
            </Link>
            <Link
              to="/guru/semakan?status=approved"
              className="rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4 transition hover:shadow-md"
            >
              <p className="text-xs font-semibold text-[#064B3B]">Disahkan Guru</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#21865B]">
                {approvedCount}
              </p>
            </Link>
            <Link
              to="/guru/semakan?status=rejected"
              className="col-span-2 md:col-span-1 rounded-xl border border-rose-200 bg-rose-50 p-4 transition hover:shadow-md"
            >
              <p className="text-xs font-semibold text-rose-800">Ditolak Guru</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#C0392B]">
                {rejectedCount}
              </p>
            </Link>
          </div>

          {/* Paparan Rekod Bacaan yang Ditolak oleh Guru */}
          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 pb-3">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-[#C0392B]" />
                <div>
                  <h2 className="text-base font-bold text-[#102A43]">
                    Rekod Bacaan yang Ditolak oleh Guru ({rejectedCount})
                  </h2>
                  <p className="text-xs text-[#657786]">
                    Senarai rekod pelajar yang ditolak bagi pemantauan tindakan susulan guru.
                  </p>
                </div>
              </div>
              <Link
                to="/guru/semakan?status=rejected"
                className="text-xs font-bold text-[#C0392B] hover:underline"
              >
                Lihat Semua Rekod Ditolak →
              </Link>
            </div>

            {rejectedRecords.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#657786]">
                Tiada rekod bacaan yang ditolak buat masa ini.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-rose-50 text-rose-900 uppercase">
                    <tr>
                      <th className="px-3 py-2">Pelajar &amp; Kelas</th>
                      <th className="px-3 py-2">Rekod</th>
                      <th className="px-3 py-2">Tajuk Bahan &amp; Tema</th>
                      <th className="px-3 py-2">Tarikh</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100">
                    {rejectedRecords.slice(0, 10).map((item) => (
                      <tr key={item.id} className="hover:bg-rose-50/40">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-[#102A43]">{item.student_name}</div>
                          <div className="text-[11px] text-[#657786]">
                            @{item.student_username} · {item.class_name}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold text-[#C0392B]">
                          #{formatRecordNumber(item.sequence_no)}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-medium text-[#102A43]">
                            {item.material_title || '(Tanpa Tajuk)'}
                          </div>
                          <div className="text-[11px] text-[#657786]">
                            {item.theme_name_snapshot ?? '—'}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[#657786]">
                          {item.reading_date ?? '—'}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Modul Guru: Semakan Laporan Bacaan Individu Murid */
export function TeacherStudentsPage() {
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState<AccessibleStudentSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedStudent, setSelectedStudent] =
    useState<AccessibleStudentSummary | null>(null);
  const [studentRecords, setStudentRecords] = useState<TeacherStudentRecordDetail[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [zoomedAttachmentUrl, setZoomedAttachmentUrl] = useState<string | null>(null);

  const [reviewTarget, setReviewTarget] = useState<TeacherStudentRecordDetail | null>(null);
  const [pendingDecision, setPendingDecision] = useState<ReviewDecision | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadStudents = async (queryText?: string) => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await verificationService.fetchAccessibleStudents(queryText);
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setStudents(res.data ?? []);
  };

  useEffect(() => {
    void loadStudents();
  }, []);

  const handleSelectStudent = async (student: AccessibleStudentSummary) => {
    setSelectedStudent(student);
    setReviewTarget(null);
    setReviewNotice(null);
    setLoadingRecords(true);
    const res = await verificationService.fetchStudentRecords(student.id);
    setLoadingRecords(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setStudentRecords(res.data ?? []);
  };

  const handleExecuteDecision = async () => {
    if (!reviewTarget || !pendingDecision) return;
    setSubmittingReview(true);
    const res = await verificationService.reviewRecord(
      reviewTarget.id,
      pendingDecision,
      reviewComment
    );
    setSubmittingReview(false);
    setPendingDecision(null);

    if (res.error) {
      setReviewNotice(`Ralat: ${res.error}`);
      return;
    }

    setReviewNotice('Keputusan semakan dan perakuan digital guru berjaya direkodkan.');
    setReviewComment('');
    if (selectedStudent) {
      await handleSelectStudent(selectedStudent);
    }
  };

  const DECISION_TITLES: Record<ReviewDecision, string> = {
    in_review: 'Mula Semakan',
    approved: 'Sahkan Rekod (Perakuan Digital)',
    revision_requested: 'Pulangkan untuk Pembetulan',
    rejected: 'Tolak Rekod Bacaan',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Semakan Laporan Bacaan Individu Murid
            </h1>
            <p className="mt-1 text-sm text-[#657786]">
              Guru berdaftar dengan kebenaran <code className="font-mono">teacher_access</code>{' '}
              boleh mencari pelajar, menyemak laporan bacaan individu serta membuat perakuan digital.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1 text-xs font-bold text-[#064B3B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dilindungi RLS teacher_access
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadStudents(search);
          }}
          className="mt-5 flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#657786]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama penuh atau username pelajar…"
              className="book-input pl-9"
            />
          </div>
          <button
            type="submit"
            disabled={!isSupabaseConfigured || loading}
            className="btn-primary"
          >
            Cari Pelajar
          </button>
        </form>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Sebaik sahaja projek Supabase disambungkan (.env) dan akaun guru diberikan akses dalam jadual teacher_access, senarai pelajar MRSM Kuantan serta laporan bacaan individu mereka akan dimuatkan terus di sini."
        />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadStudents(search)} />
      ) : loading ? (
        <LoadingState label="Memuatkan senarai pelajar yang dibenarkan…" />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-[#D8E1E8] bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#657786] mb-3">
              Pelajar Dalam Skop Akses ({students.length})
            </h2>
            {students.length === 0 ? (
              <EmptyState
                title="Tiada Pelajar Ditemui"
                description="Tiada pelajar berdaftar dalam skop teacher_access anda buat masa ini."
              />
            ) : (
              <ul className="divide-y divide-[#D8E1E8]">
                {students.map((st) => (
                  <li key={st.id}>
                    <button
                      type="button"
                      onClick={() => void handleSelectStudent(st)}
                      className={`w-full text-left px-3 py-3 rounded-lg transition ${
                        selectedStudent?.id === st.id
                          ? 'bg-[#EDF7F3] text-[#064B3B]'
                          : 'hover:bg-[#F4F7F5]'
                      }`}
                    >
                      <div className="font-semibold text-sm text-[#102A43]">
                        {st.full_name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#657786]">
                        <span className="font-mono">@{st.username}</span>
                        {st.class_name && <span>· {st.class_name}</span>}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#D8E1E8] bg-white p-5 shadow-sm">
            {!selectedStudent ? (
              <EmptyState
                title="Pilih Seorang Pelajar"
                description="Pilih nama pelajar di sebelah kiri untuk membuka senarai rekod bacaan individu dan membuat perakuan digital."
              />
            ) : loadingRecords ? (
              <LoadingState label="Memuatkan rekod bacaan pelajar…" />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E1E8] pb-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#102A43]">
                      {selectedStudent.full_name}
                    </h2>
                    <p className="text-xs text-[#657786]">
                      @{selectedStudent.username}
                      {selectedStudent.class_name ? ` · Kelas ${selectedStudent.class_name}` : ''}
                      {' · '}Jumlah rekod: {studentRecords.length} / {MAX_RECORDS_PER_SEMESTER}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={studentRecords.length === 0}
                    onClick={() =>
                      downloadRecordsCsv(
                        studentRecords.map((r) => ({
                          studentName: selectedStudent.full_name,
                          className: selectedStudent.class_name ?? '',
                          sequenceNo: r.sequence_no,
                          readingDate: r.reading_date ?? '',
                          themeName: r.theme_name_snapshot ?? '',
                          materialTitle: r.material_title,
                          sourceType: r.source_type,
                          sourceDetail: r.source_other ?? '',
                          synopsis: r.synopsis ?? '',
                          statusLabel: RECORD_STATUS_META[r.status].label,
                          submittedAt: r.submitted_at ?? '',
                        })),
                        `BACAANKU-${selectedStudent.username}`
                      )
                    }
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Eksport Individu CSV
                  </button>
                </div>

                {reviewNotice && (
                  <div className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-2 text-xs text-[#064B3B]">
                    {reviewNotice}
                  </div>
                )}

                {studentRecords.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Rekod Bacaan"
                    description="Pelajar ini belum mencipta sebarang rekod bacaan bagi semester aktif."
                  />
                ) : (
                  <div className="space-y-3">
                    {studentRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-[#D8E1E8] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-[#087A55]" />
                            <span className="font-mono text-xs font-bold text-[#102A43]">
                              Rekod #{formatRecordNumber(rec.sequence_no)}
                            </span>
                            <span className="text-sm font-semibold text-[#102A43]">
                              {rec.material_title || '(Tanpa Tajuk)'}
                            </span>
                          </div>
                          <StatusBadge status={rec.status} />
                        </div>

                        <p className="text-xs text-[#657786]">
                          Tarikh: {rec.reading_date ?? '—'} · Tema:{' '}
                          {rec.theme_name_snapshot ?? '—'}
                          {rec.source_type ? ` · Sumber: ${rec.source_type}` : ''}
                        </p>
                        {rec.source_other && (
                          <p className="text-xs text-[#102A43]">
                            <strong>Nama / URL Sumber:</strong>{' '}
                            {/^https?:\/\/\S+$/i.test(rec.source_other.trim()) ? (
                              <a
                                href={rec.source_other.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#087A55] underline break-all"
                              >
                                {rec.source_other.trim()}
                              </a>
                            ) : (
                              rec.source_other
                            )}
                          </p>
                        )}
                        {rec.synopsis && rec.synopsis.trim() !== '' && (() => {
                          const wc = countWords(rec.synopsis);
                          const st = getSynopsisWordStatus(wc);
                          return (
                            <div className="rounded-lg border border-[#D8E1E8] bg-[#F4F7F5]/70 p-3 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wide text-[#064B3B]">
                                  Sinopsis Bahan Bacaan
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                    st === 'valid'
                                      ? 'bg-[#EDF7F3] text-[#064B3B] border border-[#A5DFC9]'
                                      : st === 'over'
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : 'bg-[#FDF8EC] text-[#975A16] border border-[#F2DC9B]'
                                  }`}
                                >
                                  {wc} patah perkataan ({SYNOPSIS_MIN_WORDS}–{SYNOPSIS_MAX_WORDS})
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-[#102A43] whitespace-pre-line">
                                {rec.synopsis}
                              </p>
                            </div>
                          );
                        })()}

                        {/* Fokus 1 & 2, Kosa Kata & Bukti Lampiran (Boleh Dibuka Guru) */}
                        {(rec.focuses.some((f) => f.focus_title || f.items.length > 0) ||
                          rec.vocabularies.length > 0) && (
                          <details className="rounded-lg border border-[#D8E1E8] bg-white">
                            <summary className="cursor-pointer px-3 py-2 text-xs font-bold text-[#102A43] hover:bg-[#F4F7F5]">
                              Lihat Isi-Isi Penting &amp; Kosa Kata ({rec.vocabularies.length} kosa kata)
                            </summary>
                            <div className="border-t border-[#D8E1E8] p-3 space-y-3 text-xs">
                              {rec.focuses.map((f) =>
                                f.focus_title || f.items.length > 0 ? (
                                  <div key={f.focus_number}>
                                    <p className="font-bold text-[#064B3B]">
                                      FOKUS {f.focus_number}: {f.focus_title || '—'}
                                    </p>
                                    {f.items.length > 0 && (
                                      <ol className="mt-1 list-decimal pl-5 space-y-0.5 text-[#102A43]">
                                        {f.items.map((it) => (
                                          <li key={it.item_number}>{it.content}</li>
                                        ))}
                                      </ol>
                                    )}
                                  </div>
                                ) : null
                              )}

                              {rec.vocabularies.length > 0 && (
                                <div>
                                  <p className="font-bold text-[#064B3B] mb-1">
                                    Kosa Kata Berdaulat Tinggi / Ungkapan Menarik
                                  </p>
                                  <ul className="space-y-1 text-[#102A43]">
                                    {rec.vocabularies.map((v) => (
                                      <li key={v.item_number}>
                                        <strong>{v.word_or_phrase}</strong>
                                        {v.meaning ? ` — ${v.meaning}` : ''}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </details>
                        )}

                        {rec.attachments.length > 0 && (
                          <div className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3]/50 p-3 space-y-2">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#064B3B]">
                              <Paperclip className="h-3.5 w-3.5" />
                              Lampiran Bukti Bacaan ({rec.attachments.length} fail)
                            </p>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {rec.attachments.map((att) => {
                                const isPdf = att.mime_type === 'application/pdf';
                                return isPdf ? (
                                  <a
                                    key={att.id}
                                    href={att.signed_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 rounded-lg border border-[#D8E1E8] bg-white p-2 text-xs font-semibold text-[#087A55] hover:bg-[#F4F7F5]"
                                  >
                                    <FileText className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{att.original_filename}</span>
                                  </a>
                                ) : (
                                  <button
                                    key={att.id}
                                    type="button"
                                    onClick={() =>
                                      att.signed_url && setZoomedAttachmentUrl(att.signed_url)
                                    }
                                    className="group overflow-hidden rounded-lg border border-[#D8E1E8] bg-white text-left"
                                  >
                                    <img
                                      src={att.signed_url}
                                      alt={att.original_filename}
                                      className="h-24 w-full object-cover transition group-hover:scale-105"
                                    />
                                    <p className="truncate px-2 py-1 text-[10px] font-medium text-[#102A43]">
                                      {att.original_filename}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <textarea
                            rows={2}
                            value={reviewTarget?.id === rec.id ? reviewComment : ''}
                            onFocus={() => setReviewTarget(rec)}
                            onChange={(e) => {
                              setReviewTarget(rec);
                              setReviewComment(e.target.value);
                            }}
                            placeholder="Catatan / ulasan guru bagi rekod ini…"
                            className="book-input text-xs"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget(rec);
                                setPendingDecision('in_review');
                              }}
                              className="btn-secondary py-1.5 px-3 text-xs"
                            >
                              MULA SEMAKAN
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget(rec);
                                setPendingDecision('approved');
                              }}
                              className="btn-primary py-1.5 px-3 text-xs"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              SAHKAN
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget(rec);
                                setPendingDecision('revision_requested');
                              }}
                              className="btn-gold py-1.5 px-3 text-xs"
                            >
                              PERLU PEMBETULAN
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget(rec);
                                setPendingDecision('rejected');
                              }}
                              className="btn-danger py-1.5 px-3 text-xs"
                            >
                              TOLAK
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(reviewTarget && pendingDecision)}
        title={pendingDecision ? DECISION_TITLES[pendingDecision] : 'Pengesahan'}
        message={
          reviewTarget && pendingDecision
            ? `Sahkan tindakan "${DECISION_TITLES[pendingDecision]}" bagi Rekod #${formatRecordNumber(reviewTarget.sequence_no)} (${reviewTarget.material_title || 'Tanpa Tajuk'})? Tindakan ini direkodkan secara kekal dalam record_reviews dan audit_logs.`
            : ''
        }
        confirmLabel="Sahkan Keputusan"
        tone={pendingDecision === 'rejected' ? 'danger' : 'primary'}
        busy={submittingReview}
        onConfirm={() => void handleExecuteDecision()}
        onCancel={() => setPendingDecision(null)}
      />

      {zoomedAttachmentUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A43]/85 p-4"
          onClick={() => setZoomedAttachmentUrl(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedAttachmentUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Tutup paparan lampiran"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={zoomedAttachmentUrl}
            alt="Bukti lampiran pelajar"
            className="max-h-[90vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

/** Queue Semakan Guru Sebenar mengikut Status */
export function TeacherReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('status') as RecordStatus | 'all' | null;
  const validStatuses: Array<RecordStatus | 'all'> = [
    'all',
    'submitted',
    'in_review',
    'revision_requested',
    'approved',
    'rejected',
  ];
  const [statusFilter, setStatusFilter] = useState<RecordStatus | 'all'>(
    initialParam && validStatuses.includes(initialParam) ? initialParam : 'submitted'
  );
  const [items, setItems] = useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const param = searchParams.get('status') as RecordStatus | 'all' | null;
    if (param && validStatuses.includes(param) && param !== statusFilter) {
      setStatusFilter(param);
    }
  }, [searchParams]);

  const loadQueue = async (filter: RecordStatus | 'all') => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await verificationService.fetchReviewQueue(filter);
    setLoading(false);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setItems(res.data);
  };

  useEffect(() => {
    void loadQueue(statusFilter);
  }, [statusFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Senarai Tugasan Semakan &amp; Perakuan
            </h1>
            <p className="mt-1 text-xs text-[#657786]">
              Tapis rekod pelajar mengikut status aliran kerja bagi semakan pantas guru.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              const next = e.target.value as RecordStatus | 'all';
              setStatusFilter(next);
              setSearchParams({ status: next }, { replace: true });
            }}
            className="rounded-lg border border-[#D8E1E8] bg-white px-3 py-2 text-xs font-semibold text-[#102A43]"
          >
            <option value="all">Semua Status</option>
            <option value="submitted">Menunggu Semakan</option>
            <option value="in_review">Dalam Semakan</option>
            <option value="revision_requested">Perlu Pembetulan</option>
            <option value="approved">Disahkan Guru</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <EmptyState
          title="Menunggu Sambungan Supabase"
          description="Queue semakan guru akan menyenaraikan rekod berstatus Menunggu Semakan, Dalam Semakan dan Perlu Pembetulan secara masa nyata sebaik sahaja Supabase disambungkan."
        />
      ) : loading ? (
        <LoadingState label="Memuatkan senarai semakan…" />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadQueue(statusFilter)} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Tiada Rekod dalam Kategori Ini"
          description="Tiada rekod pelajar ditemui bagi penapis status yang dipilih."
        />
      ) : (
        <div className="rounded-2xl border border-[#D8E1E8] bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#102A43] text-white text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Pelajar &amp; Kelas</th>
                  <th className="px-4 py-3">Rekod</th>
                  <th className="px-4 py-3">Tajuk Bahan &amp; Tema</th>
                  <th className="px-4 py-3">Tarikh</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E1E8]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F4F7F5]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#102A43]">
                        {item.student_name}
                      </div>
                      <div className="text-xs text-[#657786]">
                        @{item.student_username} · {item.class_name}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#087A55]">
                      #{formatRecordNumber(item.sequence_no)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#102A43]">
                        {item.material_title || '(Tanpa Tajuk)'}
                      </div>
                      <div className="text-xs text-[#657786]">
                        {item.theme_name_snapshot ?? '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#657786]">
                      {item.reading_date ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/** Analisis Tema & Kelas dalam Skop Akses Guru */
export function TeacherAnalyticsPage() {
  const [records, setRecords] = useState<ReviewQueueItem[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await verificationService.fetchReviewQueue('all');
      if (res.data) setRecords(res.data);
    })();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF7F3] text-[#087A55]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102A43]">
              Analisis Tema DSKP &amp; Kelas
            </h1>
            <p className="text-xs text-[#657786]">
              Kiraan sebenar berdasarkan {records.length} rekod dalam skop akses guru.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          {DSKP_KSSM_THEMES.map((theme) => {
            const count = records.filter(
              (r) => r.theme_name_snapshot === theme.name
            ).length;
            const pct = records.length > 0 ? Math.round((count / records.length) * 100) : 0;
            return (
              <div key={theme.sequenceNo} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#102A43]">
                    {theme.sequenceNo}. {theme.name}
                  </span>
                  <span className="font-mono font-bold text-[#087A55]">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F4F7F5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#087A55] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Laporan Guru (PDF & Excel/CSV) */
export function TeacherReportsPage() {
  const [records, setRecords] = useState<ReviewQueueItem[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await verificationService.fetchReviewQueue('all');
      if (res.data) setRecords(res.data);
    })();
  }, []);

  const handleExport = () => {
    downloadRecordsCsv(
      records.map((r) => ({
        studentName: r.student_name,
        className: r.class_name,
        sequenceNo: r.sequence_no,
        readingDate: r.reading_date ?? '',
        themeName: r.theme_name_snapshot ?? '',
        materialTitle: r.material_title,
        sourceType: r.source_type,
        sourceDetail: r.source_other ?? '',
        synopsis: r.synopsis ?? '',
        statusLabel: RECORD_STATUS_META[r.status].label,
        submittedAt: r.submitted_at ?? '',
      })),
      'BACAANKU-Laporan-Guru'
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-[#D8E1E8] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Laporan Guru (PDF &amp; Excel / CSV)
        </h1>
        <p className="mt-1 text-sm text-[#657786]">
          Eksport rekod bacaan pelajar dalam skop <code className="font-mono">teacher_access</code>{' '}
          anda ke format CSV serasi Microsoft Excel (UTF-8) atau cetak PDF rasmi.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={handleExport}
            className="btn-primary"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Muat Turun Laporan Excel / CSV ({records.length} rekod)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary"
          >
            <Printer className="h-4 w-4" />
            Cetak / Simpan PDF
          </button>
        </div>

        {!isSupabaseConfigured && (
          <p className="mt-4 text-xs text-[#B7791F]">
            Sambungkan projek Supabase (.env) untuk memuatkan data rekod pelajar sebenar bagi eksport.
          </p>
        )}
      </div>
    </div>
  );
}
