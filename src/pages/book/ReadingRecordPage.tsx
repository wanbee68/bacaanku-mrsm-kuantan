import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  Paperclip,
  Printer,
  Save,
  Send,
} from 'lucide-react';
import { BookPageHeader } from '../../components/book/BookPageHeader';
import { BookPaginationBar } from '../../components/book/BookPaginationBar';
import { TeacherVerificationBox } from '../../components/book/TeacherVerificationBox';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SaveIndicator } from '../../components/common/SaveIndicator';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import {
  formatRecordNumber,
  MAX_RECORDS_PER_SEMESTER,
  READING_SOURCE_OPTIONS,
  RECORD_STATUS_META,
} from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import { recordService } from '../../services/recordService';
import {
  countWords,
  getSynopsisWordStatus,
  SYNOPSIS_MAX_WORDS,
  SYNOPSIS_MIN_WORDS,
} from '../../utils/wordCount';
import type {
  BookPageMode,
  ReadingSourceType,
  SaveState,
} from '../../types/database';

interface ReadingRecordPageProps {
  mode?: BookPageMode;
}

/**
 * Halaman 3 – Rekod Bacaan.
 * Menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 7.1–7.3:
 * 1. Tajuk "REKOD BACAAN"
 * 2. Maklumat Bahan: TARIKH, TEMA / TAJUK, SUMBER (+ input bersyarat `source_other`)
 * 3. ISI-ISI PENTING: FOKUS 1 (5 isi) & FOKUS 2 (5 isi)
 * 4. KOSA KATA BERDAULAT TINGGI / UNGKAPAN MENARIK (RUJUK KAMUS DEWAN / PRPM) – 3 lajur × 5 baris
 * 5. Ruang Perakuan Digital Guru (baca sahaja bagi pelajar)
 */
