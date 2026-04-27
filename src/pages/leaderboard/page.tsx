import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";

interface LeaderboardEntry {
  rank: number;
  nom: string;
  avatar: string;
  filleuls: number;
  points: number;
  niveau: string;
  wilaya: string;
  role: "acquereur" | "promoteur";
  trend: "up" | "down" | "stable";
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, nom: "Amine Khelifi", avatar: "AK", filleuls: 47, points: 28500, niveau: "Platine", wilaya: "Alger", role: "promoteur", trend: "up" },
  { rank: 2, nom: "Sofia Benmoussa", avatar: "SB", filleuls: 38, points: 22400, niveau: "Or", wilaya: "Oran", role: "acquereur", trend: "up" },
  { rank: 3, nom: "Karim Hadj", avatar: "KH", filleuls: 31, points: 19300, niveau: "Or", wilaya: "Constantine", role: "promoteur", trend: "stable" },
  { rank: 4, nom: "Nadia Bouzid", avatar: "NB", filleuls: 24, points: 15200, niveau: "Or", wilaya: "Blida", role: "acquereur", trend: "up" },
  { rank: 5, nom: "Rachid Amrani", avatar: "RA", filleuls: 19, points: 12100, niveau: "Argent", wilaya: "Sétif", role: "promoteur", trend: "down" },
  { rank: 6, nom: "Yacine Meziane", avatar: "YM", filleuls: 15, points: 9800, niveau: "Argent", wilaya: "Annaba", role: "promoteur", trend: "up" },
  { rank: 7, nom: "Samira Hadj", avatar: "SH", filleuls: 12, points: 7600, niveau: "Argent", wilaya: "Tlemcen", role: "acquereur", trend: "stable" },
  { rank: 8, nom: "Lamine Derradji", avatar: "LD", filleuls: 9, points: 5800, niveau: "Argent", wilaya: "Mostaganem", role: "acquereur", trend: "up" },
  { rank: 9, nom: "Fatima Zohra", avatar: "FZ", filleuls: 7, points: 4200, niveau: "Bronze", wilaya: "Médéa", role: "acquereur", trend: "down" },
  { rank: 10, nom: "Omar Bensalem", avatar: "OB", filleuls: 5, points: 3100, niveau: "Bronze", wilaya: "Béjaïa", role: "promoteur", trend: "up" },
  { rank: 11, nom: "Hassina Merabet", avatar: "HM", filleuls: 4, points: 2500, niveau: "Bronze", wilaya: "Skikda", role: "acquereur", trend: "stable" },
  { rank: 12, nom: "Djamel Kaci", avatar: "DK", filleuls: 3, points: 1800, niveau: "Bronze", wilaya: "Biskra", role: "promoteur", trend: "up" },
];

const NIVEAU_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Bronze: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  Argent: { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200" },
  Or: { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", border: "border-[#C9A227]/30" },
  Platine: { bg: "bg-[#0A2342]/8", text: "text-[#0A2342]", border: "border-[#0A2342]/20" },
};

const TREND_ICONS = {
  up: { icon: "ri-arrow-up-line", color: "text-emerald-500" },
  down: { icon: "ri-arrow-down-line", color: "text-rose-500" },
  stable: { icon: "ri-subtract-line", color: "text-gray-400" },
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#C9A227] text-[#0A2342] font-black text-lg">
        <i className="ri-trophy-line" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-300 text-slate-700 font-black text-lg">
        2
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-amber-600 text-white font-black text-lg">
        3
      </div>
    );
  }
  return (
    <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 font-bold text-sm">
      {rank}
    </div>
  );
}

