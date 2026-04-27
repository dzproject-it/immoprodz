import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import { Suspense, useEffect } from "react";
import { AppRoutes } from "./router";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n";
import ToastContainer from "@/components/base/ToastContainer";
import RealtimeToastContainer, { useRealtimeNotifications } from "@/components/base/RealtimeToast";
import ChatbotWidget from "@/components/feature/ChatbotWidget";
import RecentlyVisitedBar from "@/components/feature/RecentlyVisitedBar";
import { DarkModeProvider } from "@/contexts/DarkModeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ErrorBoundary } from "@/components/base/ErrorBoundary";

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
    </div>
  );
}

/** Activates Supabase Realtime toast notifications */
function RealtimeNotificationsProvider() {
  useRealtimeNotifications();
  return null;
}

/** Watches for email confirmation and redirects to onboarding */
function EmailConfirmationWatcher() {
  const { onboardingRedirectPending, clearOnboardingRedirect } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (onboardingRedirectPending) {
      clearOnboardingRedirect();
      navigate("/onboarding", { replace: true });
    }
  }, [onboardingRedirectPending, clearOnboardingRedirect, navigate]);

  return null;
}

/** Activates .reveal / .reveal-left / .reveal-right on scroll */
function ScrollRevealObserver() {
  const location = useLocation();

  useEffect(() => {
    const activate = () => {
      const els = document.querySelectorAll(".reveal:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible)");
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
      els.forEach((el) => observer.observe(el));
      return observer;
    };

    // Small delay to let the page render
    const timer = setTimeout(() => {
      const obs = activate();
      return () => obs.disconnect();
    }, 80);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DarkModeProvider>
          <I18nextProvider i18n={i18n}>
            <BrowserRouter basename={__BASE_PATH__}>
              <ScrollRevealObserver />
              <RealtimeNotificationsProvider />
              <EmailConfirmationWatcher />
              <Suspense fallback={<PageLoader />}>
                <AppRoutes />
              </Suspense>
              <ToastContainer />
              <RealtimeToastContainer />
              <ChatbotWidget />
              <RecentlyVisitedBar />
            </BrowserRouter>
          </I18nextProvider>
        </DarkModeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
