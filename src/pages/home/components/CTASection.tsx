import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function CTASection() {
  const { t } = useTranslation();

  return (
    <section className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://readdy.ai/api/search-image?query=modern%20luxury%20residential%20apartment%20building%20Algeria%20night%20illuminated%20facade%20premium%20architecture%20warm%20golden%20lights%20urban%20skyline&width=1920&height=800&seq=cta-bg&orientation=landscape"
          alt="ImmoPromDZ plateforme SaaS"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-[#0A2342]/80" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-4">
          {t("home.cta.badge")}
        </p>
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
          {t("home.cta.heading")}
        </h2>
        <p className="text-white/70 text-lg mb-10 max-w-2xl mx-auto">
          {t("home.cta.subtitle")}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/espace-promoteur"
            className="inline-flex items-center gap-3 px-8 py-4 bg-[#C9A227] text-[#0A2342] font-bold rounded-full text-base hover:bg-[#b8911e] transition-colors whitespace-nowrap cursor-pointer"
          >
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-home-4-line text-lg" />
            </div>
            {t("home.cta.promoterSpace")}
          </Link>
          <Link
            to="/promotions"
            className="inline-flex items-center gap-3 px-8 py-4 border-2 border-white/40 text-white font-semibold rounded-full text-base hover:border-[#C9A227] hover:text-[#C9A227] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t("home.cta.exploreProjects")}
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-arrow-right-line" />
            </div>
          </Link>
        </div>

        {/* Features mini */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16">
          {[
            { icon: "ri-shield-check-line", titleKey: "home.cta.secure", descKey: "home.cta.secureDesc" },
            { icon: "ri-speed-line", titleKey: "home.cta.fast", descKey: "home.cta.fastDesc" },
            { icon: "ri-customer-service-line", titleKey: "home.cta.support", descKey: "home.cta.supportDesc" },
          ].map((f) => (
            <div key={f.titleKey} className="flex flex-col items-center text-center">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#C9A227]/20 mb-3">
                <i className={`${f.icon} text-[#C9A227] text-2xl`} />
              </div>
              <h4 className="text-white font-semibold text-sm mb-1">{t(f.titleKey)}</h4>
              <p className="text-white/50 text-xs">{t(f.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
