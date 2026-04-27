import { useState, useEffect } from "react";
import { promoteursApi } from "@/api/promoteurs";
import type { Promoteur } from "@/mocks/promoteurs";

interface UsePromoteursDBResult {
  promoteurs: Promoteur[];
  loading: boolean;
  error: string | null;
}

function mapRow(row: Record<string, unknown>): Promoteur {
  return {
    id: row.id as string,
    nom: row.nom as string,
    logo: (row.logo as string) || "ri-building-line",
    description: (row.description as string) || "",
    ville: (row.ville as string) || "",
    wilaya: (row.wilaya as string) || "",
    adresse: (row.adresse as string) || "",
    telephone: (row.telephone as string) || "",
    email: (row.email as string) || "",
    siteWeb: (row.siteWeb as string) || undefined,
    dateCreation: (row.dateCreation as string) || "",
    agrement: (row.agrement as string) || "",
    nbProjets: (row.nbProjets as number) || 0,
    nbBiensTotal: (row.nbBiensTotal as number) || 0,
    nbBiensVendus: (row.nbBiensVendus as number) || 0,
    nbBiensDisponibles: (row.nbBiensDisponibles as number) || 0,
    prixMoyenM2: (row.prixMoyenM2 as number) || 0,
    note: (row.note as number) || 0,
    nbAvis: (row.nbAvis as number) || 0,
    zones: (row.zones as string[]) || [],
    types: (row.types as string[]) || [],
    projetsIds: (row.projetsIds as string[]) || [],
    certifCNL: (row.certifCnl as boolean) || false,
    certifLPA: (row.certifLpa as boolean) || false,
    image: (row.image as string) || "",
  };
}

export function usePromoteursDB(): UsePromoteursDBResult {
  const [promoteurs, setPromoteurs] = useState<Promoteur[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    promoteursApi
      .getAll()
      .then(({ data }) => {
        if (!cancelled) {
          setPromoteurs((data as Record<string, unknown>[]).map(mapRow));
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError((err as { message?: string })?.message ?? "Erreur");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { promoteurs, loading, error };
}

export function usePromoteurByIdDB(id: string | undefined): {
  promoteur: Promoteur | null;
  loading: boolean;
  error: string | null;
} {
  const [promoteur, setPromoteur] = useState<Promoteur | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    let cancelled = false;

    promoteursApi
      .getById(id)
      .then(({ data }) => {
        if (!cancelled) {
          setPromoteur(mapRow(data as Record<string, unknown>));
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError((err as { message?: string })?.message ?? "Erreur");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id]);

  return { promoteur, loading, error };
}
