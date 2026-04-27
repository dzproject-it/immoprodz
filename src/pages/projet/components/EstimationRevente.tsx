import { useState, useMemo } from "react";

interface EstimationReventeProps {
  prixMin: number;
  prixMax: number;
  nomProjet: string;
  wilaya: string;
}

const TAUX_PAR_WILAYA: Record<string, number> = {
  "Alger": 8.5,
  "Oran": 7.2,
  "Constantine": 6.8,
  "Annaba": 6.5,
  "Sétif": 6.2,
  "Tipaza": 7.8,
  "Blida": 6.9,
  "Béjaïa": 6.3,
  "Tlemcen": 5.8,
  "Batna": 5.5,
};

const DEFAULT_TAUX = 5.5;

function formatPrix(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} Mrd DA`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

export default function EstimationRevente({ prixMin, prixMax, nomProjet, wilaya }: EstimationReventeProps) {
  const [open, setOpen] = useState(false);
  const [prixAchat, setPrixAchat] = useState(Math.round((prixMin + prixMax) / 2));
  const [superficie, setSuperficie] = useState(100);
  const [scenario, setScenario] = useState<"conservateur" | "base" | "optimiste">("base");

  const tauxBase = TAUX_PAR_WILAYA[wilaya] ?? DEFAULT_TAUX;

  const tauxScenario = {
    conservateur: tauxBase * 0.6,
    base: tauxBase,
    optimiste: tauxBase * 1.4,
  }[scenario];

  const projections = useMemo(() => {
    return [1, 2, 3, 5, 7, 10].map((ans) => {
      const valeur = prixAchat * Math.pow(1 + tauxScenario / 100, ans);
      const plusValue = valeur - prixAchat;
      const rendement = ((plusValue / prixAchat) * 100);
      return { ans, valeur, plusValue, rendement };
    });
  }, [prixAchat, tauxScenario]);

  const proj5 = projections.find((p) => p.ans === 5)!;
  const proj10 = projections.find((p) => p.ans === 10)!;

  const prixM2 = superficie > 0 ? Math.round(prixAchat / superficie) : 0;
  const prixM2_10ans = superficie > 0 ? Math.round(proj10.valeur / superficie) : 0;

  const maxVal = proj10.valeur;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-50">
            <i className="ri-funds-line text-emerald-600 text-base" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Estimation de revente</p>
            <p className="text-xs text-gray-400">Projection 5 &amp; 10 ans à {wilaya}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full whitespace-nowrap">
            +{proj5.rendement.toFixed(0)}% / 5 ans
          </span>
          <i className={`ri-arrow-down-s-line text-gray-400 text-lg transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-5">
          {/* Paramètres */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 font-semibold block mb-1.5">Prix d&apos;achat (DA)</label>
              <div className="bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-100">
                <input
                  type="number"
                  value={prixAchat}
                  onChange={(e) => setPrixAchat(Math.max(1_000_000, Number(e.target.value)))}
                  className="w-full bg-transparent text-xs font-bold text-[#0A2342] outline-none"
                  step={500000}
                  min={prixMin}
                  max={prixMax * 2}
                />
              </div>
              <p className="text-[10px] text-gray-300 mt-0.5">{formatPrix(prixAchat)}</p>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-semibold block mb-1.5">Superficie (m²)</label>
              <div className="bg-gray-50 rounded-xl px-3 py-2.5 border border-gray-100">
                <input
                  type="number"
                  value={superficie}
                  onChange={(e) => setSuperficie(Math.max(20, Number(e.target.value)))}
                  className="w-full bg-transparent text-xs font-bold text-[#0A2342] outline-none"
                  min={20}
                  max={500}
                />
              </div>
              <p className="text-[10px] text-gray-300 mt-0.5">{prixM2.toLocaleString()} DA/m²</p>
            </div>
          </div>

          {/* Slider prix */}
          <div>
            <div className="flex justify-between text-[10px] text-gray-400 mb-1">
              <span>{formatPrix(prixMin)}</span>
              <span className="font-bold text-[#0A2342]">{formatPrix(prixAchat)}</span>
              <span>{formatPrix(prixMax)}</span>
            </div>
            <input
              type="range"
              min={prixMin}
              max={prixMax}
              step={500000}
              value={Math.min(Math.max(prixAchat, prixMin), prixMax)}
              onChange={(e) => setPrixAchat(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Scénarios */}
          <div>
            <p className="text-xs text-gray-400 font-semibold mb-2">Scénario de valorisation</p>
            <div className="grid grid-cols-3 gap-2">
              {([
                { key: "conservateur", label: "Prudent", taux: (tauxBase * 0.6).toFixed(1), color: "text-amber-600 bg-amber-50 border-amber-200" },
                { key: "base", label: "Réaliste", taux: tauxBase.toFixed(1), color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
                { key: "optimiste", label: "Optimiste", taux: (tauxBase * 1.4).toFixed(1), color: "text-[#C9A227] bg-[#C9A227]/10 border-[#C9A227]/30" },
              ] as const).map((s) => (
                <button
                  key={s.key}
                  onClick={() => setScenario(s.key)}
                  className={`rounded-xl border p-2.5 text-center transition-all cursor-pointer ${
                    scenario === s.key
                      ? s.color + " ring-2 ring-offset-1 ring-emerald-300"
                      : "border-gray-100 bg-white text-gray-400 hover:border-gray-200"
                  }`}
                >
                  <p className="text-[10px] font-bold">{s.label}</p>
                  <p className="text-[9px] mt-0.5">+{s.taux}%/an</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-300 mt-1.5">
              Basé sur la tendance historique de {wilaya} ({tauxBase}%/an)
            </p>
          </div>

          {/* KPIs 5 & 10 ans */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 rounded-xl p-3.5 border border-emerald-100">
              <p className="text-[10px] text-emerald-600 font-bold mb-1">Dans 5 ans</p>
              <p className="text-sm font-bold text-[#0A2342]">{formatPrix(proj5.valeur)}</p>
              <p className="text-[10px] text-emerald-600 mt-0.5">
                +{formatPrix(proj5.plusValue)} ({proj5.rendement.toFixed(0)}%)
              </p>
              <p className="text-[9px] text-gray-400 mt-1">{prixM2_10ans > 0 ? `≈ ${Math.round(proj5.valeur / superficie).toLocaleString()} DA/m²` : ""}</p>
            </div>
            <div className="bg-[#0A2342] rounded-xl p-3.5">
              <p className="text-[10px] text-[#C9A227] font-bold mb-1">Dans 10 ans</p>
              <p className="text-sm font-bold text-white">{formatPrix(proj10.valeur)}</p>
              <p className="text-[10px] text-[#C9A227] mt-0.5">
                +{formatPrix(proj10.plusValue)} ({proj10.rendement.toFixed(0)}%)
              </p>
              <p className="text-[9px] text-white/40 mt-1">{prixM2_10ans > 0 ? `≈ ${prixM2_10ans.toLocaleString()} DA/m²` : ""}</p>
            </div>
          </div>

          {/* Graphique en barres */}
          <div>
            <p className="text-xs text-gray-400 font-semibold mb-3">Évolution de la valeur estimée</p>
            <div className="space-y-2">
              {projections.map((p) => (
                <div key={p.ans} className="flex items-center gap-3">
                  <span className="text-[10px] text-gray-400 font-semibold w-10 shrink-0">An {p.ans}</span>
                  <div className="flex-1 h-5 bg-gray-50 rounded-full overflow-hidden">
                    <div
                      className="h-5 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                      style={{
                        width: `${Math.round((p.valeur / maxVal) * 100)}%`,
                        background: p.ans <= 3
                          ? "linear-gradient(90deg, #d1fae5, #34d399)"
                          : p.ans <= 7
                          ? "linear-gradient(90deg, #d1fae5, #059669)"
                          : "linear-gradient(90deg, #d1fae5, #047857)",
                      }}
                    >
                      <span className="text-[8px] text-white font-bold whitespace-nowrap">
                        {formatPrix(p.valeur)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold w-12 shrink-0 text-right">
                    +{p.rendement.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-[9px] text-gray-300 leading-relaxed border-t border-gray-50 pt-3">
            * Estimations basées sur les tendances historiques du marché immobilier algérien à {wilaya}. Ces projections sont indicatives et ne constituent pas un conseil en investissement.
          </p>
        </div>
      )}
    </div>
  );
}
