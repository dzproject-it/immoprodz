import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import { emit } from "../socket.js";
import type { Response } from "express";

const router = Router();

// GET /messages?promoteurId=&limit=
router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { promoteurId, limit = "100" } = req.query as Record<string, string>;
  const messages = await prisma.message.findMany({
    where: { ...(promoteurId && { promoteurId }) },
    include: { projet: { select: { nom: true } } },
    orderBy: { createdAt: "desc" },
    take: parseInt(limit),
  });
  const nbNonLus = messages.filter((m) => !m.lu).length;
  res.json({ messages, nbNonLus });
});

// POST /messages
router.post("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { promoteurId, projetId, clientNom, clientEmail, sujet, message } =
    req.body as Record<string, string>;
  const msg = await prisma.message.create({
    data: { promoteurId, projetId: projetId || null, clientNom, clientEmail, sujet, message },
  });
  emit("message:new", msg, `promoteur:${promoteurId}`);
  res.status(201).json(msg);
});

// PUT /messages/:id/lu
router.put("/:id/lu", requireAuth, async (req: AuthRequest, res: Response) => {
  const msg = await prisma.message.update({ where: { id: req.params.id }, data: { lu: true } });
  res.json(msg);
});

// PUT /messages/lu/all (marquer tous lus)
router.put("/lu/all", requireAuth, async (req: AuthRequest, res: Response) => {
  const { promoteurId } = req.body as { promoteurId: string };
  await prisma.message.updateMany({ where: { promoteurId, lu: false }, data: { lu: true } });
  res.json({ success: true });
});

export default router;
