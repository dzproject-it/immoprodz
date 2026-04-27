import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/api/auth";

// ─── Types ───────────────────────────────────────────────────────────────────
interface OnboardingStep {
  id: string;
  titleKey: string;
  subtitleKey: string;
  icon: string;
}

// ─── Acquereur onboarding steps ──────────────────────────────────────────────
const ACQUEREUR_STEPS: OnboardingStep[] = [
  { id: "bienvenue", titleKey: "onb.acq.step1.title", subtitleKey: "onb.acq.step1.subtitle", icon: "ri-home-smile-line" },
  { id: "preferences", titleKey: "onb.acq.step2.title", subtitleKey: "onb.acq.step2.subtitle", icon: "ri-settings-3-line" },
  { id: "alertes", titleKey: "onb.acq.step3.title", subtitleKey: "onb.acq.step3.subtitle", icon: "ri-notification-3-line" },
  { id: "decouverte", titleKey: "onb.acq.step4.title", subtitleKey: "onb.acq.step4.subtitle", icon: "ri-compass-3-line" },
];

// ─── Promoteur onboarding steps ──────────────────────────────────────────────
const PROMOTEUR_STEPS: OnboardingStep[] = [
  { id: "bienvenue", titleKey: "onb.pro.step1.title", subtitleKey: "onb.pro.step1.subtitle", icon: "ri-building-2-line" },
  { id: "profil", titleKey: "onb.pro.step2.title", subtitleKey: "onb.pro.step2.subtitle", icon: "ri-user-star-line" },
  { id: "premier-projet", titleKey: "onb.pro.step3.title", subtitleKey: "onb.pro.step3.subtitle", icon: "ri-add-circle-line" },
  { id: "outils", titleKey: "onb.pro.step4.title", subtitleKey: "onb.pro.step4.subtitle", icon: "ri-tools-line" },
];

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ current, total, color }: { current: number; total: number; color: string }) {
  return (
    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${((current + 1) / total) * 100}%` }}
      />
    </div>
  );
}

// ─── Acquereur step content ───────────────────────────────────────────────────
function AcquereurStepContent({
  stepId,
  prefs,
  setPrefs,
  alertes,
  setAlertes,
}: {
  stepId: string;
  prefs: { wilayas: string[]; types: string[]; budget: string };
  setPrefs: (p: typeof prefs) => void;
  alertes: { nouvelles: boolean; baisses: boolean; newsletter: boolean };
  setAlertes: (a: typeof alertes) => void;
}) {
  const { t } = useTranslation();
  const wilayas = ["Alger", "Oran", "Constantine", "Annaba", "Blida", "Sétif", "Tizi Ouzou", "Béjaïa", "Batna", "Tlemcen"];
  const types = [
    { value: "appartement", label: t("onb.type.appartement"), icon: "ri-building-line" },
    { value: "villa", label: t("onb.type.villa"), icon: "ri-home-4-line" },
    { value: "duplex", label: t("onb.type.duplex"), icon: "ri-home-2-line" },
    { value: "studio", label: t("onb.type.studio"), icon: "ri-hotel-line" },
    { value: "local", label: t("onb.type.local"), icon: "ri-store-2-line" },
    { value: "terrain", label: t("onb.type.terrain"), icon: "ri-landscape-line" },
  ];
  const budgets = [
    t("onb.budget.1"), t("onb.budget.2"), t("onb.budget.3"),
    t("onb.budget.4"), t("onb.budget.5"), t("onb.budget.6"),
  ];

  const toggleWilaya = (w: string) => {
    const next = prefs.wilayas.includes(w)
      ? prefs.wilayas.filter((x) => x !== w)
      : [...prefs.wilayas, w];
    setPrefs({ ...prefs, wilayas: next });
  };

  const toggleType = (tp: string) => {
    const next = prefs.types.includes(tp)
      ? prefs.types.filter((x) => x !== tp)
      : [...prefs.types, tp];
    setPrefs({ ...prefs, types: next });
  };

  if (stepId === "bienvenue") {
    return (
      <div className="text-center py-4">
        <div className="w-24 h-24 rounded-3xl bg-emerald-50 flex items-center justify-center mx-auto mb-6">
          <i className="ri-home-smile-line text-5xl text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-[#0A2342] mb-3">{t("onb.acq.welcome.title")}</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
          {t("onb.acq.welcome.desc")}
        </p>
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          {[
            { icon: "ri-heart-line", labelKey: "onb.acq.feature.favoris", color: "text-rose-500", bg: "bg-rose-50" },
            { icon: "ri-notification-3-line", labelKey: "onb.acq.feature.alertes", color: "text-amber-500", bg: "bg-amber-50" },
            { icon: "ri-calculator-line", labelKey: "onb.acq.feature.simulateur", color: "text-emerald-500", bg: "bg-emerald-50" },
            { icon: "ri-message-3-line", labelKey: "onb.acq.feature.messagerie", color: "text-[#0A2342]", bg: "bg-[#0A2342]/8" },
          ].map((f) => (
            <div key={f.labelKey} className={`flex items-center gap-2.5 p-3 rounded-xl ${f.bg}`}>
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <i className={`${f.icon} text-lg ${f.color}`} />
              </div>
              <span className="text-xs font-semibold text-[#0A2342]">{t(f.labelKey)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepId === "preferences") {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">
            {t("onb.prefs.wilayas")}
          </label>
          <div className="flex flex-wrap gap-2">
            {wilayas.map((w) => (
              <button
                key={w} type="button" onClick={() => toggleWilaya(w)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                  prefs.wilayas.includes(w)
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "bg-white border-gray-200 text-gray-500 hover:border-emerald-300"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">
            {t("onb.prefs.types")}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {types.map((tp) => (
              <button
                key={tp.value} type="button" onClick={() => toggleType(tp.value)}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                  prefs.types.includes(tp.value)
                    ? "border-emerald-500 bg-emerald-50 text-[#0A2342]"
                    : "border-gray-200 bg-white text-gray-400 hover:border-gray-300"
                }`}
              >
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className={`${tp.icon} text-base ${prefs.types.includes(tp.value) ? "text-emerald-500" : "text-gray-400"}`} />
                </div>
                {tp.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">{t("onb.prefs.budget")}</label>
          <div className="grid grid-cols-2 gap-2">
            {budgets.map((b) => (
              <button
                key={b} type="button" onClick={() => setPrefs({ ...prefs, budget: b })}
                className={`py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer text-left ${
                  prefs.budget === b
                    ? "border-emerald-500 bg-emerald-50 text-[#0A2342]"
                    : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stepId === "alertes") {
    const alertItems = [
      {
        key: "nouvelles" as const,
        icon: "ri-home-2-line",
        color: "text-emerald-500",
        bg: "bg-emerald-50",
        titleKey: "onb.alerte.nouvelles.title",
        descKey: "onb.alerte.nouvelles.desc",
      },
      {
        key: "baisses" as const,
        icon: "ri-price-tag-3-line",
        color: "text-amber-500",
        bg: "bg-amber-50",
        titleKey: "onb.alerte.baisses.title",
        descKey: "onb.alerte.baisses.desc",
      },
      {
        key: "newsletter" as const,
        icon: "ri-newspaper-line",
        color: "text-[#0A2342]",
        bg: "bg-[#0A2342]/8",
        titleKey: "onb.alerte.newsletter.title",
        descKey: "onb.alerte.newsletter.desc",
      },
    ];

    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-500 mb-4">{t("onb.alertes.choose")}</p>
        {alertItems.map((item) => (
          <div
            key={item.key}
            className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
              alertes[item.key] ? "border-emerald-400 bg-emerald-50/50" : "border-gray-200 bg-white hover:border-gray-300"
            }`}
            onClick={() => setAlertes({ ...alertes, [item.key]: !alertes[item.key] })}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.bg}`}>
              <i className={`${item.icon} text-lg ${item.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0A2342]">{t(item.titleKey)}</p>
              <p className="text-xs text-gray-400 leading-relaxed">{t(item.descKey)}</p>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
              alertes[item.key] ? "bg-emerald-500 border-emerald-500" : "border-gray-300"
            }`}>
              {alertes[item.key] && <i className="ri-check-line text-white text-xs" />}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (stepId === "decouverte") {
    const features = [
      { icon: "ri-search-2-line", titleKey: "onb.discover.search.title", descKey: "onb.discover.search.desc", href: "/recherche", color: "text-[#0A2342]", bg: "bg-[#0A2342]/8" },
      { icon: "ri-map-2-line", titleKey: "onb.discover.carte.title", descKey: "onb.discover.carte.desc", href: "/carte", color: "text-emerald-500", bg: "bg-emerald-50" },
      { icon: "ri-layout-column-line", titleKey: "onb.discover.comparateur.title", descKey: "onb.discover.comparateur.desc", href: "/comparer-biens", color: "text-amber-500", bg: "bg-amber-50" },
      { icon: "ri-calculator-line", titleKey: "onb.discover.simulateur.title", descKey: "onb.discover.simulateur.desc", href: "/financement", color: "text-rose-500", bg: "bg-rose-50" },
    ];

    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-500 mb-2">{t("onb.discover.intro")}</p>
        {features.map((f) => (
          <Link
            key={f.href} to={f.href}
            className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30 transition-all group cursor-pointer"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${f.bg}`}>
              <i className={`${f.icon} text-lg ${f.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0A2342]">{t(f.titleKey)}</p>
              <p className="text-xs text-gray-400">{t(f.descKey)}</p>
            </div>
            <div className="w-6 h-6 flex items-center justify-center text-gray-300 group-hover:text-emerald-500 transition-colors">
              <i className="ri-arrow-right-line text-sm" />
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return null;
}

// ─── Promoteur step content ───────────────────────────────────────────────────
function PromoteurStepContent({
  stepId,
  profilData,
  setProfilData,
}: {
  stepId: string;
  profilData: { logo: string; description: string; specialites: string[] };
  setProfilData: (p: typeof profilData) => void;
}) {
  const { t } = useTranslation();
  const specialites = [
    t("onb.spec.1"), t("onb.spec.2"), t("onb.spec.3"),
    t("onb.spec.4"), t("onb.spec.5"), t("onb.spec.6"),
    t("onb.spec.7"), t("onb.spec.8"),
  ];

  const toggleSpec = (s: string) => {
    const next = profilData.specialites.includes(s)
      ? profilData.specialites.filter((x) => x !== s)
      : [...profilData.specialites, s];
    setProfilData({ ...profilData, specialites: next });
  };

  if (stepId === "bienvenue") {
    return (
      <div className="text-center py-4">
        <div className="w-24 h-24 rounded-3xl bg-[#C9A227]/12 flex items-center justify-center mx-auto mb-6">
          <i className="ri-building-2-line text-5xl text-[#C9A227]" />
        </div>
        <h2 className="text-2xl font-bold text-[#0A2342] mb-3">{t("onb.pro.welcome.title")}</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
          {t("onb.pro.welcome.desc")}
        </p>
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          {[
            { icon: "ri-bar-chart-2-line", labelKey: "onb.pro.feature.analytics", color: "text-[#C9A227]", bg: "bg-[#C9A227]/12" },
            { icon: "ri-calendar-check-line", labelKey: "onb.pro.feature.reservations", color: "text-emerald-500", bg: "bg-emerald-50" },
            { icon: "ri-megaphone-line", labelKey: "onb.pro.feature.visibilite", color: "text-[#0A2342]", bg: "bg-[#0A2342]/8" },
            { icon: "ri-shield-check-line", labelKey: "onb.pro.feature.badge", color: "text-amber-500", bg: "bg-amber-50" },
          ].map((f) => (
            <div key={f.labelKey} className={`flex items-center gap-2.5 p-3 rounded-xl ${f.bg}`}>
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <i className={`${f.icon} text-lg ${f.color}`} />
              </div>
              <span className="text-xs font-semibold text-[#0A2342]">{t(f.labelKey)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepId === "profil") {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">
            {t("onb.pro.profil.desc")}
          </label>
          <textarea
            value={profilData.description}
            onChange={(e) => setProfilData({ ...profilData, description: e.target.value })}
            placeholder={t("onb.pro.profil.placeholder")}
            rows={4}
            maxLength={500}
            className="w-full px-3.5 py-3 bg-white border border-gray-200 rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/15 transition-all resize-none"
          />
          <p className="text-right text-xs text-gray-400 mt-1">{profilData.description.length}/500</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0A2342] mb-2 uppercase tracking-wider">
            {t("onb.pro.profil.specialites")}
          </label>
          <div className="flex flex-wrap gap-2">
            {specialites.map((s) => (
              <button
                key={s} type="button" onClick={() => toggleSpec(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                  profilData.specialites.includes(s)
                    ? "bg-[#C9A227] border-[#C9A227] text-[#0A2342]"
                    : "bg-white border-gray-200 text-gray-500 hover:border-[#C9A227]/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#C9A227]/6 border border-[#C9A227]/20 rounded-xl p-4">
          <div className="flex items-start gap-2.5">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              <i className="ri-lightbulb-line text-[#C9A227] text-sm" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0A2342] mb-1">{t("onb.pro.profil.tip")}</p>
              <p className="text-xs text-gray-500 leading-relaxed" dangerouslySetInnerHTML={{ __html: t("onb.pro.profil.tipDesc") }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stepId === "premier-projet") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-500">{t("onb.pro.projet.intro")}</p>

        <div className="space-y-3">
          {[
            { step: "1", titleKey: "onb.pro.projet.step1.title", descKey: "onb.pro.projet.step1.desc", icon: "ri-file-text-line" },
            { step: "2", titleKey: "onb.pro.projet.step2.title", descKey: "onb.pro.projet.step2.desc", icon: "ri-image-2-line" },
            { step: "3", titleKey: "onb.pro.projet.step3.title", descKey: "onb.pro.projet.step3.desc", icon: "ri-table-line" },
            { step: "4", titleKey: "onb.pro.projet.step4.title", descKey: "onb.pro.projet.step4.desc", icon: "ri-send-plane-line" },
          ].map((item) => (
            <div key={item.step} className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-[#C9A227] flex items-center justify-center text-[#0A2342] text-xs font-bold shrink-0">
                {item.step}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#0A2342]">{t(item.titleKey)}</p>
                <p className="text-xs text-gray-400">{t(item.descKey)}</p>
              </div>
              <div className="w-8 h-8 flex items-center justify-center shrink-0">
                <i className={`${item.icon} text-[#C9A227] text-lg`} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
          <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
            <i className="ri-checkbox-circle-line text-emerald-500 text-sm" />
          </div>
          <p className="text-xs text-emerald-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: t("onb.pro.projet.note") }} />
        </div>
      </div>
    );
  }

  if (stepId === "outils") {
    const outils = [
      { icon: "ri-bar-chart-2-line", titleKey: "onb.pro.outils.analytics.title", descKey: "onb.pro.outils.analytics.desc", href: "/espace-promoteur", color: "text-[#C9A227]", bg: "bg-[#C9A227]/12" },
      { icon: "ri-calendar-check-line", titleKey: "onb.pro.outils.reservations.title", descKey: "onb.pro.outils.reservations.desc", href: "/espace-promoteur", color: "text-emerald-500", bg: "bg-emerald-50" },
      { icon: "ri-message-3-line", titleKey: "onb.pro.outils.messagerie.title", descKey: "onb.pro.outils.messagerie.desc", href: "/messagerie", color: "text-[#0A2342]", bg: "bg-[#0A2342]/8" },
      { icon: "ri-file-chart-line", titleKey: "onb.pro.outils.rapports.title", descKey: "onb.pro.outils.rapports.desc", href: "/espace-promoteur", color: "text-amber-500", bg: "bg-amber-50" },
    ];

    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-500 mb-2">{t("onb.pro.outils.intro")}</p>
        {outils.map((o) => (
          <Link
            key={o.titleKey} to={o.href}
            className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white hover:border-[#C9A227]/40 hover:bg-[#C9A227]/4 transition-all group cursor-pointer"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${o.bg}`}>
              <i className={`${o.icon} text-lg ${o.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0A2342]">{t(o.titleKey)}</p>
              <p className="text-xs text-gray-400">{t(o.descKey)}</p>
            </div>
            <div className="w-6 h-6 flex items-center justify-center text-gray-300 group-hover:text-[#C9A227] transition-colors">
              <i className="ri-arrow-right-line text-sm" />
            </div>
          </Link>
        ))}
      </div>
    );
  }

  return null;
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { t } = useTranslation();

  const isPromoteur = role === "promoteur";
  const steps = isPromoteur ? PROMOTEUR_STEPS : ACQUEREUR_STEPS;
  const accentColor = isPromoteur ? "bg-[#C9A227]" : "bg-emerald-500";

  const prenom = user?.prenom ?? "";

  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Acquéreur state
  const [prefs, setPrefs] = useState({ wilayas: [] as string[], types: [] as string[], budget: "" });
  const [alertes, setAlertes] = useState({ nouvelles: true, baisses: true, newsletter: false });

  // Promoteur state
  const [profilData, setProfilData] = useState({ logo: "", description: "", specialites: [] as string[] });

  const isLastStep = currentStep === steps.length - 1;

  const handleNext = async () => {
    if (isLastStep) {
      setSaving(true);
      const updateData: Record<string, unknown> = {};
      if (!isPromoteur) {
        updateData.preferences = prefs;
        updateData.alertes = alertes;
        updateData.onboarding_done = true;
      } else {
        updateData.profil_description = profilData.description;
        updateData.specialites = profilData.specialites;
        updateData.onboarding_done = true;
      }
      await authApi.updateMe({ ...updateData, onboardingDone: true });
      setSaving(false);
      navigate(isPromoteur ? "/espace-promoteur" : "/espace-acquereur", { replace: true });
    } else {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleSkip = () => {
    navigate(isPromoteur ? "/espace-promoteur" : "/espace-acquereur", { replace: true });
  };

  const step = steps[currentStep];

  return (
    <div
      className="min-h-screen flex"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* ── Left sidebar ── */}
      <div className="hidden lg:flex lg:w-72 flex-col bg-[#0A2342] p-8">
        <Link to="/" className="mb-10">
          <img
            src="https://public.readdy.ai/ai/img_res/cb60de07-138c-46d7-9929-89c280ab864f.png"
            alt="ImmoPromDZ"
            className="h-10 w-auto object-contain"
          />
        </Link>

        {/* Steps list */}
        <div className="flex-1 space-y-2">
          {steps.map((s, i) => (
            <button
              key={s.id}
              onClick={() => i < currentStep && setCurrentStep(i)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                i === currentStep
                  ? "bg-white/10 border border-white/20"
                  : i < currentStep
                  ? "opacity-70 cursor-pointer hover:bg-white/5"
                  : "opacity-30 cursor-default"
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all ${
                i < currentStep
                  ? isPromoteur ? "bg-[#C9A227] text-[#0A2342]" : "bg-emerald-500 text-white"
                  : i === currentStep
                  ? "bg-white text-[#0A2342]"
                  : "bg-white/10 text-white/40"
              }`}>
                {i < currentStep ? <i className="ri-check-line text-xs" /> : i + 1}
              </div>
              <div className="min-w-0">
                <p className={`text-xs font-semibold truncate ${i === currentStep ? "text-white" : "text-white/60"}`}>
                  {t(s.titleKey)}
                </p>
                <p className="text-[10px] text-white/30 truncate">{t(s.subtitleKey)}</p>
              </div>
            </button>
          ))}
        </div>

        {/* User info */}
        {user && (
          <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
              isPromoteur ? "bg-[#C9A227] text-[#0A2342]" : "bg-emerald-500 text-white"
            }`}>
              {prenom[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{prenom}</p>
              <p className="text-[10px] text-white/40 truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col bg-[#FAFAFA] overflow-y-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              isPromoteur ? "bg-[#C9A227]/15 text-[#C9A227]" : "bg-emerald-100 text-emerald-600"
            }`}>
              {isPromoteur ? t("onb.role.promoteur") : t("onb.role.acquereur")}
            </span>
            <span className="text-xs text-gray-400">
              {t("onb.step")} {currentStep + 1} {t("onb.of")} {steps.length}
            </span>
          </div>
          <button
            onClick={handleSkip}
            className="text-xs text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer flex items-center gap-1"
          >
            {t("onb.skip")} <i className="ri-skip-right-line" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 md:px-10 pt-4">
          <ProgressBar current={currentStep} total={steps.length} color={accentColor} />
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 md:px-10 py-8">
          <div className="w-full max-w-lg">
            {/* Step header */}
            <div className="mb-6">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 ${
                isPromoteur ? "bg-[#C9A227]/12 text-[#C9A227]" : "bg-emerald-100 text-emerald-600"
              }`}>
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={`${step.icon} text-xs`} />
                </div>
                {t(step.subtitleKey)}
              </div>
              {step.id !== "bienvenue" && (
                <h2 className="text-xl font-bold text-[#0A2342]">{t(step.titleKey)}</h2>
              )}
            </div>

            {/* Step content */}
            <div
              key={step.id}
              className="transition-all duration-300"
              style={{ animation: "fadeSlideIn 0.3s ease-out" }}
            >
              {!isPromoteur ? (
                <AcquereurStepContent
                  stepId={step.id}
                  prefs={prefs}
                  setPrefs={setPrefs}
                  alertes={alertes}
                  setAlertes={setAlertes}
                />
              ) : (
                <PromoteurStepContent
                  stepId={step.id}
                  profilData={profilData}
                  setProfilData={setProfilData}
                />
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-3 mt-8">
              {currentStep > 0 && (
                <button
                  onClick={() => setCurrentStep((s) => s - 1)}
                  className="px-5 py-3 border border-gray-200 bg-white hover:bg-gray-50 text-[#0A2342] text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2"
                >
                  <i className="ri-arrow-left-line" /> {t("onb.back")}
                </button>
              )}
              <button
                onClick={handleNext}
                disabled={saving}
                className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${
                  isPromoteur
                    ? "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
                    : "bg-emerald-500 hover:bg-emerald-600 text-white"
                } disabled:opacity-60`}
              >
                {saving ? (
                  <><i className="ri-loader-4-line animate-spin" /> {t("onb.saving")}</>
                ) : isLastStep ? (
                  <><i className="ri-rocket-line" /> {t("onb.finish.cta")}</>
                ) : (
                  <>{t("onb.next")} <i className="ri-arrow-right-line" /></>
                )}
              </button>
            </div>

            {/* Mobile step dots */}
            <div className="flex justify-center gap-2 mt-6 lg:hidden">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? `w-6 ${accentColor}`
                      : i < currentStep
                      ? `w-3 ${accentColor} opacity-50`
                      : "w-3 bg-gray-200"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
