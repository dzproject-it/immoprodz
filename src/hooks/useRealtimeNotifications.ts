import { useState, useEffect, useCallback, useRef } from "react";
import { socket } from "@/api/socket";

export interface RealtimeNotif {
  id: string;
  type: "message" | "reservation";
  title: string;
  body: string;
  date: string;
  lu: boolean;
  payload?: Record<string, unknown>;
}

const STORAGE_KEY = "promo_realtime_notifs";

function loadStored(): RealtimeNotif[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RealtimeNotif[]) : [];
  } catch {
    return [];
  }
}

function saveStored(notifs: RealtimeNotif[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs.slice(0, 50)));
  } catch {
    // ignore
  }
}

export function useRealtimeNotifications() {
  const [notifs, setNotifs] = useState<RealtimeNotif[]>(loadStored);
  const audioRef = useRef<AudioContext | null>(null);

  const playPing = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new AudioContext();
      }
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // AudioContext not available
    }
  }, []);

  const addNotif = useCallback((notif: Omit<RealtimeNotif, "id" | "date" | "lu">) => {
    const newNotif: RealtimeNotif = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      lu: false,
    };
    setNotifs((prev) => {
      const updated = [newNotif, ...prev].slice(0, 50);
      saveStored(updated);
      return updated;
    });
    playPing();
  }, [playPing]);

  const marquerLu = useCallback((id: string) => {
    setNotifs((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, lu: true } : n));
      saveStored(updated);
      return updated;
    });
  }, []);

  const marquerTousLus = useCallback(() => {
    setNotifs((prev) => {
      const updated = prev.map((n) => ({ ...n, lu: true }));
      saveStored(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setNotifs([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  useEffect(() => {
    const handleMessage = (m: Record<string, unknown>) => {
      if (String(m.clientNom ?? m.client ?? "").includes("IMMOTEC")) return;
      addNotif({
        type: "message",
        title: String(m.clientNom ?? m.client ?? "Nouveau client"),
        body: String(m.sujet ?? "Nouveau message reçu"),
        payload: m,
      });
    };

    const handleReservationNew = (r: Record<string, unknown>) => {
      addNotif({
        type: "reservation",
        title: String(r.clientNom ?? r.client ?? "Nouvelle réservation"),
        body: `${String(r.projetId ?? "")}`,
        payload: r,
      });
    };

    const handleReservationUpdated = (r: Record<string, unknown>) => {
      addNotif({
        type: "reservation",
        title: `Réservation mise à jour`,
        body: `${String(r.clientNom ?? r.client ?? "")} — Statut : ${String(r.statut ?? "")}`,
        payload: r,
      });
    };

    socket.on("message:new", handleMessage);
    socket.on("reservation:new", handleReservationNew);
    socket.on("reservation:updated", handleReservationUpdated);

    return () => {
      socket.off("message:new", handleMessage);
      socket.off("reservation:new", handleReservationNew);
      socket.off("reservation:updated", handleReservationUpdated);
    };
  }, [addNotif]);

  const nbNonLus = notifs.filter((n) => !n.lu).length;

  return {
    notifs,
    nbNonLus,
    marquerLu,
    marquerTousLus,
    clearAll,
    addNotif,
  };
}
