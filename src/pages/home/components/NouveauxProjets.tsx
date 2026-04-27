import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useProjets } from "@/hooks/useProjets";

function useCountdown(targetDate: Date) {
  const [timeLeft, setTimeLeft] = useState({ j: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const update = () => {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) { setTimeLeft({ j: 0, h: 0, m: 0, s: 0 }); return; }
      setTimeLeft({
        j: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  return timeLeft;
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

function CountdownBadge({ targetDate }: { targetDate: Date }) {
  const { j, h, m, s } = useCountdown(targetDate);
  return (
    <div className="flex items-center gap-1 text-[10px] font-bold text-[#0A2342]">
      <i className="ri-time-line text-[#C9A227]" />
      <span className="text-[#C9A227]">{j}j {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}</span>
    </div>
  );
}

const TARGET_DATES = [
  new Date(Date.now() + 2 * 86400000 + 3 * 3600000),
  new Date(Date.now() + 5 * 86400000 + 12 * 3600000),
  new Date(Date.now() + 1 * 86400000 + 8 * 3600000),
  new Date(Date.now() + 7 * 86400000),
];

export default function NouveauxProjets() {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<string | null>(null);

  const { projets } = useProjets();
  const nouveaux = projets
    .filter((p) => p.isNew || (p.dateAjout && new Date(p.dateAjout) >= new Date(Date.now() - 14 * 86400000)))
    .slice(0, 4);

  return (
    <section className="py-16 bg-[#F8F8F8]">
      <div className="max-w-6xl mx-auto px-4 md:px-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-10 flex-wrap gap-4 reveal">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A227] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C9A227]"></span>
                </span>
                <span className="text-[11px] font-bold text-[#C9A227] uppercase tracking-widest">{t("home.new.badge")}</span>
              </div>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#0A2342]">
              {t("home.new.heading")}
            </h2>
            <p className="text-gray-500 text-sm mt-1.5">{t("home.new.subtitle")}</p>
          </div>
          <Link
            to="/recherche"
            className="flex items-center gap-2 px-5 py-2.5 border-2 border-[#0A2342] text-[#0A2342] hover:bg-[#0A2342] hover:text-white text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap"
          >
            {t("home.new.seeAll")}
            <i className="ri-arrow-right-line" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {nouveaux.map((projet, idx) => {
            const isHov = hovered === projet.id;
            const target = TARGET_DATES[idx % TARGET_DATES.length];
            const dispos = projet.biens.filter((b) => b.disponibilite === "Disponible").length;

            return (
              <div
                key={projet.id}
                className={`group relative bg-white rounded-2xl overflow-hidden border border-gray-100 transition-all duration-300 hover:-translate-y-1 cursor-pointer reveal delay-${(idx + 1) * 100}`}
                onMouseEnter={() => setHovered(projet.id)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={projet.image}
                    alt={projet.nom}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* Badge Nouveau */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#C9A227] text-[#0A2342] text-[10px] font-black px-2.5 py-1 rounded-full">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0A2342] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0A2342]"></span>
                    </span>
                    {t("home.new.newBadge")}
                  </div>

                  {/* Gamme badge */}
                  <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full border border-white/30">
                    {projet.gamme}
                  </div>

                  {/* Prix bottom */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <p className="text-white font-bold text-sm">{formatDZD(projet.prixMin)}</p>
                    <span className="text-white/70 text-[10px]">{projet.wilaya}</span>
                  </div>
                </div>

                {/* Contenu normal */}
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#0A2342] mb-1 truncate">{projet.nom}</h3>
                  <p className="text-xs text-gray-400 mb-3 flex items-center gap-1">
                    <i className="ri-map-pin-2-line text-[10px]" />
                    {projet.commune}, {projet.wilaya}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-[#F8F8F8] rounded-lg p-2 text-center">
                      <p className="text-xs font-bold text-[#0A2342]">{dispos}</p>
                      <p className="text-[10px] text-gray-400">{t("home.new.available")}</p>
                    </div>
                    <div className="bg-[#F8F8F8] rounded-lg p-2 text-center">
                      <p className="text-xs font-bold text-[#0A2342]">{projet.avancement}%</p>
                      <p className="text-[10px] text-gray-400">{t("home.new.progress")}</p>
                    </div>
                  </div>

                  {/* Countdown */}
                  <div className="flex items-center justify-between p-2 bg-[#0A2342]/4 rounded-lg mb-3">
                    <span className="text-[10px] text-gray-500 font-medium">{t("home.new.expiresIn")}</span>
                    <CountdownBadge targetDate={target} />
                  </div>

                  <Link
                    to={`/projet/${projet.id}`}
                    className="block w-full text-center py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    {t("home.new.seeProject")}
                  </Link>
                </div>

                {/* Hover overlay — aperçu rapide */}
                {isHov && (
                  <div className="absolute inset-0 bg-[#0A2342]/95 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] font-bold text-[#C9A227] bg-[#C9A227]/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{t("home.new.quickView")}</span>
                      </div>
                      <h3 className="text-white font-bold text-sm mb-1">{projet.nom}</h3>
                      <p className="text-white/60 text-xs mb-3">{projet.commune}, {projet.wilaya}</p>

                      <div className="space-y-2 mb-4">
                        {[
                          { icon: "ri-home-4-line", label: t("home.new.type"), val: projet.type },
                          { icon: "ri-price-tag-3-line", label: t("home.new.from"), val: formatDZD(projet.prixMin) },
                          { icon: "ri-building-4-line", label: t("home.new.floors"), val: `${projet.nbEtages} niveaux` },
                          { icon: "ri-calendar-check-line", label: t("home.new.delivery"), val: projet.datelivraison },
                          {
                            icon: "ri-checkbox-circle-line",
                            label: t("home.new.compliance"),
                            val: [projet.conformiteCNL && "CNL", projet.conformiteLPA && "LPA"].filter(Boolean).join(" · ") || "Non éligible",
                          },
                        ].map((row) => (
                          <div key={row.label} className="flex items-center gap-2">
                            <i className={`${row.icon} text-[#C9A227] text-[11px] shrink-0`} />
                            <span className="text-white/50 text-[11px] w-20 shrink-0">{row.label}</span>
                            <span className="text-white text-[11px] font-semibold truncate">{row.val}</span>
                          </div>
                        ))}
                      </div>

                      {/* Avancement */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-white/50 text-[10px]">{t("home.new.progressWork")}</span>
                          <span className="text-[#C9A227] text-[10px] font-bold">{projet.avancement}%</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full">
                          <div
                            className="h-1.5 rounded-full bg-[#C9A227] transition-all"
                            style={{ width: `${projet.avancement}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/projet/${projet.id}`}
                      className="block w-full text-center py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      <i className="ri-eye-line mr-1.5" />
                      {t("home.new.seeDetail")}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom banner */}
        <div className="mt-8 bg-white border border-gray-100 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
              <i className="ri-notification-4-line text-[#C9A227] text-lg" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0A2342]">{t("home.new.alertTitle")}</p>
              <p className="text-xs text-gray-400">{t("home.new.alertDesc")}</p>
            </div>
          </div>
          <Link
            to="/espace-acquereur"
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-alarm-line" />
            {t("home.new.createAlert")}
          </Link>
        </div>
      </div>
    </section>
  );
}