export function ReadingRecordPage({ mode = 'screen' }: ReadingRecordPageProps) {
  const { recordNumber: rawParam } = useParams();
  const navigate = useNavigate();
  const parsed = Number(rawParam);
  const sequenceNo =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_RECORDS_PER_SEMESTER
      ? parsed
      : 1;

  const {
    activeSemester,
    activeBookId,
    themeIdBySequence,
    reloadSemesterRecords,
    coverIdentity,
    getRecord,
    updateRecord,
  } = useAppShell();
  const record = getRecord(sequenceNo);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

  const isStatusLocked = !RECORD_STATUS_META[record.status].isStudentEditable;
  const isReadOnly = mode === 'readonly' || mode === 'print' || isStatusLocked;

  const pageNumber = (sequenceNo - 1) * 2 + 1;

  const handleFocusTitleChange = (focusIndex: 0 | 1, value: string) => {
    updateRecord(sequenceNo, (prev) => {
      const nextFocuses: typeof prev.focuses = [
        { ...prev.focuses[0], items: [...prev.focuses[0].items] as [string, string, string, string, string] },
        { ...prev.focuses[1], items: [...prev.focuses[1].items] as [string, string, string, string, string] },
      ];
      nextFocuses[focusIndex].focusTitle = value;
      return { ...prev, focuses: nextFocuses };
    });
  };

  const handleFocusItemChange = (
    focusIndex: 0 | 1,
    itemIdx: 0 | 1 | 2 | 3 | 4,
    value: string
  ) => {
    updateRecord(sequenceNo, (prev) => {
      const nextFocuses: typeof prev.focuses = [
        { ...prev.focuses[0], items: [...prev.focuses[0].items] as [string, string, string, string, string] },
        { ...prev.focuses[1], items: [...prev.focuses[1].items] as [string, string, string, string, string] },
      ];
      nextFocuses[focusIndex].items[itemIdx] = value;
      return { ...prev, focuses: nextFocuses };
    });
  };

  const handleVocabularyChange = (
    rowIndex: 0 | 1 | 2 | 3 | 4,
    field: 'wordOrPhrase' | 'meaning',
    value: string
  ) => {
    updateRecord(sequenceNo, (prev) => {
      const nextVocab = prev.vocabularies.map((v, i) =>
        i === rowIndex ? { ...v, [field]: value } : v
      ) as typeof prev.vocabularies;
      return { ...prev, vocabularies: nextVocab };
    });
  };

  const handleSaveDraftClick = async () => {
    setSaveState('saving');
    setActionNotice(null);
    const res = await recordService.saveOrCreateDraft({
      bookId: activeBookId,
      record,
      themeIdBySequence,
    });
    if (res.error || !res.data) {
      setSaveState('error');
      setActionNotice(res.error ?? 'Gagal menyimpan draf.');
      return;
    }

    updateRecord(sequenceNo, (prev) => ({
      ...prev,
      id: res.data!.recordId,
    }));
    setSaveState('saved');
    setLastSavedAt(
      new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' })
    );
    setActionNotice('Draf rekod bacaan berjaya disimpan ke pangkalan data Supabase.');
  };

  const handleConfirmSubmit = async () => {
    setSubmitDialogOpen(false);
    setActionNotice(null);

    if (!record.readingDate || !record.themeSequenceNo || !record.materialTitle.trim()) {
      setActionNotice(
        'Sila lengkapkan medan wajib (Tarikh, Tema dan Tajuk Bahan) sebelum menghantar untuk semakan guru.'
      );
      return;
    }

    const currentSynopsisWords = countWords(record.synopsis);
    if (
      currentSynopsisWords < SYNOPSIS_MIN_WORDS ||
      currentSynopsisWords > SYNOPSIS_MAX_WORDS
    ) {
      setActionNotice(
        `Sinopsis (ringkasan bahan bacaan) mestilah antara ${SYNOPSIS_MIN_WORDS} hingga ${SYNOPSIS_MAX_WORDS} patah perkataan sebelum dihantar kepada guru (kini: ${currentSynopsisWords} patah perkataan). Anda masih boleh menyimpan sebagai draf terlebih dahulu.`
      );
      return;
    }

    setSaveState('saving');
    const saved = await recordService.saveOrCreateDraft({
      bookId: activeBookId,
      record,
      themeIdBySequence,
    });
    if (saved.error || !saved.data) {
      setSaveState('error');
      setActionNotice(saved.error ?? 'Gagal menyimpan rekod sebelum penghantaran.');
      return;
    }

    const res = await recordService.submitForReview(saved.data.recordId);
    if (res.error) {
      setSaveState('error');
      setActionNotice(res.error);
      return;
    }

    setSaveState('saved');
    await reloadSemesterRecords();
    setActionNotice(
      'Rekod bacaan berjaya dihantar kepada guru untuk semakan dan perakuan digital.'
    );
  };

  const sourceLooksLikeUrl = /^https?:\/\/\S+$/i.test(record.sourceOther.trim());
  const synopsisWordCount = countWords(record.synopsis);
  const synopsisStatus = getSynopsisWordStatus(synopsisWordCount);
  const synopsisProgressPct = Math.min(
    100,
    Math.round((synopsisWordCount / SYNOPSIS_MAX_WORDS) * 100)
  );

  return (
    <div className="mx-auto max-w-5xl">
      {mode === 'screen' && (
        <BookPaginationBar currentView="record" recordNumber={sequenceNo} />
      )}

      {mode === 'screen' && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8E1E8] bg-white px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="record-jumper"
                className="text-xs font-bold uppercase tracking-wide text-[#657786]"
              >
                Lompat ke Rekod:
              </label>
              <select
                id="record-jumper"
                value={sequenceNo}
                onChange={(e) => navigate(`/buku/rekod/${Number(e.target.value)}`)}
                className="rounded-lg border border-[#D8E1E8] bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#102A43] focus:border-[#087A55] focus:outline-none"
              >
                {Array.from({ length: MAX_RECORDS_PER_SEMESTER }, (_, i) => i + 1).map(
                  (num) => (
                    <option key={num} value={num}>
                      Rekod #{formatRecordNumber(num)}
                    </option>
                  )
                )}
              </select>
            </div>
            <SaveIndicator
              state={saveState}
              lastSavedAt={lastSavedAt}
              onRetry={handleSaveDraftClick}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/buku/lampiran/${sequenceNo}`}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <Paperclip className="h-3.5 w-3.5" />
              Lampiran #{formatRecordNumber(sequenceNo)} ({record.attachments.length})
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Halaman
            </button>
          </div>
        </div>
      )}

      {/* Main Faithful Reading Record Sheet */}
      <article className="book-sheet p-5 sm:p-8">
        <BookPageHeader
          pageTitle="REKOD BACAAN"
          pageSubtitle="Lengkapkan maklumat bahan bacaan, sinopsis (80–150 patah perkataan), isi-isi penting (Fokus 1 & Fokus 2) serta kosa kata berdaulat tinggi."
          semesterNumber={activeSemester}
          academicYear={coverIdentity.academicYear}
          recordNumber={sequenceNo}
          pageLabel={String(pageNumber)}
          status={record.status}
        />

        {/* BAHAGIAN A: MAKLUMAT BAHAN */}
        <section aria-labelledby="section-a-title" className="mb-8">
          <div className="mb-3 flex items-center gap-2 rounded-t-lg bg-[#087A55] px-4 py-2 text-white">
            <span className="rounded bg-[#D6A63A] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#102A43]">
              A
            </span>
            <h2 id="section-a-title" className="text-sm font-bold uppercase tracking-wider">
              Maklumat Bahan Bacaan
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-b-lg border border-t-0 border-[#D8E1E8] bg-white p-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label
                htmlFor="rec-date"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                TARIKH
              </label>
              <input
                id="rec-date"
                type="date"
                disabled={isReadOnly}
                value={record.readingDate}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    readingDate: e.target.value,
                  }))
                }
                className="book-input font-mono"
              />
            </div>

            <div className="sm:col-span-8">
              <label
                htmlFor="rec-theme"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                TEMA (DSKP KSSM BAHASA MELAYU)
              </label>
              <select
                id="rec-theme"
                disabled={isReadOnly}
                value={record.themeSequenceNo}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    themeSequenceNo:
                      e.target.value === '' ? '' : Number(e.target.value),
                  }))
                }
                className="book-input"
              >
                <option value="">— Pilih Tema Rasmi —</option>
                {DSKP_KSSM_THEMES.map((theme) => (
                  <option key={theme.sequenceNo} value={theme.sequenceNo}>
                    {theme.sequenceNo}. {theme.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-12">
              <label
                htmlFor="rec-title"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                TAJUK BAHAN
              </label>
              <input
                id="rec-title"
                type="text"
                readOnly={isReadOnly}
                value={record.materialTitle}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    materialTitle: e.target.value,
                  }))
                }
                placeholder="Taip tajuk rencana, buku, majalah, makalah atau risalah…"
                className="book-input font-medium"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="rec-source-type"
                className="block text-xs font-bold uppercase tracking-wide text-[#102A43] mb-1.5"
              >
                SUMBER (KATEGORI BAHAN)
              </label>
              <select
                id="rec-source-type"
                disabled={isReadOnly}
                value={record.sourceType}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    sourceType: e.target.value as ReadingSourceType | '',
                  }))
                }
                className="book-input"
              >
                <option value="">— Pilih Kategori Sumber —</option>
                {READING_SOURCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-7">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="rec-source-detail"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43]"
                >
                  NAMA SUMBER / URL SUMBER (BAHAN DALAM TALIAN)
                </label>
                {sourceLooksLikeUrl && (
                  <a
                    href={record.sourceOther.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex items-center gap-1 text-[11px] font-bold text-[#087A55] hover:underline"
                  >
                    Buka Pautan
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <input
                id="rec-source-detail"
                type="text"
                readOnly={isReadOnly}
                value={record.sourceOther}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    sourceOther: e.target.value,
                  }))
                }
                placeholder={
                  record.sourceType === 'akhbar_digital'
                    ? 'Contoh: Berita Harian Online atau https://www.bharian.com.my/...'
                    : 'Catat nama akhbar, majalah, buku, penerbit atau URL sumber dalam talian…'
                }
                className="book-input"
              />
            </div>

            {/* SINOPSIS (RINGKASAN BAHAN BACAAN: 80–150 PATAH PERKATAAN) */}
            <div className="sm:col-span-12 border-t border-[#D8E1E8] pt-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="rec-synopsis"
                  className="block text-xs font-bold uppercase tracking-wide text-[#102A43]"
                >
                  SINOPSIS (RINGKASAN BAHAN BACAAN · {SYNOPSIS_MIN_WORDS}–{SYNOPSIS_MAX_WORDS} PATAH PERKATAAN)
                </label>
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                    synopsisStatus === 'valid'
                      ? 'border-[#A5DFC9] bg-[#EDF7F3] text-[#064B3B]'
                      : synopsisStatus === 'over'
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : synopsisStatus === 'under'
                          ? 'border-[#F2DC9B] bg-[#FDF8EC] text-[#975A16]'
                          : 'border-[#D8E1E8] bg-[#F4F7F5] text-[#657786]'
                  }`}
                >
                  {synopsisStatus === 'valid' && (
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-[#087A55]" />
                  )}
                  <span>
                    {synopsisWordCount} / {SYNOPSIS_MIN_WORDS}–{SYNOPSIS_MAX_WORDS} patah perkataan
                    {synopsisStatus === 'valid'
                      ? ' · Menepati had'
                      : synopsisStatus === 'under'
                        ? ` · Kurang ${SYNOPSIS_MIN_WORDS - synopsisWordCount} perkataan`
                        : synopsisStatus === 'over'
                          ? ` · Melebihi ${synopsisWordCount - SYNOPSIS_MAX_WORDS} perkataan`
                          : ''}
                  </span>
                </span>
              </div>

              <textarea
                id="rec-synopsis"
                rows={5}
                readOnly={isReadOnly}
                value={record.synopsis}
                onChange={(e) =>
                  updateRecord(sequenceNo, (prev) => ({
                    ...prev,
                    synopsis: e.target.value,
                  }))
                }
                placeholder={`Tulis sinopsis atau ringkasan bahan bacaan anda dengan panjang antara ${SYNOPSIS_MIN_WORDS} hingga ${SYNOPSIS_MAX_WORDS} patah perkataan…`}
                className={`book-input min-h-[130px] resize-y leading-relaxed ${
                  synopsisStatus === 'over'
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                    : synopsisStatus === 'valid'
                      ? 'border-[#087A55]'
                      : ''
                }`}
              />

              {mode === 'screen' && (
                <div className="no-print mt-2 space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6EDF2]">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        synopsisStatus === 'valid'
                          ? 'bg-[#087A55]'
                          : synopsisStatus === 'over'
                            ? 'bg-red-500'
                            : synopsisStatus === 'under'
                              ? 'bg-[#D6A63A]'
                              : 'bg-slate-300'
                      }`}
                      style={{ width: `${synopsisProgressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#657786]">
                    <span>Minimum: {SYNOPSIS_MIN_WORDS} patah perkataan</span>
                    <span>Maksimum: {SYNOPSIS_MAX_WORDS} patah perkataan</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BAHAGIAN B: ISI-ISI PENTING */}
        <section aria-labelledby="section-b-title" className="mb-8">
          <div className="mb-3 flex items-center gap-2 rounded-t-lg bg-[#087A55] px-4 py-2 text-white">
            <span className="rounded bg-[#D6A63A] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#102A43]">
              B
            </span>
            <h2 id="section-b-title" className="text-sm font-bold uppercase tracking-wider">
              ISI-ISI PENTING
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {([0, 1] as const).map((focusIdx) => {
              const focus = record.focuses[focusIdx];
              const focusLabel = focusIdx === 0 ? 'FOKUS 1' : 'FOKUS 2';
              return (
                <div
                  key={focus.focusNumber}
                  className="rounded-lg border border-[#D8E1E8] bg-white overflow-hidden"
                >
                  <div className="border-b border-[#D8E1E8] bg-[#F4F7F5] px-4 py-2.5">
                    <label
                      htmlFor={`focus-title-${focus.focusNumber}`}
                      className="block text-xs font-extrabold uppercase tracking-wider text-[#064B3B] mb-1.5"
                    >
                      {focusLabel} – TAJUK FOKUS
                    </label>
                    <input
                      id={`focus-title-${focus.focusNumber}`}
                      type="text"
                      readOnly={isReadOnly}
                      value={focus.focusTitle}
                      onChange={(e) =>
                        handleFocusTitleChange(focusIdx, e.target.value)
                      }
                      placeholder={`Nyatakan tajuk ${focusLabel.toLowerCase()} (cth: Punca / Langkah / Kesan)`}
                      className="book-input font-semibold"
                    />
                  </div>

                  <div className="p-4 space-y-2.5">
                    {([0, 1, 2, 3, 4] as const).map((ptIdx) => (
                      <div key={ptIdx} className="flex items-start gap-2.5">
                        <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF7F3] border border-[#A5DFC9] font-mono text-xs font-bold text-[#064B3B]">
                          {ptIdx + 1}
                        </span>
                        <textarea
                          rows={2}
                          readOnly={isReadOnly}
                          aria-label={`${focusLabel} Isi ${ptIdx + 1}`}
                          value={focus.items[ptIdx]}
                          onChange={(e) =>
                            handleFocusItemChange(focusIdx, ptIdx, e.target.value)
                          }
                          placeholder={`Taip isi penting ${ptIdx + 1}…`}
                          className="book-input resize-y min-h-[54px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* BAHAGIAN C: KOSA KATA BERDAULAT TINGGI / UNGKAPAN MENARIK (RUJUK KAMUS DEWAN / PRPM) */}
        <section aria-labelledby="section-c-title">
          <div className="mb-3 flex items-center gap-2 rounded-t-lg bg-[#087A55] px-4 py-2 text-white">
            <span className="rounded bg-[#D6A63A] px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#102A43]">
              C
            </span>
            <h2 id="section-c-title" className="text-sm font-bold uppercase tracking-wider">
              KOSA KATA BERDAULAT TINGGI / UNGKAPAN MENARIK (RUJUK KAMUS DEWAN / PRPM)
            </h2>
          </div>

          <div className="overflow-x-auto rounded-b-lg border border-[#D8E1E8] bg-white">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#102A43] text-white">
                  <th className="w-16 border-r border-white/15 px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wider">
                    BIL.
                  </th>
                  <th className="w-1/3 border-r border-white/15 px-3 py-2.5 text-xs font-bold uppercase tracking-wider">
                    KOSA KATA SUKAR
                  </th>
                  <th className="px-3 py-2.5 text-xs font-bold uppercase tracking-wider">
                    MAKSUD
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E1E8]">
                {([0, 1, 2, 3, 4] as const).map((idx) => {
                  const row = record.vocabularies[idx];
                  return (
                    <tr key={row.itemNumber}>
                      <td className="border-r border-[#D8E1E8] bg-[#F4F7F5] px-3 py-2 text-center font-mono text-xs font-bold text-[#102A43]">
                        {row.itemNumber}
                      </td>
                      <td className="border-r border-[#D8E1E8] p-1.5">
                        <input
                          type="text"
                          readOnly={isReadOnly}
                          aria-label={`Kosa kata sukar ${row.itemNumber}`}
                          value={row.wordOrPhrase}
                          onChange={(e) =>
                            handleVocabularyChange(idx, 'wordOrPhrase', e.target.value)
                          }
                          placeholder={`Kosa kata / ungkapan ${row.itemNumber}`}
                          className="book-table-input font-medium"
                        />
                      </td>
                      <td className="p-1.5">
                        <input
                          type="text"
                          readOnly={isReadOnly}
                          aria-label={`Maksud kosa kata ${row.itemNumber}`}
                          value={row.meaning}
                          onChange={(e) =>
                            handleVocabularyChange(idx, 'meaning', e.target.value)
                          }
                          placeholder={`Taip maksud mengikut Kamus Dewan / PRPM…`}
                          className="book-table-input"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* RUANG PERAKUAN DIGITAL GURU (READ-ONLY) */}
        <TeacherVerificationBox status={record.status} reviews={record.reviews} />

        {actionNotice && (
          <div className="no-print mt-5 flex items-start gap-2 rounded-xl border border-[#F2DC9B] bg-[#FDF8EC] p-3.5 text-xs text-[#975A16]">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B7791F]" />
            <span>{actionNotice}</span>
          </div>
        )}

        {mode === 'screen' && (
          <div className="no-print mt-6 flex flex-col gap-3 border-t border-[#D8E1E8] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Link to="/buku/daftar-kandungan" className="btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Daftar Kandungan
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={handleSaveDraftClick}
                className="btn-secondary"
              >
                <Save className="h-4 w-4" />
                Simpan Draf
              </button>
              <button
                type="button"
                disabled={isReadOnly}
                onClick={() => setSubmitDialogOpen(true)}
                className="btn-gold"
              >
                <Send className="h-4 w-4" />
                Hantar untuk Semakan
              </button>
              <Link to={`/buku/lampiran/${sequenceNo}`} className="btn-primary">
                Lampiran Bahan Bacaan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </article>

      <ConfirmDialog
        open={submitDialogOpen}
        title={`Hantar Rekod #${formatRecordNumber(sequenceNo)} untuk Semakan?`}
        message="Selepas dihantar kepada guru, medan rekod bacaan dan lampiran akan dikunci daripada suntingan biasa sehingga guru selesai menyemak atau memulangkan untuk pembetulan."
        confirmLabel="Ya, Hantar Sekarang"
        tone="warning"
        onConfirm={handleConfirmSubmit}
        onCancel={() => setSubmitDialogOpen(false)}
      />
    </div>
  );
}
