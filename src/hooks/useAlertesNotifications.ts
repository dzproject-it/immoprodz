import { useState, useEffect, useCallback } from "react";
import { alertesApi } from "@/api/alertes";
import { useAuth } from "@/contexts/AuthContext";

const STORAGE_KEY = "immopromdz_alertes_config";

export type AlerteType = "baisse_prix" | "nouvelle_dispo" | "avancement" | "livraison";

export interface AlerteConfig {
  id: string;
  projetId: string;
  projetNom: string;
  types: AlerteType[];
  email: string;
  active: boolean;
  createdAt: string;
}

function getLocalAlertes(): AlerteConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalAlertes(alertes: AlerteConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alertes));
}

export function useAlertesNotifications() {
  const { user } = useAuth();
  const [alertes, setAlertes] = useState<AlerteConfig[]>(getLocalAlertes);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setAlertes(getLocalAlertes());
      return;
    }
    setLoading(true);
    alertesApi
      .getAll()
      .then(({ data }) => {
        const mapped: AlerteConfig[] = (data as Record<string, unknown>[]).map((r) => ({
          id: r.id as string,
          projetId: r.projetId as string,
          projetNom: r.projetNom as string,
          types: r.types as AlerteType[],
          email: r.email as string,
          active: r.active as boolean,
          createdAt: r.createdAt as string,
        }));
        setAlertes(mapped);
        setLocalAlertes(mapped);
      })
      .catch(() => {
        // keep local state on error
      })
      .finally(() => setLoading(false));
  }, [user]);

  const addAlerte = useCallback(
    async (projetId: string, projetNom: string, types: AlerteType[], email: string) => {
      const optimistic: AlerteConfig = {
        id: `alerte_${Date.now()}`,
        projetId,
        projetNom,
        types,
        email,
        active: true,
        createdAt: new Date().toISOString(),
      };
      const next = [...alertes, optimistic];
      setAlertes(next);
      setLocalAlertes(next);

      if (!user) return;
      try {
        const { data } = await alertesApi.create({ projetId, projetNom, types, email });
        const created = data as AlerteConfig;
        const updated = next.map((a) => (a.id === optimistic.id ? created : a));
        setAlertes(updated);
        setLocalAlertes(updated);
      } catch {
        // keep optimistic state
      }
    },
    [alertes, user]
  );

  const removeAlerte = useCallback(
    async (id: string) => {
      const next = alertes.filter((a) => a.id !== id);
      setAlertes(next);
      setLocalAlertes(next);
      if (!user) return;
      try {
        await alertesApi.delete(id);
      } catch {
        // ignore
      }
    },
    [alertes, user]
  );

  const toggleAlerte = useCallback(
    async (id: string) => {
      const next = alertes.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
      setAlertes(next);
      setLocalAlertes(next);
      if (!user) return;
      const target = next.find((a) => a.id === id);
      if (target) {
        try {
          await alertesApi.update(id, { active: target.active });
        } catch {
          // ignore
        }
      }
    },
    [alertes, user]
  );

  const hasAlerteForProject = useCallback(
    (projetId: string) => alertes.some((a) => a.projetId === projetId && a.active),
    [alertes]
  );

  return { alertes, addAlerte, removeAlerte, toggleAlerte, hasAlerteForProject, loading };
}
