import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi } from "@/api/auth";
import { socket } from "@/api/socket";

export interface AppUser {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  telephone?: string;
  role: "acquereur" | "promoteur";
  avatarUrl?: string;
  ville?: string;
  bio?: string;
  onboardingDone: boolean;
  emailVerified: boolean;
  referralCount: number;
  referralApplied: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  role: "acquereur" | "promoteur" | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, meta: SignUpMeta) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  signInWithOtp: (email: string) => Promise<{ error: string | null }>;
  verifyOtp: (email: string, token: string) => Promise<{ error: string | null }>;
  refreshUser: () => Promise<void>;
  onboardingRedirectPending: boolean;
  clearOnboardingRedirect: () => void;
}

export interface SignUpMeta {
  prenom: string;
  nom: string;
  telephone?: string;
  role: "acquereur" | "promoteur";
  [key: string]: string | undefined;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function saveSession(token: string, user: AppUser) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("isLoggedIn");
}

function loadUser(): AppUser | null {
  try {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
}

function connectSocket(userId: string) {
  socket.connect();
  socket.emit("join:promoteur", userId);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(() => loadUser());
  const [loading, setLoading] = useState(true);
  const [onboardingRedirectPending, setOnboardingRedirectPending] = useState(false);

  // On mount: verify token is still valid, refresh user from server
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(({ data }) => {
        const fresh = data as AppUser;
        setUser(fresh);
        localStorage.setItem("user", JSON.stringify(fresh));
        if (fresh.role === "promoteur") connectSocket(fresh.id);
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const role = user?.role ?? null;

  const clearOnboardingRedirect = useCallback(() => {
    setOnboardingRedirectPending(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await authApi.me();
    const fresh = data as AppUser;
    setUser(fresh);
    localStorage.setItem("user", JSON.stringify(fresh));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const { data } = await authApi.signIn({ email, password });
      const { token, user: u } = data as { token: string; user: AppUser };
      saveSession(token, u);
      setUser(u);
      if (u.role === "promoteur") connectSocket(u.id);
      if (!u.onboardingDone) setOnboardingRedirectPending(true);
      return { error: null };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Erreur de connexion";
      return { error: msg };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, meta: SignUpMeta) => {
    try {
      await authApi.signUp({ email, password, ...meta });
      return { error: null };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Erreur d'inscription";
      return { error: msg };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.signOut();
    } catch {
      // ignore
    }
    clearSession();
    setUser(null);
    setOnboardingRedirectPending(false);
    socket.disconnect();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await authApi.resetPasswordRequest(email);
      return { error: null };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Erreur";
      return { error: msg };
    }
  }, []);

  const signInWithOtp = useCallback(async (email: string) => {
    try {
      await authApi.otpSend(email);
      return { error: null };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Erreur";
      return { error: msg };
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, token: string) => {
    try {
      const { data } = await authApi.otpVerify(email, token);
      const { token: jwt, user: u } = data as { token: string; user: AppUser };
      saveSession(jwt, u);
      setUser(u);
      if (u.role === "promoteur") connectSocket(u.id);
      if (!u.onboardingDone) setOnboardingRedirectPending(true);
      return { error: null };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Code invalide";
      return { error: msg };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        role,
        signIn,
        signUp,
        signOut,
        resetPassword,
        signInWithOtp,
        verifyOtp,
        refreshUser,
        onboardingRedirectPending,
        clearOnboardingRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
