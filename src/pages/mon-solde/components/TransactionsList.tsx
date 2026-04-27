import type { Transaction, TransactionType } from "@/hooks/useParrainagePoints";

interface Props {
  transactions: Transaction[];
  loading: boolean;
}

const TYPE_CFG: Record<TransactionType, { icon: string; color: string; bg: string; label: string }> = {
  parrainage: { icon: "ri-user-follow-line", color: "text-violet-500", bg: "bg-violet-50", label: "Parrainage" },
  bonus: { icon: "ri-gift-line", color: "text-amber-500", bg: "bg-amber-50", label: "Bonus" },
  depense: { icon: "ri-shopping-bag-line", color: "text-rose-500", bg: "bg-rose-50", label: "Dépense" },
  conversion: { icon: "ri-exchange-line", color: "text-sky-500", bg: "bg-sky-50", label: "Conversion" },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TransactionsList({ transactions, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 rounded-full bg-gray-50">
          <i className="ri-inbox-line text-2xl text-gray-300" />
        </div>
        <p className="text-gray-400 text-sm">Aucune transaction pour cette période</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => {
        const cfg = TYPE_CFG[tx.type];
        const isPositive = tx.points > 0;
        return (
          <div
            key={tx.id}
            className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group"
          >
            {/* Icon */}
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
              <i className={`${cfg.icon} ${cfg.color} text-base`} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#0A2342] truncate">{tx.label}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
                <span className="text-xs text-gray-400">{formatDate(tx.date)}</span>
              </div>
            </div>

            {/* Points */}
            <div className="text-right shrink-0">
              <p className={`text-base font-bold ${isPositive ? "text-emerald-500" : "text-rose-500"}`}>
                {isPositive ? "+" : ""}{tx.points.toLocaleString()}
              </p>
              <p className="text-[10px] text-gray-400">pts</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
