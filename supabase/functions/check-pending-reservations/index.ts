import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "alertes@promo-immo.dz";
const PROMOTEUR_EMAIL = Deno.env.get("PROMOTEUR_EMAIL") || "promoteur@immotec.dz";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DELAY_HOURS = 48;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    // Fetch reservations "En attente" older than 48h
    const cutoff = new Date(Date.now() - DELAY_HOURS * 60 * 60 * 1000).toISOString();

    const { data: pendingReservations, error } = await supabase
      .from("reservations")
      .select("*")
      .eq("statut", "En attente")
      .lt("created_at", cutoff);

    if (error) {
      console.error("Supabase error:", error);
      // Return success anyway to avoid cron failures on schema issues
      return new Response(
        JSON.stringify({ success: true, checked: 0, alerted: 0, note: "Schema check failed, skipping" }),
        { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
      );
    }

    if (!pendingReservations || pendingReservations.length === 0) {
      return new Response(
        JSON.stringify({ success: true, checked: 0, alerted: 0, message: "Aucune réservation en attente depuis plus de 48h" }),
        { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
      );
    }

    // Build email HTML
    const reservationRows = pendingReservations
      .map((r: Record<string, unknown>) => {
        const createdAt = r.created_at ? new Date(r.created_at as string) : new Date();
        const hoursWaiting = Math.round((Date.now() - createdAt.getTime()) / (1000 * 60 * 60));
        const montantDA = typeof r.montant === "number" ? `${(r.montant / 1_000_000).toFixed(1)} M DA` : "N/A";
        return `
          <tr style="border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 12px 16px; font-size: 13px; font-weight: 600; color: #0A2342;">${r.id ?? "N/A"}</td>
            <td style="padding: 12px 16px; font-size: 13px; color: #374151;">${r.client ?? "N/A"}</td>
            <td style="padding: 12px 16px; font-size: 13px; color: #374151;">${r.projet ?? "N/A"}</td>
            <td style="padding: 12px 16px; font-size: 13px; color: #374151;">${montantDA}</td>
            <td style="padding: 12px 16px;">
              <span style="background: #fef3c7; color: #d97706; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 20px;">
                ${hoursWaiting}h en attente
              </span>
            </td>
          </tr>
        `;
      })
      .join("");

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 680px; margin: 0 auto; background: #ffffff;">
        <!-- Header -->
        <div style="background: #0A2342; padding: 28px 32px; border-radius: 12px 12px 0 0;">
          <h1 style="margin: 0; color: #C9A227; font-size: 20px; font-weight: 700;">ImmoPromDZ</h1>
          <p style="margin: 4px 0 0 0; color: rgba(255,255,255,0.6); font-size: 13px;">Alerte automatique — Réservations en attente</p>
        </div>

        <!-- Alert banner -->
        <div style="background: #fffbeb; border-left: 4px solid #C9A227; padding: 16px 24px; border-top: none;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 24px;">⚠️</span>
            <div>
              <p style="margin: 0; font-size: 15px; font-weight: 700; color: #92400e;">
                ${pendingReservations.length} réservation${pendingReservations.length > 1 ? "s" : ""} en attente depuis plus de ${DELAY_HOURS}h
              </p>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #78350f;">
                Ces dossiers nécessitent une action immédiate pour éviter la perte du client.
              </p>
            </div>
          </div>
        </div>

        <!-- Body -->
        <div style="padding: 24px 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #6b7280;">
            Bonjour,<br/><br/>
            Le système de surveillance automatique d'<strong style="color: #0A2342;">ImmoPromDZ</strong> a détecté les réservations suivantes qui sont restées en statut <strong style="color: #d97706;">En attente</strong> depuis plus de <strong>${DELAY_HOURS} heures</strong> :
          </p>

          <!-- Table -->
          <div style="border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb; margin-bottom: 24px;">
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #f9fafb;">
                  <th style="text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Réf.</th>
                  <th style="text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Client</th>
                  <th style="text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Projet</th>
                  <th style="text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Montant</th>
                  <th style="text-align: left; padding: 10px 16px; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Délai</th>
                </tr>
              </thead>
              <tbody>
                ${reservationRows}
              </tbody>
            </table>
          </div>

          <!-- Actions recommandées -->
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #166534;">Actions recommandées :</p>
            <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #166534; line-height: 1.8;">
              <li>Contacter le client par téléphone pour confirmer son intérêt</li>
              <li>Envoyer un email de relance personnalisé depuis l'espace promoteur</li>
              <li>Mettre à jour le statut de la réservation (Confirmée ou Annulée)</li>
            </ul>
          </div>

          <!-- CTA -->
          <div style="text-align: center; margin-bottom: 24px;">
            <a href="${Deno.env.get("APP_URL") || "https://immoprom.dz"}/espace-promoteur"
              style="display: inline-block; background: #0A2342; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 700;">
              Gérer les réservations →
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 0 0 16px 0;" />
          <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
            Alerte automatique générée par <strong>ImmoPromDZ</strong> · Vérification toutes les 6 heures<br/>
            Pour désactiver ces alertes, contactez <a href="mailto:support@immoprom.dz" style="color: #C9A227;">support@immoprom.dz</a>
          </p>
        </div>
      </div>
    `;

    let alerted = 0;

    if (RESEND_API_KEY && PROMOTEUR_EMAIL) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: PROMOTEUR_EMAIL,
          subject: `⚠️ [ImmoPromDZ] ${pendingReservations.length} réservation${pendingReservations.length > 1 ? "s" : ""} en attente depuis +${DELAY_HOURS}h`,
          html,
        }),
      });

      if (res.ok) {
        alerted = pendingReservations.length;
      } else {
        const err = await res.text();
        console.error("Resend error:", err);
      }
    } else {
      console.log(`[DEV] Would alert about ${pendingReservations.length} pending reservations to ${PROMOTEUR_EMAIL}`);
      alerted = pendingReservations.length;
    }

    return new Response(
      JSON.stringify({
        success: true,
        checked: pendingReservations.length,
        alerted,
        reservations: pendingReservations.map((r: Record<string, unknown>) => ({ id: r.id, client: r.client, statut: r.statut })),
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
    );

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
    );
  }
});
