import { useState, useEffect, useCallback } from "react";
import { reservationsApi } from "@/api/reservations";
import { messagesApi } from "@/api/messages";
import { socket } from "@/api/socket";
import { pushToast } from "@/components/base/RealtimeToast";

export type TimelineEventType =
  | "reservation_new"
  | "reservation_confirmed"
  | "reservation_cancelled"
  | "message_new"
  | "message_read"
  | "statut_change";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description: string;
  timestamp: string;
  meta?: {
    client?: string;
    projet?: string;
    bien?: string;
    montant?: number;
    statut?: string;
    oldStatut?: string;
  };
}

function mapReservationToEvents(rows: Record<string, unknown>[]): TimelineEvent[] {
  return rows.map((r) => {
    const statut = String(r.statut ?? "En attente");
    let type: TimelineEventType = "reservation_new";
    if (statut === "Confirmée") type = "reservation_confirmed";
    else if (statut === "Annulée") type = "reservation_cancelled";

    const client = String(r.clientNom ?? r.client ?? "Client");
    const projet = (r.projet as Record<string, unknown>)?.nom as string ?? String(r.projet ?? "");
    const bien = (() => {
      const b = r.bien as Record<string, unknown> | undefined;
      return b ? `${b.type} – ${b.superficie}m²` : "";
    })();
    const montant = Number(r.montant ?? 0);
    const ts = String(r.updatedAt ?? r.createdAt ?? "");

    return {
      id: `res-${r.id}`,
      type,
      title:
        type === "reservation_new"
          ? `Nouvelle réservation — ${client}`
          : type === "reservation_confirmed"
          ? `Réservation confirmée — ${client}`
          : `Réservation annulée — ${client}`,
      description: `${bien}${projet ? ` · ${projet}` : ""}${montant ? ` · ${(montant / 1_000_000).toFixed(1)} M DA` : ""}`,
      timestamp: ts,
      meta: { client, projet, bien, montant, statut },
    };
  });
}

function mapMessagesToEvents(rows: Record<string, unknown>[]): TimelineEvent[] {
  return rows.map((m) => {
    const client = String(m.clientNom ?? m.client ?? "Client");
    const sujet = String(m.sujet ?? "");
    const lu = Boolean(m.lu);
    const ts = String(m.createdAt ?? m.date ?? "");

    return {
      id: `msg-${m.id}`,
      type: lu ? "message_read" : "message_new",
      title: lu ? `Message lu — ${client}` : `Nouveau message — ${client}`,
      description: sujet,
      timestamp: ts,
      meta: { client },
    };
  });
}

function mergeAndSort(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((a, b) => {
    const ta = new Date(a.timestamp).getTime() || 0;
    const tb = new Date(b.timestamp).getTime() || 0;
    return tb - ta;
  });
}

function buildMockTimeline(): TimelineEvent[] {
  const now = Date.now();
  const h = (n: number) => new Date(now - n * 3_600_000).toISOString();
  return [
    { id: "m1", type: "reservation_new", title: "Nouvelle réservation — Ahmed Bensalem", description: "Appartement F4-301 · Résidence Les Jasmin · 35 M DA", timestamp: h(0.5), meta: { client: "Ahmed Bensalem", montant: 35_000_000 } },
    { id: "m2", type: "message_new", title: "Nouveau message — Fatima Zohra Kaci", description: "Demande d'informations sur les plans du F3", timestamp: h(1.2), meta: { client: "Fatima Zohra Kaci" } },
    { id: "m3", type: "reservation_confirmed", title: "Réservation confirmée — Mohamed Larbi", description: "Studio S1-102 · Cité El Amal · 18 M DA", timestamp: h(3), meta: { client: "Mohamed Larbi", statut: "Confirmée" } },
    { id: "m4", type: "statut_change", title: "Statut modifié — Réservation RES-2024-005", description: "En attente → Confirmée", timestamp: h(5), meta: { oldStatut: "En attente", statut: "Confirmée" } },
    { id: "m5", type: "message_new", title: "Nouveau message — Samira Ouali", description: "Question sur les modalités de paiement", timestamp: h(8), meta: { client: "Samira Ouali" } },
    { id: "m6", type: "reservation_new", title: "Nouvelle réservation — Khaled Djamel", description: "Villa V2-05 · Les Terrasses de Constantine · 85 M DA", timestamp: h(12), meta: { client: "Khaled Djamel", montant: 85_000_000 } },
  ];
}

