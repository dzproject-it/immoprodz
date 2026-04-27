import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGlobalScrollReveal } from "@/hooks/useScrollReveal";
import { useAuth } from "@/contexts/AuthContext";
import DashboardSidebar, { type DashSection } from "./components/DashboardSidebar";
import DashboardKPIs from "./components/DashboardKPIs";
import GestionProjets from "./components/GestionProjets";
import GestionBiens from "./components/GestionBiens";
import GestionReservations from "./components/GestionReservations";
import GestionMessages from "./components/GestionMessages";
import StatistiquesMessages from "./components/StatistiquesMessages";
import ProfilSettings from "./components/ProfilSettings";
import StatistiquesAvancees from "./components/StatistiquesAvancees";
import GestionDocuments from "./components/GestionDocuments";
import DetailClient from "./components/DetailClient";
import PlanningCalendrier from "./components/PlanningCalendrier";
import RapportsMensuels from "./components/RapportsMensuels";
import SuiviPaiements from "./components/SuiviPaiements";
import NotifPushPanel from "./components/NotifPushPanel";
import GestionAvis from "./components/GestionAvis";
import TimelineEvenements from "./components/TimelineEvenements";
import GestionPromotions from "./components/GestionPromotions";
import AnalyseConcurrence from "./components/AnalyseConcurrence";
import PerformanceCommerciale from "./components/PerformanceCommerciale";
import ObjectifsCommerciauxDashboard from "./components/ObjectifsCommerciauxDashboard";
import FunnelAnalytique from "./components/FunnelAnalytique";
import { useReservations } from "@/hooks/useReservations";
import { useMessages } from "@/hooks/useMessages";
import { useRealtimeNotifications, type RealtimeNotif } from "@/hooks/useRealtimeNotifications";

// sectionTitles will be built dynamically using t() inside the component

type Client = {
  nom: string;
  email: string;
  telephone: string;
  reservations: number;
  statut: string;
  wilaya: string;
};

type SortKey = "nom" | "reservations" | "statut";
type SortDir = "asc" | "desc";

const ALL_CLIENTS: Client[] = [
  { nom: "Ahmed Bensalem", email: "a.bensalem@gmail.com", telephone: "0550 123 456", reservations: 2, statut: "Actif", wilaya: "Alger" },
  { nom: "Fatima Zohra Kaci", email: "fz.kaci@gmail.com", telephone: "0661 789 012", reservations: 1, statut: "Actif", wilaya: "Oran" },
  { nom: "Mohamed Larbi", email: "m.larbi@hotmail.com", telephone: "0770 345 678", reservations: 1, statut: "Actif", wilaya: "Alger" },
  { nom: "Samira Ouali", email: "s.ouali@gmail.com", telephone: "0559 234 567", reservations: 1, statut: "Inactif", wilaya: "Constantine" },
  { nom: "Khaled Djamel", email: "k.djamel@gmail.com", telephone: "0662 890 123", reservations: 1, statut: "Actif", wilaya: "Annaba" },
  { nom: "Nassima Hadjadj", email: "n.hadjadj@yahoo.fr", telephone: "0771 456 789", reservations: 1, statut: "Actif", wilaya: "Sétif" },
  { nom: "Youcef Brahimi", email: "y.brahimi@gmail.com", telephone: "0558 567 890", reservations: 1, statut: "Actif", wilaya: "Blida" },
  { nom: "Leila Benali", email: "l.benali@gmail.com", telephone: "0660 678 901", reservations: 1, statut: "Actif", wilaya: "Tipaza" },
  { nom: "Amine Chérif", email: "amine.cherif@gmail.com", telephone: "0770 111 222", reservations: 0, statut: "Inactif", wilaya: "Alger" },
  { nom: "Rania Boukhalfa", email: "r.boukhalfa@yahoo.fr", telephone: "0661 333 444", reservations: 0, statut: "Inactif", wilaya: "Oran" },
  { nom: "Hicham Belhocine", email: "h.belhocine@gmail.com", telephone: "0550 555 666", reservations: 0, statut: "Actif", wilaya: "Alger" },
  { nom: "Souad Keddari", email: "souad.k@gmail.com", telephone: "0660 777 888", reservations: 0, statut: "Actif", wilaya: "Boumerdès" },
];

