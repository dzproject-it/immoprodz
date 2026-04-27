import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { projets, type Projet } from "@/mocks/projets";

type FormData = {
  nom: string;
  type: string;
  gamme: string;
  wilaya: string;
  commune: string;
  description: string;
  avancement: number;
  datelivraison: string;
  nbEtages: number;
  nbAppartements: number;
  nbLocaux: number;
  nbParkings: number;
  ascenseur: boolean;
  conformiteCNL: boolean;
  conformiteLPA: boolean;
};

const emptyForm: FormData = {
  nom: "",
  type: "",
  gamme: "",
  wilaya: "",
  commune: "",
  description: "",
  avancement: 0,
  datelivraison: "",
  nbEtages: 0,
  nbAppartements: 0,
  nbLocaux: 0,
  nbParkings: 0,
  ascenseur: false,
  conformiteCNL: false,
  conformiteLPA: false,
};

function projetToForm(p: Projet): FormData {
  return {
    nom: p.nom,
    type: p.type,
    gamme: p.gamme,
    wilaya: p.wilaya,
    commune: p.commune,
    description: p.description,
    avancement: p.avancement,
    datelivraison: p.datelivraison,
    nbEtages: p.nbEtages,
    nbAppartements: p.nbAppartements,
    nbLocaux: p.nbLocaux,
    nbParkings: p.nbParkings,
    ascenseur: p.ascenseur,
    conformiteCNL: p.conformiteCNL,
    conformiteLPA: p.conformiteLPA,
  };
}

const techFields = [
  { field: "nbEtages" as const, label: "Étages", icon: "ri-building-line" },
  { field: "nbAppartements" as const, label: "Appartements", icon: "ri-home-4-line" },
  { field: "nbLocaux" as const, label: "Locaux", icon: "ri-store-2-line" },
  { field: "nbParkings" as const, label: "Parkings", icon: "ri-car-line" },
];

const optionFields = [
  { field: "ascenseur" as const, label: "Ascenseur", icon: "ri-arrow-up-down-line" },
  { field: "conformiteCNL" as const, label: "CNL", icon: "ri-shield-check-line" },
  { field: "conformiteLPA" as const, label: "LPA", icon: "ri-shield-check-line" },
];

