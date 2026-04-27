import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

interface ComparaisonBarProps {
  selection: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export default function ComparaisonBar({ selection, onRemove, onClear }: ComparaisonBarProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const selectedProjets = selection.map((id) => projets.find((p) => p.id === id)).filter(Boolean);

  const handleComparer = () => {
    const params = new URLSearchParams();
    selection.forEach((id, i) => params.set(`p${i + 1}`, id));
    navigate(`/comparer?${params.toString()}`);
  };

  if (selection.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up"
      style={{ filter: "drop-shadow(0 8px 32px rgba(10,35,66,0.18))" }}
    >
      <div className="bg-[#0A2342] rounded-2xl px-5 py-3.5 flex items-center gap-4 min-w-[400px] max-w-[680px]">
        {/* Label */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-[#C9A227]/20">
            <i className="ri-layout-column-line text-[#C9A227] text-sm" />
          </div>
          <span className="text-white/80 text-xs font-semibold whitespace-nowrap">
            {selection.length}/3 {t("promo.compare.selected")}
          </span>
        </div>

        {/* Chips projets */}
        <div className="flex items-center gap-2 flex-1 overflow-hidden">
          {selectedProjets.map((p) => p && (
            <div
              key={p.id}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 rounded-full pl-2 pr-1 py-1 transition-colors shrink-0"
            >
              <img src={p.image} alt={p.nom} className="w-5 h-5 rounded-full object-cover object-top" />
              <span className="text-white text-xs font-medium max-w-[100px] truncate">{p.nom}</span>
              <button
                onClick={() => onRemove(p.id)}
                className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-white/70 text-[10px]" />
              </button>
            </div>
          ))}

          {/* Slots vides */}
          {Array.from({ length: 3 - selection.length }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="flex items-center gap-1.5 border border-dashed border-white/20 rounded-full px-3 py-1 shrink-0"
            >
              <i className="ri-add-line text-white/30 text-xs" />
              <span className="text-white/30 text-xs">{t("promo.compare.add")}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onClear}
            className="px-3 py-1.5 rounded-lg text-xs text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            {t("promo.compare.clear")}
          </button>
          <button
            onClick={handleComparer}
            disabled={selection.length < 2}
            className="px-4 py-2 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <i className="ri-layout-column-line mr-1.5" />
            {t("promo.compare.compare")}{selection.length >= 2 ? ` (${selection.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}