function ClientsSection() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<"all" | "active" | "inactive">("all");
  const [sortKey, setSortKey] = useState<SortKey>("nom");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  if (selectedClient) {
    return <DetailClient client={selectedClient} onBack={() => setSelectedClient(null)} />;
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = ALL_CLIENTS
    .filter((c) => {
      const q = search.toLowerCase();
      const matchSearch = !q || c.nom.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.telephone.includes(q) || c.wilaya.toLowerCase().includes(q);
      const matchStatut = filterStatut === "all" || (filterStatut === "active" && c.statut === "Actif") || (filterStatut === "inactive" && c.statut === "Inactif");
      return matchSearch && matchStatut;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === "nom") cmp = a.nom.localeCompare(b.nom, "fr");
      else if (sortKey === "reservations") cmp = a.reservations - b.reservations;
      else if (sortKey === "statut") cmp = a.statut.localeCompare(b.statut);
      return sortDir === "asc" ? cmp : -cmp;
    });

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <i className="ri-expand-up-down-line text-gray-300 ml-1" />;
    return <i className={`${sortDir === "asc" ? "ri-arrow-up-line" : "ri-arrow-down-line"} text-[#C9A227] ml-1`} />;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.clients.title")}</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            <span className="font-semibold text-[#0A2342]">{filtered.length}</span> {t("promo.clients.count")} {ALL_CLIENTS.length}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(["all", "active", "inactive"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatut(s)}
              className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filterStatut === s ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
              }`}
            >
              {s === "all" ? t("promo.clients.all") : s === "active" ? t("promo.clients.active") : t("promo.clients.inactive")}
              {s !== "all" && (
                <span className="ml-1.5 opacity-60">{ALL_CLIENTS.filter((c) => c.statut === (s === "active" ? "Actif" : "Inactif")).length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
          <i className="ri-search-line text-gray-400 text-sm" />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("promo.clients.search")}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-[#0A2342] cursor-pointer transition-colors"
          >
            <i className="ri-close-line text-sm" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5F5F5] border-b border-gray-100">
              <tr>
                <th
                  className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-[#0A2342] transition-colors whitespace-nowrap"
                  onClick={() => handleSort("nom")}
                >
                  {t("promo.clients.col.client")} <SortIcon k="nom" />
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.clients.col.phone")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.clients.col.wilaya")}</th>
                <th
                  className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-[#0A2342] transition-colors whitespace-nowrap"
                  onClick={() => handleSort("reservations")}
                >
                  {t("promo.clients.col.reservations")} <SortIcon k="reservations" />
                </th>
                <th
                  className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-[#0A2342] transition-colors whitespace-nowrap"
                  onClick={() => handleSort("statut")}
                >
                  {t("promo.clients.col.status")} <SortIcon k="statut" />
                </th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100">
                        <i className="ri-search-line text-gray-300 text-xl" />
                      </div>
                      <p className="text-sm text-gray-400">{t("promo.clients.noResults")}</p>
                      <button onClick={() => { setSearch(""); setFilterStatut("all"); }} className="text-xs text-[#C9A227] font-semibold cursor-pointer hover:underline">{t("promo.clients.resetFilters")}</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.email} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                          <span className="text-[#0A2342] text-xs font-bold">{c.nom.charAt(0)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0A2342]">{c.nom}</p>
                          <p className="text-xs text-gray-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 whitespace-nowrap">{c.telephone}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs bg-[#0A2342]/5 text-[#0A2342] px-2 py-0.5 rounded-md font-medium whitespace-nowrap">{c.wilaya}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#0A2342]">{c.reservations}</span>
                        {c.reservations > 1 && (
                          <span className="text-xs text-[#C9A227] font-semibold">{t("promo.clients.loyalClient")}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${
                        c.statut === "Actif" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        {c.statut}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setSelectedClient(c)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#C9A227]/10 text-gray-400 hover:text-[#C9A227] transition-colors cursor-pointer"
                        title="Voir le profil client"
                      >
                        <i className="ri-eye-line text-sm" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 bg-[#F5F5F5]/50">
            <p className="text-xs text-gray-400">
              Affichage de <span className="font-semibold text-[#0A2342]">{filtered.length}</span> client(s)
              {filterStatut !== "all" && <span> · {t("promo.clients.filter")} : <span className="font-semibold text-[#0A2342]">{filterStatut === "active" ? t("promo.clients.active") : t("promo.clients.inactive")}</span></span>}
              {search && <span> · Recherche : &ldquo;<span className="font-semibold text-[#0A2342]">{search}</span>&rdquo;</span>}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EspacePromoteur() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signOut, user } = useAuth();
  useGlobalScrollReveal();

  const sectionTitles: Record<DashSection, string> = {
    dashboard: t("promo.section.dashboard"),
    projets: t("promo.section.projets"),
    biens: t("promo.section.biens"),
    reservations: t("promo.section.reservations"),
    messages: t("promo.section.messages"),
    "stats-messages": "Statistiques messages",
    clients: t("promo.section.clients"),
    statistiques: t("promo.section.statistiques"),
    documents: t("promo.section.documents"),
    planning: t("promo.section.planning"),
    rapports: t("promo.section.rapports"),
    paiements: t("promo.section.paiements"),
    avis: t("promo.section.avis"),
    promotions: t("promo.section.promotions"),
    concurrence: t("promo.section.concurrence"),
    performance: t("promo.section.performance"),
    objectifs: t("promo.section.objectifs"),
    analytique: t("promo.section.analytique"),
    parametres: t("promo.section.parametres"),
    timeline: "Timeline des événements",
  };
  const [section, setSection] = useState<DashSection>("dashboard");
  const [profilOpen, setProfilOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const profilRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const { messages: messagesData, nbNonLus: messagesNonLus, marquerTousLus } = useMessages();
  const { reservations, updateStatut: updateReservationStatut } = useReservations();
  const reservationsAttente = reservations.filter((r) => r.statut === "En attente").length;
  const { notifs: realtimeNotifs, nbNonLus: realtimeNbNonLus, marquerLu: marquerNotifLue, marquerTousLus: marquerToutesLues, clearAll: clearNotifs } = useRealtimeNotifications();

  // La protection est gérée par ProtectedRoute — plus besoin de redirect manuel

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profilRef.current && !profilRef.current.contains(e.target as Node)) {
        setProfilOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotifNavigate = (target: DashSection) => {
    setSection(target);
    setNotifOpen(false);
  };

  const renderContent = () => {
    switch (section) {
      case "dashboard": return <DashboardKPIs />;
      case "projets": return <GestionProjets />;
      case "biens": return <GestionBiens />;
      case "reservations": return <GestionReservations />;
      case "messages": return <GestionMessages />;
      case "stats-messages": return <StatistiquesMessages />;
      case "clients": return <ClientsSection />;
      case "statistiques": return <StatistiquesAvancees />;
      case "documents": return <GestionDocuments />;
      case "planning": return <PlanningCalendrier />;
      case "rapports": return <RapportsMensuels />;
      case "paiements": return <SuiviPaiements />;
      case "avis": return <GestionAvis />;
      case "promotions": return <GestionPromotions />;
      case "concurrence": return <AnalyseConcurrence />;
      case "performance": return <PerformanceCommerciale />;
      case "objectifs": return <ObjectifsCommerciauxDashboard />;
      case "analytique": return <FunnelAnalytique />;
      case "parametres": return <ProfilSettings />;
      case "timeline": return <TimelineEvenements />;
      default: return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F5F5F5]">
      <DashboardSidebar
        active={section}
        onChange={setSection}
        messagesNonLus={messagesNonLus}
        reservationsAttente={reservationsAttente}
      />

      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10" style={{ animation: "fadeSlideDown 0.4s ease both" }}>
          <div>
            <h1 className="text-lg font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{sectionTitles[section]}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{t("promo.header.welcome")} {user?.nom ? `${user.prenom} ${user.nom}` : "Groupe IMMOTEC"} · {new Date().toLocaleDateString("fr-DZ", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div className="flex items-center gap-3">
            <NotifPushPanel onNavigate={(s) => handleNotifNavigate(s as DashSection)} />
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen((v) => !v); setProfilOpen(false); }}
                className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                title="Alertes internes"
              >
                <i className="ri-inbox-line text-gray-500" />
                {(messagesNonLus + reservationsAttente) > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 text-white text-[8px] font-bold items-center justify-center">
                      {Math.min(messagesNonLus + reservationsAttente, 9)}
                    </span>
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl border border-gray-100 overflow-hidden z-50"
                  style={{ boxShadow: "0 4px 24px rgba(10,35,66,0.10)" }}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.header.notifications")}</p>
                      {(messagesNonLus + reservationsAttente) > 0 && (
                        <span className="text-xs font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full">
                          {messagesNonLus + reservationsAttente}
                        </span>
                      )}
                    </div>
                    {messagesNonLus > 0 && (
                      <button
                        onClick={() => marquerTousLus()}
                        className="text-xs text-[#C9A227] hover:text-[#0A2342] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-check-double-line mr-1" />
                        {t("promo.header.markAllRead")}
                      </button>
                    )}
                  </div>

                  {/* Messages non lus */}
                  {messagesNonLus > 0 && (
                    <div>
                      <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("promo.header.unreadMessages")}</p>
                      {messagesData.filter((m) => !m.lu).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => handleNotifNavigate("messages")}
                          className="w-full flex items-start gap-3 px-4 py-2.5 hover:bg-[#0A2342]/5 transition-colors cursor-pointer text-left"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0 text-white text-xs font-bold mt-0.5">
                            {m.client.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#0A2342] truncate">{m.client}</p>
                            <p className="text-xs text-gray-500 truncate">{m.sujet}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{m.date}</p>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-[#C9A227] shrink-0 mt-2" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Réservations en attente */}
                  {reservationsAttente > 0 && (
                    <div className={messagesNonLus > 0 ? "border-t border-gray-100" : ""}>
                      <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("promo.header.pendingReservations")}</p>
                      {reservations.filter((r) => r.statut === "En attente").map((r) => (
                        <button
                          key={r.id}
                          onClick={() => handleNotifNavigate("reservations")}
                          className="w-full flex items-start gap-3 px-4 py-2.5 hover:bg-[#0A2342]/5 transition-colors cursor-pointer text-left"
                        >
                          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                            <i className="ri-time-line text-amber-600 text-sm" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#0A2342] truncate">{r.client}</p>
                            <p className="text-xs text-gray-500 truncate">{r.projet}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{r.date}</p>
                          </div>
                          <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full whitespace-nowrap mt-0.5">En attente</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Empty state */}
                  {messagesNonLus === 0 && reservationsAttente === 0 && (
                    <div className="py-10 flex flex-col items-center justify-center text-center">
                      <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                        <i className="ri-notification-off-line text-2xl text-gray-300" />
                      </div>
                      <p className="text-sm text-gray-400">{t("promo.header.noNotifications")}</p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="border-t border-gray-100 px-4 py-3">
                    <button
                      onClick={() => handleNotifNavigate("messages")}
                      className="w-full text-center text-xs text-[#C9A227] font-semibold hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      {t("promo.header.viewAllMessages")} →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profilRef}>
              <div
                onClick={() => setProfilOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0A2342]/5 cursor-pointer hover:bg-[#0A2342]/10 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-[#C9A227] flex items-center justify-center">
                  <i className="ri-user-3-line text-white text-xs" />
                </div>
                <span className="text-sm font-medium text-[#0A2342]">IMMOTEC</span>
                <i className={`ri-arrow-down-s-line text-gray-400 text-xs transition-transform duration-200 ${profilOpen ? "rotate-180" : ""}`} />
              </div>

              {profilOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl border border-gray-100 overflow-hidden z-50" style={{ boxShadow: "0 4px 24px rgba(10,35,66,0.10)" }}>
                  {/* Header */}
                  <div className="px-4 py-3 bg-[#0A2342]/[0.03] border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#C9A227] flex items-center justify-center shrink-0">
                        <i className="ri-user-3-line text-white text-sm" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0A2342]">
                          {user?.nom ? `${user.prenom} ${user.nom}` : "Groupe IMMOTEC"}
                        </p>
                        <p className="text-xs text-gray-400">{user?.email ?? "promoteur@immotec.dz"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation rapide */}
                  <div className="py-1">
                    <button
                      onClick={() => { setSection("dashboard"); setProfilOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0A2342]/5 hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-dashboard-3-line text-[#C9A227]" />
                      </div>
                      <span>Tableau de bord</span>
                    </button>
                    <button
                      onClick={() => { setSection("projets"); setProfilOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0A2342]/5 hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-building-2-line text-[#C9A227]" />
                      </div>
                      <span>Mes projets</span>
                    </button>
                    <button
                      onClick={() => { setSection("messages"); setProfilOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0A2342]/5 hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-message-3-line text-[#C9A227]" />
                      </div>
                      <span>Messages</span>
                      {messagesNonLus > 0 && (
                        <span className="ml-auto text-xs font-bold bg-[#C9A227] text-[#0A2342] px-2 py-0.5 rounded-full">
                          {messagesNonLus}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Compte */}
                  <div className="border-t border-gray-100 py-1">
                    <p className="px-4 pt-2 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Compte</p>
                    <button
                      onClick={() => { setSection("parametres"); setProfilOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0A2342]/5 hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-user-settings-line text-gray-400" />
                      </div>
                      <span>{t("promo.profile.settings")}</span>
                    </button>
                    <button
                      onClick={() => { setSection("parametres"); setProfilOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#0A2342]/5 hover:text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-shield-keyhole-line text-gray-400" />
                      </div>
                      <span>{t("promo.profile.security")}</span>
                    </button>
                  </div>

                  {/* Déconnexion */}
                  <div className="border-t border-gray-100 py-1">
                    <button
                      onClick={() => { setProfilOpen(false); setLogoutConfirm(true); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className="ri-logout-box-r-line" />
                      </div>
                      <span>{t("promo.profile.logout")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="p-8" style={{ animation: "fadeSlideUp 0.45s ease 0.1s both" }}>
          {renderContent()}
        </div>
      </main>

      {/* Modale de confirmation déconnexion */}
      {logoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.35)" }}>
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-sm mx-4 text-center"
            style={{ boxShadow: "0 8px 40px rgba(10,35,66,0.18)" }}
          >
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-red-50 mx-auto mb-4">
              <i className="ri-logout-box-r-line text-2xl text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-[#0A2342] mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.profile.logoutConfirm")}</h3>
            <p className="text-sm text-gray-500 mb-6">{t("promo.profile.logoutDesc")}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setLogoutConfirm(false)}
                className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("promo.profile.cancel")}
              </button>
              <button
                onClick={async () => { await signOut(); setLogoutConfirm(false); navigate("/login"); }}
                className="flex-1 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("promo.profile.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
