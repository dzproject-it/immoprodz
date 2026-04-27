import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { actualitesMarche, themesMarche, wilayasActualites } from "@/mocks/actualitesMarche";

const THEME_COLORS: Record<string, string> = {
  "Prix & Tendances": "bg-[#C9A227]/10 text-[#C9A227]",
  "Politiques du logement": "bg-[#0A2342]/8 text-[#0A2342]",
  "Financement": "bg-emerald-50 text-emerald-700",
  "Investissement": "bg-orange-50 text-orange-600",
  "Infrastructure & Mobilité": "bg-violet-50 text-violet-600",
  "Villes émergentes": "bg-teal-50 text-teal-700",
  "Réglementation": "bg-rose-50 text-rose-600",
};

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useScrollReveal();
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={`scroll-reveal ${className}`}>
      {children}
    </div>
  );
}

export default function ActualitesMarche() {
  const { t } = useTranslation();
  const [selectedTheme, setSelectedTheme] = useState("Tous");
  const [selectedWilaya, setSelectedWilaya] = useState("Toutes");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [wilayaOpen, setWilayaOpen] = useState(false);
  const wilayaRef = useRef<HTMLDivElement>(null);

  const filtered = actualitesMarche.filter((a) => {
    const matchTheme = selectedTheme === "Tous" || a.theme === selectedTheme;
    const matchWilaya = selectedWilaya === "Toutes" || a.wilaya === selectedWilaya;
    return matchTheme && matchWilaya;
  });

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold text-[#C9A227] uppercase tracking-widest">{t("home.news.badge")}</span>
            <h2
              className="text-3xl md:text-4xl font-bold text-[#0A2342] mt-2 leading-tight"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              {t("home.news.heading")}
            </h2>
            <p className="text-gray-500 text-sm mt-2 max-w-lg">
              {t("home.news.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              {t("home.news.updatedToday")}
            </span>
          </div>
        </RevealSection>

        {/* Filtres */}
        <RevealSection className="mb-8 space-y-3">
          {/* Thèmes */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-gray-400 mr-1 shrink-0">{t("home.news.theme")} :</span>
            {themesMarche.map((th) => (
              <button
                key={th}
                onClick={() => setSelectedTheme(th)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  selectedTheme === th
                    ? "bg-[#0A2342] text-white"
                    : `${THEME_COLORS[th] ?? "bg-gray-100 text-gray-600"} hover:opacity-80`
                }`}
              >
                {th === "Tous" ? t("home.news.all") : th}
              </button>
            ))}
          </div>

          {/* Wilaya */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-400 mr-1 shrink-0">{t("home.news.wilaya")} :</span>
            <div className="relative" ref={wilayaRef}>
              <button
                onClick={() => setWilayaOpen((v) => !v)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-white border border-gray-200 text-[#0A2342] hover:border-[#0A2342]/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-map-pin-line text-[#C9A227]" />
                {selectedWilaya === "Toutes" ? t("home.news.allWilayas") : selectedWilaya}
                <i className={`ri-arrow-down-s-line transition-transform ${wilayaOpen ? "rotate-180" : ""}`} />
              </button>
              {wilayaOpen && (
                <div className="absolute left-0 top-full mt-1 bg-white border border-gray-100 rounded-xl overflow-hidden z-20 w-44" style={{ boxShadow: "0 4px 20px rgba(10,35,66,0.10)" }}>
                  {wilayasActualites.map((w) => (
                    <button
                      key={w}
                      onClick={() => { setSelectedWilaya(w); setWilayaOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 text-xs cursor-pointer transition-colors ${
                        selectedWilaya === w ? "bg-[#0A2342] text-white font-semibold" : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {w === "Toutes" ? t("home.news.allWilayas") : w}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {(selectedTheme !== "Tous" || selectedWilaya !== "Toutes") && (
              <button
                onClick={() => { setSelectedTheme("Tous"); setSelectedWilaya("Toutes"); }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-gray-500 hover:text-[#0A2342] hover:bg-gray-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-close-line" />
                {t("home.news.reset")}
              </button>
            )}
            <span className="text-xs text-gray-400 ml-1">{filtered.length} {t("home.news.count")}</span>
          </div>
        </RevealSection>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mx-auto mb-3">
              <i className="ri-newspaper-line text-2xl text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm">{t("home.news.noNews")}</p>
            <button onClick={() => { setSelectedTheme("Tous"); setSelectedWilaya("Toutes"); }} className="text-xs text-[#C9A227] font-semibold mt-2 cursor-pointer hover:underline">
              {t("home.news.seeAllNews")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Article vedette */}
            {featured && (
              <RevealSection className="lg:col-span-5">
                <div
                  className="relative rounded-2xl overflow-hidden cursor-pointer group h-full min-h-[420px]"
                  onClick={() => setExpanded(expanded === featured.id ? null : featured.id)}
                >
                  <img
                    src={featured.image}
                    alt={featured.titre}
                    className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/92 via-[#0A2342]/35 to-transparent" />

                  <div className="absolute inset-0 flex flex-col justify-end p-6">
                    <div className="flex items-center gap-2 mb-3">
                      {featured.urgent && (
                        <span className="flex items-center gap-1 text-[10px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wide">
                          <i className="ri-alarm-line text-xs" />
                          {t("home.news.urgent")}
                        </span>
                      )}
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${THEME_COLORS[featured.theme] ?? "bg-white/20 text-white"}`}>
                        {featured.theme}
                      </span>
                      {featured.wilaya !== "National" && (
                        <span className="text-[10px] font-semibold bg-white/10 text-white px-2 py-0.5 rounded-full">
                          <i className="ri-map-pin-line mr-0.5" />{featured.wilaya}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white leading-tight mb-2 group-hover:text-[#C9A227] transition-colors">
                      {featured.titre}
                    </h3>
                    <p className={`text-white/65 text-xs leading-relaxed mb-3 transition-all duration-300 ${expanded === featured.id ? "" : "line-clamp-2"}`}>
                      {featured.resume}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-white/50 text-xs">
                        <i className="ri-time-line" />
                        <span>{featured.date}</span>
                        <span>·</span>
                        <span>{featured.source}</span>
                      </div>
                      <button className="text-[#C9A227] text-xs font-semibold hover:text-white transition-colors cursor-pointer whitespace-nowrap">
                        {expanded === featured.id ? (
                          <><span>{t("home.news.reduce")}</span><i className="ml-1 ri-arrow-up-line" /></>
                        ) : (
                          <><span>{t("home.news.readMore")}</span><i className="ml-1 ri-arrow-right-line" /></>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </RevealSection>
            )}

            {/* Liste des autres articles */}
            <RevealSection className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-full">
                {rest.slice(0, 6).map((actu) => (
                  <div
                    key={actu.id}
                    className="bg-white border border-gray-100 rounded-xl overflow-hidden cursor-pointer group hover:border-[#C9A227]/40 transition-all"
                    onClick={() => setExpanded(expanded === actu.id ? null : actu.id)}
                  >
                    <div className="h-36 overflow-hidden relative">
                      <img
                        src={actu.image}
                        alt={actu.titre}
                        className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                      />
                      {actu.urgent && (
                        <span className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-bold bg-red-500 text-white px-2 py-0.5 rounded-full uppercase">
                          <i className="ri-alarm-line" />
                          {t("home.news.urgent")}
                        </span>
                      )}
                      <span className={`absolute bottom-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full ${THEME_COLORS[actu.theme] ?? "bg-gray-100 text-gray-600"}`}>
                        {actu.theme}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        {actu.wilaya !== "National" && (
                          <span className="text-[9px] font-semibold bg-[#0A2342]/6 text-[#0A2342] px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <i className="ri-map-pin-line" />{actu.wilaya}
                          </span>
                        )}
                        {actu.wilaya === "National" && (
                          <span className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                            {t("home.news.national")}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-[#0A2342] leading-tight mb-1 group-hover:text-[#C9A227] transition-colors line-clamp-2">
                        {actu.titre}
                      </h4>
                      <p className={`text-xs text-gray-500 leading-relaxed transition-all duration-300 ${expanded === actu.id ? "" : "line-clamp-2"}`}>
                        {actu.resume}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1 text-[10px] text-gray-400">
                          <i className="ri-calendar-line" />
                          <span>{actu.date}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400">
                          <i className="ri-newspaper-line" />
                          <span className="truncate max-w-[80px]">{actu.source}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Voir plus */}
              {filtered.length > 7 && (
                <div className="mt-4 text-center">
                  <button className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0A2342]/20 rounded-xl text-sm font-semibold text-[#0A2342] hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap">
                    {t("home.news.seeAll")}
                    <i className="ri-arrow-right-line" />
                  </button>
                </div>
              )}
            </RevealSection>
          </div>
        )}

        {/* Stats en bas */}
        <RevealSection className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "ri-newspaper-line", value: "9", label: t("home.news.stats.thisWeek"), color: "text-[#C9A227]" },
            { icon: "ri-map-pin-line", value: "7", label: t("home.news.stats.covered"), color: "text-[#0A2342]" },
            { icon: "ri-line-chart-line", value: "+8.5%", label: t("home.news.stats.rise"), color: "text-emerald-600" },
            { icon: "ri-building-2-line", value: "240+", label: t("home.news.stats.activeProjects"), color: "text-orange-500" },
          ].map((s) => (
            <div key={s.label} className="bg-[#F5F4F0] rounded-xl p-4 text-center">
              <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2">
                <i className={`${s.icon} text-2xl ${s.color}`} />
              </div>
              <p className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-tight">{s.label}</p>
            </div>
          ))}
        </RevealSection>
      </div>
    </section>
  );
}
