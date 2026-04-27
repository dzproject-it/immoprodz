import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import WizardStepper from "./components/WizardStepper";
import ChecklistPanel from "./components/ChecklistPanel";

// ─── Data ─────────────────────────────────────────────────────────────────────
const ETAPES = [
  {
    id: 1,
    icon: "ri-search-eye-line",
    titre: "Recherche",
    couleur: "bg-[#0A2342]",
    couleurLight: "bg-[#0A2342]/10",
    couleurText: "text-[#0A2342]",
    duree: "1–3 mois",
    tagline: "Définissez vos critères et explorez le marché",
    description: "La première étape est de définir précisément vos besoins et votre capacité financière. Prenez le temps d'explorer plusieurs projets, de comparer les wilayas et de vous familiariser avec les prix du marché avant de vous engager.",
    actions: [
      { icon: "ri-wallet-3-line", text: "Définir votre budget global (apport + mensualités mensuelles)" },
      { icon: "ri-map-pin-line", text: "Cibler les wilayas et communes qui correspondent à votre mode de vie" },
      { icon: "ri-building-2-line", text: "Comparer les promoteurs et leurs projets déjà livrés" },
      { icon: "ri-eye-line", text: "Effectuer des visites physiques et virtuelles (minimum 3 projets)" },
      { icon: "ri-heart-line", text: "Sauvegarder vos favoris sur la plateforme ImmoPromDZ" },
    ],
    conseil: "L'emplacement est souvent plus important que la finition. Un bien bien situé prendra plus de valeur dans le temps.",
    docs: [],
    links: [
      { label: "Explorer les projets", to: "/promotions", icon: "ri-building-2-line" },
      { label: "Carte des prix", to: "/carte-des-prix", icon: "ri-map-2-line" },
      { label: "Comparateur", to: "/comparer-biens", icon: "ri-layout-column-line" },
    ],
    kpis: [
      { label: "Wilayas couvertes", value: "38", icon: "ri-map-pin-line" },
      { label: "Projets actifs", value: "240+", icon: "ri-building-2-line" },
      { label: "Promoteurs vérifiés", value: "180+", icon: "ri-shield-check-line" },
    ],
  },
  {
    id: 2,
    icon: "ri-shield-check-line",
    titre: "Vérification",
    couleur: "bg-emerald-600",
    couleurLight: "bg-emerald-50",
    couleurText: "text-emerald-700",
    duree: "2–4 semaines",
    tagline: "Due diligence avant tout engagement",
    description: "Avant toute réservation, vérifiez scrupuleusement la légalité du projet, les autorisations administratives et la réputation du promoteur. Cette étape est cruciale pour éviter les arnaques et les mauvaises surprises.",
    actions: [
      { icon: "ri-file-shield-2-line", text: "Vérifier le permis de construire (PC) auprès de l'APC de la commune" },
      { icon: "ri-map-2-line", text: "Contrôler l'état du foncier via un extrait de cadastre officiel" },
      { icon: "ri-star-line", text: "Consulter les avis clients et visiter des projets déjà livrés par le promoteur" },
      { icon: "ri-award-line", text: "Vérifier l'affiliation à une association professionnelle agréée" },
      { icon: "ri-file-list-3-line", text: "Demander et lire attentivement le cahier des charges complet" },
    ],
    conseil: "Contactez la DLEP (Direction du Logement) de la wilaya pour confirmer la conformité administrative du projet. C'est gratuit et très utile.",
    docs: ["Permis de construire (PC)", "Extrait cadastral", "Statuts de la société promotrice", "Cahier des charges détaillé"],
    links: [
      { label: "Profils promoteurs", to: "/promoteurs", icon: "ri-user-star-line" },
      { label: "Guide vérification", to: "/blog/verifier-fiabilite-promoteur-algerie", icon: "ri-article-line" },
    ],
    kpis: [
      { label: "Documents à vérifier", value: "4+", icon: "ri-file-list-3-line" },
      { label: "Délai moyen", value: "2–4 sem.", icon: "ri-timer-line" },
      { label: "Risque évité", value: "Élevé", icon: "ri-shield-check-line" },
    ],
  },
  {
    id: 3,
    icon: "ri-bank-card-line",
    titre: "Financement",
    couleur: "bg-[#C9A227]",
    couleurLight: "bg-[#C9A227]/10",
    couleurText: "text-[#C9A227]",
    duree: "1–2 mois",
    tagline: "Choisissez le meilleur dispositif pour votre profil",
    description: "Le financement est souvent l'étape la plus complexe. Comparez les dispositifs CNL, LPA et les crédits bancaires classiques. Préparez votre dossier en amont pour accélérer le processus et obtenir les meilleures conditions.",
    actions: [
      { icon: "ri-calculator-line", text: "Simuler votre capacité de remboursement mensuelle" },
      { icon: "ri-shield-star-line", text: "Vérifier votre éligibilité CNL / LPA / AADL selon vos revenus" },
      { icon: "ri-bank-line", text: "Comparer les offres de crédit immobilier (CNEP, BNA, CPA, BDL)" },
      { icon: "ri-folder-open-line", text: "Constituer votre dossier bancaire complet (fiches de paie, relevés)" },
      { icon: "ri-file-check-line", text: "Obtenir une attestation de financement avant la réservation" },
    ],
    conseil: "Le crédit CNEP est souvent le plus avantageux. Le taux peut descendre à 1% pour les ménages éligibles CNL. Comparez toujours au moins 2 banques.",
    docs: ["3 dernières fiches de paie", "Extrait de rôle fiscal", "Attestation de travail", "Relevés bancaires 6 mois", "Justificatif de domicile"],
    links: [
      { label: "Simulateur CNL/LPA", to: "/financement", icon: "ri-calculator-line" },
      { label: "Simulateur plus-value", to: "/simulateur-plus-value", icon: "ri-line-chart-line" },
    ],
    kpis: [
      { label: "Taux CNL min.", value: "1%", icon: "ri-percent-line" },
      { label: "Durée max.", value: "40 ans", icon: "ri-timer-line" },
      { label: "Aide max. CNL", value: "1.4M DA", icon: "ri-money-dollar-circle-line" },
    ],
  },
  {
    id: 4,
    icon: "ri-file-text-line",
    titre: "Réservation",
    couleur: "bg-rose-500",
    couleurLight: "bg-rose-50",
    couleurText: "text-rose-600",
    duree: "1–2 semaines",
    tagline: "Signez en toute sécurité avec les bonnes clauses",
    description: "Le contrat de réservation est un engagement bilatéral. Il doit être rédigé avec soin et contenir toutes les garanties nécessaires. Ne signez jamais sans l'avoir fait relire par un professionnel du droit.",
    actions: [
      { icon: "ri-scales-3-line", text: "Faire relire le contrat par un avocat ou notaire avant signature" },
      { icon: "ri-time-line", text: "Vérifier les clauses de livraison et les pénalités de retard" },
      { icon: "ri-money-dollar-circle-line", text: "Négocier les conditions de paiement et l'échéancier des versements" },
      { icon: "ri-bank-card-line", text: "Verser l'apport initial (généralement 10%) par virement traçable" },
      { icon: "ri-receipt-line", text: "Obtenir un reçu officiel et une copie signée du contrat" },
    ],
    conseil: "Le contrat doit obligatoirement mentionner : la description exacte du bien, le prix définitif TTC, les délais de livraison et les pénalités en cas de retard.",
    docs: ["Contrat de réservation signé (2 exemplaires)", "Reçu de versement de l'acompte", "Copie du virement bancaire", "Cahier des charges annexé"],
    links: [
      { label: "Réserver un bien", to: "/promotions", icon: "ri-calendar-check-line" },
      { label: "Mon espace acquéreur", to: "/espace-acquereur", icon: "ri-user-heart-line" },
    ],
    kpis: [
      { label: "Acompte typique", value: "10%", icon: "ri-percent-line" },
      { label: "Délai signature", value: "1–2 sem.", icon: "ri-timer-line" },
      { label: "Documents requis", value: "4", icon: "ri-file-list-3-line" },
    ],
  },
  {
    id: 5,
    icon: "ri-government-line",
    titre: "Acte notarié",
    couleur: "bg-violet-600",
    couleurLight: "bg-violet-50",
    couleurText: "text-violet-700",
    duree: "2–6 mois",
    tagline: "L'acte qui vous confère la propriété légale",
    description: "L'acte authentique est signé chez un notaire une fois le bien achevé ou proche de l'achèvement. C'est l'étape finale qui vous confère la propriété légale et définitive du bien immobilier.",
    actions: [
      { icon: "ri-user-star-line", text: "Choisir un notaire agréé (ou accepter celui proposé par le promoteur)" },
      { icon: "ri-file-user-line", text: "Préparer les documents d'état civil (acte de naissance, mariage)" },
      { icon: "ri-money-dollar-circle-line", text: "Régler les frais notariaux (environ 5–7% du prix de vente)" },
      { icon: "ri-pen-nib-line", text: "Signer l'acte de vente définitif en présence du notaire" },
      { icon: "ri-map-pin-2-line", text: "Inscrire le bien au registre foncier (conservation foncière)" },
    ],
    conseil: "Les frais notariaux incluent la taxe de publicité foncière, les honoraires et les droits d'enregistrement. Prévoyez 7% pour être tranquille.",
    docs: ["Acte de naissance (moins de 3 mois)", "Extrait de mariage si applicable", "Justificatif de domicile récent", "Attestation de financement bancaire"],
    links: [
      { label: "Guide juridique", to: "/blog/acte-vente-immobilier-algerie-guide", icon: "ri-article-line" },
    ],
    kpis: [
      { label: "Frais notariaux", value: "5–7%", icon: "ri-percent-line" },
      { label: "Délai moyen", value: "2–6 mois", icon: "ri-timer-line" },
      { label: "Validité légale", value: "Définitive", icon: "ri-shield-check-line" },
    ],
  },
  {
    id: 6,
    icon: "ri-key-2-line",
    titre: "Remise des clés",
    couleur: "bg-teal-600",
    couleurLight: "bg-teal-50",
    couleurText: "text-teal-700",
    duree: "À la livraison",
    tagline: "Vérifiez tout avant de signer le PV de réception",
    description: "La remise des clés est l'aboutissement de votre parcours d'achat. Vérifiez soigneusement l'état du bien avant de signer le procès-verbal de réception. Toutes les réserves doivent être consignées par écrit.",
    actions: [
      { icon: "ri-home-gear-line", text: "Réaliser un état des lieux complet pièce par pièce (PV de réception)" },
      { icon: "ri-file-warning-line", text: "Consigner toutes les réserves et malfaçons par écrit avant signature" },
      { icon: "ri-tools-line", text: "Vérifier la conformité avec les plans et le cahier des charges" },
      { icon: "ri-shield-star-line", text: "Accepter et archiver les garanties (décennale, biennale)" },
      { icon: "ri-home-heart-line", text: "Souscrire l'assurance habitation avant d'emménager" },
    ],
    conseil: "Ne signez jamais un PV de réception sans réserve si vous constatez des défauts. Le promoteur a 3 mois pour corriger les malfaçons signalées.",
    docs: ["PV de réception signé avec réserves", "Garantie décennale (10 ans)", "Attestation d'assurance habitation", "Plan de conformité final"],
    links: [
      { label: "Mon espace acquéreur", to: "/espace-acquereur", icon: "ri-user-heart-line" },
    ],
    kpis: [
      { label: "Délai correction", value: "3 mois", icon: "ri-timer-line" },
      { label: "Garantie décennale", value: "10 ans", icon: "ri-shield-check-line" },
      { label: "Garantie biennale", value: "2 ans", icon: "ri-shield-star-line" },
    ],
  },
];

