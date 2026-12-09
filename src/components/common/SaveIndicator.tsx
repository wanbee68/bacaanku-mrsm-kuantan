import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import type { SaveState } from '../../types/database';

interface SaveIndicatorProps {
  state: SaveState;
  lastSavedAt?: string | null;
  onRetry?: () => void;
}

/**
 * Indikator status simpanan menepati docs/BACAANKU_UI_DESIGN_GUIDELINES.md Seksyen 7.3 & 13:
 * "Menyimpan…", "Disimpan", atau "Gagal menyimpan – cuba lagi".
 */
export function SaveIndicator({ state, lastSavedAt, onRetry }: SaveIndicatorProps) {
  if (state === 'idle') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-[#657786]">
        Sedia untuk disunting
      </span>
    );
  }

  if (state === 'saving') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087A55]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Menyimpan…
      </span>
    );
  }

  if (state === 'saved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#21865B]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Disimpan{lastSavedAt ? ` (${lastSavedAt})` : ''}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#C0392B]">
      <AlertTriangle className="h-3.5 w-3.5" />
      Gagal menyimpan – cuba lagi
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="underline hover:no-underline"
        >
          Cuba semula
        </button>
      )}
    </span>
  );
}
