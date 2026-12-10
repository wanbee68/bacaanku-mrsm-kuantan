import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Paperclip, Printer, Search } from 'lucide-react';
import { BookPageHeader } from '../../components/book/BookPageHeader';
import { BookPaginationBar } from '../../components/book/BookPaginationBar';
import { StatusBadge } from '../../components/brand/StatusBadge';
import { DSKP_KSSM_THEMES } from '../../constants/dskpThemes';
import {
  formatRecordNumber,
  getRecordPageLabel,
  MAX_RECORDS_PER_SEMESTER,
  ROWS_PER_TOC_SHEET,
} from '../../constants/readingSources';
import { useAppShell } from '../../context/AppShellContext';
import type { BookPageMode } from '../../types/database';

const TOTAL_SHEETS = Math.ceil(MAX_RECORDS_PER_SEMESTER / ROWS_PER_TOC_SHEET);

interface TableOfContentsPageProps {
  mode?: BookPageMode;
}

/**
 * Halaman 2 – Daftar Kandungan.
 * Menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 6.1–6.3:
 * Tajuk: SEMESTER 1 / SEMESTER 2 + DAFTAR KANDUNGAN.
 * Lajur tepat: BIL. | TARIKH | TEMA | TAJUK BAHAN | M/S.
 */
export function TableOfContentsPage({ mode = 'screen' }: TableOfContentsPageProps) {
  const {
    activeSemester,
    coverIdentity,
    recordsBySemester,
    updateRecord,
    filledRecordCount,
  } = useAppShell();

  const [activeSheet, setActiveSheet] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const isReadOnly = mode === 'readonly' || mode === 'print';

  const semRecords = recordsBySemester[activeSemester];
  const allRecordNumbers = Array.from(
    { length: MAX_RECORDS_PER_SEMESTER },
    (_, idx) => idx + 1
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleRecordNumbers = normalizedQuery
    ? allRecordNumbers.filter((num) => {
        const rec = semRecords[num];
        const themeName =
          DSKP_KSSM_THEMES.find((t) => t.sequenceNo === rec.themeSequenceNo)?.name ?? '';
        return (
          String(num).includes(normalizedQuery) ||
          formatRecordNumber(num).includes(normalizedQuery) ||
          rec.materialTitle.toLowerCase().includes(normalizedQuery) ||
          themeName.toLowerCase().includes(normalizedQuery) ||
          rec.readingDate.includes(normalizedQuery)
        );
      })
    : allRecordNumbers.slice(
        (activeSheet - 1) * ROWS_PER_TOC_SHEET,
        activeSheet * ROWS_PER_TOC_SHEET
      );

  return (
    <div className="mx-auto max-w-6xl">
      {mode === 'screen' && <BookPaginationBar currentView="toc" />}

      {mode === 'screen' && (
        <div className="no-print mb-4 flex flex-col gap-3 rounded-xl border border-[#D8E1E8] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#657786]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nombor rekod, tarikh, tema atau tajuk bahan…"
              className="book-input pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#A5DFC9] bg-[#EDF7F3] px-3 py-1.5 font-mono text-xs font-bold text-[#064B3B]">
              Rekod Diisi: {filledRecordCount} / {MAX_RECORDS_PER_SEMESTER}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Helaian
            </button>
          </div>
        </div>
      )}

      {/* Main Faithful Document Sheet */}
      <section className="book-sheet p-4 sm:p-8">
        <BookPageHeader
          pageTitle={`SEMESTER ${activeSemester} · DAFTAR KANDUNGAN`}
          pageSubtitle={`Indeks Induk ${MAX_RECORDS_PER_SEMESTER} Rekod Bacaan Semester · Diselaraskan secara automatik bersama halaman Rekod Bacaan`}
          semesterNumber={activeSemester}
          academicYear={coverIdentity.academicYear}
          pageLabel={
            normalizedQuery ? 'Carian' : `Helaian ${activeSheet} / ${TOTAL_SHEETS}`
          }
        />

        {!normalizedQuery && mode === 'screen' && (
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#657786]">
              Julat rekod (1–{MAX_RECORDS_PER_SEMESTER}) dengan susun atur rasmi 5 lajur:
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activeSheet <= 1}
                onClick={() => setActiveSheet((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8E1E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102A43] hover:bg-[#F4F7F5] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelum
              </button>
              <select
                aria-label="Pilih helaian daftar kandungan"
                value={activeSheet}
                onChange={(e) => setActiveSheet(Number(e.target.value))}
                className="rounded-lg border border-[#087A55] bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-[#064B3B] focus:outline-none"
              >
                {Array.from({ length: TOTAL_SHEETS }, (_, i) => i + 1).map((sheetNum) => {
                  const start = (sheetNum - 1) * ROWS_PER_TOC_SHEET + 1;
                  const end = Math.min(
                    MAX_RECORDS_PER_SEMESTER,
                    sheetNum * ROWS_PER_TOC_SHEET
                  );
                  return (
                    <option key={sheetNum} value={sheetNum}>
                      Helaian {sheetNum} (Rekod {start}–{end})
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                disabled={activeSheet >= TOTAL_SHEETS}
                onClick={() => setActiveSheet((s) => Math.min(TOTAL_SHEETS, s + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8E1E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102A43] hover:bg-[#F4F7F5] disabled:opacity-40"
              >
                Seterusnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Faithful 5-Column Original Table */}
        <div className="overflow-x-auto rounded-lg border border-[#102A43]/30 bg-white">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#102A43] text-white">
                <th className="w-16 border-r border-white/15 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider">
                  BIL.
                </th>
                <th className="w-40 border-r border-white/15 px-3 py-3 text-xs font-bold uppercase tracking-wider">
                  TARIKH
                </th>
                <th className="w-64 border-r border-white/15 px-3 py-3 text-xs font-bold uppercase tracking-wider">
                  TEMA
                </th>
                <th className="border-r border-white/15 px-3 py-3 text-xs font-bold uppercase tracking-wider">
                  TAJUK BAHAN
                </th>
                <th className="w-36 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider">
                  M/S
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8E1E8]">
              {visibleRecordNumbers.map((num) => {
                const record = semRecords[num];
                const hasAttachment = record.attachments.length > 0;
                const hasContent =
                  record.materialTitle.trim() !== '' || record.readingDate !== '';
                return (
                  <tr
                    key={num}
                    className="group hover:bg-[#EDF7F3]/50 transition-colors"
                  >
                    <td className="border-r border-[#D8E1E8] px-2 py-2 text-center font-mono text-xs font-bold text-[#102A43] bg-[#F4F7F5]/70">
                      <Link
                        to={`/buku/rekod/${num}`}
                        className="inline-flex h-7 w-10 items-center justify-center rounded-md hover:bg-[#087A55] hover:text-white transition"
                        title={`Buka Rekod Bacaan #${formatRecordNumber(num)}`}
                      >
                        {num}
                      </Link>
                    </td>

                    <td className="border-r border-[#D8E1E8] px-2 py-1.5">
                      <input
                        type="date"
                        disabled={isReadOnly}
                        aria-label={`Tarikh bagi rekod ${num}`}
                        value={record.readingDate}
                        onChange={(e) =>
                          updateRecord(num, (prev) => ({
                            ...prev,
                            readingDate: e.target.value,
                          }))
                        }
                        className="book-table-input font-mono text-xs"
                      />
                    </td>

                    <td className="border-r border-[#D8E1E8] px-2 py-1.5">
                      <select
                        disabled={isReadOnly}
                        aria-label={`Tema bagi rekod ${num}`}
                        value={record.themeSequenceNo}
                        onChange={(e) =>
                          updateRecord(num, (prev) => ({
                            ...prev,
                            themeSequenceNo:
                              e.target.value === '' ? '' : Number(e.target.value),
                          }))
                        }
                        className="book-table-input text-xs"
                      >
                        <option value="">— Pilih Tema —</option>
                        {DSKP_KSSM_THEMES.map((theme) => (
                          <option key={theme.sequenceNo} value={theme.sequenceNo}>
                            {theme.sequenceNo}. {theme.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="border-r border-[#D8E1E8] px-2 py-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly={isReadOnly}
                          aria-label={`Tajuk bahan bagi rekod ${num}`}
                          value={record.materialTitle}
                          onChange={(e) =>
                            updateRecord(num, (prev) => ({
                              ...prev,
                              materialTitle: e.target.value,
                            }))
                          }
                          placeholder="Taip tajuk bahan bacaan…"
                          className="book-table-input text-sm flex-1"
                        />
                        {hasContent && (
                          <span className="no-print shrink-0">
                            <StatusBadge status={record.status} showTooltip={false} />
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-2 py-1.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link
                          to={`/buku/rekod/${num}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[#A5DFC9] bg-[#EDF7F3] px-2 py-1 font-mono text-xs font-bold text-[#064B3B] hover:bg-[#087A55] hover:text-white transition"
                          title={`Buka Rekod #${formatRecordNumber(num)}`}
                        >
                          {getRecordPageLabel(num)}
                          <ExternalLink className="h-3 w-3 no-print" />
                        </Link>
                        {hasAttachment && (
                          <Link
                            to={`/buku/lampiran/${num}`}
                            title={`${record.attachments.length} lampiran dimuat naik`}
                            className="no-print inline-flex items-center rounded-md bg-[#FAF0D1] p-1 text-[#B7791F] hover:bg-[#F2DC9B]"
                          >
                            <Paperclip className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {visibleRecordNumbers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-[#657786]"
                  >
                    Tiada rekod sepadan dengan carian &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="no-print mt-4 text-xs text-[#657786]">
          Tekan nombor baris pada lajur <strong>BIL.</strong> atau pautan pada lajur{' '}
          <strong>M/S</strong> untuk membuka halaman Rekod Bacaan dan Lampiran bagi
          rekod tersebut.
        </p>
      </section>
    </div>
  );
}
