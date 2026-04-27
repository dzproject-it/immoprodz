import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { stats } from "@/mocks/projets";

export default function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-screen flex flex-col">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://readdy.ai/api/search-image?query=aerial%20drone%20view%20modern%20residential%20apartment%20complex%20Algeria%20Algiers%20city%20panorama%20buildings%20rooftops%20Mediterranean%20sea%20horizon%20golden%20hour%20warm%20light%20urban%20development&width=1920&height=1080&seq=hero-bg&orientation=landscape"
          alt="Promotion immobilière Algérie"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/80 via-[#0A2342]/70 to-[#0A2342]/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 pt-32 pb-40">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-5 py-2 bg-[#C9A227]/20 border border-[#C9A227]/40 rounded-full mb-8 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          <span className="w-2 h-2 bg-[#C9A227] rounded-full" />
          <span className="text-[#C9A227] text-xs font-semibold tracking-widest uppercase">
            {t("home.hero.badge")}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight max-w-4xl mb-6 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          {t("home.hero.title")}
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.35s" }}>
          {t("home.hero.subtitle")}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-in-up" style={{ animationDelay: "0.5s" }}>
          <Link
            to="/promotions"
            className="px-8 py-4 bg-[#C9A227] text-[#0A2342] font-bold rounded-full text-base hover:bg-[#b8911e] hover:scale-105 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {t("home.hero.cta.discover")}
          </Link>
          <Link
            to="/espace-promoteur"
            className="px-8 py-4 border-2 border-white/50 text-white font-semibold rounded-full text-base hover:border-[#C9A227] hover:text-[#C9A227] hover:scale-105 transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {t("home.hero.cta.promoter")}
          </Link>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <div className="bg-[#0A2342]/80 backdrop-blur-md border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4">
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`py-6 px-4 flex flex-col items-center text-center ${
                    i < stats.length - 1 ? "border-r border-white/10" : ""
                  }`}
                >
                  <div className="w-10 h-10 flex items-center justify-center mb-2">
                    <i className={`${stat.icone} text-[#C9A227] text-2xl`} />
                  </div>
                  <span className="text-2xl md:text-3xl font-bold text-white">{stat.valeur}</span>
                  <span className="text-white/60 text-xs mt-1">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
