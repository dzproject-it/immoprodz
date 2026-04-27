import "dotenv/config";
import http from "http";
import { createApp } from "./app.js";
import { initSocket } from "./socket.js";
import { startCronJobs } from "./services/cron.js";
import { prisma } from "./prisma.js";

const PORT = parseInt(process.env.PORT ?? "3001");

async function main() {
  const app = createApp();
  const server = http.createServer(app);
  initSocket(server);
  startCronJobs();

  server.listen(PORT, () => {
    console.log(`🚀 API ImmoPromDZ en écoute sur http://localhost:${PORT}`);
  });

  // Graceful shutdown
  process.on("SIGTERM", async () => {
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  });
}

main().catch((err) => {
  console.error("Erreur démarrage:", err);
  process.exit(1);
});
