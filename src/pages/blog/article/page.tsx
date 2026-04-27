import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { articlesComplets } from "@/mocks/articlesComplets";

const categoryColors: Record<string, string> = {
  Marché: "bg-[#0A2342] text-white",
  Financement: "bg-emerald-600 text-white",
  Investissement: "bg-[#C9A227] text-[#0A2342]",
  Conseils: "bg-rose-500 text-white",
};

function renderContenu(lines: string[]) {
  return lines.map((line, i) => {
    if (line.startsWith("## ")) {
      return (
        <h2 key={i} className="text-lg md:text-xl font-bold text-[#0A2342] mt-8 mb-3">
          {line.replace("## ", "")}
        </h2>
      );
    }
    return (
      <p key={i} className="text-gray-600 text-sm leading-relaxed mb-4">
        {line}
      </p>
    );
  });
}

export default function ArticlePage() {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const article = articlesComplets.find((a) => a.slug === slug);
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center font-['Poppins',sans-serif]">
        <h1 className="text-2xl font-bold text-[#0A2342] mb-4">{t("article.notFound")}</h1>
        <Link to="/blog" className="text-[#C9A227] hover:underline">{t("article.backToBlog")}</Link>
      </div>
    );
  }

  const relatedArticles = articlesComplets.filter(
    (a) => a.id !== article.id && (a.categorie === article.categorie || a.featured)
  ).slice(0, 3);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] font-['Poppins',sans-serif]">
      <Navbar forceScrolled />

      {/* Banner */}
      <div className="relative h-80 md:h-[420px] w-full overflow-hidden">
        <img
          src={article.imageBanner}
          alt={article.titre}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-[#0A2342]/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0A2342]/80" />
        <div className="relative z-10 flex flex-col justify-end h-full pt-20 pb-8 px-4 md:px-8 max-w-4xl mx-auto w-full">
          <div className="flex flex-wrap gap-2 mb-3 animate-[fadeInUp_0.4s_ease]">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${categoryColors[article.categorie] ?? "bg-gray-200 text-gray-700"}`}>
              {article.categorie}
            </span>
            {article.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-xs bg-white/20 text-white px-3 py-1 rounded-full font-medium">
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-xl md:text-4xl font-bold text-white leading-tight mb-4 animate-[fadeInUp_0.5s_ease]">{article.titre}</h1>
          <div className="flex flex-wrap items-center gap-4 text-white/60 text-xs animate-[fadeInUp_0.6s_ease]">
            <div className="flex items-center gap-2">
              <img src={article.auteurAvatar} alt={article.auteur} className="w-8 h-8 rounded-full object-cover border-2 border-white/30" />
              <div>
                <p className="text-white font-semibold text-sm">{article.auteur}</p>
                <p className="text-white/50">{article.auteurRole}</p>
              </div>
            </div>
            <span>{article.date}</span>
            <span className="flex items-center gap-1"><i className="ri-time-line" /> {article.tempsLecture}</span>
            <span className="flex items-center gap-1"><i className="ri-eye-line" /> {t("article.views", { count: article.vues.toLocaleString() })}</span>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs text-gray-400 flex-wrap">
            <Link to="/" className="hover:text-[#C9A227] transition-colors">{t("article.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <Link to="/blog" className="hover:text-[#C9A227] transition-colors">{t("article.breadcrumb.blog")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-[#0A2342] font-medium line-clamp-1">{article.titre}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Article content */}
          <article className="lg:col-span-2 bg-white rounded-2xl p-6 md:p-10 border border-gray-100 animate-[fadeInUp_0.4s_ease]">
            <p className="text-gray-500 text-base leading-relaxed mb-6 font-medium border-l-4 border-[#C9A227] pl-4">
              {article.resume}
            </p>
            <div>{renderContenu(article.contenu)}</div>

            {/* Tags */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-3 font-semibold uppercase tracking-wider">{t("article.tags")}</p>
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    to="/blog"
                    className="text-xs px-3 py-1.5 bg-[#F5F5F5] text-[#0A2342] rounded-full hover:bg-[#C9A227]/20 hover:text-[#0A2342] transition-colors font-medium"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Share */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-3 font-semibold uppercase tracking-wider">{t("article.share")}</p>
              <div className="flex gap-3 flex-wrap">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#1877F2] text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <div className="w-4 h-4 flex items-center justify-center"><i className="ri-facebook-fill" /></div>
                  Facebook
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(article.titre + " " + window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#25D366] text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <div className="w-4 h-4 flex items-center justify-center"><i className="ri-whatsapp-line" /></div>
                  WhatsApp
                </a>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-[#0A2342] text-xs font-semibold rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className={copied ? "ri-check-line text-green-600" : "ri-link"} />
                  </div>
                  {copied ? t("article.share.copied") : t("article.share.copy")}
                </button>
              </div>
            </div>

            {/* Auteur card */}
            <div className="mt-8 p-6 bg-[#F5F5F5] rounded-2xl flex items-start gap-4">
              <img src={article.auteurAvatar} alt={article.auteur} className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
              <div>
                <p className="font-bold text-[#0A2342]">{article.auteur}</p>
                <p className="text-xs text-[#C9A227] font-semibold mb-2">{article.auteurRole}</p>
                <p className="text-xs text-gray-500">{t("article.author.bio", { name: article.auteur })}</p>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6 animate-[fadeInUp_0.5s_ease]">
            {/* CTA Projets */}
            <div className="bg-[#0A2342] rounded-2xl p-6 text-white">
              <div className="w-10 h-10 flex items-center justify-center bg-[#C9A227]/20 rounded-xl mb-4">
                <i className="ri-building-2-line text-[#C9A227] text-xl" />
              </div>
              <h3 className="font-bold mb-2">{t("article.sidebar.projects.title")}</h3>
              <p className="text-white/50 text-xs mb-4">{t("article.sidebar.projects.desc")}</p>
              <Link
                to="/promotions"
                className="flex items-center justify-center gap-2 w-full py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer text-sm whitespace-nowrap"
              >
                <i className="ri-arrow-right-line" />
                {t("article.sidebar.projects.cta")}
              </Link>
            </div>

            {/* Simulateur */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 flex items-center justify-center bg-emerald-50 rounded-lg">
                  <i className="ri-calculator-line text-emerald-600" />
                </div>
                <h3 className="font-bold text-[#0A2342] text-sm">{t("article.sidebar.simulator.title")}</h3>
              </div>
              <p className="text-xs text-gray-400 mb-4">{t("article.sidebar.simulator.desc")}</p>
              <Link
                to="/financement"
                className="flex items-center justify-center gap-2 w-full py-2.5 border border-[#0A2342]/20 text-[#0A2342] font-semibold text-sm rounded-xl hover:bg-[#0A2342]/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-bank-line" />
                {t("article.sidebar.simulator.cta")}
              </Link>
            </div>

            {/* Related articles */}
            {relatedArticles.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100">
                <h3 className="font-bold text-[#0A2342] mb-4 text-sm">{t("article.related")}</h3>
                <div className="space-y-4">
                  {relatedArticles.map((a) => (
                    <Link key={a.id} to={`/blog/${a.slug}`} className="flex gap-3 group">
                      <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden">
                        <img src={a.image} alt={a.titre} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#0A2342] line-clamp-2 group-hover:text-[#C9A227] transition-colors leading-snug mb-1">
                          {a.titre}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${categoryColors[a.categorie] ?? "bg-gray-200 text-gray-700"}`}>
                            {a.categorie}
                          </span>
                          <span>{a.tempsLecture}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* All articles link */}
            <Link
              to="/blog"
              className="flex items-center justify-center gap-2 w-full py-3 border border-gray-200 text-[#0A2342] font-semibold text-sm rounded-xl hover:border-[#C9A227] hover:text-[#C9A227] transition-colors cursor-pointer"
            >
              <i className="ri-article-line" />
              {t("article.allArticles")}
            </Link>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
