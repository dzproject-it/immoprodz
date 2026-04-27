import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

interface ReservationPayload {
  action: "create_reservation";
  promoteur_id: string;
  projet_id: string;
  bien_id: string;
  client_nom: string;
  client_email: string;
  client_telephone: string;
  montant: number;
  message_client?: string;
}

interface MessagePayload {
  action: "send_message";
  promoteur_id: string;
  client_nom: string;
  client_email: string;
  sujet: string;
  message: string;
  projet_id?: string;
}

interface StatusPayload {
  action: "update_reservation_status";
  reservation_id: string;
  statut: "En attente" | "Confirmée" | "Annulée";
  promoteur_id: string;
}

interface GetPayload {
  action: "get_reservations" | "get_messages";
  promoteur_id: string;
  statut?: string;
  limit?: number;
  offset?: number;
}

type Payload = ReservationPayload | MessagePayload | StatusPayload | GetPayload;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload: Payload = await req.json();

    // ─── CREATE RESERVATION ──────────────────────────────────────────────
    if (payload.action === "create_reservation") {
      const p = payload as ReservationPayload;

      // 1. Insert reservation
      const { data: reservation, error: resError } = await supabase
        .from("reservations")
        .insert({
          promoteur_id: p.promoteur_id,
          projet_id: p.projet_id,
          bien_id: p.bien_id,
          client_nom: p.client_nom,
          client_email: p.client_email,
          client_telephone: p.client_telephone,
          montant: p.montant,
          statut: "En attente",
          date_reservation: new Date().toISOString(),
        })
        .select()
        .maybeSingle();

      if (resError) {
        return new Response(
          JSON.stringify({ success: false, error: resError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // 2. Auto-create a message if client left a note
      if (p.message_client && p.message_client.trim()) {
        await supabase.from("messages").insert({
          promoteur_id: p.promoteur_id,
          projet_id: p.projet_id,
          client_nom: p.client_nom,
          client_email: p.client_email,
          sujet: `Réservation — ${p.client_nom}`,
          message: p.message_client,
          lu: false,
          date_message: new Date().toISOString(),
          reservation_id: reservation?.id ?? null,
        });
      }

      // 3. Update bien disponibilite to "Réservé"
      await supabase
        .from("biens")
        .update({ disponibilite: "Réservé" })
        .eq("id", p.bien_id);

      return new Response(
        JSON.stringify({ success: true, reservation }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── SEND MESSAGE ────────────────────────────────────────────────────
    if (payload.action === "send_message") {
      const p = payload as MessagePayload;

      const { data: message, error: msgError } = await supabase
        .from("messages")
        .insert({
          promoteur_id: p.promoteur_id,
          projet_id: p.projet_id ?? null,
          client_nom: p.client_nom,
          client_email: p.client_email,
          sujet: p.sujet,
          message: p.message,
          lu: false,
          date_message: new Date().toISOString(),
        })
        .select()
        .maybeSingle();

      if (msgError) {
        return new Response(
          JSON.stringify({ success: false, error: msgError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── UPDATE RESERVATION STATUS ───────────────────────────────────────
    if (payload.action === "update_reservation_status") {
      const p = payload as StatusPayload;

      const { data: updated, error: updateError } = await supabase
        .from("reservations")
        .update({ statut: p.statut, updated_at: new Date().toISOString() })
        .eq("id", p.reservation_id)
        .eq("promoteur_id", p.promoteur_id)
        .select()
        .maybeSingle();

      if (updateError) {
        return new Response(
          JSON.stringify({ success: false, error: updateError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // If confirmed → update bien to "Vendu"
      if (p.statut === "Confirmée" && updated?.bien_id) {
        await supabase
          .from("biens")
          .update({ disponibilite: "Vendu" })
          .eq("id", updated.bien_id);
      }

      // If cancelled → restore bien to "Disponible"
      if (p.statut === "Annulée" && updated?.bien_id) {
        await supabase
          .from("biens")
          .update({ disponibilite: "Disponible" })
          .eq("id", updated.bien_id);
      }

      return new Response(
        JSON.stringify({ success: true, reservation: updated }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── GET RESERVATIONS ────────────────────────────────────────────────
    if (payload.action === "get_reservations") {
      const p = payload as GetPayload;
      let query = supabase
        .from("reservations")
        .select("*, projets(nom, wilaya), biens(type, superficie, reference)")
        .eq("promoteur_id", p.promoteur_id)
        .order("date_reservation", { ascending: false })
        .limit(p.limit ?? 50);

      if (p.statut && p.statut !== "Tous") {
        query = query.eq("statut", p.statut);
      }
      if (p.offset) {
        query = query.range(p.offset, (p.offset ?? 0) + (p.limit ?? 50) - 1);
      }

      const { data, error } = await query;

      if (error) {
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, reservations: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ─── GET MESSAGES ────────────────────────────────────────────────────
    if (payload.action === "get_messages") {
      const p = payload as GetPayload;
      const { data, error } = await supabase
        .from("messages")
        .select("*, projets(nom)")
        .eq("promoteur_id", p.promoteur_id)
        .order("date_message", { ascending: false })
        .limit(p.limit ?? 50);

      if (error) {
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Count unread
      const nbNonLus = (data ?? []).filter((m: { lu: boolean }) => !m.lu).length;

      return new Response(
        JSON.stringify({ success: true, messages: data, nbNonLus }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Unknown action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
