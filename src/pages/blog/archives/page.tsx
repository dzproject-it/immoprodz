import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { articlesComplets, categories } from "@/mocks/articlesComplets";

const PAGE_SIZE = 4;

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  Marché: { bg: "bg-[#0A2342]", text: "text-white", border: "border-[#0A2342]" },
  Financement: { bg: "bg-emerald-600", text: "text-white", border: "border-emerald-600" },
  Investissement: { bg: "bg-[#C9A227]", text: "text-[#0A2342]", border: "border-[#C9A227]" },
  Conseils: { bg: "bg-rose-500", text: "text-white", border: "border-rose-500" },
};

const categoryBgLight: Record<string, string> = {
  Marché: "bg-[#0A2342]/5",
  Financement: "bg-emerald-50",
  Investissement: "bg-[#C9A227]/10",
  Conseils: "bg-rose-50",
};

export default function ArchivesBlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get("categorie") ?? "Tous";
  const initialPage = parseInt(searchParams.get("page") ?? "1", 10);

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    return articlesComplets.filter((a) => {
      const matchCat = activeCategory === "Tous" || a.categorie === activeCategory;
      const query = searchQuery.toLowerCase();
      const matchSearch =
        !query ||
        a.titre.toLowerCase().includes(query) ||
        a.resume.toLowerCase().includes(query) ||
        a.tags.some((t) => t.toLowerCase().includes(query));
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
    setSearchParams({ categorie: cat, page: "1" });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSearchParams({ categorie: activeCategory, page: String(page) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const statsByCategory = useMemo(() => {
    return categories.filter((c) => c !== "Tous").map((cat) => ({
      cat,
      count: articlesComplets.filter((a) => a.categorie === cat).length,
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F7F4] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Header */}
      <div className="bg-[#0A2342] pt-28 pb-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 text-white/40 text-xs mb-4">
            <Link to="/blog" className="hover:text-[#C9A227] transition-colors cursor-pointer">Blog</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/70">Archives</span>
            {activeCategory !== "Tous" && (
              <>
                <i className="ri-arrow-right-s-line" />
                <span className="text-[#C9A227]">{activeCategory}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-white mb-3">
            {activeCategory === "Tous" ? "Tous les articles" : `Archives — ${activeCategory}`}
          </h1>
          <p className="text-white/50 text-sm">
            {filtered.length} article{filtered.length > 1 ? "s" : ""} trouvé{filtered.length > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Search */}
            <div className="relative mb-6">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
                <i className="ri-search-line text-gray-400 text-sm" />
              </div>
              <input
                type="text"
                placeholder="Rechercher un article…"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-3 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#C9A227] transition-colors"
              />
            </div>

            {paginated.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <i className="ri-search-line text-4xl" />
                </div>
                <p className="font-semibold text-lg">Aucun article trouvé</p>
                <p className="text-sm mt-1">Essayez d&apos;autres mots-clés</p>
              </div>
            ) : (
              <div className="space-y-5">
                {paginated.map((article) => {
                  const cc = categoryColors[article.categorie];
                  return (
                    <Link
                      key={article.id}
                      to={`/blog/${article.slug}`}
                      className="group flex flex-col sm:flex-row gap-4 bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/30 transition-all"
                    >
                      <div className="relative w-full sm:w-52 h-40 sm:h-auto shrink-0 overflow-hidden">
                        <img
                          src={article.image}
                          alt={article.titre}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cc ? `${cc.bg} ${cc.text}` : "bg-gray-200 text-gray-600"}`}>
                            {article.categorie}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 flex flex-col justify-between flex-1">
                        <div>
                          <h2 className="font-bold text-[#0A2342] text-base leading-snug mb-2 group-hover:text-[#C9A227] transition-colors line-clamp-2">
                            {article.titre}
                          </h2>
                          <p className="text-gray-400 text-xs line-clamp-2 mb-3">{article.resume}</p>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {article.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <div className="flex items-center gap-2">
                            <img src={article.auteurAvatar} alt={article.auteur} className="w-6 h-6 rounded-full object-cover" />
                            <span className="font-medium text-[#0A2342]">{article.auteur}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span>{article.date}</span>
                            <span className="flex items-center gap-1"><i className="ri-time-line" /> {article.tempsLecture}</span>
                            <span className="flex items-center gap-1"><i className="ri-eye-line" /> {article.vues.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:border-[#0A2342] text-gray-500 hover:text-[#0A2342] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <i className="ri-arrow-left-s-line text-lg" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors cursor-pointer ${currentPage === page ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#0A2342] hover:text-[#0A2342]"}`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:border-[#0A2342] text-gray-500 hover:text-[#0A2342] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <i className="ri-arrow-right-s-line text-lg" />
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <p className="text-center text-xs text-gray-400 mt-3">
                Page {currentPage} sur {totalPages} · {filtered.length} articles
              </p>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-72 shrink-0 space-y-6">
            {/* Catégories */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-[#0A2342] mb-4">Catégories</h3>
              <div className="space-y-2">
                {["Tous", ...statsByCategory.map((s) => s.cat)].map((cat) => {
                  const count = cat === "Tous" ? articlesComplets.length : statsByCategory.find((s) => s.cat === cat)?.count ?? 0;
                  const cc = cat !== "Tous" ? categoryColors[cat] : null;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${activeCategory === cat ? "bg-[#0A2342] text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"}`}
                    >
                      <div className="flex items-center gap-2">
                        {cc && activeCategory !== cat && (
                          <span className={`w-2 h-2 rounded-full ${cc.bg}`} />
                        )}
                        <span>{cat}</span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${activeCategory === cat ? "bg-white/20 text-white" : `${cat !== "Tous" && categoryBgLight[cat] ? categoryBgLight[cat] : "bg-gray-200"} text-gray-600`}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Articles populaires */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-[#0A2342] mb-4">Articles populaires</h3>
              <div className="space-y-3">
                {[...articlesComplets].sort((a, b) => b.vues - a.vues).slice(0, 4).map((article, idx) => (
                  <Link
                    key={article.id}
                    to={`/blog/${article.slug}`}
                    className="flex items-start gap-3 group cursor-pointer"
                  >
                    <span className="text-2xl font-bold text-gray-100 group-hover:text-[#C9A227] transition-colors leading-none mt-0.5 w-8 shrink-0 text-center">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#0A2342] line-clamp-2 group-hover:text-[#C9A227] transition-colors leading-snug">
                        {article.titre}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                        <i className="ri-eye-line" /> {article.vues.toLocaleString()} vues
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Tags cloud */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-[#0A2342] mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(articlesComplets.flatMap((a) => a.tags))).slice(0, 16).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="px-3 py-1 bg-gray-100 hover:bg-[#C9A227]/10 hover:text-[#0A2342] text-gray-500 text-xs rounded-full transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Back to blog */}
            <Link
              to="/blog"
              className="flex items-center justify-center gap-2 w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line" /> Retour au blog
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
