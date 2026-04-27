import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { projets } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const WILAYAS_DISPONIBLES = [...new Set(projets.map((p) => p.wilaya))].sort();

// Mapping des dates de livraison vers des dates JS
function parseDateLivraison(dl: string): Date | null {
  const map: Record<string, string> = {
    "Décembre 2025": "2025-12-01",
    "Mars 2025": "2025-03-01",
    "Juin 2026": "2026-06-01",
    "Disponible immédiatement": "2025-01-01",
    "Septembre 2026": "2026-09-01",
    "Avril 2026": "2026-04-01",
  };
  const iso = map[dl];
  if (iso) return new Date(iso);
  // Essaie un parsing direct
  const d = new Date(dl);
  return isNaN(d.getTime()) ? null : d;
}

const MOIS_FR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

const COULEUR_AVANCEMENT = (a: number) =>
  a >= 90 ? "bg-emerald-500" : a >= 60 ? "bg-[#C9A227]" : a >= 30 ? "bg-amber-400" : "bg-rose-400";

const COULEUR_AVANCEMENT_TEXT = (a: number) =>
  a >= 90 ? "text-emerald-600" : a >= 60 ? "text-[#C9A227]" : a >= 30 ? "text-amber-500" : "text-rose-500";

interface ProjetWithDate {
  projet: typeof projets[0];
  date: Date;
  mois: number;
  annee: number;
}

