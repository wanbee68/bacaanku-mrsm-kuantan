import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, ShieldAlert } from 'lucide-react';

export function LoadingState({ label = 'Memuatkan data…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D8E1E8] bg-white px-6 py-14 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#087A55]" />
      <p className="mt-3 text-sm font-medium text-[#657786]">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8E1E8] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF7F3] text-[#087A55]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-base font-bold text-[#102A43]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#657786]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Ralat Berlaku',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center"
    >
      <AlertCircle className="h-8 w-8 text-[#C0392B]" />
      <h3 className="mt-2.5 text-base font-bold text-[#102A43]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#C0392B]">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          Cuba Semula
        </button>
      )}
    </div>
  );
}

export function UnauthorizedState({
  message = 'Anda tidak mempunyai kebenaran untuk mengakses halaman ini.',
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#F2DC9B] bg-[#FDF8EC] px-6 py-12 text-center">
      <ShieldAlert className="h-9 w-9 text-[#B7791F]" />
      <h3 className="mt-3 text-base font-bold text-[#102A43]">Akses Tidak Dibenarkan</h3>
      <p className="mt-1 max-w-md text-sm text-[#657786]">{message}</p>
    </div>
  );
}
