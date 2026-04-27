import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { articles } from "@/mocks/articles";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const CATEGORIE_COLORS: Record<string, string> = {
  "Marché": "bg-[#0A2342]/8 text-[#0A2342]",
  "Financement": "bg-emerald-50 text-emerald-700",
  "Investissement": "bg-[#C9A227]/10 text-[#C9A227]",
  "Conseils": "bg-rose-50 text-rose-600",
};

function ArticleCard({ article, featured = false }: { article: typeof articles[0]; featured?: boolean }) {
  if (featured) {
    return (
      <Link
        to={`/blog/${article.slug}`}
        className="group relative rounded-2xl overflow-hidden block h-full min-h-[420px] cursor-pointer"
      >
        <img
          src={article.image}
          alt={article.titre}
          className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/92 via-[#0A2342]/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end p-7">
          <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 self-start ${CATEGORIE_COLORS[article.categorie] ?? "bg-white/20 text-white"}`}>
            {article.categorie}
          </span>
          <h3 className="text-2xl font-bold text-white leading-tight mb-3 group-hover:text-[#C9A227] transition-colors">
            {article.titre}
          </h3>
          <p className="text-white/65 text-sm leading-relaxed mb-5 line-clamp-2">{article.resume}</p>
          <div className="flex items-center gap-3 text-white/50 text-xs">
            <div className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10">
              <i className="ri-user-line text-xs" />
            </div>
            <span className="text-white/70 font-medium">{article.auteur}</span>
            <span>·</span>
            <span>{article.date}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <i className="ri-time-line" />
              {article.tempsLecture}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group flex gap-4 items-start cursor-pointer hover:bg-white/60 p-3 -mx-3 rounded-xl transition-colors"
    >
      <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
        <img
          src={article.image}
          alt={article.titre}
          className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      <div className="flex-1 min-w-0">
        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5 ${CATEGORIE_COLORS[article.categorie] ?? "bg-gray-100 text-gray-500"}`}>
          {article.categorie}
        </span>
        <h4 className="text-sm font-bold text-[#0A2342] leading-tight mb-1 group-hover:text-[#C9A227] transition-colors line-clamp-2">
          {article.titre}
        </h4>
        <div className="flex items-center gap-2 text-[10px] text-gray-400">
          <span>{article.date}</span>
          <span>·</span>
          <span className="flex items-center gap-0.5">
            <i className="ri-time-line" />
            {article.tempsLecture}
          </span>
        </div>
      </div>
    </Link>
  );
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useScrollReveal();
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={`scroll-reveal ${className}`}>
      {children}
    </div>
  );
}

export default function ActualitesBlog() {
  const { t } = useTranslation();
  const featured = articles[0];
  const secondary = articles.slice(1);

  return (
    <section className="py-20 bg-[#F5F4F0]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("home.blog.badge")}</span>
            <h2
              className="text-3xl md:text-4xl font-bold text-[#0A2342] mt-2 leading-tight"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              {t("home.blog.heading")}
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0A2342]/20 rounded-xl text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t("home.blog.allArticles")}
            <i className="ri-arrow-right-line" />
          </Link>
        </RevealSection>

        {/* Grid layout */}
        <RevealSection>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Featured article — 3 cols */}
            <div className="lg:col-span-3">
              <ArticleCard article={featured} featured />
            </div>

            {/* Secondary articles — 2 cols */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 flex flex-col justify-between gap-1">
              <div>
                <p className="text-xs font-bold text-[#C9A227] uppercase tracking-widest mb-5">
                  {t("home.blog.recentArticles")}
                </p>
                <div className="space-y-1 divide-y divide-gray-100">
                  {secondary.map((article) => (
                    <div key={article.id} className="py-3 first:pt-0 last:pb-0">
                      <ArticleCard article={article} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Newsletter mini CTA */}
              <div className="mt-6 pt-5 border-t border-gray-100">
                <div className="bg-[#0A2342]/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 flex items-center justify-center">
                      <i className="ri-mail-send-line text-[#C9A227]" />
                    </div>
                    <span className="text-xs font-bold text-[#0A2342]">{t("home.blog.newsletter")}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mb-3 leading-relaxed">
                    {t("home.blog.newsletterDesc")}
                  </p>
                  <Link
                    to="/contact"
                    className="block text-center py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t("home.blog.subscribeFree")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Catégories pills */}
        <RevealSection className="mt-8 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-gray-400 mr-2">{t("home.blog.browseByTheme")} :</span>
          {["Marché", "Financement", "Investissement", "Conseils", "Actualités"].map((cat) => (
            <Link
              key={cat}
              to={`/blog?categorie=${cat}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${CATEGORIE_COLORS[cat] ?? "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {cat}
            </Link>
          ))}
        </RevealSection>
      </div>
    </section>
  );
}
