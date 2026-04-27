import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";
import { promoteurs } from "@/mocks/promoteurs";
import ProjetCard from "./ProjetCard";

export default function PromotionsVedette() {
  const { t } = useTranslation();
  const featured = projets.slice(0, 3);

  return (
    <section className="bg-[#F5F5F5] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-2">
              {t("home.featured.badge")}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342] leading-tight">
              {t("home.featured.heading")}
            </h2>
          </div>
          <p className="text-gray-500 max-w-sm text-sm leading-relaxed">
            {t("home.featured.description")}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-children">
          {featured.map((projet, index) => {
            const promo = promoteurs.find((pr) => pr.nom === projet.promoteur);
            return (
              <div key={projet.id} className="flex flex-col gap-2">
                <ProjetCard projet={projet} variant={index === 1 ? "dark" : "light"} />
                {promo && (
                  <Link
                    to={`/promoteurs/${promo.id}`}
                    className="flex items-center gap-2 text-xs text-gray-500 hover:text-[#C9A227] transition-colors px-1"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-user-star-line text-[#C9A227]" />
                    </div>
                    <span>{t("home.featured.byPromoter", { promoter: promo.nom })} →</span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Link
            to="/promotions"
            className="inline-flex items-center gap-3 px-8 py-4 bg-[#0A2342] text-white font-semibold rounded-full hover:bg-[#0d2d54] transition-colors cursor-pointer"
          >
            <span>{t("home.featured.seeAll")}</span>
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-arrow-right-line" />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
