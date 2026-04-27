import { useState, useEffect } from "react";

interface ProfilData {
  budgetMin: number;
  budgetMax: number;
  typesBiens: string[];
  wilayas: string[];
  surfaces: string[];
  gamme: string[];
  usage: string;
  delai: string;
  apport: number;
  nbPieces: string[];
  criteresPrio: string[];
}

const DEFAULT_PROFIL: ProfilData = {
  budgetMin: 5000000,
  budgetMax: 40000000,
  typesBiens: [],
  wilayas: [],
  surfaces: [],
  gamme: [],
  usage: "",
  delai: "",
  apport: 10,
  nbPieces: [],
  criteresPrio: [],
};

const TYPES_BIENS = ["F2", "F3", "F4", "Duplex", "Villa", "Local commercial", "Terrain"];
const WILAYAS_PRINCIPALES = ["Alger", "Oran", "Constantine", "Annaba", "Sétif", "Blida", "Tipaza", "Boumerdès", "Tizi Ouzou", "Béjaïa", "Tlemcen", "Batna"];
const SURFACES = ["< 60 m²", "60–90 m²", "90–120 m²", "120–160 m²", "> 160 m²"];
const GAMMES = ["Économique", "Promotionnel", "Haut standing"];
const USAGES = ["Résidence principale", "Investissement locatif", "Résidence secondaire", "Local professionnel"];
const DELAIS = ["Immédiat (livré)", "< 6 mois", "6–12 mois", "1–2 ans", "> 2 ans"];
const NB_PIECES = ["F1/Studio", "F2", "F3", "F4", "F5+"];
const CRITERES = ["Prix / budget", "Emplacement", "Qualité finitions", "Date livraison", "Proximité transports", "Vue / cadre de vie", "Stationnement", "Espaces verts"];

const STORAGE_KEY = "immopromdz_profil_acheteur";

function formatDA(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M DA`;
  return `${(v / 1_000).toFixed(0)} K DA`;
}

function Toggle({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all cursor-pointer whitespace-nowrap ${
        active
          ? "bg-[#C9A227] border-[#C9A227] text-[#0A2342]"
          : "border-gray-200 text-gray-500 hover:border-[#C9A227]/50"
      }`}
    >
      {active && <i className="ri-check-line mr-1" />}
      {label}
    </button>
  );
}

