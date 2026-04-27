import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";

const STORAGE_KEY = "immopromdz_alertes_personnalisees";

const WILAYAS = [
  "Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza",
  "Blida", "Tizi Ouzou", "Béjaïa", "Batna", "Tlemcen", "Mostaganem",
  "Médéa", "Chlef", "Skikda", "Guelma", "Jijel", "Biskra",
  "Ouargla", "Ghardaïa",
];

const TYPES_BIENS = ["F2", "F3", "F4", "F5+", "Duplex", "Villa", "Local commercial", "Terrain"];
const GAMMES = ["Économique", "Promotionnel", "Haut standing"];
const PROGRAMMES = ["CNL", "LPA", "Libre"];

interface AlertePerso {
  id: string;
  nom: string;
  wilayas: string[];
  types: string[];
  gammes: string[];
  programmes: string[];
  budgetMin: number;
  budgetMax: number;
  superficieMin: number;
  superficieMax: number;
  email: string;
  telephone: string;
  frequence: "immediat" | "quotidien" | "hebdomadaire";
  active: boolean;
  dateCreation: string;
  nbMatchs: number;
}

const ALERTES_DEMO: AlertePerso[] = [
  {
    id: "a1",
    nom: "Appartement Alger Haut standing",
    wilayas: ["Alger", "Tipaza"],
    types: ["F3", "F4", "Duplex"],
    gammes: ["Haut standing"],
    programmes: ["Libre"],
    budgetMin: 25000000,
    budgetMax: 80000000,
    superficieMin: 90,
    superficieMax: 200,
    email: "kamel@exemple.dz",
    telephone: "0555 123 456",
    frequence: "immediat",
    active: true,
    dateCreation: "2026-03-15",
    nbMatchs: 3,
  },
  {
    id: "a2",
    nom: "Logement CNL Oran",
    wilayas: ["Oran", "Mostaganem"],
    types: ["F2", "F3"],
    gammes: ["Économique", "Promotionnel"],
    programmes: ["CNL", "LPA"],
    budgetMin: 8000000,
    budgetMax: 20000000,
    superficieMin: 60,
    superficieMax: 100,
    email: "kamel@exemple.dz",
    telephone: "",
    frequence: "quotidien",
    active: true,
    dateCreation: "2026-02-20",
    nbMatchs: 7,
  },
];

const PROJETS_MATCHES = [
  {
    id: "1",
    nom: "Résidence Les Jasmin",
    wilaya: "Alger",
    commune: "Hydra",
    type: "F4",
    gamme: "Haut standing",
    prixMin: 28000000,
    superficie: 135,
    image: "https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20white%20facade%20palm%20trees%20elegant%20architecture&width=400&height=250&seq=match1&orientation=landscape",
    alerteId: "a1",
    dateAjout: "2026-04-22",
    isNew: true,
  },
  {
    id: "6",
    nom: "Résidence Annaba Bay",
    wilaya: "Annaba",
    commune: "Annaba",
    type: "F3",
    gamme: "Haut standing",
    prixMin: 25000000,
    superficie: 98,
    image: "https://readdy.ai/api/search-image?query=luxury%20beachfront%20apartment%20complex%20Algeria%20Mediterranean%20sea%20view%20modern%20white%20architecture%20swimming%20pool%20garden&width=400&height=250&seq=match2&orientation=landscape",
    alerteId: "a1",
    dateAjout: "2026-04-20",
    isNew: true,
  },
  {
    id: "2",
    nom: "Cité El Amal",
    wilaya: "Oran",
    commune: "Bir El Djir",
    type: "F3",
    gamme: "Promotionnel",
    prixMin: 12000000,
    superficie: 88,
    image: "https://readdy.ai/api/search-image?query=modern%20affordable%20apartment%20complex%20Algeria%20Oran%20residential%20building%20white%20beige%20facade%20social%20housing%20promotion%20immobilier%20clean&width=400&height=250&seq=match3&orientation=landscape",
    alerteId: "a2",
    dateAjout: "2026-04-18",
    isNew: false,
  },
];

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

function getAlertes(): AlertePerso[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : ALERTES_DEMO;
  } catch { return ALERTES_DEMO; }
}

function saveAlertes(alertes: AlertePerso[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alertes));
}

const EMPTY_ALERTE: Omit<AlertePerso, "id" | "dateCreation" | "nbMatchs"> = {
  nom: "",
  wilayas: [],
  types: [],
  gammes: [],
  programmes: [],
  budgetMin: 5000000,
  budgetMax: 50000000,
  superficieMin: 60,
  superficieMax: 200,
  email: "",
  telephone: "",
  frequence: "immediat",
  active: true,
};

