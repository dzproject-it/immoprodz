import { useState, useRef, useEffect } from "react";
import { usePushNotifications, addPushNotif, type PushNotif, type PushNotifType } from "@/hooks/usePushNotifications";

const TYPE_CFG: Record<PushNotifType, { icon: string; bg: string; text: string; label: string }> = {
  reservation: { icon: "ri-calendar-check-line", bg: "bg-emerald-50", text: "text-emerald-600", label: "Réservation" },
  message: { icon: "ri-message-3-line", bg: "bg-[#0A2342]/5", text: "text-[#0A2342]", label: "Message" },
  paiement: { icon: "ri-money-dollar-circle-line", bg: "bg-amber-50", text: "text-amber-600", label: "Paiement" },
  document: { icon: "ri-file-3-line", bg: "bg-indigo-50", text: "text-indigo-600", label: "Document" },
  parrainage: { icon: "ri-gift-line", bg: "bg-purple-50", text: "text-purple-600", label: "Parrainage" },
};

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  return `il y a ${Math.floor(diff / 86400)} j`;
}

interface NotifItemProps {
  notif: PushNotif;
  onRead: (id: string) => void;
}

function NotifItem({ notif, onRead }: NotifItemProps) {
  const cfg = TYPE_CFG[notif.type];
  return (
    <button
      onClick={() => onRead(notif.id)}
      className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-[#0A2342]/5 transition-colors cursor-pointer text-left relative ${!notif.read ? "bg-[#C9A227]/5" : ""}`}
    >
      <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${cfg.bg} shrink-0 mt-0.5`}>
        <i className={`${cfg.icon} ${cfg.text} text-sm`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${notif.read ? "text-gray-700" : "text-[#0A2342]"}`}>{notif.title}</p>
        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{notif.body}</p>
        <p className="text-[10px] text-gray-300 mt-1">{timeAgo(notif.timestamp)}</p>
      </div>
      {!notif.read && (
        <div className="w-2 h-2 rounded-full bg-[#C9A227] shrink-0 mt-1.5" />
      )}
    </button>
  );
}

interface Props {
  onNavigate?: (section: string) => void;
}

export default function NotifPushPanel({ onNavigate }: Props) {
  const { notifs, permission, unreadCount, requestPermission, sendNotification, markRead, markAllRead, clearAll } = usePushNotifications();
  const [open, setOpen] = useState(false);
  const [permAsked, setPermAsked] = useState(permission === "granted");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    setPermAsked(true);
    if (granted) {
      sendNotification("reservation", "Notifications activées", "Vous recevrez les alertes de réservations et messages en temps réel.");
    }
  };

  const simulateNotif = (type: PushNotifType) => {
    const demos: Record<PushNotifType, { title: string; body: string; action: string }> = {
      reservation: { title: "Nouvelle réservation", body: "Ahmed Bensalem a réservé l'appartement F4-301 dans Résidence Les Jasmin.", action: "/espace-promoteur" },
      message: { title: "Nouveau message", body: "Fatima Zohra Kaci : Bonjour, je souhaite obtenir plus d'informations sur...", action: "/messagerie" },
      paiement: { title: "Paiement reçu", body: "2ème tranche de 8,75 M DA reçue pour RES-2024-003 — Cité El Amal.", action: "/espace-promoteur" },
      document: { title: "Document uploadé", body: "Plan d'architecte mis à jour pour le projet Tour Business Center Sétif.", action: "/espace-promoteur" },
      parrainage: { title: "Nouveau parrainage", body: "Un client a parrainé un nouvel acquéreur pour Résidence Les Jasmin.", action: "/espace-promoteur" },
    };
    addPushNotif(type, demos[type].title, demos[type].body, demos[type].action);
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        title="Notifications push"
      >
        <i className={`ri-notification-3-line text-gray-500 ${unreadCount > 0 ? "animate-[wiggle_1s_ease-in-out_3]" : ""}`} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#C9A227] text-[#0A2342] text-[9px] font-bold leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl border border-gray-100 overflow-hidden z-50"
          style={{ boxShadow: "0 8px 40px rgba(10,35,66,0.15)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100 bg-[#0A2342]">
            <div className="flex items-center gap-2">
              <i className="ri-notification-3-line text-[#C9A227]" />
              <p className="text-sm font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Notifications Push</p>
              {unreadCount > 0 && (
                <span className="text-xs font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs text-white/60 hover:text-white transition-colors cursor-pointer whitespace-nowrap">
                  Tout lire
                </button>
              )}
              {notifs.length > 0 && (
                <button onClick={clearAll} className="text-xs text-white/40 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-delete-bin-line" />
                </button>
              )}
            </div>
          </div>

          {/* Permission banner */}
          {!permAsked || permission !== "granted" ? (
            <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 flex items-start gap-3">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-amber-100 shrink-0">
                <i className="ri-notification-badge-line text-amber-600 text-sm" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-amber-800">Activer les notifications</p>
                <p className="text-xs text-amber-600 mt-0.5">Recevez les alertes instantanées dans votre navigateur.</p>
              </div>
              <button
                onClick={handleRequestPermission}
                className="shrink-0 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Activer
              </button>
            </div>
          ) : (
            <div className="px-4 py-2 border-b border-gray-100 bg-emerald-50 flex items-center gap-2">
              <i className="ri-shield-check-line text-emerald-600 text-sm" />
              <span className="text-xs text-emerald-700 font-semibold">Notifications push activées</span>
            </div>
          )}

          {/* Demo triggers */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/70">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Simuler une notification</p>
            <div className="flex gap-2 flex-wrap">
              {(["reservation", "message", "paiement", "document"] as const).map((type) => {
                const cfg = TYPE_CFG[type];
                return (
                  <button
                    key={type}
                    onClick={() => simulateNotif(type)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${cfg.bg} ${cfg.text} hover:opacity-80`}
                  >
                    <i className={cfg.icon} />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notifications list */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
            {notifs.length === 0 ? (
              <div className="py-10 flex flex-col items-center text-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                  <i className="ri-notification-off-line text-2xl text-gray-300" />
                </div>
                <p className="text-sm text-gray-400">Aucune notification</p>
                <p className="text-xs text-gray-300 mt-1">Les nouvelles alertes apparaîtront ici</p>
              </div>
            ) : (
              notifs.map((n) => (
                <NotifItem
                  key={n.id}
                  notif={n}
                  onRead={(id) => {
                    markRead(id);
                    if (n.type === "reservation" && onNavigate) onNavigate("reservations");
                    if (n.type === "message" && onNavigate) onNavigate("messages");
                    if (n.type === "paiement" && onNavigate) onNavigate("paiements");
                  }}
                />
              ))
            )}
          </div>

          {notifs.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-3">
              <p className="text-xs text-center text-gray-300">{notifs.length} notification(s) au total</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