export default function ProfilAcheteur() {
  const [profil, setProfil] = useState<ProfilData>(DEFAULT_PROFIL);
  const [saved, setSaved] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setProfil({ ...DEFAULT_PROFIL, ...parsed });
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    const fields = [
      profil.budgetMax > profil.budgetMin,
      profil.typesBiens.length > 0,
      profil.wilayas.length > 0,
      profil.surfaces.length > 0,
      profil.gamme.length > 0,
      profil.usage !== "",
      profil.delai !== "",
      profil.criteresPrio.length > 0,
    ];
    setCompletion(Math.round((fields.filter(Boolean).length / fields.length) * 100));
  }, [profil]);

  const toggle = <T extends keyof ProfilData>(key: T, val: string) => {
    setProfil((prev) => {
      const current = prev[key] as string[];
      return {
        ...prev,
        [key]: current.includes(val) ? current.filter((v) => v !== val) : [...current, val],
      };
    });
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profil));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setProfil(DEFAULT_PROFIL);
    localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
  };

  const sections = [
    { label: "Budget", icon: "ri-wallet-3-line" },
    { label: "Bien recherché", icon: "ri-home-4-line" },
    { label: "Localisation", icon: "ri-map-pin-line" },
    { label: "Priorités", icon: "ri-star-line" },
  ];

  return (
    <div className="space-y-6">
      {/* Header avec score complétion */}
      <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center bg-[#C9A227] rounded-xl shrink-0">
              <i className="ri-user-settings-line text-[#0A2342] text-xl" />
            </div>
            <div>
              <h2 className="font-black text-lg">Mon profil acheteur</h2>
              <p className="text-white/50 text-xs">Personnalisez vos recommandations immobilières</p>
            </div>
          </div>
          <div className="text-center">
            <div className="relative w-14 h-14">
              <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90">
                <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                <circle
                  cx="28" cy="28" r="22" fill="none"
                  stroke="#C9A227" strokeWidth="4"
                  strokeDasharray={`${(completion / 100) * 138.2} 138.2`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-black text-[#C9A227]">{completion}%</span>
              </div>
            </div>
            <p className="text-[10px] text-white/40 mt-1">Complété</p>
          </div>
        </div>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${completion}%`, background: "linear-gradient(90deg, #C9A227 0%, #f5d563 100%)" }}
          />
        </div>
        <p className="text-[10px] text-white/40 mt-2">
          {completion < 50 ? "Complétez votre profil pour de meilleures recommandations" :
           completion < 80 ? "Bon début ! Encore quelques infos pour affiner" :
           "Excellent profil — Vos recommandations sont ultra-personnalisées"}
        </p>
      </div>

      {/* Navigation sections */}
      <div className="flex gap-2 flex-wrap">
        {sections.map((s, i) => (
          <button
            key={s.label}
            onClick={() => setActiveSection(i)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer ${
              activeSection === i
                ? "bg-[#0A2342] border-[#0A2342] text-white"
                : "border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
            }`}
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className={`${s.icon}`} />
            </div>
            {s.label}
          </button>
        ))}
      </div>

      {/* Section 0 : Budget */}
      {activeSection === 0 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
          <h3 className="font-bold text-[#0A2342] flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center bg-[#C9A227]/10 rounded-lg">
              <i className="ri-wallet-3-line text-[#C9A227] text-sm" />
            </div>
            Budget d'acquisition
          </h3>

          {/* Budget min */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">Budget minimum</label>
              <span className="text-sm font-bold text-[#C9A227]">{formatDA(profil.budgetMin)}</span>
            </div>
            <input
              type="range"
              min={1000000}
              max={50000000}
              step={500000}
              value={profil.budgetMin}
              onChange={(e) => { setProfil((p) => ({ ...p, budgetMin: Number(e.target.value) })); setSaved(false); }}
              className="w-full accent-[#C9A227]"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>1 M DA</span><span>50 M DA</span>
            </div>
          </div>

          {/* Budget max */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">Budget maximum</label>
              <span className="text-sm font-bold text-[#0A2342]">{formatDA(profil.budgetMax)}</span>
            </div>
            <input
              type="range"
              min={1000000}
              max={200000000}
              step={1000000}
              value={profil.budgetMax}
              onChange={(e) => { setProfil((p) => ({ ...p, budgetMax: Number(e.target.value) })); setSaved(false); }}
              className="w-full accent-[#C9A227]"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>1 M DA</span><span>200 M DA</span>
            </div>
          </div>

          {/* Apport */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-500">Apport personnel disponible</label>
              <span className="text-sm font-bold text-emerald-600">{profil.apport}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={profil.apport}
              onChange={(e) => { setProfil((p) => ({ ...p, apport: Number(e.target.value) })); setSaved(false); }}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>5%</span><span>100%</span>
            </div>
          </div>

          {/* Usage */}
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Usage prévu</label>
            <div className="grid grid-cols-2 gap-2">
              {USAGES.map((u) => (
                <button
                  key={u}
                  onClick={() => { setProfil((p) => ({ ...p, usage: u })); setSaved(false); }}
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold border-2 transition-all cursor-pointer text-left ${
                    profil.usage === u ? "bg-[#0A2342] border-[#0A2342] text-white" : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Délai */}
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Délai d'acquisition souhaité</label>
            <div className="flex flex-wrap gap-2">
              {DELAIS.map((d) => (
                <Toggle key={d} label={d} active={profil.delai === d} onClick={() => { setProfil((p) => ({ ...p, delai: d })); setSaved(false); }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 1 : Bien recherché */}
      {activeSection === 1 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
          <h3 className="font-bold text-[#0A2342] flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center bg-[#C9A227]/10 rounded-lg">
              <i className="ri-home-4-line text-[#C9A227] text-sm" />
            </div>
            Type de bien recherché
          </h3>

          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Types de biens <span className="text-gray-400 font-normal">(plusieurs choix)</span></label>
            <div className="flex flex-wrap gap-2">
              {TYPES_BIENS.map((t) => (
                <Toggle key={t} label={t} active={profil.typesBiens.includes(t)} onClick={() => toggle("typesBiens", t)} />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Nombre de pièces souhaité</label>
            <div className="flex flex-wrap gap-2">
              {NB_PIECES.map((p) => (
                <Toggle key={p} label={p} active={profil.nbPieces.includes(p)} onClick={() => toggle("nbPieces", p)} />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Superficie cible</label>
            <div className="flex flex-wrap gap-2">
              {SURFACES.map((s) => (
                <Toggle key={s} label={s} active={profil.surfaces.includes(s)} onClick={() => toggle("surfaces", s)} />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-2">Gamme visée</label>
            <div className="flex flex-wrap gap-2">
              {GAMMES.map((g) => (
                <Toggle key={g} label={g} active={profil.gamme.includes(g)} onClick={() => toggle("gamme", g)} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 2 : Localisation */}
      {activeSection === 2 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
          <h3 className="font-bold text-[#0A2342] flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center bg-[#C9A227]/10 rounded-lg">
              <i className="ri-map-pin-line text-[#C9A227] text-sm" />
            </div>
            Wilayas cibles
          </h3>
          <p className="text-xs text-gray-400">Sélectionnez une ou plusieurs wilayas de préférence</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {WILAYAS_PRINCIPALES.map((w) => (
              <button
                key={w}
                onClick={() => { toggle("wilayas", w); }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                  profil.wilayas.includes(w)
                    ? "bg-[#0A2342] border-[#0A2342] text-white"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={`ri-map-pin-line ${profil.wilayas.includes(w) ? "text-[#C9A227]" : "text-gray-400"} text-xs`} />
                </div>
                {w}
              </button>
            ))}
          </div>
          <div className="p-3 bg-[#C9A227]/10 rounded-xl border border-[#C9A227]/20">
            <p className="text-xs text-[#0A2342] font-semibold">
              <i className="ri-information-line text-[#C9A227] mr-1" />
              {profil.wilayas.length === 0
                ? "Aucune wilaya sélectionnée — toutes les wilayas seront prises en compte"
                : `${profil.wilayas.length} wilaya${profil.wilayas.length > 1 ? "s" : ""} sélectionnée${profil.wilayas.length > 1 ? "s" : ""} : ${profil.wilayas.join(", ")}`}
            </p>
          </div>
        </div>
      )}

      {/* Section 3 : Priorités */}
      {activeSection === 3 && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 space-y-5">
          <h3 className="font-bold text-[#0A2342] flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center bg-[#C9A227]/10 rounded-lg">
              <i className="ri-star-line text-[#C9A227] text-sm" />
            </div>
            Critères prioritaires
          </h3>
          <p className="text-xs text-gray-400">Qu'est-ce qui compte le plus pour vous ? <span className="font-semibold">(max 3)</span></p>
          <div className="grid grid-cols-2 gap-2">
            {CRITERES.map((c) => {
              const isActive = profil.criteresPrio.includes(c);
              const isDisabled = !isActive && profil.criteresPrio.length >= 3;
              return (
                <button
                  key={c}
                  onClick={() => { if (!isDisabled) toggle("criteresPrio", c); }}
                  disabled={isDisabled}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-xs font-semibold transition-all text-left ${
                    isActive
                      ? "bg-[#C9A227] border-[#C9A227] text-[#0A2342] cursor-pointer"
                      : isDisabled
                      ? "border-gray-100 text-gray-300 cursor-not-allowed"
                      : "border-gray-200 text-gray-600 hover:border-[#C9A227]/40 cursor-pointer"
                  }`}
                >
                  <div className={`w-5 h-5 flex items-center justify-center rounded-full ${isActive ? "bg-[#0A2342]" : "bg-gray-100"}`}>
                    {isActive && <i className="ri-check-line text-white text-[10px]" />}
                    {!isActive && <span className="text-[10px] text-gray-400">{profil.criteresPrio.length < 3 ? "+" : ""}</span>}
                  </div>
                  {c}
                </button>
              );
            })}
          </div>

          {/* Résumé profil */}
          {completion >= 50 && (
            <div className="bg-[#0A2342] rounded-xl p-4 text-white mt-4">
              <h4 className="font-bold text-[#C9A227] text-sm mb-3">Résumé de votre profil</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: "Budget", val: `${formatDA(profil.budgetMin)} – ${formatDA(profil.budgetMax)}` },
                  { label: "Apport", val: `${profil.apport}%` },
                  { label: "Usage", val: profil.usage || "Non défini" },
                  { label: "Délai", val: profil.delai || "Non défini" },
                  { label: "Types", val: profil.typesBiens.join(", ") || "Tous" },
                  { label: "Wilayas", val: profil.wilayas.join(", ") || "Toutes" },
                ].map((item) => (
                  <div key={item.label} className="bg-white/10 rounded-lg p-2">
                    <p className="text-white/40 text-[10px]">{item.label}</p>
                    <p className="font-semibold text-white truncate">{item.val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className="flex-1 py-3.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          {saved
            ? <><i className="ri-check-double-line text-emerald-400" /> Profil sauvegardé !</>
            : <><i className="ri-save-line" /> Sauvegarder mon profil</>}
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-3.5 border-2 border-gray-200 hover:border-rose-300 text-gray-500 hover:text-rose-500 font-semibold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-delete-bin-line" />
        </button>
      </div>

      <p className="text-[10px] text-gray-400 text-center">
        <i className="ri-shield-check-line text-gray-300 mr-1" />
        Ces données sont stockées localement sur votre appareil et ne sont jamais partagées
      </p>
    </div>
  );
}
