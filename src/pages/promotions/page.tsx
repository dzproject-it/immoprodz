import { useState, useMemo, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import FiltresPanel from "./components/FiltresPanel";
import ProjetCardSelectable from "./components/ProjetCardSelectable";
import ComparaisonBar from "./components/ComparaisonBar";
import { useComparer } from "@/hooks/useComparer";
import { useProjets } from "@/hooks/useProjets";

interface Filtres {
  wilaya: string;
  type: string;
  gamme: string;
  disponibilite: string;
  budgetMin: string;
  budgetMax: string;
  recherche: string;
  superficieMin: string;
  superficieMax: string;
  nbPieces: string;
}

const defaultFiltres: Filtres = {
  wilaya: "",
  type: "",
  gamme: "",
  disponibilite: "",
  budgetMin: "",
  budgetMax: "",
  recherche: "",
  superficieMin: "",
  superficieMax: "",
  nbPieces: "",
};

const ITEMS_PER_PAGE = 6;

export default function PromotionsPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const [filtres, setFiltres] = useState<Filtres>(() => ({
    ...defaultFiltres,
    wilaya: searchParams.get("wilaya") || "",
    type: searchParams.get("type") || "",
    gamme: searchParams.get("gamme") || "",
    budgetMin: searchParams.get("prixMin") || "",
    budgetMax: searchParams.get("prixMax") || "",
    recherche: searchParams.get("q") || "",
    superficieMin: searchParams.get("supMin") || "",
    superficieMax: searchParams.get("supMax") || "",
    nbPieces: searchParams.get("pieces") || "",
    disponibilite: searchParams.get("dispo") || "",
  }));
  const [tri, setTri] = useState("recent");
  const [page, setPage] = useState(1);
  const { projets } = useProjets();
  const { selection, isSelected, toggle, clear, canAdd } = useComparer();

  // Sync URL params when they change (e.g. coming from search modal)
  useEffect(() => {
    setFiltres({
      wilaya: searchParams.get("wilaya") || "",
      type: searchParams.get("type") || "",
      gamme: searchParams.get("gamme") || "",
      budgetMin: searchParams.get("prixMin") || "",
      budgetMax: searchParams.get("prixMax") || "",
      recherche: searchParams.get("q") || "",
      superficieMin: searchParams.get("supMin") || "",
      superficieMax: searchParams.get("supMax") || "",
      nbPieces: searchParams.get("pieces") || "",
      disponibilite: searchParams.get("dispo") || "",
    });
    setPage(1);
  }, [searchParams]);

  const handleChange = (key: keyof Filtres, value: string) => {
    setFiltres((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setFiltres(defaultFiltres);
    setPage(1);
  };

  const filtered = useMemo(() => {
    let list = [...projets];
    if (filtres.wilaya) list = list.filter((p) => p.wilaya === filtres.wilaya);
    if (filtres.type) list = list.filter((p) => p.type === filtres.type);
    if (filtres.gamme) list = list.filter((p) => p.gamme === filtres.gamme);
    if (filtres.disponibilite) list = list.filter((p) => p.disponibilite === filtres.disponibilite);
    if (filtres.budgetMin) list = list.filter((p) => p.prixMin >= Number(filtres.budgetMin));
    if (filtres.budgetMax) list = list.filter((p) => p.prixMax <= Number(filtres.budgetMax));
    if (filtres.recherche) list = list.filter((p) => p.nom.toLowerCase().includes(filtres.recherche.toLowerCase()));
    if (filtres.superficieMin) list = list.filter((p) => p.biens.some((b) => b.superficie >= Number(filtres.superficieMin)));
    if (filtres.superficieMax) list = list.filter((p) => p.biens.some((b) => b.superficie <= Number(filtres.superficieMax)));
    if (filtres.nbPieces) list = list.filter((p) => p.biens.some((b) => b.type.includes(filtres.nbPieces) || b.type === filtres.nbPieces));

    if (tri === "prix_asc") list.sort((a, b) => a.prixMin - b.prixMin);
    else if (tri === "prix_desc") list.sort((a, b) => b.prixMin - a.prixMin);
    else if (tri === "avancement") list.sort((a, b) => b.avancement - a.avancement);
    else if (tri === "recent") list.sort((a, b) => {
      const da = a.dateAjout ?? "2000-01-01";
      const db = b.dateAjout ?? "2000-01-01";
      return db.localeCompare(da);
    });

    return list;
  }, [filtres, tri]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[#F8F8F8] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Hero Banner */}
      <section className="relative h-52 md:h-72 flex items-end">
        <div className="absolute inset-0">
          <img
            src="https://readdy.ai/api/search-image?query=modern%20apartment%20buildings%20Algeria%20cityscape%20aerial%20view%20residential%20district%20urban%20development%20panorama%20blue%20sky&width=1920&height=500&seq=promo-banner&orientation=landscape"
            alt="Promotions immobilières Algérie"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/90 to-[#0A2342]/60" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pb-10 w-full animate-[fadeInUp_0.5s_ease]">
          <nav className="flex items-center gap-2 text-white/50 text-xs mb-3 flex-wrap">
            <a href="/" className="hover:text-white transition-colors">{t("projet.breadcrumb.home")}</a>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white">{t("promo.page.title")}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t("promo.page.title").split(" ")[0]} <span className="text-[#C9A227]">{t("promo.page.title").split(" ").slice(1).join(" ")}</span>
          </h1>
          <p className="text-white/70 mt-2 text-sm">
            {t("promo.page.subtitle")}
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filtres */}
          <div className="w-full lg:w-72 flex-shrink-0 animate-[slideInLeft_0.4s_ease]">
            <FiltresPanel
              filtres={filtres}
              onChange={handleChange}
              onReset={handleReset}
              count={filtered.length}
            />
          </div>

          {/* Main content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 animate-[fadeInDown_0.4s_ease]">
              <p className="text-gray-500 text-sm">
                <strong className="text-[#0A2342]">{filtered.length}</strong> {t("promo.page.count")}
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <Link
                  to="/comparer"
                  className="flex items-center gap-2 px-4 py-2 border border-[#0A2342]/20 rounded-lg text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-layout-column-line" />
                  {t("promo.page.compare")}
                </Link>
                <span className="text-xs text-gray-400">{t("promo.filter.sortBy")} :</span>
                <select
                  value={tri}
                  onChange={(e) => setTri(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  <option value="recent">{t("promo.filter.sort.recent")}</option>
                  <option value="prix_asc">{t("promo.filter.sort.priceAsc")}</option>
                  <option value="prix_desc">{t("promo.filter.sort.priceDesc")}</option>
                  <option value="avancement">{t("promo.filter.sort.progress")}</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {Object.entries(filtres).some(([, v]) => v !== "") && (
              <div className="flex flex-wrap gap-2 mb-6">
                {filtres.wilaya && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342]/10 text-[#0A2342] text-xs rounded-full">
                    <i className="ri-map-pin-line" /> {filtres.wilaya}
                    <button onClick={() => handleChange("wilaya", "")} className="ml-1 cursor-pointer">×</button>
                  </span>
                )}
                {filtres.type && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342]/10 text-[#0A2342] text-xs rounded-full">
                    {t(({
                      "Résidence": "promo.type.residence",
                      "Immeuble": "promo.type.immeuble",
                      "Lotissement": "promo.type.lotissement",
                      "Local commercial": "promo.type.local",
                    } as Record<string, string>)[filtres.type] as any)}
                    <button onClick={() => handleChange("type", "")} className="ml-1 cursor-pointer">×</button>
                  </span>
                )}
                {filtres.gamme && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C9A227]/10 text-[#C9A227] text-xs rounded-full">
                    {t(({
                      "Économique": "promo.gamme.economique",
                      "Promotionnel": "promo.gamme.promotionnel",
                      "Haut standing": "promo.gamme.hautstanding",
                    } as Record<string, string>)[filtres.gamme] as any)}
                    <button onClick={() => handleChange("gamme", "")} className="ml-1 cursor-pointer">×</button>
                  </span>
                )}
                {filtres.disponibilite && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 text-xs rounded-full">
                    {t(({
                      "Disponible": "promo.dispo.disponible",
                      "Réservé": "promo.dispo.reserve",
                      "Vendu": "promo.dispo.vendu",
                    } as Record<string, string>)[filtres.disponibilite] as any)}
                    <button onClick={() => handleChange("disponibilite", "")} className="ml-1 cursor-pointer">×</button>
                  </span>
                )}
              </div>
            )}

            {/* Grid */}
            {paginated.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {paginated.map((projet, idx) => (
                  <div key={projet.id} className={`reveal delay-${Math.min((idx % 3 + 1) * 100, 300)}`}>
                    <ProjetCardSelectable
                      projet={projet}
                      isSelected={isSelected(projet.id)}
                      canAdd={canAdd}
                      onToggle={toggle}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <i className="ri-building-2-line text-gray-300 text-5xl" />
                </div>
                <h3 className="text-[#0A2342] font-semibold text-lg mb-2">{t("promo.page.noResults")}</h3>
                <p className="text-gray-400 text-sm">{t("promo.page.noResultsDesc")}</p>
                <button
                  onClick={handleReset}
                  className="mt-4 px-6 py-2.5 bg-[#C9A227] text-[#0A2342] font-semibold rounded-full text-sm cursor-pointer"
                >
                  {t("promo.page.resetFilters")}
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-[#C9A227] hover:text-[#C9A227] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <i className="ri-arrow-left-s-line" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium cursor-pointer transition-colors ${
                      page === p
                        ? "bg-[#0A2342] text-white"
                        : "border border-gray-200 text-gray-500 hover:border-[#C9A227] hover:text-[#C9A227]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-[#C9A227] hover:text-[#C9A227] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <i className="ri-arrow-right-s-line" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
      <ComparaisonBar selection={selection} onRemove={toggle} onClear={clear} />
    </div>
  );
}
