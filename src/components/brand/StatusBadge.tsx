import { RECORD_STATUS_META } from '../../constants/readingSources';
import type { RecordStatus } from '../../types/database';

interface StatusBadgeProps {
  status: RecordStatus;
  showTooltip?: boolean;
}

export function StatusBadge({ status, showTooltip = true }: StatusBadgeProps) {
  const meta = RECORD_STATUS_META[status];
  return (
    <span
      title={showTooltip ? meta.description : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
