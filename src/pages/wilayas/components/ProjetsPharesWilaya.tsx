import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { projets } from "@/mocks/projets";

interface WilayaStats {
  nom: string;
  region: string;
  nbProjets: number;
  prixMoyenM2: number;
  biensDisponibles: number;
  totalBiens: number;
  evolution: number;
  tensionMarche: "Forte" | "Modérée" | "Faible";
  transactionsMois: number;
}

const STATS_MARCHE: Record<string, Omit<WilayaStats, "nom" | "region" | "nbProjets" | "biensDisponibles" | "totalBiens">> = {
  "Alger":       { prixMoyenM2: 280000, evolution: 3.2,  tensionMarche: "Forte",   transactionsMois: 142 },
  "Oran":        { prixMoyenM2: 185000, evolution: 2.1,  tensionMarche: "Forte",   transactionsMois: 87 },
  "Constantine": { prixMoyenM2: 165000, evolution: 1.8,  tensionMarche: "Modérée", transactionsMois: 53 },
  "Annaba":      { prixMoyenM2: 155000, evolution: 1.5,  tensionMarche: "Modérée", transactionsMois: 41 },
  "Sétif":       { prixMoyenM2: 140000, evolution: 2.4,  tensionMarche: "Modérée", transactionsMois: 36 },
  "Blida":       { prixMoyenM2: 175000, evolution: 1.2,  tensionMarche: "Modérée", transactionsMois: 29 },
  "Tipaza":      { prixMoyenM2: 160000, evolution: 2.8,  tensionMarche: "Forte",   transactionsMois: 22 },
  "Boumerdès":   { prixMoyenM2: 170000, evolution: 1.9,  tensionMarche: "Modérée", transactionsMois: 18 },
};

const GAMME_COLORS = {
  "Économique":     { bg: "bg-emerald-100", text: "text-emerald-700" },
  "Promotionnel":   { bg: "bg-amber-100",   text: "text-amber-700" },
  "Haut standing":  { bg: "bg-rose-100",    text: "text-rose-600" },
} as const;

