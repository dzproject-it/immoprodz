import { useEffect, useState, useCallback } from "react";
import { socket } from "@/api/socket";
import { addPushNotif } from "@/hooks/usePushNotifications";

export interface ToastItem {
  id: string;
  type: "reservation" | "message" | "success" | "error" | "info";
  title: string;
  body: string;
  timestamp: number;
}

// ─── Global toast store (singleton) ──────────────────────────────────────────
type Listener = (toasts: ToastItem[]) => void;
let _toasts: ToastItem[] = [];
const _listeners = new Set<Listener>();

function notify(listeners: Set<Listener>, toasts: ToastItem[]) {
  listeners.forEach((l) => l([...toasts]));
}

export function pushToast(item: Omit<ToastItem, "id" | "timestamp">) {
  const toast: ToastItem = {
    ...item,
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
  };
  _toasts = [toast, ..._toasts].slice(0, 5);
  notify(_listeners, _toasts);
  // Auto-dismiss after 6s
  setTimeout(() => {
    _toasts = _toasts.filter((t) => t.id !== toast.id);
    notify(_listeners, _toasts);
  }, 6000);
}

export function useToastStore() {
  const [toasts, setToasts] = useState<ToastItem[]>([..._toasts]);

  useEffect(() => {
    _listeners.add(setToasts);
    return () => { _listeners.delete(setToasts); };
  }, []);

  const dismiss = useCallback((id: string) => {
    _toasts = _toasts.filter((t) => t.id !== id);
    notify(_listeners, _toasts);
  }, []);

  return { toasts, dismiss };
}

// ─── Realtime listener (mount once in App) ────────────────────────────────────
export function useRealtimeNotifications() {
  useEffect(() => {
    const handleReservationNew = (r: Record<string, unknown>) => {
      const client = String(r.clientNom ?? r.client ?? "Un client");
      const bien = String(r.bien ?? "un bien");
      pushToast({ type: "reservation", title: "Nouvelle réservation", body: `${client} a réservé ${bien}` });
      addPushNotif("reservation", "Nouvelle réservation", `${client} a réservé ${bien}`, "/espace-promoteur");
    };

    const handleReservationUpdated = (r: Record<string, unknown>) => {
      const client = String(r.clientNom ?? r.client ?? "client");
      if (r.statut === "Confirmée") {
        pushToast({ type: "success", title: "Réservation confirmée", body: `La réservation de ${client} est confirmée` });
        addPushNotif("reservation", "Réservation confirmée", `La réservation de ${client} est confirmée`, "/espace-promoteur");
      } else if (r.statut === "Annulée") {
        pushToast({ type: "error", title: "Réservation annulée", body: `La réservation de ${client} a été annulée` });
        addPushNotif("reservation", "Réservation annulée", `La réservation de ${client} a été annulée`, "/espace-promoteur");
      }
    };

    const handleMessageNew = (m: Record<string, unknown>) => {
      const client = String(m.clientNom ?? m.client ?? "Un client");
      const sujet = String(m.sujet ?? "").slice(0, 60);
      pushToast({ type: "message", title: "Nouveau message", body: `${client} : ${sujet}` });
      addPushNotif("message", "Nouveau message", `${client} : ${sujet}`, "/messagerie");
    };

    socket.on("reservation:new", handleReservationNew);
    socket.on("reservation:updated", handleReservationUpdated);
    socket.on("message:new", handleMessageNew);

    return () => {
      socket.off("reservation:new", handleReservationNew);
      socket.off("reservation:updated", handleReservationUpdated);
      socket.off("message:new", handleMessageNew);
    };
  }, []);
}

// ─── Toast UI Component ───────────────────────────────────────────────────────
const TOAST_ICONS: Record<ToastItem["type"], string> = {
  reservation: "ri-calendar-check-line",
  message: "ri-message-3-line",
  success: "ri-check-double-line",
  error: "ri-close-circle-line",
  info: "ri-information-line",
};

const TOAST_COLORS: Record<ToastItem["type"], { bg: string; icon: string; border: string }> = {
  reservation: { bg: "bg-[#0A2342]", icon: "text-[#C9A227]", border: "border-[#C9A227]/30" },
  message: { bg: "bg-white", icon: "text-[#0A2342]", border: "border-gray-200" },
  success: { bg: "bg-white", icon: "text-emerald-600", border: "border-emerald-200" },
  error: { bg: "bg-white", icon: "text-rose-500", border: "border-rose-200" },
  info: { bg: "bg-white", icon: "text-gray-500", border: "border-gray-200" },
};

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  const cfg = TOAST_COLORS[toast.type];
  const isDark = toast.type === "reservation";

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`
        flex items-start gap-3 px-4 py-3.5 rounded-2xl border min-w-[300px] max-w-[380px]
        transition-all duration-300 cursor-pointer
        ${cfg.bg} ${cfg.border}
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
      `}
      onClick={onDismiss}
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <div className={`w-8 h-8 flex items-center justify-center rounded-xl shrink-0 ${isDark ? "bg-[#C9A227]/20" : "bg-gray-100"}`}>
        <i className={`${TOAST_ICONS[toast.type]} ${cfg.icon} text-base`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold truncate ${isDark ? "text-white" : "text-[#0A2342]"}`}>
          {toast.title}
        </p>
        <p className={`text-xs mt-0.5 line-clamp-2 ${isDark ? "text-white/60" : "text-gray-500"}`}>
          {toast.body}
        </p>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(); }}
        className={`w-5 h-5 flex items-center justify-center rounded-full shrink-0 mt-0.5 ${isDark ? "hover:bg-white/10 text-white/40" : "hover:bg-gray-100 text-gray-300"} transition-colors cursor-pointer`}
      >
        <i className="ri-close-line text-xs" />
      </button>
    </div>
  );
}

export default function RealtimeToastContainer() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastCard toast={t} onDismiss={() => dismiss(t.id)} />
        </div>
      ))}
    </div>
  );
}
