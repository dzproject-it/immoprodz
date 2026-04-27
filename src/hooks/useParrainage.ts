import { useState, useEffect, useCallback, useRef } from "react";
import { parrainageApi } from "@/api/parrainage";
import { addPushNotif } from "@/hooks/usePushNotifications";

export type BadgeNiveau = "Bronze" | "Argent" | "Or" | "Platine";

export interface Filleul {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: "acquereur" | "promoteur";
  inscritLe: string;
  statut: "actif" | "en_attente";
  recompenseDebloquee: boolean;
}

export interface RecompenseParrainage {
  id: string;
  label: string;
  description: string;
  icon: string;
  seuilFilleuls: number;
  debloquee: boolean;
  dateDeblocage?: string;
}

export interface NiveauParrainage {
  niveau: BadgeNiveau;
  min: number;
  max: number | null;
  couleur: string;
  bg: string;
  border: string;
  icon: string;
  avantages: string[];
}

export const NIVEAUX: NiveauParrainage[] = [
  {
    niveau: "Bronze",
    min: 0,
    max: 2,
    couleur: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "ri-medal-line",
    avantages: ["Badge Ambassadeur Bronze", "Accès aux alertes premium 7 jours"],
  },
  {
    niveau: "Argent",
    min: 3,
    max: 9,
    couleur: "text-slate-500",
    bg: "bg-slate-50",
    border: "border-slate-200",
    icon: "ri-medal-2-line",
    avantages: ["Badge Ambassadeur Argent", "1 mois Premium offert", "Accès Analytics de base"],
  },
  {
    niveau: "Or",
    min: 10,
    max: 24,
    couleur: "text-[#C9A227]",
    bg: "bg-[#C9A227]/10",
    border: "border-[#C9A227]/30",
    icon: "ri-vip-crown-line",
    avantages: ["Badge Ambassadeur Or", "3 mois Premium offerts", "Analytics Pro", "Support prioritaire"],
  },
  {
    niveau: "Platine",
    min: 25,
    max: null,
    couleur: "text-[#0A2342]",
    bg: "bg-[#0A2342]/8",
    border: "border-[#0A2342]/20",
    icon: "ri-shield-star-line",
    avantages: ["Badge Partenaire Platine", "Premium à vie", "Accès API", "Manager dédié", "Co-branding ImmoPromDZ"],
  },
];

export const RECOMPENSES: Omit<RecompenseParrainage, "debloquee" | "dateDeblocage">[] = [
  { id: "r1", label: "Badge Ambassadeur", description: "Votre premier filleul actif", icon: "ri-medal-line", seuilFilleuls: 1 },
  { id: "r2", label: "Alertes Premium 7j", description: "Accès aux alertes premium pendant 7 jours", icon: "ri-notification-3-line", seuilFilleuls: 2 },
  { id: "r3", label: "1 mois Premium", description: "Un mois d\'accès Premium complet offert", icon: "ri-vip-crown-line", seuilFilleuls: 3 },
  { id: "r4", label: "Analytics Pro", description: "Accès aux statistiques avancées du marché", icon: "ri-bar-chart-2-line", seuilFilleuls: 5 },
  { id: "r5", label: "3 mois Premium", description: "Trois mois d\'accès Premium offerts", icon: "ri-vip-diamond-line", seuilFilleuls: 10 },
  { id: "r6", label: "Partenaire Officiel", description: "Statut Partenaire ImmoPromDZ + badge exclusif", icon: "ri-shield-star-line", seuilFilleuls: 15 },
  { id: "r7", label: "Premium à vie", description: "Accès Premium illimité à vie", icon: "ri-infinity-line", seuilFilleuls: 25 },
];

const STORAGE_KEY = "immotec_parrainage_data";

interface StoredParrainageData {
  filleuls: Filleul[];
  lastChecked: number;
  notifiedIds: string[];
}

function loadStored(): StoredParrainageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { filleuls: [], lastChecked: 0, notifiedIds: [] };
  } catch {
    return { filleuls: [], lastChecked: 0, notifiedIds: [] };
  }
}

