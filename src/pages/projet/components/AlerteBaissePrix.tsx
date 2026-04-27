import { useState, useEffect } from "react";
import { toast } from "@/hooks/useToast";

interface AlerteBaissePrixProps {
  projetId: string;
  nomProjet: string;
  prixMin: number;
  prixMax: number;
}

interface PrixHistorique {
  mois: string;
  prix: number;
  variation: number;
}

function generateHistorique(prixActuel: number): PrixHistorique[] {
  const mois = ["Nov", "Déc", "Jan", "Fév", "Mar", "Avr"];
  const variations = [3.2, -1.5, 0.8, -2.1, -0.6, 0];
  let prix = prixActuel;
  const result: PrixHistorique[] = [];
  for (let i = variations.length - 1; i >= 0; i--) {
    result.unshift({ mois: mois[i], prix: Math.round(prix), variation: variations[i] });
    prix = prix / (1 + variations[i] / 100);
  }
  return result;
}

interface AlerteData {
  projetId: string;
  nomProjet: string;
  prixCible: number;
  prixActuel: number;
  actif: boolean;
  createdAt: number;
}

const STORAGE_KEY = "immo_alertes_prix";

function loadAlertes(): AlerteData[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveAlertes(alertes: AlerteData[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alertes));
}

function formatPrix(n: number) {
  return new Intl.NumberFormat("fr-DZ").format(n) + " DA";
}

