import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { projets, Projet } from "@/mocks/projets";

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

const PROFIL_KEY = "immopromdz_profil_acheteur";

function loadProfil(): ProfilData | null {
  try {
    const raw = localStorage.getItem(PROFIL_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatDA(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  return `${(n / 1_000).toFixed(0)} K DA`;
}

interface CriterScore {
  label: string;
  score: number;
  max: number;
  icon: string;
  detail: string;
}

function computeScore(projet: Projet, profil: ProfilData): { total: number; max: number; criteres: CriterScore[] } {
  const criteres: CriterScore[] = [];

  // Budget (25pts)
  const budgetMatch = projet.prixMin <= profil.budgetMax && projet.prixMax >= profil.budgetMin;
  const budgetOverlap = budgetMatch
    ? Math.min(projet.prixMax, profil.budgetMax) - Math.max(projet.prixMin, profil.budgetMin)
    : 0;
  const budgetRange = profil.budgetMax - profil.budgetMin;
  const budgetScore = budgetRange > 0 ? Math.round((budgetOverlap / budgetRange) * 25) : 0;
  criteres.push({
    label: "Budget",
    score: Math.min(25, budgetScore),
    max: 25,
    icon: "ri-money-dollar-circle-line",
    detail: budgetMatch
      ? `${formatDA(projet.prixMin)} – ${formatDA(projet.prixMax)} dans votre budget`
      : `Hors budget (${formatDA(projet.prixMin)} – ${formatDA(projet.prixMax)})`,
  });

  // Wilaya (20pts)
  const wilayaMatch = profil.wilayas.length === 0 || profil.wilayas.includes(projet.wilaya);
  criteres.push({
    label: "Localisation",
    score: wilayaMatch ? 20 : 0,
    max: 20,
    icon: "ri-map-pin-line",
    detail: wilayaMatch
      ? `${projet.wilaya} — correspond à vos wilayas cibles`
      : `${projet.wilaya} — hors de vos wilayas préférées`,
  });

  // Gamme (15pts)
  const gammeMatch = profil.gamme.length === 0 || profil.gamme.includes(projet.gamme);
  criteres.push({
    label: "Gamme",
    score: gammeMatch ? 15 : 5,
    max: 15,
    icon: "ri-medal-line",
    detail: `${projet.gamme}${gammeMatch ? " — correspond à vos préférences" : " — différent de votre gamme cible"}`,
  });

  // Type de bien (20pts)
  const typeMap: Record<string, string[]> = {
    "Résidence": ["F2", "F3", "F4", "Duplex"],
    "Local commercial": ["Local commercial"],
    "Lotissement": ["Terrain"],
    "Immeuble": ["F2", "F3", "F4"],
  };
  const projetTypes = typeMap[projet.type] || [];
  const typeMatch = profil.typesBiens.length === 0 || profil.typesBiens.some((t) => projetTypes.includes(t));
  criteres.push({
    label: "Type de bien",
    score: typeMatch ? 20 : 3,
    max: 20,
    icon: "ri-home-4-line",
    detail: typeMatch
      ? `${projet.type} — correspond à vos types recherchés`
      : `${projet.type} — ne correspond pas à votre recherche`,
  });

  // Disponibilité & avancement (10pts)
  const dispScore = projet.disponibilite === "Disponible" ? 10 : projet.disponibilite === "Réservé" ? 5 : 0;
  criteres.push({
    label: "Disponibilité",
    score: dispScore,
    max: 10,
    icon: "ri-calendar-check-line",
    detail: `${projet.disponibilite} — Avancement chantier : ${projet.avancement}%`,
  });

  // Délai (10pts)
  const delaiMap: Record<string, number> = {
    "Immédiat (livré)": 100,
    "< 6 mois": 90,
    "6–12 mois": 75,
    "1–2 ans": 50,
    "> 2 ans": 20,
  };
  const delaiScore = profil.delai ? Math.round((delaiMap[profil.delai] || 50) / 10) : 7;
  criteres.push({
    label: "Délai livraison",
    score: Math.min(10, delaiScore),
    max: 10,
    icon: "ri-time-line",
    detail: `Livraison prévue : ${projet.datelivraison}`,
  });

  const total = criteres.reduce((s, c) => s + c.score, 0);
  const max = criteres.reduce((s, c) => s + c.max, 0);
  return { total, max, criteres };
}

function ScoreBadge({ score, max }: { score: number; max: number }) {
  const pct = (score / max) * 100;
  const color = pct >= 80 ? "text-emerald-600" : pct >= 60 ? "text-[#C9A227]" : "text-gray-400";
  const bg = pct >= 80 ? "bg-emerald-50" : pct >= 60 ? "bg-[#C9A227]/10" : "bg-gray-50";
  const ring = pct >= 80 ? "#10b981" : pct >= 60 ? "#C9A227" : "#d1d5db";
  const label = pct >= 85 ? "Excellent" : pct >= 70 ? "Très bon" : pct >= 55 ? "Bon" : "Partiel";

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${bg}`}>
      <div className="relative w-8 h-8 shrink-0">
        <svg viewBox="0 0 32 32" className="w-8 h-8 -rotate-90">
          <circle cx="16" cy="16" r="12" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle
            cx="16" cy="16" r="12" fill="none"
            stroke={ring} strokeWidth="3"
            strokeDasharray={`${(pct / 100) * 75.4} 75.4`}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-[9px] font-black ${color}`}>
          {Math.round(pct)}
        </span>
      </div>
      <div>
        <p className={`text-xs font-black ${color}`}>{label}</p>
        <p className="text-[10px] text-gray-400">{score}/{max} pts</p>
      </div>
    </div>
  );
}

interface MatchCardProps {
  projet: Projet;
  rank: number;
  score: number;
  max: number;
  criteres: CriterScore[];
}

function MatchCard({ projet, rank, score, max, criteres }: MatchCardProps) {
  const [expanded, setExpanded] = useState(false);
  const pct = (score / max) * 100;
  const rankColors = ["bg-[#C9A227] text-[#0A2342]", "bg-gray-300 text-gray-700", "bg-amber-700 text-white"];
  const rankLabels = ["1er", "2e", "3e"];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Image + Header */}
      <div className="relative h-36 overflow-hidden">
        <img
          src={projet.image}
          alt={projet.nom}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 via-[#0A2342]/20 to-transparent" />
        {/* Rank badge */}
        <div className={`absolute top-3 left-3 w-8 h-8 flex items-center justify-center rounded-full text-xs font-black ${rankColors[rank]}`}>
          {rankLabels[rank]}
        </div>
        {/* Score overlay */}
        <div className="absolute top-3 right-3">
          <ScoreBadge score={score} max={max} />
        </div>
        {/* Projet name */}
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-white font-bold text-sm truncate">{projet.nom}</p>
          <p className="text-white/60 text-xs flex items-center gap-1">
            <i className="ri-map-pin-line" />
            {projet.commune}, {projet.wilaya}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100">
        <div
          className="h-1.5 transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: pct >= 80
              ? "linear-gradient(90deg, #10b981, #34d399)"
              : pct >= 60
              ? "linear-gradient(90deg, #C9A227, #f5d563)"
              : "linear-gradient(90deg, #9ca3af, #d1d5db)",
          }}
        />
      </div>

      {/* Quick stats */}
      <div className="px-4 py-3 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400">Prix</p>
          <p className="text-sm font-bold text-[#0A2342] truncate">{formatDA(projet.prixMin)} – {formatDA(projet.prixMax)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Avancement</p>
          <p className="text-sm font-bold text-[#C9A227]">{projet.avancement}%</p>
        </div>
      </div>

      {/* Criteria detail toggle */}
      <div className="border-t border-gray-50">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <i className="ri-bar-chart-line" />
            Détail du score ({criteres.length} critères)
          </span>
          <div className="w-4 h-4 flex items-center justify-center">
            <i className={expanded ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line"} />
          </div>
        </button>

        {expanded && (
          <div className="px-4 pb-4 space-y-2.5">
            {criteres.map((c) => {
              const cpct = c.max > 0 ? (c.score / c.max) * 100 : 0;
              return (
                <div key={c.label}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className={`${c.icon} text-gray-400 text-xs`} />
                      </div>
                      <span className="text-xs text-gray-600 font-medium">{c.label}</span>
                    </div>
                    <span className={`text-xs font-bold ${cpct >= 70 ? "text-emerald-600" : cpct >= 40 ? "text-[#C9A227]" : "text-gray-400"}`}>
                      {c.score}/{c.max}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{
                        width: `${cpct}%`,
                        background: cpct >= 70 ? "#10b981" : cpct >= 40 ? "#C9A227" : "#9ca3af",
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">{c.detail}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="px-4 pb-4">
        <Link
          to={`/projet/${projet.id}`}
          className="block w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl text-center transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-arrow-right-line mr-1.5" />
          Voir le projet
        </Link>
      </div>
    </div>
  );
}

export default function ScoreMatch() {
  const [profil, setProfil] = useState<ProfilData | null>(null);
  const [topMatches, setTopMatches] = useState<{ projet: Projet; score: number; max: number; criteres: CriterScore[] }[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const p = loadProfil();
    setProfil(p);
    if (p) {
      const scored = projets.map((proj) => {
        const { total, max, criteres } = computeScore(proj, p);
        return { projet: proj, score: total, max, criteres };
      });
      scored.sort((a, b) => b.score / b.max - a.score / a.max);
      setTopMatches(scored.slice(0, 3));
    }
  }, [refreshKey]);

  const hasProfile = profil !== null;
  const profileCompletion = hasProfile
    ? Math.round([
        profil.budgetMax > profil.budgetMin,
        profil.typesBiens.length > 0,
        profil.wilayas.length > 0,
        profil.surfaces.length > 0,
        profil.gamme.length > 0,
        profil.usage !== "",
        profil.delai !== "",
        profil.criteresPrio.length > 0,
      ].filter(Boolean).length / 8 * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 flex items-center justify-center bg-[#C9A227] rounded-2xl shrink-0">
              <i className="ri-heart-2-line text-[#0A2342] text-2xl" />
            </div>
            <div>
              <h2 className="font-black text-xl">Score de match</h2>
              <p className="text-white/50 text-sm mt-0.5">Les 3 projets qui correspondent le mieux à votre profil</p>
            </div>
          </div>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-refresh-line" />
            Recalculer
          </button>
        </div>

        {/* Profile completion bar */}
        <div className="mt-5 p-4 bg-white/10 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              <div className="w-4 h-4 flex items-center justify-center">
                <i className="ri-user-settings-line text-[#C9A227]" />
              </div>
              Profil acheteur complété à {profileCompletion}%
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              profileCompletion >= 80 ? "bg-emerald-500/20 text-emerald-300" :
              profileCompletion >= 50 ? "bg-[#C9A227]/20 text-[#C9A227]" :
              "bg-white/10 text-white/50"
            }`}>
              {profileCompletion >= 80 ? "Profil complet" : profileCompletion >= 50 ? "Bon profil" : "Profil incomplet"}
            </span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-2 rounded-full transition-all duration-700"
              style={{
                width: `${profileCompletion}%`,
                background: "linear-gradient(90deg, #C9A227 0%, #f5d563 100%)",
              }}
            />
          </div>
          {profileCompletion < 70 && (
            <p className="text-white/40 text-xs mt-2">
              <i className="ri-information-line mr-1" />
              Complétez votre profil acheteur pour des correspondances plus précises
            </p>
          )}
        </div>
      </div>

      {/* No profile state */}
      {!hasProfile && (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 flex items-center justify-center bg-[#C9A227]/10 rounded-2xl">
            <i className="ri-user-search-line text-[#C9A227] text-3xl" />
          </div>
          <div>
            <h3 className="font-bold text-[#0A2342] text-lg">Profil acheteur requis</h3>
            <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
              Remplissez votre profil acheteur pour obtenir votre score de match personnalisé avec les meilleurs projets.
            </p>
          </div>
          <p className="text-xs text-gray-400">
            Allez dans l&apos;onglet <strong className="text-[#0A2342]">Mon profil acheteur</strong> pour commencer
          </p>
        </div>
      )}

      {/* Matches */}
      {hasProfile && topMatches.length > 0 && (
        <>
          {/* Score overview */}
          <div className="grid grid-cols-3 gap-4">
            {topMatches.map((m, i) => {
              const pct = Math.round((m.score / m.max) * 100);
              const colors = [
                { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", border: "border-[#C9A227]/30" },
                { bg: "bg-gray-100", text: "text-gray-600", border: "border-gray-200" },
                { bg: "bg-amber-700/10", text: "text-amber-700", border: "border-amber-700/20" },
              ];
              return (
                <div key={m.projet.id} className={`bg-white rounded-xl border-2 ${colors[i].border} p-4 text-center`}>
                  <div className={`text-2xl font-black ${colors[i].text}`}>{pct}%</div>
                  <p className="text-xs font-semibold text-gray-500 mt-1 truncate">{m.projet.nom}</p>
                  <p className="text-[10px] text-gray-400">{m.projet.wilaya}</p>
                </div>
              );
            })}
          </div>

          {/* Match cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topMatches.map((m, i) => (
              <MatchCard
                key={m.projet.id}
                projet={m.projet}
                rank={i}
                score={m.score}
                max={m.max}
                criteres={m.criteres}
              />
            ))}
          </div>

          {/* Methodology note */}
          <div className="p-4 bg-[#F8F8F8] rounded-xl border border-gray-100 flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center mt-0.5 shrink-0">
              <i className="ri-information-line text-gray-400 text-sm" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0A2342]">Méthodologie de scoring</p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Le score est calculé sur 6 critères pondérés : Budget (25 pts), Type de bien (20 pts), Localisation (20 pts),
                Gamme (15 pts), Disponibilité (10 pts), Délai de livraison (10 pts). Total sur 100 points.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
