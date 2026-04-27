import { Router } from "express";
import { prisma } from "../prisma.js";

const router = Router();

// GET /promoteurs
router.get("/", async (_req, res) => {
  const promoteurs = await prisma.promoteur.findMany({
    orderBy: { nbProjets: "desc" },
  });
  res.json(promoteurs);
});

// GET /promoteurs/:id
router.get("/:id", async (req, res) => {
  const promoteur = await prisma.promoteur.findUnique({
    where: { id: req.params.id },
    include: { projets: true },
  });
  if (!promoteur) { res.status(404).json({ error: "Promoteur introuvable" }); return; }
  res.json(promoteur);
});

export default router;
