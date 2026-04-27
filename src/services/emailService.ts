import { api } from "@/api/client";
import { emailApi } from "@/api/email";

export interface AlerteEmailPayload {
  email: string;
  projetNom: string;
  projetId: string;
  typeAlerte: "baisse_prix" | "nouvelle_dispo" | "avancement" | "livraison";
  ancienneValeur?: string | number;
  nouvelleValeur?: string | number;
  lienProjet?: string;
}

export async function envoyerAlerteEmail(payload: AlerteEmailPayload): Promise<boolean> {
  try {
    const typeMap: Record<AlerteEmailPayload["typeAlerte"], string> = {
      baisse_prix: "baisse_prix",
      nouvelle_dispo: "nouvelle_dispo",
      avancement: "avancement_travaux",
      livraison: "date_livraison",
    };

    await emailApi.sendAlerte({
      type: typeMap[payload.typeAlerte] as Parameters<typeof emailApi.sendAlerte>[0]["type"],
      email: payload.email,
      projetNom: payload.projetNom,
      wilaya: "",
      details: payload.lienProjet
        ? `${payload.ancienneValeur ?? ""} → ${payload.nouvelleValeur ?? ""} — ${payload.lienProjet}`
        : undefined,
    });
    return true;
  } catch (err) {
    console.error("Erreur service email:", err);
    return false;
  }
}

export async function verifierEtEnvoyerAlertes(
  projetId: string,
  changements: {
    prixMin?: { ancien: number; nouveau: number };
    disponibilite?: { ancienne: string; nouvelle: string };
    avancement?: { ancien: number; nouveau: number };
    dateLivraison?: { ancienne: string; nouvelle: string };
  }
): Promise<void> {
  try {
    const { data: alertes } = await api.get<{ projetId: string; email: string; projetNom: string; types: string[]; active: boolean }[]>(
      `/alertes?projetId=${projetId}`
    );

    if (!alertes) return;

    for (const alerte of alertes) {
      if (!alerte.active) continue;
      const types: string[] = alerte.types ?? [];

      if (types.includes("baisse_prix") && changements.prixMin) {
        const { ancien, nouveau } = changements.prixMin;
        if (nouveau < ancien) {
          await envoyerAlerteEmail({
            email: alerte.email,
            projetNom: alerte.projetNom,
            projetId,
            typeAlerte: "baisse_prix",
            ancienneValeur: ancien,
            nouvelleValeur: nouveau,
            lienProjet: `${window.location.origin}/projet/${projetId}`,
          });
        }
      }

      if (types.includes("nouvelle_dispo") && changements.disponibilite) {
        const { ancienne, nouvelle } = changements.disponibilite;
        if (ancienne !== "Disponible" && nouvelle === "Disponible") {
          await envoyerAlerteEmail({
            email: alerte.email,
            projetNom: alerte.projetNom,
            projetId,
            typeAlerte: "nouvelle_dispo",
            lienProjet: `${window.location.origin}/projet/${projetId}`,
          });
        }
      }

      if (types.includes("avancement") && changements.avancement) {
        const { ancien, nouveau } = changements.avancement;
        if (nouveau > ancien) {
          await envoyerAlerteEmail({
            email: alerte.email,
            projetNom: alerte.projetNom,
            projetId,
            typeAlerte: "avancement",
            ancienneValeur: `${ancien}%`,
            nouvelleValeur: `${nouveau}%`,
            lienProjet: `${window.location.origin}/projet/${projetId}`,
          });
        }
      }

      if (types.includes("livraison") && changements.dateLivraison) {
        const { ancienne, nouvelle } = changements.dateLivraison;
        if (ancienne !== nouvelle) {
          await envoyerAlerteEmail({
            email: alerte.email,
            projetNom: alerte.projetNom,
            projetId,
            typeAlerte: "livraison",
            ancienneValeur: ancienne,
            nouvelleValeur: nouvelle,
            lienProjet: `${window.location.origin}/projet/${projetId}`,
          });
        }
      }
    }
  } catch (err) {
    console.error("Erreur vérification alertes:", err);
  }
}

export async function sendNouveauMessage(
  _data: Record<string, unknown>,
  _to: string
): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function sendBaissePrix(
  _data: Record<string, unknown>,
  _to: string
): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function sendRappelPaiement(
  _data: Record<string, unknown>,
  _to: string
): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function sendRappelRendezVous(
  _data: Record<string, unknown>,
  _to: string
): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function sendConfirmationReservation(
  _data: Record<string, unknown>,
  _to: string
): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}
