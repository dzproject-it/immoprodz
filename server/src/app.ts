import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRouter from "./routes/auth.js";
import projetsRouter from "./routes/projets.js";
import promoteursRouter from "./routes/promoteurs.js";
import alertesRouter from "./routes/alertes.js";
import reservationsRouter from "./routes/reservations.js";
import messagesRouter from "./routes/messages.js";
import emailRouter from "./routes/email.js";
import nrcRouter from "./routes/nrc.js";
import parrainageRouter from "./routes/parrainage.js";
import avatarsRouter from "./routes/avatars.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.APP_URL ?? "http://localhost:5173", credentials: true }));
  app.use(express.json());
  app.use("/uploads", express.static(path.join(__dirname, "../../uploads")));

  app.use("/auth", authRouter);
  app.use("/projets", projetsRouter);
  app.use("/promoteurs", promoteursRouter);
  app.use("/alertes", alertesRouter);
  app.use("/reservations", reservationsRouter);
  app.use("/messages", messagesRouter);
  app.use("/email", emailRouter);
  app.use("/verify-nrc", nrcRouter);
  app.use("/parrainage", parrainageRouter);
  app.use("/avatars", avatarsRouter);

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  return app;
}
