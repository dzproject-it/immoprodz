import { Link } from "react-router-dom";
import { projets, Projet } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";

interface Props {
  projetActuel: Projet;
}

export default function ProjetsSimilaires({ projetActuel }: Props) {
  const similaires = projets
    .filter((p) => p.id !== projetActuel.id)
    .map((p) => {
      let score = 0;
      if (p.wilaya === projetActuel.wilaya) score += 3;
      if (p.type === projetActuel.type) score += 2;
      if (p.gamme === projetActuel.gamme) score += 1;
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (similaires.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">Projets similaires</h2>
          <p className="text-sm text-gray-400 mt-1">
            Même type ou même wilaya · {similaires.length} suggestion{similaires.length > 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/promotions"
          className="flex items-center gap-2 text-sm font-semibold text-[#C9A227] hover:text-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
        >
          Voir tous les projets
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-arrow-right-line" />
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {similaires.map((p) => {
          const tags: { label: string; color: string }[] = [];
          if (p.wilaya === projetActuel.wilaya) tags.push({ label: "Même wilaya", color: "bg-[#C9A227]/10 text-[#C9A227]" });
          if (p.type === projetActuel.type) tags.push({ label: "Même type", color: "bg-[#0A2342]/10 text-[#0A2342]" });

          return (
            <Link
              key={p.id}
              to={`/projet/${p.id}`}
              className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer block"
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={p.image}
                  alt={p.nom}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                {/* Avancement badge */}
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1.5">
                  <div className="w-3 h-3 flex items-center justify-center">
                    <i className="ri-tools-line text-[#C9A227] text-xs" />
                  </div>
                  <span className="text-xs font-bold text-[#0A2342]">{p.avancement}%</span>
                </div>
                {/* Disponibilité */}
                <div
                  className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full ${
                    p.disponibilite === "Disponible"
                      ? "bg-green-500 text-white"
                      : p.disponibilite === "Réservé"
                      ? "bg-orange-400 text-white"
                      : "bg-red-500 text-white"
                  }`}
                >
                  {p.disponibilite}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {tags.map((t) => (
                      <span key={t.label} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${t.color}`}>
                        {t.label}
                      </span>
                    ))}
                  </div>
                )}

                <h3 className="font-bold text-[#0A2342] text-sm leading-snug mb-1 group-hover:text-[#C9A227] transition-colors">
                  {p.nom}
                </h3>

                <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-3">
                  <div className="w-3.5 h-3.5 flex items-center justify-center">
                    <i className="ri-map-pin-line text-[#C9A227]" />
                  </div>
                  <span>{p.commune}, {p.wilaya}</span>
                </div>

                {/* Infos rapides */}
                <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
                  <span className="bg-gray-50 rounded-lg px-2 py-1 font-medium">{p.type}</span>
                  <span className="bg-gray-50 rounded-lg px-2 py-1 font-medium">{p.gamme}</span>
                </div>

                {/* Prix */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">À partir de</p>
                    <p className="font-bold text-[#0A2342] text-sm">{formatPrix(p.prixMin)}</p>
                  </div>
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#C9A227]/10 group-hover:bg-[#C9A227] transition-colors">
                    <i className="ri-arrow-right-line text-[#C9A227] group-hover:text-white transition-colors text-sm" />
                  </div>
                </div>

                {/* Avancement bar */}
                <div className="mt-3">
                  <div className="h-1 bg-gray-100 rounded-full">
                    <div
                      className="h-1 bg-[#C9A227] rounded-full transition-all"
                      style={{ width: `${p.avancement}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
