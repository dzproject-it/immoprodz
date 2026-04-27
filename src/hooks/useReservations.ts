import { useState, useEffect, useCallback } from "react";
import { reservationsApi } from "@/api/reservations";
import { socket } from "@/api/socket";
import { reservations as mockReservations, type Reservation } from "@/mocks/dashboard";
import { pushToast } from "@/components/base/RealtimeToast";

const DEFAULT_PROMOTEUR_ID = "p1";

function mapDBReservation(r: Record<string, unknown>): Reservation {
  const projet = r.projet as Record<string, unknown> | undefined;
  const bien = r.bien as Record<string, unknown> | undefined;
  return {
    id: String(r.id ?? ""),
    client: String(r.clientNom ?? r.client ?? ""),
    telephone: String(r.clientTelephone ?? r.telephone ?? ""),
    projet: String(projet?.nom ?? r.projet ?? ""),
    bien: bien ? `${bien.type} – ${bien.superficie}m² (${bien.reference})` : String(r.bien ?? ""),
    date: String(r.createdAt ?? r.date ?? "").slice(0, 10),
    statut: (r.statut as Reservation["statut"]) ?? "En attente",
    montant: Number(r.montant ?? 0),
  };
}

export function useReservations(promoteurId = DEFAULT_PROMOTEUR_ID) {
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReservations = useCallback(async () => {
    try {
      const { data } = await reservationsApi.getAll({ promoteurId, limit: 100 });
      const rows = data as Record<string, unknown>[];
      if (rows?.length > 0) {
        setReservations(rows.map(mapDBReservation));
      }
    } catch (e) {
      console.warn("Reservations API unavailable, using mocks:", e);
      setError("Données locales utilisées");
    } finally {
      setLoading(false);
    }
  }, [promoteurId]);

  useEffect(() => {
    fetchReservations();

    const handleNew = () => fetchReservations();
    const handleUpdated = () => fetchReservations();

    socket.on("reservation:new", handleNew);
    socket.on("reservation:updated", handleUpdated);
    return () => {
      socket.off("reservation:new", handleNew);
      socket.off("reservation:updated", handleUpdated);
    };
  }, [fetchReservations]);

  const updateStatut = useCallback(
    async (id: string, statut: Reservation["statut"]) => {
      setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, statut } : r)));

      try {
        await reservationsApi.updateStatut(id, statut);
        pushToast({
          type: statut === "Confirmée" ? "success" : statut === "Annulée" ? "error" : "info",
          title: `Réservation ${statut.toLowerCase()}`,
          body: `Le statut a été mis à jour avec succès`,
        });
      } catch (e) {
        console.warn("Erreur mise à jour statut:", e);
        fetchReservations();
        pushToast({
          type: "error",
          title: "Erreur",
          body: "Impossible de mettre à jour le statut",
        });
      }
    },
    [fetchReservations]
  );

  return {
    reservations,
    loading,
    error,
    fromSupabase: true,
    updateStatut,
    refetch: fetchReservations,
  };
}