export default function GestionProjets() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProjet, setEditingProjet] = useState<Projet | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filtered = projets.filter(
    (p) =>
      p.nom.toLowerCase().includes(search.toLowerCase()) ||
      p.wilaya.toLowerCase().includes(search.toLowerCase())
  );

  const statutColor = (av: number) => {
    if (av === 100) return "bg-emerald-100 text-emerald-700";
    if (av >= 70) return "bg-[#C9A227]/15 text-[#a07e1e]";
    return "bg-blue-50 text-blue-700";
  };

  const statutLabel = (av: number) => {
    if (av === 100) return t("promo.projets.statut.livre");
    if (av >= 70) return t("promo.projets.statut.enCours");
    return t("promo.projets.statut.demarrage");
  };

  const openAdd = () => {
    setEditingProjet(null);
    setFormData(emptyForm);
    setSaved(false);
    setShowForm(true);
  };

  const openEdit = (p: Projet) => {
    setEditingProjet(p);
    setFormData(projetToForm(p));
    setSaved(false);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProjet(null);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      closeForm();
    }, 1400);
  };

  const handleChange = (
    field: keyof FormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2
            className="text-xl font-bold text-[#0A2342]"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            {t("promo.projets.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {projets.length} {t("promo.projets.count")}
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] rounded-lg text-[#0A2342] font-semibold text-sm whitespace-nowrap cursor-pointer transition-colors"
        >
          <i className="ri-add-line" />
          {t("promo.projets.new")}
        </button>
      </div>

      {/* Search */}
      <div className="relative reveal delay-100">
        <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("promo.projets.search")}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden reveal delay-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5F5F5] border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.projet")}
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.location")}
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.type")}
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.avancement")}
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.biens")}
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("promo.projets.col.statut")}
                </th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-gray-50/60 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.nom}
                        className="w-10 h-10 rounded-lg object-cover object-top shrink-0"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#0A2342]">
                          {p.nom}
                        </p>
                        <p className="text-xs text-gray-400">{p.promoteur}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-gray-700">{p.wilaya}</p>
                    <p className="text-xs text-gray-400">{p.commune}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-[#0A2342]/8 text-[#0A2342] font-medium whitespace-nowrap">
                      {p.type}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-100 rounded-full h-1.5">
                        <div
                          className="bg-[#C9A227] h-1.5 rounded-full"
                          style={{ width: `${p.avancement}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600">
                        {p.avancement}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-[#0A2342] font-semibold">
                      {p.biens.length}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${statutColor(p.avancement)}`}
                    >
                      {statutLabel(p.avancement)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        title="Modifier le projet"
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#C9A227]/15 text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
                      >
                        <i className="ri-pencil-line text-sm" />
                      </button>
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-500 transition-colors cursor-pointer">
                        <i className="ri-delete-bin-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit project modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-8 pt-7 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#C9A227]/15">
                  <i
                    className={`${
                      editingProjet ? "ri-pencil-line" : "ri-add-line"
                    } text-[#C9A227]`}
                  />
                </div>
                <div>
                  <h3
                    className="text-base font-bold text-[#0A2342]"
                    style={{ fontFamily: "'Poppins', sans-serif" }}
                  >
                    {editingProjet
                      ? `${t("promo.projets.form.edit")} ${editingProjet.nom}`
                      : t("promo.projets.form.add")}
                  </h3>
                  {editingProjet && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {editingProjet.wilaya} – {editingProjet.commune}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={closeForm}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto px-8 py-6 space-y-5 flex-1">
              {/* Nom */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("promo.projets.form.nom")}
                </label>
                <input
                  value={formData.nom}
                  onChange={(e) => handleChange("nom", e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none"
                  placeholder={t("promo.projets.form.nomPlaceholder")}
                />
              </div>

              {/* Type + Gamme */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.type")}
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleChange("type", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none cursor-pointer"
                  >
                    <option value="">{t("promo.projets.form.select")}</option>
                    <option>Résidence</option>
                    <option>Immeuble</option>
                    <option>Lotissement</option>
                    <option>Local commercial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.gamme")}
                  </label>
                  <select
                    value={formData.gamme}
                    onChange={(e) => handleChange("gamme", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none cursor-pointer"
                  >
                    <option value="">{t("promo.projets.form.select")}</option>
                    <option>Économique</option>
                    <option>Promotionnel</option>
                    <option>Haut standing</option>
                  </select>
                </div>
              </div>

              {/* Wilaya + Commune */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.wilaya")}
                  </label>
                  <input
                    value={formData.wilaya}
                    onChange={(e) => handleChange("wilaya", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none"
                    placeholder="Ex: Alger"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.commune")}
                  </label>
                  <input
                    value={formData.commune}
                    onChange={(e) => handleChange("commune", e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none"
                    placeholder="Ex: Hydra"
                  />
                </div>
              </div>

              {/* Avancement + Date livraison */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.avancement")}{" "}
                    <span className="text-[#C9A227] font-bold">
                      {formData.avancement}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={formData.avancement}
                    onChange={(e) =>
                      handleChange("avancement", Number(e.target.value))
                    }
                    className="w-full accent-[#C9A227] cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    {t("promo.projets.form.livraison")}
                  </label>
                  <input
                    value={formData.datelivraison}
                    onChange={(e) =>
                      handleChange("datelivraison", e.target.value)
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none"
                    placeholder={t("promo.projets.form.livraisonPlaceholder")}
                  />
                </div>
              </div>

              {/* Technical specs */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">
                  {t("promo.projets.form.specs")}
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {techFields.map(({ field, label, icon }) => (
                    <div
                      key={field}
                      className="bg-[#F5F5F5] rounded-lg p-3 text-center"
                    >
                      <i className={`${icon} text-[#C9A227] text-lg`} />
                      <input
                        type="number"
                        min={0}
                        value={formData[field] as number}
                        onChange={(e) =>
                          handleChange(field, Number(e.target.value))
                        }
                        className="block w-full text-center text-sm font-bold text-[#0A2342] bg-transparent border-b border-gray-300 focus:border-[#C9A227] focus:outline-none mt-1 pb-0.5"
                      />
                      <p className="text-xs text-gray-400 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">
                  {t("promo.projets.form.options")}
                </label>
                <div className="flex flex-wrap gap-3">
                  {optionFields.map(({ field, label, icon }) => (
                    <button
                      key={field}
                      type="button"
                      onClick={() => handleChange(field, !formData[field])}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        formData[field]
                          ? "bg-[#0A2342] border-[#0A2342] text-white"
                          : "border-gray-200 text-gray-500 hover:border-[#C9A227]"
                      }`}
                    >
                      <i className={icon} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  {t("promo.projets.form.description")}
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  maxLength={500}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none resize-none"
                  rows={3}
                  placeholder={t("promo.projets.form.descPlaceholder")}
                />
                <p className="text-xs text-gray-400 text-right mt-1">
                  {formData.description.length}/500
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-gray-100">
              {saved ? (
                <div className="flex items-center justify-center gap-2 py-3 bg-emerald-50 rounded-lg text-emerald-700 text-sm font-semibold">
                  <i className="ri-check-double-line text-lg" />
                  {editingProjet
                    ? t("promo.projets.form.saved")
                    : t("promo.projets.form.created")}
                </div>
              ) : (
                <div className="flex gap-3">
                  <button
                    onClick={closeForm}
                    className="flex-1 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {t("promo.projets.form.cancel")}
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex-1 py-3 bg-[#C9A227] hover:bg-[#b8911e] rounded-lg text-sm font-bold text-[#0A2342] cursor-pointer whitespace-nowrap transition-colors flex items-center justify-center gap-2"
                  >
                    <i
                      className={
                        editingProjet ? "ri-save-line" : "ri-add-circle-line"
                      }
                    />
                    {editingProjet
                      ? t("promo.projets.form.save")
                      : t("promo.projets.form.create")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
