import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { projets } from "@/mocks/projets";

const HISTORIQUE_KEY = "immopromdz_historique_projets";

interface ProjetRecent {
  id: string;
  nom: string;
  wilaya: string;
  gamme: string;
  prixMin: number;
  image: string;
  visitedAt: number;
}

function formatDA(v: number): string {
  return `${(v / 1_000_000).toFixed(1)} M DA`;
}

function getHistorique(): ProjetRecent[] {
  try {
    const raw = localStorage.getItem(HISTORIQUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Fonction utilitaire exportée pour enregistrer la visite d'un projet
export function enregistrerVisite(projetId: string) {
  try {
    const projet = projets.find((p) => p.id === projetId);
    if (!projet) return;
    const hist: ProjetRecent[] = getHistorique();
    const filtered = hist.filter((h) => h.id !== projetId);
    const newEntry: ProjetRecent = {
      id: projet.id,
      nom: projet.nom,
      wilaya: projet.wilaya,
      gamme: projet.gamme,
      prixMin: projet.prixMin,
      image: projet.image,
      visitedAt: Date.now(),
    };
    const updated = [newEntry, ...filtered].slice(0, 10);
    localStorage.setItem(HISTORIQUE_KEY, JSON.stringify(updated));
  } catch {
    // silently fail
  }
}

export default function ProjetsRecents() {
  const [historique, setHistorique] = useState<ProjetRecent[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    // Seed demo data if empty
    const existing = getHistorique();
    if (existing.length === 0) {
      const demoIds = ["1", "3", "2", "6", "5"];
      demoIds.forEach((id, idx) => {
        const p = projets.find((x) => x.id === id);
        if (!p) return;
        existing.push({
          id: p.id,
          nom: p.nom,
          wilaya: p.wilaya,
          gamme: p.gamme,
          prixMin: p.prixMin,
          image: p.image,
          visitedAt: Date.now() - idx * 1000 * 60 * 30,
        });
      });
      localStorage.setItem(HISTORIQUE_KEY, JSON.stringify(existing));
    }
    setHistorique(existing);
  }, []);

  const displayed = showAll ? historique : historique.slice(0, 4);

  const formatRelative = (ts: number): string => {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 2) return "À l'instant";
    if (mins < 60) return `il y a ${mins} min`;
    if (hrs < 24) return `il y a ${hrs}h`;
    return `il y a ${days}j`;
  };

  const clearHistorique = () => {
    localStorage.removeItem(HISTORIQUE_KEY);
    setHistorique([]);
  };

  if (historique.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
        <div className="w-14 h-14 flex items-center justify-center mx-auto mb-3 bg-gray-50 rounded-2xl">
          <i className="ri-history-line text-gray-300 text-2xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">Aucun projet consulté</p>
        <p className="text-xs text-gray-300 mb-4">Explorez des projets pour les retrouver ici</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" />
          Explorer les projets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-history-line text-[#C9A227]" />
            Projets récemment consultés
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{historique.length} projet{historique.length > 1 ? "s" : ""} dans votre historique</p>
        </div>
        <button
          onClick={clearHistorique}
          className="text-xs text-gray-400 hover:text-rose-500 transition-colors cursor-pointer flex items-center gap-1"
        >
          <i className="ri-delete-bin-line" /> Effacer
        </button>
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-100 rounded-full" />
        <div className="space-y-3">
          {displayed.map((p, idx) => (
            <div key={`${p.id}-${idx}`} className="relative pl-12">
              {/* Dot */}
              <div className="absolute left-3.5 top-4 w-3 h-3 rounded-full border-2 border-[#C9A227] bg-white" />
              <Link
                to={`/projet/${p.id}`}
                className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-[#C9A227]/30 hover:bg-[#C9A227]/5 transition-all cursor-pointer group"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{p.wilaya} · {p.gamme}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-semibold text-[#C9A227]">Dès {formatDA(p.prixMin)}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-[9px] text-gray-400 whitespace-nowrap">{formatRelative(p.visitedAt)}</span>
                  <div className="w-6 h-6 flex items-center justify-center bg-gray-100 group-hover:bg-[#C9A227]/20 rounded-lg transition-colors">
                    <i className="ri-arrow-right-s-line text-gray-400 group-hover:text-[#C9A227] text-sm" />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {historique.length > 4 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full py-2.5 border border-gray-200 text-gray-500 text-xs font-semibold rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
        >
          {showAll ? (
            <><i className="ri-arrow-up-s-line mr-1" />Voir moins</>
          ) : (
            <><i className="ri-arrow-down-s-line mr-1" />Voir {historique.length - 4} de plus</>
          )}
        </button>
      )}

      {/* Stats rapides */}
      <div className="bg-[#F8F8F8] rounded-xl p-4 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-lg font-black text-[#0A2342]">{historique.length}</p>
          <p className="text-[10px] text-gray-400">Consultés</p>
        </div>
        <div>
          <p className="text-lg font-black text-[#C9A227]">
            {[...new Set(historique.map((h) => h.wilaya))].length}
          </p>
          <p className="text-[10px] text-gray-400">Wilayas</p>
        </div>
        <div>
          <p className="text-lg font-black text-[#0A2342]">
            {formatDA(Math.min(...historique.map((h) => h.prixMin)))}
          </p>
          <p className="text-[10px] text-gray-400">Prix min vu</p>
        </div>
      </div>

      <p className="text-[10px] text-gray-400 text-center">
        <i className="ri-lock-line mr-1" />
        Historique stocké localement — confidentiel et non partagé
      </p>
    </div>
  );
}
