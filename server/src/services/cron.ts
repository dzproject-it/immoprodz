import cron from "node-cron";
import { prisma } from "../prisma.js";
import { sendEmail } from "./email.js";

const FROM = process.env.FROM_EMAIL ?? "alertes@promo-immo.dz";
const PROMOTEUR_EMAIL = process.env.PROMOTEUR_EMAIL ?? "";
const APP_URL = process.env.APP_URL ?? "http://localhost:5173";

export function startCronJobs(): void {
  // Vérifier réservations en attente toutes les 6h
  cron.schedule("0 */6 * * *", async () => {
    try {
      const cutoff = new Date(Date.now() - 48 * 3600 * 1000);
      const pending = await prisma.reservation.findMany({
        where: { statut: "En attente", createdAt: { lt: cutoff } },
        include: { projet: { select: { nom: true } } },
      });
      if (pending.length === 0 || !PROMOTEUR_EMAIL) return;

      const rows = pending.map((r) =>
        `<tr><td>${r.id.slice(0, 8)}</td><td>${r.clientNom}</td><td>${r.projet?.nom ?? ""}</td><td>${r.montant ?? "—"} DA</td></tr>`
      ).join("");

      await sendEmail({
        from: FROM,
        to: PROMOTEUR_EMAIL,
        subject: `⚠️ ${pending.length} réservation(s) en attente depuis +48h`,
        html: `
          <h2>Réservations en attente</h2>
          <table border="1" cellpadding="8">
            <thead><tr><th>ID</th><th>Client</th><th>Projet</th><th>Montant</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          <p><a href="${APP_URL}/espace-promoteur">Gérer les réservations</a></p>
        `,
      });
      console.log(`[cron] Alerte envoyée : ${pending.length} réservations en attente`);
    } catch (err) {
      console.error("[cron] Erreur check-pending-reservations:", err);
    }
  });
}
