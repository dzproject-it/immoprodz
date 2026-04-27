import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useParrainagePoints } from "@/hooks/useParrainagePoints";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/useToast";

interface RecompensePhysique {
  id: string;
  label: string;
  description: string;
  points: number;
  icon: string;
  color: string;
  bg: string;
  partenaire: string;
  disponible: boolean;
  stock: number;
}

const RECOMPENSES_PHYSIQUES: RecompensePhysique[] = [
  {
    id: "rp1",
    label: "Bon d'achat Djezzy 1000 DA",
    description: "Recharge ou achat de forfait mobile Djezzy d'une valeur de 1000 DA",
    points: 2000,
    icon: "ri-smartphone-line",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    partenaire: "Djezzy",
    disponible: true,
    stock: 50,
  },
  {
    id: "rp2",
    label: "Bon d'achat Ooredoo 2000 DA",
    description: "Recharge ou achat de forfait mobile Ooredoo d'une valeur de 2000 DA",
    points: 3500,
    icon: "ri-wifi-line",
    color: "text-sky-600",
    bg: "bg-sky-50",
    partenaire: "Ooredoo",
    disponible: true,
    stock: 30,
  },
  {
    id: "rp3",
    label: "Carte cadeau Cevital 5000 DA",
    description: "Carte cadeau utilisable dans les magasins Cevital et partenaires",
    points: 8000,
    icon: "ri-shopping-basket-line",
    color: "text-amber-600",
    bg: "bg-amber-50",
    partenaire: "Cevital",
    disponible: true,
    stock: 20,
  },
  {
    id: "rp4",
    label: "Consultation notariale gratuite",
    description: "Consultation juridique avec un notaire partenaire ImmoPromDZ",
    points: 5000,
    icon: "ri-scales-3-line",
    color: "text-[#0A2342]",
    bg: "bg-[#0A2342]/8",
    partenaire: "Notaires d'Algérie",
    disponible: true,
    stock: 15,
  },
  {
    id: "rp5",
    label: "Diagnostic immobilier offert",
    description: "Évaluation professionnelle de votre bien par un expert certifié",
    points: 6000,
    icon: "ri-home-4-line",
    color: "text-rose-500",
    bg: "bg-rose-50",
    partenaire: "Experts Immobiliers",
    disponible: true,
    stock: 10,
  },
  {
    id: "rp6",
    label: "Bon d'achat Mobilis 3000 DA",
    description: "Recharge ou achat de forfait mobile Mobilis d'une valeur de 3000 DA",
    points: 5000,
    icon: "ri-signal-tower-line",
    color: "text-violet-600",
    bg: "bg-violet-50",
    partenaire: "Mobilis",
    disponible: true,
    stock: 25,
  },
  {
    id: "rp7",
    label: "Carte cadeau Yassir 2000 DA",
    description: "Crédit VTC utilisable sur l'application Yassir",
    points: 3500,
    icon: "ri-taxi-line",
    color: "text-[#C9A227]",
    bg: "bg-[#C9A227]/10",
    partenaire: "Yassir",
    disponible: true,
    stock: 40,
  },
  {
    id: "rp8",
    label: "Pack déménagement premium",
    description: "Service de déménagement complet avec transport et emballage",
    points: 12000,
    icon: "ri-truck-line",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    partenaire: "Déménageurs Pro",
    disponible: false,
    stock: 0,
  },
];

export default function RecompensesPhysiques() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { solde, depenserPoints } = useParrainagePoints(user?.id);

  const [confirmModal, setConfirmModal] = useState<RecompensePhysique | null>(null);
  const [redeemedIds, setRedeemedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("immotec_redeemed_rewards") || "[]");
    } catch { return []; }
  });

  const handleRedeem = (r: RecompensePhysique) => {
    if (solde < r.points) {
      toast(t("parr.phys.insufficient"), "warning");
      return;
    }
    setConfirmModal(r);
  };

  const confirmRedeem = () => {
    if (!confirmModal) return;
    const success = depenserPoints(confirmModal.points, confirmModal.label, confirmModal.id);
    if (success) {
      const updated = [...redeemedIds, confirmModal.id];
      setRedeemedIds(updated);
      localStorage.setItem("immotec_redeemed_rewards", JSON.stringify(updated));
      toast(t("parr.phys.success"), "success");
    }
    setConfirmModal(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#0A2342]">{t("parr.phys.title")}</h3>
          <p className="text-xs text-gray-400">{t("parr.phys.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] rounded-xl">
          <i className="ri-coins-line text-[#C9A227] text-sm" />
          <span className="text-sm font-bold text-white">{solde.toLocaleString("fr-DZ")} pts</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {RECOMPENSES_PHYSIQUES.map((r) => {
          const isRedeemed = redeemedIds.includes(r.id);
          const canAfford = solde >= r.points;
          const isAvailable = r.disponible && r.stock > 0;

          return (
            <div
              key={r.id}
              className={`bg-white rounded-2xl border-2 p-5 transition-all ${
                isRedeemed ? "border-emerald-200 bg-emerald-50/30" :
                !isAvailable ? "border-gray-100 opacity-50" :
                canAfford ? "border-gray-100 hover:border-[#C9A227]/40" :
                "border-gray-100 opacity-70"
              }`}
            >
              <div className={`w-12 h-12 flex items-center justify-center rounded-xl ${r.bg} mb-3`}>
                <i className={`${r.icon} ${r.color} text-xl`} />
              </div>
              <p className="text-sm font-bold text-[#0A2342] mb-1">{r.label}</p>
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">{r.description}</p>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.bg} ${r.color}`}>
                  {r.points.toLocaleString("fr-DZ")} {t("parr.phys.pointsRequired")}
                </span>
                <span className="text-[10px] text-gray-400">{r.partenaire}</span>
              </div>

              {isRedeemed ? (
                <div className="flex items-center justify-center gap-1.5 py-2 bg-emerald-50 rounded-lg">
                  <i className="ri-checkbox-circle-fill text-emerald-500 text-sm" />
                  <span className="text-xs font-bold text-emerald-600">{t("parr.phys.redeemed")}</span>
                </div>
              ) : !isAvailable ? (
                <div className="flex items-center justify-center gap-1.5 py-2 bg-gray-50 rounded-lg">
                  <i className="ri-time-line text-gray-400 text-sm" />
                  <span className="text-xs font-bold text-gray-400">{t("parr.phys.insufficient")}</span>
                </div>
              ) : (
                <button
                  onClick={() => handleRedeem(r)}
                  disabled={!canAfford}
                  className={`w-full py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    canAfford
                      ? "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {canAfford ? (
                    <span className="flex items-center justify-center gap-1.5">
                      <i className="ri-exchange-line" /> {t("parr.phys.redeem")}
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-1.5">
                      <i className="ri-lock-line" /> {t("parr.phys.insufficient")}
                    </span>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirmation modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmModal(null)} />
          <div className="relative bg-white rounded-2xl border border-gray-100 p-6 w-full max-w-sm">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-[#C9A227]/12 mx-auto mb-4">
              <i className="ri-gift-2-line text-2xl text-[#C9A227]" />
            </div>
            <h3 className="text-lg font-bold text-[#0A2342] text-center mb-2">{t("parr.phys.confirmTitle")}</h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              {t("parr.phys.confirmDesc", { points: confirmModal.points })}
            </p>
            <p className="text-base font-bold text-[#0A2342] text-center mb-4">{confirmModal.label}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("parr.phys.cancel")}
              </button>
              <button
                onClick={confirmRedeem}
                className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("parr.phys.confirmBtn")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
