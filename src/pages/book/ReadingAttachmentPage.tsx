import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  FileText,
  Info,
  Maximize2,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { BookPageHeader } from '../../components/book/BookPageHeader';
import { BookPaginationBar } from '../../components/book/BookPaginationBar';
import { getThemeNameBySequence } from '../../constants/dskpThemes';
import {
  ALLOWED_ATTACHMENT_ACCEPT,
  ATTACHMENT_TYPE_OPTIONS,
  formatRecordNumber,
  MAX_ATTACHMENT_SIZE_MB,
  MAX_RECORDS_PER_SEMESTER,
  RECORD_STATUS_META,
  validateAttachmentFile,
} from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import type { AttachmentType, BookPageMode } from '../../types/database';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ReadingAttachmentPageProps {
  mode?: BookPageMode;
}

/**
 * Halaman 4 – Lampiran Bahan Bacaan.
 * Menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 8.1–8.4:
 * - Bingkai dokumen rasmi besar seperti buku asal
 * - Jenis fail disahkan: PDF atau JPEG sahaja, maksimum 100 MB
 * - Modal perbesar imej + kunci status mengikut aliran kerja
 */
export function ReadingAttachmentPage({ mode = 'screen' }: ReadingAttachmentPageProps) {
  const { recordNumber: rawParam } = useParams();
  const navigate = useNavigate();
  const parsed = Number(rawParam);
  const sequenceNo =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= MAX_RECORDS_PER_SEMESTER
      ? parsed
      : 1;

  const {
    activeSemester,
    coverIdentity,
    getRecord,
    addSessionAttachments,
    updateAttachmentMeta,
    reorderAttachment,
    removeAttachment,
    replaceAttachmentFile,
  } = useAppShell();

  const record = getRecord(sequenceNo);
  const [defaultAttachmentType, setDefaultAttachmentType] =
    useState<AttachmentType>('newspaper');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isStatusLocked = !RECORD_STATUS_META[record.status].isStudentEditable;
  const isReadOnly = mode === 'readonly' || mode === 'print' || isStatusLocked;

  const pageNumber = sequenceNo * 2;
  const linkedThemeName = getThemeNameBySequence(record.themeSequenceNo);

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setValidationError(null);
    const validFiles: File[] = [];
    const errors: string[] = [];

    Array.from(fileList).forEach((file) => {
      const err = validateAttachmentFile(file);
      if (err) {
        errors.push(err);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setValidationError(errors.join(' '));
    }
    if (validFiles.length > 0) {
      addSessionAttachments(sequenceNo, validFiles, defaultAttachmentType);
    }

    e.target.value = '';
  };

  const handleReplaceInput = (
    attachmentId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValidationError(null);
    const err = validateAttachmentFile(file);
    if (err) {
      setValidationError(err);
    } else {
      replaceAttachmentFile(sequenceNo, attachmentId, file);
    }
    e.target.value = '';
  };

  const nextRecordNumber = Math.min(MAX_RECORDS_PER_SEMESTER, sequenceNo + 1);

  return (
    <div className="mx-auto max-w-5xl">
      {mode === 'screen' && (
        <BookPaginationBar currentView="attachment" recordNumber={sequenceNo} />
      )}

      {mode === 'screen' && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8E1E8] bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <label
              htmlFor="attachment-jumper"
              className="text-xs font-bold uppercase tracking-wide text-[#657786]"
            >
              Lampiran bagi Rekod:
            </label>
            <select
              id="attachment-jumper"
              value={sequenceNo}
              onChange={(e) => navigate(`/buku/lampiran/${Number(e.target.value)}`)}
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

          <Link
            to={`/buku/rekod/${sequenceNo}`}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Rekod #{formatRecordNumber(sequenceNo)}
          </Link>
        </div>
      )}

      {/* Main Faithful Attachment Page */}
      <article className="book-sheet p-5 sm:p-8">
        <BookPageHeader
          pageTitle="LAMPIRAN BAHAN BACAAN"
          pageSubtitle={`Ruang bukti bacaan terikat khusus kepada Rekod Bacaan #${formatRecordNumber(sequenceNo)}`}
          semesterNumber={activeSemester}
          academicYear={coverIdentity.academicYear}
          recordNumber={sequenceNo}
          pageLabel={String(pageNumber)}
          status={record.status}
        />

        {/* Linked Record Binding Banner */}
        <div className="mb-6 rounded-xl border border-[#A5DFC9] bg-[#EDF7F3] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#064B3B]">
              Pautan Terikat kepada Rekod #{formatRecordNumber(sequenceNo)}
            </span>
            <span className="font-mono text-xs text-[#087A55]">
              {record.readingDate || 'Tarikh belum diisi'}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-[#102A43]">
            Tajuk Bahan:{' '}
            {record.materialTitle.trim() || (
              <span className="font-normal italic text-[#657786]">
                Belum diisi pada halaman Rekod Bacaan #{formatRecordNumber(sequenceNo)}
              </span>
            )}
          </p>
          {linkedThemeName && (
            <p className="mt-0.5 text-xs text-[#657786]">Tema: {linkedThemeName}</p>
          )}
        </div>

        {/* Upload Controls (disabled when record locked) */}
        {!isReadOnly && (
          <section
            aria-label="Muat Naik Bukti Bahan Bacaan"
            className="no-print mb-6 rounded-xl border-2 border-dashed border-[#087A55]/45 bg-[#F4F7F5] p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF7F3] text-[#087A55]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-base font-bold text-[#102A43]">
              Tambah Lampiran Bukti Bacaan
            </h2>
            <p className="mt-1 text-xs text-[#657786] max-w-lg mx-auto">
              Format fail dibenarkan mengikut ketetapan MRSM Kuantan:{' '}
              <strong>JPEG (.jpg / .jpeg)</strong> atau <strong>PDF (.pdf)</strong>{' '}
              sahaja, dengan had saiz maksimum <strong>{MAX_ATTACHMENT_SIZE_MB} MB</strong>.
            </p>

            <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="default-evidence-type"
                  className="text-xs font-semibold text-[#657786]"
                >
                  Jenis Bukti:
                </label>
                <select
                  id="default-evidence-type"
                  value={defaultAttachmentType}
                  onChange={(e) =>
                    setDefaultAttachmentType(e.target.value as AttachmentType)
                  }
                  className="rounded-lg border border-[#D8E1E8] bg-white px-2.5 py-2 text-xs font-medium text-[#102A43] focus:border-[#087A55] focus:outline-none"
                >
                  {ATTACHMENT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ALLOWED_ATTACHMENT_ACCEPT}
                onChange={handleFilesSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary"
              >
                <UploadCloud className="h-4 w-4" />
                Tambah Lampiran
              </button>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#FDF8EC] border border-[#F2DC9B] px-3 py-1.5 text-[11px] text-[#975A16]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#B7791F]" />
              Fail sebenar akan disimpan dalam bucket peribadi Supabase Storage (
              <code className="font-mono">reading-evidence</code>) dengan signed URL berjangka pendek.
            </div>
          </section>
        )}

        {validationError && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-[#C0392B]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Faithful Document Attachment Frame */}
        <section
          aria-label="Bingkai Dokumen Lampiran"
          className="rounded-xl border-2 border-[#102A43]/25 bg-white p-4 sm:p-6 min-h-[380px]"
        >
          {record.attachments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-[#102A43]">
                Ruang Bingkai Lampiran Bahan Bacaan (#{formatRecordNumber(sequenceNo)})
              </p>
              <p className="mt-1.5 text-xs text-[#657786]">
                Belum ada fail bukti JPEG atau PDF dimuat naik bagi rekod bacaan ini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#D8E1E8] pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#102A43]">
                  Bukti Bahan Bacaan Dilampirkan ({record.attachments.length} fail)
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {record.attachments.map((item, idx) => {
                  const isPdf = item.mimeType === 'application/pdf';
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-[#D8E1E8] bg-white shadow-sm"
                    >
                      <div className="relative flex h-60 items-center justify-center bg-[#F4F7F5] border-b border-[#D8E1E8] overflow-hidden">
                        <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-[#102A43]/90 px-2 py-0.5 font-mono text-[11px] font-bold text-[#F2DC9B]">
                          #{idx + 1} · Rekod {formatRecordNumber(sequenceNo)}
                        </span>

                        {!isPdf && (
                          <button
                            type="button"
                            onClick={() => setZoomedImageUrl(item.previewUrl)}
                            title="Perbesar imej"
                            className="no-print absolute right-2.5 top-2.5 z-10 rounded-md bg-white/90 p-1.5 text-[#102A43] shadow hover:bg-white"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {isPdf ? (
                          <div className="flex flex-col items-center gap-2 p-4 text-center">
                            <FileText className="h-12 w-12 text-[#087A55]" />
                            <p className="text-xs font-bold text-[#102A43] break-all max-w-[240px]">
                              {item.originalFilename}
                            </p>
                            <a
                              href={item.previewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-semibold text-[#087A55] underline"
                            >
                              Buka Dokumen PDF
                            </a>
                          </div>
                        ) : (
                          <img
                            src={item.previewUrl}
                            alt={item.originalFilename}
                            className="h-full w-full object-contain cursor-zoom-in"
                            onClick={() => setZoomedImageUrl(item.previewUrl)}
                          />
                        )}
                      </div>

                      <div className="flex-1 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#657786]">
                          <span className="truncate font-medium text-[#102A43]">
                            {item.originalFilename}
                          </span>
                          <span className="shrink-0 font-mono">
                            {formatBytes(item.fileSizeBytes)}
                          </span>
                        </div>

                        <select
                          disabled={isReadOnly}
                          aria-label={`Jenis bukti bagi ${item.originalFilename}`}
                          value={item.attachmentType}
                          onChange={(e) =>
                            updateAttachmentMeta(sequenceNo, item.id, {
                              attachmentType: e.target.value as AttachmentType,
                            })
                          }
                          className="book-input py-1.5 text-xs"
                        >
                          {ATTACHMENT_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        {!isReadOnly && (
                          <div className="no-print flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  reorderAttachment(sequenceNo, item.id, 'up')
                                }
                                title="Alih ke atas"
                                className="rounded border border-[#D8E1E8] p-1.5 text-[#657786] hover:bg-[#F4F7F5] disabled:opacity-40"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === record.attachments.length - 1}
                                onClick={() =>
                                  reorderAttachment(sequenceNo, item.id, 'down')
                                }
                                title="Alih ke bawah"
                                className="rounded border border-[#D8E1E8] p-1.5 text-[#657786] hover:bg-[#F4F7F5] disabled:opacity-40"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#D8E1E8] px-2 py-1 text-[11px] font-semibold text-[#102A43] hover:bg-[#F4F7F5]">
                                <RefreshCw className="h-3 w-3" />
                                Ganti
                                <input
                                  type="file"
                                  accept={ALLOWED_ATTACHMENT_ACCEPT}
                                  onChange={(e) => handleReplaceInput(item.id, e)}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => removeAttachment(sequenceNo, item.id)}
                                className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-[#C0392B] hover:bg-rose-100"
                              >
                                <Trash2 className="h-3 w-3" />
                                Buang
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {mode === 'screen' && (
          <div className="no-print mt-8 flex flex-col gap-3 border-t border-[#D8E1E8] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Link to={`/buku/rekod/${sequenceNo}`} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Rekod #{formatRecordNumber(sequenceNo)}
            </Link>

            {sequenceNo < MAX_RECORDS_PER_SEMESTER ? (
              <Link to={`/buku/rekod/${nextRecordNumber}`} className="btn-primary">
                Seterusnya: Rekod #{formatRecordNumber(nextRecordNumber)}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link to="/buku/daftar-kandungan" className="btn-primary">
                Kembali ke Daftar Kandungan
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </article>

      {/* Lightbox Zoom Modal */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A43]/85 p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedImageUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Tutup paparan penuh"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={zoomedImageUrl}
            alt="Paparan penuh bukti bacaan"
            className="max-h-[90vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
