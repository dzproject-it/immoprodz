import { useState } from "react";
import { useTranslation } from "react-i18next";

interface OffreSpeciale {
  id: string;
  titre: string;
  type: "remise" | "lancement" | "alerte" | "pack";
  projet: string;
  reduction: number;
  prixOriginal: number;
  prixPromo: number;
  dateDebut: string;
  dateFin: string;
  statut: "active" | "planifiee" | "expiree" | "suspendue";
  alerteAcquereurs: boolean;
  nbAlertesEnvoyees: number;
  description: string;
  conditionsBadge: string;
}

const OFFRES_INIT: OffreSpeciale[] = [
  {
    id: "o1",
    titre: "Offre de lancement — Résidence Les Jasmin",
    type: "lancement",
    projet: "Résidence Les Jasmin",
    reduction: 8,
    prixOriginal: 36000000,
    prixPromo: 33120000,
    dateDebut: "2026-04-01",
    dateFin: "2026-06-30",
    statut: "active",
    alerteAcquereurs: true,
    nbAlertesEnvoyees: 124,
    description: "Prix de lancement exceptionnel sur les F4 avec 8% de remise pour les 10 premiers acquéreurs.",
    conditionsBadge: "10 premiers",
  },
  {
    id: "o2",
    titre: "Remise spéciale CNL — Cité El Amal",
    type: "remise",
    projet: "Cité El Amal",
    reduction: 5,
    prixOriginal: 22000000,
    prixPromo: 20900000,
    dateDebut: "2026-03-15",
    dateFin: "2026-05-15",
    statut: "active",
    alerteAcquereurs: true,
    nbAlertesEnvoyees: 89,
    description: "Remise de 5% pour tout achat financé via le dispositif CNL.",
    conditionsBadge: "Financement CNL",
  },
  {
    id: "o3",
    titre: "Pack Investisseur — Tour Business Center",
    type: "pack",
    projet: "Tour Business Center Sétif",
    reduction: 12,
    prixOriginal: 45000000,
    prixPromo: 39600000,
    dateDebut: "2026-05-01",
    dateFin: "2026-08-31",
    statut: "planifiee",
    alerteAcquereurs: false,
    nbAlertesEnvoyees: 0,
    description: "Remise de 12% pour l'achat de 2 locaux ou plus dans la même tour.",
    conditionsBadge: "2 locaux min.",
  },
  {
    id: "o4",
    titre: "Promotion Ramadan — Résidence Annaba Bay",
    type: "remise",
    projet: "Résidence Annaba Bay",
    reduction: 6,
    prixOriginal: 38000000,
    prixPromo: 35720000,
    dateDebut: "2026-02-01",
    dateFin: "2026-03-31",
    statut: "expiree",
    alerteAcquereurs: true,
    nbAlertesEnvoyees: 201,
    description: "Offre de printemps à durée limitée sur les F4 vue mer.",
    conditionsBadge: "Limité",
  },
];

const TYPE_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  lancement: { label: "Offre lancement", color: "bg-[#C9A227]/10 text-[#C9A227]", icon: "ri-rocket-line" },
  remise: { label: "Remise temporaire", color: "bg-orange-50 text-orange-600", icon: "ri-percent-line" },
  alerte: { label: "Alerte acheteurs", color: "bg-red-50 text-red-600", icon: "ri-alarm-warning-line" },
  pack: { label: "Pack investisseur", color: "bg-emerald-50 text-emerald-600", icon: "ri-archive-2-line" },
};

const STATUT_LABELS: Record<string, { label: string; color: string; dot: string }> = {
  active: { label: "Active", color: "bg-green-100 text-green-700", dot: "bg-green-500" },
  planifiee: { label: "Planifiée", color: "bg-[#0A2342]/10 text-[#0A2342]", dot: "bg-[#0A2342]" },
  expiree: { label: "Expirée", color: "bg-gray-100 text-gray-500", dot: "bg-gray-400" },
  suspendue: { label: "Suspendue", color: "bg-red-100 text-red-600", dot: "bg-red-400" },
};

const PROJETS = ["Résidence Les Jasmin", "Cité El Amal", "Les Terrasses de Constantine", "Lotissement Ghazala", "Tour Business Center Sétif", "Résidence Annaba Bay"];

