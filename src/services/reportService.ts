import { RECORD_STATUS_META, formatRecordNumber } from '../constants/readingSources';
import type { ReadingRecordRow } from '../types/database';
import { countWords } from '../utils/wordCount';

export interface ExportableReportRow {
  studentName?: string;
  className?: string;
  sequenceNo: number;
  readingDate: string;
  themeName: string;
  materialTitle: string;
  sourceType: string;
  sourceDetail?: string;
  synopsis?: string;
  statusLabel: string;
  submittedAt: string;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

/**
 * Menjana fail CSV (UTF-8 dengan BOM supaya dibuka kemas dalam Microsoft Excel)
 * berdasarkan rekod sebenar yang dibenarkan oleh RLS.
 */
export function downloadRecordsCsv(
  rows: ExportableReportRow[],
  filenamePrefix: string
): void {
  const headers = [
    'Bil. Rekod',
    'Nama Pelajar',
    'Kelas',
    'Tarikh Bacaan',
    'Tema DSKP',
    'Tajuk Bahan',
    'Kategori Sumber',
    'Nama Sumber / URL',
    'Sinopsis',
    'Bil. Perkataan Sinopsis',
    'Status Pengesahan',
    'Masa Hantar',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        formatRecordNumber(r.sequenceNo),
        r.studentName ?? '',
        r.className ?? '',
        r.readingDate,
        r.themeName,
        r.materialTitle,
        r.sourceType,
        r.sourceDetail ?? '',
        r.synopsis ?? '',
        String(countWords(r.synopsis ?? '')),
        r.statusLabel,
        r.submittedAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  // UTF-8 BOM (\uFEFF) memastikan aksara Bahasa Melayu dibaca tepat oleh Excel
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function mapReadingRecordsForExport(
  records: ReadingRecordRow[],
  studentName?: string,
  className?: string
): ExportableReportRow[] {
  return records.map((rec) => ({
    studentName,
    className,
    sequenceNo: rec.sequence_no,
    readingDate: rec.reading_date ?? '',
    themeName: rec.theme_name_snapshot ?? '',
    materialTitle: rec.material_title,
    sourceType: rec.source_type,
    sourceDetail: rec.source_other ?? '',
    synopsis: rec.synopsis ?? '',
    statusLabel: RECORD_STATUS_META[rec.status].label,
    submittedAt: rec.submitted_at ?? '',
  }));
}