const TENSION_CONFIG = {
  "Forte":   { color: "text-rose-600",    bg: "bg-rose-100",   bar: "bg-rose-500",   width: "w-full" },
  "Modérée": { color: "text-amber-600",   bg: "bg-amber-100",  bar: "bg-amber-400",  width: "w-2/3" },
  "Faible":  { color: "text-emerald-600", bg: "bg-emerald-100",bar: "bg-emerald-400",width: "w-1/3" },
} as const;

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}k DA`;
  return `${n} DA`;
}

function MiniSparkline({ vals, color }: { vals: number[]; color: string }) {
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const range = mx - mn || 1;
  const h = 28, w = 60;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - ((v - mn) / range) * h}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface Props {
  wilayaSelectionnee: string | null;
}

export default function ProjetsPharesWilaya({ wilayaSelectionnee }: Props) {
  const [gammeFilter, setGammeFilter] = useState<string>("Toutes");
  const [typeFilter, setTypeFilter] = useState<string>("Tous");
  const [triFilter, setTriFilter] = useState<"avancement" | "prix_asc" | "prix_desc" | "nouveau">("avancement");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statsTab, setStatsTab] = useState<"prix" | "tension" | "transactions">("prix");

  const wilayaName = wilayaSelectionnee ?? "Alger";
  const stats = STATS_MARCHE[wilayaName];

  const projetsWilaya = useMemo(() => {
    return projets.filter((p) => p.wilaya === wilayaName);
  }, [wilayaName]);

  const projetsFiltered = useMemo(() => {
    let res = [...projetsWilaya];
    if (gammeFilter !== "Toutes") res = res.filter((p) => p.gamme === gammeFilter);
    if (typeFilter !== "Tous") res = res.filter((p) => p.type === typeFilter);
    res.sort((a, b) => {
      if (triFilter === "avancement") return b.avancement - a.avancement;
      if (triFilter === "prix_asc") return a.prixMin - b.prixMin;
      if (triFilter === "prix_desc") return b.prixMin - a.prixMin;
      // nouveau
      const da = a.dateAjout ?? "2020-01-01";
      const db = b.dateAjout ?? "2020-01-01";
      return db.localeCompare(da);
    });
    return res;
  }, [projetsWilaya, gammeFilter, typeFilter, triFilter]);

  const typesDispos = useMemo(() => ["Tous", ...Array.from(new Set(projetsWilaya.map((p) => p.type)))], [projetsWilaya]);

  // Données sparkline simulées
  const sparklineData = [145, 152, 149, 158, 162, 168, stats?.prixMoyenM2 ? Math.round(stats.prixMoyenM2 / 1000) : 165];

  if (projetsWilaya.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-xl mx-auto mb-3">
          <i className="ri-building-2-line text-gray-300 text-xl" />
        </div>
        <p className="text-sm font-bold text-gray-400">Aucun projet phare pour {wilayaName}</p>
        <p className="text-xs text-gray-300 mt-1">Cette wilaya n&apos;a pas encore de projets répertoriés</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* ─── Bannière statistiques marché ─── */}
      {stats && (
        <div className="bg-[#0A2342] rounded-2xl p-5 text-white">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <i className="ri-bar-chart-2-line text-[#C9A227] text-base" />
                <p className="text-sm font-bold text-white">Marché local — {wilayaName}</p>
              </div>
              <p className="text-white/50 text-xs">Données en temps réel · Mis à jour ce mois</p>
            </div>
            <div className="flex items-center gap-1 bg-[#C9A227]/20 text-[#C9A227] text-[10px] font-bold px-2.5 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-[#C9A227] rounded-full animate-pulse" />
              Live
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {[
              {
                label: "Prix médian",
                val: `${(stats.prixMoyenM2 / 1000).toFixed(0)}k DA/m²`,
                sub: `+${stats.evolution}% ce mois`,
                icon: "ri-price-tag-3-line",
                positive: true,
              },
              {
                label: "Tension marché",
                val: stats.tensionMarche,
                sub: stats.tensionMarche === "Forte" ? "Offre limitée" : "Marché équilibré",
                icon: "ri-pulse-line",
                positive: stats.tensionMarche === "Forte",
              },
              {
                label: "Transactions / mois",
                val: `${stats.transactionsMois}`,
                sub: "ce mois",
                icon: "ri-exchange-line",
                positive: true,
              },
              {
                label: "Projets actifs",
                val: `${projetsWilaya.length}`,
                sub: `${projetsWilaya.reduce((s, p) => s + p.biens.filter((b) => b.disponibilite === "Disponible").length, 0)} biens dispo.`,
                icon: "ri-building-2-line",
                positive: true,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white/8 rounded-xl p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <i className={`${kpi.icon} text-[#C9A227] text-xs`} />
                  <p className="text-[10px] text-white/50">{kpi.label}</p>
                </div>
                <p className="text-base font-bold text-white">{kpi.val}</p>
                <p className={`text-[10px] font-semibold mt-0.5 ${kpi.positive ? "text-emerald-400" : "text-amber-400"}`}>{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Tabs stats */}
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {[
              { key: "prix", label: "Évolution prix" },
              { key: "tension", label: "Tension" },
              { key: "transactions", label: "Transactions" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setStatsTab(t.key as typeof statsTab)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${statsTab === t.key ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/10 text-white/60 hover:bg-white/20"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Contenu tab */}
          {statsTab === "prix" && (
            <div className="bg-white/5 rounded-xl p-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-white/50 mb-1">Prix médian au m² — 7 derniers mois</p>
                <p className="text-xl font-bold text-[#C9A227]">{(stats.prixMoyenM2 / 1000).toFixed(0)}k DA/m²</p>
                <p className="text-[10px] text-emerald-400 mt-0.5">↑ +{stats.evolution}% vs mois précédent</p>
              </div>
              <div className="flex items-end gap-1">
                {sparklineData.map((v, i) => (
                  <div
                    key={i}
                    className="w-5 rounded-t-sm transition-all"
                    style={{
                      height: `${20 + ((v - Math.min(...sparklineData)) / (Math.max(...sparklineData) - Math.min(...sparklineData) || 1)) * 28}px`,
                      backgroundColor: i === sparklineData.length - 1 ? "#C9A227" : "rgba(255,255,255,0.15)",
                    }}
                  />
                ))}
                <span className="text-[9px] text-white/40 ml-1 self-center">k DA</span>
              </div>
            </div>
          )}

          {statsTab === "tension" && (
            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <p className="text-xs text-white/50 mb-2">Indice de tension du marché</p>
              {[
                { label: "Tension demande", pct: stats.tensionMarche === "Forte" ? 88 : stats.tensionMarche === "Modérée" ? 60 : 35, color: "bg-[#C9A227]" },
                { label: "Absorption biens", pct: stats.tensionMarche === "Forte" ? 92 : stats.tensionMarche === "Modérée" ? 64 : 40, color: "bg-emerald-400" },
                { label: "Délai vente moyen", pct: stats.tensionMarche === "Forte" ? 78 : stats.tensionMarche === "Modérée" ? 55 : 30, color: "bg-rose-400" },
              ].map((b) => (
                <div key={b.label}>
                  <div className="flex items-center justify-between text-[10px] text-white/60 mb-1">
                    <span>{b.label}</span>
                    <span className="font-bold text-white">{b.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full">
                    <div className={`h-1.5 rounded-full ${b.color} transition-all`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {statsTab === "transactions" && (
            <div className="bg-white/5 rounded-xl p-4">
              <p className="text-xs text-white/50 mb-3">Transactions mensuelles — 6 mois</p>
              <div className="flex items-end gap-2">
                {[68, 74, 71, 82, 79, stats.transactionsMois].map((v, i) => {
                  const months = ["Nov", "Déc", "Jan", "Fév", "Mar", "Avr"];
                  const maxV = Math.max(68, 74, 71, 82, 79, stats.transactionsMois);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-[9px] text-white/50 font-bold">{v}</span>
                      <div
                        className={`w-full rounded-t-sm transition-all ${i === 5 ? "bg-[#C9A227]" : "bg-white/20"}`}
                        style={{ height: `${12 + (v / maxV) * 28}px` }}
                      />
                      <span className="text-[9px] text-white/40">{months[i]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Filtres projets phares ─── */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <p className="text-sm font-bold text-[#0A2342]">
            Projets phares — <span className="text-[#C9A227]">{wilayaName}</span>
            <span className="ml-2 text-xs font-normal text-gray-400">({projetsFiltered.length} résultat{projetsFiltered.length !== 1 ? "s" : ""})</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${viewMode === "grid" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              <i className="ri-layout-grid-line text-sm" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${viewMode === "list" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              <i className="ri-list-check-2 text-sm" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Gamme */}
          <div className="flex items-center gap-1.5">
            {["Toutes", "Économique", "Promotionnel", "Haut standing"].map((g) => (
              <button
                key={g}
                onClick={() => setGammeFilter(g)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${gammeFilter === g ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="w-px h-6 bg-gray-200 self-center" />
          {/* Type */}
          <div className="flex items-center gap-1.5">
            {typesDispos.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${typeFilter === t ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <select
              value={triFilter}
              onChange={(e) => setTriFilter(e.target.value as typeof triFilter)}
              className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white text-gray-600"
            >
              <option value="avancement">Avancement ↓</option>
              <option value="prix_asc">Prix croissant</option>
              <option value="prix_desc">Prix décroissant</option>
              <option value="nouveau">Plus récent</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── Projets ─── */}
      {projetsFiltered.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-gray-400">Aucun projet ne correspond à ces filtres</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projetsFiltered.map((projet) => {
            const gammeStyle = GAMME_COLORS[projet.gamme] ?? { bg: "bg-gray-100", text: "text-gray-600" };
            const dispos = projet.biens.filter((b) => b.disponibilite === "Disponible").length;
            return (
              <div key={projet.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden group hover:border-[#C9A227]/30 transition-all">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={projet.image}
                    alt={projet.nom}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${gammeStyle.bg} ${gammeStyle.text}`}>
                      {projet.gamme}
                    </span>
                    {projet.isNew && (
                      <span className="text-[10px] font-black px-2 py-1 rounded-full bg-[#C9A227] text-[#0A2342]">NOUVEAU</span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white font-bold text-sm truncate">{projet.nom}</p>
                    <p className="text-white/70 text-xs">{projet.commune}</p>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-base font-bold text-[#C9A227]">{formatDZD(projet.prixMin)}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${dispos > 0 ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-400"}`}>
                      {dispos > 0 ? `${dispos} dispo.` : "Complet"}
                    </span>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                      <span>Avancement</span>
                      <span className="font-bold text-[#0A2342]">{projet.avancement}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{ width: `${projet.avancement}%`, background: "linear-gradient(90deg, #0A2342, #C9A227)" }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <i className="ri-calendar-line text-[#C9A227] text-xs" />
                      <span>{projet.datelivraison}</span>
                    </div>
                    <Link
                      to={`/projet/${projet.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Voir
                      <i className="ri-arrow-right-line text-[10px]" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {projetsFiltered.map((projet) => {
            const gammeStyle = GAMME_COLORS[projet.gamme] ?? { bg: "bg-gray-100", text: "text-gray-600" };
            const dispos = projet.biens.filter((b) => b.disponibilite === "Disponible").length;
            const statsM = STATS_MARCHE[projet.wilaya];
            const prixM2 = projet.prixMin / (projet.biens[0]?.superficie ?? 100);
            const vsMarche = statsM ? Math.round(((prixM2 - statsM.prixMoyenM2) / statsM.prixMoyenM2) * 100) : 0;
            return (
              <div key={projet.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 group hover:border-[#C9A227]/30 transition-all">
                <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                  <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{projet.nom}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${gammeStyle.bg} ${gammeStyle.text}`}>{projet.gamme}</span>
                    {projet.isNew && <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342]">NOUVEAU</span>}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-gray-400">
                    <span className="flex items-center gap-1"><i className="ri-map-pin-line text-[10px] text-[#C9A227]" />{projet.commune}</span>
                    <span className="flex items-center gap-1"><i className="ri-calendar-line text-[10px]" />{projet.datelivraison}</span>
                    <span className={`font-semibold ${dispos > 0 ? "text-emerald-600" : "text-gray-400"}`}>{dispos > 0 ? `${dispos} biens dispo.` : "Complet"}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-1.5 rounded-full bg-gradient-to-r from-[#0A2342] to-[#C9A227]" style={{ width: `${projet.avancement}%` }} />
                    </div>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">{projet.avancement}%</span>
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <p className="text-base font-bold text-[#C9A227]">{formatDZD(projet.prixMin)}</p>
                  {vsMarche !== 0 && (
                    <span className={`text-[10px] font-bold block ${vsMarche < 0 ? "text-emerald-600" : "text-rose-500"}`}>
                      {vsMarche > 0 ? "+" : ""}{vsMarche}% vs marché
                    </span>
                  )}
                  <Link
                    to={`/projet/${projet.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Voir
                    <i className="ri-arrow-right-line text-[10px]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CTA bas de section */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
            <i className="ri-map-line text-[#C9A227] text-base" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0A2342]">Voir tous les projets de {wilayaName} sur la carte</p>
            <p className="text-xs text-gray-400">Visualisation géographique interactive</p>
          </div>
        </div>
        <Link
          to={`/carte?wilaya=${encodeURIComponent(wilayaName)}`}
          className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-map-pin-line" />
          Ouvrir la carte
        </Link>
      </div>
    </div>
  );
}
