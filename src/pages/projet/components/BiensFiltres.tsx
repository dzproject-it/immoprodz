import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";

interface BiensFiltresProps {
  biens: Bien[];
  onReserver: (bien: Bien) => void;
  onDemanderVisite: (bien: Bien) => void;
}

const DISPO_COLORS: Record<string, string> = {
  Disponible: "bg-emerald-100 text-emerald-700",
  Réservé: "bg-amber-100 text-amber-700",
  Vendu: "bg-gray-100 text-gray-500",
};

const DISPO_KEY_MAP: Record<string, string> = {
  "Disponible": "promo.dispo.disponible",
  "Réservé": "promo.dispo.reserve",
  "Vendu": "promo.dispo.vendu",
};

type SortKey = "prix_asc" | "prix_desc" | "superficie_asc" | "superficie_desc" | "default";

export default function BiensFiltres({ biens, onReserver, onDemanderVisite }: BiensFiltresProps) {
  const { t } = useTranslation();
  const [typeFiltre, setTypeFiltre] = useState<string>("");
  const [dispoFiltre, setDispoFiltre] = useState<string>("");
  const [sortKey, setSortKey] = useState<SortKey>("default");
  const [prixMax, setPrixMax] = useState<number>(0);

  const types = useMemo(() => Array.from(new Set(biens.map((b) => b.type))), [biens]);
  const maxPrixGlobal = useMemo(() => Math.max(...biens.map((b) => b.prix)), [biens]);

  const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "default", label: t("projet.biens.sort.default") },
    { value: "prix_asc", label: t("projet.biens.sort.priceAsc") },
    { value: "prix_desc", label: t("projet.biens.sort.priceDesc") },
    { value: "superficie_asc", label: t("projet.biens.sort.areaAsc") },
    { value: "superficie_desc", label: t("projet.biens.sort.areaDesc") },
  ];

  const filtered = useMemo(() => {
    let list = [...biens];
    if (typeFiltre) list = list.filter((b) => b.type === typeFiltre);
    if (dispoFiltre) list = list.filter((b) => b.disponibilite === dispoFiltre);
    if (prixMax > 0) list = list.filter((b) => b.prix <= prixMax);
    switch (sortKey) {
      case "prix_asc": list.sort((a, b) => a.prix - b.prix); break;
      case "prix_desc": list.sort((a, b) => b.prix - a.prix); break;
      case "superficie_asc": list.sort((a, b) => a.superficie - b.superficie); break;
      case "superficie_desc": list.sort((a, b) => b.superficie - a.superficie); break;
    }
    return list;
  }, [biens, typeFiltre, dispoFiltre, sortKey, prixMax]);

  const disponibles = filtered.filter((b) => b.disponibilite === "Disponible").length;

  const resetFiltres = () => {
    setTypeFiltre("");
    setDispoFiltre("");
    setSortKey("default");
    setPrixMax(0);
  };

  const hasFiltres = typeFiltre || dispoFiltre || sortKey !== "default" || prixMax > 0;

  return (
    <div className="space-y-5">
      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-3">
        {(["Disponible", "Réservé", "Vendu"] as const).map((d) => {
          const count = biens.filter((b) => b.disponibilite === d).length;
          return (
            <button
              key={d}
              onClick={() => setDispoFiltre((prev) => prev === d ? "" : d)}
              className={`rounded-xl p-3 border text-center transition-all cursor-pointer ${dispoFiltre === d ? "border-[#C9A227] bg-[#C9A227]/5" : "bg-[#F8F8F8] border-transparent hover:border-gray-200"}`}
            >
              <p className={`text-xl font-bold ${d === "Disponible" ? "text-emerald-600" : d === "Réservé" ? "text-amber-600" : "text-gray-400"}`}>{count}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">{t(DISPO_KEY_MAP[d] as any)}</p>
            </button>
          );
        })}
      </div>

      {/* Barre de filtres */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setTypeFiltre("")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${typeFiltre === "" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
          >
            {t("projet.biens.all")} ({biens.length})
          </button>
          {types.map((tp) => (
            <button
              key={tp}
              onClick={() => setTypeFiltre((prev) => prev === tp ? "" : tp)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${typeFiltre === tp ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              {tp} ({biens.filter((b) => b.type === tp).length})
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:border-[#C9A227] focus:outline-none cursor-pointer bg-white"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {hasFiltres && (
            <button
              onClick={resetFiltres}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 text-gray-500 hover:bg-gray-200 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
            >
              <i className="ri-refresh-line" />
              {t("projet.biens.reset")}
            </button>
          )}
        </div>
      </div>

      {/* Filtre prix slider */}
      {maxPrixGlobal > 0 && (
        <div className="bg-[#F8F8F8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-price-tag-2-line text-[#C9A227] text-sm" />
            </div>
            <span className="text-xs font-semibold text-gray-600">{t("projet.biens.budgetMax")} :</span>
            <span className="text-xs font-bold text-[#0A2342]">
              {prixMax > 0 ? `${(prixMax / 1_000_000).toFixed(1)} M DA` : t("projet.biens.unlimited")}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={maxPrixGlobal}
            step={500000}
            value={prixMax === 0 ? maxPrixGlobal : prixMax}
            onChange={(e) => {
              const v = Number(e.target.value);
              setPrixMax(v >= maxPrixGlobal ? 0 : v);
            }}
            className="flex-1 accent-[#C9A227] cursor-pointer"
          />
          <span className="text-xs text-gray-400 shrink-0">{(maxPrixGlobal / 1_000_000).toFixed(0)} M</span>
        </div>
      )}

      {/* Résultats count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">
          <span className="font-semibold text-[#0A2342]">{filtered.length}</span>{" "}
          {filtered.length > 1 ? t("projet.biens.countPlural") : t("projet.biens.count")}
          {hasFiltres ? ` ${t("projet.biens.matchFilters")}` : ` ${t("projet.biens.total")}`}
          {disponibles > 0 && (
            <span className="text-emerald-600 font-semibold">
              {" "}· {disponibles} {disponibles > 1 ? t("projet.biens.availablePlural") : t("projet.biens.available")}
            </span>
          )}
        </p>
      </div>

      {/* Table Desktop */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-[#0A2342] text-white">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold">{t("projet.biens.col.ref")}</th>
              <th className="px-4 py-3 text-left text-xs font-semibold">{t("projet.biens.col.type")}</th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold cursor-pointer hover:bg-[#0d2d54] transition-colors"
                onClick={() => setSortKey((k) => k === "superficie_asc" ? "superficie_desc" : "superficie_asc")}
              >
                <span className="flex items-center gap-1">
                  {t("projet.biens.col.area")}
                  <i className={sortKey === "superficie_asc" ? "ri-arrow-up-s-line" : sortKey === "superficie_desc" ? "ri-arrow-down-s-line" : "ri-arrow-up-down-line opacity-50"} />
                </span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold">{t("projet.biens.col.floor")}</th>
              <th
                className="px-4 py-3 text-left text-xs font-semibold cursor-pointer hover:bg-[#0d2d54] transition-colors"
                onClick={() => setSortKey((k) => k === "prix_asc" ? "prix_desc" : "prix_asc")}
              >
                <span className="flex items-center gap-1">
                  {t("projet.biens.col.price")}
                  <i className={sortKey === "prix_asc" ? "ri-arrow-up-s-line" : sortKey === "prix_desc" ? "ri-arrow-down-s-line" : "ri-arrow-up-down-line opacity-50"} />
                </span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold">{t("projet.biens.col.dispo")}</th>
              <th className="px-4 py-3 text-left text-xs font-semibold">{t("projet.biens.col.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400 text-sm">
                  {t("projet.biens.noMatch")}
                </td>
              </tr>
            )}
            {filtered.map((bien, i) => (
              <tr
                key={bien.id}
                className={`border-t border-gray-50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
              >
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{bien.reference}</td>
                <td className="px-4 py-3 font-semibold text-[#0A2342]">{bien.type}</td>
                <td className="px-4 py-3 text-gray-600">{bien.superficie} m²</td>
                <td className="px-4 py-3 text-gray-600">
                  {bien.etage === 0 ? t("projet.biens.rdc") : `${t("projet.biens.floor")} ${bien.etage}`}
                </td>
                <td className="px-4 py-3 font-bold text-[#0A2342]">{formatPrix(bien.prix)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${DISPO_COLORS[bien.disponibilite]}`}>
                    {t(DISPO_KEY_MAP[bien.disponibilite] as any)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {bien.disponibilite === "Disponible" ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onDemanderVisite(bien)}
                        className="px-3 py-1.5 text-xs font-semibold border border-[#0A2342] text-[#0A2342] rounded-lg hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t("projet.biens.action.visit")}
                      </button>
                      <button
                        onClick={() => onReserver(bien)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#C9A227] text-[#0A2342] rounded-lg hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t("projet.biens.action.reserve")}
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards Mobile */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">{t("projet.biens.noMatch")}</p>
        )}
        {filtered.map((bien) => (
          <div key={bien.id} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="font-bold text-[#0A2342] text-base">{bien.type}</span>
                <p className="text-xs text-gray-400 font-mono mt-0.5">{bien.reference}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${DISPO_COLORS[bien.disponibilite]}`}>
                {t(DISPO_KEY_MAP[bien.disponibilite] as any)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3 text-center">
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">{t("projet.biens.col.area")}</p>
                <p className="text-sm font-semibold text-[#0A2342]">{bien.superficie} m²</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">{t("projet.biens.col.floor")}</p>
                <p className="text-sm font-semibold text-[#0A2342]">
                  {bien.etage === 0 ? t("projet.biens.rdc") : bien.etage}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">{t("projet.biens.col.price")}</p>
                <p className="text-sm font-semibold text-[#C9A227]">{formatPrix(bien.prix)}</p>
              </div>
            </div>
            {bien.disponibilite === "Disponible" && (
              <div className="flex gap-2">
                <button
                  onClick={() => onDemanderVisite(bien)}
                  className="flex-1 py-2 text-xs font-semibold border border-[#0A2342] text-[#0A2342] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {t("projet.biens.action.visitFull")}
                </button>
                <button
                  onClick={() => onReserver(bien)}
                  className="flex-1 py-2 text-xs font-semibold bg-[#C9A227] text-[#0A2342] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {t("projet.biens.action.reserve")}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
