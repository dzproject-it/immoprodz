import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFavorisDB as useFavoris } from "@/hooks/useFavorisDB";
import { useProjets } from "@/hooks/useProjets";

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

export default function MesFavoris() {
  const { t } = useTranslation();
  const { favoris, removeFavori } = useFavoris();
  const { projets } = useProjets();
  const projetsFavoris = projets.filter((p) => favoris.includes(p.id));

  if (projetsFavoris.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-rose-50 rounded-2xl">
          <i className="ri-heart-line text-rose-300 text-3xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.favoris.empty.title")}</p>
        <p className="text-xs text-gray-300 mb-4">{t("acq.favoris.empty.desc")}</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" /> {t("acq.favoris.explore")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#0A2342]">
          {t("acq.favoris.title")}
          <span className="ml-2 px-2 py-0.5 bg-rose-50 text-rose-500 text-xs rounded-full font-semibold">{projetsFavoris.length}</span>
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projetsFavoris.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col">
            <div className="relative h-40 overflow-hidden">
              <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/60 to-transparent" />
              <div className="absolute top-3 right-3">
                <button
                  onClick={() => removeFavori(p.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/90 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Retirer des favoris"
                >
                  <i className="ri-heart-fill text-rose-500 text-sm" />
                </button>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${p.gamme === "Haut standing" ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/20 text-white"}`}>
                  {p.gamme}
                </span>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <h4 className="text-sm font-bold text-[#0A2342] mb-1">{p.nom}</h4>
              <p className="text-xs text-gray-400 flex items-center gap-1 mb-2">
                <i className="ri-map-pin-line" /> {p.commune}, {p.wilaya}
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                <span className="flex items-center gap-1"><i className="ri-loader-4-line text-emerald-500" /> {p.avancement}% {t("acq.favoris.advanced")}</span>
                <span className="flex items-center gap-1"><i className="ri-calendar-line" /> {p.datelivraison}</span>
              </div>
              <p className="text-sm font-bold text-[#C9A227] mt-auto mb-3">
                {formatDZD(p.prixMin)} — {formatDZD(p.prixMax)}
              </p>
              <Link
                to={`/projet/${p.id}`}
                className="flex items-center justify-center gap-2 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-eye-line" /> {t("acq.favoris.view")}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
