import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { usePushNotifications } from "@/hooks/usePushNotifications";

interface AlerteDisponibiliteProps {
  projetId: string;
  nomProjet: string;
}

const STORAGE_KEY = "immopromdz_alertes";

function loadAlertes(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAlertes(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // silent
  }
}

export default function AlerteDisponibilite({ projetId, nomProjet }: AlerteDisponibiliteProps) {
  const { t } = useTranslation();
  const [alertes, setAlertes] = useState<string[]>(loadAlertes);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { permission, requestPermission, sendNotification } = usePushNotifications();

  const isActive = alertes.includes(projetId);

  useEffect(() => {
    saveAlertes(alertes);
  }, [alertes]);

  const handleToggle = async () => {
    if (isActive) {
      setAlertes((prev) => prev.filter((id) => id !== projetId));
      return;
    }

    setLoading(true);

    let granted = permission === "granted";
    if (!granted) {
      granted = await requestPermission();
    }

    setAlertes((prev) => [...prev, projetId]);
    setLoading(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);

    if (granted) {
      sendNotification(
        "reservation",
        t("projet.alerte.title"),
        `${t("projet.alerte.activated")} ${nomProjet}.`
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-9 h-9 flex items-center justify-center rounded-xl flex-shrink-0 ${isActive ? "bg-[#C9A227]/10" : "bg-gray-100"}`}>
          <i className={isActive ? "ri-notification-4-line text-lg text-[#C9A227]" : "ri-notification-line text-lg text-gray-400"} />
        </div>
        <div>
          <p className="font-bold text-[#0A2342] text-sm">{t("projet.alerte.title")}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {isActive ? t("projet.alerte.activeDesc") : t("projet.alerte.inactiveDesc")}
          </p>
        </div>
      </div>

      {showSuccess && (
        <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-check-line" />
          </div>
          {t("projet.alerte.activated")} {nomProjet} !
        </div>
      )}

      {permission === "denied" && !isActive && (
        <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-information-line" />
          </div>
          {t("projet.alerte.browserDenied")}
        </div>
      )}

      <button
        onClick={handleToggle}
        disabled={loading}
        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer whitespace-nowrap ${
          isActive
            ? "bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 hover:bg-[#C9A227]/20"
            : "bg-[#0A2342] text-white hover:bg-[#0A2342]/90"
        } ${loading ? "opacity-60 pointer-events-none" : ""}`}
      >
        {loading ? (
          <>
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-loader-4-line animate-spin" />
            </div>
            {t("projet.alerte.activating")}
          </>
        ) : isActive ? (
          <>
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-notification-off-line" />
            </div>
            {t("projet.alerte.deactivate")}
          </>
        ) : (
          <>
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-notification-4-line" />
            </div>
            {t("projet.alerte.activate")}
          </>
        )}
      </button>

      {isActive && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center">
            <i className="ri-shield-check-line mr-1 text-emerald-500" />
            {t("projet.alerte.privacy")}
          </p>
        </div>
      )}
    </div>
  );
}
