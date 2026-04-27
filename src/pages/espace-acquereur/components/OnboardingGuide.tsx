import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

const ONBOARDING_KEY = "immopromdz_onboarding_done";

interface Step {
  icon: string;
  title: string;
  description: string;
  tab: string;
  color: string;
  bg: string;
}

const STEPS: Step[] = [
  {
    icon: "ri-dashboard-line",
    title: "Tableau de bord",
    description: "Votre point de départ. Retrouvez en un coup d'œil vos favoris, alertes actives, brochures reçues et visites planifiées.",
    tab: "dashboard",
    color: "text-[#0A2342]",
    bg: "bg-[#0A2342]/5",
  },
  {
    icon: "ri-heart-line",
    title: "Mes Favoris",
    description: "Tous les projets que vous avez mis en favori en cliquant sur le cœur. Accédez directement aux fiches depuis ici.",
    tab: "favoris",
    color: "text-rose-500",
    bg: "bg-rose-50",
  },
  {
    icon: "ri-notification-3-line",
    title: "Alertes de disponibilité",
    description: "Soyez notifié en temps réel dès qu'un bien se libère dans un projet qui vous intéresse. Activez les alertes depuis les fiches projet.",
    tab: "alertes",
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    icon: "ri-file-download-line",
    title: "Brochures reçues",
    description: "Retrouvez toutes les brochures que vous avez demandées. Elles sont envoyées par email et archivées ici automatiquement.",
    tab: "brochures",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    icon: "ri-calendar-check-line",
    title: "Mes Visites",
    description: "Suivez l'état de vos demandes de visite (confirmée, en attente). Planifiez directement depuis les fiches projet.",
    tab: "visites",
    color: "text-[#C9A227]",
    bg: "bg-[#C9A227]/10",
  },
  {
    icon: "ri-home-heart-line",
    title: "Mon Contrat & Échéancier",
    description: "Accédez à votre contrat de réservation, suivez l'avancement de vos paiements et téléchargez vos documents officiels.",
    tab: "suivi",
    color: "text-[#0A2342]",
    bg: "bg-[#0A2342]/5",
  },
];

interface OnboardingGuideProps {
  onNavigate: (tab: string) => void;
}

export default function OnboardingGuide({ onNavigate }: OnboardingGuideProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY);
    if (!done) {
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setDismissed(true);
    setVisible(false);
  };

  const handleGoToTab = () => {
    onNavigate(STEPS[step].tab);
    handleDismiss();
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleDismiss();
    }
  };

  if (!visible || dismissed) return null;

  const current = STEPS[step];

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-[#0A2342]/40 z-40 backdrop-blur-sm"
        onClick={handleDismiss}
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md mx-4 animate-fadeInDown"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 32px 80px rgba(10,35,66,0.20)" }}>
          {/* Header progression */}
          <div className="bg-[#0A2342] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#C9A227] shrink-0">
                <i className="ri-map-pin-user-line text-[#0A2342] text-sm" />
              </div>
              <div>
                <p className="text-white text-xs font-bold">{t("acq.onboarding.title")}</p>
                <p className="text-white/40 text-[10px]">{t("acq.onboarding.step")} {step + 1} {t("acq.onboarding.of")} {STEPS.length}</p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/60 transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-sm" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-white/10 bg-gray-100">
            <div
              className="h-1 bg-[#C9A227] transition-all duration-500"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          {/* Content */}
          <div className="p-7">
            {/* Step icon */}
            <div className={`w-16 h-16 flex items-center justify-center rounded-2xl ${current.bg} mx-auto mb-5`}>
              <i className={`${current.icon} ${current.color} text-2xl`} />
            </div>

            <h3 className="text-center text-lg font-bold text-[#0A2342] mb-3">{current.title}</h3>
            <p className="text-center text-sm text-gray-500 leading-relaxed mb-6">{current.description}</p>

            {/* Step dots */}
            <div className="flex items-center justify-center gap-2 mb-6">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={`transition-all cursor-pointer rounded-full ${i === step ? "w-6 h-2 bg-[#0A2342]" : "w-2 h-2 bg-gray-200 hover:bg-gray-300"}`}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleGoToTab}
                className="flex-1 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                <i className={current.icon} />
                {t("acq.onboarding.explore")}
              </button>
              <button
                onClick={handleNext}
                className="flex-1 py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {step < STEPS.length - 1 ? t("acq.onboarding.next") : t("acq.onboarding.finish")}
              </button>
            </div>

            <button
              onClick={handleDismiss}
              className="w-full mt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer py-1"
            >
              {t("acq.onboarding.skip")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
