import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface RecentVisit {
  id: string;
  nom: string;
  wilaya: string;
  prixMin: number;
  image: string;
  visitedAt: number;
}

const STORAGE_KEY = "immo_recently_visited";
const MAX_ITEMS = 8;

export function trackVisit(projet: Omit<RecentVisit, "visitedAt">) {
  try {
    const existing: RecentVisit[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    const filtered = existing.filter((v) => v.id !== projet.id);
    const updated = [{ ...projet, visitedAt: Date.now() }, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("recentVisitsUpdated"));
  } catch {
    // ignore
  }
}

function formatPrixShort(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return `${n}`;
}

const EXCLUDED_PATHS = ["/espace-acquereur", "/espace-promoteur", "/login", "/mon-compte"];

export default function RecentlyVisitedBar() {
  const [visits, setVisits] = useState<RecentVisit[]>([]);
  const [visible, setVisible] = useState(true);
  const [minimized, setMinimized] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  const loadVisits = useCallback(() => {
    try {
      const data: RecentVisit[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      setVisits(data);
    } catch {
      setVisits([]);
    }
  }, []);

  useEffect(() => {
    loadVisits();
    const handler = () => loadVisits();
    window.addEventListener("recentVisitsUpdated", handler);
    return () => window.removeEventListener("recentVisitsUpdated", handler);
  }, [loadVisits]);

  const isExcluded = EXCLUDED_PATHS.some((p) => location.pathname.startsWith(p));

  if (isExcluded || visits.length === 0 || !visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 transition-transform duration-300"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <div className="bg-[#0A2342] border-t border-white/10">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 md:px-8 py-2 border-b border-white/10">
          <button
            onClick={() => setMinimized(!minimized)}
            className="flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-white transition-colors cursor-pointer group"
          >
            <div className="w-5 h-5 flex items-center justify-center bg-[#C9A227]/20 rounded group-hover:bg-[#C9A227]/30 transition-colors">
              <i className="ri-history-line text-[#C9A227] text-xs" />
            </div>
            <span>{t("recentBar.title")}</span>
            <span className="bg-[#C9A227]/20 text-[#C9A227] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {visits.length}
            </span>
            <i className={minimized ? "ri-arrow-up-s-line text-white/40 text-sm" : "ri-arrow-down-s-line text-white/40 text-sm"} />
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                setVisits([]);
              }}
              className="text-[10px] text-white/40 hover:text-white/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t("recentBar.clear")}
            </button>
            <button
              onClick={() => setVisible(false)}
              className="w-6 h-6 flex items-center justify-center text-white/40 hover:text-white/80 transition-colors cursor-pointer rounded hover:bg-white/10"
            >
              <i className="ri-close-line text-sm" />
            </button>
          </div>
        </div>

        {/* Cards row */}
        {!minimized && (
          <div className="px-4 md:px-8 py-3 overflow-x-auto">
            <div className="flex items-center gap-3" style={{ minWidth: "max-content" }}>
              {visits.map((v) => (
                <Link
                  key={v.id}
                  to={`/projet/${v.id}`}
                  className="flex items-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#C9A227]/40 rounded-xl px-3 py-2 transition-all cursor-pointer group"
                  style={{ minWidth: "200px", maxWidth: "220px" }}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                    <img
                      src={v.image}
                      alt={v.nom}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate group-hover:text-[#C9A227] transition-colors">
                      {v.nom}
                    </p>
                    <p className="text-[10px] text-white/50 truncate">{v.wilaya}</p>
                    <p className="text-[10px] text-[#C9A227] font-bold">
                      {t("recentBar.from")} {formatPrixShort(v.prixMin)} DA
                    </p>
                  </div>
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    <i className="ri-arrow-right-s-line text-white/30 group-hover:text-[#C9A227] text-sm transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
