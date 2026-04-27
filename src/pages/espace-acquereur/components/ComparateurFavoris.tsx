import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets, type Bien } from "@/mocks/projets";

type BienAvecProjet = Bien & {
  projetNom: string;
  projetId: string;
  wilaya: string;
  commune: string;
  promoteur: string;
  avancement: number;
  gamme: string;
  datelivraison: string;
  image: string;
  conformiteCNL: boolean;
  conformiteLPA: boolean;
};

function formatPrix(n: number) {
  return `${(n / 1_000_000).toFixed(2)} M DA`;
}

function getPrixM2(b: BienAvecProjet) {
  if (!b.superficie) return "—";
  return `${Math.round(b.prix / b.superficie).toLocaleString()} DA/m²`;
}

const DISPO_CFG: Record<string, { bg: string; text: string; dot: string }> = {
  Disponible: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  Réservé: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400" },
  Vendu: { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-400" },
};

const TYPE_COLORS: Record<string, string> = {
  F1: "bg-sky-50 text-sky-700",
  F2: "bg-violet-50 text-violet-700",
  F3: "bg-teal-50 text-teal-700",
  F4: "bg-orange-50 text-orange-700",
  F5: "bg-pink-50 text-pink-700",
  Duplex: "bg-[#C9A227]/10 text-[#C9A227]",
  Villa: "bg-emerald-50 text-emerald-700",
  Local: "bg-gray-100 text-gray-600",
};

const tousBiens: BienAvecProjet[] = projets.flatMap((p) =>
  p.biens.map((b) => ({
    ...b,
    projetNom: p.nom,
    projetId: p.id,
    wilaya: p.wilaya,
    commune: p.commune,
    promoteur: p.promoteur,
    avancement: p.avancement,
    gamme: p.gamme,
    datelivraison: p.datelivraison,
    image: p.image,
    conformiteCNL: p.conformiteCNL,
    conformiteLPA: p.conformiteLPA,
  }))
);

// Simulate favoris — first 4 available biens
const favoris = tousBiens.filter((b) => b.disponibilite === "Disponible").slice(0, 6);

const CRITERES: {
  label: string;
  icon: string;
  getValue: (b: BienAvecProjet) => string | React.ReactElement;
  highlight?: (vals: BienAvecProjet[]) => string[];
}[] = [
  {
    label: "Type",
    icon: "ri-home-4-line",
    getValue: (b) => (
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${TYPE_COLORS[b.type] ?? "bg-gray-100 text-gray-600"}`}>
        {b.type}
      </span>
    ),
  },
  {
    label: "Superficie",
    icon: "ri-ruler-2-line",
    getValue: (b) => `${b.superficie} m²`,
    highlight: (vals) => {
      const max = Math.max(...vals.map((b) => b.superficie));
      return vals.filter((b) => b.superficie === max).map((b) => b.id);
    },
  },
  {
    label: "Prix total",
    icon: "ri-money-dollar-circle-line",
    getValue: (b) => <span className="font-bold text-[#C9A227]">{formatPrix(b.prix)}</span>,
    highlight: (vals) => {
      const min = Math.min(...vals.map((b) => b.prix));
      return vals.filter((b) => b.prix === min).map((b) => b.id);
    },
  },
  {
    label: "Prix / m²",
    icon: "ri-funds-line",
    getValue: (b) => getPrixM2(b),
    highlight: (vals) => {
      const min = Math.min(...vals.map((b) => (b.superficie > 0 ? b.prix / b.superficie : Infinity)));
      return vals.filter((b) => b.superficie > 0 && Math.round(b.prix / b.superficie) === Math.round(min)).map((b) => b.id);
    },
  },
  {
    label: "Étage",
    icon: "ri-building-line",
    getValue: (b) => (b.etage === 0 ? "RDC" : `Étage ${b.etage}`),
    highlight: (vals) => {
      const max = Math.max(...vals.map((b) => b.etage));
      return vals.filter((b) => b.etage === max).map((b) => b.id);
    },
  },
  {
    label: "Avancement",
    icon: "ri-progress-4-line",
    getValue: (b) => (
      <div className="flex items-center gap-2 w-full">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-1.5 rounded-full"
            style={{
              width: `${b.avancement}%`,
              background: b.avancement === 100 ? "#10b981" : "linear-gradient(90deg,#0A2342,#C9A227)",
            }}
          />
        </div>
        <span className="text-xs font-bold text-[#0A2342] shrink-0">{b.avancement}%</span>
      </div>
    ),
    highlight: (vals) => {
      const max = Math.max(...vals.map((b) => b.avancement));
      return vals.filter((b) => b.avancement === max).map((b) => b.id);
    },
  },
  {
    label: "Localisation",
    icon: "ri-map-pin-line",
    getValue: (b) => `${b.commune}, ${b.wilaya}`,
  },
  {
    label: "Gamme",
    icon: "ri-star-line",
    getValue: (b) => {
      const cfg: Record<string, string> = {
        "Haut standing": "bg-[#C9A227]/10 text-[#C9A227]",
        Promotionnel: "bg-teal-50 text-teal-700",
        Économique: "bg-gray-100 text-gray-600",
      };
      return (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg[b.gamme] ?? "bg-gray-100 text-gray-600"}`}>
          {b.gamme}
        </span>
      );
    },
  },
  {
    label: "Livraison",
    icon: "ri-calendar-check-line",
    getValue: (b) => <span className="text-xs text-gray-600">{b.datelivraison}</span>,
  },
  {
    label: "Éligibilité CNL",
    icon: "ri-shield-check-line",
    getValue: (b) =>
      b.conformiteCNL ? (
        <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold">
          <i className="ri-check-double-line" /> Éligible
        </span>
      ) : (
        <span className="flex items-center gap-1 text-gray-400 text-xs">
          <i className="ri-close-circle-line" /> Non éligible
        </span>
      ),
    highlight: (vals) => vals.filter((b) => b.conformiteCNL).map((b) => b.id),
  },
  {
    label: "Éligibilité LPA",
    icon: "ri-shield-star-line",
    getValue: (b) =>
      b.conformiteLPA ? (
        <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold">
          <i className="ri-check-double-line" /> Éligible
        </span>
      ) : (
        <span className="flex items-center gap-1 text-gray-400 text-xs">
          <i className="ri-close-circle-line" /> Non éligible
        </span>
      ),
    highlight: (vals) => vals.filter((b) => b.conformiteLPA).map((b) => b.id),
  },
  {
    label: "Disponibilité",
    icon: "ri-checkbox-circle-line",
    getValue: (b) => {
      const d = DISPO_CFG[b.disponibilite];
      return (
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${d.bg} ${d.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${d.dot}`} />
          {b.disponibilite}
        </span>
      );
    },
  },
];

function BienSelectorCard({
  bien,
  selected,
  onToggle,
}: {
  bien: BienAvecProjet;
  selected: boolean;
  onToggle: () => void;
}) {
  const dispo = DISPO_CFG[bien.disponibilite];
  return (
    <button
      onClick={onToggle}
      className={`w-full text-left rounded-xl border-2 transition-all cursor-pointer overflow-hidden ${
        selected ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 bg-white hover:border-gray-200"
      }`}
    >
      <div className="relative h-28 overflow-hidden">
        <img src={bien.image} alt={bien.projetNom} className="w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent" />
        {selected && (
          <div className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-[#C9A227]">
            <i className="ri-check-line text-[#0A2342] text-xs font-bold" />
          </div>
        )}
        <div className="absolute bottom-2 left-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[bien.type] ?? "bg-gray-100 text-gray-600"}`}>
            {bien.type}
          </span>
        </div>
      </div>
      <div className="p-3">
        <p className="text-xs font-bold text-[#0A2342] truncate">{bien.projetNom}</p>
        <p className="text-[10px] text-gray-400 truncate">{bien.commune}, {bien.wilaya}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs font-bold text-[#C9A227]">{formatPrix(bien.prix)}</span>
          <span className={`flex items-center gap-1 text-[10px] font-semibold ${dispo.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dispo.dot}`} />
            {bien.disponibilite}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function ComparateurFavoris() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>([favoris[0]?.id, favoris[1]?.id].filter(Boolean));
  const [nb, setNb] = useState<2 | 3>(2);

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= nb) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selectedBiens = selected.map((id) => favoris.find((b) => b.id === id)).filter(Boolean) as BienAvecProjet[];
  const canCompare = selectedBiens.length >= 2;

  const colClass = nb === 3 ? "grid-cols-[160px_1fr_1fr_1fr]" : "grid-cols-[160px_1fr_1fr]";

  return (
    <div className="space-y-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 reveal">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">{t("acq.comparateur.title")}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("acq.comparateur.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{t("acq.comparateur.columns")} :</span>
          {([2, 3] as const).map((n) => (
            <button
              key={n}
              onClick={() => { setNb(n); setSelected((prev) => prev.slice(0, n)); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                nb === n ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {n} {t("acq.comparateur.biens")}
            </button>
          ))}
          <Link
            to="/comparer-biens"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C9A227]/10 text-[#C9A227] hover:bg-[#C9A227]/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-external-link-line" />
            {t("acq.comparateur.fullView")}
          </Link>
        </div>
      </div>

      {/* Favoris selector */}
      <div className="reveal">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          {t("acq.comparateur.yourFavoris")} ({favoris.length}) — {t("acq.comparateur.selectUpTo")} {nb}
        </p>
        {favoris.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <i className="ri-heart-line text-3xl text-gray-300 block mb-2" />
            <p className="text-sm text-gray-400">{t("acq.comparateur.noFavoris")}</p>
            <Link to="/recherche" className="text-xs text-[#C9A227] hover:underline mt-1 block">
              {t("acq.comparateur.browse")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {favoris.map((b) => (
              <BienSelectorCard
                key={b.id}
                bien={b}
                selected={selected.includes(b.id)}
                onToggle={() => toggle(b.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Comparison table */}
      {!canCompare ? (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200 reveal">
          <div className="w-14 h-14 flex items-center justify-center mx-auto rounded-full bg-gray-100 mb-3">
            <i className="ri-layout-column-line text-2xl text-gray-300" />
          </div>
          <p className="text-sm font-semibold text-[#0A2342]">{t("acq.comparateur.selectAtLeast2")}</p>
          <p className="text-xs text-gray-400 mt-1">{t("acq.comparateur.clickToSelect")}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
          {/* Header row */}
          <div className={`grid ${colClass} border-b border-gray-200 bg-[#0A2342]/[0.03]`}>
            <div className="p-4 border-r border-gray-100">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("acq.comparateur.criteria")}</span>
            </div>
            {selectedBiens.map((b) => (
              <div key={b.id} className="p-4 border-r border-gray-100 last:border-r-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
                    <img src={b.image} alt={b.projetNom} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A2342] truncate">{b.type} — {b.reference}</p>
                    <p className="text-[10px] text-gray-400 truncate">{b.projetNom}</p>
                  </div>
                </div>
              </div>
            ))}
            {Array.from({ length: nb - selectedBiens.length }).map((_, i) => (
              <div key={`empty-${i}`} className="p-4 border-r border-gray-100 last:border-r-0 flex items-center justify-center">
                <span className="text-xs text-gray-300 italic">—</span>
              </div>
            ))}
          </div>

          {/* Criteria rows */}
          {CRITERES.map((row, i) => {
            const highlights = row.highlight ? row.highlight(selectedBiens) : [];
            return (
              <div
                key={row.label}
                className={`grid ${colClass} border-b border-gray-50 last:border-b-0 ${i % 2 === 0 ? "" : "bg-gray-50/40"}`}
              >
                <div className="p-4 border-r border-gray-100 flex items-center gap-2">
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <i className={`${row.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <span className="text-xs font-semibold text-gray-600 whitespace-nowrap">{row.label}</span>
                </div>
                {selectedBiens.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 border-r border-gray-100 last:border-r-0 flex items-center text-sm text-gray-700 ${
                      highlights.includes(b.id) ? "bg-[#C9A227]/8 font-semibold" : ""
                    }`}
                  >
                    <div className="flex items-center gap-1.5 w-full">
                      {highlights.includes(b.id) && (
                        <i className="ri-arrow-up-line text-emerald-500 text-xs shrink-0" />
                      )}
                      {row.getValue(b)}
                    </div>
                  </div>
                ))}
                {Array.from({ length: nb - selectedBiens.length }).map((_, i2) => (
                  <div key={`empty-val-${i2}`} className="p-4 border-r border-gray-100 last:border-r-0">
                    <span className="text-gray-200 text-sm">—</span>
                  </div>
                ))}
              </div>
            );
          })}

          {/* CTA row */}
          <div className={`grid ${colClass} border-t border-gray-200 bg-[#0A2342]/[0.02]`}>
            <div className="p-4 flex items-center">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("acq.comparateur.actions")}</span>
            </div>
            {selectedBiens.map((b) => (
              <div key={b.id} className="p-4 border-l border-gray-100 flex flex-col gap-2">
                <Link
                  to={`/projet/${b.projetId}`}
                  className="block text-center py-2 px-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t("acq.comparateur.viewProject")}
                </Link>
                {b.disponibilite === "Disponible" && (
                  <Link
                    to={`/projet/${b.projetId}`}
                    className="block text-center py-2 px-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t("acq.comparateur.reserve")}
                  </Link>
                )}
              </div>
            ))}
            {Array.from({ length: nb - selectedBiens.length }).map((_, i) => (
              <div key={`empty-cta-${i}`} className="p-4 border-l border-gray-100" />
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap reveal">
        <div className="flex items-center gap-1.5">
          <i className="ri-arrow-up-line text-emerald-500 text-xs" />
          <span>{t("acq.comparateur.legend.best")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[#C9A227]/10" />
          <span>{t("acq.comparateur.legend.highlighted")}</span>
        </div>
      </div>
    </div>
  );
}
