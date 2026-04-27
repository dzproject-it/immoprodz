import { Server as SocketServer } from "socket.io";
import type { Server as HttpServer } from "http";

let io: SocketServer | null = null;

export function initSocket(httpServer: HttpServer): SocketServer {
  io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.APP_URL ?? "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`[socket] Client connecté: ${socket.id}`);

    socket.on("join:promoteur", (promoteurId: string) => {
      void socket.join(`promoteur:${promoteurId}`);
    });

    socket.on("disconnect", () => {
      console.log(`[socket] Client déconnecté: ${socket.id}`);
    });
  });

  return io;
}

/** Émet un événement vers tous les clients ou une room spécifique */
export function emit(event: string, data: unknown, room?: string): void {
  if (!io) return;
  if (room) {
    io.to(room).emit(event, data);
  } else {
    io.emit(event, data);
  }
}
