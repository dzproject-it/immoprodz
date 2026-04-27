import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";
import { toast } from "@/hooks/useToast";

// ─── Types ────────────────────────────────────────────────────────────────────

type AlerteType = "prix" | "dispo" | "baisse";

interface AlerteMarche {
  id: string;
  type: AlerteType;
  label: string;
  wilaya: string;
  prixCible?: number;
  typeBien?: string;
  projetId?: string;
  projetNom?: string;
  active: boolean;
  dateCreation: string;
  declenchee: boolean;
  nbMatch: number;
}

// ─── Mock data enrichi ────────────────────────────────────────────────────────

const MOCK_ALERTES: AlerteMarche[] = [
  {
    id: "am1",
    type: "prix",
    label: "F3 budget 30M Alger",
    wilaya: "Alger",
    prixCible: 30_000_000,
    typeBien: "F3",
    active: true,
    dateCreation: "10/03/2026",
    declenchee: false,
    nbMatch: 3,
  },
  {
    id: "am2",
    type: "baisse",
    label: "Baisse prix — Résidence Les Jasmin",
    wilaya: "Alger",
    prixCible: 25_000_000,
    projetId: "1",
    projetNom: "Résidence Les Jasmin",
    active: true,
    dateCreation: "15/03/2026",
    declenchee: true,
    nbMatch: 1,
  },
  {
    id: "am3",
    type: "dispo",
    label: "Disponibilité F4 Oran",
    wilaya: "Oran",
    typeBien: "F4",
    active: true,
    dateCreation: "01/04/2026",
    declenchee: false,
    nbMatch: 0,
  },
  {
    id: "am4",
    type: "prix",
    label: "F2 budget 15M Constantine",
    wilaya: "Constantine",
    prixCible: 15_000_000,
    typeBien: "F2",
    active: false,
    dateCreation: "20/02/2026",
    declenchee: false,
    nbMatch: 2,
  },
  {
    id: "am5",
    type: "baisse",
    label: "Baisse prix — Cité El Amal",
    wilaya: "Oran",
    prixCible: 11_000_000,
    projetId: "2",
    projetNom: "Cité El Amal",
    active: true,
    dateCreation: "08/04/2026",
    declenchee: false,
    nbMatch: 0,
  },
  {
    id: "am6",
    type: "dispo",
    label: "Disponibilité Duplex Tipaza",
    wilaya: "Tipaza",
    typeBien: "Duplex",
    active: true,
    dateCreation: "12/04/2026",
    declenchee: false,
    nbMatch: 1,
  },
];

const TYPE_CONFIG: Record<AlerteType, { label: string; icon: string; bg: string; text: string; dot: string }> = {
  prix:   { label: "Alerte prix",          icon: "ri-money-dollar-circle-line", bg: "bg-[#C9A227]/10",   text: "text-[#C9A227]",    dot: "bg-[#C9A227]" },
  dispo:  { label: "Disponibilité",        icon: "ri-key-line",                  bg: "bg-emerald-50",      text: "text-emerald-600",  dot: "bg-emerald-500" },
  baisse: { label: "Baisse de prix",       icon: "ri-arrow-down-line",           bg: "bg-rose-50",         text: "text-rose-500",     dot: "bg-rose-500" },
};

const WILAYAS = ["Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza", "Blida", "Tizi Ouzou", "Béjaïa", "Batna"];
const TYPES_BIEN = ["F1", "F2", "F3", "F4", "F5", "Duplex", "Local"];

