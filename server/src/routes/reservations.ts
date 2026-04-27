import { Router } from "express";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import { emit } from "../socket.js";
import type { Response } from "express";

const router = Router();

// GET /reservations?promoteurId=&statut=&limit=&offset=
router.get("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { promoteurId, statut, limit = "50", offset = "0" } = req.query as Record<string, string>;
  const reservations = await prisma.reservation.findMany({
    where: {
      ...(promoteurId && { promoteurId }),
      ...(statut && { statut }),
    },
    include: {
      projet: { select: { nom: true, wilaya: true } },
      bien: { select: { type: true, superficie: true, reference: true } },
    },
    orderBy: { createdAt: "desc" },
    take: parseInt(limit),
    skip: parseInt(offset),
  });
  res.json(reservations);
});

// POST /reservations
router.post("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { promoteurId, projetId, bienId, clientNom, clientEmail, clientTelephone, montant, messageClient } =
    req.body as Record<string, string>;

  const reservation = await prisma.reservation.create({
    data: { promoteurId, projetId, bienId: bienId || null,
            clientNom, clientEmail, clientTelephone, montant: montant ? parseInt(montant) : null },
  });

  // Auto-créer message si note fournie
  if (messageClient) {
    await prisma.message.create({
      data: { promoteurId, projetId, clientNom, clientEmail, sujet: "Note de réservation",
              message: messageClient, reservationId: reservation.id },
    });
  }

  // Marquer le bien comme réservé
  if (bienId) {
    await prisma.bien.update({ where: { id: bienId }, data: { disponibilite: "Réservé" } });
  }

  emit("reservation:new", reservation, `promoteur:${promoteurId}`);
  res.status(201).json(reservation);
});

// PUT /reservations/:id/statut
router.put("/:id/statut", requireAuth, async (req: AuthRequest, res: Response) => {
  const { statut } = req.body as { statut: string };
  const reservation = await prisma.reservation.update({
    where: { id: req.params.id },
    data: { statut },
  });

  // Synchroniser la disponibilité du bien
  if (reservation.bienId) {
    if (statut === "Confirmée") {
      await prisma.bien.update({ where: { id: reservation.bienId }, data: { disponibilite: "Vendu" } });
    } else if (statut === "Annulée") {
      await prisma.bien.update({ where: { id: reservation.bienId }, data: { disponibilite: "Disponible" } });
    }
  }

  emit("reservation:updated", reservation, `promoteur:${reservation.promoteurId}`);
  res.json(reservation);
});

export default router;
