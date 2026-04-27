import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { projets } from "@/mocks/projets";

interface NotifItem {
  id: string;
  type: "disponibilite" | "prix" | "chantier" | "document" | "visite" | "message" | "promotion";
  titre: string;
  corps: string;
  date: string;
  timestamp: number;
  lu: boolean;
  projetId?: string;
  projetNom?: string;
  urgent?: boolean;
  badge?: string;
}

interface AlerteProjet {
  projetId: string;
  projetNom: string;
  types: ("disponibilite" | "prix" | "chantier")[];
  actif: boolean;
}

interface PrefNotif {
  key: string;
  label: string;
  icon: string;
  description: string;
  actif: boolean;
}

const TYPE_CFG = {
  disponibilite: { icon: "ri-key-2-line", label: "Disponibilité", color: "text-emerald-600", bg: "bg-emerald-100" },
  prix: { icon: "ri-price-tag-3-line", label: "Prix", color: "text-amber-600", bg: "bg-amber-100" },
  chantier: { icon: "ri-hammer-line", label: "Chantier", color: "text-sky-600", bg: "bg-sky-100" },
  document: { icon: "ri-file-text-line", label: "Document", color: "text-[#0A2342]", bg: "bg-[#0A2342]/10" },
  visite: { icon: "ri-calendar-check-line", label: "Visite", color: "text-violet-600", bg: "bg-violet-100" },
  message: { icon: "ri-message-3-line", label: "Message", color: "text-[#C9A227]", bg: "bg-[#C9A227]/20" },
  promotion: { icon: "ri-fire-line", label: "Promotion", color: "text-rose-600", bg: "bg-rose-100" },
} as const;

const NOTIFS_INITIALES: NotifItem[] = [
  {
    id: "n1", type: "disponibilite",
    titre: "Nouveau F4 disponible — Résidence Les Jasmin",
    corps: "Un appartement F4 de 138 m² au 6ème étage vient de se libérer. Prix : 38M DA. Votre alerte est déclenchée.",
    date: "Il y a 3 min", timestamp: Date.now() - 180000, lu: false,
    projetId: "1", projetNom: "Résidence Les Jasmin", urgent: true, badge: "NOUVEAU",
  },
  {
    id: "n2", type: "prix",
    titre: "Baisse de prix — Cité El Amal",
    corps: "Les F2 passent de 12M DA à 11M DA. Réduction de 8.3% sur le lot 12 et 14.",
    date: "Il y a 1h", timestamp: Date.now() - 3600000, lu: false,
    projetId: "2", projetNom: "Cité El Amal",
  },
  {
    id: "n3", type: "chantier",
    titre: "Avancement chantier 85% — Résidence Les Jasmin",
    corps: "Les finitions extérieures sont terminées. Livraison maintenue à Décembre 2025. Photos actualisées.",
    date: "Il y a 4h", timestamp: Date.now() - 14400000, lu: false,
    projetId: "1", projetNom: "Résidence Les Jasmin",
  },
  {
    id: "n4", type: "promotion",
    titre: "Offre limitée : remise 5% — Tour Sétif",
    corps: "Le promoteur offre une remise exceptionnelle de 5% sur les 3 derniers locaux commerciaux jusqu'au 30/04.",
    date: "Hier", timestamp: Date.now() - 86400000, lu: false,
    projetId: "5", projetNom: "Tour Business Center Sétif", urgent: true,
  },
  {
    id: "n5", type: "visite",
    titre: "Visite confirmée — Les Terrasses de Constantine",
    corps: "Votre visite est confirmée pour le 28/04/2026 à 10h00. Présentez-vous à l'accueil avec votre CIN.",
    date: "Il y a 2 jours", timestamp: Date.now() - 172800000, lu: true,
    projetId: "3", projetNom: "Les Terrasses de Constantine",
  },
  {
    id: "n6", type: "document",
    titre: "Reçu de paiement disponible",
    corps: "Votre reçu pour la 2ème tranche (7M DA) est disponible dans l'espace Documents.",
    date: "Il y a 3 jours", timestamp: Date.now() - 259200000, lu: true,
  },
  {
    id: "n7", type: "message",
    titre: "Réponse promoteur — Groupe IMMOTEC",
    corps: "Votre question sur les modalités CNL a reçu une réponse. Délai de traitement estimé : 3 semaines.",
    date: "Il y a 4 jours", timestamp: Date.now() - 345600000, lu: true,
    projetId: "1", projetNom: "Résidence Les Jasmin",
  },
  {
    id: "n8", type: "disponibilite",
    titre: "Stock limité — 2 biens restants",
    corps: "Il ne reste que 2 appartements sur Tour Business Center Sétif. Votre alerte de disponibilité est activée.",
    date: "Il y a 5 jours", timestamp: Date.now() - 432000000, lu: true,
    projetId: "5", projetNom: "Tour Business Center Sétif",
  },
];

