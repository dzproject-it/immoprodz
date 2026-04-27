import { Router } from "express";
import { sendEmail } from "../services/email.js";

const router = Router();
const FROM = process.env.FROM_EMAIL ?? "alertes@promo-immo.dz";
const APP_URL = process.env.APP_URL ?? "http://localhost:5173";

// POST /email/alerte
router.post("/alerte", async (req, res) => {
  try {
    const body = req.body as Record<string, string>;
    let subject = "";
    let html = "";

    switch (body.type) {
      case "baisse_prix":
        subject = `📉 Baisse de prix : ${body.projetNom}`;
        html = `<p>Bonne nouvelle ! Le prix du projet <strong>${body.projetNom}</strong> a baissé de ${body.ancienPrix} à <strong>${body.nouveauPrix} DA</strong>.</p><a href="${body.urlProjet}">Voir le projet</a>`;
        break;
      case "nouvelle_dispo":
        subject = `🏠 Nouvelle disponibilité : ${body.projetNom}`;
        html = `<p>Un bien vient de se libérer dans le projet <strong>${body.projetNom}</strong>.</p><a href="${body.urlProjet}">Voir le projet</a>`;
        break;
      case "avancement_travaux":
        subject = `🏗️ Avancement travaux : ${body.projetNom}`;
        html = `<p>Les travaux du projet <strong>${body.projetNom}</strong> ont atteint <strong>${body.avancement}%</strong>.</p><a href="${body.urlProjet}">Voir le projet</a>`;
        break;
      case "date_livraison":
        subject = `📅 Date de livraison mise à jour : ${body.projetNom}`;
        html = `<p>La date de livraison du projet <strong>${body.projetNom}</strong> est fixée au <strong>${body.dateLivraison}</strong>.</p><a href="${body.urlProjet}">Voir le projet</a>`;
        break;
      case "reply_message":
        subject = `Réponse à votre message : ${body.sujet}`;
        html = `<p>Bonjour ${body.clientNom},</p><p><strong>${body.promoteurNom}</strong> a répondu à votre message :</p><blockquote>${body.reponse}</blockquote><a href="${body.urlProjet ?? APP_URL}">Voir l'espace acquereur</a>`;
        break;
      default:
        res.status(400).json({ error: "Type d'alerte inconnu" });
        return;
    }

    await sendEmail({ from: FROM, to: body.email ?? body.clientEmail, subject, html });
    res.json({ success: true });
  } catch (err) {
    console.error("[email/alerte]", err);
    res.status(500).json({ error: "Erreur envoi email" });
  }
});

// POST /email/reset-password
router.post("/reset-password", async (req, res) => {
  try {
    const { email, token } = req.body as { email: string; token: string };
    const resetUrl = `${APP_URL}/reset-password?token=${token}`;
    await sendEmail({
      from: FROM,
      to: email,
      subject: "Réinitialisation de votre mot de passe",
      html: `<p>Cliquez sur ce lien pour réinitialiser votre mot de passe :</p><a href="${resetUrl}">${resetUrl}</a><p>Ce lien expire dans 1 heure.</p>`,
    });
    res.json({ success: true });
  } catch (err) {
    console.error("[email/reset-password]", err);
    res.status(500).json({ error: "Erreur envoi email" });
  }
});

export default router;