export function useTimeline(limit = 50) {
  const [events, setEvents] = useState<TimelineEvent[]>(buildMockTimeline);
  const [loading, setLoading] = useState(true);
  const [fromSupabase, setFromSupabase] = useState(false);
  const [filter, setFilter] = useState<TimelineEventType | "all">("all");

  const fetchTimeline = useCallback(async () => {
    try {
      const [resResp, msgResp] = await Promise.all([
        reservationsApi.getAll({ limit }),
        messagesApi.getAll({ limit }),
      ]);

      const resRows = resResp.data as Record<string, unknown>[];
      const msgData = msgResp.data as { messages: Record<string, unknown>[] };
      const msgRows = msgData.messages ?? [];

      const resEvents = resRows?.length ? mapReservationToEvents(resRows) : [];
      const msgEvents = msgRows?.length ? mapMessagesToEvents(msgRows) : [];

      const merged = mergeAndSort([...resEvents, ...msgEvents]);
      if (merged.length > 0) {
        setEvents(merged);
        setFromSupabase(true);
      }
    } catch (e) {
      console.warn("Timeline: fallback to mock", e);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchTimeline();

    const handleReservationNew = (r: Record<string, unknown>) => {
      const client = String(r.clientNom ?? r.client ?? "Client");
      const newEvent: TimelineEvent = {
        id: `res-${r.id}-${Date.now()}`,
        type: "reservation_new",
        title: `Nouvelle réservation — ${client}`,
        description: String(r.projetId ?? ""),
        timestamp: new Date().toISOString(),
        meta: { client, montant: Number(r.montant ?? 0) },
      };
      setEvents((prev) => [newEvent, ...prev].slice(0, 100));
      pushToast({ type: "success", title: "Nouvelle réservation", body: `${client} vient de réserver` });
    };

    const handleReservationUpdated = (r: Record<string, unknown>) => {
      const client = String(r.clientNom ?? r.client ?? "Client");
      const type: TimelineEventType =
        r.statut === "Confirmée" ? "reservation_confirmed"
        : r.statut === "Annulée" ? "reservation_cancelled"
        : "statut_change";
      const newEvent: TimelineEvent = {
        id: `res-upd-${r.id}-${Date.now()}`,
        type,
        title: `Statut modifié — ${client}`,
        description: `→ ${r.statut}`,
        timestamp: new Date().toISOString(),
        meta: { client, statut: String(r.statut) },
      };
      setEvents((prev) => [newEvent, ...prev].slice(0, 100));
    };

    const handleMessageNew = (m: Record<string, unknown>) => {
      const client = String(m.clientNom ?? m.client ?? "Client");
      const newEvent: TimelineEvent = {
        id: `msg-${m.id}-${Date.now()}`,
        type: "message_new",
        title: `Nouveau message — ${client}`,
        description: String(m.sujet ?? ""),
        timestamp: new Date().toISOString(),
        meta: { client },
      };
      setEvents((prev) => [newEvent, ...prev].slice(0, 100));
      pushToast({ type: "message", title: "Nouveau message", body: `${client} : ${String(m.sujet ?? "").slice(0, 60)}` });
    };

    socket.on("reservation:new", handleReservationNew);
    socket.on("reservation:updated", handleReservationUpdated);
    socket.on("message:new", handleMessageNew);

    return () => {
      socket.off("reservation:new", handleReservationNew);
      socket.off("reservation:updated", handleReservationUpdated);
      socket.off("message:new", handleMessageNew);
    };
  }, [fetchTimeline]);

  const filteredEvents = filter === "all" ? events : events.filter((e) => e.type === filter);

  return { events: filteredEvents, allEvents: events, loading, fromSupabase, filter, setFilter };
}
