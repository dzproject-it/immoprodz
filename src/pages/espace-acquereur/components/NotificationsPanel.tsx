import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface Notification {
  id: string;
  type: "disponibilite" | "prix" | "chantier" | "document" | "visite" | "message";
  titre: string;
  corps: string;
  date: string;
  lu: boolean;
  projetNom?: string;
  projetId?: string;
  urgent?: boolean;
}

const INITIAL_NOTIFS: Notification[] = [
  {
    id: "n1",
    type: "disponibilite",
    titre: "Nouveau bien disponible !",
    corps: "Un F4 de 138 m² vient d'être libéré à la Résidence Les Jasmin (étage 6). Prix : 38M DA. Vous avez une alerte active sur ce projet.",
    date: "Il y a 5 min",
    lu: false,
    projetNom: "Résidence Les Jasmin",
    projetId: "1",
    urgent: true,
  },
  {
    id: "n2",
    type: "prix",
    titre: "Baisse de prix — Cité El Amal",
    corps: "Le promoteur SARL Bâti Maghreb a revu les prix à la baisse sur les F2. Les prix démarrent maintenant à 11M DA (anciennement 12M DA).",
    date: "Il y a 2h",
    lu: false,
    projetNom: "Cité El Amal",
    projetId: "2",
  },
  {
    id: "n3",
    type: "chantier",
    titre: "Avancement chantier : 85%",
    corps: "La Résidence Les Jasmin atteint 85% d'avancement. Les finitions extérieures sont terminées. Livraison estimée : Décembre 2025.",
    date: "Hier",
    lu: false,
    projetNom: "Résidence Les Jasmin",
    projetId: "1",
  },
  {
    id: "n4",
    type: "visite",
    titre: "Visite confirmée",
    corps: "Votre demande de visite pour les Terrasses de Constantine a été confirmée. Rendez-vous le 28/04/2026 à 10h00 sur site.",
    date: "Hier",
    lu: true,
    projetNom: "Les Terrasses de Constantine",
    projetId: "3",
  },
  {
    id: "n5",
    type: "document",
    titre: "Document disponible",
    corps: "Votre reçu de paiement pour la 2ème tranche est disponible dans l'onglet Documents.",
    date: "Il y a 3 jours",
    lu: true,
  },
  {
    id: "n6",
    type: "message",
    titre: "Réponse du promoteur",
    corps: "Groupe IMMOTEC Algérie a répondu à votre question concernant les modalités de financement CNL pour la Résidence Les Jasmin.",
    date: "Il y a 4 jours",
    lu: true,
    projetNom: "Résidence Les Jasmin",
    projetId: "1",
  },
  {
    id: "n7",
    type: "disponibilite",
    titre: "Stock limité — 2 biens restants",
    corps: "Il ne reste que 2 appartements disponibles sur Tour Business Center Sétif. Vous aviez une alerte active sur ce projet.",
    date: "Il y a 5 jours",
    lu: true,
    projetNom: "Tour Business Center Sétif",
    projetId: "5",
    urgent: false,
  },
];

const TYPE_CONFIG: Record<Notification["type"], { icon: string; color: string; bg: string; label: string }> = {
  disponibilite: { icon: "ri-key-line", color: "text-emerald-600", bg: "bg-emerald-100", label: "Disponibilité" },
  prix: { icon: "ri-price-tag-3-line", color: "text-amber-600", bg: "bg-amber-100", label: "Variation prix" },
  chantier: { icon: "ri-tools-line", color: "text-sky-600", bg: "bg-sky-100", label: "Chantier" },
  document: { icon: "ri-file-text-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/10", label: "Document" },
  visite: { icon: "ri-calendar-check-line", color: "text-violet-600", bg: "bg-violet-100", label: "Visite" },
  message: { icon: "ri-message-3-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/20", label: "Message" },
};

const FILTER_TYPES = ["Toutes", "disponibilite", "prix", "chantier", "document", "visite", "message"] as const;
type FilterType = typeof FILTER_TYPES[number];

