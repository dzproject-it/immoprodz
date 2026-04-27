import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorisDB } from "@/hooks/useFavorisDB";
import ProfilEditor from "./components/ProfilEditor";
import SecuritePanel from "./components/SecuritePanel";
import { projets } from "@/mocks/projets";

const WILAYAS = ["Alger", "Oran", "Constantine", "Annaba", "Sétif", "Blida", "Tipaza", "Tizi Ouzou", "Béjaïa", "Tlemcen"];
const TYPES_BIENS = ["Résidence", "Immeuble", "Lotissement", "Local commercial", "Tous types"];
const BUDGETS = [
  { label: "< 15 M DA", val: "15000000" },
  { label: "15 – 30 M DA", val: "30000000" },
  { label: "30 – 60 M DA", val: "60000000" },
  { label: "> 60 M DA", val: "999000000" },
];

interface Prefs { wilaya: string; budget: string; typeBien: string; }
interface NotifPrefs { nouvDispos: boolean; baissesPrix: boolean; newsletter: boolean; alertesSms: boolean; rapportMensuel: boolean; }

function loadPrefs(): Prefs {
  try { const r = localStorage.getItem("immopromdz_prefs"); if (r) return JSON.parse(r); } catch { /* */ }
  return { wilaya: "Alger", budget: "30000000", typeBien: "Résidence" };
}
function loadNotifs(): NotifPrefs {
  try { const r = localStorage.getItem("immopromdz_notifs"); if (r) return JSON.parse(r); } catch { /* */ }
  return { nouvDispos: true, baissesPrix: true, newsletter: false, alertesSms: false, rapportMensuel: false };
}

type Section = "profil" | "preferences" | "notifications" | "securite" | "activite";

