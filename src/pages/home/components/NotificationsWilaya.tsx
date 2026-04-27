import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

const WILAYAS = [
  "Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza",
  "Blida", "Batna", "Béjaïa", "Tizi Ouzou", "Tlemcen", "Boumerdès",
];

const NOTIF_KEY = "immoprom_notif_wilaya";

interface NotifPrefs {
  wilaya: string;
  types: ("nouveau_projet" | "evenement" | "promotion")[];
  email: string;
  actif: boolean;
}

function getPrefs(): NotifPrefs | null {
  try {
    const raw = localStorage.getItem(NOTIF_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePrefs(prefs: NotifPrefs) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(prefs));
}

export default function NotificationsWilaya() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [prefs, setPrefs] = useState<NotifPrefs | null>(null);
  const [form, setForm] = useState({
    wilaya: "Alger",
    email: "",
    types: ["nouveau_projet", "evenement", "promotion"] as ("nouveau_projet" | "evenement" | "promotion")[],
  });
  const [step, setStep] = useState<"form" | "success">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const saved = getPrefs();
    setPrefs(saved);
    if (!saved) {
      const t = setTimeout(() => setShowBanner(true), 3000);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (prefs?.actif) {
      const t = setTimeout(() => setToastVisible(true), 8000);
      return () => clearTimeout(t);
    }
  }, [prefs]);

  const toggleType = (type: "nouveau_projet" | "evenement" | "promotion") => {
    setForm((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = t("home.notif.emailInvalid");
    }
    if (form.types.length === 0) {
      e.types = t("home.notif.alertTypesRequired");
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const newPrefs: NotifPrefs = {
      wilaya: form.wilaya,
      email: form.email,
      types: form.types,
      actif: true,
    };
    savePrefs(newPrefs);
    setPrefs(newPrefs);
    setStep("success");
  };

  const handleDeactivate = () => {
    if (!prefs) return;
    const updated = { ...prefs, actif: false };
    savePrefs(updated);
    setPrefs(updated);
    setOpen(false);
  };

  const typeConfig = {
    nouveau_projet: { labelKey: "home.notif.type.newProject", icon: "ri-building-2-line", descKey: "home.notif.type.newProjectDesc" },
    evenement: { labelKey: "home.notif.type.events", icon: "ri-calendar-event-line", descKey: "home.notif.type.eventsDesc" },
    promotion: { labelKey: "home.notif.type.promotions", icon: "ri-price-tag-3-line", descKey: "home.notif.type.promotionsDesc" },
  };

  return (
    <>
      {/* Bannière d'invitation sticky bas (si pas encore configuré) */}
      {showBanner && !prefs && !open && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-4">
          <div className="bg-[#0A2342] rounded-2xl p-4 flex items-center gap-3 shadow-lg">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
              <i className="ri-notification-3-line text-[#C9A227] text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-bold leading-tight">{t("home.notif.bannerTitle")}</p>
              <p className="text-white/50 text-xs mt-0.5">{t("home.notif.bannerDesc")}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => { setOpen(true); setShowBanner(false); }}
                className="px-3 py-2 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors"
              >
                {t("home.notif.activate")}
              </button>
              <button
                onClick={() => setShowBanner(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/60 cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-sm" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification simulée */}
      {toastVisible && prefs?.actif && (
        <div className="fixed top-24 right-4 z-50 w-80">
          <div className="bg-white rounded-2xl border border-[#C9A227]/20 p-4 flex items-start gap-3 animate-[slideIn_0.3s_ease-out]">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/10 shrink-0">
              <i className="ri-building-2-line text-[#C9A227] text-base" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#0A2342]">{t("home.notif.newProject", { wilaya: prefs.wilaya })}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                {t("home.notif.newProjectDesc")}
              </p>
              <p className="text-[10px] text-gray-400 mt-1">{t("home.notif.now")}</p>
            </div>
            <button
              onClick={() => setToastVisible(false)}
              className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-400 cursor-pointer transition-colors shrink-0"
            >
              <i className="ri-close-line text-xs" />
            </button>
          </div>
        </div>
      )}

      {/* Bouton flottant de gestion des notifs */}
      <button
        onClick={() => { setOpen(true); setStep(prefs?.actif ? "success" : "form"); }}
        className={`fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm cursor-pointer whitespace-nowrap transition-all ${
          prefs?.actif
            ? "bg-emerald-500 hover:bg-emerald-600 text-white"
            : "bg-[#0A2342] hover:bg-[#0A2342]/90 text-white"
        }`}
        title={prefs?.actif ? t("home.notif.active", { wilaya: prefs.wilaya }) : t("home.notif.manage")}
      >
        <i className={`${prefs?.actif ? "ri-notification-4-fill" : "ri-notification-3-line"} text-base`} />
        <span className="hidden md:inline">{prefs?.actif ? t("home.notif.active", { wilaya: prefs.wilaya }) : t("home.notif.manage")}</span>
        {prefs?.actif && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
      </button>

      {/* Modal principale */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div
            className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#0A2342] px-6 py-5 rounded-t-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                    <i className="ri-notification-3-line text-[#C9A227] text-lg" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm">{t("home.notif.title")}</h3>
                    <p className="text-white/50 text-xs">{t("home.notif.subtitle")}</p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 cursor-pointer transition-colors"
                >
                  <i className="ri-close-line text-sm" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {step === "success" && prefs ? (
                <>
                  {/* État actif */}
                  <div className="text-center space-y-3 py-2">
                    <div className="w-14 h-14 flex items-center justify-center rounded-full bg-emerald-50 mx-auto">
                      <i className="ri-notification-4-fill text-emerald-500 text-2xl" />
                    </div>
                    <h4 className="text-base font-bold text-[#0A2342]">{t("home.notif.activated")}</h4>
                    <p className="text-sm text-gray-500">
                      {t("home.notif.activatedDesc", { wilaya: prefs.wilaya, email: prefs.email })}
                    </p>
                  </div>
                  {/* Récap */}
                  <div className="bg-[#F8F8F8] rounded-xl p-4 space-y-2">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t("home.notif.activeTypes")}</p>
                    {prefs.types.map((typeVal) => (
                      <div key={typeVal} className="flex items-center gap-2">
                        <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                          <i className={`${typeConfig[typeVal].icon} text-[#C9A227] text-xs`} />
                        </div>
                        <span className="text-xs text-gray-600">{t(typeConfig[typeVal].labelKey)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setStep("form"); setForm({ wilaya: prefs.wilaya, email: prefs.email, types: prefs.types }); }}
                      className="flex-1 py-3 border border-gray-200 hover:border-[#C9A227]/40 text-[#0A2342] text-sm font-semibold rounded-xl cursor-pointer transition-colors whitespace-nowrap"
                    >
                      {t("home.notif.modify")}
                    </button>
                    <button
                      onClick={handleDeactivate}
                      className="flex-1 py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 text-sm font-semibold rounded-xl cursor-pointer transition-colors whitespace-nowrap"
                    >
                      {t("home.notif.deactivate")}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {t("home.notif.bannerDesc")}
                  </p>

                  {/* Wilaya */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                      {t("home.notif.yourWilaya")}
                    </label>
                    <select
                      value={form.wilaya}
                      onChange={(e) => setForm((prev) => ({ ...prev, wilaya: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white cursor-pointer"
                    >
                      {WILAYAS.map((w) => <option key={w}>{w}</option>)}
                    </select>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                      {t("home.notif.email")} *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => { setForm((prev) => ({ ...prev, email: e.target.value })); setErrors((prev) => ({ ...prev, email: "" })); }}
                      placeholder={t("home.notif.emailPlaceholder")}
                      className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${
                        errors.email
                          ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                          : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/10"
                      }`}
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                  </div>

                  {/* Types */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {t("home.notif.alertTypes")} *
                      </label>
                      {errors.types && <p className="text-xs text-rose-500">{errors.types}</p>}
                    </div>
                    <div className="space-y-2">
                      {(["nouveau_projet", "evenement", "promotion"] as const).map((type) => {
                        const cfg = typeConfig[type];
                        const selected = form.types.includes(type);
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => toggleType(type)}
                            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                              selected
                                ? "border-[#C9A227] bg-[#C9A227]/5"
                                : "border-gray-100 bg-[#F8F8F8] hover:border-gray-200"
                            }`}
                          >
                            <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${selected ? "bg-[#C9A227]/20" : "bg-white"}`}>
                              <i className={`${cfg.icon} text-sm ${selected ? "text-[#C9A227]" : "text-gray-400"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold ${selected ? "text-[#0A2342]" : "text-gray-600"}`}>{t(cfg.labelKey)}</p>
                              <p className="text-xs text-gray-400 leading-tight">{t(cfg.descKey)}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-[#C9A227] bg-[#C9A227]" : "border-gray-200"}`}>
                              {selected && <i className="ri-check-line text-white text-xs" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Résumé */}
                  {form.email && !errors.email && form.types.length > 0 && (
                    <div className="bg-[#F8F8F8] rounded-xl p-3 flex items-start gap-2">
                      <i className="ri-information-line text-[#C9A227] text-sm shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {t("home.notif.summary", { count: form.types.length, wilaya: form.wilaya, email: form.email })}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleSubmit}
                    className="w-full py-3.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    <i className="ri-notification-3-line" />
                    {t("home.notif.activateBtn")}
                  </button>
                  <p className="text-[10px] text-gray-400 text-center">
                    {t("home.notif.noSpam")}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
