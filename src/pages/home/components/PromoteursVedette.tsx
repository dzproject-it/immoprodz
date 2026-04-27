import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePromoteurs } from "@/hooks/usePromoteurs";

const PROJETS_LIVRES: Record<string, number> = {
  p1: 18,
  p2: 35,
  p3: 12,
  p4: 6,
  p5: 9,
  p6: 5,
};

const PROJETS_ACTIFS: Record<string, number> = {
  p1: 10,
  p2: 7,
  p3: 3,
  p4: 2,
  p5: 2,
  p6: 2,
};

function StarRating({ note }: { note: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <div key={s} className="w-3 h-3 flex items-center justify-center">
          <i
            className={`text-[10px] ${
              s <= Math.floor(note)
                ? "ri-star-fill text-[#C9A227]"
                : s - note < 1
                ? "ri-star-half-fill text-[#C9A227]"
                : "ri-star-line text-gray-300"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export default function PromoteursVedette() {
  const { t } = useTranslation();
  const { promoteurs } = usePromoteurs();
  const [sortBy, setSortBy] = useState<"livres" | "note" | "actifs">("livres");

  const ranked = [...promoteurs]
    .map((p) => ({
      ...p,
      projetsLivres: PROJETS_LIVRES[p.id] || 0,
      projetsActifsCount: PROJETS_ACTIFS[p.id] || 0,
    }))
    .sort((a, b) => {
      if (sortBy === "livres") return b.projetsLivres - a.projetsLivres;
      if (sortBy === "note") return b.note - a.note;
      return b.projetsActifsCount - a.projetsActifsCount;
    });

  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const sortOptions = [
    { key: "livres" as const, label: t("home.promoters.sort.delivered"), icon: "ri-building-4-line" },
    { key: "note" as const, label: t("home.promoters.sort.rating"), icon: "ri-star-line" },
    { key: "actifs" as const, label: t("home.promoters.sort.active"), icon: "ri-home-2-line" },
  ];

  const podiumColors = [
    {
      border: "border-[#C9A227]",
      bg: "bg-gradient-to-br from-[#C9A227]/10 to-[#C9A227]/5",
      badgeBg: "bg-[#C9A227]",
      badgeText: "text-[#0A2342]",
      rankLabel: t("home.promoters.rank1"),
      crown: true,
    },
    {
      border: "border-gray-300",
      bg: "bg-gradient-to-br from-gray-100 to-gray-50",
      badgeBg: "bg-gray-400",
      badgeText: "text-white",
      rankLabel: t("home.promoters.rank2"),
      crown: false,
    },
    {
      border: "border-amber-700/40",
      bg: "bg-gradient-to-br from-amber-700/10 to-amber-700/5",
      badgeBg: "bg-amber-700",
      badgeText: "text-white",
      rankLabel: t("home.promoters.rank3"),
      crown: false,
    },
  ];

  return (
    <section className="py-20 bg-[#F8F8F8]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 flex items-center justify-center bg-[#C9A227] rounded-xl">
                <i className="ri-trophy-line text-[#0A2342] text-lg" />
              </div>
              <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("home.promoters.badge")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0A2342] leading-tight">
              {t("home.promoters.heading")}
            </h2>
            <p className="text-gray-500 text-sm mt-3 max-w-lg">
              {t("home.promoters.subtitle")}
            </p>
          </div>

          {/* Sort controls */}
          <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-gray-100 w-fit">
            {sortOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setSortBy(opt.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  sortBy === opt.key
                    ? "bg-[#0A2342] text-white"
                    : "text-gray-500 hover:text-[#0A2342]"
                }`}
              >
                <div className="w-3.5 h-3.5 flex items-center justify-center">
                  <i className={opt.icon} />
                </div>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Podium top 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {top3.map((promoteur, i) => {
            const style = podiumColors[i];
            return (
              <div
                key={promoteur.id}
                className={`relative bg-white rounded-2xl border-2 ${style.border} overflow-hidden`}
              >
                {/* Crown for #1 */}
                {style.crown && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C9A227] via-[#f5d563] to-[#C9A227]" />
                )}

                {/* Image */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={promoteur.image}
                    alt={promoteur.nom}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/70 via-[#0A2342]/20 to-transparent" />
                  {/* Rank badge */}
                  <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full ${style.badgeBg} ${style.badgeText} text-xs font-black`}>
                    {style.crown && <i className="ri-trophy-fill text-xs" />}
                    {style.rankLabel}
                  </div>
                  {/* Certifs */}
                  <div className="absolute top-3 right-3 flex gap-1">
                    {promoteur.certifCNL && (
                      <span className="px-1.5 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded">CNL</span>
                    )}
                    {promoteur.certifLPA && (
                      <span className="px-1.5 py-0.5 bg-[#0A2342] text-white text-[10px] font-bold rounded">LPA</span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className={`p-5 ${style.bg}`}>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-[#0A2342] text-sm truncate">{promoteur.nom}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <i className="ri-map-pin-line" />
                        {promoteur.ville}, {promoteur.wilaya}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-sm font-black text-[#0A2342]">{promoteur.note}</span>
                        <div className="w-4 h-4 flex items-center justify-center">
                          <i className="ri-star-fill text-[#C9A227] text-xs" />
                        </div>
                      </div>
                      <p className="text-[10px] text-gray-400">{promoteur.nbAvis} avis</p>
                    </div>
                  </div>

                  {/* Star rating */}
                  <div className="mb-4">
                    <StarRating note={promoteur.note} />
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      {
                        val: promoteur.projetsLivres,
                        label: t("home.promoters.delivered"),
                        icon: "ri-building-4-line",
                        highlight: sortBy === "livres",
                      },
                      {
                        val: promoteur.projetsActifsCount,
                        label: t("home.promoters.active"),
                        icon: "ri-home-2-line",
                        highlight: sortBy === "actifs",
                      },
                      {
                        val: promoteur.nbBiensDisponibles,
                        label: t("home.promoters.available"),
                        icon: "ri-door-open-line",
                        highlight: false,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`text-center p-2 rounded-xl ${
                          stat.highlight ? "bg-[#C9A227]/20 border border-[#C9A227]/30" : "bg-white border border-gray-100"
                        }`}
                      >
                        <div className="w-4 h-4 flex items-center justify-center mx-auto mb-0.5">
                          <i className={`${stat.icon} text-xs ${stat.highlight ? "text-[#C9A227]" : "text-gray-400"}`} />
                        </div>
                        <p className={`text-sm font-black ${stat.highlight ? "text-[#C9A227]" : "text-[#0A2342]"}`}>{stat.val}</p>
                        <p className="text-[10px] text-gray-400">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Zones */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {promoteur.zones.slice(0, 3).map((z) => (
                      <span key={z} className="px-2 py-0.5 bg-white border border-gray-200 text-[10px] text-gray-600 font-medium rounded-full">
                        {z}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/promoteurs/${promoteur.id}`}
                    className="block w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl text-center transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-arrow-right-line mr-1" />
                    {t("home.promoters.seeProjects")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Rest - compact table */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A2342]">{t("home.promoters.otherNotable")}</h3>
            <Link
              to="/promoteurs"
              className="text-xs font-semibold text-[#C9A227] hover:text-[#b8911e] flex items-center gap-1 transition-colors cursor-pointer"
            >
              {t("home.promoters.allPromoters")}
              <i className="ri-arrow-right-line" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {rest.map((promoteur, i) => (
              <div key={promoteur.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                <span className="text-sm font-bold text-gray-300 w-6 text-center">{i + 4}</span>
                <div className="w-10 h-10 rounded-xl bg-[#0A2342]/5 flex items-center justify-center shrink-0">
                  <i className={`${promoteur.logo} text-[#0A2342] text-lg`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#0A2342] truncate">{promoteur.nom}</p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <i className="ri-map-pin-line text-[10px]" />
                      {promoteur.wilaya}
                    </p>
                    <StarRating note={promoteur.note} />
                    <span className="text-[10px] text-gray-400">{promoteur.nbAvis} avis</span>
                  </div>
                </div>
                <div className="flex items-center gap-6 shrink-0">
                  <div className="text-center hidden sm:block">
                    <p className="text-sm font-bold text-[#0A2342]">{promoteur.projetsLivres}</p>
                    <p className="text-[10px] text-gray-400">{t("home.promoters.delivered")}</p>
                  </div>
                  <div className="text-center hidden sm:block">
                    <p className="text-sm font-bold text-[#C9A227]">{promoteur.projetsActifsCount}</p>
                    <p className="text-[10px] text-gray-400">{t("home.promoters.active")}</p>
                  </div>
                  <Link
                    to={`/promoteurs/${promoteur.id}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-[#0A2342] text-xs font-semibold text-gray-600 hover:text-[#0A2342] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-eye-line" />
                    {t("home.promoters.seeProjects")}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex justify-center">
          <Link
            to="/promoteurs"
            className="flex items-center gap-2 px-8 py-3.5 border-2 border-[#0A2342] text-[#0A2342] hover:bg-[#0A2342] hover:text-white font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap text-sm"
          >
            <i className="ri-group-line" />
            {t("home.promoters.allPromotersBtn")}
          </Link>
        </div>
      </div>
    </section>
  );
}
