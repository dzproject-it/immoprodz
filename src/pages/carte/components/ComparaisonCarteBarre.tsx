import { useNavigate } from "react-router-dom";
import { Projet } from "@/mocks/projets";

interface Props {
  selection: Projet[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export default function ComparaisonCarteBarre({ selection, onRemove, onClear }: Props) {
  const navigate = useNavigate();
  const MAX = 3;

  if (selection.length === 0) return null;

  const handleComparer = () => {
    const params = new URLSearchParams();
    selection.forEach((p, i) => params.set(`p${i + 1}`, p.id));
    navigate(`/comparer?${params.toString()}`);
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 animate-slideUp">
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-2xl"
        style={{
          background: "#0A2342",
          boxShadow: "0 8px 40px rgba(10,35,66,0.35)",
          minWidth: 360,
        }}
      >
        {/* Slots */}
        <div className="flex items-center gap-2">
          {Array.from({ length: MAX }).map((_, i) => {
            const p = selection[i];
            return (
              <div key={i} className="relative">
                {p ? (
                  <>
                    <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-[#C9A227]">
                      <img src={p.image} alt={p.nom} className="w-full h-full object-cover" />
                    </div>
                    <button
                      onClick={() => onRemove(p.id)}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-rose-500 text-white cursor-pointer"
                    >
                      <i className="ri-close-line text-[9px]" />
                    </button>
                  </>
                ) : (
                  <div className="w-10 h-10 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center">
                    <i className="ri-add-line text-white/30 text-sm" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="w-px h-8 bg-white/20 shrink-0" />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-white text-xs font-bold whitespace-nowrap">
            {selection.length} projet{selection.length > 1 ? "s" : ""} sélectionné{selection.length > 1 ? "s" : ""}
          </p>
          <p className="text-white/40 text-[10px] whitespace-nowrap">
            {selection.length < 2 ? "Sélectionnez au moins 2 projets" : "Prêt à comparer !"}
          </p>
        </div>

        {/* Actions */}
        <button
          onClick={onClear}
          className="text-white/40 hover:text-white/70 text-xs transition-colors cursor-pointer whitespace-nowrap"
        >
          Vider
        </button>
        <button
          onClick={handleComparer}
          disabled={selection.length < 2}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <i className="ri-layout-column-line" />
          Comparer ({selection.length})
        </button>
      </div>
    </div>
  );
}
