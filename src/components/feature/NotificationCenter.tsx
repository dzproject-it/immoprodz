import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePushNotifications, type PushNotif, type PushNotifType } from "@/hooks/usePushNotifications";

function getTypeCfg(t: (key: string) => string): Record<PushNotifType, { icon: string; bg: string; iconColor: string; label: string }> {
  return {
    reservation: { icon: "ri-calendar-check-line", bg: "bg-[#0A2342]/10", iconColor: "text-[#0A2342]", label: t("notif.type.reservation") },
    message:     { icon: "ri-message-3-line",      bg: "bg-emerald-50",    iconColor: "text-emerald-600", label: t("notif.type.message") },
    paiement:    { icon: "ri-money-dollar-circle-line", bg: "bg-[#C9A227]/10", iconColor: "text-[#C9A227]", label: t("notif.type.paiement") },
    document:    { icon: "ri-file-text-line",      bg: "bg-amber-50",      iconColor: "text-amber-600",   label: t("notif.type.document") },
    parrainage:  { icon: "ri-user-follow-line",    bg: "bg-rose-50",       iconColor: "text-rose-500",    label: t("notif.type.parrainage") },
  };
}

function timeAgo(ts: number, t: (key: string, opts?: Record<string, unknown>) => string): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return t("notif.timeNow");
  if (m < 60) return t("notif.timeMin", { count: m });
  const h = Math.floor(m / 60);
  if (h < 24) return t("notif.timeHour", { count: h });
  const d = Math.floor(h / 24);
  return t("notif.timeDay", { count: d });
}

function NotifCard({ notif, onRead, onNavigate }: {
  notif: PushNotif;
  onRead: () => void;
  onNavigate: () => void;
}) {
  const { t } = useTranslation();
  const TYPE_CFG = getTypeCfg(t);
  const cfg = TYPE_CFG[notif.type];
  return (
    <button
      onClick={() => { onRead(); onNavigate(); }}
      className={`w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer group ${!notif.read ? "bg-[#0A2342]/[0.02]" : ""}`}
    >
      <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${cfg.bg} shrink-0 mt-0.5`}>
        <i className={`${cfg.icon} ${cfg.iconColor} text-base`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-xs font-bold text-[#0A2342] leading-snug ${!notif.read ? "" : "font-semibold"}`}>
            {notif.title}
          </p>
          {!notif.read && (
            <span className="w-2 h-2 bg-[#C9A227] rounded-full shrink-0 mt-1" />
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">{notif.body}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.iconColor}`}>{cfg.label}</span>
          <span className="text-[10px] text-gray-400">{timeAgo(notif.timestamp, t)}</span>
        </div>
      </div>
    </button>
  );
}

interface Props {
  className?: string;
}

export default function NotificationCenter({ className = "" }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { notifs, unreadCount, permission, requestPermission, markRead, markAllRead, clearAll } = usePushNotifications();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<PushNotifType | "all">("all");
  const panelRef = useRef<HTMLDivElement>(null);
  const TYPE_CFG = getTypeCfg(t);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = filter === "all" ? notifs : notifs.filter((n) => n.type === filter);

  const handleNavigate = (notif: PushNotif) => {
    if (notif.action) navigate(notif.action);
    else if (notif.type === "reservation") navigate("/espace-promoteur");
    else if (notif.type === "message") navigate("/messagerie");
    setOpen(false);
  };

  const handleRequestPermission = async () => {
    await requestPermission();
  };

  return (
    <div className={`relative ${className}`} ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-9 h-9 flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        title={t("notif.title")}
        aria-label={t("notif.title")}
      >
        <i className={`ri-notification-3-line text-base transition-all ${unreadCount > 0 ? "text-[#C9A227]" : ""}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-[#C9A227] opacity-50" />
            <span className="relative w-4 h-4 bg-[#C9A227] text-[#0A2342] text-[9px] font-black rounded-full flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          className="absolute top-full right-0 mt-3 w-96 bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col"
          style={{ maxHeight: "80vh", maxWidth: "calc(100vw - 1.5rem)", boxShadow: "0 16px 48px rgba(10,35,66,0.18)", zIndex: 100 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#0A2342]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                <i className="ri-notification-3-line text-[#C9A227] text-sm" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">{t("notif.title")}</p>
                <p className="text-white/50 text-[10px]">
                  {unreadCount > 0
                    ? `${unreadCount} ${unreadCount > 1 ? t("notif.unreads") : t("notif.unread")}`
                    : t("notif.allRead")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button onClick={markAllRead}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                  {t("notif.markAllRead")}
                </button>
              )}
              {notifs.length > 0 && (
                <button onClick={clearAll}
                  className="px-2.5 py-1 bg-white/10 hover:bg-rose-500/30 text-white/60 hover:text-white text-[10px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                  {t("notif.clear")}
                </button>
              )}
            </div>
          </div>

          {/* Permission banner */}
          {permission !== "granted" && (
            <div className="px-4 py-3 bg-[#C9A227]/10 border-b border-[#C9A227]/20 flex items-center gap-3">
              <i className="ri-notification-off-line text-[#C9A227] text-sm shrink-0" />
              <p className="text-xs text-gray-700 flex-1">{t("notif.enablePush")}</p>
              <button onClick={handleRequestPermission}
                className="px-3 py-1.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-[10px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                {t("notif.enable")}
              </button>
            </div>
          )}

          {/* Filter tabs */}
          <div className="flex gap-1 px-4 py-2.5 border-b border-gray-100 overflow-x-auto">
            {(["all", "reservation", "message", "paiement", "document", "parrainage"] as const).map((f) => {
              const count = f === "all" ? notifs.length : notifs.filter((n) => n.type === f).length;
              if (f !== "all" && count === 0) return null;
              const cfg = f !== "all" ? TYPE_CFG[f] : null;
              return (
                <button key={f} onClick={() => setFilter(f)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${filter === f ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                  {cfg && <i className={`${cfg.icon} text-[10px]`} />}
                  {f === "all" ? t("notif.all") : cfg?.label}
                  {count > 0 && <span className={`text-[9px] px-1 rounded-full ${filter === f ? "bg-white/20 text-white" : "bg-gray-200 text-gray-500"}`}>{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Notifications list */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                  <i className="ri-notification-off-line text-2xl text-gray-300" />
                </div>
                <p className="text-sm font-semibold text-gray-400">{t("notif.empty")}</p>
                <p className="text-xs text-gray-300 mt-1">{t("notif.emptyDesc")}</p>
              </div>
            ) : (
              filtered.map((notif) => (
                <NotifCard
                  key={notif.id}
                  notif={notif}
                  onRead={() => markRead(notif.id)}
                  onNavigate={() => handleNavigate(notif)}
                />
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${permission === "granted" ? "bg-emerald-500" : "bg-gray-300"}`} />
              <span className="text-[10px] text-gray-400">
                {permission === "granted" ? t("notif.pushEnabled") : permission === "denied" ? t("notif.pushBlocked") : t("notif.pushDisabled")}
              </span>
            </div>
            <button onClick={() => { navigate("/espace-promoteur"); setOpen(false); }}
              className="text-[10px] text-[#C9A227] hover:underline cursor-pointer font-semibold">
              {t("notif.viewDashboard")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
