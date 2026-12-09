import { Link } from 'react-router-dom';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  ListOrdered,
  Paperclip,
} from 'lucide-react';
import {
  formatRecordNumber,
  MAX_RECORDS_PER_SEMESTER,
} from '../../constants/readingSources';

interface BookPaginationBarProps {
  currentView: 'cover' | 'toc' | 'record' | 'attachment';
  recordNumber?: number;
}

/**
 * Navigasi urutan rasmi buku rekod digital (Spesifikasi Induk Bahagian 2.2):
 * Kulit Utama → Daftar Kandungan → Rekod Bacaan 001 → Lampiran 001 → Rekod Bacaan 002 → ...
 */
export function BookPaginationBar({
  currentView,
  recordNumber = 1,
}: BookPaginationBarProps) {
  const safeNum = Math.min(MAX_RECORDS_PER_SEMESTER, Math.max(1, recordNumber));
  const prevRecordNum = Math.max(1, safeNum - 1);
  const nextRecordNum = Math.min(MAX_RECORDS_PER_SEMESTER, safeNum + 1);

  return (
    <div className="no-print mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        <Link
          to="/buku/kulit"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
            currentView === 'cover'
              ? 'bg-emeraldAcademic-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Kulit Utama
        </Link>
        <span className="text-slate-300">→</span>
        <Link
          to="/buku/daftar-kandungan"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
            currentView === 'toc'
              ? 'bg-emeraldAcademic-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ListOrdered className="h-3.5 w-3.5" />
          Daftar Kandungan
        </Link>
        <span className="text-slate-300">→</span>
        <Link
          to={`/buku/rekod/${safeNum}`}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
            currentView === 'record'
              ? 'bg-emeraldAcademic-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FilePenLine className="h-3.5 w-3.5" />
          Rekod #{formatRecordNumber(safeNum)}
        </Link>
        <span className="text-slate-300">→</span>
        <Link
          to={`/buku/lampiran/${safeNum}`}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
            currentView === 'attachment'
              ? 'bg-emeraldAcademic-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Paperclip className="h-3.5 w-3.5" />
          Lampiran #{formatRecordNumber(safeNum)}
        </Link>
      </div>

      {(currentView === 'record' || currentView === 'attachment') && (
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Link
            to={
              currentView === 'attachment'
                ? `/buku/rekod/${safeNum}`
                : safeNum > 1
                  ? `/buku/lampiran/${prevRecordNum}`
                  : '/buku/daftar-kandungan'
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-navyAcademic-800 hover:bg-slate-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Sebelumnya
          </Link>
          <Link
            to={
              currentView === 'record'
                ? `/buku/lampiran/${safeNum}`
                : safeNum < MAX_RECORDS_PER_SEMESTER
                  ? `/buku/rekod/${nextRecordNum}`
                  : '/buku/daftar-kandungan'
            }
            className="inline-flex items-center gap-1 rounded-lg border border-emeraldAcademic-200 bg-emeraldAcademic-50 px-2.5 py-1.5 text-xs font-semibold text-emeraldAcademic-900 hover:bg-emeraldAcademic-100"
          >
            Seterusnya
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