export default function NotificationsPanel() {
  const { t } = useTranslation();
  const [notifs, setNotifs] = useState<Notification[]>(INITIAL_NOTIFS);
  const [filter, setFilter] = useState<FilterType>("Toutes");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushRequesting, setPushRequesting] = useState(false);
  const [showPushBanner, setShowPushBanner] = useState(true);
  const [newNotifAnim, setNewNotifAnim] = useState<string | null>(null);

  const nonLus = notifs.filter((n) => !n.lu).length;

  const filtered = filter === "Toutes" ? notifs : notifs.filter((n) => n.type === filter);

  const markAsRead = (id: string) => {
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, lu: true } : n));
  };

  const markAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, lu: true })));
  };

  const deleteNotif = (id: string) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  };

  // Simulate a new push notification arriving after 5 seconds (demo)
  useEffect(() => {
    const timer = setTimeout(() => {
      const newNotif: Notification = {
        id: "demo-live",
        type: "disponibilite",
        titre: "🔔 Alerte en temps réel",
        corps: "Un F3 vient d'être remis en vente sur Résidence Annaba Bay (Étage 3). Agissez vite — 1 bien restant.",
        date: "À l'instant",
        lu: false,
        projetNom: "Résidence Annaba Bay",
        projetId: "6",
        urgent: true,
      };
      setNotifs((prev) => [newNotif, ...prev]);
      setNewNotifAnim("demo-live");
      setTimeout(() => setNewNotifAnim(null), 3000);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const requestPushPermission = async () => {
    setPushRequesting(true);
    try {
      if ("Notification" in window) {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          setPushEnabled(true);
          setShowPushBanner(false);
          // Demo push notification
          new Notification("ImmoPromDZ — Notifications activées !", {
            body: "Vous recevrez des alertes de disponibilité en temps réel.",
            icon: "https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png",
          });
        }
      }
    } finally {
      setPushRequesting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            {t("acq.notif.title")}
            {nonLus > 0 && (
              <span className="text-xs font-bold bg-rose-500 text-white px-2 py-0.5 rounded-full">{nonLus}</span>
            )}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{notifs.length} {t("acq.notif.count")} · {nonLus} {t("acq.notif.unread")}</p>
        </div>
        {nonLus > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#C9A227] hover:text-[#b8911e] cursor-pointer transition-colors whitespace-nowrap"
          >
            <i className="ri-check-double-line" />
            {t("acq.notif.markAllRead")}
          </button>
        )}
      </div>

      {/* Bannière notifications push */}
      {showPushBanner && !pushEnabled && (
        <div className="bg-[#0A2342] rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
            <i className="ri-notification-4-line text-[#C9A227] text-xl" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-white font-bold text-sm">{t("acq.notif.push.title")}</p>
            <p className="text-white/60 text-xs mt-0.5">{t("acq.notif.push.desc")}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setShowPushBanner(false)}
              className="px-3 py-2 text-white/50 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {t("acq.notif.push.later")}
            </button>
            <button
              onClick={requestPushPermission}
              disabled={pushRequesting}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap disabled:opacity-70"
            >
              {pushRequesting ? (
                <><i className="ri-loader-4-line animate-spin" /> {t("acq.notif.push.activating")}</>
              ) : (
                <><i className="ri-notification-4-line" /> {t("acq.notif.push.activate")}</>
              )}
            </button>
          </div>
        </div>
      )}

      {pushEnabled && (
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-emerald-500">
            <i className="ri-check-line text-white text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-emerald-700">{t("acq.notif.push.enabled")}</p>
            <p className="text-xs text-emerald-600">{t("acq.notif.push.enabledDesc")}</p>
          </div>
          <button
            onClick={() => setPushEnabled(false)}
            className="text-xs text-emerald-600 hover:text-emerald-800 font-semibold cursor-pointer whitespace-nowrap transition-colors"
          >
            {t("acq.notif.push.disable")}
          </button>
        </div>
      )}

      {/* Préférences notifications */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5">
        <h4 className="text-sm font-bold text-[#0A2342] mb-4 flex items-center gap-2">
          <i className="ri-settings-4-line text-[#C9A227]" />
          {t("acq.notif.prefs.title")}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: t("acq.notif.prefs.dispo"), icon: "ri-key-line", key: "dispo", default: true },
            { label: t("acq.notif.prefs.prix"), icon: "ri-price-tag-3-line", key: "prix", default: true },
            { label: t("acq.notif.prefs.chantier"), icon: "ri-tools-line", key: "chantier", default: true },
            { label: t("acq.notif.prefs.docs"), icon: "ri-file-text-line", key: "docs", default: false },
            { label: t("acq.notif.prefs.visites"), icon: "ri-calendar-check-line", key: "visites", default: true },
            { label: t("acq.notif.prefs.messages"), icon: "ri-message-3-line", key: "messages", default: true },
          ].map((pref) => (
            <PrefToggle key={pref.key} label={pref.label} icon={pref.icon} defaultOn={pref.default} />
          ))}
        </div>
      </div>

      {/* Filtres types */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TYPES.map((t_) => (
          <button
            key={t_}
            onClick={() => setFilter(t_)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filter === t_ ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {t_ !== "Toutes" && <i className={`${TYPE_CONFIG[t_ as Notification["type"]].icon} text-xs`} />}
            {t_ === "Toutes" ? t("acq.notif.filter.all") : TYPE_CONFIG[t_ as Notification["type"]].label}
            {t_ === "Toutes" && nonLus > 0 && (
              <span className="bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{nonLus}</span>
            )}
          </button>
        ))}
      </div>

      {/* Liste des notifications */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-50 mx-auto mb-3">
              <i className="ri-notification-off-line text-gray-300 text-2xl" />
            </div>
            <p className="text-sm font-semibold text-gray-400">{t("acq.notif.empty.title")}</p>
            <p className="text-xs text-gray-300 mt-1">{t("acq.notif.empty.desc")}</p>
          </div>
        ) : (
          filtered.map((notif) => {
            const cfg = TYPE_CONFIG[notif.type];
            const isNew = notif.id === newNotifAnim;
            return (
              <div
                key={notif.id}
                className={`relative flex items-start gap-4 p-4 rounded-2xl border transition-all ${
                  isNew ? "animate-fadeInDown border-[#C9A227] bg-[#C9A227]/5" :
                  !notif.lu ? "bg-white border-gray-200" : "bg-[#F8F8F8] border-gray-100 opacity-75"
                } ${notif.urgent && !notif.lu ? "border-l-4 border-l-rose-400" : ""}`}
              >
                {/* Icône type */}
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
                  <i className={`${cfg.icon} ${cfg.color} text-base`} />
                </div>

                {/* Contenu */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={`text-sm font-bold ${notif.lu ? "text-gray-500" : "text-[#0A2342]"}`}>{notif.titre}</p>
                        {notif.urgent && !notif.lu && (
                          <span className="text-[9px] font-bold bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full whitespace-nowrap">URGENT</span>
                        )}
                        {isNew && (
                          <span className="text-[9px] font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full whitespace-nowrap animate-pulse">{t("acq.notif.new")}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{notif.corps}</p>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {notif.projetNom && (
                          <span className="text-[10px] font-semibold text-[#0A2342] bg-[#0A2342]/5 px-2 py-0.5 rounded-md">
                            {notif.projetNom}
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400">{notif.date}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {!notif.lu && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-gray-400 hover:text-emerald-600 transition-colors cursor-pointer"
                          title={t("acq.notif.markRead")}
                        >
                          <i className="ri-check-line text-sm" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotif(notif.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                        title={t("acq.notif.delete")}
                      >
                        <i className="ri-close-line text-sm" />
                      </button>
                    </div>
                  </div>

                  {/* CTA lien projet */}
                  {notif.projetId && !notif.lu && (
                    <a
                      href={`/projet/${notif.projetId}`}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#C9A227] hover:text-[#b8911e] cursor-pointer transition-colors"
                      onClick={() => markAsRead(notif.id)}
                    >
                      <i className="ri-external-link-line" />
                      {t("acq.notif.viewProject")}
                    </a>
                  )}
                </div>

                {/* Indicateur non lu */}
                {!notif.lu && (
                  <div className="absolute top-4 right-3 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Toggle préférence ──────────────────────────────────────────────────────

function PrefToggle({ label, icon, defaultOn }: { label: string; icon: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F8F8F8] hover:bg-gray-100 transition-colors">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
          <i className={`${icon} text-[#C9A227] text-sm`} />
        </div>
        <span className="text-xs font-semibold text-[#0A2342]">{label}</span>
      </div>
      <button
        onClick={() => setOn((v) => !v)}
        className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${on ? "bg-[#C9A227]" : "bg-gray-300"}`}
        role="switch"
        aria-checked={on}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`}
        />
      </button>
    </div>
  );
}
