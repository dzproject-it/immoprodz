import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { wilayas } from "@/mocks/wilayas";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const TOP_WILAYAS = ["Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza", "Blida", "Tizi Ouzou"];

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const TYPES = [
    t("search.type.all"),
    t("search.type.residence"),
    t("search.type.immeuble"),
    t("search.type.lotissement"),
    t("search.type.local"),
  ];
  const GAMMES = [
    t("search.gamme.all"),
    t("search.gamme.eco"),
    t("search.gamme.promo"),
    t("search.gamme.haut"),
  ];
  const PRIX_OPTIONS = [
    { label: t("search.prix.all"), min: 0, max: 0 },
    { label: t("search.prix.lt15"), min: 0, max: 15_000_000 },
    { label: t("search.prix.15to30"), min: 15_000_000, max: 30_000_000 },
    { label: t("search.prix.30to60"), min: 30_000_000, max: 60_000_000 },
    { label: t("search.prix.gt60"), min: 60_000_000, max: 0 },
  ];

  const [wilaya, setWilaya] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [gamme, setGamme] = useState(GAMMES[0]);
  const [prixIdx, setPrixIdx] = useState(0);
  const [wilayaSearch, setWilayaSearch] = useState("");
  const [showWilayaList, setShowWilayaList] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const filteredWilayas = wilayas.filter((w) =>
    w.nom.toLowerCase().includes(wilayaSearch.toLowerCase())
  ).slice(0, 8);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (wilaya) params.set("wilaya", wilaya);
    if (type !== TYPES[0]) params.set("type", type);
    if (gamme !== GAMMES[0]) params.set("gamme", gamme);
    if (prixIdx > 0) {
      const p = PRIX_OPTIONS[prixIdx];
      if (p.min > 0) params.set("prixMin", String(p.min));
      if (p.max > 0) params.set("prixMax", String(p.max));
    }
    navigate(`/promotions?${params.toString()}`, { replace: false });
    onClose();
  };

  const handleReset = () => {
    setWilaya("");
    setWilayaSearch("");
    setType(TYPES[0]);
    setGamme(GAMMES[0]);
    setPrixIdx(0);
  };

  const activeFiltersCount = [
    wilaya,
    type !== TYPES[0] ? "x" : "",
    gamme !== GAMMES[0] ? "x" : "",
    prixIdx > 0 ? "x" : "",
  ].filter(Boolean).length;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-16 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-[#0A2342]/60 backdrop-blur-sm" />
      <div
        ref={containerRef}
        className="relative w-full max-w-2xl bg-white rounded-2xl overflow-hidden animate-fadeInDown"
        style={{ boxShadow: "0 24px 80px rgba(10,35,66,0.25)" }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <div className="w-8 h-8 flex items-center justify-center">
            <i className="ri-search-line text-gray-400 text-lg" />
          </div>
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              placeholder={t("search.placeholder")}
              value={wilayaSearch}
              onChange={(e) => { setWilayaSearch(e.target.value); setShowWilayaList(true); }}
              onFocus={() => setShowWilayaList(true)}
              className="w-full text-sm text-[#0A2342] placeholder-gray-400 outline-none bg-transparent"
            />
            {/* Wilaya autocomplete */}
            {showWilayaList && wilayaSearch && filteredWilayas.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-100 rounded-xl overflow-hidden z-20" style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
                {filteredWilayas.map((w) => (
                  <button
                    key={w.code}
                    onClick={() => { setWilaya(w.nom); setWilayaSearch(w.nom); setShowWilayaList(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#C9A227]/5 transition-colors cursor-pointer text-left"
                  >
                    <i className="ri-map-pin-line text-[#C9A227] text-sm" />
                    <span className="text-sm text-[#0A2342]">{w.nom}</span>
                    <span className="text-xs text-gray-400 ml-auto">{w.region}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {wilaya && (
            <button onClick={handleReset} className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer whitespace-nowrap">
              {t("search.reset")}
            </button>
          )}
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
            <i className="ri-close-line text-gray-500 text-lg" />
          </button>
        </div>

        {/* Quick wilayas */}
        <div className="px-5 py-3 border-b border-gray-50">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t("search.popularWilayas")}</p>
          <div className="flex flex-wrap gap-2">
            {TOP_WILAYAS.map((w) => (
              <button
                key={w}
                onClick={() => { setWilaya(w); setWilayaSearch(w); setShowWilayaList(false); }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${wilaya === w ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-[#C9A227]/10 hover:text-[#0A2342]"}`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 py-4 space-y-4">
          {/* Type */}
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t("search.propertyType")}</p>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((tp) => (
                <button
                  key={tp}
                  onClick={() => setType(tp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${type === tp ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>

          {/* Gamme */}
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t("search.range")}</p>
            <div className="flex flex-wrap gap-2">
              {GAMMES.map((g) => (
                <button
                  key={g}
                  onClick={() => setGamme(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${gamme === g ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Prix */}
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t("search.budget")}</p>
            <div className="flex flex-wrap gap-2">
              {PRIX_OPTIONS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setPrixIdx(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${prixIdx === i ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="px-5 pb-5">
          <button
            onClick={handleSearch}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-search-line" />
            {t("search.viewProjects")}
            {activeFiltersCount > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-[#C9A227] text-[#0A2342] text-xs rounded-full font-bold">
                {activeFiltersCount} {activeFiltersCount > 1 ? t("search.filters") : t("search.filter")}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
