import { useEffect } from "react";
import { useToastState, setGlobalToastHandler, Toast } from "@/hooks/useToast";

const ICONS: Record<Toast["type"], string> = {
  success: "ri-check-double-line",
  error: "ri-error-warning-line",
  info: "ri-information-line",
  warning: "ri-alert-line",
};

const COLORS: Record<Toast["type"], string> = {
  success: "bg-emerald-500",
  error: "bg-red-500",
  info: "bg-[#0A2342]",
  warning: "bg-amber-500",
};

const TEXT_COLORS: Record<Toast["type"], string> = {
  success: "text-emerald-600",
  error: "text-red-600",
  info: "text-[#0A2342]",
  warning: "text-amber-600",
};

const BG_COLORS: Record<Toast["type"], string> = {
  success: "bg-emerald-50 border-emerald-100",
  error: "bg-red-50 border-red-100",
  info: "bg-[#0A2342]/5 border-[#0A2342]/10",
  warning: "bg-amber-50 border-amber-100",
};

function ToastItem({ t, onRemove }: { t: Toast; onRemove: (id: string) => void }) {
  return (
    <div
      className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl border ${BG_COLORS[t.type]} min-w-[260px] max-w-[360px] animate-slide-in`}
      style={{ boxShadow: "0 4px 24px rgba(10,35,66,0.10)" }}
    >
      <div className={`w-7 h-7 flex items-center justify-center rounded-full ${COLORS[t.type]} shrink-0`}>
        <i className={`${ICONS[t.type]} text-white text-sm`} />
      </div>
      <p className={`flex-1 text-sm font-semibold leading-snug ${TEXT_COLORS[t.type]}`}>{t.message}</p>
      <button
        onClick={() => onRemove(t.id)}
        className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/10 transition-colors cursor-pointer shrink-0 mt-0.5"
      >
        <i className="ri-close-line text-xs text-gray-400" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, addToast, removeToast } = useToastState();

  useEffect(() => {
    setGlobalToastHandler(addToast);
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem t={t} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
}
