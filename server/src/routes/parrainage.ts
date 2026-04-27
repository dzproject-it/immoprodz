import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import type { Response } from "express";

const router = Router();

const PROMO_CODES: Record<string, { discount: string; type: string; description: string; promoType: string }> = {
  IMMO2025: { discount: "1 mois offert", type: "premium", description: "1 mois Premium offert", promoType: "acquereur" },
  BIENVENUE: { discount: "30j Premium", type: "premium", description: "Accès Premium 30j", promoType: "acquereur" },
  PROMOTEUR25: { discount: "25%", type: "abonnement", description: "25% sur l'abonnement Pro", promoType: "promoteur" },
  ACQUEREUR10: { discount: "3 mois alertes", type: "alertes", description: "Alertes illimitées 3 mois", promoType: "acquereur" },
};

function generateCode(userId: string): string {
  const hash = userId.replace(/-/g, "").slice(0, 5).toUpperCase();
  return `IMM${hash}`;
}

// POST /parrainage/validate-code
router.post("/validate-code", async (req, res) => {
  const { code } = req.body as { code: string };
  const upper = code?.toUpperCase();

  if (PROMO_CODES[upper]) {
    res.json({ valid: true, type: "promo", code: upper, ...PROMO_CODES[upper] });
    return;
  }

  if (/^IMM[A-Z0-9]{5}$/.test(upper)) {
    // Chercher le parrain
    const users = await prisma.user.findMany({ select: { id: true, prenom: true, nom: true } });
    const referrer = users.find((u) => generateCode(u.id) === upper);
    if (referrer) {
      res.json({
        valid: true, type: "referral", code: upper,
        referrerId: referrer.id,
        referrerName: `${referrer.prenom} ${referrer.nom}`,
        description: "Code parrainage valide",
      });
      return;
    }
  }

  res.json({ valid: false, message: "Code invalide" });
});

// POST /parrainage/my-code (protected)
router.post("/my-code", requireAuth, async (req: AuthRequest, res: Response) => {
  const code = generateCode(req.user!.userId);
  const shareUrl = `${process.env.APP_URL}/inscription?ref=${code}`;
  res.json({ code, shareUrl });
});

// POST /parrainage/apply (protected)
router.post("/apply", requireAuth, async (req: AuthRequest, res: Response) => {
  const { referralCode } = req.body as { referralCode: string };
  const upper = referralCode?.toUpperCase();

  const users = await prisma.user.findMany({ select: { id: true } });
  const referrer = users.find((u) => generateCode(u.id) === upper);

  if (!referrer) { res.status(400).json({ error: "Code parrainage invalide" }); return; }

  await prisma.user.update({
    where: { id: req.user!.userId },
    data: { referralCodeUsed: upper, referralApplied: true },
  });
  await prisma.user.update({
    where: { id: referrer.id },
    data: { referralCount: { increment: 1 } },
  });

  res.json({ success: true });
});

export default router;
