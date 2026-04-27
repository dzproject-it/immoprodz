import { useEffect } from "react";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import NotificationsWilaya from "./components/NotificationsWilaya";
import HeroSection from "./components/HeroSection";
import CarteInteractive from "./components/CarteInteractive";
import PromotionsVedette from "./components/PromotionsVedette";
import ProjetsRecommandes from "./components/ProjetsRecommandes";
import MarcheImmobilier from "./components/MarcheImmobilier";
import MarcheTempsReel from "./components/MarcheTempsReel";
import PromoteursVedette from "./components/PromoteursVedette";
import ActualitesBlog from "./components/ActualitesBlog";
import ActualitesMarche from "./components/ActualitesMarche";
import Temoignages from "./components/Temoignages";
import Partenaires from "./components/Partenaires";
import CTASection from "./components/CTASection";
import FAQSection from "./components/FAQSection";
import EstimationGratuite from "./components/EstimationGratuite";
import NouveauxProjets from "./components/NouveauxProjets";

export default function HomePage() {
  // Global scroll reveal for all .reveal elements
  useEffect(() => {
    const selectors = ".reveal, .reveal-left, .reveal-right";
    const elements = document.querySelectorAll(selectors);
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
  }, []);

  return (
    <div className="min-h-screen font-['Poppins',sans-serif]">
      <Navbar />
      <NotificationsWilaya />
      <main>
        {/* Hero — no reveal, it's the first thing visible */}
        <HeroSection />

        {/* Carte interactive */}
        <div className="reveal">
          <CarteInteractive />
        </div>

        {/* Promotions vedette */}
        <div className="reveal delay-100">
          <PromotionsVedette />
        </div>

        {/* Nouveaux projets */}
        <div className="reveal">
          <NouveauxProjets />
        </div>

        {/* Projets recommandés */}
        <div className="reveal delay-100">
          <ProjetsRecommandes />
        </div>

        {/* Marché immobilier */}
        <div className="reveal">
          <MarcheImmobilier />
        </div>

        {/* Marché temps réel */}
        <div className="reveal delay-100">
          <MarcheTempsReel />
        </div>

        {/* Estimation gratuite */}
        <div className="reveal">
          <EstimationGratuite />
        </div>

        {/* Actualités marché */}
        <div className="reveal delay-100">
          <ActualitesMarche />
        </div>

        {/* Actualités blog */}
        <div className="reveal">
          <ActualitesBlog />
        </div>

        {/* Promoteurs vedette */}
        <div className="reveal delay-100">
          <PromoteursVedette />
        </div>

        {/* Témoignages */}
        <div className="reveal">
          <Temoignages />
        </div>

        {/* FAQ */}
        <div className="reveal delay-100">
          <FAQSection />
        </div>

        {/* Partenaires */}
        <div className="reveal">
          <Partenaires />
        </div>

        {/* CTA */}
        <div className="reveal delay-100">
          <CTASection />
        </div>
      </main>
      <Footer />
    </div>
  );
}
