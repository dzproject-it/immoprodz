import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { articlesComplets, categories } from "@/mocks/articlesComplets";

const PAGE_SIZE = 4;

const categoryColors: Record<string, string> = {
  Marché: "bg-[#0A2342] text-white",
  Financement: "bg-emerald-600 text-white",
  Investissement: "bg-[#C9A227] text-[#0A2342]",
  Conseils: "bg-rose-500 text-white",
};

export default function BlogPage() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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

  const featured = filtered.find((a) => a.featured) ?? filtered[0];
  const restAll = filtered.filter((a) => a.id !== featured?.id);
  const totalPages = Math.ceil(restAll.length / PAGE_SIZE);
  const rest = restAll.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Hero banner */}
      <div className="relative h-72 md:h-80 w-full overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=Algeria%20real%20estate%20blog%20editorial%20desk%20newspaper%20magazine%20modern%20journalism%20writing%20content%20creation%20professional%20workspace%20warm%20tones&width=1400&height=600&seq=bloghero&orientation=landscape"
          alt="Blog ImmoPromDZ"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-[#0A2342]/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/60 via-transparent to-[#0A2342]/70" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full pt-20 px-4 text-center w-full animate-[fadeInUp_0.5s_ease]">
          <span className="text-[#C9A227] text-xs font-bold tracking-widest uppercase mb-3">{t("blog.title")}</span>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3">{t("blog.title")}</h1>
          <p className="text-white/70 text-sm md:text-base max-w-xl">{t("blog.subtitle")}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-10 animate-[fadeInDown_0.4s_ease]">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === cat
                    ? "bg-[#0A2342] text-white"
                    : "bg-white text-[#0A2342] border border-gray-200 hover:border-[#0A2342]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
              <i className="ri-search-line text-gray-400 text-sm" />
            </div>
            <input
              type="text"
              placeholder={t("blog.search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-[#C9A227] transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <i className="ri-search-line text-4xl" />
            </div>
            <p className="font-semibold text-lg">{t("blog.noResults")}</p>
            <p className="text-sm mt-1">{t("blog.noResultsDesc")}</p>
          </div>
        ) : (
          <>
            {/* Featured article */}
            {featured && (
              <Link to={`/blog/${featured.slug}`} className="block group mb-10 reveal">
                <div className="relative rounded-2xl overflow-hidden h-[360px] md:h-[440px]">
                  <img
                    src={featured.imageBanner}
                    alt={featured.titre}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/90 via-[#0A2342]/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${categoryColors[featured.categorie] ?? "bg-gray-200 text-gray-700"}`}>
                        {featured.categorie}
                      </span>
                      <span className="text-xs font-semibold bg-white/20 text-white px-3 py-1 rounded-full">
                        {t("blog.featuredArticle")}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-3xl font-bold text-white mb-3 leading-tight max-w-2xl">{featured.titre}</h2>
                    <p className="text-white/70 text-sm max-w-xl line-clamp-2 mb-4 hidden md:block">{featured.resume}</p>
                    <div className="flex items-center gap-4 text-white/60 text-xs">
                      <div className="flex items-center gap-2">
                        <img src={featured.auteurAvatar} alt={featured.auteur} className="w-7 h-7 rounded-full object-cover" />
                        <span>{featured.auteur}</span>
                      </div>
                      <span>{featured.date}</span>
                      <span className="flex items-center gap-1">
                        <i className="ri-time-line" /> {featured.tempsLecture}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-eye-line" /> {featured.vues.toLocaleString()} vues
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Article grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((article, idx) => (
                  <Link key={article.id} to={`/blog/${article.slug}`} className={`group block bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-[#C9A227]/30 transition-all reveal delay-${Math.min((idx % 3 + 1) * 100, 300)}`}>
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={article.image}
                        alt={article.titre}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${categoryColors[article.categorie] ?? "bg-gray-200 text-gray-700"}`}>
                          {article.categorie}
                        </span>
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-[#0A2342] text-sm leading-snug mb-2 line-clamp-2 group-hover:text-[#C9A227] transition-colors">
                        {article.titre}
                      </h3>
                      <p className="text-gray-400 text-xs line-clamp-2 mb-4">{article.resume}</p>
                      <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                        <div className="flex items-center gap-1.5">
                          <img src={article.auteurAvatar} alt={article.auteur} className="w-5 h-5 rounded-full object-cover" />
                          <span className="font-medium text-[#0A2342]">{article.auteur}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <i className="ri-time-line" /> {article.tempsLecture}
                          </span>
                          <span className="flex items-center gap-1">
                            <i className="ri-eye-line" /> {article.vues.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:border-[#0A2342] text-gray-500 hover:text-[#0A2342] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <i className="ri-arrow-left-s-line text-lg" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      currentPage === page ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#0A2342]"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:border-[#0A2342] text-gray-500 hover:text-[#0A2342] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <i className="ri-arrow-right-s-line text-lg" />
                </button>
              </div>
            )}

            {/* Link to archives */}
            <div className="flex justify-center mt-6">
              <Link
                to="/blog/archives"
                className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#0A2342] text-[#0A2342] text-sm font-semibold rounded-xl hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-archive-line" /> {t("blog.archives")}
              </Link>
            </div>
          </>
        )}

        {/* Newsletter */}
        <div className="mt-16 rounded-2xl bg-[#0A2342] p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 reveal">
          <div className="flex-1">
            <p className="text-[#C9A227] text-xs font-bold tracking-widest uppercase mb-2">{t("blog.newsletter")}</p>
            <h3 className="text-white text-xl md:text-2xl font-bold mb-2">{t("blog.newsletter")}</h3>
            <p className="text-white/50 text-sm">{t("blog.newsletterDesc")}</p>
          </div>
          <form
            data-readdy-form
            action="https://readdy.ai/api/form/d7jpu62ue8m12f68gdlg"
            method="POST"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget as HTMLFormElement;
              const data = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
              try {
                await fetch("https://readdy.ai/api/form/d7jpu62ue8m12f68gdlg", {
                  method: "POST",
                  headers: { "Content-Type": "application/x-www-form-urlencoded" },
                  body: data.toString(),
                });
                form.reset();
              } catch { /* silent */ }
            }}
            className="flex flex-col sm:flex-row gap-3 w-full md:w-auto"
          >
            <input
              type="email"
              name="email"
              required
              placeholder={t("blog.emailPlaceholder")}
              className="px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm focus:outline-none focus:border-[#C9A227] min-w-64"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap text-sm"
            >
              {t("blog.subscribe")}
            </button>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