function formatM(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

// ─── Composant principal ──────────────────────────────────────────────────────

export default function AlertesMarche() {
  const { t } = useTranslation();
  const [alertes, setAlertes] = useState<AlerteMarche[]>(MOCK_ALERTES);
  const [filterType, setFilterType] = useState<"tous" | AlerteType>("tous");
  const [filterStatut, setFilterStatut] = useState<"tous" | "active" | "inactive" | "declenchee">("tous");
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<{
    type: AlerteType;
    label: string;
    wilaya: string;
    prixCible: number;
    typeBien: string;
    projetId: string;
  }>({ type: "prix", label: "", wilaya: "Alger", prixCible: 30_000_000, typeBien: "F3", projetId: "" });

  // Stats globales
  const stats = useMemo(() => ({
    total: alertes.length,
    actives: alertes.filter((a) => a.active).length,
    declenchees: alertes.filter((a) => a.declenchee).length,
    matches: alertes.reduce((s, a) => s + a.nbMatch, 0),
  }), [alertes]);

  const filtered = useMemo(() => {
    return alertes.filter((a) => {
      if (filterType !== "tous" && a.type !== filterType) return false;
      if (filterStatut === "active" && !a.active) return false;
      if (filterStatut === "inactive" && a.active) return false;
      if (filterStatut === "declenchee" && !a.declenchee) return false;
      return true;
    });
  }, [alertes, filterType, filterStatut]);

  const selected = selectedId ? alertes.find((a) => a.id === selectedId) : null;

  const toggleActive = (id: string) => {
    setAlertes((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const next = { ...a, active: !a.active };
      toast(next.active ? "Alerte réactivée" : "Alerte mise en pause", next.active ? "success" : "info", 2500);
      return next;
    }));
  };

  const deleteAlerte = (id: string) => {
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    if (selectedId === id) setSelectedId(null);
    toast("Alerte supprimée", "info", 2000);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const projet = projets.find((p) => p.id === form.projetId);
    const nouvelle: AlerteMarche = {
      id: `am-${Date.now()}`,
      type: form.type,
      label: form.label,
      wilaya: form.wilaya,
      prixCible: form.type !== "dispo" ? form.prixCible : undefined,
      typeBien: form.typeBien,
      projetId: form.projetId || undefined,
      projetNom: projet?.nom,
      active: true,
      dateCreation: new Date().toLocaleDateString("fr-DZ"),
      declenchee: false,
      nbMatch: 0,
    };
    setAlertes((prev) => [nouvelle, ...prev]);
    setShowForm(false);
    setForm({ type: "prix", label: "", wilaya: "Alger", prixCible: 30_000_000, typeBien: "F3", projetId: "" });
    toast("Alerte créée avec succès !", "success", 3000);
    setSelectedId(nouvelle.id);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 reveal">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-pulse-line text-[#C9A227]" />
            {t("acq.marche.title")}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("acq.marche.subtitle")}</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className={showForm ? "ri-close-line" : "ri-add-line"} />
          {showForm ? t("acq.marche.cancel") : t("acq.marche.newAlert")}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 reveal">
        {[
          { icon: "ri-notification-3-line", label: t("acq.marche.kpi.total"),      val: stats.total,      color: "text-[#0A2342]",   bg: "bg-[#0A2342]/5" },
          { icon: "ri-toggle-line",          label: t("acq.marche.kpi.active"),     val: stats.actives,    color: "text-emerald-600", bg: "bg-emerald-50" },
          { icon: "ri-alarm-warning-line",   label: t("acq.marche.kpi.triggered"),  val: stats.declenchees, color: "text-rose-500",  bg: "bg-rose-50" },
          { icon: "ri-home-heart-line",      label: t("acq.marche.kpi.matches"),    val: stats.matches,    color: "text-[#C9A227]",  bg: "bg-[#C9A227]/10" },
        ].map((k) => (
          <div key={k.label} className={`${k.bg} rounded-2xl p-4 flex items-center gap-3`}>
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/60 shrink-0">
              <i className={`${k.icon} ${k.color} text-base`} />
            </div>
            <div>
              <p className={`text-2xl font-bold ${k.color}`}>{k.val}</p>
              <p className="text-[10px] text-gray-400">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Formulaire création */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#C9A227]/30 p-6 reveal">
          <h4 className="font-bold text-[#0A2342] text-sm mb-5 flex items-center gap-2">
            <i className="ri-add-circle-line text-[#C9A227]" />
            {t("acq.marche.form.title")}
          </h4>
          <form onSubmit={handleCreate} className="space-y-4">
            {/* Type d'alerte */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2">{t("acq.marche.form.type")}</label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.entries(TYPE_CONFIG) as [AlerteType, typeof TYPE_CONFIG["prix"]][]).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, type: key }))}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      form.type === key ? `border-[#C9A227] ${cfg.bg}` : "border-gray-100 bg-gray-50 hover:border-gray-200"
                    }`}
                  >
                    <i className={`${cfg.icon} ${form.type === key ? cfg.text : "text-gray-400"} text-lg`} />
                    <span className={`text-[10px] font-bold ${form.type === key ? cfg.text : "text-gray-400"}`}>{cfg.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Nom */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.marche.form.name")} *</label>
              <input
                type="text"
                required
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                placeholder={t("acq.marche.form.namePlaceholder")}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.marche.form.wilaya")}</label>
                <select
                  value={form.wilaya}
                  onChange={(e) => setForm((f) => ({ ...f, wilaya: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.marche.form.typeBien")}</label>
                <select
                  value={form.typeBien}
                  onChange={(e) => setForm((f) => ({ ...f, typeBien: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  {TYPES_BIEN.map((t2) => <option key={t2} value={t2}>{t2}</option>)}
                </select>
              </div>
            </div>

            {form.type !== "dispo" && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  {t("acq.marche.form.targetPrice")} : <span className="text-[#C9A227] font-bold">{formatM(form.prixCible)}</span>
                </label>
                <input
                  type="range"
                  min={3_000_000}
                  max={100_000_000}
                  step={1_000_000}
                  value={form.prixCible}
                  onChange={(e) => setForm((f) => ({ ...f, prixCible: Number(e.target.value) }))}
                  className="w-full accent-[#C9A227] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-300 mt-1">
                  <span>3 M</span><span>100 M</span>
                </div>
              </div>
            )}

            {form.type === "baisse" && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.marche.form.specificProject")}</label>
                <select
                  value={form.projetId}
                  onChange={(e) => setForm((f) => ({ ...f, projetId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  <option value="">{t("acq.marche.form.allProjects")}</option>
                  {projets.map((p) => <option key={p.id} value={p.id}>{p.nom} – {p.wilaya}</option>)}
                </select>
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("acq.marche.cancel")}
              </button>
              <button
                type="submit"
                disabled={!form.label.trim()}
                className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
              >
                <i className="ri-notification-line mr-1" />
                {t("acq.marche.form.create")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filtres */}
      <div className="flex flex-wrap gap-2 items-center reveal">
        <span className="text-xs text-gray-400 font-semibold">{t("acq.marche.filter.type")} :</span>
        {[
          { key: "tous", label: t("acq.marche.filter.all") },
          { key: "prix", label: t("acq.marche.filter.prix") },
          { key: "dispo", label: t("acq.marche.filter.dispo") },
          { key: "baisse", label: t("acq.marche.filter.baisse") },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterType(f.key as typeof filterType)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterType === f.key ? "bg-[#0A2342] text-white" : "bg-white border border-gray-100 text-gray-500 hover:border-[#C9A227]/40"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="text-xs text-gray-300 mx-1">|</span>
        <span className="text-xs text-gray-400 font-semibold">{t("acq.marche.filter.status")} :</span>
        {[
          { key: "tous", label: t("acq.marche.filter.all") },
          { key: "active", label: t("acq.marche.filter.active") },
          { key: "inactive", label: t("acq.marche.filter.inactive") },
          { key: "declenchee", label: t("acq.marche.filter.triggered") },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterStatut(f.key as typeof filterStatut)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterStatut === f.key ? "bg-[#0A2342] text-white" : "bg-white border border-gray-100 text-gray-500 hover:border-[#C9A227]/40"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Grille des alertes */}
      {filtered.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-gray-200 reveal">
          <div className="w-14 h-14 flex items-center justify-center mx-auto mb-3 bg-gray-50 rounded-2xl">
            <i className="ri-notification-off-line text-gray-300 text-2xl" />
          </div>
          <p className="text-sm font-semibold text-gray-400">{t("acq.marche.empty")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((alerte, idx) => {
            const cfg = TYPE_CONFIG[alerte.type];
            const isSelected = selectedId === alerte.id;

            return (
              <div
                key={alerte.id}
                onClick={() => setSelectedId(isSelected ? null : alerte.id)}
                className={`relative bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all reveal ${
                  isSelected
                    ? "border-[#C9A227] ring-2 ring-[#C9A227]/15"
                    : alerte.declenchee
                    ? "border-rose-200 hover:border-rose-300"
                    : "border-gray-100 hover:border-[#C9A227]/30"
                } ${!alerte.active ? "opacity-55" : ""}`}
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                {alerte.declenchee && (
                  <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center gap-1 whitespace-nowrap">
                    <i className="ri-alarm-warning-line text-[9px]" />
                    {t("acq.marche.triggered")}
                  </div>
                )}

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${cfg.bg} shrink-0`}>
                      <i className={`${cfg.icon} ${cfg.text} text-base`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0A2342] truncate">{alerte.label}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                          {cfg.label}
                        </span>
                        <span className="text-[9px] text-gray-400">{alerte.dateCreation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 ml-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleActive(alerte.id)}
                      title={alerte.active ? t("acq.marche.pause") : t("acq.marche.reactivate")}
                      className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0 ${alerte.active ? "bg-[#C9A227]" : "bg-gray-200"}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow-sm ${alerte.active ? "translate-x-4" : "translate-x-0.5"}`} />
                    </button>
                    <button
                      onClick={() => deleteAlerte(alerte.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-2">
                    <i className="ri-map-pin-line text-[#C9A227] text-[10px]" />
                    <span className="text-[10px] font-semibold text-[#0A2342] truncate">{alerte.wilaya}</span>
                  </div>
                  {alerte.typeBien && (
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-2">
                      <i className="ri-home-4-line text-[#C9A227] text-[10px]" />
                      <span className="text-[10px] font-semibold text-[#0A2342]">{alerte.typeBien}</span>
                    </div>
                  )}
                  {alerte.prixCible !== undefined && (
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-2">
                      <i className="ri-price-tag-line text-[#C9A227] text-[10px]" />
                      <span className="text-[10px] font-semibold text-[#0A2342]">{formatM(alerte.prixCible)}</span>
                    </div>
                  )}
                  {alerte.projetNom && (
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-2 col-span-2">
                      <i className="ri-building-2-line text-[#C9A227] text-[10px]" />
                      <span className="text-[10px] font-semibold text-[#0A2342] truncate">{alerte.projetNom}</span>
                    </div>
                  )}
                </div>

                <div className={`flex items-center justify-between text-xs font-semibold rounded-lg px-3 py-2 ${
                  alerte.declenchee
                    ? "bg-rose-50 text-rose-600"
                    : alerte.nbMatch > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-gray-50 text-gray-400"
                }`}>
                  <span className="flex items-center gap-1.5">
                    <i className={alerte.declenchee ? "ri-alarm-warning-line" : alerte.nbMatch > 0 ? "ri-home-heart-line" : "ri-search-line"} />
                    {alerte.declenchee
                      ? t("acq.marche.thresholdReached")
                      : alerte.nbMatch > 0
                      ? t("acq.marche.matchCount", { count: alerte.nbMatch })
                      : t("acq.marche.noMatch")}
                  </span>
                  {(alerte.nbMatch > 0 || alerte.declenchee) && (
                    <i className={isSelected ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Panneau détail alerte sélectionnée */}
      {selected && (
        <div className="bg-white rounded-2xl border border-[#C9A227]/20 overflow-hidden reveal">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 bg-[#C9A227]/5">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${TYPE_CONFIG[selected.type].bg}`}>
                <i className={`${TYPE_CONFIG[selected.type].icon} ${TYPE_CONFIG[selected.type].text} text-base`} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0A2342]">{selected.label}</p>
                <p className="text-xs text-gray-400">{t("acq.marche.detail.createdOn")} {selected.dateCreation}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedId(null)}
              className="w-8 h-8 flex items-center justify-center rounded-xl bg-white border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <i className="ri-close-line text-gray-400 text-sm" />
            </button>
          </div>

          {selected.declenchee && (
            <div className="mx-5 mt-4 flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl">
              <div className="w-9 h-9 flex items-center justify-center bg-rose-100 rounded-xl shrink-0">
                <i className="ri-alarm-warning-line text-rose-600 text-base" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-rose-700">{t("acq.marche.alertTriggered")}</p>
                <p className="text-xs text-rose-500 mt-0.5">
                  {selected.type === "baisse"
                    ? `${t("acq.marche.priceReached")} ${selected.projetNom} — ${formatM(selected.prixCible ?? 0)}`
                    : t("acq.marche.matchingBiens")}
                </p>
              </div>
              {selected.projetId && (
                <Link
                  to={`/projet/${selected.projetId}`}
                  className="shrink-0 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-rose-700 transition-colors whitespace-nowrap"
                >
                  {t("acq.marche.viewProject")}
                </Link>
              )}
            </div>
          )}

          <div className="p-5">
            {selected.nbMatch > 0 ? (
              <>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                  {t("acq.marche.matchFound", { count: selected.nbMatch })}
                </p>
                <div className="space-y-2">
                  {projets
                    .flatMap((p) => p.biens.map((b) => ({ ...b, projetNom: p.nom, projetId: p.id, wilaya: p.wilaya, commune: p.commune, prixMin: p.prixMin })))
                    .filter((b) => {
                      if (b.disponibilite !== "Disponible") return false;
                      if (selected.wilaya && b.wilaya !== selected.wilaya) return false;
                      if (selected.typeBien && b.type !== selected.typeBien) return false;
                      if (selected.prixCible && b.prix > selected.prixCible) return false;
                      return true;
                    })
                    .slice(0, selected.nbMatch)
                    .map((b) => (
                      <div key={b.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-white border border-transparent hover:border-gray-100 transition-all">
                        <div className="w-9 h-9 flex items-center justify-center bg-white rounded-xl border border-gray-100 shrink-0">
                          <i className="ri-home-4-line text-[#0A2342]/30 text-base" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#0A2342]">{b.type} · {b.reference}</p>
                          <p className="text-[10px] text-gray-400 truncate">{b.projetNom} · {b.commune}, {b.wilaya}</p>
                          <p className="text-[10px] text-gray-400">{b.superficie} m² · {b.etage === 0 ? t("acq.marche.groundFloor") : `${t("acq.marche.floor")} ${b.etage}`}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-bold text-[#C9A227]">{formatM(b.prix)}</p>
                          <p className="text-[9px] text-gray-400">{Math.round(b.prix / b.superficie / 1000)}k DA/m²</p>
                        </div>
                        <Link
                          to={`/projet/${b.projetId}`}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342] text-white text-xs cursor-pointer hover:bg-[#0d2d54] transition-colors shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <i className="ri-arrow-right-line" />
                        </Link>
                      </div>
                    ))}
                </div>
                <Link
                  to={`/recherche?wilaya=${selected.wilaya}&pieces=${selected.typeBien ?? ""}`}
                  className="mt-3 flex items-center gap-1.5 text-xs text-[#C9A227] font-semibold hover:underline"
                >
                  <i className="ri-search-line" />
                  {t("acq.marche.seeAllResults")}
                </Link>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 bg-gray-50 rounded-2xl">
                  <i className="ri-search-eye-line text-gray-300 text-xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.marche.noMatchYet")}</p>
                <p className="text-xs text-gray-300 leading-relaxed max-w-xs mx-auto">
                  {t("acq.marche.noMatchDesc")}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
