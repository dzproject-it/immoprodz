import React from "react";
import { Link } from "react-router-dom";
import { type Projet } from "@/mocks/projets";

type BienAvecProjet = {
  id: string; type: string; superficie: number; prix: number;
  disponibilite: "Disponible" | "Réservé" | "Vendu";
  etage: number; reference: string;
  projetNom: string; projetId: string; wilaya: string; commune: string;
  promoteur: string; avancement: number; gamme: string;
  datelivraison: string; image: string;
  conformiteCNL: boolean; conformiteLPA: boolean;
  ascenseur: boolean; nbParkings: number; nbEtages: number;
  superficie_projet: number;
};

interface Props {
  slots: (BienAvecProjet | null)[];
  nb: 2 | 3;
  onAdd: (idx: number) => void;
  onRemove: (idx: number) => void;
}

const DISPO_CFG: Record<string, { bg: string; text: string; dot: string }> = {
  "Disponible": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  "Réservé": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400" },
  "Vendu": { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-400" },
};

const TYPE_COLORS: Record<string, string> = {
  "F1": "bg-sky-50 text-sky-700", "F2": "bg-violet-50 text-violet-700",
  "F3": "bg-teal-50 text-teal-700", "F4": "bg-orange-50 text-orange-700",
  "F5": "bg-pink-50 text-pink-700", "Duplex": "bg-[#C9A227]/10 text-[#C9A227]",
  "Villa": "bg-emerald-50 text-emerald-700", "Local": "bg-gray-100 text-gray-600",
};

function formatPrix(n: number) { return `${(n / 1_000_000).toFixed(2)} M DA`; }
function getPrixM2(b: BienAvecProjet) {
  if (!b.superficie) return "—";
  return `${Math.round(b.prix / b.superficie).toLocaleString()} DA/m²`;
}

function computeScore(b: BienAvecProjet): number {
  let score = 0;
  if (b.disponibilite === "Disponible") score += 25;
  if (b.conformiteCNL) score += 15;
  if (b.conformiteLPA) score += 15;
  if (b.ascenseur) score += 10;
  if (b.nbParkings > 0) score += 10;
  score += Math.min(b.avancement / 100 * 15, 15);
  const prixM2 = b.superficie > 0 ? b.prix / b.superficie : 999999;
  if (prixM2 < 150000) score += 10;
  else if (prixM2 < 250000) score += 5;
  return Math.min(Math.round(score), 100);
}

function ScoreRing({ score }: { score: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 70 ? "#10B981" : score >= 50 ? "#C9A227" : "#F43F5E";
  return (
    <div className="relative w-14 h-14 flex items-center justify-center">
      <svg width="56" height="56" className="-rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#f3f4f6" strokeWidth="4" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      </svg>
      <span className="absolute text-xs font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

type RowDef = {
  label: string; icon: string; group?: string;
  getValue: (b: BienAvecProjet) => string | React.ReactElement;
  highlight?: (vals: BienAvecProjet[]) => string[];
};

const ROWS: RowDef[] = [
  // Financier
  { label: "Prix total", icon: "ri-money-dollar-circle-line", group: "Financier",
    getValue: (b) => <span className="font-bold text-[#C9A227]">{formatPrix(b.prix)}</span>,
    highlight: (vals) => { const min = Math.min(...vals.map((b) => b.prix)); return vals.filter((b) => b.prix === min).map((b) => b.id); } },
  { label: "Prix / m²", icon: "ri-funds-line", group: "Financier",
    getValue: (b) => getPrixM2(b),
    highlight: (vals) => { const min = Math.min(...vals.map((b) => b.superficie > 0 ? b.prix / b.superficie : Infinity)); return vals.filter((b) => b.superficie > 0 && Math.round(b.prix / b.superficie) === Math.round(min)).map((b) => b.id); } },
  { label: "Éligibilité CNL", icon: "ri-shield-check-line", group: "Financier",
    getValue: (b) => b.conformiteCNL
      ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-double-line" /> Éligible</span>
      : <span className="flex items-center gap-1 text-gray-400 text-xs"><i className="ri-close-circle-line" /> Non éligible</span>,
    highlight: (vals) => vals.filter((b) => b.conformiteCNL).map((b) => b.id) },
  { label: "Éligibilité LPA", icon: "ri-shield-star-line", group: "Financier",
    getValue: (b) => b.conformiteLPA
      ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-double-line" /> Éligible</span>
      : <span className="flex items-center gap-1 text-gray-400 text-xs"><i className="ri-close-circle-line" /> Non éligible</span>,
    highlight: (vals) => vals.filter((b) => b.conformiteLPA).map((b) => b.id) },
  // Bien
  { label: "Type", icon: "ri-home-4-line", group: "Bien",
    getValue: (b) => <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${TYPE_COLORS[b.type] ?? "bg-gray-100 text-gray-600"}`}>{b.type}</span> },
  { label: "Superficie", icon: "ri-ruler-2-line", group: "Bien",
    getValue: (b) => `${b.superficie} m²`,
    highlight: (vals) => { const max = Math.max(...vals.map((b) => b.superficie)); return vals.filter((b) => b.superficie === max).map((b) => b.id); } },
  { label: "Étage", icon: "ri-building-line", group: "Bien",
    getValue: (b) => b.etage === 0 ? "RDC" : `Étage ${b.etage}`,
    highlight: (vals) => { const max = Math.max(...vals.map((b) => b.etage)); return vals.filter((b) => b.etage === max).map((b) => b.id); } },
  { label: "Disponibilité", icon: "ri-checkbox-circle-line", group: "Bien",
    getValue: (b) => { const d = DISPO_CFG[b.disponibilite]; return <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${d.bg} ${d.text}`}><span className={`w-1.5 h-1.5 rounded-full ${d.dot}`} />{b.disponibilite}</span>; },
    highlight: (vals) => vals.filter((b) => b.disponibilite === "Disponible").map((b) => b.id) },
  // Projet
  { label: "Projet", icon: "ri-building-2-line", group: "Projet",
    getValue: (b) => <span className="text-xs font-medium text-gray-700">{b.projetNom}</span> },
  { label: "Localisation", icon: "ri-map-pin-line", group: "Projet",
    getValue: (b) => `${b.commune}, ${b.wilaya}` },
  { label: "Gamme", icon: "ri-star-line", group: "Projet",
    getValue: (b) => { const cfg: Record<string, string> = { "Haut standing": "bg-[#C9A227]/10 text-[#C9A227]", "Promotionnel": "bg-teal-50 text-teal-700", "Économique": "bg-gray-100 text-gray-600" }; return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg[b.gamme] ?? "bg-gray-100 text-gray-600"}`}>{b.gamme}</span>; } },
  { label: "Avancement", icon: "ri-progress-4-line", group: "Projet",
    getValue: (b) => <div className="flex items-center gap-2 w-full"><div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-1.5 rounded-full" style={{ width: `${b.avancement}%`, background: b.avancement === 100 ? "#10b981" : "linear-gradient(90deg,#0A2342,#C9A227)" }} /></div><span className="text-xs font-bold text-[#0A2342] shrink-0">{b.avancement}%</span></div>,
    highlight: (vals) => { const max = Math.max(...vals.map((b) => b.avancement)); return vals.filter((b) => b.avancement === max).map((b) => b.id); } },
  { label: "Livraison", icon: "ri-calendar-check-line", group: "Projet",
    getValue: (b) => <span className="text-xs text-gray-600">{b.datelivraison}</span> },
  // Équipements
  { label: "Ascenseur", icon: "ri-arrow-up-down-line", group: "Équipements",
    getValue: (b) => b.ascenseur
      ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-double-line" /> Oui</span>
      : <span className="flex items-center gap-1 text-gray-400 text-xs"><i className="ri-close-circle-line" /> Non</span>,
    highlight: (vals) => vals.filter((b) => b.ascenseur).map((b) => b.id) },
  { label: "Parkings", icon: "ri-parking-box-line", group: "Équipements",
    getValue: (b) => `${b.nbParkings} place${b.nbParkings > 1 ? "s" : ""}`,
    highlight: (vals) => { const max = Math.max(...vals.map((b) => b.nbParkings)); return vals.filter((b) => b.nbParkings === max).map((b) => b.id); } },
  { label: "Promoteur", icon: "ri-user-star-line", group: "Équipements",
    getValue: (b) => <span className="text-xs text-gray-500">{b.promoteur}</span> },
];

const GROUPS = ["Financier", "Bien", "Projet", "Équipements"];

export default function ComparaisonTable({ slots, nb, onAdd, onRemove }: Props) {
  const activeSlots = slots.slice(0, nb);
  const activeBiens = activeSlots.filter(Boolean) as BienAvecProjet[];
  const colClass = nb === 3 ? "grid-cols-[200px_1fr_1fr_1fr]" : "grid-cols-[200px_1fr_1fr]";

  const handleShare = () => {
    const ids = activeBiens.map((b) => b.id).join(",");
    const url = `${window.location.origin}/comparer-biens?biens=${ids}`;
    navigator.clipboard.writeText(url).then(() => {
      // silent success
    }).catch(() => {});
  };

  if (activeBiens.length < 2) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
        <div className="w-16 h-16 flex items-center justify-center mx-auto rounded-full bg-gray-100 mb-4">
          <i className="ri-layout-column-line text-3xl text-gray-300" />
        </div>
        <h3 className="text-[#0A2342] font-semibold mb-2">Sélectionnez au moins 2 biens</h3>
        <p className="text-gray-400 text-sm">Cliquez sur les emplacements ci-dessus pour ajouter des biens à comparer</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Score cards */}
      <div className={`grid ${nb === 3 ? "grid-cols-3" : "grid-cols-2"} gap-4`}>
        {activeSlots.map((b, idx) => {
          if (!b) return (
            <button key={idx} onClick={() => onAdd(idx)}
              className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-gray-300 hover:border-[#C9A227] hover:text-[#C9A227] transition-all cursor-pointer">
              <i className="ri-add-line text-2xl" />
              <span className="text-xs font-medium">Ajouter un bien</span>
            </button>
          );
          const score = computeScore(b);
          const dispo = DISPO_CFG[b.disponibilite];
          return (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              {/* Image */}
              <div className="relative h-36 overflow-hidden">
                <img src={b.image} alt={b.projetNom} className="w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />
                <button onClick={() => onRemove(idx)}
                  className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-white/90 hover:bg-rose-50 rounded-full cursor-pointer transition-colors">
                  <i className="ri-close-line text-gray-600 text-sm" />
                </button>
                <div className="absolute bottom-2 left-3 right-3">
                  <p className="text-white font-bold text-sm truncate">{b.projetNom}</p>
                  <p className="text-white/60 text-xs">{b.commune}, {b.wilaya}</p>
                </div>
              </div>
              {/* Info */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[b.type] ?? "bg-gray-100 text-gray-600"}`}>{b.type}</span>
                    <p className="text-xs font-mono text-gray-400 mt-1">{b.reference}</p>
                  </div>
                  <ScoreRing score={score} />
                </div>
                <p className="text-lg font-bold text-[#C9A227]">{formatPrix(b.prix)}</p>
                <p className="text-xs text-gray-400">{getPrixM2(b)} · {b.superficie} m²</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${dispo.bg} ${dispo.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${dispo.dot}`} />{b.disponibilite}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Share + export bar */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-5 py-3">
        <p className="text-xs text-gray-400">
          <i className="ri-information-line text-[#C9A227] mr-1" />
          Les <i className="ri-arrow-up-line text-emerald-500 text-xs" /> indiquent la meilleure valeur sur chaque critère
        </p>
        <div className="flex items-center gap-2">
          <button onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-[#C9A227] rounded-lg text-xs font-semibold text-gray-600 hover:text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-share-forward-line text-[#C9A227]" /> Partager
          </button>
          <button onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-[#C9A227] rounded-lg text-xs font-semibold text-gray-600 hover:text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-printer-line text-[#C9A227]" /> Imprimer
          </button>
        </div>
      </div>

      {/* Comparison table grouped */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className={`grid ${colClass} border-b border-gray-200 bg-[#0A2342]/[0.03]`}>
          <div className="p-4 border-r border-gray-100">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Critère</span>
          </div>
          {activeSlots.map((b, idx) => (
            <div key={idx} className="p-4 border-r border-gray-100 last:border-r-0">
              {b ? (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
                    <img src={b.image} alt={b.projetNom} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A2342] truncate">{b.type} — {b.reference}</p>
                    <p className="text-[10px] text-gray-400 truncate">{b.projetNom}</p>
                  </div>
                </div>
              ) : (
                <button onClick={() => onAdd(idx)} className="text-xs text-gray-300 hover:text-[#C9A227] cursor-pointer">+ Ajouter</button>
              )}
            </div>
          ))}
        </div>

        {/* Grouped rows */}
        {GROUPS.map((group) => {
          const groupRows = ROWS.filter((r) => r.group === group);
          return (
            <div key={group}>
              {/* Group header */}
              <div className={`grid ${colClass} bg-[#0A2342]/[0.02] border-b border-gray-100`}>
                <div className="px-4 py-2 col-span-full">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{group}</span>
                </div>
              </div>
              {groupRows.map((row, i) => {
                const highlights = row.highlight ? row.highlight(activeBiens) : [];
                return (
                  <div key={row.label}
                    className={`grid ${colClass} border-b border-gray-50 last:border-b-0 ${i % 2 === 0 ? "" : "bg-gray-50/30"}`}>
                    <div className="p-4 border-r border-gray-100 flex items-center gap-2.5">
                      <div className="w-5 h-5 flex items-center justify-center shrink-0">
                        <i className={`${row.icon} text-[#C9A227] text-sm`} />
                      </div>
                      <span className="text-xs font-semibold text-gray-600 whitespace-nowrap">{row.label}</span>
                    </div>
                    {activeSlots.map((b, idx) => (
                      <div key={idx}
                        className={`p-4 border-r border-gray-100 last:border-r-0 flex items-center text-sm text-gray-700 ${b && highlights.includes(b.id) ? "bg-emerald-50/60" : ""}`}>
                        {b ? (
                          <div className="flex items-center gap-1.5 w-full">
                            {highlights.includes(b.id) && <i className="ri-arrow-up-line text-emerald-500 text-xs shrink-0" />}
                            {row.getValue(b)}
                          </div>
                        ) : <span className="text-gray-200">—</span>}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* CTA row */}
        <div className={`grid ${colClass} border-t border-gray-200 bg-[#0A2342]/[0.02]`}>
          <div className="p-4 flex items-center">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</span>
          </div>
          {activeSlots.map((b, idx) => (
            <div key={idx} className="p-4 border-l border-gray-100 flex flex-col gap-2">
              {b ? (
                <>
                  <Link to={`/projet/${b.projetId}`}
                    className="block text-center py-2.5 px-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                    Voir le projet
                  </Link>
                  {b.disponibilite === "Disponible" && (
                    <Link to={`/projet/${b.projetId}`}
                      className="block text-center py-2.5 px-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                      Réserver
                    </Link>
                  )}
                </>
              ) : (
                <button onClick={() => onAdd(idx)}
                  className="py-2.5 px-3 border border-dashed border-gray-200 text-gray-400 text-xs rounded-xl cursor-pointer hover:border-[#C9A227] hover:text-[#C9A227] transition-colors whitespace-nowrap">
                  + Ajouter un bien
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
