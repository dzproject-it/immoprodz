import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
import type { Response } from "express";

const router = Router();
const UPLOADS_DIR = process.env.UPLOADS_DIR ?? "./uploads";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${(req as AuthRequest).user?.userId ?? "unknown"}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Seules les images sont acceptées"));
      return;
    }
    cb(null, true);
  },
});

// POST /avatars (protected)
router.post("/", requireAuth, upload.single("avatar"), async (req: AuthRequest, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "Fichier manquant" }); return; }
  const avatarUrl = `/uploads/${req.file.filename}`;
  await prisma.user.update({
    where: { id: req.user!.userId },
    data: { avatarUrl },
  });
  res.json({ avatarUrl });
});

export default router;
