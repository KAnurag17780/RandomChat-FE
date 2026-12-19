import React from 'react';
import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from 'lucide-react';
import { useUIStore, type Toast } from '@/stores/useUIStore';

const toastStyles: Record<Toast['type'], { bg: string; icon: React.ReactNode }> = {
  error: {
    bg: 'bg-negative-red/10 border-negative-red/40 text-negative-red',
    icon: <AlertCircle size={16} />,
  },
  warning: {
    bg: 'bg-warning-orange/10 border-warning-orange/40 text-warning-orange',
    icon: <AlertTriangle size={16} />,
  },
  success: {
    bg: 'bg-spotify-green/10 border-spotify-green/40 text-spotify-green',
    icon: <CheckCircle size={16} />,
  },
  info: {
    bg: 'bg-info-blue/10 border-info-blue/40 text-info-blue',
    icon: <Info size={16} />,
  },
};

const ToastItem: React.FC<{ toast: Toast }> = ({ toast }) => {
  const { removeToast } = useUIStore();
  const style = toastStyles[toast.type];

  return (
    <div
      role="alert"
      aria-live="polite"
      className={[
        'flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm',
        'shadow-heavy animate-slide-in-up min-w-[280px] max-w-[380px]',
        style.bg,
      ].join(' ')}
    >
      <span className="shrink-0">{style.icon}</span>
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button
        onClick={() => removeToast(toast.id)}
        className="shrink-0 hover:opacity-70 transition-opacity"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