export default function AgendaLivraisonsPage() {
  const { t } = useTranslation();
  useScrollReveal();
  const [viewMode, setViewMode] = useState<"calendrier" | "trimestriel" | "liste" | "wilaya">("calendrier");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [selectedProjet, setSelectedProjet] = useState<string | null>(null);
  const [filterAvancement, setFilterAvancement] = useState<"tous" | "en_cours" | "proche">("tous");
  const [filterWilaya, setFilterWilaya] = useState<string>("toutes");
  const [expandedWilaya, setExpandedWilaya] = useState<string | null>(null);

  const projetsWithDates: ProjetWithDate[] = useMemo(() => {
    return projets
      .map((p) => {
        const date = parseDateLivraison(p.datelivraison);
        if (!date) return null;
        return { projet: p, date, mois: date.getMonth(), annee: date.getFullYear() };
      })
      .filter((x): x is ProjetWithDate => x !== null);
  }, []);

  const projetsFiltered = useMemo(() => {
    return projetsWithDates.filter((pwf) => {
      if (filterAvancement === "en_cours" && pwf.projet.avancement === 100) return false;
      if (filterAvancement === "proche") {
        const now = new Date();
        const diff = (pwf.date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        if (diff > 180) return false;
      }
      if (filterWilaya !== "toutes" && pwf.projet.wilaya !== filterWilaya) return false;
      return true;
    });
  }, [projetsWithDates, filterAvancement, filterWilaya]);

  const projetsParWilaya = useMemo(() => {
    const map: Record<string, ProjetWithDate[]> = {};
    projetsFiltered.forEach((pwf) => {
      if (!map[pwf.projet.wilaya]) map[pwf.projet.wilaya] = [];
      map[pwf.projet.wilaya].push(pwf);
    });
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  }, [projetsFiltered]);

  const projetsParAnnee = useMemo(() => {
    return projetsFiltered.filter((p) => p.annee === selectedYear);
  }, [projetsFiltered, selectedYear]);

  const annees = useMemo(() => {
    const years = [...new Set(projetsWithDates.map((p) => p.annee))].sort();
    return years;
  }, [projetsWithDates]);

  const projetsParMois = useMemo(() => {
    const map: Record<number, ProjetWithDate[]> = {};
    for (let m = 0; m < 12; m++) map[m] = [];
    projetsParAnnee.forEach((p) => {
      map[p.mois].push(p);
    });
    return map;
  }, [projetsParAnnee]);

  const now = new Date();
  const currentMois = now.getMonth();
  const currentAnnee = now.getFullYear();

  const selectedProjetData = selectedProjet
    ? projetsWithDates.find((p) => p.projet.id === selectedProjet)
    : null;

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative h-56 md:h-64 flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=construction%20site%20Algeria%20aerial%20view%20multiple%20buildings%20residential%20complex%20progress%20crane%20workers%20modern%20urban%20development%20organized&width=1920&height=500&seq=agenda-hero&orientation=landscape"
            alt="Agenda livraisons projets immobiliers Algérie"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0A2342]/75" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full pt-20 animate-[fadeInUp_0.5s_ease]">
          <nav className="flex items-center gap-2 text-white/60 text-xs mb-3 flex-wrap">
            <Link to="/" className="hover:text-white">{t("al2.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("al2.title")} {t("al2.title.highlight")}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t("al2.title")} <span className="text-[#C9A227]">{t("al2.title.highlight")}</span>
          </h1>
          <p className="text-white/70 text-sm mt-2">{t("al2.subtitle")}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">

        {/* KPIs rapides */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 reveal">
          {[
            { icon: "ri-building-2-line", label: t("al2.kpi.total"), value: projets.length, color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
            { icon: "ri-hammer-line", label: t("al2.kpi.construction"), value: projets.filter((p) => p.avancement < 100).length, color: "text-amber-600", bg: "bg-amber-50" },
            { icon: "ri-checkbox-circle-line", label: t("al2.kpi.livres"), value: projets.filter((p) => p.avancement === 100).length, color: "text-emerald-600", bg: "bg-emerald-50" },
            { icon: "ri-calendar-check-line", label: t("al2.kpi.livraisons2026"), value: projetsWithDates.filter((p) => p.annee === 2026).length, color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
                <i className={`${kpi.icon} ${kpi.color} text-lg`} />
              </div>
              <div>
                <p className="text-xl font-bold text-[#0A2342]">{kpi.value}</p>
                <p className="text-xs text-gray-400">{kpi.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contrôles */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 reveal">
          {/* View toggle */}
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
            {[
              { key: "calendrier", icon: "ri-calendar-2-line", label: t("al2.view.calendrier") },
              { key: "trimestriel", icon: "ri-layout-grid-line", label: t("al2.view.trimestriel") },
              { key: "liste", icon: "ri-list-check-2", label: t("al2.view.liste") },
              { key: "wilaya", icon: "ri-map-pin-2-line", label: t("al2.view.wilaya") },
            ].map((v) => (
              <button
                key={v.key}
                onClick={() => setViewMode(v.key as typeof viewMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === v.key ? "bg-[#0A2342] text-white" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <i className={v.icon} />
                {v.label}
              </button>
            ))}
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: "tous", label: t("al2.filtre.tous") },
              { key: "en_cours", label: t("al2.filtre.enCours") },
              { key: "proche", label: t("al2.filtre.proche") },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilterAvancement(f.key as typeof filterAvancement)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterAvancement === f.key ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]/40"
                }`}
              >
                {f.label}
              </button>
            ))}

            {/* Sélecteur année */}
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
              <button
                onClick={() => setSelectedYear((y) => y - 1)}
                className="w-5 h-5 flex items-center justify-center cursor-pointer hover:text-[#C9A227] transition-colors"
              >
                <i className="ri-arrow-left-s-line text-gray-400" />
              </button>
              <span className="text-xs font-bold text-[#0A2342] w-10 text-center">{selectedYear}</span>
              <button
                onClick={() => setSelectedYear((y) => y + 1)}
                className="w-5 h-5 flex items-center justify-center cursor-pointer hover:text-[#C9A227] transition-colors"
              >
                <i className="ri-arrow-right-s-line text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* VUE CALENDRIER */}
        {viewMode === "calendrier" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Grille des mois */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {MOIS_FR.map((mois, moisIdx) => {
                  const projsDuMois = projetsParMois[moisIdx];
                  const isCurrent = moisIdx === currentMois && selectedYear === currentAnnee;
                  const isPast = new Date(selectedYear, moisIdx + 1, 0) < now;

                  return (
                    <div
                      key={mois}
                      className={`rounded-2xl border p-4 min-h-32 transition-all ${
                        isCurrent
                          ? "border-[#C9A227] bg-[#C9A227]/5"
                          : isPast
                          ? "border-gray-100 bg-gray-50/50 opacity-60"
                          : "border-gray-100 bg-white hover:border-[#C9A227]/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <p className={`text-xs font-bold ${isCurrent ? "text-[#C9A227]" : isPast ? "text-gray-400" : "text-[#0A2342]"}`}>
                          {mois.slice(0, 3).toUpperCase()}
                        </p>
                        {isCurrent && (
                          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342]">
                            {t("al2.actuel")}
                          </span>
                        )}
                        {projsDuMois.length > 0 && (
                          <span className="text-[9px] font-bold text-white bg-[#0A2342] rounded-full w-5 h-5 flex items-center justify-center">
                            {projsDuMois.length}
                          </span>
                        )}
                      </div>

                      {projsDuMois.length === 0 ? (
                        <p className="text-[9px] text-gray-300 text-center mt-4">—</p>
                      ) : (
                        <div className="space-y-1.5">
                          {projsDuMois.map((pwf) => (
                            <button
                              key={pwf.projet.id}
                              onClick={() => setSelectedProjet(
                                selectedProjet === pwf.projet.id ? null : pwf.projet.id
                              )}
                              className={`w-full text-left rounded-lg px-2 py-1.5 transition-all cursor-pointer ${
                                selectedProjet === pwf.projet.id
                                  ? "bg-[#0A2342] text-white"
                                  : "bg-white border border-gray-100 hover:border-[#C9A227]/40"
                              }`}
                            >
                              <p className={`text-[9px] font-bold truncate ${selectedProjet === pwf.projet.id ? "text-white" : "text-[#0A2342]"}`}>
                                {pwf.projet.nom}
                              </p>
                              <div className={`flex items-center gap-1 mt-0.5 ${selectedProjet === pwf.projet.id ? "text-[#C9A227]" : "text-gray-400"}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${COULEUR_AVANCEMENT(pwf.projet.avancement)}`} />
                                <span className="text-[8px]">{pwf.projet.avancement}%</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl overflow-hidden border border-gray-100" style={{ height: "320px" }}>
                <iframe
                  title="Carte des livraisons Algérie"
                  src={`https://maps.google.com/maps?q=Algeria&t=m&z=5&output=embed&iwloc=near`}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Détail projet sélectionné */}
            <div className="space-y-4">
              {selectedProjetData ? (
                <div className="bg-white rounded-2xl border border-[#C9A227]/30 overflow-hidden">
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={selectedProjetData.projet.image}
                      alt={selectedProjetData.projet.nom}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-white font-bold text-sm">{selectedProjetData.projet.nom}</p>
                      <p className="text-white/60 text-[10px] flex items-center gap-1 mt-0.5">
                        <i className="ri-map-pin-line text-[#C9A227]" />
                        {selectedProjetData.projet.commune}, {selectedProjetData.projet.wilaya}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedProjet(null)}
                      className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full cursor-pointer transition-colors"
                    >
                      <i className="ri-close-line text-white text-sm" />
                    </button>
                  </div>
                  <div className="p-4 space-y-4">
                    {/* Avancement */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-gray-400">{t("al2.avancement")}</span>
                        <span className={`font-bold ${COULEUR_AVANCEMENT_TEXT(selectedProjetData.projet.avancement)}`}>
                          {selectedProjetData.projet.avancement}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${COULEUR_AVANCEMENT(selectedProjetData.projet.avancement)}`}
                          style={{ width: `${selectedProjetData.projet.avancement}%` }}
                        />
                      </div>
                    </div>

                    {/* Infos */}
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: "ri-calendar-check-line", label: t("al2.livraison"), val: selectedProjetData.projet.datelivraison },
                        { icon: "ri-money-dollar-circle-line", label: t("al2.prixMin"), val: formatPrix(selectedProjetData.projet.prixMin) },
                        { icon: "ri-home-4-line", label: t("al2.biensDispos"), val: `${selectedProjetData.projet.biens.filter((b) => b.disponibilite === "Disponible").length}` },
                        { icon: "ri-user-star-line", label: t("al2.promoteur"), val: selectedProjetData.projet.promoteur.split(" ").slice(0, 2).join(" ") },
                      ].map((item) => (
                        <div key={item.label} className="bg-gray-50 rounded-xl p-2.5">
                          <i className={`${item.icon} text-[#C9A227] text-xs`} />
                          <p className="text-[9px] text-gray-400 mt-0.5">{item.label}</p>
                          <p className="text-xs font-bold text-[#0A2342] truncate">{item.val}</p>
                        </div>
                      ))}
                    </div>

                    <Link
                      to={`/projet/${selectedProjetData.projet.id}`}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-arrow-right-line" />
                      {t("al2.voirFiche")}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                  <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 bg-gray-50 rounded-2xl">
                    <i className="ri-calendar-2-line text-gray-300 text-2xl" />
                  </div>
                  <p className="text-sm font-semibold text-gray-400 mb-1">{t("al2.clickProjet")}</p>
                  <p className="text-xs text-gray-300">{t("al2.clickProjet.desc")}</p>
                </div>
              )}

              {/* Timeline prochaines livraisons */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="text-sm font-bold text-[#0A2342] mb-4 flex items-center gap-2">
                  <i className="ri-time-line text-[#C9A227]" />
                  {t("al2.prochaines")}
                </h3>
                <div className="space-y-3">
                  {projetsWithDates
                    .filter((p) => p.date >= now)
                    .sort((a, b) => a.date.getTime() - b.date.getTime())
                    .slice(0, 5)
                    .map((pwf, idx) => {
                      const diffJours = Math.round((pwf.date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                      return (
                        <button
                          key={pwf.projet.id}
                          onClick={() => setSelectedProjet(pwf.projet.id)}
                          className="w-full flex items-center gap-3 text-left cursor-pointer group"
                        >
                          <div className="flex flex-col items-center shrink-0">
                            <div className={`w-7 h-7 flex items-center justify-center rounded-full text-[9px] font-bold ${idx === 0 ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-400"}`}>
                              {idx + 1}
                            </div>
                            {idx < 4 && <div className="w-0.5 h-5 bg-gray-100 mt-1" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">
                              {pwf.projet.nom}
                            </p>
                            <p className="text-[9px] text-gray-400">{pwf.projet.datelivraison}</p>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                            diffJours <= 60 ? "bg-emerald-100 text-emerald-700" :
                            diffJours <= 180 ? "bg-amber-100 text-amber-700" :
                            "bg-gray-100 text-gray-500"
                          }`}>
                            {diffJours <= 0 ? t("al2.livraison.livre") : diffJours <= 30 ? t("al2.livraison.moins1mois") : `${Math.round(diffJours / 30)} ${t("al2.livraison.mois")}`}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VUE TRIMESTRIELLE */}
        {viewMode === "trimestriel" && (
          <div className="space-y-6">
            {[1, 2, 3, 4].map((trimestre) => {
              const moisDuTrimestre = [(trimestre - 1) * 3, (trimestre - 1) * 3 + 1, (trimestre - 1) * 3 + 2];
              const projetsDuTrimestre = projetsParAnnee.filter((p) => moisDuTrimestre.includes(p.mois));
              const isCurrent = moisDuTrimestre.some((m) => m === currentMois) && selectedYear === currentAnnee;
              return (
                <div key={trimestre} className={`bg-white rounded-2xl border overflow-hidden reveal ${isCurrent ? "border-[#C9A227]" : "border-gray-100"}`}>
                  <div className={`flex items-center justify-between px-6 py-4 ${isCurrent ? "bg-[#C9A227]/5" : "bg-gray-50"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold text-sm ${isCurrent ? "bg-[#C9A227] text-[#0A2342]" : "bg-[#0A2342]/5 text-[#0A2342]"}`}>
                        {t("al2.trimestre")}{trimestre}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0A2342]">
                          {MOIS_FR[moisDuTrimestre[0]].slice(0, 3)} — {MOIS_FR[moisDuTrimestre[2]].slice(0, 3)} {selectedYear}
                        </p>
                        <p className="text-xs text-gray-400">{projetsDuTrimestre.length} {projetsDuTrimestre.length > 1 ? t("al2.livraisons.prevuesPlural") : t("al2.livraisons.prevues")}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {moisDuTrimestre.map((m) => {
                        const cnt = projetsParMois[m]?.length ?? 0;
                        const isCurr = m === currentMois && selectedYear === currentAnnee;
                        return (
                          <div key={m} className={`flex flex-col items-center px-3 py-2 rounded-xl text-center ${isCurr ? "bg-[#C9A227]/20" : cnt > 0 ? "bg-[#0A2342]/5" : "bg-transparent"}`}>
                            <span className={`text-[10px] font-semibold ${isCurr ? "text-[#C9A227]" : "text-gray-400"}`}>{MOIS_FR[m].slice(0, 3)}</span>
                            <span className={`text-sm font-bold ${cnt > 0 ? "text-[#0A2342]" : "text-gray-200"}`}>{cnt > 0 ? cnt : "—"}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contenu */}
                  {projetsDuTrimestre.length === 0 ? (
                    <div className="px-6 py-8 text-center">
                      <p className="text-xs text-gray-300">{t("al2.aucune.trimestre")}</p>
                    </div>
                  ) : (
                    <div className="p-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {projetsDuTrimestre.map((pwf) => {
                          const dispo = pwf.projet.biens.filter((b) => b.disponibilite === "Disponible").length;
                          const moisNom = MOIS_FR[pwf.mois];
                          return (
                            <button
                              key={pwf.projet.id}
                              onClick={() => setSelectedProjet(pwf.projet.id === selectedProjet ? null : pwf.projet.id)}
                              className={`group text-left bg-gray-50 hover:bg-white rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${selectedProjet === pwf.projet.id ? "border-[#C9A227]" : "border-transparent hover:border-gray-100"}`}
                            >
                              <div className="relative h-28 overflow-hidden">
                                <img src={pwf.projet.image} alt={pwf.projet.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />
                                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full text-white ${COULEUR_AVANCEMENT(pwf.projet.avancement)}`}>{pwf.projet.avancement}%</span>
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342]">{moisNom.slice(0, 3)}</span>
                                </div>
                              </div>
                              <div className="p-3">
                                <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{pwf.projet.nom}</p>
                                <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                                  <i className="ri-map-pin-line text-[#C9A227]" />{pwf.projet.commune}
                                </p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-[10px] font-bold text-[#C9A227]">{formatPrix(pwf.projet.prixMin)}</span>
                                  <span className="text-[9px] text-emerald-600">{dispo} {t("al2.dispo")}</span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* VUE PAR WILAYA */}
        {viewMode === "wilaya" && (
          <div className="space-y-4">
            {projetsParWilaya.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
                  <i className="ri-map-pin-line text-gray-300 text-2xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400">{t("al2.aucun.projet")}</p>
              </div>
            ) : (
              projetsParWilaya.map(([wilaya, pwfList]) => {
                const isExpanded = expandedWilaya === wilaya;
                const avgAvancement = Math.round(pwfList.reduce((s, p) => s + p.projet.avancement, 0) / pwfList.length);
                const prochaine = pwfList.sort((a, b) => a.date.getTime() - b.date.getTime())[0];
                return (
                  <div key={wilaya} className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
                    <button
                      onClick={() => setExpandedWilaya(isExpanded ? null : wilaya)}
                      className="w-full flex items-center gap-4 p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      {/* Icône wilaya */}
                      <div className="w-10 h-10 flex items-center justify-center bg-[#0A2342]/5 rounded-xl shrink-0">
                        <i className="ri-map-pin-2-line text-[#0A2342] text-lg" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-bold text-[#0A2342]">{wilaya}</p>
                        <p className="text-xs text-gray-400">{pwfList.length} {pwfList.length > 1 ? t("al2.projetsPlural") : t("al2.projets")} · {t("al2.prochain")} {prochaine.projet.datelivraison}</p>
                      </div>
                      {/* Barre avancement moyenne */}
                      <div className="hidden md:flex items-center gap-2 w-32">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-2 rounded-full ${COULEUR_AVANCEMENT(avgAvancement)}`} style={{ width: `${avgAvancement}%` }} />
                        </div>
                        <span className={`text-[10px] font-bold ${COULEUR_AVANCEMENT_TEXT(avgAvancement)} shrink-0`}>{avgAvancement}%</span>
                      </div>
                      {/* Badge count */}
                      <span className="w-7 h-7 flex items-center justify-center bg-[#0A2342] text-white text-xs font-bold rounded-full shrink-0">
                        {pwfList.length}
                      </span>
                      <i className={`ri-arrow-down-s-line text-gray-400 text-lg transition-transform duration-200 shrink-0 ${isExpanded ? "rotate-180" : ""}`} />
                    </button>

                    {isExpanded && (
                      <div className="border-t border-gray-50 p-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {pwfList.map((pwf) => {
                            const dispo = pwf.projet.biens.filter((b) => b.disponibilite === "Disponible").length;
                            return (
                              <Link
                                key={pwf.projet.id}
                                to={`/projet/${pwf.projet.id}`}
                                className="group bg-gray-50 rounded-2xl overflow-hidden hover:bg-white hover:border-[#C9A227]/40 border border-transparent transition-all cursor-pointer"
                              >
                                <div className="relative h-32 overflow-hidden">
                                  <img src={pwf.projet.image} alt={pwf.projet.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent" />
                                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full text-white ${COULEUR_AVANCEMENT(pwf.projet.avancement)}`}>{pwf.projet.avancement}%</span>
                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">{pwf.projet.type}</span>
                                  </div>
                                </div>
                                <div className="p-3">
                                  <p className="text-xs font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{pwf.projet.nom}</p>
                                  <p className="text-[10px] text-gray-400 mt-0.5">{pwf.projet.commune}</p>
                                  <div className="flex items-center justify-between mt-2">
                                    <span className="text-[10px] font-bold text-[#C9A227]">{formatPrix(pwf.projet.prixMin)}</span>
                                    <span className="text-[9px] text-emerald-600">{dispo} {t("al2.dispo")}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-2">
                                    <i className="ri-calendar-line text-[#C9A227] text-[10px]" />
                                    <span className="text-[9px] text-gray-400">{pwf.projet.datelivraison}</span>
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* VUE LISTE */}
        {viewMode === "liste" && (
          <div className="space-y-4">
            {MOIS_FR.map((mois, moisIdx) => {
              const projsDuMois = projetsParMois[moisIdx];
              if (projsDuMois.length === 0) return null;
              const isPast = new Date(selectedYear, moisIdx + 1, 0) < now;
              const isCurrent = moisIdx === currentMois && selectedYear === currentAnnee;

              return (
                <div key={mois}>
                  {/* En-tête mois */}
                  <div className={`flex items-center gap-3 mb-3 ${isPast ? "opacity-50" : ""}`}>
                    <div className={`w-8 h-8 flex items-center justify-center rounded-xl text-xs font-bold shrink-0 ${isCurrent ? "bg-[#C9A227] text-[#0A2342]" : "bg-[#0A2342]/5 text-[#0A2342]"}`}>
                      {(moisIdx + 1).toString().padStart(2, "0")}
                    </div>
                    <h3 className="text-sm font-bold text-[#0A2342]">{mois} {selectedYear}</h3>
                    {isCurrent && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#C9A227] text-[#0A2342]">{t("al2.maintenant")}</span>}
                    <div className="flex-1 h-px bg-gray-100" />
                  </div>

                  {/* Projets du mois */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-11">
                    {projsDuMois.map((pwf) => {
                      const dispo = pwf.projet.biens.filter((b) => b.disponibilite === "Disponible").length;
                      return (
                        <Link
                          key={pwf.projet.id}
                          to={`/projet/${pwf.projet.id}`}
                          className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer"
                        >
                          <div className="relative h-36 overflow-hidden">
                            <img
                              src={pwf.projet.image}
                              alt={pwf.projet.nom}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 to-transparent" />
                            <div className="absolute bottom-2 left-3 right-3">
                              <div className="flex items-center justify-between">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                  pwf.projet.disponibilite === "Disponible" ? "bg-emerald-500 text-white" : "bg-gray-500 text-white"
                                }`}>{pwf.projet.disponibilite}</span>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${COULEUR_AVANCEMENT(pwf.projet.avancement).replace("bg-", "bg-")} text-white`}>
                                  {pwf.projet.avancement}%
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="p-4">
                            <p className="text-sm font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">
                              {pwf.projet.nom}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                              <i className="ri-map-pin-line text-[#C9A227]" />
                              {pwf.projet.commune}, {pwf.projet.wilaya}
                            </p>
                            <div className="flex items-center justify-between mt-3">
                              <span className="text-xs font-bold text-[#C9A227]">{formatPrix(pwf.projet.prixMin)}</span>
                              <span className="text-[10px] text-emerald-600 font-semibold">{dispo} {t("al2.dispo")}</span>
                            </div>
                            {/* Barre avancement */}
                            <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-1 rounded-full ${COULEUR_AVANCEMENT(pwf.projet.avancement)}`} style={{ width: `${pwf.projet.avancement}%` }} />
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {projetsParAnnee.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
                  <i className="ri-calendar-2-line text-gray-300 text-2xl" />
                </div>
                <p className="text-sm font-semibold text-gray-400">{t("al2.aucune.annee")} {selectedYear}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
