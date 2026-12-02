import { CheckCircle2, Info, Trash2, X } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useTaskFlow();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[120] flex flex-col gap-2 pointer-events-none max-w-xs w-full sm:w-auto"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'danger' ? (
            <Trash2 className="w-4 h-4 text-[var(--color-danger)] flex-shrink-0" />
          ) : toast.variant === 'info' ? (
            <Info className="w-4 h-4 text-[var(--color-info)] flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] flex-shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg animate-toast-in"
          >
            {icon}
            <span className="text-[13px] font-medium text-[var(--color-text-primary)] pr-2">
              {toast.message}
            </span>
            <button
              onClick={() => dismissToast(toast.id)}
              className="ml-auto p-0.5 rounded text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
