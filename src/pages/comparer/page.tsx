import React, { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import ScoresPonderes from "./components/ScoresPonderes";
import { type Projet } from "@/mocks/projets";
import { useProjets } from "@/hooks/useProjets";

function formatPrix(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

function ProjetSelector({
  selected,
  excluded,
  onSelect,
  label,
  allProjets,
}: {
  selected: Projet | null;
  excluded: string[];
  onSelect: (p: Projet | null) => void;
  label: string;
  allProjets: Projet[];
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const options = allProjets.filter(
    (p) => !excluded.includes(p.id) && p.nom.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      <div
        className="border-2 border-dashed border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:border-[#C9A227] transition-colors"
        onClick={() => setOpen(true)}
      >
        {selected ? (
          <div className="relative">
            <img src={selected.image} alt={selected.nom} className="w-full h-40 object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/80 to-transparent" />
            <button
              onClick={(e) => { e.stopPropagation(); onSelect(null); }}
              className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-sm" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <p className="text-white font-bold text-sm leading-tight">{selected.nom}</p>
              <p className="text-white/70 text-xs">{selected.wilaya}</p>
            </div>
          </div>
        ) : (
          <div className="h-40 flex flex-col items-center justify-center gap-2 text-gray-300 hover:text-[#C9A227] transition-colors">
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100">
              <i className="ri-add-line text-xl" />
            </div>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs opacity-70">{t("comparer.selector.clickToChoose")}</p>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.4)" }}>
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden animate-[fadeInUp_0.2s_ease]" style={{ boxShadow: "0 12px 48px rgba(10,35,66,0.22)" }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {t("comparer.selector.modal.title")}
              </h3>
              <button onClick={() => { setOpen(false); setSearch(""); }} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-gray-100">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  autoFocus
                  type="text"
                  placeholder={t("comparer.selector.modal.search")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {options.length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-8">{t("comparer.selector.modal.empty")}</p>
              ) : (
                options.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => { onSelect(p); setOpen(false); setSearch(""); }}
                    className="w-full flex items-center gap-3 px-5 py-3 hover:bg-[#0A2342]/5 transition-colors cursor-pointer text-left"
                  >
                    <img src={p.image} alt={p.nom} className="w-14 h-10 rounded-lg object-cover object-top shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0A2342] truncate">{p.nom}</p>
                      <p className="text-xs text-gray-400">{p.wilaya} · {p.type}</p>
                    </div>
                    <span className="text-xs text-[#C9A227] font-bold shrink-0">{formatPrix(p.prixMin)}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ComparerPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { projets } = useProjets();
  const [projet1, setProjet1] = useState<Projet | null>(null);
  const [projet2, setProjet2] = useState<Projet | null>(null);
  const [projet3, setProjet3] = useState<Projet | null>(null);
  const [nb, setNb] = useState<2 | 3>(2);

  useEffect(() => {
    if (projets.length === 0) return;
    const p1 = searchParams.get("p1");
    const p2 = searchParams.get("p2");
    const p3 = searchParams.get("p3");
    setProjet1(p1 ? (projets.find((p) => p.id === p1) ?? projets[0]) : projets[0]);
    setProjet2(p2 ? (projets.find((p) => p.id === p2) ?? projets[2]) : projets[2]);
    if (p3) { setProjet3(projets.find((p) => p.id === p3) ?? null); setNb(3); }
  }, [searchParams, projets]);

  const selections = [projet1, projet2, projet3];
  const activeProjects = selections.filter(Boolean) as Projet[];

  const excluded1 = useMemo(() => [projet2, projet3].filter(Boolean).map((p) => p!.id), [projet2, projet3]);
  const excluded2 = useMemo(() => [projet1, projet3].filter(Boolean).map((p) => p!.id), [projet1, projet3]);
  const excluded3 = useMemo(() => [projet1, projet2].filter(Boolean).map((p) => p!.id), [projet1, projet2]);

  const colClass = nb === 3 ? "grid-cols-3" : "grid-cols-2";

  type CompareRow = {
    labelKey: string;
    icon: string;
    render: (p: Projet) => string | number | React.ReactElement;
  };

  const ROWS: CompareRow[] = [
    { labelKey: "comparer.table.wilaya", icon: "ri-map-pin-line", render: (p) => `${p.wilaya} – ${p.commune}` },
    {
      labelKey: "comparer.table.type", icon: "ri-building-2-line",
      render: (p) => <span className="inline-block text-xs font-semibold text-[#C9A227] bg-[#C9A227]/10 px-2.5 py-1 rounded-full">{p.type}</span>,
    },
    {
      labelKey: "comparer.table.gamme", icon: "ri-star-line",
      render: (p) => {
        const cfg: Record<string, string> = { "Haut standing": "bg-amber-50 text-amber-700", "Promotionnel": "bg-emerald-50 text-emerald-700", "Économique": "bg-sky-50 text-sky-700" };
        return <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${cfg[p.gamme] ?? ""}`}>{p.gamme}</span>;
      },
    },
    {
      labelKey: "comparer.table.availability", icon: "ri-checkbox-circle-line",
      render: (p) => {
        const cfg: Record<string, string> = { "Disponible": "bg-green-50 text-green-700", "Réservé": "bg-orange-50 text-orange-700", "Vendu": "bg-red-50 text-red-600" };
        return <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${cfg[p.disponibilite] ?? ""}`}>{p.disponibilite}</span>;
      },
    },
    { labelKey: "comparer.table.priceMin", icon: "ri-money-dollar-circle-line", render: (p) => <span className="font-bold text-[#0A2342]">{formatPrix(p.prixMin)}</span> },
    { labelKey: "comparer.table.priceMax", icon: "ri-money-dollar-circle-line", render: (p) => <span className="font-bold text-[#0A2342]">{formatPrix(p.prixMax)}</span> },
    {
      labelKey: "comparer.table.progress", icon: "ri-tools-line",
      render: (p) => (
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-1.5 bg-[#C9A227] rounded-full" style={{ width: `${p.avancement}%` }} />
          </div>
          <span className="text-xs font-bold text-[#C9A227] whitespace-nowrap">{p.avancement}%</span>
        </div>
      ),
    },
    { labelKey: "comparer.table.delivery", icon: "ri-calendar-line", render: (p) => p.datelivraison },
    { labelKey: "comparer.table.floors", icon: "ri-building-line", render: (p) => p.nbEtages > 0 ? t("comparer.table.floors_count", { n: p.nbEtages }) : "—" },
    { labelKey: "comparer.table.apartments", icon: "ri-home-4-line", render: (p) => p.nbAppartements > 0 ? t("comparer.table.apartments_count", { n: p.nbAppartements }) : "—" },
    { labelKey: "comparer.table.locals", icon: "ri-store-2-line", render: (p) => p.nbLocaux > 0 ? t("comparer.table.locals_count", { n: p.nbLocaux }) : "—" },
    { labelKey: "comparer.table.parkings", icon: "ri-parking-box-line", render: (p) => p.nbParkings > 0 ? t("comparer.table.parkings_count", { n: p.nbParkings }) : "—" },
    {
      labelKey: "comparer.table.elevator", icon: "ri-arrow-up-down-line",
      render: (p) => p.ascenseur
        ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-line" /> {t("comparer.table.yes")}</span>
        : <span className="flex items-center gap-1 text-gray-400 text-xs font-semibold"><i className="ri-close-line" /> {t("comparer.table.no")}</span>,
    },
    {
      labelKey: "comparer.table.cnl", icon: "ri-shield-check-line",
      render: (p) => p.conformiteCNL
        ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-line" /> {t("comparer.table.eligible")}</span>
        : <span className="flex items-center gap-1 text-gray-400 text-xs font-semibold"><i className="ri-close-line" /> {t("comparer.table.notEligible")}</span>,
    },
    {
      labelKey: "comparer.table.lpa", icon: "ri-shield-check-line",
      render: (p) => p.conformiteLPA
        ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><i className="ri-check-line" /> {t("comparer.table.eligible")}</span>
        : <span className="flex items-center gap-1 text-gray-400 text-xs font-semibold"><i className="ri-close-line" /> {t("comparer.table.notEligible")}</span>,
    },
    { labelKey: "comparer.table.promoteur", icon: "ri-user-star-line", render: (p) => <span className="text-xs text-gray-600">{p.promoteur}</span> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero Banner */}
      <section className="relative h-48 md:h-64 flex items-end">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=modern%20real%20estate%20comparison%20side%20by%20side%20buildings%20Algeria%20residential%20premium%20architectural%20photography%20minimal%20clean%20background&width=1920&height=500&seq=comparer-banner&orientation=landscape"
            alt={t("comparer.hero.title")}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/90 to-[#0A2342]/60" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pb-8 w-full">
          <nav className="flex items-center gap-2 text-white/50 text-xs mb-3 flex-wrap">
            <a href="/" className="hover:text-white transition-colors">{t("comparer.hero.breadcrumb.home")}</a>
            <i className="ri-arrow-right-s-line" />
            <Link to="/promotions" className="hover:text-white transition-colors">{t("comparer.hero.breadcrumb.promotions")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("comparer.hero.breadcrumb.current")}</span>
          </nav>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {t("comparer.hero.title").split(" ").slice(0, -1).join(" ")}{" "}
                <span className="text-[#C9A227]">{t("comparer.hero.title").split(" ").slice(-1)}</span>
              </h1>
              <p className="text-white/70 mt-1 text-sm">{t("comparer.hero.subtitle")}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/60 text-xs">{t("comparer.hero.columns")}</span>
              {([2, 3] as const).map((n) => (
                <button
                  key={n}
                  onClick={() => { setNb(n); if (n === 2) setProjet3(null); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${nb === n ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/10 text-white hover:bg-white/20"}`}
                >
                  {n} {t("comparer.hero.projects")}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {/* Selectors */}
        <div className={`grid ${colClass} gap-5 mb-8`}>
          <div className="animate-[fadeInUp_0.4s_ease]">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("comparer.selector.projectA")}</p>
            <ProjetSelector selected={projet1} excluded={excluded1} onSelect={setProjet1} label={t("comparer.selector.addA")} allProjets={projets} />
          </div>
          <div className="animate-[fadeInUp_0.5s_ease]">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("comparer.selector.projectB")}</p>
            <ProjetSelector selected={projet2} excluded={excluded2} onSelect={setProjet2} label={t("comparer.selector.addB")} allProjets={projets} />
          </div>
          {nb === 3 && (
            <div className="animate-[fadeInUp_0.6s_ease]">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("comparer.selector.projectC")}</p>
              <ProjetSelector selected={projet3} excluded={excluded3} onSelect={setProjet3} label={t("comparer.selector.addC")} allProjets={projets} />
            </div>
          )}
        </div>

        {/* Comparison table */}
        {activeProjects.length < 2 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 animate-[fadeIn_0.5s_ease]">
            <div className="w-16 h-16 flex items-center justify-center mx-auto rounded-full bg-gray-100 mb-4">
              <i className="ri-layout-column-line text-3xl text-gray-300" />
            </div>
            <h3 className="text-[#0A2342] font-semibold mb-2">{t("comparer.empty.title")}</h3>
            <p className="text-gray-400 text-sm">{t("comparer.empty.subtitle")}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-[fadeIn_0.4s_ease]">
            {/* Sticky header names */}
            <div className={`grid ${nb === 3 ? "grid-cols-[200px_1fr_1fr_1fr]" : "grid-cols-[200px_1fr_1fr]"} border-b border-gray-100 bg-[#0A2342]/[0.03]`}>
              <div className="p-4 border-r border-gray-100">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("comparer.table.criteria")}</span>
              </div>
              {activeProjects.map((p) => (
                <div key={p.id} className="p-4 border-r border-gray-100 last:border-r-0">
                  <p className="text-sm font-bold text-[#0A2342] truncate">{p.nom}</p>
                  <p className="text-xs text-gray-400 truncate">{p.wilaya}</p>
                </div>
              ))}
              {nb === 3 && activeProjects.length === 2 && <div className="p-4" />}
            </div>

            {ROWS.map((row, i) => (
              <div
                key={row.labelKey}
                className={`grid ${nb === 3 ? "grid-cols-[200px_1fr_1fr_1fr]" : "grid-cols-[200px_1fr_1fr]"} border-b border-gray-50 last:border-b-0 ${i % 2 === 0 ? "" : "bg-gray-50/40"}`}
              >
                <div className="p-4 border-r border-gray-100 flex items-center gap-2.5">
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <i className={`${row.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <span className="text-xs font-semibold text-gray-600 whitespace-nowrap">{t(row.labelKey)}</span>
                </div>
                {activeProjects.map((p) => (
                  <div key={p.id} className="p-4 border-r border-gray-100 last:border-r-0 flex items-center text-sm text-gray-700">
                    {row.render(p)}
                  </div>
                ))}
                {nb === 3 && activeProjects.length === 2 && <div className="p-4 border-r border-gray-100 last:border-r-0" />}
              </div>
            ))}

            {/* CTA row */}
            <div className={`grid ${nb === 3 ? "grid-cols-[200px_1fr_1fr_1fr]" : "grid-cols-[200px_1fr_1fr]"} border-t border-gray-200 bg-[#0A2342]/[0.02]`}>
              <div className="p-4 flex items-center">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("comparer.table.actions")}</span>
              </div>
              {activeProjects.map((p) => (
                <div key={p.id} className="p-4 border-l border-gray-100">
                  <Link
                    to={`/projet/${p.id}`}
                    className="block text-center py-2.5 px-4 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t("comparer.table.viewProject")}
                  </Link>
                </div>
              ))}
              {nb === 3 && activeProjects.length === 2 && <div className="p-4" />}
            </div>
          </div>
        )}

        {/* Scores pondérés */}
        {activeProjects.length >= 2 && (
          <ScoresPonderes projets={activeProjects} />
        )}

        {/* All projects shortcut */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400 mb-3">{t("comparer.footer.text")}</p>
          <Link
            to="/promotions"
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#0A2342]/20 rounded-xl text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-building-2-line" />
            {t("comparer.footer.cta")}
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
