import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParrainagePoints } from "@/hooks/useParrainagePoints";
import { useAuth } from "@/contexts/AuthContext";

const TYPE_CFG = {
  parrainage: { icon: "ri-user-follow-line", color: "text-emerald-600", bg: "bg-emerald-50", label: "Parrainage" },
  bonus: { icon: "ri-gift-2-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10", label: "Bonus" },
  depense: { icon: "ri-shopping-bag-3-line", color: "text-rose-500", bg: "bg-rose-50", label: "Dépense" },
  conversion: { icon: "ri-exchange-line", color: "text-sky-600", bg: "bg-sky-50", label: "Conversion" },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-DZ", { day: "2-digit", month: "short", year: "numeric" });
}

export default function PointsWallet() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    solde,
    totalGagne,
    totalDepense,
    transactions,
    loading,
    getTransactionsByType,
  } = useParrainagePoints(user?.id);

  const [filter, setFilter] = useState<"tous" | "parrainage" | "bonus" | "depense">("tous");

  const filtered = filter === "tous" ? transactions : getTransactionsByType(filter);

  return (
    <div className="space-y-6">
      {/* Solde card */}
      <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d54] rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/50 text-xs mb-1">{t("parr.points.solde")}</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-[#C9A227]">{solde.toLocaleString("fr-DZ")}</span>
              <span className="text-white/40 text-sm mb-1">pts</span>
            </div>
          </div>
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-[#C9A227]/20">
            <i className="ri-coins-line text-[#C9A227] text-2xl" />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-1 bg-white/10 rounded-xl py-2.5 text-center">
            <p className="text-sm font-black text-emerald-400">+{totalGagne.toLocaleString("fr-DZ")}</p>
            <p className="text-white/40 text-[10px]">{t("parr.points.gagnes")}</p>
          </div>
          <div className="flex-1 bg-white/10 rounded-xl py-2.5 text-center">
            <p className="text-sm font-black text-rose-400">-{totalDepense.toLocaleString("fr-DZ")}</p>
            <p className="text-white/40 text-[10px]">{t("parr.points.depenses")}</p>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-[#0A2342]">{t("parr.points.historique")}</h3>
          <div className="flex gap-1">
            {(["tous", "parrainage", "bonus", "depense"] as const).map((f) => {
              const cfg = f !== "tous" ? TYPE_CFG[f] : null;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    filter === f ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {f === "tous" ? "Tout" : cfg?.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3 p-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
              <i className="ri-coins-line text-2xl text-gray-300" />
            </div>
            <p className="text-sm font-semibold text-gray-400">{t("parr.points.noTx")}</p>
            <p className="text-xs text-gray-300 mt-1">{t("parr.points.noTxDesc")}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((tx) => {
              const cfg = TYPE_CFG[tx.type];
              const isGain = tx.points > 0;
              return (
                <div key={tx.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/80 transition-colors">
                  <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${cfg.bg} shrink-0`}>
                    <i className={`${cfg.icon} ${cfg.color} text-base`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A2342] truncate">{tx.label}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                      <span className="text-[10px] text-gray-400">{formatDate(tx.date)}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${isGain ? "text-emerald-600" : "text-rose-500"}`}>
                      {isGain ? "+" : ""}{tx.points.toLocaleString("fr-DZ")} pts
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