function saveStored(data: StoredParrainageData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

// ─── Mock filleuls pour démo ──────────────────────────────────────────────────
const MOCK_FILLEULS: Filleul[] = [
  { id: "f1", prenom: "Karim", nom: "Benali", email: "karim.benali@gmail.com", role: "acquereur", inscritLe: "2025-01-15", statut: "actif", recompenseDebloquee: true },
  { id: "f2", prenom: "Samira", nom: "Hadj", email: "samira.hadj@outlook.com", role: "acquereur", inscritLe: "2025-01-22", statut: "actif", recompenseDebloquee: true },
  { id: "f3", prenom: "Yacine", nom: "Meziane", email: "y.meziane@yahoo.fr", role: "promoteur", inscritLe: "2025-02-03", statut: "actif", recompenseDebloquee: true },
  { id: "f4", prenom: "Nadia", nom: "Bouzid", email: "nadia.bouzid@gmail.com", role: "acquereur", inscritLe: "2025-02-18", statut: "en_attente", recompenseDebloquee: false },
  { id: "f5", prenom: "Rachid", nom: "Amrani", email: "r.amrani@hotmail.com", role: "acquereur", inscritLe: "2025-03-01", statut: "actif", recompenseDebloquee: true },
];

export function useParrainage(userId?: string) {
  const [filleuls, setFilleuls] = useState<Filleul[]>([]);
  const [loading, setLoading] = useState(true);
  const [referralCode, setReferralCode] = useState<string>("");
  const realtimeRef = useRef(false);
  const prevCountRef = useRef<number>(-1);

  const getNiveauActuel = useCallback((count: number): NiveauParrainage => {
    return NIVEAUX.slice().reverse().find((n) => count >= n.min) ?? NIVEAUX[0];
  }, []);

  const getRecompenses = useCallback((count: number): RecompenseParrainage[] => {
    const stored = loadStored();
    return RECOMPENSES.map((r) => ({
      ...r,
      debloquee: count >= r.seuilFilleuls,
      dateDeblocage: count >= r.seuilFilleuls
        ? stored.filleuls.find((f) => f.recompenseDebloquee)?.inscritLe
        : undefined,
    }));
  }, []);

  const getProchainNiveau = useCallback((count: number): NiveauParrainage | null => {
    return NIVEAUX.find((n) => count < n.min) ?? null;
  }, []);

  const fetchFilleuls = useCallback(async () => {
    if (!userId) {
      // Mode démo : utiliser les mock data
      const stored = loadStored();
      const merged = stored.filleuls.length > 0 ? stored.filleuls : MOCK_FILLEULS;
      setFilleuls(merged);
      setLoading(false);
      return;
    }

    try {
      const { data } = await parrainageApi.myCode();
      if (data?.code) {
        setReferralCode(data.code);
      }

      // Récupérer les filleuls depuis stockage local ou mock
      const stored = loadStored();
      const merged = stored.filleuls.length > 0 ? stored.filleuls : MOCK_FILLEULS;
      setFilleuls(merged);
    } catch {
      setFilleuls(MOCK_FILLEULS);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // ── Realtime : écouter les nouveaux filleuls ──────────────────────────────
  // ── Réf pour usage futur (socket filleuls) ───────────────────────────────
  useEffect(() => {
    realtimeRef.current = true;
    return () => { realtimeRef.current = false; };
  }, [referralCode]);

  // ── Vérifier si le nombre de filleuls a augmenté (polling fallback) ────────
  useEffect(() => {
    const activeCount = filleuls.filter((f) => f.statut === "actif").length;
    if (prevCountRef.current === -1) {
      prevCountRef.current = activeCount;
      return;
    }
    if (activeCount > prevCountRef.current) {
      const diff = activeCount - prevCountRef.current;
      const niveauActuel = getNiveauActuel(activeCount);
      const niveauPrecedent = getNiveauActuel(prevCountRef.current);

      if (niveauActuel.niveau !== niveauPrecedent.niveau) {
        addPushNotif(
          "parrainage" as never,
          `Niveau ${niveauActuel.niveau} atteint !`,
          `Félicitations ! Vous avez atteint le niveau ${niveauActuel.niveau} avec ${activeCount} filleuls actifs.`,
          "/parrainage"
        );
      } else {
        addPushNotif(
          "parrainage" as never,
          `${diff} nouveau${diff > 1 ? "x" : ""} filleul${diff > 1 ? "s" : ""} !`,
          `Vous avez maintenant ${activeCount} filleul${activeCount > 1 ? "s" : ""} actif${activeCount > 1 ? "s" : ""}.`,
          "/parrainage"
        );
      }
    }
    prevCountRef.current = activeCount;
  }, [filleuls, getNiveauActuel]);

  useEffect(() => {
    fetchFilleuls();
  }, [fetchFilleuls]);

  const activeCount = filleuls.filter((f) => f.statut === "actif").length;
  const totalCount = filleuls.length;
  const niveauActuel = getNiveauActuel(activeCount);
  const prochainNiveau = getProchainNiveau(activeCount);
  const recompenses = getRecompenses(activeCount);
  const progressVersProchain = prochainNiveau
    ? Math.round(((activeCount - niveauActuel.min) / (prochainNiveau.min - niveauActuel.min)) * 100)
    : 100;

  return {
    filleuls,
    loading,
    referralCode,
    activeCount,
    totalCount,
    niveauActuel,
    prochainNiveau,
    recompenses,
    progressVersProchain,
    getNiveauActuel,
    refetch: fetchFilleuls,
  };
}
