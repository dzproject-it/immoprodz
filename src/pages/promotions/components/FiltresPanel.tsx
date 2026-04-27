import { useTranslation } from "react-i18next";
import { wilayas } from "@/mocks/wilayas";

interface Filtres {
  wilaya: string;
  type: string;
  gamme: string;
  disponibilite: string;
  budgetMin: string;
  budgetMax: string;
  recherche: string;
  superficieMin: string;
  superficieMax: string;
  nbPieces: string;
}

interface FiltresPanelProps {
  filtres: Filtres;
  onChange: (key: keyof Filtres, value: string) => void;
  onReset: () => void;
  count: number;
}

const TYPES_PIECES = [
  { val: "", key: "promo.pieces.all" },
  { val: "F2", key: "promo.pieces.f2" },
  { val: "F3", key: "promo.pieces.f3" },
  { val: "F4", key: "promo.pieces.f4" },
  { val: "F5", key: "promo.pieces.f5" },
  { val: "Duplex", key: "promo.pieces.duplex" },
  { val: "Local", key: "promo.pieces.local" },
];

const TYPES_PROJET = [
  { val: "", key: "promo.filter.allTypes" },
  { val: "Résidence", key: "promo.type.residence" },
  { val: "Immeuble", key: "promo.type.immeuble" },
  { val: "Lotissement", key: "promo.type.lotissement" },
  { val: "Local commercial", key: "promo.type.local" },
];

const GAMMES = [
  { val: "", key: "promo.filter.allGammes" },
  { val: "Économique", key: "promo.gamme.economique" },
  { val: "Promotionnel", key: "promo.gamme.promotionnel" },
  { val: "Haut standing", key: "promo.gamme.hautstanding" },
];

const DISPONIBILITES = [
  { val: "", key: "promo.filter.allAvailability", color: "bg-gray-400" },
  { val: "Disponible", key: "promo.dispo.disponible", color: "bg-green-500" },
  { val: "Réservé", key: "promo.dispo.reserve", color: "bg-orange-400" },
  { val: "Vendu", key: "promo.dispo.vendu", color: "bg-red-500" },
];

export default function FiltresPanel({ filtres, onChange, onReset, count }: FiltresPanelProps) {
  const { t } = useTranslation();
  const activeCount = Object.entries(filtres).filter(([, v]) => v !== "").length;

  return (
    <aside className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-24 h-fit">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <h3 className="text-[#0A2342] font-bold text-base">{t("promo.filter.title")}</h3>
          {activeCount > 0 && (
            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-[#C9A227] text-[#0A2342] text-xs font-bold">
              {activeCount}
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          className="text-xs text-[#C9A227] hover:underline cursor-pointer whitespace-nowrap flex items-center gap-1"
        >
          <i className="ri-refresh-line" />
          {t("promo.filter.reset")}
        </button>
      </div>

      {/* Résultats */}
      <div className="bg-[#0A2342]/5 rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
        <div className="w-4 h-4 flex items-center justify-center">
          <i className="ri-building-2-line text-[#0A2342] text-sm" />
        </div>
        <p className="text-[#0A2342] text-sm font-semibold">
          {count} {t("promo.page.count")}
        </p>
      </div>

      {/* Recherche */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.search")}
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
            <i className="ri-search-line text-gray-400 text-sm" />
          </div>
          <input
            type="text"
            value={filtres.recherche}
            onChange={(e) => onChange("recherche", e.target.value)}
            placeholder={t("promo.filter.search")}
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors"
          />
        </div>
      </div>

      {/* Wilaya */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.wilaya")}
        </label>
        <select
          value={filtres.wilaya}
          onChange={(e) => onChange("wilaya", e.target.value)}
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors bg-white cursor-pointer"
        >
          <option value="">{t("promo.filter.allWilayas")}</option>
          {wilayas.map((w) => (
            <option key={w.code} value={w.nom}>
              {w.code} – {w.nom}
            </option>
          ))}
        </select>
      </div>

      {/* Type de projet */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.type")}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TYPES_PROJET.map((tp) => (
            <button
              key={tp.val}
              onClick={() => onChange("type", tp.val)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filtres.type === tp.val
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t(tp.key as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Nombre de pièces */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.rooms")}
        </label>
        <div className="flex flex-wrap gap-2">
          {TYPES_PIECES.map((p) => (
            <button
              key={p.val}
              onClick={() => onChange("nbPieces", p.val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filtres.nbPieces === p.val
                  ? "bg-[#C9A227] text-[#0A2342]"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {t(p.key as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Superficie */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.area")}
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={filtres.superficieMin}
            onChange={(e) => onChange("superficieMin", e.target.value)}
            placeholder="Min"
            min="0"
            className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors"
          />
          <span className="text-gray-300 text-xs shrink-0">—</span>
          <input
            type="number"
            value={filtres.superficieMax}
            onChange={(e) => onChange("superficieMax", e.target.value)}
            placeholder="Max"
            min="0"
            className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: "< 80m²", min: "", max: "80" },
            { label: "80–120m²", min: "80", max: "120" },
            { label: "120–180m²", min: "120", max: "180" },
            { label: "> 180m²", min: "180", max: "" },
          ].map((s) => (
            <button
              key={s.label}
              onClick={() => { onChange("superficieMin", s.min); onChange("superficieMax", s.max); }}
              className={`px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap ${
                filtres.superficieMin === s.min && filtres.superficieMax === s.max
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gamme */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.gamme")}
        </label>
        <div className="space-y-2">
          {GAMMES.map((g) => (
            <button
              key={g.val}
              onClick={() => onChange("gamme", g.val)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                filtres.gamme === g.val
                  ? "bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <div className={`w-3 h-3 rounded-full border-2 flex items-center justify-center ${filtres.gamme === g.val ? "border-[#C9A227]" : "border-gray-300"}`}>
                {filtres.gamme === g.val && <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227]" />}
              </div>
              {t(g.key as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Disponibilité */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.availability")}
        </label>
        <div className="space-y-2">
          {DISPONIBILITES.map((d) => (
            <button
              key={d.val}
              onClick={() => onChange("disponibilite", d.val)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                filtres.disponibilite === d.val
                  ? "bg-gray-50 font-semibold text-[#0A2342]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${d.color}`} />
              {t(d.key as any)}
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div className="mb-2">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t("promo.filter.budget")}
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={filtres.budgetMin}
            onChange={(e) => onChange("budgetMin", e.target.value)}
            placeholder="Min"
            className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors"
          />
          <span className="text-gray-300 text-xs shrink-0">—</span>
          <input
            type="number"
            value={filtres.budgetMax}
            onChange={(e) => onChange("budgetMax", e.target.value)}
            placeholder="Max"
            className="w-1/2 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] transition-colors"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: "< 15M", min: "", max: "15000000" },
            { label: "15–30M", min: "15000000", max: "30000000" },
            { label: "30–60M", min: "30000000", max: "60000000" },
            { label: "> 60M", min: "60000000", max: "" },
          ].map((s) => (
            <button
              key={s.label}
              onClick={() => { onChange("budgetMin", s.min); onChange("budgetMax", s.max); }}
              className={`px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap ${
                filtres.budgetMin === s.min && filtres.budgetMax === s.max
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