export default function LeaderboardPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"tous" | "acquereur" | "promoteur">("tous");
  const [period, setPeriod] = useState<"all" | "month" | "week">("all");

  const filtered = MOCK_LEADERBOARD.filter((e) =>
    filter === "tous" ? true : e.role === filter
  );

  const top3 = filtered.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAFAFA]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative pt-28 pb-12 overflow-hidden animate-[fadeInUp_0.5s_ease]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#C9A227]/5 -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[#0A2342]/4 translate-y-1/2 -translate-x-1/3" />
        </div>
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#C9A227]/12 border border-[#C9A227]/20 px-4 py-1.5 rounded-full mb-6">
            <i className="ri-trophy-line text-[#C9A227] text-sm" />
            <span className="text-xs font-semibold text-[#C9A227] tracking-wider uppercase">{t("parr.leaderboard.badge")}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A2342] mb-4 leading-tight">
            {t("parr.leaderboard.title")}<br /><span className="text-[#C9A227]">{t("parr.leaderboard.titleHighlight")}</span>
          </h1>
          <p className="text-gray-500 text-base max-w-xl mx-auto mb-8 leading-relaxed">
            {t("parr.leaderboard.desc")}
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 pb-20 space-y-8">

        {/* Podium top 3 */}
        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          {top3.map((entry, idx) => {
            const nc = NIVEAU_COLORS[entry.niveau];
            const heights = ["h-48", "h-56", "h-40"];
            const orders = [2, 1, 3];
            return (
              <div
                key={entry.rank}
                className={`flex flex-col items-center ${idx === 1 ? "order-1" : idx === 0 ? "order-2" : "order-3"}`}
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-lg font-black mb-3 ${
                  idx === 1 ? "bg-[#C9A227] text-[#0A2342]" : idx === 0 ? "bg-slate-300 text-slate-700" : "bg-amber-600 text-white"
                }`}>
                  {entry.avatar}
                </div>
                <p className="text-sm font-bold text-[#0A2342] text-center truncate w-full">{entry.nom}</p>
                <p className="text-xs text-gray-400 mb-2">{entry.filleuls} {t("parr.rewards.filleuls")}</p>
                <div className={`w-full ${heights[idx]} rounded-t-2xl flex flex-col items-center justify-end pb-4 ${nc.bg} border-t-2 ${nc.border}`}>
                  <p className={`text-2xl font-black ${nc.text}`}>{entry.points.toLocaleString("fr-DZ")}</p>
                  <p className="text-[10px] text-gray-400">pts</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1">
            {(["tous", "acquereur", "promoteur"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === f ? "bg-[#0A2342] text-white" : "text-gray-400 hover:text-[#0A2342]"
                }`}
              >
                {f === "tous" ? t("parr.leaderboard.filter.all") : f === "acquereur" ? t("parr.leaderboard.filter.acquereur") : t("parr.leaderboard.filter.promoteur")}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {(["all", "month", "week"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  period === p ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                }`}
              >
                {p === "all" ? t("parr.leaderboard.period.all") : p === "month" ? t("parr.leaderboard.period.month") : t("parr.leaderboard.period.week")}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-[60px_1fr_100px_100px_80px_40px] gap-3 px-5 py-3 bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            <span>#</span>
            <span>{t("parr.leaderboard.col.parrain")}</span>
            <span className="text-right">{t("parr.leaderboard.col.filleuls")}</span>
            <span className="text-right">{t("parr.leaderboard.col.points")}</span>
            <span className="text-center">{t("parr.leaderboard.col.niveau")}</span>
            <span></span>
          </div>
          <div className="divide-y divide-gray-50">
            {filtered.map((entry) => {
              const nc = NIVEAU_COLORS[entry.niveau];
              const tc = TREND_ICONS[entry.trend];
              return (
                <div key={entry.rank} className="grid grid-cols-[60px_1fr_100px_100px_80px_40px] gap-3 px-5 py-3.5 items-center hover:bg-gray-50/80 transition-colors">
                  <RankBadge rank={entry.rank} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#0A2342] truncate">{entry.nom}</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${entry.role === "promoteur" ? "bg-[#C9A227]/12 text-[#C9A227]" : "bg-[#0A2342]/8 text-[#0A2342]"}`}>
                        {entry.role === "promoteur" ? t("parr.leaderboard.filter.promoteur") : t("parr.leaderboard.filter.acquereur")}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400">{entry.wilaya}</p>
                  </div>
                  <p className="text-sm font-semibold text-[#0A2342] text-right">{entry.filleuls}</p>
                  <p className="text-sm font-bold text-[#C9A227] text-right">{entry.points.toLocaleString("fr-DZ")}</p>
                  <div className="flex justify-center">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${nc.bg} ${nc.text} border ${nc.border}`}>
                      {entry.niveau}
                    </span>
                  </div>
                  <div className="flex justify-center">
                    <i className={`${tc.icon} ${tc.color} text-sm`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
            <i className="ri-user-follow-line text-[#C9A227] text-2xl" />
          </div>
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <p className="text-sm font-bold text-[#0A2342]">{t("parr.leaderboard.ctaTitle")}</p>
            <p className="text-xs text-gray-400 mt-0.5">{t("parr.leaderboard.ctaDesc")}</p>
          </div>
          <Link
            to="/parrainage"
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-gift-2-line" />
            {t("parr.leaderboard.ctaBtn")}
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
