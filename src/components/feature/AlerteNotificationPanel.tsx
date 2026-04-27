import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAlertesNotifications, type AlerteType } from "@/hooks/useAlertesNotifications";
import { toast } from "@/hooks/useToast";

interface Props {
  projetId: string;
  projetNom: string;
  defaultEmail?: string;
}

const ALERTE_TYPES: { key: AlerteType; label: string; icon: string; desc: string }[] = [
  { key: "baisse_prix", label: "Baisse de prix", icon: "ri-arrow-down-circle-line", desc: "Être notifié si le prix diminue" },
  { key: "nouvelle_dispo", label: "Nouvelle disponibilité", icon: "ri-key-line", desc: "Alerte quand un bien redevient disponible" },
  { key: "avancement", label: "Avancement travaux", icon: "ri-building-line", desc: "Suivre la progression du chantier" },
  { key: "livraison", label: "Date de livraison", icon: "ri-calendar-check-line", desc: "Être informé des changements de date" },
];

export default function AlerteNotificationPanel({ projetId, projetNom, defaultEmail = "" }: Props) {
  const { t } = useTranslation();
  const { alertes, addAlerte, removeAlerte, hasAlerteForProject } = useAlertesNotifications();
  const [showForm, setShowForm] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<AlerteType[]>(["baisse_prix"]);
  const [email, setEmail] = useState(defaultEmail);
  const [sending, setSending] = useState(false);

  const existing = alertes.find((a) => a.projetId === projetId);
  const hasAlerte = hasAlerteForProject(projetId);

  const toggleType = (type: AlerteType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSubmit = async () => {
    if (selectedTypes.length === 0) {
      toast("Veuillez sélectionner au moins un type d'alerte", "error", 3000);
      return;
    }
    if (!email || !email.includes("@")) {
      toast("Veuillez saisir une adresse email valide", "error", 3000);
      return;
    }
    setSending(true);
    await addAlerte(projetId, projetNom, selectedTypes, email);
    setSending(false);
    setShowForm(false);
    toast(`Alerte activée pour "${projetNom}"`, "success", 3000);
  };

  const handleRemove = async () => {
    if (existing) {
      await removeAlerte(existing.id);
      toast("Alerte désactivée", "info", 2500);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10">
            <i className="ri-notification-3-line text-[#C9A227] text-sm" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2342]">{t("alertes.title")}</h3>
            <p className="text-[10px] text-gray-400">{projetNom}</p>
          </div>
        </div>
        {hasAlerte ? (
          <button
            onClick={handleRemove}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-500 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-notification-off-line" />
            {t("alertes.deactivate")}
          </button>
        ) : (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A227]/10 text-[#C9A227] text-xs font-semibold hover:bg-[#C9A227]/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className={showForm ? "ri-close-line" : "ri-add-line"} />
            {showForm ? t("btn.cancel") : t("alertes.activate")}
          </button>
        )}
      </div>

      {/* Active alerte summary */}
      {hasAlerte && existing && (
        <div className="px-5 py-4 space-y-2">
          <p className="text-xs text-gray-500 mb-2">{t("alertes.activeTypes")}</p>
          <div className="flex flex-wrap gap-2">
            {existing.types.map((type) => {
              const cfg = ALERTE_TYPES.find((a) => a.key === type);
              return (
                <span key={type} className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">
                  <i className={cfg?.icon ?? "ri-bell-line"} />
                  {cfg?.label ?? type}
                </span>
              );
            })}
          </div>
          <p className="text-[10px] text-gray-400 mt-2">
            {t("alertes.sentTo")} <span className="font-medium text-gray-600">{existing.email}</span>
          </p>
        </div>
      )}

      {/* Form */}
      {showForm && !hasAlerte && (
        <div className="px-5 py-4 space-y-4">
          <p className="text-xs text-gray-500">{t("alertes.selectTypes")}</p>
          <div className="space-y-2">
            {ALERTE_TYPES.map((type) => {
              const selected = selectedTypes.includes(type.key);
              return (
                <button
                  key={type.key}
                  onClick={() => toggleType(type.key)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${
                    selected
                      ? "border-[#C9A227] bg-[#C9A227]/5"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${selected ? "bg-[#C9A227]/10" : "bg-gray-50"}`}>
                    <i className={`${type.icon} ${selected ? "text-[#C9A227]" : "text-gray-400"} text-sm`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold ${selected ? "text-[#0A2342]" : "text-gray-600"}`}>{type.label}</p>
                    <p className="text-[10px] text-gray-400">{type.desc}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-[#C9A227] bg-[#C9A227]" : "border-gray-300"}`}>
                    {selected && <i className="ri-check-line text-white text-xs" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              {t("label.email")}
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                <i className="ri-mail-line text-gray-400 text-sm" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.dz"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={sending || selectedTypes.length === 0 || !email}
            className="w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d57] disabled:opacity-50 text-white font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            {sending ? (
              <><i className="ri-loader-4-line animate-spin text-sm" /><span className="text-xs">{t("alertes.activating")}...</span></>
            ) : (
              <><i className="ri-notification-3-line text-sm" /><span className="text-xs">{t("alertes.activate")}</span></>
            )}
          </button>
        </div>
      )}

      {/* Empty state */}
      {!hasAlerte && !showForm && (
        <div className="px-5 py-6 text-center">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-50 mx-auto mb-2">
            <i className="ri-notification-off-line text-gray-300 text-lg" />
          </div>
          <p className="text-xs text-gray-400">{t("alertes.none")}</p>
          <p className="text-[10px] text-gray-300 mt-1">{t("alertes.noneDesc")}</p>
        </div>
      )}
    </div>
  );
}
