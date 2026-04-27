import { useState } from "react";
import { Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";

interface TableauBiensProps {
  biens: Bien[];
  onReserver: (bien: Bien) => void;
  onDemanderVisite: (bien: Bien) => void;
}

const DISPO_COLORS: Record<string, string> = {
  Disponible: "bg-green-100 text-green-700",
  Réservé: "bg-orange-100 text-orange-700",
  Vendu: "bg-red-100 text-red-700",
};

export default function TableauBiens({ biens, onReserver, onDemanderVisite }: TableauBiensProps) {
  const [filtre, setFiltre] = useState("");

  const filtered = filtre ? biens.filter((b) => b.type === filtre) : biens;
  const types = Array.from(new Set(biens.map((b) => b.type)));

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setFiltre("")}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            filtre === "" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Tous ({biens.length})
        </button>
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFiltre(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filtre === t ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t} ({biens.filter((b) => b.type === t).length})
          </button>
        ))}
      </div>

      {/* Table - Desktop */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-[#0A2342] text-white">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-xs">Référence</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Type</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Superficie</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Étage</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Prix</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Disponibilité</th>
              <th className="px-4 py-3 text-left font-semibold text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((bien, i) => (
              <tr
                key={bien.id}
                className={`border-t border-gray-50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
              >
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{bien.reference}</td>
                <td className="px-4 py-3 font-semibold text-[#0A2342]">{bien.type}</td>
                <td className="px-4 py-3 text-gray-600">{bien.superficie} m²</td>
                <td className="px-4 py-3 text-gray-600">
                  {bien.etage === 0 ? "RDC" : `Étage ${bien.etage}`}
                </td>
                <td className="px-4 py-3 font-bold text-[#0A2342]">{formatPrix(bien.prix)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${DISPO_COLORS[bien.disponibilite]}`}>
                    {bien.disponibilite}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {bien.disponibilite === "Disponible" ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onDemanderVisite(bien)}
                        className="px-3 py-1.5 text-xs font-semibold border border-[#0A2342] text-[#0A2342] rounded-lg hover:bg-[#0A2342] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Visite
                      </button>
                      <button
                        onClick={() => onReserver(bien)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#C9A227] text-[#0A2342] rounded-lg hover:bg-[#b8911e] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Réserver
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {filtered.map((bien) => (
          <div key={bien.id} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="font-bold text-[#0A2342] text-base">{bien.type}</span>
                <p className="text-xs text-gray-400 font-mono mt-0.5">{bien.reference}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${DISPO_COLORS[bien.disponibilite]}`}>
                {bien.disponibilite}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3 text-center">
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">Surface</p>
                <p className="text-sm font-semibold text-[#0A2342]">{bien.superficie} m²</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">Étage</p>
                <p className="text-sm font-semibold text-[#0A2342]">{bien.etage === 0 ? "RDC" : bien.etage}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">Prix</p>
                <p className="text-sm font-semibold text-[#C9A227]">{formatPrix(bien.prix)}</p>
              </div>
            </div>
            {bien.disponibilite === "Disponible" && (
              <div className="flex gap-2">
                <button
                  onClick={() => onDemanderVisite(bien)}
                  className="flex-1 py-2 text-xs font-semibold border border-[#0A2342] text-[#0A2342] rounded-lg cursor-pointer"
                >
                  Demander une visite
                </button>
                <button
                  onClick={() => onReserver(bien)}
                  className="flex-1 py-2 text-xs font-semibold bg-[#C9A227] text-[#0A2342] rounded-lg cursor-pointer"
                >
                  Réserver
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
