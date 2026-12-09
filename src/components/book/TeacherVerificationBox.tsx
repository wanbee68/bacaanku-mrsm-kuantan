import { ShieldCheck, Lock, History } from 'lucide-react';
import { StatusBadge } from '../brand/StatusBadge';
import type { RecordReviewRow, RecordStatus } from '../../types/database';

interface TeacherVerificationBoxProps {
  status: RecordStatus;
  reviews: RecordReviewRow[];
}

const DECISION_LABELS: Record<RecordReviewRow['decision'], string> = {
  approved: 'Disahkan Guru',
  revision_requested: 'Perlu Pembetulan',
  rejected: 'Ditolak',
  in_review: 'Dalam Semakan',
};

/**
 * Ruang Perakuan Digital Guru & Sejarah Semakan (`record_reviews`).
 * Menepati docs/BACAANKU_MASTER_SPECIFICATION.md Seksyen 10 & UI Guidelines Seksyen 9:
 * Pelajar hanya melihat paparan baca sahaja; tidak boleh menaip nama guru atau mengesahkan rekod.
 */
export function TeacherVerificationBox({
  status,
  reviews,
}: TeacherVerificationBoxProps) {
  const latestReview = reviews.length > 0 ? reviews[0] : null;

  return (
    <section
      aria-label="Perakuan Digital Guru"
      className="mt-8 rounded-xl border-2 border-[#102A43]/20 bg-[#F4F7F5] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E1E8] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#102A43] text-[#D6A63A]">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-[#102A43]">
              Ruang Perakuan Digital Guru
            </h3>
            <p className="text-[11px] text-[#657786]">
              Diisi secara automatik melalui akaun guru sah MRSM Kuantan (rekod diaudit)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-[#172B3A]">
            <Lock className="h-3 w-3" />
            Baca Sahaja (Pelajar)
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#D8E1E8] bg-white px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#657786]">
            Nama Guru Pengesah
          </p>
          <p className="mt-1 text-sm font-medium text-[#102A43]">
            {latestReview?.reviewer_name_snapshot ?? '— Belum disahkan —'}
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E1E8] bg-white px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#657786]">
            Keputusan Terkini
          </p>
          <p className="mt-1 text-sm font-medium text-[#102A43]">
            {latestReview ? DECISION_LABELS[latestReview.decision] : '—'}
          </p>
        </div>

        <div className="rounded-lg border border-[#D8E1E8] bg-white px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#657786]">
            Tarikh &amp; Masa Semakan
          </p>
          <p className="mt-1 font-mono text-sm font-medium text-[#102A43]">
            {latestReview?.created_at ?? '—'}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[#D8E1E8] bg-white px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#657786]">
          Catatan / Ulasan Guru
        </p>
        <p className="mt-1 min-h-[2.25rem] text-sm text-[#172B3A]">
          {latestReview?.comment ??
            'Tiada ulasan guru lagi. Ulasan dan perakuan digital akan dipaparkan di sini selepas guru membuat semakan.'}
        </p>
      </div>

      {reviews.length > 1 && (
        <div className="mt-4 border-t border-[#D8E1E8] pt-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#102A43] mb-2">
            <History className="h-3.5 w-3.5" />
            Sejarah Semakan ({reviews.length} tindakan)
          </p>
          <ul className="space-y-1.5 text-xs text-[#657786]">
            {reviews.map((rev) => (
              <li
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#D8E1E8] bg-white px-3 py-1.5"
              >
                <span>
                  <strong className="text-[#102A43]">{rev.reviewer_name_snapshot}</strong>{' '}
                  — {DECISION_LABELS[rev.decision]}
                  {rev.comment ? `: "${rev.comment}"` : ''}
                </span>
                <span className="font-mono text-[11px]">{rev.created_at}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
