import { useTranslation } from "react-i18next";
import { temoignages } from "@/mocks/projets";

export default function Temoignages() {
  const { t } = useTranslation();

  return (
    <section className="bg-white py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-3">
            {t("home.testimonials.badge")}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0A2342]">
            {t("home.testimonials.heading")}
          </h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
          {temoignages.map((t) => (
            <div
              key={t.id}
              className="bg-[#F5F5F5] rounded-2xl p-6 flex flex-col hover:-translate-y-2 transition-all duration-300"
            >
              {/* Stars */}
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.note }).map((_, i) => (
                  <div key={i} className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-star-fill text-[#C9A227] text-base" />
                  </div>
                ))}
              </div>

              {/* Quote icon */}
              <div className="w-8 h-8 flex items-center justify-center mb-3">
                <i className="ri-double-quotes-l text-[#C9A227] text-3xl opacity-30" />
              </div>

              {/* Avis */}
              <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-6">
                {t.avis}
              </p>

              {/* Profile */}
              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <img
                  src={t.avatar}
                  alt={t.nom}
                  className="w-10 h-10 rounded-full object-cover object-top"
                />
                <div>
                  <p className="text-[#0A2342] font-semibold text-sm">{t.nom}</p>
                  <p className="text-gray-400 text-xs">{t.poste}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
