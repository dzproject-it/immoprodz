import { useState, useCallback } from "react";
import { reservationsApi } from "@/api/reservations";
import { messagesApi } from "@/api/messages";

export interface ReservationInput {
  promoteurId: string;
  projetId: string;
  bienId: string;
  clientNom: string;
  clientEmail: string;
  clientTelephone: string;
  montant: number;
  messageClient?: string;
}

export interface MessageInput {
  promoteurId: string;
  clientNom: string;
  clientEmail: string;
  sujet: string;
  message: string;
  projetId?: string;
}

export interface ReservationDB {
  id: string;
  promoteurId: string;
  projetId: string;
  bienId: string;
  clientNom: string;
  clientEmail: string;
  clientTelephone: string;
  montant: number;
  statut: "En attente" | "Confirmée" | "Annulée";
  createdAt: string;
  updatedAt: string;
}

export interface MessageDB {
  id: string;
  promoteurId: string;
  projetId?: string;
  clientNom: string;
  clientEmail: string;
  sujet: string;
  message: string;
  lu: boolean;
  createdAt: string;
  reservationId?: string;
}

export function useSyncReservationsMessages() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createReservation = useCallback(async (input: ReservationInput) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await reservationsApi.create({
        promoteurId: input.promoteurId,
        projetId: input.projetId,
        bienId: input.bienId,
        clientNom: input.clientNom,
        clientEmail: input.clientEmail,
        clientTelephone: input.clientTelephone,
        montant: input.montant,
        messageClient: input.messageClient,
      });
      return { success: true, reservation: data as ReservationDB };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (input: MessageInput) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await messagesApi.create({
        promoteurId: input.promoteurId,
        projetId: input.projetId,
        clientNom: input.clientNom,
        clientEmail: input.clientEmail,
        sujet: input.sujet,
        message: input.message,
      });
      return { success: true, message: data as MessageDB };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateReservationStatus = useCallback(
    async (
      reservationId: string,
      statut: "En attente" | "Confirmée" | "Annulée",
      _promoteurId: string
    ) => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await reservationsApi.updateStatut(reservationId, statut);
        return { success: true, reservation: data as ReservationDB };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg);
        return { success: false, error: msg };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getReservations = useCallback(
    async (promoteurId: string, statut?: string, limit = 50) => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await reservationsApi.getAll({ promoteurId, statut, limit });
        return { success: true, reservations: data as ReservationDB[] };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg);
        return { success: false, reservations: [] as ReservationDB[], error: msg };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getMessages = useCallback(async (promoteurId: string, limit = 50) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await messagesApi.getAll({ promoteurId, limit });
      const { messages, nbNonLus } = data as { messages: MessageDB[]; nbNonLus: number };
      return { success: true, messages, nbNonLus };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return { success: false, messages: [] as MessageDB[], nbNonLus: 0, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createReservation,
    sendMessage,
    updateReservationStatus,
    getReservations,
    getMessages,
  };
}