export default function AlertesPersonnaliseesPage() {
  const { t } = useTranslation();
  const [alertes, setAlertes] = useState<AlertePerso[]>(getAlertes);
  const [activeTab, setActiveTab] = useState<"alertes" | "matchs">("alertes");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AlertePerso, "id" | "dateCreation" | "nbMatchs">>(EMPTY_ALERTE);
  const [step, setStep] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => { saveAlertes(alertes); }, [alertes]);

  const openCreate = () => {
    setForm(EMPTY_ALERTE);
    setEditingId(null);
    setStep(1);
    setShowModal(true);
  };

  const openEdit = (a: AlertePerso) => {
    setForm({
      nom: a.nom, wilayas: a.wilayas, types: a.types, gammes: a.gammes,
      programmes: a.programmes, budgetMin: a.budgetMin, budgetMax: a.budgetMax,
      superficieMin: a.superficieMin, superficieMax: a.superficieMax,
      email: a.email, telephone: a.telephone, frequence: a.frequence, active: a.active,
    });
    setEditingId(a.id);
    setStep(1);
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingId) {
      setAlertes((prev) => prev.map((a) => a.id === editingId ? { ...a, ...form } : a));
    } else {
      const newAlerte: AlertePerso = {
        ...form,
        id: `a${Date.now()}`,
        dateCreation: new Date().toISOString().split("T")[0],
        nbMatchs: 0,
      };
      setAlertes((prev) => [newAlerte, ...prev]);
    }
    setSaved(true);
    setTimeout(() => { setSaved(false); setShowModal(false); }, 1500);
  };

  const toggleActive = (id: string) => {
    setAlertes((prev) => prev.map((a) => a.id === id ? { ...a, active: !a.active } : a));
  };

  const deleteAlerte = (id: string) => {
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    setDeleteConfirm(null);
  };

  const toggleMulti = (field: "wilayas" | "types" | "gammes" | "programmes", val: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((v) => v !== val)
        : [...prev[field], val],
    }));
  };

  const totalMatchs = PROJETS_MATCHES.length;
  const newMatchs = PROJETS_MATCHES.filter((p) => p.isNew).length;

  const FREQ_LABELS: Record<string, string> = {
    immediat: t("al.freq.immediat"),
    quotidien: t("al.freq.quotidien"),
    hebdomadaire: t("al.freq.hebdomadaire"),
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <div className="bg-[#0A2342] pt-24 pb-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2 animate-[fadeInDown_0.4s_ease]">
            <Link to="/espace-acquereur" className="text-white/40 hover:text-white/70 text-sm transition-colors cursor-pointer">
              {t("al.breadcrumb.space")}
            </Link>
            <i className="ri-arrow-right-s-line text-white/30 text-sm" />
            <span className="text-white/70 text-sm">{t("al.breadcrumb.page")}</span>
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap mt-4 animate-[fadeInUp_0.6s_ease]">
            <div>
              <h1 className="text-2xl font-bold text-white">{t("al.title")}</h1>
              <p className="text-white/50 text-sm mt-1">{t("al.subtitle")}</p>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-line" /> {t("al.create")}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 animate-[fadeInUp_0.6s_ease]">
            {[
              { label: t("al.stats.active"), val: alertes.filter((a) => a.active).length, icon: "ri-notification-3-line", color: "text-[#C9A227]" },
              { label: t("al.stats.matched"), val: totalMatchs, icon: "ri-building-2-line", color: "text-emerald-400" },
              { label: t("al.stats.new"), val: newMatchs, icon: "ri-sparkling-line", color: "text-amber-400" },
              { label: t("al.stats.wilayas"), val: [...new Set(alertes.flatMap((a) => a.wilayas))].length, icon: "ri-map-pin-line", color: "text-white/70" },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 rounded-xl p-3 text-center">
                <i className={`${s.icon} ${s.color} text-xl`} />
                <p className="text-white font-bold text-xl mt-1">{s.val}</p>
                <p className="text-white/40 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-6 w-fit reveal">
          {[
            { key: "alertes", label: t("al.tab.alertes"), icon: "ri-notification-3-line", count: alertes.length },
            { key: "matchs", label: t("al.tab.matchs"), icon: "ri-building-2-line", count: totalMatchs },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${activeTab === tab.key ? "bg-[#0A2342] text-white" : "text-gray-400 hover:text-[#0A2342]"}`}
            >
              <i className={tab.icon} />
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.key ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Alertes list */}
        {activeTab === "alertes" && (
          <div className="space-y-4">
            {alertes.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 reveal">
                <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-amber-50 rounded-2xl">
                  <i className="ri-notification-off-line text-amber-300 text-3xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400 mb-1">{t("al.empty.title")}</p>
                <p className="text-xs text-gray-300 mb-5">{t("al.empty.desc")}</p>
                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-add-line" /> {t("al.create")}
                </button>
              </div>
            )}

            {alertes.map((alerte, idx) => (
              <div key={alerte.id} className={`bg-white rounded-2xl border p-5 transition-all reveal delay-${Math.min((idx % 3 + 1) * 100, 300)} ${alerte.active ? "border-gray-100" : "border-dashed border-gray-200 opacity-60"}`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${alerte.active ? "bg-[#C9A227]/10" : "bg-gray-100"}`}>
                      <i className={`ri-notification-3-line ${alerte.active ? "text-[#C9A227]" : "text-gray-400"} text-lg`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#0A2342]">{alerte.nom}</h3>
                        {alerte.active ? (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            {t("al.badge.active")}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{t("al.badge.inactive")}</span>
                        )}
                        {alerte.nbMatchs > 0 && (
                          <span className="text-[10px] font-bold text-[#C9A227] bg-[#C9A227]/10 px-2 py-0.5 rounded-full">
                            {alerte.nbMatchs} {alerte.nbMatchs > 1 ? t("al.badge.matchesPlural") : t("al.badge.matches")}
                          </span>
                        )}
                      </div>

                      {/* Critères */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {alerte.wilayas.map((w) => (
                          <span key={w} className="text-[10px] px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] rounded-full font-medium">
                            <i className="ri-map-pin-line mr-0.5" />{w}
                          </span>
                        ))}
                        {alerte.types.map((tp) => (
                          <span key={tp} className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full font-medium">{tp}</span>
                        ))}
                        {alerte.gammes.map((g) => (
                          <span key={g} className="text-[10px] px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] rounded-full font-medium">{g}</span>
                        ))}
                      </div>

                      <div className="mt-2 flex items-center gap-4 text-xs text-gray-400 flex-wrap">
                        <span><i className="ri-money-cny-circle-line mr-1" />{formatDZD(alerte.budgetMin)} – {formatDZD(alerte.budgetMax)}</span>
                        <span><i className="ri-fullscreen-line mr-1" />{alerte.superficieMin} – {alerte.superficieMax} m²</span>
                        <span><i className="ri-time-line mr-1" />{FREQ_LABELS[alerte.frequence]}</span>
                        <span className="text-gray-300">{t("al.created")} {alerte.dateCreation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleActive(alerte.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${alerte.active ? "bg-gray-100 text-gray-500 hover:bg-gray-200" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}
                    >
                      {alerte.active ? t("al.action.disable") : t("al.action.enable")}
                    </button>
                    <button
                      onClick={() => openEdit(alerte)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] transition-colors cursor-pointer"
                    >
                      <i className="ri-edit-line text-sm" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(alerte.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Tip */}
            <div className="flex items-start gap-3 p-4 bg-[#0A2342]/3 rounded-xl border border-[#0A2342]/10 reveal">
              <div className="w-7 h-7 flex items-center justify-center shrink-0 bg-[#0A2342]/10 rounded-lg">
                <i className="ri-lightbulb-line text-[#0A2342] text-sm" />
              </div>
              <p className="text-xs text-[#0A2342]/70 leading-relaxed">
                <strong>Conseil :</strong> {t("al.tip")}
              </p>
            </div>
          </div>
        )}

        {/* Matchs */}
        {activeTab === "matchs" && (
          <div className="space-y-4">
            {newMatchs > 0 && (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl reveal">
                <div className="w-8 h-8 flex items-center justify-center shrink-0 bg-emerald-100 rounded-lg">
                  <i className="ri-sparkling-line text-emerald-600 text-sm" />
                </div>
                <p className="text-sm text-emerald-700 font-semibold">
                  {newMatchs} {newMatchs > 1 ? t("al.newMatchesPlural") : t("al.newMatches")}
                </p>
              </div>
            )}

            {alertes.map((alerte) => {
              const matches = PROJETS_MATCHES.filter((p) => p.alerteId === alerte.id);
              if (matches.length === 0) return null;
              return (
                <div key={alerte.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50/50">
                    <i className="ri-notification-3-line text-[#C9A227] text-sm" />
                    <span className="text-sm font-bold text-[#0A2342]">{alerte.nom}</span>
                    <span className="text-xs text-gray-400 ml-auto">{matches.length} projet{matches.length > 1 ? "s" : ""}</span>
                  </div>
                  <div className="p-4 space-y-3">
                    {matches.map((projet) => (
                      <div key={projet.id} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-[#C9A227]/30 transition-colors">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                          <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-[#0A2342] truncate">{projet.nom}</p>
                            {projet.isNew && (
                              <span className="text-[10px] font-bold text-white bg-emerald-500 px-2 py-0.5 rounded-full">NOUVEAU</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <i className="ri-map-pin-line text-[10px]" /> {projet.commune}, {projet.wilaya}
                          </p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-xs font-semibold text-[#C9A227]">{formatDZD(projet.prixMin)}</span>
                            <span className="text-[10px] text-gray-400">{projet.type} · {projet.superficie} m²</span>
                            <span className="text-[10px] text-gray-300">Ajouté le {projet.dateAjout}</span>
                          </div>
                        </div>
                        <Link
                          to={`/projet/${projet.id}`}
                          className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <i className="ri-eye-line" /> Voir
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {PROJETS_MATCHES.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 reveal">
                <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
                  <i className="ri-search-line text-gray-300 text-3xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400 mb-1">{t("al.noMatches.title")}</p>
                <p className="text-xs text-gray-300">{t("al.noMatches.desc")}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal création/édition */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-base font-bold text-[#0A2342]">
                  {editingId ? t("al.modal.edit") : t("al.modal.create")}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">{t("al.modal.step")} {step}/3</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>

            {/* Progress */}
            <div className="px-6 pt-4">
              <div className="flex gap-2">
                {[1, 2, 3].map((s) => (
                  <div key={s} className={`h-1.5 flex-1 rounded-full transition-all ${s <= step ? "bg-[#C9A227]" : "bg-gray-100"}`} />
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>{t("al.modal.step1")}</span>
                <span>{t("al.modal.step2")}</span>
                <span>{t("al.modal.step3")}</span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Étape 1 */}
              {step === 1 && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.name")} *</label>
                    <input
                      type="text"
                      value={form.nom}
                      onChange={(e) => setForm((p) => ({ ...p, nom: e.target.value }))}
                      placeholder={t("al.modal.namePlaceholder")}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                      {t("al.modal.wilayas")} <span className="text-[#C9A227] font-normal normal-case">({form.wilayas.length} sélectionnée{form.wilayas.length > 1 ? "s" : ""})</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {WILAYAS.map((w) => (
                        <button
                          key={w}
                          onClick={() => toggleMulti("wilayas", w)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${form.wilayas.includes(w) ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.types")}</label>
                    <div className="flex flex-wrap gap-2">
                      {TYPES_BIENS.map((tp) => (
                        <button
                          key={tp}
                          onClick={() => toggleMulti("types", tp)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${form.types.includes(tp) ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                        >
                          {tp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.gammes")}</label>
                    <div className="flex flex-wrap gap-2">
                      {GAMMES.map((g) => (
                        <button
                          key={g}
                          onClick={() => toggleMulti("gammes", g)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${form.gammes.includes(g) ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.programmes")}</label>
                    <div className="flex flex-wrap gap-2">
                      {PROGRAMMES.map((p) => (
                        <button
                          key={p}
                          onClick={() => toggleMulti("programmes", p)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${form.programmes.includes(p) ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Étape 2 */}
              {step === 2 && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                      {t("al.modal.budgetMin")} <span className="text-[#C9A227] font-normal normal-case">{formatDZD(form.budgetMin)}</span>
                    </label>
                    <input
                      type="range" min={1000000} max={100000000} step={500000}
                      value={form.budgetMin}
                      onChange={(e) => setForm((p) => ({ ...p, budgetMin: Number(e.target.value) }))}
                      className="w-full accent-[#C9A227]"
                    />
                    <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                      <span>1 M DA</span><span>100 M DA</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                      {t("al.modal.budgetMax")} <span className="text-[#C9A227] font-normal normal-case">{formatDZD(form.budgetMax)}</span>
                    </label>
                    <input
                      type="range" min={1000000} max={200000000} step={500000}
                      value={form.budgetMax}
                      onChange={(e) => setForm((p) => ({ ...p, budgetMax: Number(e.target.value) }))}
                      className="w-full accent-[#C9A227]"
                    />
                    <div className="flex justify-between text-[9px] text-gray-300 mt-0.5">
                      <span>1 M DA</span><span>200 M DA</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                        {t("al.modal.superfMin")} <span className="text-[#C9A227] font-normal normal-case">{form.superficieMin} m²</span>
                      </label>
                      <input
                        type="range" min={20} max={500} step={5}
                        value={form.superficieMin}
                        onChange={(e) => setForm((p) => ({ ...p, superficieMin: Number(e.target.value) }))}
                        className="w-full accent-[#C9A227]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                        {t("al.modal.superfMax")} <span className="text-[#C9A227] font-normal normal-case">{form.superficieMax} m²</span>
                      </label>
                      <input
                        type="range" min={20} max={500} step={5}
                        value={form.superficieMax}
                        onChange={(e) => setForm((p) => ({ ...p, superficieMax: Number(e.target.value) }))}
                        className="w-full accent-[#C9A227]"
                      />
                    </div>
                  </div>

                  {/* Résumé critères */}
                  <div className="bg-[#F8F8F8] rounded-xl p-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2">{t("al.modal.summary")}</p>
                    <div className="space-y-1.5 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span className="text-gray-400">{t("al.modal.summaryWilayas")}</span>
                        <span className="font-medium">{form.wilayas.length > 0 ? form.wilayas.join(", ") : t("al.modal.allWilayas")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">{t("al.modal.summaryTypes")}</span>
                        <span className="font-medium">{form.types.length > 0 ? form.types.join(", ") : t("al.modal.allTypes")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">{t("al.modal.summaryBudget")}</span>
                        <span className="font-medium">{formatDZD(form.budgetMin)} – {formatDZD(form.budgetMax)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">{t("al.modal.summarySuperficie")}</span>
                        <span className="font-medium">{form.superficieMin} – {form.superficieMax} m²</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Étape 3 */}
              {step === 3 && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.email")} *</label>
                    <div className="relative">
                      <i className="ri-mail-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="votre@email.dz"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.phone")}</label>
                    <div className="relative">
                      <i className="ri-phone-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                      <input
                        type="tel"
                        value={form.telephone}
                        onChange={(e) => setForm((p) => ({ ...p, telephone: e.target.value }))}
                        placeholder="0555 000 000"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">{t("al.modal.frequency")}</label>
                    <div className="space-y-2">
                      {[
                        { val: "immediat", label: t("al.modal.freq.immediat"), desc: t("al.modal.freq.immediat.desc"), icon: "ri-flashlight-line" },
                        { val: "quotidien", label: t("al.modal.freq.quotidien"), desc: t("al.modal.freq.quotidien.desc"), icon: "ri-sun-line" },
                        { val: "hebdomadaire", label: t("al.modal.freq.hebdomadaire"), desc: t("al.modal.freq.hebdomadaire.desc"), icon: "ri-calendar-2-line" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          onClick={() => setForm((p) => ({ ...p, frequence: opt.val as AlertePerso["frequence"] }))}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${form.frequence === opt.val ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-gray-300"}`}
                        >
                          <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${form.frequence === opt.val ? "bg-[#C9A227]/20" : "bg-gray-100"}`}>
                            <i className={`${opt.icon} ${form.frequence === opt.val ? "text-[#C9A227]" : "text-gray-400"} text-sm`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold ${form.frequence === opt.val ? "text-[#0A2342]" : "text-gray-600"}`}>{opt.label}</p>
                            <p className="text-xs text-gray-400">{opt.desc}</p>
                          </div>
                          {form.frequence === opt.val && <i className="ri-checkbox-circle-fill text-[#C9A227] shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {saved && (
                    <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <i className="ri-check-double-line text-emerald-600" />
                      <p className="text-sm font-semibold text-emerald-700">{t("al.modal.saved")}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-100 sticky bottom-0 bg-white">
              <button
                onClick={() => step > 1 ? setStep(step - 1) : setShowModal(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-arrow-left-line" /> {step > 1 ? t("al.modal.prev") : t("al.modal.cancel")}
              </button>
              {step < 3 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={step === 1 && !form.nom}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                >
                  {t("al.modal.next")} <i className="ri-arrow-right-line" />
                </button>
              ) : (
                <button
                  onClick={handleSave}
                  disabled={!form.email || saved}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                >
                  <i className="ri-save-line" /> {editingId ? t("al.modal.save") : t("al.modal.saveCreate")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4 bg-rose-50 rounded-2xl">
              <i className="ri-delete-bin-line text-rose-500 text-xl" />
            </div>
            <h3 className="text-base font-bold text-[#0A2342] text-center mb-2">{t("al.delete.title")}</h3>
            <p className="text-xs text-gray-400 text-center mb-5">{t("al.delete.desc")}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 cursor-pointer whitespace-nowrap">{t("al.delete.cancel")}</button>
              <button onClick={() => deleteAlerte(deleteConfirm)} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors">{t("al.delete.confirm")}</button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