function formatDA(v: number) {
  if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace(/\.0$/, "")} MDA`;
  return `${(v / 1000).toFixed(0)} KDA`;
}

function daysLeft(dateFin: string) {
  const diff = new Date(dateFin).getTime() - Date.now();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

interface FormData {
  titre: string;
  type: string;
  projet: string;
  reduction: string;
  prixOriginal: string;
  dateDebut: string;
  dateFin: string;
  description: string;
  conditionsBadge: string;
  alerteAcquereurs: boolean;
}

const FORM_INIT: FormData = {
  titre: "",
  type: "remise",
  projet: PROJETS[0],
  reduction: "5",
  prixOriginal: "",
  dateDebut: "",
  dateFin: "",
  description: "",
  conditionsBadge: "",
  alerteAcquereurs: true,
};

export default function GestionPromotions() {
  const { t } = useTranslation();
  const [offres, setOffres] = useState<OffreSpeciale[]>(OFFRES_INIT);
  const [filtre, setFiltre] = useState<"toutes" | "active" | "planifiee" | "expiree">("toutes");
  const [showModal, setShowModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState<string | null>(null);
  const [alertSent, setAlertSent] = useState(false);
  const [form, setForm] = useState<FormData>(FORM_INIT);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtrees = offres.filter((o) => filtre === "toutes" || o.statut === filtre);

  const actives = offres.filter((o) => o.statut === "active").length;
  const planifiees = offres.filter((o) => o.statut === "planifiee").length;
  const expirees = offres.filter((o) => o.statut === "expiree").length;
  const totalAlertes = offres.reduce((acc, o) => acc + o.nbAlertesEnvoyees, 0);

  const toggleStatut = (id: string) => {
    setOffres((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (o.statut === "active") return { ...o, statut: "suspendue" };
        if (o.statut === "suspendue" || o.statut === "planifiee") return { ...o, statut: "active" };
        return o;
      })
    );
  };

  const handleSubmit = () => {
    if (!form.titre || !form.prixOriginal || !form.dateDebut || !form.dateFin) return;
    const prixOrig = parseFloat(form.prixOriginal) * 1000000;
    const red = parseFloat(form.reduction) / 100;
    const prixPromo = Math.round(prixOrig * (1 - red));
    const nouvelle: OffreSpeciale = {
      id: `o${Date.now()}`,
      titre: form.titre,
      type: form.type as OffreSpeciale["type"],
      projet: form.projet,
      reduction: parseFloat(form.reduction),
      prixOriginal: prixOrig,
      prixPromo,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      statut: new Date(form.dateDebut) > new Date() ? "planifiee" : "active",
      alerteAcquereurs: form.alerteAcquereurs,
      nbAlertesEnvoyees: 0,
      description: form.description,
      conditionsBadge: form.conditionsBadge,
    };
    setOffres((prev) => [nouvelle, ...prev]);
    setShowModal(false);
    setForm(FORM_INIT);
  };

  const sendAlert = (id: string) => {
    setOffres((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, nbAlertesEnvoyees: o.nbAlertesEnvoyees + Math.floor(40 + Math.random() * 80) } : o
      )
    );
    setAlertSent(true);
    setTimeout(() => {
      setAlertSent(false);
      setShowAlertModal(null);
    }, 2000);
  };

  const deleteOffre = (id: string) => {
    setOffres((prev) => prev.filter((o) => o.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">{t("promo.promotions.title")}</h2>
          <p className="text-sm text-gray-400 mt-1">{t("promo.promotions.subtitle")}</p>
        </div>
        <button
          onClick={() => { setShowModal(true); setForm(FORM_INIT); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-add-line" />
          </div>
          {t("promo.promotions.create")}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 reveal">
        {[
          { label: t("promo.promotions.kpi.active"), value: actives, icon: "ri-flashlight-line", color: "text-green-600", bg: "bg-green-50" },
          { label: t("promo.promotions.kpi.planned"), value: planifiees, icon: "ri-calendar-schedule-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: t("promo.promotions.kpi.expired"), value: expirees, icon: "ri-time-line", color: "text-gray-500", bg: "bg-gray-100" },
          { label: t("promo.promotions.kpi.alerts"), value: totalAlertes, icon: "ri-notification-3-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-4 border border-gray-100">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${k.bg} mb-3`}>
              <i className={`${k.icon} ${k.color} text-lg`} />
            </div>
            <p className="text-xl font-bold text-[#0A2342]">{k.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2 reveal">
        {[
          { key: "toutes", label: t("promo.promotions.filter.all") },
          { key: "active", label: t("promo.promotions.filter.active") },
          { key: "planifiee", label: t("promo.promotions.filter.planned") },
          { key: "expiree", label: t("promo.promotions.filter.expired") },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFiltre(f.key as typeof filtre)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              filtre === f.key
                ? "bg-[#0A2342] text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste offres */}
      <div className="space-y-4">
        {filtrees.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center reveal">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 bg-gray-100 rounded-xl">
              <i className="ri-coupon-3-line text-gray-400 text-2xl" />
            </div>
            <p className="text-gray-400 text-sm">{t("promo.promotions.empty")}</p>
          </div>
        )}

        {filtrees.map((offre) => {
          const typeInfo = TYPE_LABELS[offre.type];
          const statutInfo = STATUT_LABELS[offre.statut];
          const jours = daysLeft(offre.dateFin);
          const isExpiring = jours > 0 && jours <= 7 && offre.statut === "active";

          return (
            <div
              key={offre.id}
              className={`bg-white rounded-2xl border transition-all reveal ${
                offre.statut === "active"
                  ? "border-[#C9A227]/30"
                  : offre.statut === "planifiee"
                  ? "border-[#0A2342]/20"
                  : "border-gray-100 opacity-80"
              }`}
            >
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${typeInfo.color}`}>
                        <i className={typeInfo.icon} />
                        {typeInfo.label}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statutInfo.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statutInfo.dot} inline-block`} />
                        {statutInfo.label}
                      </span>
                      {offre.conditionsBadge && (
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                          {offre.conditionsBadge}
                        </span>
                      )}
                      {isExpiring && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-xs font-semibold animate-pulse">
                          <i className="ri-timer-flash-line" />
                          {t("promo.promotions.expiresIn")} {jours}j
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-[#0A2342] text-base mb-1">{offre.titre}</h3>
                    <p className="text-xs text-gray-500 mb-3">{offre.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <i className="ri-building-line text-[#C9A227]" />
                        {offre.projet}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-calendar-line text-[#C9A227]" />
                        {offre.dateDebut} → {offre.dateFin}
                      </span>
                      {offre.nbAlertesEnvoyees > 0 && (
                        <span className="flex items-center gap-1">
                          <i className="ri-notification-3-line text-[#C9A227]" />
                          {offre.nbAlertesEnvoyees} {t("promo.promotions.alertsSent")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <span className="text-xs line-through text-gray-400">{formatDA(offre.prixOriginal)}</span>
                        <span className="text-base font-bold text-[#C9A227]">-{offre.reduction}%</span>
                      </div>
                      <p className="text-lg font-bold text-[#0A2342]">{formatDA(offre.prixPromo)}</p>
                      <p className="text-xs text-green-600 font-semibold">
                        {t("promo.promotions.savings")} : {formatDA(offre.prixOriginal - offre.prixPromo)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {offre.statut !== "expiree" && (
                        <button
                          onClick={() => toggleStatut(offre.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            offre.statut === "active" || offre.statut === "planifiee"
                              ? "bg-orange-50 text-orange-600 hover:bg-orange-100"
                              : "bg-green-50 text-green-600 hover:bg-green-100"
                          }`}
                        >
                          {offre.statut === "active"
                            ? t("promo.promotions.suspend")
                            : offre.statut === "planifiee"
                            ? t("promo.promotions.activate")
                            : t("promo.promotions.reactivate")}
                        </button>
                      )}
                      <button
                        onClick={() => { setShowAlertModal(offre.id); setAlertSent(false); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-notification-3-line" />
                        {t("promo.promotions.alert")}
                      </button>
                      <button
                        onClick={() => setDeleteId(offre.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-400 transition-colors cursor-pointer"
                      >
                        <i className="ri-delete-bin-line text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {offre.statut !== "expiree" && (
                <div className="px-5 pb-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>{t("promo.promotions.duration")}</span>
                    {jours > 0 ? (
                      <span className={isExpiring ? "text-red-500 font-semibold" : ""}>{jours} {t("promo.promotions.days")}</span>
                    ) : (
                      <span className="text-red-500">{t("promo.promotions.expired")}</span>
                    )}
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all ${isExpiring ? "bg-red-400" : "bg-[#C9A227]"}`}
                      style={{
                        width: `${Math.min(100, Math.max(0, (jours / 90) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal création offre */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="font-bold text-[#0A2342]">{t("promo.promotions.modal.title")}</h3>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.offerTitle")} *</label>
                <input
                  type="text"
                  value={form.titre}
                  onChange={(e) => setForm((f) => ({ ...f, titre: e.target.value }))}
                  placeholder={t("promo.promotions.modal.offerTitlePlaceholder")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.type")}</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  >
                    <option value="remise">{t("promo.promotions.type.remise")}</option>
                    <option value="lancement">{t("promo.promotions.type.lancement")}</option>
                    <option value="pack">{t("promo.promotions.type.pack")}</option>
                    <option value="alerte">{t("promo.promotions.type.alerte")}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.project")}</label>
                  <select
                    value={form.projet}
                    onChange={(e) => setForm((f) => ({ ...f, projet: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  >
                    {PROJETS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.originalPrice")} *</label>
                  <input
                    type="number"
                    value={form.prixOriginal}
                    onChange={(e) => setForm((f) => ({ ...f, prixOriginal: e.target.value }))}
                    placeholder="Ex: 36"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.discount")} (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={form.reduction}
                    onChange={(e) => setForm((f) => ({ ...f, reduction: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>

              {form.prixOriginal && form.reduction && (
                <div className="bg-[#C9A227]/10 rounded-xl p-3 text-sm">
                  <span className="text-gray-600">{t("promo.promotions.modal.promoPrice")} : </span>
                  <strong className="text-[#C9A227]">
                    {formatDA(parseFloat(form.prixOriginal) * 1000000 * (1 - parseFloat(form.reduction) / 100))}
                  </strong>
                  <span className="text-gray-400 ml-2">
                    ({t("promo.promotions.savings")} : {formatDA(parseFloat(form.prixOriginal) * 1000000 * (parseFloat(form.reduction) / 100))})
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.startDate")} *</label>
                  <input
                    type="date"
                    value={form.dateDebut}
                    onChange={(e) => setForm((f) => ({ ...f, dateDebut: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.endDate")} *</label>
                  <input
                    type="date"
                    value={form.dateFin}
                    onChange={(e) => setForm((f) => ({ ...f, dateFin: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.description")}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  maxLength={500}
                  placeholder={t("promo.promotions.modal.descriptionPlaceholder")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{t("promo.promotions.modal.badgeConditions")}</label>
                <input
                  type="text"
                  value={form.conditionsBadge}
                  onChange={(e) => setForm((f) => ({ ...f, conditionsBadge: e.target.value }))}
                  placeholder={t("promo.promotions.modal.badgePlaceholder")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227]"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={form.alerteAcquereurs}
                    onChange={(e) => setForm((f) => ({ ...f, alerteAcquereurs: e.target.checked }))}
                    className="sr-only"
                  />
                  <div
                    className={`w-10 h-5 rounded-full transition-colors ${form.alerteAcquereurs ? "bg-[#C9A227]" : "bg-gray-200"}`}
                  >
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.alerteAcquereurs ? "translate-x-5" : ""}`} />
                  </div>
                </div>
                <span className="text-sm text-[#0A2342] font-medium">{t("promo.promotions.modal.alertBuyers")}</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 cursor-pointer"
                >
                  {t("promo.promotions.modal.cancel")}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!form.titre || !form.prixOriginal || !form.dateDebut || !form.dateFin}
                  className="flex-1 py-2.5 bg-[#C9A227] text-[#0A2342] rounded-xl text-sm font-bold hover:bg-[#b8911e] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  {t("promo.promotions.modal.submit")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal alerte acquéreurs */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            {alertSent ? (
              <div className="p-8 text-center">
                <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 bg-green-100 rounded-full">
                  <i className="ri-check-double-line text-green-600 text-2xl" />
                </div>
                <h3 className="font-bold text-[#0A2342] text-lg mb-2">{t("promo.promotions.alertModal.sent")}</h3>
                <p className="text-sm text-gray-500">{t("promo.promotions.alertModal.sentDesc")}</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <h3 className="font-bold text-[#0A2342]">{t("promo.promotions.alertModal.title")}</h3>
                  <button onClick={() => setShowAlertModal(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
                    <i className="ri-close-line text-gray-500" />
                  </button>
                </div>
                <div className="p-6">
                  {(() => {
                    const offre = offres.find((o) => o.id === showAlertModal);
                    if (!offre) return null;
                    return (
                      <>
                        <div className="bg-[#0A2342]/5 rounded-xl p-4 mb-5">
                          <p className="text-sm font-semibold text-[#0A2342] mb-1">{offre.titre}</p>
                          <p className="text-xs text-gray-500">{offre.projet} · {offre.reduction}% {t("promo.promotions.discount")}</p>
                        </div>
                        <p className="text-sm text-gray-600 mb-5">
                          {t("promo.promotions.alertModal.desc")} <strong className="text-[#0A2342]">40–80 {t("promo.promotions.alertModal.buyers")}</strong> {t("promo.promotions.alertModal.willBeAlerted")}.
                        </p>
                        <div className="flex gap-3">
                          <button onClick={() => setShowAlertModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 cursor-pointer">
                            {t("promo.promotions.modal.cancel")}
                          </button>
                          <button
                            onClick={() => sendAlert(offre.id)}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C9A227] text-[#0A2342] rounded-xl text-sm font-bold hover:bg-[#b8911e] cursor-pointer"
                          >
                            <i className="ri-notification-3-line" />
                            {t("promo.promotions.alertModal.send")}
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal suppression */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4 bg-red-50 rounded-full">
              <i className="ri-delete-bin-line text-red-500 text-2xl" />
            </div>
            <h3 className="font-bold text-[#0A2342] text-center mb-2">{t("promo.promotions.deleteConfirm.title")}</h3>
            <p className="text-sm text-gray-500 text-center mb-5">{t("promo.promotions.deleteConfirm.desc")}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 cursor-pointer">
                {t("promo.promotions.modal.cancel")}
              </button>
              <button onClick={() => deleteOffre(deleteId)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-bold hover:bg-red-600 cursor-pointer">
                {t("promo.promotions.deleteConfirm.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
