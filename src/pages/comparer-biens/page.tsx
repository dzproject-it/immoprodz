import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { projets } from "@/mocks/projets";
import ComparaisonTable from "./components/ComparaisonTable";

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

const TYPE_COLORS: Record<string, string> = {
  "F1": "bg-sky-50 text-sky-700", "F2": "bg-violet-50 text-violet-700",
  "F3": "bg-teal-50 text-teal-700", "F4": "bg-orange-50 text-orange-700",
  "F5": "bg-pink-50 text-pink-700", "Duplex": "bg-[#C9A227]/10 text-[#C9A227]",
  "Villa": "bg-emerald-50 text-emerald-700", "Local": "bg-gray-100 text-gray-600",
};

const DISPO_CFG: Record<string, { bg: string; text: string; dot: string }> = {
  "Disponible": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  "Réservé": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400" },
  "Vendu": { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-400" },
};

function formatPrix(n: number) { return `${(n / 1_000_000).toFixed(2)} M DA`; }

const tousBiens: BienAvecProjet[] = projets.flatMap((p) =>
  p.biens.map((b) => ({
    ...b,
    projetNom: p.nom, projetId: p.id, wilaya: p.wilaya, commune: p.commune,
    promoteur: p.promoteur, avancement: p.avancement, gamme: p.gamme,
    datelivraison: p.datelivraison, image: p.image,
    conformiteCNL: p.conformiteCNL, conformiteLPA: p.conformiteLPA,
    ascenseur: p.ascenseur, nbParkings: p.nbParkings, nbEtages: p.nbEtages,
    superficie_projet: p.superficie,
  }))
);

// ─── Picker Modal ─────────────────────────────────────────────────────────────
function BienPickerModal({ onSelect, excluded, onClose }: {
  onSelect: (b: BienAvecProjet) => void;
  excluded: string[];
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [filterDispo, setFilterDispo] = useState("tous");
  const [filterType, setFilterType] = useState("tous");
  const [filterWilaya, setFilterWilaya] = useState("tous");

  const types = ["tous", ...Array.from(new Set(tousBiens.map((b) => b.type)))];
  const wilayas = ["tous", ...Array.from(new Set(tousBiens.map((b) => b.wilaya)))];

  const results = useMemo(() => tousBiens.filter((b) => {
    if (excluded.includes(b.id)) return false;
    if (filterDispo !== "tous" && b.disponibilite !== filterDispo) return false;
    if (filterType !== "tous" && b.type !== filterType) return false;
    if (filterWilaya !== "tous" && b.wilaya !== filterWilaya) return false;
    const q = search.toLowerCase();
    return !q || b.reference.toLowerCase().includes(q) || b.projetNom.toLowerCase().includes(q) || b.type.toLowerCase().includes(q) || b.wilaya.toLowerCase().includes(q);
  }), [excluded, filterDispo, filterType, filterWilaya, search]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.5)" }}>
      <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col" style={{ maxHeight: "88vh" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#0A2342]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
              <i className="ri-home-4-line text-[#C9A227] text-sm" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Choisir un bien</h3>
              <p className="text-white/50 text-xs">{results.length} bien(s) disponible(s)</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer transition-colors">
            <i className="ri-close-line text-white text-sm" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-gray-100 space-y-3 bg-gray-50/50">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input autoFocus type="text" placeholder="Référence, projet, wilaya..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]" />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={filterDispo} onChange={(e) => setFilterDispo(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              <option value="tous">Toutes disponibilités</option>
              <option value="Disponible">Disponible</option>
              <option value="Réservé">Réservé</option>
              <option value="Vendu">Vendu</option>
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              <option value="tous">Tous les types</option>
              {types.filter((t) => t !== "tous").map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={filterWilaya} onChange={(e) => setFilterWilaya(e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              <option value="tous">Toutes les wilayas</option>
              {wilayas.filter((w) => w !== "tous").map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {results.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-search-line text-3xl text-gray-300 block mb-2" />
              <p className="text-sm text-gray-400">Aucun bien trouvé</p>
            </div>
          ) : results.map((b) => {
            const dispo = DISPO_CFG[b.disponibilite] ?? DISPO_CFG["Disponible"];
            return (
              <button key={b.id} onClick={() => { onSelect(b); onClose(); }}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-[#0A2342]/5 transition-colors cursor-pointer text-left group">
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img src={b.image} alt={b.projetNom} className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[b.type] ?? "bg-gray-100 text-gray-600"}`}>{b.type}</span>
                    <span className="text-xs font-mono text-gray-400">{b.reference}</span>
                    <span className={`flex items-center gap-1 text-xs font-semibold ${dispo.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${dispo.dot}`} />{b.disponibilite}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{b.projetNom} · {b.commune}, {b.wilaya}</p>
                  <p className="text-xs text-gray-400">{b.superficie} m² · Étage {b.etage === 0 ? "RDC" : b.etage}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-[#C9A227]">{formatPrix(b.prix)}</p>
                  <p className="text-xs text-gray-400">{b.superficie > 0 ? `${Math.round(b.prix / b.superficie).toLocaleString()} DA/m²` : "—"}</p>
                </div>
                <i className="ri-arrow-right-s-line text-gray-300 group-hover:text-[#C9A227] transition-colors shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ComparerBiensPage() {
  const [slots, setSlots] = useState<(BienAvecProjet | null)[]>([
    tousBiens.find((b) => b.disponibilite === "Disponible") ?? null,
    tousBiens.filter((b) => b.disponibilite === "Disponible")[2] ?? null,
    null,
  ]);
  const [pickerOpen, setPickerOpen] = useState<number | null>(null);
  const [nb, setNb] = useState<2 | 3>(2);

  const updateSlot = (idx: number, b: BienAvecProjet | null) => {
    setSlots((prev) => prev.map((s, i) => (i === idx ? b : s)));
  };

  const excluded = slots.filter(Boolean).map((b) => b!.id);

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative h-56 md:h-72 flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=modern%20real%20estate%20apartment%20comparison%20interior%20design%20Algeria%20luxury%20minimal%20clean%20architectural%20photography%20two%20apartments%20side%20by%20side%20white%20walls%20bright%20natural%20light&width=1920&height=600&seq=comparer-biens-hero-v2&orientation=landscape"
            alt="Comparateur de biens"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/95 via-[#0A2342]/70 to-[#0A2342]/30" />
        </div>
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pb-10">
          <nav className="flex items-center gap-2 text-white/40 text-xs mb-4 flex-wrap">
            <Link to="/" className="hover:text-white transition-colors">Accueil</Link>
            <i className="ri-arrow-right-s-line" />
            <Link to="/recherche" className="hover:text-white transition-colors">Recherche</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/70">Comparateur de biens</span>
          </nav>
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
                Comparez les biens<br />
                <span className="text-[#C9A227]">côte à côte</span>
              </h1>
              <p className="text-white/60 mt-2 text-sm max-w-md">
                Analysez jusqu'à 3 biens en détail : prix, superficie, équipements, financement CNL/LPA et score global
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3">
              <span className="text-white/60 text-xs font-medium">Colonnes :</span>
              {([2, 3] as const).map((n) => (
                <button key={n} onClick={() => setNb(n)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${nb === n ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/10 text-white hover:bg-white/20"}`}>
                  {n} biens
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-8">

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Biens disponibles", value: tousBiens.filter((b) => b.disponibilite === "Disponible").length, icon: "ri-home-4-line", color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Projets actifs", value: projets.length, icon: "ri-building-2-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            { label: "Wilayas couvertes", value: new Set(projets.map((p) => p.wilaya)).size, icon: "ri-map-pin-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
            { label: "Types de biens", value: new Set(tousBiens.map((b) => b.type)).size, icon: "ri-layout-grid-line", color: "text-amber-600", bg: "bg-amber-50" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${s.bg} shrink-0`}>
                <i className={`${s.icon} ${s.color} text-lg`} />
              </div>
              <div>
                <p className="text-xl font-bold text-[#0A2342]">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison */}
        <ComparaisonTable
          slots={slots}
          nb={nb}
          onAdd={(idx) => setPickerOpen(idx)}
          onRemove={(idx) => updateSlot(idx, null)}
        />

        {/* CTA */}
        <div className="bg-[#0A2342] rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 shrink-0">
            <i className="ri-search-2-line text-[#C9A227] text-2xl" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-white font-bold text-lg">Vous n'avez pas trouvé le bien idéal ?</p>
            <p className="text-white/50 text-sm mt-1">Explorez notre catalogue complet avec des filtres avancés par wilaya, type, budget et superficie</p>
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            <Link to="/recherche"
              className="flex items-center gap-2 px-5 py-3 border border-white/20 hover:border-white/40 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
              <i className="ri-search-2-line" /> Recherche avancée
            </Link>
            <Link to="/promotions"
              className="flex items-center gap-2 px-5 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
              <i className="ri-building-2-line" /> Tous les projets
            </Link>
          </div>
        </div>
      </div>

      <Footer />

      {pickerOpen !== null && (
        <BienPickerModal
          excluded={excluded}
          onSelect={(b) => { updateSlot(pickerOpen, b); setPickerOpen(null); }}
          onClose={() => setPickerOpen(null)}
        />
      )}
    </div>
  );
}
