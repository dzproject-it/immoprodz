import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Rôle requis. Si non précisé, tout utilisateur connecté peut accéder. */
  requiredRole?: "promoteur" | "acquereur";
  /** Fallback : si pas de Supabase Auth, accepter la session storage (mode démo) */
  allowDemoSession?: boolean;
}

/**
 * ProtectedRoute — bloque l'accès aux pages privées.
 *
 * Logique :
 * 1. Si Supabase Auth est actif et l'utilisateur est connecté → OK
 * 2. Si mode démo (sessionStorage.isLoggedIn) → OK (fallback)
 * 3. Sinon → redirect vers /login avec le chemin de retour
 */
export default function ProtectedRoute({
  children,
  requiredRole,
  allowDemoSession = true,
}: ProtectedRouteProps) {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();

  // Pendant le chargement de la session Supabase, on affiche un spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#C9A227]/30 border-t-[#C9A227] animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Vérification de la session…</p>
        </div>
      </div>
    );
  }

  // Vérification Supabase Auth
  if (isAuthenticated) {
    // Si un rôle est requis, vérifier
    if (requiredRole && role && role !== requiredRole) {
      // Mauvais rôle → rediriger vers l'espace approprié
      const redirect = role === "promoteur" ? "/espace-promoteur" : "/espace-acquereur";
      return <Navigate to={redirect} replace />;
    }
    return <>{children}</>;
  }

  // Fallback mode démo (sessionStorage)
  if (allowDemoSession && sessionStorage.getItem("isLoggedIn") === "true") {
    return <>{children}</>;
  }

  // Non connecté → redirect login avec retour
  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