const PREFS_INITIALES: PrefNotif[] = [
  { key: "dispo", label: "Nouvelles disponibilités", icon: "ri-key-2-line", description: "Alerte dès qu'un bien se libère", actif: true },
  { key: "prix", label: "Baisses de prix", icon: "ri-price-tag-3-line", description: "Notifié de toute réduction de prix", actif: true },
  { key: "chantier", label: "Avancement chantier", icon: "ri-hammer-line", description: "Mises à jour photographiques et %", actif: true },
  { key: "docs", label: "Documents disponibles", icon: "ri-file-text-line", description: "Reçus, contrats et attestations", actif: false },
  { key: "visites", label: "Confirmations de visite", icon: "ri-calendar-check-line", description: "Rappels et confirmations", actif: true },
  { key: "messages", label: "Messages promoteur", icon: "ri-message-3-line", description: "Réponses et communications", actif: true },
  { key: "promos", label: "Promotions & Offres", icon: "ri-fire-line", description: "Réductions et offres limitées", actif: false },
];

const ALERTES_INITIALES: AlerteProjet[] = projets.slice(0, 4).map((p) => ({
  projetId: p.id,
  projetNom: p.nom,
  types: ["disponibilite", "prix"],
  actif: true,
}));

export default function NotificationsPush() {
  const [notifs, setNotifs] = useState<NotifItem[]>(NOTIFS_INITIALES);
  const [prefs, setPrefs] = useState<PrefNotif[]>(PREFS_INITIALES);
  const [alertes, setAlertes] = useState<AlerteProjet[]>(ALERTES_INITIALES);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushStatus, setPushStatus] = useState<"idle" | "requesting" | "granted" | "denied">("idle");
  const [filterType, setFilterType] = useState<"toutes" | keyof typeof TYPE_CFG>("toutes");
  const [filterLu, setFilterLu] = useState<"toutes" | "non-lues" | "lues">("toutes");
  const [onglet, setOnglet] = useState<"centre" | "alertes" | "preferences" | "historique">("centre");
  const [showAddAlerte, setShowAddAlerte] = useState(false);
  const [newAlerteId, setNewAlerteId] = useState("");
  const [liveFeed, setLiveFeed] = useState<NotifItem | null>(null);

  const nonLus = notifs.filter((n) => !n.lu).length;

  const notifsFiltered = notifs.filter((n) => {
    if (filterType !== "toutes" && n.type !== filterType) return false;
    if (filterLu === "non-lues" && n.lu) return false;
    if (filterLu === "lues" && !n.lu) return false;
    return true;
  });

  const markRead = useCallback((id: string) => {
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, lu: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifs((prev) => prev.map((n) => ({ ...n, lu: true })));
  }, []);

  const deleteNotif = useCallback((id: string) => {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const togglePref = useCallback((key: string) => {
    setPrefs((prev) => prev.map((p) => p.key === key ? { ...p, actif: !p.actif } : p));
  }, []);

  const requestPush = useCallback(async () => {
    setPushStatus("requesting");
    if (!("Notification" in window)) { setPushStatus("denied"); return; }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      setPushEnabled(true);
      setPushStatus("granted");
      try {
        new Notification("ImmoPromDZ — Push activé !", {
          body: "Vous recevrez des alertes en temps réel.",
          icon: "/favicon.ico",
        });
      } catch { /* ignore */ }
    } else {
      setPushStatus("denied");
    }
  }, []);

  // Simulation d'une notif live après 6s
  useEffect(() => {
    const t = setTimeout(() => {
      const live: NotifItem = {
        id: `live-${Date.now()}`,
        type: "disponibilite",
        titre: "Alerte temps réel — Résidence Annaba Bay",
        corps: "Un F3 de 96m² vient d'être remis sur le marché. Dernier bien disponible sur ce projet !",
        date: "À l'instant",
        timestamp: Date.now(),
        lu: false,
        projetId: "6",
        projetNom: "Résidence Annaba Bay",
        urgent: true,
        badge: "LIVE",
      };
      setNotifs((prev) => [live, ...prev]);
      setLiveFeed(live);
      if (pushEnabled && "Notification" in window && Notification.permission === "granted") {
        try { new Notification("🔔 " + live.titre, { body: live.corps }); } catch { /* ignore */ }
      }
    }, 6000);
    return () => clearTimeout(t);
  }, [pushEnabled]);

  // Auto-masquer le live feed
  useEffect(() => {
    if (!liveFeed) return;
    const t = setTimeout(() => setLiveFeed(null), 5000);
    return () => clearTimeout(t);
  }, [liveFeed]);

  const addAlerte = () => {
    const projet = projets.find((p) => p.id === newAlerteId);
    if (!projet || alertes.find((a) => a.projetId === newAlerteId)) return;
    setAlertes((prev) => [...prev, {
      projetId: projet.id, projetNom: projet.nom,
      types: ["disponibilite"], actif: true,
    }]);
    setNewAlerteId("");
    setShowAddAlerte(false);
  };

  return (
    <div className="space-y-5 relative">
      {/* Live feed banner */}
      {liveFeed && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#0A2342] border border-[#C9A227]/40 rounded-2xl p-4 animate-fadeInUp">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-500/20 shrink-0">
              <i className="ri-notification-4-line text-emerald-400 text-base" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[9px] font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full">LIVE</span>
                <p className="text-white text-xs font-bold truncate">{liveFeed.titre}</p>
              </div>
              <p className="text-white/60 text-[10px] leading-relaxed line-clamp-2">{liveFeed.corps}</p>
            </div>
            <button onClick={() => setLiveFeed(null)} className="w-6 h-6 flex items-center justify-center text-white/40 hover:text-white cursor-pointer transition-colors shrink-0">
              <i className="ri-close-line text-sm" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10">
            <i className="ri-notification-4-line text-[#C9A227] text-xl" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
              Notifications push
              {nonLus > 0 && <span className="text-[10px] font-bold bg-rose-500 text-white px-2 py-0.5 rounded-full">{nonLus}</span>}
            </h3>
            <p className="text-xs text-gray-400">{notifs.length} notifications · {nonLus} non lue{nonLus > 1 ? "s" : ""}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Badge push status */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
            pushEnabled ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${pushEnabled ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
            {pushEnabled ? "Push actif" : "Push inactif"}
          </div>
          {nonLus > 0 && (
            <button onClick={markAllRead} className="text-xs font-semibold text-[#C9A227] hover:text-[#b8911e] cursor-pointer whitespace-nowrap">
              Tout lire
            </button>
          )}
        </div>
      </div>

      {/* Bannière activation push */}
      {!pushEnabled && pushStatus !== "denied" && (
        <div className="bg-[#0A2342] rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
            <i className="ri-notification-4-line text-[#C9A227] text-2xl" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-white font-bold">Activez les notifications push</p>
            <p className="text-white/60 text-xs mt-0.5">Recevez des alertes instantanées dès qu'un bien se libère, que les prix baissent ou que le chantier avance. Même si l'onglet est fermé.</p>
          </div>
          <button
            onClick={requestPush}
            disabled={pushStatus === "requesting"}
            className="shrink-0 flex items-center gap-2 px-5 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-70"
          >
            {pushStatus === "requesting" ? <><i className="ri-loader-4-line animate-spin" /> Activation...</> : <><i className="ri-notification-4-line" /> Activer les push</>}
          </button>
        </div>
      )}

      {pushStatus === "denied" && (
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
          <i className="ri-error-warning-line text-amber-600 text-base shrink-0" />
          <p className="text-xs text-amber-700">Les notifications sont bloquées dans votre navigateur. Autorisez-les dans les paramètres du navigateur pour activer les push.</p>
        </div>
      )}

      {pushEnabled && (
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-emerald-500 shrink-0">
            <i className="ri-check-line text-white text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-emerald-700">Notifications push actives</p>
            <p className="text-xs text-emerald-600">Les alertes en temps réel sont activées sur ce navigateur</p>
          </div>
          <button onClick={() => { setPushEnabled(false); setPushStatus("idle"); }} className="text-xs text-emerald-600 hover:text-emerald-800 cursor-pointer font-semibold whitespace-nowrap">Désactiver</button>
        </div>
      )}

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {[
          { key: "centre", label: "Centre de notifs", icon: "ri-notification-4-line", badge: nonLus > 0 ? nonLus : 0 },
          { key: "alertes", label: "Mes alertes projets", icon: "ri-alarm-line", badge: alertes.filter((a) => a.actif).length },
          { key: "preferences", label: "Préférences", icon: "ri-settings-4-line", badge: 0 },
          { key: "historique", label: "Historique", icon: "ri-history-line", badge: 0 },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setOnglet(tab.key as typeof onglet)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap relative ${
              onglet === tab.key ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <i className={tab.icon} />
            <span className="hidden sm:inline">{tab.label}</span>
            {tab.badge > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center bg-rose-500 text-white text-[8px] font-bold rounded-full">{tab.badge}</span>
            )}
          </button>
        ))}
      </div>

      {/* ─── CENTRE DE NOTIFS ─── */}
      {onglet === "centre" && (
        <div className="space-y-4">
          {/* Filtres */}
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1">
              {(["toutes", "non-lues", "lues"] as const).map((f) => (
                <button key={f} onClick={() => setFilterLu(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filterLu === f ? "bg-[#0A2342] text-white" : "text-gray-400 hover:bg-gray-50"
                  }`}>
                  {f === "toutes" ? "Toutes" : f === "non-lues" ? "Non lues" : "Lues"}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {(["toutes", ...Object.keys(TYPE_CFG)] as const).map((t) => {
                const cfg = t !== "toutes" ? TYPE_CFG[t as keyof typeof TYPE_CFG] : null;
                return (
                  <button key={t} onClick={() => setFilterType(t as typeof filterType)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      filterType === t ? "bg-[#0A2342] text-white" : "bg-white border border-gray-100 text-gray-400 hover:border-gray-200"
                    }`}>
                    {cfg && <i className={`${cfg.icon} text-xs`} />}
                    {t === "toutes" ? "Tout" : cfg?.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Liste */}
          <div className="space-y-3">
            {notifsFiltered.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
                <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-50 mx-auto mb-3">
                  <i className="ri-notification-off-line text-gray-300 text-2xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400">Aucune notification</p>
              </div>
            ) : (
              notifsFiltered.map((notif) => {
                const cfg = TYPE_CFG[notif.type];
                return (
                  <div
                    key={notif.id}
                    className={`relative flex items-start gap-4 p-4 rounded-2xl border transition-all ${
                      notif.badge === "LIVE" ? "border-[#C9A227] bg-[#C9A227]/3 animate-pulse-once" :
                      !notif.lu ? "bg-white border-gray-200" : "bg-gray-50/50 border-gray-100 opacity-80"
                    } ${notif.urgent && !notif.lu ? "border-l-4 border-l-rose-400" : ""}`}
                  >
                    <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
                      <i className={`${cfg.icon} ${cfg.color} text-base`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <p className={`text-sm font-bold ${notif.lu ? "text-gray-500" : "text-[#0A2342]"}`}>{notif.titre}</p>
                            {notif.badge && (
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                                notif.badge === "LIVE" ? "bg-[#C9A227] text-[#0A2342] animate-pulse" :
                                "bg-rose-500 text-white"
                              }`}>{notif.badge}</span>
                            )}
                            {notif.urgent && !notif.badge && (
                              <span className="text-[9px] font-bold bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full">URGENT</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed">{notif.corps}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                            {notif.projetNom && (
                              <span className="text-[10px] font-semibold text-[#0A2342] bg-[#0A2342]/5 px-2 py-0.5 rounded-md">{notif.projetNom}</span>
                            )}
                            <span className="text-[10px] text-gray-400">{notif.date}</span>
                          </div>
                          {notif.projetId && !notif.lu && (
                            <Link to={`/projet/${notif.projetId}`} onClick={() => markRead(notif.id)}
                              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#C9A227] hover:text-[#b8911e] cursor-pointer">
                              <i className="ri-external-link-line" /> Voir le projet
                            </Link>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {!notif.lu && (
                            <button onClick={() => markRead(notif.id)}
                              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-gray-300 hover:text-emerald-500 cursor-pointer transition-colors">
                              <i className="ri-check-line text-sm" />
                            </button>
                          )}
                          <button onClick={() => deleteNotif(notif.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-400 cursor-pointer transition-colors">
                            <i className="ri-close-line text-sm" />
                          </button>
                        </div>
                      </div>
                    </div>
                    {!notif.lu && <div className="absolute top-4 right-3 w-2 h-2 rounded-full bg-rose-500" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ─── ALERTES PROJETS ─── */}
      {onglet === "alertes" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{alertes.filter((a) => a.actif).length} alerte{alertes.filter((a) => a.actif).length > 1 ? "s" : ""} active{alertes.filter((a) => a.actif).length > 1 ? "s" : ""}</p>
            <button onClick={() => setShowAddAlerte(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors">
              <i className="ri-add-line" /> Ajouter un projet
            </button>
          </div>

          {showAddAlerte && (
            <div className="bg-[#C9A227]/5 border border-[#C9A227]/30 rounded-2xl p-4 space-y-3">
              <p className="text-sm font-bold text-[#0A2342]">Choisir un projet à suivre</p>
              <select
                value={newAlerteId} onChange={(e) => setNewAlerteId(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white"
              >
                <option value="">Sélectionner un projet...</option>
                {projets
                  .filter((p) => !alertes.find((a) => a.projetId === p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>{p.nom} — {p.wilaya}</option>
                  ))}
              </select>
              <div className="flex gap-2">
                <button onClick={addAlerte} disabled={!newAlerteId}
                  className="flex-1 py-2 bg-[#0A2342] text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50 transition-colors whitespace-nowrap">
                  Ajouter l'alerte
                </button>
                <button onClick={() => setShowAddAlerte(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap">
                  Annuler
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {alertes.map((alerte) => {
              const projet = projets.find((p) => p.id === alerte.projetId);
              return (
                <div key={alerte.projetId} className={`bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all ${!alerte.actif ? "opacity-60" : ""}`}>
                  <div className="flex items-center gap-4 p-4">
                    {projet && (
                      <img src={projet.image} alt={projet.nom} className="w-14 h-14 object-cover object-top rounded-xl shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-[#0A2342] truncate">{alerte.projetNom}</p>
                        {alerte.actif ? (
                          <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">ACTIVE</span>
                        ) : (
                          <span className="text-[9px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">PAUSÉE</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {(["disponibilite", "prix", "chantier"] as const).map((t) => {
                          const cfg = TYPE_CFG[t];
                          const isOn = alerte.types.includes(t);
                          return (
                            <button
                              key={t}
                              onClick={() => setAlertes((prev) => prev.map((a) => a.projetId === alerte.projetId
                                ? { ...a, types: isOn ? a.types.filter((x) => x !== t) : [...a.types, t] }
                                : a
                              ))}
                              className={`flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                                isOn ? `${cfg.bg} ${cfg.color}` : "bg-gray-100 text-gray-400"
                              }`}
                            >
                              <i className={cfg.icon} />{cfg.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setAlertes((prev) => prev.map((a) => a.projetId === alerte.projetId ? { ...a, actif: !a.actif } : a))}
                        className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${alerte.actif ? "bg-[#C9A227]" : "bg-gray-200"}`}
                        role="switch" aria-checked={alerte.actif}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${alerte.actif ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                      <button
                        onClick={() => setAlertes((prev) => prev.filter((a) => a.projetId !== alerte.projetId))}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-400 cursor-pointer transition-colors"
                      >
                        <i className="ri-delete-bin-line text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── PRÉFÉRENCES ─── */}
      {onglet === "preferences" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h4 className="text-sm font-bold text-[#0A2342] mb-1">Canaux de notification</h4>
            <p className="text-xs text-gray-400 mb-4">Choisissez quels types d'événements vous alertent</p>
            <div className="space-y-2">
              {prefs.map((pref) => (
                <div key={pref.key} className="flex items-center gap-4 px-4 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 shrink-0">
                    <i className={`${pref.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#0A2342]">{pref.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{pref.description}</p>
                  </div>
                  <button
                    onClick={() => togglePref(pref.key)}
                    className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${pref.actif ? "bg-[#C9A227]" : "bg-gray-300"}`}
                    role="switch" aria-checked={pref.actif}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${pref.actif ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Fréquence */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h4 className="text-sm font-bold text-[#0A2342] mb-4">Fréquence des rappels</h4>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Immédiat", icon: "ri-notification-4-line", desc: "Dès que ça arrive" },
                { label: "Résumé quotidien", icon: "ri-calendar-2-line", desc: "Une fois par jour" },
                { label: "Hebdo", icon: "ri-calendar-check-line", desc: "Chaque semaine" },
              ].map((freq, idx) => (
                <div key={freq.label} className={`text-center p-4 rounded-xl border-2 cursor-pointer transition-all ${idx === 0 ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-gray-200"}`}>
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 mx-auto mb-2">
                    <i className={`${freq.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <p className="text-xs font-bold text-[#0A2342]">{freq.label}</p>
                  <p className="text-[9px] text-gray-400 mt-0.5">{freq.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── HISTORIQUE ─── */}
      {onglet === "historique" && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total reçues", val: notifs.length, icon: "ri-notification-4-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
              { label: "Non lues", val: nonLus, icon: "ri-mail-unread-line", color: "text-rose-600", bg: "bg-rose-50" },
              { label: "Alertes actives", val: alertes.filter((a) => a.actif).length, icon: "ri-alarm-line", color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Types suivis", val: prefs.filter((p) => p.actif).length, icon: "ri-settings-4-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
                <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
                  <i className={`${kpi.icon} ${kpi.color} text-base`} />
                </div>
                <div>
                  <p className="text-xl font-bold text-[#0A2342]">{kpi.val}</p>
                  <p className="text-[10px] text-gray-400">{kpi.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Timeline par type */}
          {Object.keys(TYPE_CFG).map((t) => {
            const cfg = TYPE_CFG[t as keyof typeof TYPE_CFG];
            const count = notifs.filter((n) => n.type === t).length;
            if (count === 0) return null;
            return (
              <div key={t} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 px-4 py-3">
                <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${cfg.bg} shrink-0`}>
                  <i className={`${cfg.icon} ${cfg.color} text-sm`} />
                </div>
                <span className="text-sm font-semibold text-[#0A2342] flex-1">{cfg.label}</span>
                <span className="text-xs font-bold text-gray-400">{count} notification{count > 1 ? "s" : ""}</span>
                <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-2 bg-[#C9A227] rounded-full" style={{ width: `${(count / notifs.length) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
