import type { Response, NextFunction } from "express";
import { prisma } from "../prisma.js";
import { signToken } from "../services/jwt.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Router } from "express";

const router = Router();

// POST /auth/signup
router.post("/signup", async (req, res) => {
  const { email, password, prenom, nom, telephone, role } = req.body as Record<string, string>;
  if (!email || !password || !prenom || !nom || !role) {
    res.status(400).json({ error: "Champs obligatoires manquants" });
    return;
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: "Email déjà utilisé" });
    return;
  }
  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hashed, prenom, nom, telephone, role },
    select: { id: true, email: true, prenom: true, nom: true, role: true, createdAt: true },
  });
  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  res.status(201).json({ token, user });
});

// POST /auth/signin
router.post("/signin", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) {
    res.status(400).json({ error: "Email et mot de passe requis" });
    return;
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ error: "Identifiants invalides" });
    return;
  }
  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  const { password: _pw, resetToken: _rt, resetTokenExp: _rte, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

// POST /auth/signout  (stateless JWT — juste confirmation)
router.post("/signout", (_req, res) => {
  res.json({ success: true });
});

// GET /auth/me
router.get("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, email: true, prenom: true, nom: true, role: true, avatarUrl: true,
              ville: true, bio: true, telephone: true, onboardingDone: true, emailVerified: true,
              referralCount: true, createdAt: true },
  });
  if (!user) { res.status(404).json({ error: "Utilisateur introuvable" }); return; }
  res.json({ user });
});

// PUT /auth/me
router.put("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  const { prenom, nom, telephone, ville, bio, onboardingDone } = req.body as Record<string, string | boolean>;
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { prenom: prenom as string, nom: nom as string, telephone: telephone as string,
            ville: ville as string, bio: bio as string,
            ...(onboardingDone !== undefined && { onboardingDone: onboardingDone as boolean }) },
    select: { id: true, email: true, prenom: true, nom: true, role: true, avatarUrl: true,
              ville: true, bio: true, telephone: true, onboardingDone: true },
  });
  res.json({ user });
});

// POST /auth/reset-password/request
router.post("/reset-password/request", async (req, res) => {
  const { email } = req.body as { email: string };
  const user = await prisma.user.findUnique({ where: { email } });
  // Always return success to prevent email enumeration
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const exp = new Date(Date.now() + 3600 * 1000); // 1h
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExp: exp },
    });
    // Email sent via /email/reset-password route (called separately)
    // Return token only in development
    if (process.env.NODE_ENV !== "production") {
      res.json({ success: true, debug_token: token });
      return;
    }
  }
  res.json({ success: true, message: "Si cet email existe, un lien a été envoyé." });
});

// POST /auth/reset-password/confirm
router.post("/reset-password/confirm", async (req, res) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  if (!token || !newPassword) {
    res.status(400).json({ error: "Token et nouveau mot de passe requis" });
    return;
  }
  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExp: { gt: new Date() } },
  });
  if (!user) {
    res.status(400).json({ error: "Token invalide ou expiré" });
    return;
  }
  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, resetToken: null, resetTokenExp: null },
  });
  res.json({ success: true });
});

// POST /auth/otp/send  (OTP simulé par email — intégrer Resend si besoin)
router.post("/otp/send", async (req, res: Response) => {
  const { email } = req.body as { email: string };
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) { res.status(404).json({ error: "Email introuvable" }); return; }
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const exp = new Date(Date.now() + 10 * 60 * 1000); // 10 min
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: otp, resetTokenExp: exp },
  });
  // TODO: envoyer OTP par email via Resend
  if (process.env.NODE_ENV !== "production") {
    res.json({ success: true, debug_otp: otp });
    return;
  }
  res.json({ success: true });
});

// POST /auth/otp/verify
router.post("/otp/verify", async (req, res: Response) => {
  const { email, token } = req.body as { email: string; token: string };
  const user = await prisma.user.findFirst({
    where: { email, resetToken: token, resetTokenExp: { gt: new Date() } },
  });
  if (!user) { res.status(400).json({ error: "OTP invalide ou expiré" }); return; }
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: null, resetTokenExp: null, emailVerified: true },
  });
  const jwtToken = signToken({ userId: user.id, email: user.email, role: user.role });
  res.json({ token: jwtToken });
});

// Suppress unused import warning
void ((_next: NextFunction) => {});

export default router;