export default function AlerteBaissePrix({ projetId, nomProjet, prixMin, prixMax }: AlerteBaissePrixProps) {
  const [open, setOpen] = useState(false);
  const [prixCible, setPrixCible] = useState<number>(Math.round(prixMin * 0.9));
  const [alerte, setAlerte] = useState<AlerteData | null>(null);
  const [saved, setSaved] = useState(false);
  const [showHistorique, setShowHistorique] = useState(false);
  const historique = generateHistorique(prixMin);
  const tendance = historique.slice(-3).reduce((s, h) => s + h.variation, 0);
  const isBaisse = tendance < 0;

  useEffect(() => {
    const alertes = loadAlertes();
    const existing = alertes.find((a) => a.projetId === projetId);
    if (existing) {
      setAlerte(existing);
      setPrixCible(existing.prixCible);
    }
  }, [projetId]);

  // Simulate price check on mount
  useEffect(() => {
    const alertes = loadAlertes();
    const existing = alertes.find((a) => a.projetId === projetId && a.actif);
    if (existing && prixMin <= existing.prixCible) {
      toast(
        `Bonne nouvelle ! "${nomProjet}" est maintenant à ${formatPrix(prixMin)}, sous votre alerte de ${formatPrix(existing.prixCible)} !`,
        "success"
      );
    }
  }, [projetId, prixMin, nomProjet]);

  const handleSave = () => {
    if (prixCible <= 0 || prixCible > prixMax * 1.5) {
      toast("Veuillez saisir un prix cible valide.", "error");
      return;
    }

    const alertes = loadAlertes().filter((a) => a.projetId !== projetId);
    const newAlerte: AlerteData = {
      projetId,
      nomProjet,
      prixCible,
      prixActuel: prixMin,
      actif: true,
      createdAt: Date.now(),
    };
    alertes.push(newAlerte);
    saveAlertes(alertes);
    setAlerte(newAlerte);
    setSaved(true);

    if (prixMin <= prixCible) {
      toast(
        `Alerte active ! Le prix actuel (${formatPrix(prixMin)}) est déjà sous votre cible !`,
        "success"
      );
    } else {
      toast(
        `Alerte activée pour "${nomProjet}". On vous prévient dès que le prix passe sous ${formatPrix(prixCible)}.`,
        "success"
      );
    }

    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    const alertes = loadAlertes().filter((a) => a.projetId !== projetId);
    saveAlertes(alertes);
    setAlerte(null);
    setPrixCible(Math.round(prixMin * 0.9));
    toast(`Alerte supprimée pour "${nomProjet}".`, "info");
  };

  const pct = Math.min(100, Math.max(0, ((prixMax - prixCible) / (prixMax - prixMin)) * 100));
  const isBelowTarget = prixMin <= prixCible;
  const maxHistPrix = Math.max(...historique.map((h) => h.prix));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${isBaisse ? "bg-rose-50" : "bg-amber-50"}`}>
            <i className={`ri-price-tag-3-line text-base ${isBaisse ? "text-rose-500" : "text-amber-500"}`} />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Alerte prix descendant</p>
            <p className="text-xs">
              {alerte ? (
                <span className="flex items-center gap-1 text-rose-500 font-semibold">
                  <i className="ri-alarm-line text-xs" />
                  Alerte active — {formatPrix(alerte.prixCible)}
                </span>
              ) : (
                <span className={`flex items-center gap-1 font-semibold ${isBaisse ? "text-rose-500" : "text-gray-400"}`}>
                  <i className={`text-xs ${isBaisse ? "ri-arrow-down-line" : "ri-arrow-right-line"}`} />
                  {isBaisse ? `Tendance baissière (${tendance.toFixed(1)}%)` : "Fixez votre prix cible"}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isBaisse && !alerte && (
            <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-500 rounded-full border border-rose-100 animate-pulse">
              Prix en baisse
            </span>
          )}
          <div className="w-5 h-5 flex items-center justify-center">
            <i className={open ? "ri-arrow-up-s-line text-gray-400" : "ri-arrow-down-s-line text-gray-400"} />
          </div>
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-50">

          {/* Tendance prix + mini chart */}
          <div className="mt-4">
            <button
              onClick={() => setShowHistorique(!showHistorique)}
              className="w-full flex items-center justify-between p-3 bg-[#F8F8F8] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${isBaisse ? "bg-rose-100" : "bg-amber-100"}`}>
                  <i className={`text-sm ${isBaisse ? "ri-arrow-down-line text-rose-500" : "ri-arrow-right-line text-amber-500"}`} />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-[#0A2342]">
                    Tendance 6 mois :{" "}
                    <span className={isBaisse ? "text-rose-500" : "text-amber-600"}>
                      {tendance > 0 ? "+" : ""}{tendance.toFixed(1)}%
                    </span>
                  </p>
                  <p className="text-[10px] text-gray-400">Cliquez pour voir l&apos;évolution des prix</p>
                </div>
              </div>
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={`text-gray-400 text-xs ${showHistorique ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"}`} />
              </div>
            </button>

            {showHistorique && (
              <div className="mt-2 p-4 bg-white border border-gray-100 rounded-xl">
                <p className="text-xs font-semibold text-[#0A2342] mb-3">Historique des prix (6 derniers mois)</p>
                {/* Bar chart */}
                <div className="flex items-end gap-1.5 h-16 mb-2">
                  {historique.map((h, i) => {
                    const barH = maxHistPrix > 0 ? (h.prix / maxHistPrix) * 100 : 50;
                    const isLast = i === historique.length - 1;
                    return (
                      <div key={h.mois} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-t-sm transition-all ${
                            isLast ? "bg-[#0A2342]" : h.variation < 0 ? "bg-rose-400" : "bg-gray-300"
                          }`}
                          style={{ height: `${barH}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                {/* Labels */}
                <div className="flex gap-1.5">
                  {historique.map((h) => (
                    <div key={h.mois} className="flex-1 text-center">
                      <p className="text-[9px] text-gray-400 font-medium">{h.mois}</p>
                      <p className={`text-[9px] font-bold ${h.variation < 0 ? "text-rose-500" : "text-emerald-500"}`}>
                        {h.variation > 0 ? "+" : ""}{h.variation.toFixed(1)}%
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                  <p className="text-[10px] text-gray-400">Données indicatives</p>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-[10px] text-rose-500">
                      <span className="w-2 h-2 rounded-sm bg-rose-400 inline-block" /> Baisse
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-gray-500">
                      <span className="w-2 h-2 rounded-sm bg-gray-300 inline-block" /> Hausse
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-[#0A2342]">
                      <span className="w-2 h-2 rounded-sm bg-[#0A2342] inline-block" /> Actuel
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Prix actuel */}
          <div className="flex items-center gap-3 p-3 bg-[#F8F8F8] rounded-xl">
            <div className="w-8 h-8 flex items-center justify-center bg-[#0A2342]/10 rounded-lg">
              <i className="ri-building-line text-[#0A2342] text-sm" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">Prix actuel minimum</p>
              <p className="text-sm font-bold text-[#0A2342]">{formatPrix(prixMin)}</p>
            </div>
            {isBelowTarget && alerte && (
              <div className="ml-auto flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                <i className="ri-check-line" />
                Sous votre cible !
              </div>
            )}
          </div>

          {/* Prix cible slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-600">Votre prix cible</label>
              <span className="text-xs font-bold text-rose-500">{formatPrix(prixCible)}</span>
            </div>
            <input
              type="range"
              min={Math.round(prixMin * 0.5)}
              max={prixMax}
              step={500000}
              value={prixCible}
              onChange={(e) => setPrixCible(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #f43f5e ${pct}%, #e5e7eb ${pct}%)`,
              }}
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>{formatPrix(Math.round(prixMin * 0.5))}</span>
              <span>{formatPrix(prixMax)}</span>
            </div>
          </div>

          {/* Input direct */}
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Ou saisissez directement (DA)</label>
            <div className="relative">
              <input
                type="number"
                value={prixCible}
                onChange={(e) => setPrixCible(Number(e.target.value))}
                className="w-full pl-4 pr-12 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-rose-400 text-[#0A2342] font-semibold"
                placeholder="Ex : 25000000"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">DA</span>
            </div>
          </div>

          {/* Réduction attendue */}
          <div className="flex items-center gap-2 p-3 bg-rose-50 rounded-xl border border-rose-100">
            <div className="w-6 h-6 flex items-center justify-center shrink-0">
              <i className="ri-arrow-down-line text-rose-500 text-sm" />
            </div>
            <p className="text-xs text-rose-600">
              Réduction attendue :{" "}
              <strong>
                {prixCible < prixMin
                  ? `−${formatPrix(prixMin - prixCible)} (${(((prixMin - prixCible) / prixMin) * 100).toFixed(1)}%)`
                  : "Aucune — prix cible ≥ prix actuel"}
              </strong>
            </p>
          </div>

          {/* Boutons */}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
            >
              {saved ? (
                <>
                  <i className="ri-check-line" />
                  Enregistré !
                </>
              ) : (
                <>
                  <i className="ri-alarm-line" />
                  {alerte ? "Modifier l'alerte" : "Activer l'alerte"}
                </>
              )}
            </button>
            {alerte && (
              <button
                onClick={handleDelete}
                className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                <i className="ri-delete-bin-line text-sm" />
              </button>
            )}
          </div>

          {/* Info */}
          <p className="text-[10px] text-gray-400 text-center">
            <i className="ri-information-line mr-1" />
            Votre alerte est sauvegardée localement. Vous serez notifié via toast lors de votre prochaine visite si le prix baisse.
          </p>
        </div>
      )}
    </div>
  );
}
