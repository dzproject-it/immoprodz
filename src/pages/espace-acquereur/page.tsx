import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useGlobalScrollReveal } from "@/hooks/useScrollReveal";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import MessagerieAcquereur from "./components/MessagerieAcquereur";
import DashboardOverview from "./components/DashboardOverview";
import MesFavoris from "./components/MesFavoris";
import MesAlertes from "./components/MesAlertes";
import MesBrochures from "./components/MesBrochures";
import MesVisites from "./components/MesVisites";
import OnboardingGuide from "./components/OnboardingGuide";
import NotificationsPanel from "./components/NotificationsPanel";
import SuiviReservations from "./components/SuiviReservations";
import AlertesPrix from "./components/AlertesPrix";
import MesDocuments from "./components/MesDocuments";
import ProjetsRecents from "./components/ProjetsRecents";
import BadgesRecompenses from "./components/BadgesRecompenses";
import ProfilAcheteur from "./components/ProfilAcheteur";
import AlertesMarche from "./components/AlertesMarche";
import SimulateurFinancement from "./components/SimulateurFinancement";
import NotificationsPush from "./components/NotificationsPush";
import ComparateurFavoris from "./components/ComparateurFavoris";
import RappelVisite from "./components/RappelVisite";
import ScoreMatch from "./components/ScoreMatch";
import HistoriqueNavigation from "./components/HistoriqueNavigation";
import PartageDossier from "./components/PartageDossier";
import MessagerieInterne from "./components/MessagerieInterne";
import SuiviChantier from "./components/SuiviChantier";
import AlertesBaissePrix from "./components/AlertesBaissePrix";
import SignatureElectronique from "./components/SignatureElectronique";
import HistoriqueTransactions from "./components/HistoriqueTransactions";
import RappelPaiement from "./components/RappelPaiement";
import FavorisPartages from "./components/FavorisPartages";
import HistoriqueSupabase from "./components/HistoriqueSupabase";
import ParrainageDashboard from "@/pages/parrainage/components/ParrainageDashboard";
import { reservations } from "@/mocks/dashboard";

type EcheanceStatut = "Payée" | "En attente" | "En retard" | "À venir";

interface Echeance {
  id: string;
  label: string;
  montant: number;
  dateEcheance: string;
  datePaiement?: string;
  statut: EcheanceStatut;
  pourcentage: number;
}

