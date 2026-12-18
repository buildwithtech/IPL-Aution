import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const STYLE_MAP = {
  success: {
    border: 'border-[#10B981]/40',
    bg: 'bg-[#10B981]/15',
    icon: <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />,
  },
  error: {
    border: 'border-[#EF4444]/40',
    bg: 'bg-[#EF4444]/15',
    icon: <XCircle className="w-5 h-5 text-[#EF4444] shrink-0" />,
  },
  warning: {
    border: 'border-[#F5B942]/40',
    bg: 'bg-[#F5B942]/15',
    icon: <AlertTriangle className="w-5 h-5 text-[#F5B942] shrink-0" />,
  },
  info: {
    border: 'border-[#7957FF]/40',
    bg: 'bg-[#7957FF]/15',
    icon: <Info className="w-5 h-5 text-[#7957FF] shrink-0" />,
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const s = STYLE_MAP[t.type] || STYLE_MAP.info;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto animate-slideUp flex items-start gap-3 p-3.5 rounded-xl bg-[#151F30]/95 backdrop-blur-xl border ${s.border} shadow-2xl`}
          >
            <div className={`p-1 rounded-lg ${s.bg}`}>{s.icon}</div>
            <p className="text-sm text-white/95 font-medium flex-1 leading-snug pt-0.5">
              {t.message}
            </p>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-[#A0AEC0] hover:text-white transition-colors p-0.5"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
