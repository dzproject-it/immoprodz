import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "alertes@promo-immo.dz";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const body = await req.json();
    const { type, email, projetNom, ancienPrix, nouveauPrix, avancement, dateLivraison, urlProjet } = body;

    // ── Reply message type ──────────────────────────────────────────────
    if (type === "reply_message") {
      const { clientNom, clientEmail, sujet, reponse, promoteurNom } = body;

      const subject = `RE: ${sujet} — ${promoteurNom || "Groupe IMMOTEC"}`;
      const html = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <!-- Header -->
          <div style="background: #0A2342; padding: 28px 32px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; color: #C9A227; font-size: 20px; font-weight: 700; letter-spacing: -0.3px;">
              ImmoPromDZ
            </h1>
            <p style="margin: 4px 0 0 0; color: rgba(255,255,255,0.6); font-size: 13px;">
              Espace Promoteur — Réponse à votre message
            </p>
          </div>

          <!-- Body -->
          <div style="padding: 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px;">Bonjour <strong style="color: #0A2342;">${clientNom}</strong>,</p>
            <p style="margin: 0 0 24px 0; color: #6b7280; font-size: 14px;">
              ${promoteurNom || "Groupe IMMOTEC"} a répondu à votre message concernant :
            </p>

            <!-- Original subject -->
            <div style="background: #f9fafb; border-left: 3px solid #C9A227; padding: 12px 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 13px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Sujet</p>
              <p style="margin: 4px 0 0 0; font-size: 14px; font-weight: 600; color: #0A2342;">${sujet}</p>
            </div>

            <!-- Reply content -->
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 20px; margin-bottom: 28px;">
              <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 700; color: #C9A227; text-transform: uppercase; letter-spacing: 0.5px;">
                Réponse du promoteur
              </p>
              <p style="margin: 0; font-size: 15px; color: #1f2937; line-height: 1.7; white-space: pre-wrap;">${reponse}</p>
            </div>

            <!-- CTA -->
            <div style="text-align: center; margin-bottom: 28px;">
              <a href="${urlProjet || "https://immoprom.dz/espace-acquereur"}"
                style="display: inline-block; background: #0A2342; color: #ffffff; padding: 13px 28px; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 600;">
                Accéder à mon espace acquéreur
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 0 0 20px 0;" />
            <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
              Ce message a été envoyé par <strong>${promoteurNom || "Groupe IMMOTEC"}</strong> via ImmoPromDZ.<br/>
              Pour toute question, contactez-nous à <a href="mailto:promoteur@immotec.dz" style="color: #C9A227;">promoteur@immotec.dz</a>
            </p>
          </div>
        </div>
      `;

      if (RESEND_API_KEY) {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: clientEmail,
            subject,
            html,
          }),
        });
        if (!res.ok) {
          const err = await res.text();
          throw new Error(`Resend error: ${err}`);
        }
      } else {
        // Dev mode: log instead of sending
        console.log(`[DEV] Email reply to ${clientEmail}: ${subject}`);
      }

      return new Response(
        JSON.stringify({ success: true, message: "Réponse envoyée par email" }),
        { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
      );
    }

    // ── Existing alert types ────────────────────────────────────────────
    let subject = "";
    let html = "";

    switch (type) {
      case "baisse_prix":
        subject = `🔥 Baisse de prix sur ${projetNom}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #d97706;">Baisse de prix détectée !</h2>
            <p>Le projet <strong>${projetNom}</strong> vient de baisser de prix :</p>
            <div style="background: #fef3c7; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0; text-decoration: line-through; color: #9ca3af;">Ancien prix : ${ancienPrix} DA</p>
              <p style="margin: 8px 0 0 0; font-size: 20px; font-weight: bold; color: #d97706;">Nouveau prix : ${nouveauPrix} DA</p>
            </div>
            ${urlProjet ? `<a href="${urlProjet}" style="display: inline-block; background: #d97706; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Voir le projet</a>` : ""}
          </div>
        `;
        break;

      case "nouvelle_dispo":
        subject = `✅ Nouvelle disponibilité sur ${projetNom}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #059669;">Nouveaux biens disponibles !</h2>
            <p>De nouveaux biens sont disponibles dans le projet <strong>${projetNom}</strong>.</p>
            <p>Ne ratez pas cette opportunité, les biens partent vite !</p>
            ${urlProjet ? `<a href="${urlProjet}" style="display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Voir les biens disponibles</a>` : ""}
          </div>
        `;
        break;

      case "avancement_travaux":
        subject = `🏗️ Avancement des travaux - ${projetNom}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0A2342;">Mise à jour des travaux</h2>
            <p>Le projet <strong>${projetNom}</strong> a progressé :</p>
            <div style="background: #eff6ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0; font-size: 24px; font-weight: bold; color: #0A2342;">${avancement}%</p>
              <p style="margin: 4px 0 0 0; color: #6b7280;">des travaux sont terminés</p>
            </div>
            ${urlProjet ? `<a href="${urlProjet}" style="display: inline-block; background: #0A2342; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Suivre le projet</a>` : ""}
          </div>
        `;
        break;

      case "date_livraison":
        subject = `📅 Date de livraison mise à jour - ${projetNom}`;
        html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #C9A227;">Nouvelle date de livraison</h2>
            <p>Le projet <strong>${projetNom}</strong> a une nouvelle date de livraison :</p>
            <div style="background: #fffbeb; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0; font-size: 20px; font-weight: bold; color: #C9A227;">${dateLivraison}</p>
            </div>
            ${urlProjet ? `<a href="${urlProjet}" style="display: inline-block; background: #C9A227; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Voir le projet</a>` : ""}
          </div>
        `;
        break;

      default:
        subject = `Alerte immobilière - ${projetNom}`;
        html = `<p>Une alerte a été déclenchée pour le projet <strong>${projetNom}</strong>.</p>`;
    }

    if (RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from: FROM_EMAIL, to: email, subject, html }),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Resend error: ${err}`);
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: "Alerte envoyée" }),
      { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
    );
  }
});
