import { useMemo } from "react";
import { Link } from "react-router-dom";
import type { Promoteur } from "@/mocks/promoteurs";
import { projets } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";

interface Props {
  promoteur: Promoteur;
}

function calcEvolutionPrix(projetsDuPromo: typeof projets) {
  // Simule une évolution trimestrielle sur 6 trimestres basée sur le prix moyen du promoteur
  const base = projetsDuPromo.length > 0
    ? projetsDuPromo.reduce((sum, p) => sum + p.prixMin, 0) / projetsDuPromo.length
    : 18_000_000;
  const facteurs = [1, 1.032, 1.058, 1.071, 1.089, 1.104];
  return facteurs.map((f, i) => ({
    label: `T${(i % 4) + 1} ${2024 + Math.floor(i / 4)}`,
    prix: Math.round(base * f),
  }));
}

function MiniSparkline({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 200;
  const h = 50;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 8);
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-12" preserveAspectRatio="none">
      <defs>
        <linearGradient id="spark-grad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#C9A227" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="#C9A227"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points={`0,${h} ${pts.join(" ")} ${w},${h}`}
        fill="url(#spark-grad)"
      />
    </svg>
  );
}

export default function TableauBordPublic({ promoteur }: Props) {
  const projetsDuPromo = useMemo(
    () => projets.filter((p) => p.promoteur === promoteur.nom),
    [promoteur.nom]
  );

  const tauxVente = promoteur.nbBiensTotal > 0
    ? Math.round((promoteur.nbBiensVendus / promoteur.nbBiensTotal) * 100)
    : 0;

  const projetsActifs = projetsDuPromo.filter((p) => p.disponibilite === "Disponible" || p.avancement < 100);
  const projetsLivres = projetsDuPromo.filter((p) => p.avancement === 100);

  const prixEvolution = useMemo(() => calcEvolutionPrix(projetsDuPromo), [projetsDuPromo]);
  const prixActuel = prixEvolution[prixEvolution.length - 1].prix;
  const prixDebut = prixEvolution[0].prix;
  const hausse = Math.round(((prixActuel - prixDebut) / prixDebut) * 100);

  const typeDistrib = useMemo(() => {
    const map: Record<string, number> = {};
    projetsDuPromo.forEach((p) => {
      map[p.type] = (map[p.type] || 0) + 1;
    });
    const total = Object.values(map).reduce((s, v) => s + v, 0) || 1;
    return Object.entries(map).map(([type, count]) => ({
      type,
      count,
      pct: Math.round((count / total) * 100),
    }));
  }, [projetsDuPromo]);

  const biensParDispo = useMemo(() => {
    const dispo = projetsDuPromo.flatMap((p) => p.biens).filter((b) => b.disponibilite === "Disponible").length;
    const reserve = projetsDuPromo.flatMap((p) => p.biens).filter((b) => b.disponibilite === "Réservé").length;
    const vendu = projetsDuPromo.flatMap((p) => p.biens).filter((b) => b.disponibilite === "Vendu").length;
    return { dispo, reserve, vendu, total: dispo + reserve + vendu };
  }, [projetsDuPromo]);

  const KPIs = [
    {
      icon: "ri-percent-line",
      label: "Taux de vente",
      value: `${tauxVente}%`,
      sub: `${promoteur.nbBiensVendus.toLocaleString()} biens vendus`,
      color: "emerald",
      bg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      trend: "+4% ce trimestre",
    },
    {
      icon: "ri-building-2-line",
      label: "Projets actifs",
      value: projetsActifs.length,
      sub: `${projetsLivres.length} projets livrés`,
      color: "amber",
      bg: "bg-amber-50",
      iconColor: "text-amber-600",
      trend: `${projetsDuPromo.length} au total`,
    },
    {
      icon: "ri-home-4-line",
      label: "Biens disponibles",
      value: biensParDispo.dispo,
      sub: `sur ${biensParDispo.total} biens`,
      color: "sky",
      bg: "bg-sky-50",
      iconColor: "text-sky-600",
      trend: `${biensParDispo.reserve} réservés`,
    },
    {
      icon: "ri-star-fill",
      label: "Note acquéreurs",
      value: promoteur.note,
      sub: `${promoteur.nbAvis} avis clients`,
      color: "rose",
      bg: "bg-rose-50",
      iconColor: "text-[#C9A227]",
      trend: "Certifié & vérifié",
    },
  ];

  const avancementMoyen = projetsDuPromo.length > 0
    ? Math.round(projetsDuPromo.reduce((s, p) => s + p.avancement, 0) / projetsDuPromo.length)
    : 0;

  return (
    <div className="space-y-8">
      {/* Titre section */}
      <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
        <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/10">
          <i className="ri-bar-chart-2-line text-[#C9A227] text-base" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#0A2342]">Tableau de bord performance</h2>
          <p className="text-xs text-gray-400">Statistiques publiques — Mise à jour en temps réel</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIs.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-[#C9A227]/30 transition-colors">
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} mb-3`}>
              <i className={`${kpi.icon} ${kpi.iconColor} text-lg`} />
            </div>
            <p className="text-2xl font-bold text-[#0A2342]">{kpi.value}</p>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">{kpi.label}</p>
            <p className="text-[10px] text-gray-400 mt-1">{kpi.sub}</p>
            <div className="mt-2 flex items-center gap-1">
              <i className="ri-arrow-up-s-line text-emerald-500 text-xs" />
              <span className="text-[10px] text-emerald-600 font-semibold">{kpi.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Évolution des prix + avancement moyen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Évolution des prix */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#0A2342]">Évolution du prix moyen</h3>
              <p className="text-xs text-gray-400 mt-0.5">Sur les 6 derniers trimestres</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#C9A227]">{formatPrix(prixActuel)}</p>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${hausse > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"}`}>
                {hausse > 0 ? "+" : ""}{hausse}% en 18 mois
              </span>
            </div>
          </div>

          {/* Sparkline */}
          <div className="mb-4">
            <MiniSparkline values={prixEvolution.map((p) => p.prix)} />
          </div>

          {/* Labels */}
          <div className="flex justify-between">
            {prixEvolution.map((p) => (
              <div key={p.label} className="text-center">
                <p className="text-[9px] text-gray-400">{p.label}</p>
                <p className="text-[9px] font-semibold text-[#0A2342]">{(p.prix / 1_000_000).toFixed(1)}M</p>
              </div>
            ))}
          </div>
        </div>

        {/* Répartition biens */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-sm font-bold text-[#0A2342] mb-4">Répartition des biens</h3>

          {/* Barre de répartition dispo/réservé/vendu */}
          <div className="mb-5">
            <div className="flex h-4 rounded-full overflow-hidden gap-0.5 mb-2">
              {biensParDispo.total > 0 && (
                <>
                  <div
                    className="bg-emerald-500 transition-all"
                    style={{ width: `${(biensParDispo.dispo / biensParDispo.total) * 100}%` }}
                    title="Disponibles"
                  />
                  <div
                    className="bg-amber-400 transition-all"
                    style={{ width: `${(biensParDispo.reserve / biensParDispo.total) * 100}%` }}
                    title="Réservés"
                  />
                  <div
                    className="bg-[#0A2342] transition-all"
                    style={{ width: `${(biensParDispo.vendu / biensParDispo.total) * 100}%` }}
                    title="Vendus"
                  />
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              {[
                { color: "bg-emerald-500", label: "Disponibles", count: biensParDispo.dispo },
                { color: "bg-amber-400", label: "Réservés", count: biensParDispo.reserve },
                { color: "bg-[#0A2342]", label: "Vendus", count: biensParDispo.vendu },
              ].map((item) => (
                <span key={item.label} className="flex items-center gap-1.5 text-gray-600">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.color} shrink-0`} />
                  {item.label} <strong className="text-[#0A2342]">{item.count}</strong>
                </span>
              ))}
            </div>
          </div>

          {/* Types de projets */}
          <div className="space-y-2">
            {typeDistrib.map((item) => (
              <div key={item.type}>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{item.type}</span>
                  <span className="font-semibold text-[#0A2342]">{item.count} projet{item.count > 1 ? "s" : ""} ({item.pct}%)</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-1.5 rounded-full bg-[#C9A227]"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Avancement global + projets actifs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-[#0A2342]">Projets actifs</h3>
          <div className="flex items-center gap-2 bg-[#0A2342]/5 px-3 py-1.5 rounded-full">
            <i className="ri-donut-chart-line text-[#C9A227] text-sm" />
            <span className="text-xs font-bold text-[#0A2342]">Avancement moyen : {avancementMoyen}%</span>
          </div>
        </div>

        {projetsActifs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Aucun projet actif référencé</p>
        ) : (
          <div className="space-y-4">
            {projetsActifs.map((p) => {
              const biensDispos = p.biens.filter((b) => b.disponibilite === "Disponible").length;
              const colorAvancement = p.avancement >= 75 ? "bg-emerald-500" : p.avancement >= 40 ? "bg-[#C9A227]" : "bg-amber-400";
              return (
                <div key={p.id} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs font-bold text-[#0A2342] truncate">{p.nom}</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                        p.disponibilite === "Disponible" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}>{biensDispos} dispo</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-1.5 rounded-full ${colorAvancement}`} style={{ width: `${p.avancement}%` }} />
                      </div>
                      <span className="text-[10px] font-bold text-[#0A2342] shrink-0">{p.avancement}%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">{p.wilaya}, {p.commune} · {formatPrix(p.prixMin)}</p>
                  </div>
                  <Link
                    to={`/projet/${p.id}`}
                    className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:border-[#C9A227] hover:bg-[#C9A227]/5 transition-colors cursor-pointer"
                  >
                    <i className="ri-arrow-right-line text-gray-400 text-sm" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Satisfaction clients */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: "ri-user-smile-line", label: "Clients satisfaits", value: "96%", desc: "Sur la base des avis collectés", bg: "bg-emerald-50", color: "text-emerald-600" },
          { icon: "ri-time-line", label: "Délai moyen de livraison", value: "18 mois", desc: "Conformité contractuelle", bg: "bg-[#C9A227]/10", color: "text-[#C9A227]" },
          { icon: "ri-shield-check-line", label: "Garantie décennale", value: "100%", desc: "Tous projets certifiés", bg: "bg-[#0A2342]/5", color: "text-[#0A2342]" },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
            <div className={`w-12 h-12 flex items-center justify-center rounded-2xl ${item.bg} shrink-0`}>
              <i className={`${item.icon} ${item.color} text-xl`} />
            </div>
            <div>
              <p className="text-xl font-bold text-[#0A2342]">{item.value}</p>
              <p className="text-xs font-semibold text-gray-600 mt-0.5">{item.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
