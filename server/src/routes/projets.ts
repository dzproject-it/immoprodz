import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import type { Response } from "express";

const router = Router();

// GET /projets
router.get("/", async (_req, res) => {
  const projets = await prisma.projet.findMany({
    orderBy: { createdAt: "desc" },
    include: { biens: true },
  });
  res.json(projets);
});

// GET /projets/:id
router.get("/:id", async (req, res) => {
  const projet = await prisma.projet.findUnique({
    where: { id: req.params.id },
    include: { biens: { orderBy: { etage: "asc" } } },
  });
  if (!projet) { res.status(404).json({ error: "Projet introuvable" }); return; }
  res.json(projet);
});

// GET /projets/:id/biens
router.get("/:id/biens", async (req, res) => {
  const biens = await prisma.bien.findMany({
    where: { projetId: req.params.id },
    orderBy: { etage: "asc" },
  });
  res.json(biens);
});

// GET /favoris (protected)
router.get("/favoris/me", requireAuth, async (req: AuthRequest, res: Response) => {
  const favoris = await prisma.favori.findMany({
    where: { userId: req.user!.userId },
    select: { projetId: true, createdAt: true },
  });
  res.json(favoris.map((f) => f.projetId));
});

// POST /projets/favoris/:projetId (protected)
router.post("/favoris/:projetId", requireAuth, async (req: AuthRequest, res: Response) => {
  await prisma.favori.upsert({
    where: { userId_projetId: { userId: req.user!.userId, projetId: req.params.projetId } },
    create: { userId: req.user!.userId, projetId: req.params.projetId },
    update: {},
  });
  res.status(201).json({ success: true });
});

// DELETE /projets/favoris/:projetId (protected)
router.delete("/favoris/:projetId", requireAuth, async (req: AuthRequest, res: Response) => {
  await prisma.favori.deleteMany({
    where: { userId: req.user!.userId, projetId: req.params.projetId },
  });
  res.json({ success: true });
});

// DELETE /projets/favoris (protected) — vider tous
router.delete("/favoris", requireAuth, async (req: AuthRequest, res: Response) => {
  await prisma.favori.deleteMany({ where: { userId: req.user!.userId } });
  res.json({ success: true });
});

export default router;
