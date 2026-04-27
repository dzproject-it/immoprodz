import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { useParrainagePoints } from "@/hooks/useParrainagePoints";
import type { TransactionType } from "@/hooks/useParrainagePoints";
import PointsEvolutionChart from "./components/PointsEvolutionChart";
import TransactionsList from "./components/TransactionsList";

const TYPE_LABELS: Record<TransactionType, { label: string; icon: string; color: string }> = {
  parrainage: { label: "Parrainage", icon: "ri-user-follow-line", color: "text-violet-400" },
  bonus: { label: "Bonus", icon: "ri-gift-line", color: "text-amber-400" },
  depense: { label: "Dépense", icon: "ri-shopping-bag-line", color: "text-rose-400" },
  conversion: { label: "Conversion", icon: "ri-exchange-line", color: "text-sky-400" },
};

const PERIODS = [
  { label: "7 jours", value: 7 },
  { label: "30 jours", value: 30 },
  { label: "90 jours", value: 90 },
  { label: "Tout", value: 0 },
];

export default function MonSoldePage() {
  const { solde, totalGagne, totalDepense, transactions, loading } = useParrainagePoints();
  const [period, setPeriod] = useState(30);
  const [filterType, setFilterType] = useState<TransactionType | "all">("all");

  const filteredTx = useMemo(() => {
    let txs = [...transactions];
    if (filterType !== "all") txs = txs.filter((t) => t.type === filterType);
    if (period > 0) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - period);
      txs = txs.filter((t) => new Date(t.date) >= cutoff);
    }
    return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filterType, period]);

  const niveauInfo = useMemo(() => {
    const count = transactions.filter((t) => t.type === "parrainage").length;
    if (count >= 25) return { label: "Platine", icon: "ri-vip-crown-2-line", color: "text-cyan-400", bg: "bg-cyan-400/10", next: null, progress: 100 };
    if (count >= 10) return { label: "Or", icon: "ri-medal-line", color: "text-amber-400", bg: "bg-amber-400/10", next: "Platine", nextAt: 25, progress: Math.round(((count - 10) / 15) * 100) };
    if (count >= 3) return { label: "Argent", icon: "ri-medal-2-line", color: "text-slate-300", bg: "bg-slate-300/10", next: "Or", nextAt: 10, progress: Math.round(((count - 3) / 7) * 100) };
    return { label: "Bronze", icon: "ri-award-line", color: "text-orange-400", bg: "bg-orange-400/10", next: "Argent", nextAt: 3, progress: Math.round((count / 3) * 100) };
  }, [transactions]);

  return (
    <div className="min-h-screen bg-[#F8F6F1] flex flex-col">
      <Navbar forceScrolled />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 md:px-8">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
            <Link to="/" className="hover:text-[#C9A227] transition-colors">Accueil</Link>
            <i className="ri-arrow-right-s-line" />
            <Link to="/parrainage" className="hover:text-[#C9A227] transition-colors">Parrainage</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-[#0A2342] font-medium">Mon solde</span>
          </nav>

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#0A2342] tracking-tight">Mon solde de points</h1>
              <p className="text-gray-500 text-sm mt-1">Suivez l&apos;évolution de vos points et récompenses</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/parrainage"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0A2342] border border-[#0A2342]/20 rounded-lg hover:bg-[#0A2342]/5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-user-follow-line" />
                Parrainer
              </Link>
              <Link
                to="/leaderboard"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#C9A227] rounded-lg hover:bg-[#b8911e] transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-trophy-line" />
                Classement
              </Link>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Solde actuel */}
            <div className="col-span-2 lg:col-span-1 bg-[#0A2342] rounded-2xl p-6 text-white relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-[#C9A227]/10" />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5" />
              <div className="relative">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20 mb-3">
                  <i className="ri-coin-line text-[#C9A227] text-lg" />
                </div>
                <p className="text-white/60 text-xs uppercase tracking-wider mb-1">Solde actuel</p>
                <p className="text-3xl font-bold text-[#C9A227]">{loading ? "—" : solde.toLocaleString()}</p>
                <p className="text-white/50 text-xs mt-1">points disponibles</p>
              </div>
            </div>

            {/* Total gagné */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-50 mb-3">
                <i className="ri-arrow-up-circle-line text-emerald-500 text-lg" />
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Total gagné</p>
              <p className="text-2xl font-bold text-[#0A2342]">{loading ? "—" : totalGagne.toLocaleString()}</p>
              <p className="text-gray-400 text-xs mt-1">points cumulés</p>
            </div>

            {/* Total dépensé */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-rose-50 mb-3">
                <i className="ri-arrow-down-circle-line text-rose-500 text-lg" />
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Total dépensé</p>
              <p className="text-2xl font-bold text-[#0A2342]">{loading ? "—" : totalDepense.toLocaleString()}</p>
              <p className="text-gray-400 text-xs mt-1">points utilisés</p>
            </div>

            {/* Niveau */}
            <div className={`bg-white rounded-2xl p-5 border border-gray-100`}>
              <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${niveauInfo.bg} mb-3`}>
                <i className={`${niveauInfo.icon} ${niveauInfo.color} text-lg`} />
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Niveau actuel</p>
              <p className={`text-2xl font-bold ${niveauInfo.color}`}>{niveauInfo.label}</p>
              {niveauInfo.next && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-gray-400 text-[10px]">Vers {niveauInfo.next}</span>
                    <span className="text-gray-500 text-[10px] font-medium">{niveauInfo.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C9A227] rounded-full transition-all duration-700"
                      style={{ width: `${niveauInfo.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chart section */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base font-semibold text-[#0A2342]">Évolution des points</h2>
                <p className="text-gray-400 text-xs mt-0.5">Cumul de vos points dans le temps</p>
              </div>
              <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1">
                {PERIODS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setPeriod(p.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      period === p.value
                        ? "bg-[#0A2342] text-white"
                        : "text-gray-500 hover:text-[#0A2342]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <PointsEvolutionChart transactions={transactions} period={period} />
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base font-semibold text-[#0A2342]">Historique des transactions</h2>
                <p className="text-gray-400 text-xs mt-0.5">{filteredTx.length} transaction{filteredTx.length !== 1 ? "s" : ""}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    filterType === "all" ? "bg-[#0A2342] text-white" : "bg-gray-50 text-gray-500 hover:text-[#0A2342]"
                  }`}
                >
                  Tout
                </button>
                {(Object.keys(TYPE_LABELS) as TransactionType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      filterType === type ? "bg-[#0A2342] text-white" : "bg-gray-50 text-gray-500 hover:text-[#0A2342]"
                    }`}
                  >
                    <i className={TYPE_LABELS[type].icon} />
                    {TYPE_LABELS[type].label}
                  </button>
                ))}
              </div>
            </div>
            <TransactionsList transactions={filteredTx} loading={loading} />
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