export default function MonComptePage() {
  const { t } = useTranslation();
  const { user, isAuthenticated, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { favoris } = useFavorisDB();
  const [activeSection, setActiveSection] = useState<Section>("profil");
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs());
  const [notifs, setNotifs] = useState<NotifPrefs>(loadNotifs());
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const SECTIONS: { key: Section; label: string; icon: string }[] = [
    { key: "profil", label: t("mc.nav.profil"), icon: "ri-user-line" },
    { key: "activite", label: t("mc.nav.activite"), icon: "ri-history-line" },
    { key: "preferences", label: t("mc.nav.preferences"), icon: "ri-equalizer-line" },
    { key: "notifications", label: t("mc.nav.notifications"), icon: "ri-notification-3-line" },
    { key: "securite", label: t("mc.nav.securite"), icon: "ri-shield-keyhole-line" },
  ];

  const projetsFavoris = projets.filter((p) => favoris.includes(p.id));

  const displayName = user?.prenom && user?.nom
    ? `${user.prenom} ${user.nom}`.trim()
    : user?.email?.split("@")[0] ?? "Utilisateur";

  const initials = user?.prenom && user?.nom
    ? `${String(user.prenom)[0]}${String(user.nom)[0]}`.toUpperCase()
    : displayName[0]?.toUpperCase() ?? "U";

  const avatarUrl = user?.avatarUrl ?? "";
  const role = user?.role as "acquereur" | "promoteur" | undefined;

  const handleSavePrefs = () => {
    localStorage.setItem("immopromdz_prefs", JSON.stringify(prefs));
    localStorage.setItem("immopromdz_notifs", JSON.stringify(notifs));
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    const { error } = await signIn(loginEmail, loginPw);
    if (error) setLoginError(t("mc.login.error"));
    setLoginLoading(false);
  };

  // ── NOT LOGGED IN ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
        <Navbar forceScrolled />
        <div className="max-w-md mx-auto px-4 py-32">
          <div className="bg-white rounded-2xl border border-gray-100 p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#0A2342]/5 mx-auto mb-4">
                <i className="ri-lock-2-line text-[#0A2342] text-3xl" />
              </div>
              <h1 className="text-xl font-bold text-[#0A2342] mb-1">{t("mc.login.title")}</h1>
              <p className="text-sm text-gray-500">{t("mc.login.desc")}</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{t("mc.login.email")}</label>
                <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required placeholder="votre@email.dz"
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227]" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">{t("mc.login.password")}</label>
                <input type="password" value={loginPw} onChange={(e) => setLoginPw(e.target.value)} required placeholder="••••••••"
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227]" />
              </div>
              {loginError && <p className="text-red-500 text-xs">{loginError}</p>}
              <button type="submit" disabled={loginLoading}
                className="w-full py-3 bg-[#0A2342] hover:bg-[#0d2d57] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap">
                {loginLoading ? t("mc.login.loading") : t("mc.login.submit")}
              </button>
            </form>
            <div className="mt-4 pt-4 border-t border-gray-100 text-center">
              <Link to="/login" state={{ mode: "register" }} className="text-xs text-[#C9A227] hover:underline font-medium">
                {t("mc.login.register")}
              </Link>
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

      {/* Hero header */}
      <div className="bg-[#0A2342] pt-24 pb-10 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-5 flex-wrap">
            {/* Avatar */}
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="w-20 h-20 rounded-2xl object-cover object-top border-2 border-[#C9A227]/40" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#C9A227] flex items-center justify-center border-2 border-[#C9A227]/40">
                  <span className="text-[#0A2342] font-black text-3xl">{initials}</span>
                </div>
              )}
              <span className="absolute -bottom-1.5 -right-1.5 w-5 h-5 bg-emerald-500 border-2 border-[#0A2342] rounded-full" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-white font-black text-2xl">{displayName}</h1>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  role === "promoteur" ? "bg-[#C9A227]/20 text-[#C9A227]" : "bg-emerald-500/20 text-emerald-400"
                }`}>
                  <i className={role === "promoteur" ? "ri-building-line" : "ri-user-line"} />
                  {role === "promoteur" ? t("mc.role.promoteur") : t("mc.role.acquereur")}
                </span>
              </div>
              <p className="text-white/50 text-sm">{user?.email}</p>
              {user?.ville && (
                <p className="text-white/40 text-xs mt-0.5 flex items-center gap-1">
                  <i className="ri-map-pin-line" /> {user.ville}
                </p>
              )}
              {user?.bio && (
                <p className="text-white/60 text-xs mt-1 italic max-w-md">&ldquo;{user.bio}&rdquo;</p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Link to={role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur"}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap">
                <i className="ri-dashboard-line" /> {t("mc.header.dashboard")}
              </Link>
              <button onClick={() => { signOut(); navigate("/"); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap">
                <i className="ri-logout-box-r-line" /> {t("mc.logout")}
              </button>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            {[
              { icon: "ri-heart-line", val: favoris.length, label: t("mc.stats.favoris"), color: "text-rose-400", bg: "bg-rose-500/10" },
              { icon: "ri-calendar-check-line", val: new Date(user?.createdAt ?? "").toLocaleDateString("fr-DZ"), label: t("mc.stats.membre"), color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
              { icon: "ri-notification-3-line", val: Object.values(notifs).filter(Boolean).length, label: t("mc.stats.alertes"), color: "text-amber-400", bg: "bg-amber-500/10" },
              { icon: "ri-shield-check-line", val: t("mc.stats.verifie"), label: t("mc.stats.statut"), color: "text-emerald-400", bg: "bg-emerald-500/10" },
            ].map((s) => (
              <div key={s.label} className={`${s.bg} rounded-xl px-4 py-3 flex items-center gap-3`}>
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 shrink-0">
                  <i className={`${s.icon} ${s.color} text-sm`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-black ${s.color} truncate`}>{s.val}</p>
                  <p className="text-white/40 text-[10px]">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full lg:w-56 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              {SECTIONS.map((s) => (
                <button key={s.key} onClick={() => setActiveSection(s.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-all cursor-pointer border-b border-gray-50 last:border-b-0 ${
                    activeSection === s.key
                      ? "bg-[#0A2342] text-white"
                      : "text-gray-500 hover:text-[#0A2342] hover:bg-gray-50"
                  }`}>
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <i className={s.icon} />
                  </div>
                  <span className="text-xs text-left">{s.label}</span>
                  {activeSection === s.key && <i className="ri-arrow-right-s-line ml-auto text-white/60" />}
                </button>
              ))}
            </div>

            {/* Liens rapides */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 mt-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">{t("mc.links.title")}</p>
              {[
                { to: "/favoris", icon: "ri-heart-line", label: t("mc.links.favoris"), badge: favoris.length },
                { to: "/messagerie", icon: "ri-message-3-line", label: t("mc.links.messagerie") },
                { to: "/alertes-personnalisees", icon: "ri-notification-3-line", label: t("mc.links.alertes") },
                { to: "/financement", icon: "ri-bank-line", label: t("mc.links.financement") },
                { to: "/guide-acheteur", icon: "ri-book-open-line", label: t("mc.links.guide") },
              ].map((l) => (
                <Link key={l.to} to={l.to}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <i className={`${l.icon} text-gray-400 group-hover:text-[#C9A227] text-sm transition-colors`} />
                  </div>
                  <span className="text-xs text-gray-500 group-hover:text-[#0A2342] transition-colors flex-1">{l.label}</span>
                  {l.badge !== undefined && l.badge > 0 && (
                    <span className="text-[10px] font-bold bg-rose-500 text-white px-1.5 py-0.5 rounded-full">{l.badge}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Main */}
          <div className="flex-1 min-w-0">
            {prefsSaved && (
              <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl mb-4">
                <i className="ri-check-double-line text-emerald-600" />
                <span className="text-emerald-700 text-sm font-semibold">{t("mc.saved")}</span>
              </div>
            )}

            {/* ── PROFIL ── */}
            {activeSection === "profil" && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-bold text-[#0A2342]">{t("mc.profil.editTitle")}</h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                    <i className="ri-checkbox-circle-line" /> {t("mc.profil.actif")}
                  </span>
                </div>
                <ProfilEditor onSaved={() => {}} />
              </div>
            )}

            {/* ── ACTIVITÉ ── */}
            {activeSection === "activite" && (
              <div className="space-y-5">
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h2 className="text-base font-bold text-[#0A2342] mb-5">{t("mc.activite.title")}</h2>

                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                        <i className="ri-heart-line text-rose-500" /> {t("mc.activite.favoris")} ({projetsFavoris.length})
                      </p>
                      <Link to="/favoris" className="text-xs text-[#C9A227] hover:underline font-semibold">{t("mc.activite.voirTout")}</Link>
                    </div>
                    {projetsFavoris.length === 0 ? (
                      <div className="text-center py-8 bg-[#F8F8F8] rounded-xl">
                        <i className="ri-heart-line text-gray-300 text-3xl" />
                        <p className="text-xs text-gray-400 mt-2">{t("mc.activite.empty")}</p>
                        <Link to="/promotions" className="text-xs text-[#C9A227] hover:underline mt-1 block">{t("mc.activite.explorer")}</Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {projetsFavoris.slice(0, 4).map((p) => (
                          <Link key={p.id} to={`/projet/${p.id}`}
                            className="flex items-center gap-3 p-3 bg-[#F8F8F8] rounded-xl hover:bg-gray-100 transition-colors group">
                            <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0">
                              <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                              <p className="text-[10px] text-gray-400">{p.wilaya} · {p.type}</p>
                            </div>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${p.disponibilite === "Disponible" ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>
                              {p.disponibilite}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <i className="ri-bar-chart-line text-[#C9A227]" /> {t("mc.activite.stats")}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { icon: "ri-heart-line", val: favoris.length, label: t("mc.stats.favoris"), color: "text-rose-500", bg: "bg-rose-50" },
                        { icon: "ri-eye-line", val: "12", label: t("mc.activite.consultes"), color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
                        { icon: "ri-download-line", val: "3", label: t("mc.activite.brochures"), color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
                        { icon: "ri-notification-3-line", val: Object.values(notifs).filter(Boolean).length, label: t("mc.stats.alertes"), color: "text-amber-500", bg: "bg-amber-50" },
                        { icon: "ri-calendar-check-line", val: "1", label: t("mc.activite.visites"), color: "text-emerald-600", bg: "bg-emerald-50" },
                        { icon: "ri-search-line", val: "8", label: t("mc.activite.recherches"), color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
                      ].map((s) => (
                        <div key={s.label} className={`${s.bg} rounded-xl p-3`}>
                          <div className="w-7 h-7 flex items-center justify-center bg-white rounded-lg mb-2">
                            <i className={`${s.icon} ${s.color} text-sm`} />
                          </div>
                          <p className={`text-lg font-black ${s.color}`}>{s.val}</p>
                          <p className="text-[10px] text-gray-500 leading-tight">{s.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── PRÉFÉRENCES ── */}
            {activeSection === "preferences" && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-bold text-[#0A2342]">{t("mc.prefs.title")}</h2>
                  <p className="text-xs text-gray-400">{t("mc.prefs.subtitle")}</p>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <i className="ri-map-pin-line text-[#C9A227]" /> {t("mc.prefs.wilaya")}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {WILAYAS.map((w) => (
                        <button key={w} onClick={() => setPrefs((p) => ({ ...p, wilaya: w }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${prefs.wilaya === w ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <i className="ri-money-dollar-circle-line text-[#C9A227]" /> {t("mc.prefs.budget")}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {BUDGETS.map((b) => (
                        <button key={b.val} onClick={() => setPrefs((p) => ({ ...p, budget: b.val }))}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${prefs.budget === b.val ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <i className="ri-building-2-line text-[#C9A227]" /> {t("mc.prefs.type")}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {TYPES_BIENS.map((tp) => (
                        <button key={tp} onClick={() => setPrefs((p) => ({ ...p, typeBien: tp }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${prefs.typeBien === tp ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                          {tp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#0A2342]/3 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
                      <i className="ri-search-line text-[#C9A227]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0A2342]">{t("mc.prefs.recherche")}</p>
                      <p className="text-[10px] text-gray-400">{prefs.wilaya} · {prefs.typeBien}</p>
                    </div>
                    <Link to={`/promotions?wilaya=${encodeURIComponent(prefs.wilaya)}&type=${encodeURIComponent(prefs.typeBien !== "Tous types" ? prefs.typeBien : "")}&prixMax=${prefs.budget}`}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-xs cursor-pointer whitespace-nowrap hover:bg-[#b8911e] transition-colors">
                      <i className="ri-arrow-right-line" /> {t("mc.prefs.voir")}
                    </Link>
                  </div>
                </div>
                <div className="flex gap-3 mt-6 pt-5 border-t border-gray-100">
                  <button onClick={handleSavePrefs}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-save-line" /> {t("mc.prefs.save")}
                  </button>
                </div>
              </div>
            )}

            {/* ── NOTIFICATIONS ── */}
            {activeSection === "notifications" && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-base font-bold text-[#0A2342] mb-6">{t("mc.notifs.title")}</h2>
                <div className="space-y-3">
                  {[
                    { key: "nouvDispos" as keyof NotifPrefs, titleKey: "mc.notifs.nouvDispos.title", descKey: "mc.notifs.nouvDispos.desc", icon: "ri-notification-3-line", color: "text-amber-500", bg: "bg-amber-50" },
                    { key: "baissesPrix" as keyof NotifPrefs, titleKey: "mc.notifs.baissesPrix.title", descKey: "mc.notifs.baissesPrix.desc", icon: "ri-price-tag-3-line", color: "text-emerald-600", bg: "bg-emerald-50" },
                    { key: "newsletter" as keyof NotifPrefs, titleKey: "mc.notifs.newsletter.title", descKey: "mc.notifs.newsletter.desc", icon: "ri-mail-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
                    { key: "alertesSms" as keyof NotifPrefs, titleKey: "mc.notifs.sms.title", descKey: "mc.notifs.sms.desc", icon: "ri-smartphone-line", color: "text-rose-500", bg: "bg-rose-50" },
                    { key: "rapportMensuel" as keyof NotifPrefs, titleKey: "mc.notifs.rapport.title", descKey: "mc.notifs.rapport.desc", icon: "ri-bar-chart-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
                  ].map((n) => (
                    <div key={n.key} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${n.bg} shrink-0`}>
                          <i className={`${n.icon} ${n.color} text-base`} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0A2342]">{t(n.titleKey)}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{t(n.descKey)}</p>
                        </div>
                      </div>
                      <button onClick={() => setNotifs((prev) => ({ ...prev, [n.key]: !prev[n.key] }))}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${notifs[n.key] ? "bg-[#0A2342]" : "bg-gray-200"}`}>
                        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-200 ${notifs[n.key] ? "left-[calc(100%-1.375rem)]" : "left-0.5"}`} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-6 pt-5 border-t border-gray-100">
                  <button onClick={handleSavePrefs}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-save-line" /> {t("mc.notifs.save")}
                  </button>
                </div>
              </div>
            )}

            {/* ── SÉCURITÉ ── */}
            {activeSection === "securite" && <SecuritePanel />}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
