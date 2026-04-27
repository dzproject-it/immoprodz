import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import ProtectedRoute from "@/components/feature/ProtectedRoute";

const NotFound = lazy(() => import("../pages/NotFound"));
const Home = lazy(() => import("../pages/home/page"));
const Promotions = lazy(() => import("../pages/promotions/page"));
const Projet = lazy(() => import("../pages/projet/page"));
const EspacePromoteur = lazy(() => import("../pages/espace-promoteur/page"));
const APropos = lazy(() => import("../pages/a-propos/page"));
const Contact = lazy(() => import("../pages/contact/page"));
const Login = lazy(() => import("../pages/login/page"));
const ProfilPromoteur = lazy(() => import("../pages/promoteur/page"));
const ComparerPage = lazy(() => import("../pages/comparer/page"));
const FinancementPage = lazy(() => import("../pages/financement/page"));
const EspaceAcquereurPage = lazy(() => import("../pages/espace-acquereur/page"));
const AnalyticsPromoteurPage = lazy(() => import("../pages/analytics-promoteur/page"));
const FavorisPage = lazy(() => import("../pages/favoris/page"));
const BlogPage = lazy(() => import("../pages/blog/page"));
const ArticlePage = lazy(() => import("../pages/blog/article/page"));
const ArchivesBlogPage = lazy(() => import("../pages/blog/archives/page"));
const CartePage = lazy(() => import("../pages/carte/page"));
const MonComptePage = lazy(() => import("../pages/mon-compte/page"));
const WilayasPage = lazy(() => import("../pages/wilayas/page"));
const PromoteursPage = lazy(() => import("../pages/promoteurs/page"));
const PromoteurDetailPage = lazy(() => import("../pages/promoteurs/detail/page"));
const RecherchePage = lazy(() => import("../pages/recherche/page"));
const ComparerBiensPage = lazy(() => import("../pages/comparer-biens/page"));
const AgendaLivraisonsPage = lazy(() => import("../pages/agenda-livraisons/page"));
const HistoriquePrixPage = lazy(() => import("../pages/historique-prix/page"));
const WilayasVedettePage = lazy(() => import("../pages/wilayas-vedette/page"));
const GuideAcheteurPage = lazy(() => import("../pages/guide-acheteur/page"));
const AgendaPromoteursPage = lazy(() => import("../pages/agenda-promoteurs/page"));
const EspacePromoteurPublicPage = lazy(() => import("../pages/espace-promoteur-public/page"));
const ComparateurPromoteursPage = lazy(() => import("../pages/comparateur-promoteurs/page"));
const AnnuaireWilayasPage = lazy(() => import("../pages/annuaire-wilayas/page"));
const AlertesPersonnaliseesPage = lazy(() => import("../pages/alertes-personnalisees/page"));
const SimulateurPlusValuePage = lazy(() => import("../pages/simulateur-plus-value/page"));
const CarteDesPrixPage = lazy(() => import("../pages/carte-des-prix/page"));
const MessageriePage = lazy(() => import("../pages/messagerie/page"));
const ResetPasswordPage = lazy(() => import("../pages/reset-password/page"));
const InscriptionPage = lazy(() => import("../pages/inscription/page"));
const ConfirmationEmailPage = lazy(() => import("../pages/confirmation-email/page"));
const OnboardingPage = lazy(() => import("../pages/onboarding/page"));
const LoginOtpPage = lazy(() => import("../pages/login-otp/page"));
const ParrainagePage = lazy(() => import("../pages/parrainage/page"));
const LeaderboardPage = lazy(() => import("../pages/leaderboard/page"));
const MonSoldePage = lazy(() => import("../pages/mon-solde/page"));

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/promotions",
    element: <Promotions />,
  },
  {
    path: "/projet/:id",
    element: <Projet />,
  },
  {
    path: "/espace-promoteur",
    element: (
      <ProtectedRoute requiredRole="promoteur">
        <EspacePromoteur />
      </ProtectedRoute>
    ),
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/promoteur/:id",
    element: <ProfilPromoteur />,
  },
  {
    path: "/comparer",
    element: <ComparerPage />,
  },
  {
    path: "/financement",
    element: <FinancementPage />,
  },
  {
    path: "/espace-acquereur",
    element: (
      <ProtectedRoute allowDemoSession>
        <EspaceAcquereurPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/a-propos",
    element: <APropos />,
  },
  {
    path: "/contact",
    element: <Contact />,
  },
  {
    path: "/analytics-promoteur",
    element: (
      <ProtectedRoute requiredRole="promoteur">
        <AnalyticsPromoteurPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/favoris",
    element: <FavorisPage />,
  },
  {
    path: "/blog",
    element: <BlogPage />,
  },
  {
    path: "/blog/:slug",
    element: <ArticlePage />,
  },
  {
    path: "/blog/archives",
    element: <ArchivesBlogPage />,
  },
  {
    path: "/carte",
    element: <CartePage />,
  },
  {
    path: "/mon-compte",
    element: <MonComptePage />,
  },
  {
    path: "/wilayas",
    element: <WilayasPage />,
  },
  {
    path: "/promoteurs",
    element: <PromoteursPage />,
  },
  {
    path: "/promoteurs/:id",
    element: <PromoteurDetailPage />,
  },
  {
    path: "/recherche",
    element: <RecherchePage />,
  },
  {
    path: "/comparer-biens",
    element: <ComparerBiensPage />,
  },
  {
    path: "/agenda-livraisons",
    element: <AgendaLivraisonsPage />,
  },
  {
    path: "/historique-prix",
    element: <HistoriquePrixPage />,
  },
  {
    path: "/wilayas-vedette",
    element: <WilayasVedettePage />,
  },
  {
    path: "/guide-acheteur",
    element: <GuideAcheteurPage />,
  },
  {
    path: "/agenda-promoteurs",
    element: <AgendaPromoteursPage />,
  },
  {
    path: "/promoteur-public/:id",
    element: <EspacePromoteurPublicPage />,
  },
  {
    path: "/espace-promoteur-public/:id",
    element: <EspacePromoteurPublicPage />,
  },
  {
    path: "/comparateur-promoteurs",
    element: <ComparateurPromoteursPage />,
  },
  {
    path: "/annuaire-wilayas",
    element: <AnnuaireWilayasPage />,
  },
  {
    path: "/alertes-personnalisees",
    element: <AlertesPersonnaliseesPage />,
  },
  {
    path: "/simulateur-plus-value",
    element: <SimulateurPlusValuePage />,
  },
  {
    path: "/carte-des-prix",
    element: <CarteDesPrixPage />,
  },
  {
    path: "/messagerie",
    element: (
      <ProtectedRoute allowDemoSession>
        <MessageriePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/inscription",
    element: <InscriptionPage />,
  },
  {
    path: "/confirmation-email",
    element: <ConfirmationEmailPage />,
  },
  {
    path: "/onboarding",
    element: <OnboardingPage />,
  },
  {
    path: "/login-otp",
    element: <LoginOtpPage />,
  },
  {
    path: "/parrainage",
    element: <ParrainagePage />,
  },
  {
    path: "/leaderboard",
    element: <LeaderboardPage />,
  },
  {
    path: "/mon-solde",
    element: (
      <ProtectedRoute allowDemoSession>
        <MonSoldePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
