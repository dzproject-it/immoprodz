import { useState, useEffect, useCallback } from "react";
import { projetsApi } from "@/api/projets";
import type { Projet, Bien } from "@/mocks/projets";

function mapBien(row: Record<string, unknown>): Bien {
  return {
    id: row.id as string,
    type: (row.type as string) || "",
    superficie: (row.superficie as number) || 0,
    prix: (row.prix as number) || 0,
    disponibilite: (row.disponibilite as "Disponible" | "Réservé" | "Vendu") || "Disponible",
    etage: (row.etage as number) || 0,
    reference: (row.reference as string) || "",
  };
}

function mapProjet(row: Record<string, unknown>): Projet {
  return {
    id: row.id as string,
    nom: (row.nom as string) || "",
    wilaya: (row.wilaya as string) || "",
    commune: (row.commune as string) || "",
    type: (row.type as "Résidence" | "Immeuble" | "Lotissement" | "Local commercial") || "Résidence",
    gamme: (row.gamme as "Économique" | "Promotionnel" | "Haut standing") || "Promotionnel",
    avancement: (row.avancement as number) || 0,
    prixMin: (row.prixMin as number) || 0,
    prixMax: (row.prixMax as number) || 0,
    disponibilite: (row.disponibilite as "Disponible" | "Réservé" | "Vendu") || "Disponible",
    image: (row.image as string) || "",
    images: (row.images as string[]) || [],
    description: (row.description as string) || "",
    nbEtages: (row.nbEtages as number) || 0,
    nbAppartements: (row.nbAppartements as number) || 0,
    nbLocaux: (row.nbLocaux as number) || 0,
    nbParkings: (row.nbParkings as number) || 0,
    ascenseur: (row.ascenseur as boolean) || false,
    conformiteCNL: (row.conformiteCnl as boolean) || false,
    conformiteLPA: (row.conformiteLpa as boolean) || false,
    promoteur: (row.promoteurNom as string) || "",
    datelivraison: (row.datelivraison as string) || "",
    lat: (row.lat as number) || 0,
    lng: (row.lng as number) || 0,
    superficie: (row.superficie as number) || 0,
    dateAjout: (row.dateAjout as string) || undefined,
    isNew: (row.isNew as boolean) || false,
    videoUrl: (row.videoUrl as string) || undefined,
    biens: (row.biens as Record<string, unknown>[] | undefined)?.map(mapBien) || [],
  };
}

export function useProjetsDB(): {
  projets: Projet[];
  loading: boolean;
  error: string | null;
} {
  const [projets, setProjets] = useState<Projet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    projetsApi
      .getAll()
      .then(({ data }) => {
        if (!cancelled) {
          setProjets((data as Record<string, unknown>[]).map(mapProjet));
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

  return { projets, loading, error };
}

export function useProjetByIdDB(id: string | undefined): {
  projet: Projet | null;
  loading: boolean;
  error: string | null;
} {
  const [projet, setProjet] = useState<Projet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    let cancelled = false;

    projetsApi
      .getById(id)
      .then(({ data }) => {
        if (!cancelled) {
          setProjet(mapProjet(data as Record<string, unknown>));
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

  return { projet, loading, error };
}