const FAQ = [
  { q: "Quelle est la différence entre CNL et LPA ?", a: "Le CNL cible les ménages à faibles revenus (≤ 48 000 DA/mois) avec une aide plus importante, tandis que le LPA s'adresse aux revenus intermédiaires (24 000 à 108 000 DA/mois). Les deux offrent des taux préférentiels, mais les montants d'aide et conditions diffèrent." },
  { q: "Combien coûtent les frais de notaire en Algérie ?", a: "Les frais notariaux représentent généralement 5 à 7% du prix de vente. Ils incluent les honoraires du notaire, la taxe de publicité foncière (TPF), les droits d'enregistrement et les frais cadastraux. Prévoyez au minimum 7% pour couvrir tous les frais." },
  { q: "Puis-je réserver un bien sans être encore financé ?", a: "Oui, vous pouvez signer un contrat de réservation avant d'obtenir votre financement. Cependant, le promoteur peut demander un apport initial (10%). Si votre demande de crédit est refusée, les conditions de remboursement doivent être clairement stipulées dans le contrat." },
  { q: "Que faire si le promoteur dépasse le délai de livraison ?", a: "Si le contrat prévoit des pénalités de retard, vous pouvez les réclamer. Sinon, notifiez le promoteur par lettre recommandée. En cas de retard excessif (+12 mois), vous pouvez demander la résiliation avec remboursement intégral et dommages et intérêts." },
  { q: "Comment vérifier la légalité d'un projet immobilier ?", a: "Demandez le numéro du permis de construire et vérifiez-le auprès de l'APC de la commune. Consultez aussi la DLEP (Direction du Logement) de la wilaya pour confirmer la conformité du projet. Ces démarches sont gratuites." },
  { q: "Est-il possible d'acheter en VEFA (Vente en l'État Futur d'Achèvement) ?", a: "Oui, c'est le mode d'acquisition le plus courant en Algérie. Vous achetez sur plan avant la fin de la construction. Le paiement se fait par tranches liées à l'avancement des travaux. Le promoteur est légalement tenu de livrer le bien tel que décrit." },
  { q: "Quels documents demander au promoteur avant de signer ?", a: "Demandez obligatoirement : le permis de construire, l'extrait cadastral, le cahier des charges, les statuts de la société, les plans d'architecture approuvés, et si possible une attestation de garantie financière d'achèvement (GFA)." },
];

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function GuideAcheteurPage() {
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [animating, setAnimating] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const etape = ETAPES.find((e) => e.id === activeStep)!;

  const goToStep = (id: number) => {
    if (id === activeStep) return;
    setAnimating(true);
    setTimeout(() => {
      setActiveStep(id);
      setAnimating(false);
      contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 180);
  };

  const markDone = () => {
    setCompletedSteps((prev) => new Set([...prev, activeStep]));
    if (activeStep < 6) goToStep(activeStep + 1);
  };

  const totalChecked = (() => {
    try {
      const raw = localStorage.getItem("guide_acheteur_checklist");
      if (!raw) return 0;
      return Object.values(JSON.parse(raw) as Record<string, boolean>).filter(Boolean).length;
    } catch {
      return 0;
    }
  })();

  // Sync completed steps from checklist
  useEffect(() => {
    const STEP_ITEMS: Record<number, string[]> = {
      1: ["c1","c2","c3","c4","c5","c6"],
      2: ["c7","c8","c9","c10","c11","c12"],
      3: ["c13","c14","c15","c16","c17"],
      4: ["c18","c19","c20","c21"],
      5: ["c22","c23","c24","c25"],
      6: ["c26","c27","c28","c29","c30"],
    };
    try {
      const raw = localStorage.getItem("guide_acheteur_checklist");
      if (!raw) return;
      const checked = JSON.parse(raw) as Record<string, boolean>;
      const done = new Set<number>();
      Object.entries(STEP_ITEMS).forEach(([stepId, ids]) => {
        if (ids.every((id) => checked[id])) done.add(Number(stepId));
      });
      setCompletedSteps(done);
    } catch {
      // localStorage unavailable
    }
  }, [showChecklist]);

  // Scroll reveal
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [showChecklist, activeStep]);

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* ── Hero ── */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0A2342 0%, #0d2d54 55%, #1a3f6b 100%)" }}>
        {/* Decorative circles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full border border-white/10" />
          <div className="absolute top-1/2 -left-10 w-48 h-48 rounded-full border border-white/5" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 rounded-full border border-white/5" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 pt-28 pb-16">
          <nav className="flex items-center gap-2 text-white/40 text-xs mb-6 flex-wrap">
            <Link to="/" className="hover:text-white transition-colors">{t("guide.breadcrumb.home")}</Link>
            <i className="ri-arrow-right-s-line" />
            <span className="text-white/70">{t("guide.breadcrumb.guide")}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="animate-[fadeInUp_0.6s_ease]">
              <div className="inline-flex items-center gap-2 bg-[#C9A227]/20 text-[#C9A227] text-xs font-bold px-3 py-1.5 rounded-full mb-5 border border-[#C9A227]/30">
                <i className="ri-book-open-line" />
                {t("guide.hero.badge")}
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white mb-4 leading-tight">
                {t("guide.hero.title1")}<br />
                <span className="text-[#C9A227]">{t("guide.hero.title2")}</span>
              </h1>
              <p className="text-white/65 text-base leading-relaxed mb-8 max-w-lg">
                {t("guide.hero.subtitle")}
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <button onClick={() => { setShowChecklist(false); contentRef.current?.scrollIntoView({ behavior: "smooth" }); }}
                  className="flex items-center gap-2 px-5 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-play-circle-line" /> {t("guide.hero.start")}
                </button>
                <button onClick={() => setShowChecklist(true)}
                  className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-checkbox-multiple-line" /> {t("guide.hero.checklist")}
                  {totalChecked > 0 && <span className="bg-[#C9A227] text-[#0A2342] text-[10px] font-black px-1.5 py-0.5 rounded-full">{totalChecked}</span>}
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 animate-[fadeInUp_0.7s_ease]">
              {[
                { icon: "ri-timer-line", val: t("guide.hero.stat.steps"), label: t("guide.hero.stat.stepsLabel"), color: "text-[#C9A227]" },
                { icon: "ri-checkbox-multiple-line", val: t("guide.hero.stat.tasks"), label: t("guide.hero.stat.tasksLabel"), color: "text-emerald-400" },
                { icon: "ri-question-answer-line", val: t("guide.hero.stat.faq"), label: t("guide.hero.stat.faqLabel"), color: "text-white/80" },
                { icon: "ri-file-list-3-line", val: t("guide.hero.stat.docs"), label: t("guide.hero.stat.docsLabel"), color: "text-amber-300" },
              ].map((s) => (
                <div key={s.label} className="bg-white/8 rounded-2xl p-4 border border-white/10">
                  <i className={`${s.icon} ${s.color} text-xl`} />
                  <p className="text-white font-bold text-lg mt-2">{s.val}</p>
                  <p className="text-white/50 text-xs">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab switcher ── */}
      <div className="sticky top-20 z-30 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex items-center gap-1 py-2">
          <button onClick={() => setShowChecklist(false)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${!showChecklist ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"}`}>
            <i className="ri-book-open-line" /> {t("guide.tab.guide")}
          </button>
          <button onClick={() => setShowChecklist(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${showChecklist ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"}`}>
            <i className="ri-checkbox-multiple-line" /> {t("guide.tab.checklist")}
            {totalChecked > 0 && <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${showChecklist ? "bg-[#C9A227] text-[#0A2342]" : "bg-gray-200 text-gray-600"}`}>{totalChecked}/30</span>}
          </button>
          <div className="flex-1" />
          <Link to="/financement" className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#C9A227] hover:bg-[#C9A227]/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap">
            <i className="ri-calculator-line" /> {t("guide.tab.simulator")}
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10" ref={contentRef}>

        {/* ── CHECKLIST VIEW ── */}
        {showChecklist && (
          <div className="max-w-2xl mx-auto reveal visible">
            <ChecklistPanel activeStepId={activeStep} />
          </div>
        )}

        {/* ── WIZARD VIEW ── */}
        {!showChecklist && (
          <div className="space-y-8">
            {/* Stepper */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 reveal visible">
              <WizardStepper
                steps={ETAPES.map((e) => ({ id: e.id, titre: e.titre, duree: e.duree, icon: e.icon, couleur: e.couleur }))}
                activeStep={activeStep}
                completedSteps={completedSteps}
                onSelect={goToStep}
              />
            </div>

            {/* Step content */}
            <div
              className={`transition-all duration-200 ${animating ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"}`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ── Left: Main content ── */}
                <div className="lg:col-span-2 space-y-5">

                  {/* Step header card */}
                  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal visible">
                    {/* Colored top bar */}
                    <div className={`${etape.couleur} px-6 py-5`}>
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-white/20 shrink-0">
                          <i className={`${etape.icon} text-white text-2xl`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-white/60 text-xs font-medium">{t("guide.step.label")} {etape.id} {t("guide.step.of")} 6</span>
                            <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{etape.duree}</span>
                          </div>
                          <h2 className="text-xl font-black text-white">{etape.titre}</h2>
                          <p className="text-white/70 text-sm mt-0.5">{etape.tagline}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-sm text-gray-600 leading-relaxed mb-6">{etape.description}</p>

                      {/* KPIs */}
                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {etape.kpis.map((kpi) => (
                          <div key={kpi.label} className={`${etape.couleurLight} rounded-xl p-3 text-center`}>
                            <i className={`${kpi.icon} ${etape.couleurText} text-base`} />
                            <p className={`text-base font-black ${etape.couleurText} mt-1`}>{kpi.value}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5 leading-tight">{kpi.label}</p>
                          </div>
                        ))}
                      </div>

                      {/* Actions */}
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{t("guide.step.actions")}</p>
                        <div className="space-y-3">
                          {etape.actions.map((action, i) => (
                            <div key={i} className="flex items-start gap-3 group">
                              <div className={`w-8 h-8 flex items-center justify-center rounded-xl ${etape.couleurLight} shrink-0 mt-0.5`}>
                                <i className={`${action.icon} ${etape.couleurText} text-sm`} />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-start gap-2">
                                  <span className="text-[10px] font-black text-gray-300 mt-1 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                                  <p className="text-sm text-gray-700 leading-relaxed">{action.text}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Conseil */}
                  <div className={`flex items-start gap-4 ${etape.couleurLight} border border-[#C9A227]/20 rounded-2xl p-5 reveal visible`}>
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
                      <i className="ri-lightbulb-flash-line text-[#C9A227] text-lg" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#C9A227] uppercase tracking-wider mb-1.5">{t("guide.step.expert")}</p>
                      <p className="text-sm text-gray-700 leading-relaxed">{etape.conseil}</p>
                    </div>
                  </div>

                  {/* Navigation buttons */}
                  <div className="flex items-center gap-3">
                    {activeStep > 1 && (
                      <button onClick={() => goToStep(activeStep - 1)}
                        className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-gray-300 text-gray-600 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                        <i className="ri-arrow-left-line" /> {t("guide.step.prev")}
                      </button>
                    )}
                    <button onClick={markDone}
                      className={`flex items-center gap-2 px-5 py-2.5 ${etape.couleur} hover:opacity-90 text-white text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ml-auto`}>
                      {completedSteps.has(activeStep) ? (
                        <><i className="ri-check-double-line" /> {t("guide.step.done")}</>
                      ) : activeStep < 6 ? (
                        <><i className="ri-arrow-right-line" /> {t("guide.step.next")}</>
                      ) : (
                        <><i className="ri-flag-line" /> {t("guide.step.finish")}</>
                      )}
                    </button>
                  </div>
                </div>

                {/* ── Right: Sidebar ── */}
                <div className="space-y-4">
                  {/* Documents */}
                  {etape.docs.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal visible">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <i className="ri-folder-open-line text-[#0A2342]" /> {t("guide.step.docs")}
                      </p>
                      <div className="space-y-2">
                        {etape.docs.map((doc) => (
                          <div key={doc} className="flex items-center gap-2.5 py-1.5">
                            <div className="w-6 h-6 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                              <i className="ri-file-line text-[#C9A227] text-xs" />
                            </div>
                            <span className="text-xs text-gray-700 leading-snug">{doc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Links */}
                  {etape.links.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal visible">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <i className="ri-links-line text-[#0A2342]" /> {t("guide.step.links")}
                      </p>
                      <div className="space-y-2">
                        {etape.links.map((l) => (
                          <Link key={l.to} to={l.to}
                            className="flex items-center gap-2.5 py-2 px-3 rounded-xl hover:bg-[#0A2342]/5 transition-colors cursor-pointer group">
                            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 group-hover:bg-[#0A2342]/10 shrink-0">
                              <i className={`${l.icon} text-[#0A2342] text-xs`} />
                            </div>
                            <span className="text-xs font-semibold text-gray-700 group-hover:text-[#0A2342]">{l.label}</span>
                            <i className="ri-arrow-right-s-line text-gray-300 group-hover:text-[#C9A227] ml-auto text-sm" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* All steps nav */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5 reveal visible">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{t("guide.step.nav")}</p>
                    <div className="space-y-1">
                      {ETAPES.map((e) => {
                        const isDone = completedSteps.has(e.id);
                        const isAct = e.id === activeStep;
                        return (
                          <button key={e.id} onClick={() => goToStep(e.id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs transition-all cursor-pointer ${isAct ? `${e.couleur} text-white` : "hover:bg-gray-50 text-gray-600"}`}>
                            <div className={`w-6 h-6 flex items-center justify-center rounded-full shrink-0 text-[10px] font-bold ${isAct ? "bg-white/20 text-white" : isDone ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-400"}`}>
                              {isDone && !isAct ? <i className="ri-check-line text-[10px]" /> : e.id}
                            </div>
                            <span className="flex-1 font-semibold">{e.titre}</span>
                            <span className={`text-[9px] ${isAct ? "text-white/60" : "text-gray-300"}`}>{e.duree}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Checklist shortcut */}
                  <button onClick={() => setShowChecklist(true)}
                    className="w-full bg-[#0A2342] hover:bg-[#0d2d54] rounded-2xl p-5 text-left transition-colors cursor-pointer group reveal visible">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                        <i className="ri-checkbox-multiple-line text-[#C9A227] text-sm" />
                      </div>
                      <p className="text-white font-bold text-sm">{t("guide.step.checklistShortcut")}</p>
                    </div>
                    <p className="text-white/50 text-xs leading-relaxed">{t("guide.step.checklistDesc")}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-[#C9A227] text-xs font-semibold">{t("guide.step.openChecklist")}</span>
                      <i className="ri-arrow-right-line text-[#C9A227] text-xs group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* ── FAQ ── */}
            <div className="mt-12 reveal">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-[#0A2342] mb-2">{t("guide.faq.title")}</h2>
                <p className="text-gray-500 text-sm">{t("guide.faq.subtitle")}</p>
              </div>
              <div className="max-w-3xl mx-auto space-y-3">
                {FAQ.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className={`bg-white border rounded-2xl overflow-hidden transition-all ${isOpen ? "border-[#C9A227]/40" : "border-gray-100"}`}>
                      <button onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center gap-4 p-5 text-left cursor-pointer">
                        <div className={`w-8 h-8 flex items-center justify-center rounded-xl shrink-0 transition-all ${isOpen ? "bg-[#C9A227] text-[#0A2342]" : "bg-[#0A2342]/5 text-[#0A2342]"}`}>
                          <i className="ri-question-line text-sm" />
                        </div>
                        <p className="flex-1 text-sm font-semibold text-[#0A2342] leading-snug">{item.q}</p>
                        <i className={`text-gray-400 text-sm shrink-0 transition-transform duration-200 ${isOpen ? "ri-arrow-up-s-line rotate-0" : "ri-arrow-down-s-line"}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pl-[72px]">
                          <p className="text-sm text-gray-600 leading-relaxed">{item.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── CTA ── */}
            <div className="bg-[#0A2342] rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 mt-8 reveal">
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 shrink-0">
                <i className="ri-home-heart-line text-[#C9A227] text-3xl" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-xl font-bold text-white mb-1">{t("guide.cta.title")}</h3>
                <p className="text-white/55 text-sm">{t("guide.cta.subtitle")}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link to="/recherche"
                  className="flex items-center gap-2 px-5 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-search-line" /> {t("guide.cta.search")}
                </Link>
                <Link to="/espace-acquereur"
                  className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap">
                  <i className="ri-user-heart-line" /> {t("guide.cta.space")}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