const STATUT_ECH: Record<EcheanceStatut, { bg: string; text: string; icon: string }> = {
  "Payée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "En retard": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-alarm-warning-line" },
  "À venir": { bg: "bg-gray-50", text: "text-gray-500", icon: "ri-calendar-2-line" },
};

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(2)} M DA`;
}

function addMonths(dateStr: string, months: number): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  d.setMonth(d.getMonth() + months);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function buildEcheances(montant: number, date: string, statut: string): Echeance[] {
  return [
    { id: "e1", label: "Apport initial (10%)", montant: montant * 0.1, dateEcheance: addMonths(date, 0), datePaiement: addMonths(date, 0), statut: "Payée", pourcentage: 10 },
    { id: "e2", label: "1ère tranche (25%)", montant: montant * 0.25, dateEcheance: addMonths(date, 2), datePaiement: statut === "Confirmée" ? addMonths(date, 2) : undefined, statut: statut === "Confirmée" ? "Payée" : "En attente", pourcentage: 25 },
    { id: "e3", label: "2ème tranche (25%)", montant: montant * 0.25, dateEcheance: addMonths(date, 6), statut: statut === "Confirmée" ? "En attente" : "À venir", pourcentage: 25 },
    { id: "e4", label: "3ème tranche (25%)", montant: montant * 0.25, dateEcheance: addMonths(date, 12), statut: "À venir", pourcentage: 25 },
    { id: "e5", label: "Solde final (15%)", montant: montant * 0.15, dateEcheance: addMonths(date, 24), statut: "À venir", pourcentage: 15 },
  ];
}

/* ─── Demo login ─────────────────────────────────────────────────────── */
const DEMO_ACCOUNTS = reservations
  .filter((r) => r.statut !== "Annulée")
  .map((r) => ({ email: `${r.client.split(" ")[0].toLowerCase()}@exemple.dz`, nom: r.client, reservationId: r.id }));

export default function EspaceAcquereurPage() {
  const { t } = useTranslation();
  const { user, signOut, isAuthenticated } = useAuth();
  useGlobalScrollReveal();
  // Si Supabase Auth actif, on bypass le login démo
  const [loggedIn, setLoggedIn] = useState(isAuthenticated || sessionStorage.getItem("isLoggedIn") === "true");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeUser, setActiveUser] = useState(DEMO_ACCOUNTS[0]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "reservations" | "suivi" | "echeancier" | "documents" | "mes-documents" | "messages" | "messagerie" | "favoris" | "alertes" | "alertes-prix" | "alertes-marche" | "alertes-baisse" | "brochures" | "visites" | "notifications" | "notifications-push" | "financement" | "recents" | "badges" | "profil" | "comparateur" | "rappels-visite" | "score-match" | "historique" | "partage" | "chantier" | "signature" | "transactions" | "rappels-paiement" | "favoris-partages" | "historique-live" | "parrainage">("dashboard");
  const [loading, setLoading] = useState(false);

  const reservation = reservations.find((r) => r.id === activeUser.reservationId);
  const echeances = reservation ? buildEcheances(reservation.montant, reservation.date, reservation.statut) : [];
  const versePct = reservation ? echeances.filter((e) => e.statut === "Payée").reduce((s, e) => s + e.pourcentage, 0) : 0;
  const verseAmount = reservation ? echeances.filter((e) => e.statut === "Payée").reduce((s, e) => s + e.montant, 0) : 0;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const found = DEMO_ACCOUNTS.find((a) => a.email === loginEmail.trim().toLowerCase());
      if (found && loginPass === "demo1234") {
        setActiveUser(found);
        setLoggedIn(true);
        setLoginError("");
      } else {
        setLoginError("Email ou mot de passe incorrect. Utilisez un email de la liste de démonstration et le mot de passe : demo1234");
      }
      setLoading(false);
    }, 800);
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
        <Navbar forceScrolled />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <div className="w-full max-w-md mx-4" style={{ animation: "fadeSlideUp 0.5s ease both" }}>
            {/* Header */}
            <div className="text-center mb-8" style={{ animation: "fadeSlideUp 0.5s ease 0.1s both" }}>
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#0A2342] mx-auto mb-4">
                <i className="ri-user-heart-line text-[#C9A227] text-2xl" />
              </div>
              <h1 className="text-2xl font-bold text-[#0A2342]">{t("acq.title")}</h1>
              <p className="text-gray-500 text-sm mt-2">{t("acq.subtitle")}</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-7" style={{ boxShadow: "0 4px 24px rgba(10,35,66,0.06)", animation: "fadeSlideUp 0.5s ease 0.2s both" }}>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("acq.login.email")}</label>
                  <div className="relative">
                    <i className="ri-mail-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                    <input
                      type="email"
                      name="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="votre@email.dz"
                  aria-label={t("acq.login.email")}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("acq.login.password")}</label>
                  <div className="relative">
                    <i className="ri-lock-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                    <input
                      type="password"
                      name="password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                    />
                  </div>
                </div>
                {loginError && (
                  <div className="flex items-start gap-2 px-3 py-2.5 bg-rose-50 rounded-lg border border-rose-100">
                    <i className="ri-error-warning-line text-rose-500 text-sm mt-0.5 shrink-0" />
                    <p className="text-xs text-rose-600 leading-relaxed">{loginError}</p>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading || !loginEmail || !loginPass}
                  className="w-full py-3.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <><i className="ri-loader-4-line animate-spin" /> {t("acq.login.loading")}</> : <><i className="ri-login-circle-line" /> {t("acq.login.submit")}</>}
                </button>
              </form>

              {/* Demo accounts */}
              <div className="mt-5 pt-5 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{t("acq.login.demoAccounts")}</p>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {DEMO_ACCOUNTS.slice(0, 4).map((a) => (
                    <button
                      key={a.reservationId}
                      onClick={() => { setLoginEmail(a.email); setLoginPass("demo1234"); }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50 hover:bg-[#C9A227]/5 transition-colors cursor-pointer text-left"
                    >
                      <div className="w-7 h-7 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                        <span className="text-[#0A2342] text-xs font-bold">{a.nom.charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#0A2342] truncate">{a.nom}</p>
                        <p className="text-[10px] text-gray-400 truncate">{a.email}</p>
                      </div>
                      <i className="ri-arrow-right-s-line text-gray-400 text-sm" />
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 mt-2 text-center">{t("acq.login.demoPassword")} : <strong>demo1234</strong></p>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-6 px-4 md:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap" style={{ animation: "fadeSlideDown 0.5s ease both" }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#C9A227] flex items-center justify-center shrink-0">
              <span className="text-[#0A2342] font-bold text-lg">
                {(user?.prenom ?? activeUser.nom).charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-white/60 text-xs">{t("acq.welcome")}</p>
              <p className="text-white font-bold text-lg">
                {user?.prenom ? `${user.prenom} ${user.nom}` : activeUser.nom}
              </p>
              <p className="text-white/40 text-xs">{user?.email ?? activeUser.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/mon-compte"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-settings-3-line" />
              Mon compte
            </Link>
            <button
              onClick={async () => { await signOut(); setLoggedIn(false); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-logout-box-r-line" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 space-y-6">

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal" style={{ animation: "fadeSlideUp 0.5s ease 0.15s both" }}>
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {[
              { key: "dashboard", label: t("acq.tab.dashboard"), icon: "ri-dashboard-line" },
              { key: "historique-live", label: "Historique live", icon: "ri-live-line" },
              { key: "reservations", label: t("acq.tab.reservations"), icon: "ri-calendar-check-line" },
              { key: "favoris", label: t("acq.tab.favoris"), icon: "ri-heart-line" },
              { key: "alertes", label: t("acq.tab.alertes"), icon: "ri-notification-3-line" },
              { key: "alertes-prix", label: t("acq.tab.alertesPrix"), icon: "ri-price-tag-3-line" },
              { key: "alertes-marche", label: t("acq.tab.alertesMarche"), icon: "ri-pulse-line" },
              { key: "notifications", label: t("acq.tab.notifications"), icon: "ri-notification-4-line" },
              { key: "notifications-push", label: t("acq.tab.notificationsPush"), icon: "ri-alarm-warning-line" },
              { key: "comparateur", label: t("acq.tab.comparateur"), icon: "ri-layout-column-line" },
              { key: "rappels-visite", label: t("acq.tab.rappelsVisite"), icon: "ri-calendar-event-line" },
              { key: "score-match", label: t("acq.tab.scoreMatch"), icon: "ri-heart-2-line" },
              { key: "historique", label: t("acq.tab.historique"), icon: "ri-history-line" },
              { key: "chantier", label: t("acq.tab.chantier"), icon: "ri-building-4-line" },
              { key: "alertes-baisse", label: t("acq.tab.alertesBaisse"), icon: "ri-arrow-down-circle-line" },
              { key: "signature", label: t("acq.tab.signature"), icon: "ri-pen-nib-line" },
              { key: "transactions", label: t("acq.tab.transactions"), icon: "ri-receipt-line" },
              { key: "rappels-paiement", label: t("acq.tab.rappelsPaiement"), icon: "ri-alarm-warning-line" },
              { key: "favoris-partages", label: t("acq.tab.favorisPartages"), icon: "ri-share-forward-line" },
              { key: "partage", label: t("acq.tab.partage"), icon: "ri-share-forward-line" },
              { key: "financement", label: t("acq.tab.financement"), icon: "ri-calculator-line" },
              { key: "brochures", label: t("acq.tab.brochures"), icon: "ri-file-download-line" },
              { key: "visites", label: t("acq.tab.visites"), icon: "ri-calendar-check-line" },
              { key: "suivi", label: t("acq.tab.suivi"), icon: "ri-home-heart-line" },
              { key: "echeancier", label: t("acq.tab.echeancier"), icon: "ri-calendar-schedule-line" },
              { key: "mes-documents", label: t("acq.tab.mesDocuments"), icon: "ri-folder-open-line" },
              { key: "documents", label: t("acq.tab.documents"), icon: "ri-folder-line" },
              { key: "recents", label: t("acq.tab.recents"), icon: "ri-history-line" },
              { key: "badges", label: t("acq.tab.badges"), icon: "ri-medal-line" },
              { key: "profil", label: t("acq.tab.profil"), icon: "ri-user-settings-line" },
              { key: "messagerie", label: t("acq.tab.messagerie"), icon: "ri-message-3-line" },
              { key: "messages", label: t("acq.tab.messages"), icon: "ri-chat-3-line" },
              { key: "parrainage", label: "Parrainage", icon: "ri-user-follow-line" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab.key ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 hover:text-[#0A2342]"}`}
              >
                <i className={tab.icon} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Historique live Supabase */}
            {activeTab === "historique-live" && (
              <HistoriqueSupabase clientNom={activeUser.nom} />
            )}

            {/* Tableau de bord */}
            {activeTab === "dashboard" && (
              <DashboardOverview nomUser={activeUser.nom} onTabChange={(tab) => setActiveTab(tab as typeof activeTab)} />
            )}
            {/* Réservations & Visites */}
            {activeTab === "reservations" && (
              <SuiviReservations nomUser={activeUser.nom} onTabChange={(tab) => setActiveTab(tab as typeof activeTab)} />
            )}
            {/* Alertes prix */}
            {activeTab === "alertes-prix" && <AlertesPrix />}
            {/* Alertes marché */}
            {activeTab === "alertes-marche" && <AlertesMarche />}
            {/* Favoris */}
            {activeTab === "favoris" && <MesFavoris />}
            {/* Alertes */}
            {activeTab === "alertes" && <MesAlertes />}
            {/* Brochures */}
            {activeTab === "brochures" && <MesBrochures />}
            {/* Visites */}
            {activeTab === "visites" && <MesVisites />}
            {/* Notifications */}
            {activeTab === "notifications" && <NotificationsPanel />}
            {/* Notifications push avancées */}
            {activeTab === "notifications-push" && <NotificationsPush />}
            {/* Comparateur de favoris */}
            {activeTab === "comparateur" && <ComparateurFavoris />}
            {/* Rappels de visite */}
            {activeTab === "rappels-visite" && <RappelVisite />}
            {/* Score de match */}
            {activeTab === "score-match" && <ScoreMatch />}
            {/* Historique de navigation */}
            {activeTab === "historique" && <HistoriqueNavigation />}
            {/* Suivi avancement chantier */}
            {activeTab === "chantier" && <SuiviChantier />}
            {/* Alertes baisse de prix */}
            {activeTab === "alertes-baisse" && <AlertesBaissePrix />}
            {/* Signature électronique */}
            {activeTab === "signature" && <SignatureElectronique nomUser={activeUser.nom} />}
            {/* Historique des transactions */}
            {activeTab === "transactions" && <HistoriqueTransactions />}
            {/* Rappels de paiement */}
            {activeTab === "rappels-paiement" && <RappelPaiement />}
            {/* Favoris partagés */}
            {activeTab === "favoris-partages" && <FavorisPartages />}
            {/* Partage de dossier */}
            {activeTab === "partage" && <PartageDossier />}
            {/* Simulateur de financement */}
            {activeTab === "financement" && <SimulateurFinancement />}
            {/* Suivi réservation */}
            {activeTab === "suivi" && reservation && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: t("acq.contract.reference"), val: reservation.id, icon: "ri-file-list-3-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
                    { label: t("acq.contract.status"), val: reservation.statut, icon: "ri-checkbox-circle-line", color: reservation.statut === "Confirmée" ? "text-emerald-600" : "text-amber-600", bg: reservation.statut === "Confirmée" ? "bg-emerald-50" : "bg-amber-50" },
                    { label: t("acq.contract.date"), val: reservation.date, icon: "ri-calendar-line", color: "text-[#0A2342]", bg: "bg-gray-50" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-[#F8F8F8] rounded-xl p-4 flex items-center gap-3">
                      <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
                        <i className={`${kpi.icon} ${kpi.color} text-lg`} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">{kpi.label}</p>
                        <p className={`text-sm font-bold ${kpi.color}`}>{kpi.val}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bien */}
                <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
                  <p className="text-white/50 text-xs mb-1">{t("acq.contract.yourBien")}</p>
                  <p className="text-xl font-bold text-[#C9A227] mb-1">{reservation.bien}</p>
                  <p className="text-white/60 text-sm mb-4">{reservation.projet}</p>
                  <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                    <span className="text-white/60">{t("acq.contract.totalAmount")}</span>
                    <span className="font-bold text-xl text-white">{formatDZD(reservation.montant)}</span>
                  </div>
                </div>

                {/* Avancement paiement */}
                <div className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-[#0A2342]">{t("acq.contract.paymentProgress")}</h4>
                    <span className="text-sm font-bold text-[#C9A227]">{versePct}%</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-3 rounded-full transition-all duration-700"
                      style={{ width: `${versePct}%`, background: "linear-gradient(90deg, #0A2342 0%, #C9A227 100%)" }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{t("acq.contract.paid")} : <strong className="text-emerald-600">{formatDZD(verseAmount)}</strong></span>
                    <span>{t("acq.contract.remaining")} : <strong className="text-[#0A2342]">{formatDZD(reservation.montant - verseAmount)}</strong></span>
                  </div>
                </div>

                {/* Prochaine échéance */}
                {echeances.find((e) => e.statut === "En attente") && (
                  <div className="flex items-center gap-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-100 shrink-0">
                      <i className="ri-time-line text-amber-600 text-lg" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-amber-800">{t("acq.contract.nextDeadline")}</p>
                      <p className="text-xs text-amber-600">
                        {echeances.find((e) => e.statut === "En attente")?.label} —{" "}
                        <strong>{formatDZD(echeances.find((e) => e.statut === "En attente")?.montant ?? 0)}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("echeancier")}
                      className="shrink-0 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-colors"
                    >
                      {t("acq.contract.viewSchedule")}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Échéancier */}
            {activeTab === "echeancier" && reservation && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#0A2342]">{t("acq.schedule.title")}</h4>
                  <span className="text-xs text-gray-400">{reservation.id} · {formatDZD(reservation.montant)}</span>
                </div>

                {/* Progress jalons */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                    {echeances.map((e, idx) => (
                      <div key={e.id} className="flex flex-col items-center gap-1 flex-1">
                        <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${e.statut === "Payée" ? "bg-emerald-500 text-white" : e.statut === "En attente" ? "bg-amber-400 text-white" : e.statut === "En retard" ? "bg-rose-500 text-white" : "bg-gray-200 text-gray-400"}`}>
                          {e.statut === "Payée" ? <i className="ri-check-line" /> : <span>{idx + 1}</span>}
                        </div>
                        <span className="text-[10px] text-gray-400 text-center">{e.pourcentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {echeances.map((ech) => {
                    const cfg = STATUT_ECH[ech.statut];
                    return (
                      <div key={ech.id} className={`bg-white border rounded-xl p-4 flex items-center gap-4 ${ech.statut === "En retard" ? "border-rose-200" : "border-gray-100"}`}>
                        <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
                          <i className={`${cfg.icon} ${cfg.text}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#0A2342]">{ech.label}</p>
                          <p className="text-xs text-gray-400">
                            {ech.statut === "Payée" ? `Payée le ${ech.datePaiement}` : `Échéance : ${ech.dateEcheance}`}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-[#C9A227]">{formatDZD(ech.montant)}</p>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{ech.statut}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Documents */}
            {activeTab === "documents" && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-[#0A2342]">{t("acq.docs.title")}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { nom: "Contrat de réservation", type: "PDF", date: reservation?.date ?? "", icon: "ri-file-text-line", available: true },
                    { nom: "Reçu de paiement — Apport", type: "PDF", date: reservation?.date ?? "", icon: "ri-receipt-line", available: true },
                    { nom: "Plan du bien", type: "PDF", date: "", icon: "ri-layout-2-line", available: false },
                    { nom: "Acte de vente notarié", type: "PDF", date: "", icon: "ri-file-shield-2-line", available: false },
                  ].map((doc) => (
                    <div key={doc.nom} className={`flex items-center gap-3 p-4 rounded-xl border ${doc.available ? "border-gray-100 bg-white" : "border-dashed border-gray-200 bg-gray-50/50"}`}>
                      <div className={`w-9 h-9 flex items-center justify-center rounded-lg shrink-0 ${doc.available ? "bg-[#0A2342]/5" : "bg-gray-100"}`}>
                        <i className={`${doc.icon} ${doc.available ? "text-[#0A2342]" : "text-gray-300"} text-base`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold truncate ${doc.available ? "text-[#0A2342]" : "text-gray-400"}`}>{doc.nom}</p>
                        <p className="text-[10px] text-gray-400">{doc.available ? `Disponible · ${doc.date}` : "Non disponible"}</p>
                      </div>
                      {doc.available && (
                        <button className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/10 hover:bg-[#C9A227]/20 transition-colors cursor-pointer">
                          <i className="ri-download-2-line text-[#C9A227] text-sm" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mes documents */}
            {activeTab === "mes-documents" && <MesDocuments />}
            {/* Projets récemment consultés */}
            {activeTab === "recents" && <ProjetsRecents />}
            {/* Badges & Récompenses */}
            {activeTab === "badges" && <BadgesRecompenses />}
            {/* Mon profil acheteur */}
            {activeTab === "profil" && <ProfilAcheteur />}
            {/* Messagerie interne enrichie */}
            {activeTab === "messagerie" && (
              <MessagerieInterne nomAcquereur={activeUser.nom} />
            )}
            {/* Messages (ancienne version) */}
            {activeTab === "messages" && (
              <MessagerieAcquereur nomAcquereur={activeUser.nom} />
            )}
            {/* Parrainage dashboard */}
            {activeTab === "parrainage" && <ParrainageDashboard />}
          </div>
        </div>

        {/* CTA Financement */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-4 reveal" style={{ animation: "fadeSlideUp 0.5s ease 0.3s both" }}>
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
            <i className="ri-calculator-line text-[#C9A227] text-2xl" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#0A2342]">{t("acq.cta.financing")}</p>
            <p className="text-xs text-gray-400 mt-0.5">{t("acq.cta.financingDesc")}</p>
          </div>
          <Link
            to="/financement"
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-calculator-line" />
            {t("acq.cta.simulate")}
          </Link>
        </div>
      </div>

      <OnboardingGuide onNavigate={(tab) => setActiveTab(tab as typeof activeTab)} />
      <Footer />

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
