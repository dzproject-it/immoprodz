import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import type { Response } from "express";

const router = Router();

// GET /alertes (protected)
router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const alertes = await prisma.alerteNotification.findMany({
    where: { userId: req.user!.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json(alertes);
});

// POST /alertes (protected)
router.post("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { projetId, projetNom, types, email, active } = req.body as {
    projetId: string; projetNom: string; types: string[]; email: string; active?: boolean;
  };
  const alerte = await prisma.alerteNotification.create({
    data: { userId: req.user!.userId, projetId, projetNom, types, email, active: active ?? true },
  });
  res.status(201).json(alerte);
});

// PUT /alertes/:id (protected)
router.put("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  const { active, types } = req.body as { active?: boolean; types?: string[] };
  const alerte = await prisma.alerteNotification.updateMany({
    where: { id: req.params.id, userId: req.user!.userId },
    data: { ...(active !== undefined && { active }), ...(types && { types }) },
  });
  res.json(alerte);
});

// DELETE /alertes/:id (protected)
router.delete("/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  await prisma.alerteNotification.deleteMany({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  res.json({ success: true });
});

export default router;
