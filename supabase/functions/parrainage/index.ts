import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// Codes promo valides avec leurs avantages
const PROMO_CODES: Record<string, { discount: string; description: string; type: string; maxUses: number }> = {
  "IMMO2025": { discount: "1 mois offert", description: "Offre de lancement 2025", type: "premium", maxUses: 500 },
  "BIENVENUE": { discount: "Accès Premium 30 jours", description: "Code de bienvenue", type: "premium", maxUses: 1000 },
  "PROMOTEUR25": { discount: "25% sur l'abonnement Pro", description: "Offre promoteur", type: "promoteur", maxUses: 200 },
  "ACQUEREUR10": { discount: "Alertes illimitées 3 mois", description: "Offre acquéreur", type: "acquereur", maxUses: 300 },
};

// Génère un code de parrainage unique
function generateReferralCode(userId: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const prefix = "IMM";
  let code = prefix;
  // Use userId to seed deterministic part
  const seed = userId.replace(/-/g, "").slice(0, 8);
  for (let i = 0; i < 5; i++) {
    const charIndex = parseInt(seed[i] || "0", 16) % chars.length;
    code += chars[charIndex];
  }
  return code;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  try {
    const body = await req.json();
    const { action, userId, code, referralCode } = body;

    // ── Action: validate promo code ──────────────────────────────────────────
    if (action === "validate_code") {
      if (!code) {
        return new Response(
          JSON.stringify({ valid: false, message: "Code requis." }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const upperCode = String(code).toUpperCase().trim();
      const promo = PROMO_CODES[upperCode];

      if (promo) {
        return new Response(
          JSON.stringify({
            valid: true,
            type: "promo",
            code: upperCode,
            discount: promo.discount,
            description: promo.description,
            promoType: promo.type,
            message: `Code valide ! ${promo.discount}`,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check if it's a referral code (format: IMM + 5 chars)
      if (/^IMM[A-Z0-9]{5}$/.test(upperCode)) {
        // Look up the referrer in auth.users metadata
        const { data: users } = await supabase.auth.admin.listUsers();
        const referrer = users?.users?.find(
          (u) => generateReferralCode(u.id) === upperCode
        );

        if (referrer) {
          const referrerName = referrer.user_metadata?.prenom
            ? `${referrer.user_metadata.prenom} ${referrer.user_metadata.nom ?? ""}`.trim()
            : referrer.email;

          return new Response(
            JSON.stringify({
              valid: true,
              type: "referral",
              code: upperCode,
              referrerId: referrer.id,
              referrerName,
              discount: "1 mois Premium offert",
              description: `Parrainé par ${referrerName}`,
              message: `Code de parrainage valide ! Parrainé par ${referrerName}`,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

      return new Response(
        JSON.stringify({ valid: false, message: "Code invalide ou expiré." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Action: get my referral code ─────────────────────────────────────────
    if (action === "get_my_code") {
      if (!userId) {
        return new Response(
          JSON.stringify({ error: "userId requis." }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        );
      }

      const myCode = generateReferralCode(userId);
      const shareUrl = `${req.headers.get("origin") ?? "https://immopromdz.dz"}/inscription?ref=${myCode}`;

      return new Response(
        JSON.stringify({
          code: myCode,
          shareUrl,
          message: "Partagez ce code avec vos amis pour leur offrir 1 mois Premium !",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Action: apply referral (after signup) ────────────────────────────────
    if (action === "apply_referral") {
      if (!userId || !referralCode) {
        return new Response(
          JSON.stringify({ error: "userId et referralCode requis." }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        );
      }

      const upperCode = String(referralCode).toUpperCase().trim();

      // Update new user metadata with referral info
      await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { referral_code_used: upperCode, referral_applied: true },
      });

      // If it's a referral code, reward the referrer too
      if (/^IMM[A-Z0-9]{5}$/.test(upperCode)) {
        const { data: users } = await supabase.auth.admin.listUsers();
        const referrer = users?.users?.find(
          (u) => generateReferralCode(u.id) === upperCode
        );
        if (referrer) {
          const currentCount = (referrer.user_metadata?.referral_count ?? 0) as number;
          await supabase.auth.admin.updateUserById(referrer.id, {
            user_metadata: { referral_count: currentCount + 1 },
          });
        }
      }

      return new Response(
        JSON.stringify({ success: true, message: "Code de parrainage appliqué avec succès !" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Action inconnue." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    );

  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Erreur interne du serveur." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
