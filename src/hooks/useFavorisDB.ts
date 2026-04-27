import { useState, useEffect, useCallback } from "react";
import { favorisApi } from "@/api/favoris";
import { useAuth } from "@/contexts/AuthContext";

const LOCAL_KEY = "immopromdz_favoris";

function getLocalFavoris(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalFavoris(ids: string[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(ids));
}

export function useFavorisDB() {
  const { user } = useAuth();
  const [favoris, setFavoris] = useState<string[]>(getLocalFavoris);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!user) {
      setFavoris(getLocalFavoris());
      return;
    }
    setSyncing(true);
    favorisApi
      .getAll()
      .then(({ data }) => {
        const ids = data.map((r) => r.projetId);
        setFavoris(ids);
        setLocalFavoris(ids);
      })
      .catch(() => {
        // keep local favorites on error
      })
      .finally(() => setSyncing(false));
  }, [user]);

  const isFavori = useCallback((id: string) => favoris.includes(id), [favoris]);

  const toggleFavori = useCallback(
    async (id: string) => {
      const isAlready = favoris.includes(id);
      const next = isAlready ? favoris.filter((f) => f !== id) : [...favoris, id];
      setFavoris(next);
      setLocalFavoris(next);

      if (!user) return;

      try {
        if (isAlready) {
          await favorisApi.remove(id);
        } else {
          await favorisApi.add(id);
        }
      } catch {
        // rollback on error
        setFavoris(favoris);
        setLocalFavoris(favoris);
      }
    },
    [favoris, user]
  );

  const removeFavori = useCallback(
    async (id: string) => {
      const next = favoris.filter((f) => f !== id);
      setFavoris(next);
      setLocalFavoris(next);
      if (!user) return;
      try {
        await favorisApi.remove(id);
      } catch {
        setFavoris(favoris);
        setLocalFavoris(favoris);
      }
    },
    [favoris, user]
  );

  const clearFavoris = useCallback(async () => {
    const prev = [...favoris];
    setFavoris([]);
    setLocalFavoris([]);
    if (!user) return;
    try {
      await Promise.all(prev.map((id) => favorisApi.remove(id)));
    } catch {
      // ignore
    }
  }, [favoris, user]);

  return { favoris, isFavori, toggleFavori, removeFavori, clearFavoris, syncing };
}
