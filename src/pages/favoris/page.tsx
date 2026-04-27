import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { useAuth } from "@/contexts/AuthContext";
import { projets } from "@/mocks/projets";

export default function FavorisPage() {
  const { t } = useTranslation();
  const { favoris, removeFavori, clearFavoris, syncing } = useFavoris();
  const { user, isAuthenticated } = useAuth();
  const [confirmClear, setConfirmClear] = useState(false);

  const projetsFavoris = projets.filter((p) => favoris.includes(p.id));

  const formatPrix = (p: number) =>
    new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(p) + " DA";

  const gammeColor: Record<string, string> = {
    "Haut standing": "bg-[#C9A227]/15 text-[#C9A227]",
    Promotionnel: "bg-emerald-50 text-emerald-600",
    Économique: "bg-sky-50 text-sky-600",
  };
  const gammeKeyMap: Record<string, string> = {
    "Haut standing": "promo.gamme.hautstanding",
    "Promotionnel": "promo.gamme.promotionnel",
    "Économique": "promo.gamme.economique",
  };
  const dispoKeyMap: Record<string, string> = {
    "Disponible": "promo.dispo.disponible",
    "Réservé": "promo.dispo.reserve",
    "Vendu": "promo.dispo.vendu",
  };

  return (
    <div className="min-h-screen font-['Poppins',sans-serif] bg-[#F8F7F4]">
      <Navbar forceScrolled />
      <main className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 animate-[fadeInDown_0.4s_ease]">
            <div>
              <p className="text-[#C9A227] text-sm font-semibold uppercase tracking-widest mb-2">
                {t("favoris.title")}
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-[#0A2342]">
                {t("favoris.heading")}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-gray-500">
                  {projetsFavoris.length === 0
                    ? t("favoris.empty")
                    : projetsFavoris.length === 1
                      ? t("favoris.count", { count: projetsFavoris.length })
                      : t("favoris.count_plural", { count: projetsFavoris.length })}
                </p>
                {/* Sync status badge */}
                {isAuthenticated ? (
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${syncing ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>
                    {syncing ? (
                      <><i className="ri-loader-4-line animate-spin text-xs" /> {t("favoris.syncing")}</>
                    ) : (
                      <><i className="ri-checkbox-circle-line text-xs" /> {t("favoris.synced")}</>
                    )}
                  </span>
                ) : (
                  <Link to="/login" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#0A2342]/5 text-[#0A2342] hover:bg-[#0A2342]/10 transition-colors cursor-pointer">
                    <i className="ri-user-line text-xs" /> {t("favoris.loginToSave")}
                  </Link>
                )}
              </div>
            </div>
            {projetsFavoris.length > 0 && (
              <div className="flex items-center gap-3">
                <Link
                  to="/comparer"
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-semibold hover:bg-[#0A2342]/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-scales-3-line" />
                  </div>
                  {t("favoris.compare")}
                </Link>
                {!confirmClear ? (
                  <button
                    onClick={() => setConfirmClear(true)}
                    className="flex items-center gap-2 px-5 py-2.5 border border-red-200 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-delete-bin-line" />
                    </div>
                    {t("favoris.clear")}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-red-500">{t("favoris.confirmClear")}</span>
                    <button
                      onClick={() => { clearFavoris(); setConfirmClear(false); }}
                      className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t("favoris.confirmYes")}
                    </button>
                    <button
                      onClick={() => setConfirmClear(false)}
                      className="px-4 py-2 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t("favoris.confirmCancel")}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Banner connexion si non connecté et favoris présents */}
          {!isAuthenticated && projetsFavoris.length > 0 && (
            <div className="mb-8 p-4 bg-[#0A2342]/5 border border-[#0A2342]/10 rounded-2xl flex items-center gap-4 animate-[fadeInDown_0.4s_ease]">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/10 shrink-0">
                <i className="ri-cloud-off-line text-[#0A2342] text-lg" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#0A2342]">{t("favoris.notSaved.title")}</p>
                <p className="text-xs text-gray-500">{t("favoris.notSaved.desc")}</p>
              </div>
              <Link
                to="/login"
                className="shrink-0 px-5 py-2.5 bg-[#0A2342] text-white text-sm font-bold rounded-xl hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("favoris.loginBtn")}
              </Link>
            </div>
          )}

          {/* Empty state */}
          {projetsFavoris.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center animate-[scaleIn_0.4s_ease]">
              <div className="w-24 h-24 bg-[#C9A227]/10 rounded-full flex items-center justify-center mb-6">
                <i className="ri-heart-line text-4xl text-[#C9A227]" />
              </div>
              <h2 className="text-xl font-bold text-[#0A2342] mb-3">{t("favoris.emptyState.title")}</h2>
              <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
                {t("favoris.emptyState.desc")}
              </p>
              <Link
                to="/promotions"
                className="px-8 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer"
              >
                {t("favoris.emptyState.cta")}
              </Link>
            </div>
          )}

          {/* Grid favoris */}
          {projetsFavoris.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {projetsFavoris.map((projet, idx) => (
                <div key={projet.id} className={`bg-white rounded-2xl overflow-hidden border border-gray-100 group hover:border-[#C9A227]/30 transition-all reveal delay-${Math.min((idx % 3 + 1) * 100, 300)}`}>
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={projet.image}
                      alt={projet.nom}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    {/* Remove favori */}
                    <button
                      onClick={() => removeFavori(projet.id)}
                      className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                      title={t("btn.unfavorite")}
                    >
                      <i className="ri-heart-fill text-rose-500 text-base" />
                    </button>
                    {/* Avancement */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                      <div className="h-1.5 w-20 bg-white/30 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C9A227] rounded-full"
                          style={{ width: `${projet.avancement}%` }}
                        />
                      </div>
                      <span className="text-white text-xs font-semibold">{projet.avancement}%</span>
                    </div>
                    {/* Gamme badge */}
                    <div className="absolute top-3 left-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${gammeColor[projet.gamme]}`}>
                        {t(gammeKeyMap[projet.gamme] as any)}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-base font-bold text-[#0A2342] leading-tight">{projet.nom}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${
                        projet.disponibilite === "Disponible"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {t(dispoKeyMap[projet.disponibilite] as any)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400 text-xs mb-4">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-map-pin-line" />
                      </div>
                      <span>{projet.commune}, {projet.wilaya}</span>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-xs text-gray-400">{t("favoris.card.priceFrom")}</div>
                        <div className="text-base font-bold text-[#C9A227]">{formatPrix(projet.prixMin)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400">{t("favoris.card.delivery")}</div>
                        <div className="text-xs font-semibold text-[#0A2342]">{projet.datelivraison}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                      {projet.conformiteCNL && (
                        <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full">
                          <i className="ri-check-line" /> {t("favoris.badge.cnl")}
                        </span>
                      )}
                      {projet.conformiteLPA && (
                        <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full">
                          <i className="ri-check-line" /> {t("favoris.badge.lpa")}
                        </span>
                      )}
                      {projet.ascenseur && (
                        <span className="flex items-center gap-1 bg-gray-50 text-gray-500 px-2 py-1 rounded-full">
                          <i className="ri-arrow-up-down-line" /> {t("favoris.badge.elevator")}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/projet/${projet.id}`}
                      className="block w-full text-center py-2.5 bg-[#0A2342] text-white text-sm font-semibold rounded-xl hover:bg-[#0A2342]/90 transition-colors cursor-pointer"
                    >
                      {t("favoris.card.viewProject")}
                      <i className="ri-arrow-right-line ml-2" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tip */}
          {projetsFavoris.length > 0 && (
            <div className="mt-10 p-5 bg-[#C9A227]/10 rounded-2xl flex items-start gap-4 reveal">
              <div className="w-10 h-10 bg-[#C9A227] rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="ri-lightbulb-line text-white text-lg" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0A2342] mb-1">{t("favoris.tip.title")}</p>
                <p className="text-sm text-gray-600">
                  {t("favoris.tip.desc")}{" "}
                  <Link to="/comparer" className="text-[#C9A227] font-semibold hover:underline">
                    {t("favoris.tip.cta")}
                  </Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
