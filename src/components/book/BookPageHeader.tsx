import { OfficialLogoSlot } from '../brand/OfficialLogoSlot';
import { StatusBadge } from '../brand/StatusBadge';
import {
  formatRecordNumber,
  MAX_RECORDS_PER_SEMESTER,
} from '../../constants/readingSources';
import type { RecordStatus, SemesterNumber } from '../../types/database';

interface BookPageHeaderProps {
  pageTitle: string;
  pageSubtitle: string;
  semesterNumber: SemesterNumber;
  academicYear: string;
  recordNumber?: number;
  pageLabel?: string;
  status?: RecordStatus;
}

export function BookPageHeader({
  pageTitle,
  pageSubtitle,
  semesterNumber,
  academicYear,
  recordNumber,
  pageLabel,
  status,
}: BookPageHeaderProps) {
  return (
    <div className="border-b-2 border-emeraldAcademic-800 pb-4 mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <OfficialLogoSlot institution="MARA" variant="light" size="sm" />
          <OfficialLogoSlot institution="MRSM" variant="light" size="sm" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emeraldAcademic-800">
              MRSM Kuantan · Unit Bahasa Melayu
            </p>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-navyAcademic-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-xs text-slate-600">{pageSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className="inline-flex items-center rounded-md bg-navyAcademic-900 px-2.5 py-1 text-xs font-semibold text-goldAcademic-200">
            Semester {semesterNumber} · {academicYear}
          </span>
          {typeof recordNumber === 'number' && (
            <span className="inline-flex items-center rounded-md border border-emeraldAcademic-200 bg-emeraldAcademic-50 px-2.5 py-1 font-mono text-xs font-bold text-emeraldAcademic-900">
              REKOD #{formatRecordNumber(recordNumber)} / {MAX_RECORDS_PER_SEMESTER}
            </span>
          )}
          {pageLabel && (
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-600">
              M/S {pageLabel}
            </span>
          )}
          {status && <StatusBadge status={status} />}
        </div>
      </div>
    </div>
  );
}
