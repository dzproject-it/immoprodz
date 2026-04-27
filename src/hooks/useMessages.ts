import { useState, useEffect, useCallback } from "react";
import { messagesApi } from "@/api/messages";
import { socket } from "@/api/socket";
import { messages as mockMessages, type Message } from "@/mocks/dashboard";
import { pushToast } from "@/components/base/RealtimeToast";

const DEFAULT_PROMOTEUR_ID = "p1";

function mapDBMessage(m: Record<string, unknown>): Message {
  return {
    id: String(m.id ?? ""),
    client: String(m.clientNom ?? m.client ?? ""),
    email: String(m.clientEmail ?? m.email ?? ""),
    sujet: String(m.sujet ?? ""),
    message: String(m.message ?? ""),
    date: String(m.createdAt ?? m.date ?? "").slice(0, 10),
    lu: Boolean(m.lu ?? false),
  };
}

export function useMessages(promoteurId = DEFAULT_PROMOTEUR_ID) {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await messagesApi.getAll({ promoteurId, limit: 100 });
      const { messages: rows } = data as { messages: Record<string, unknown>[]; nbNonLus: number };
      if (rows?.length > 0) {
        setMessages(rows.map(mapDBMessage));
      }
    } catch (e) {
      console.warn("Messages API unavailable, using mocks:", e);
      setError("Données locales utilisées");
    } finally {
      setLoading(false);
    }
  }, [promoteurId]);

  useEffect(() => {
    fetchMessages();

    const handleNew = (m: Record<string, unknown>) => {
      pushToast({
        type: "message",
        title: "Nouveau message",
        body: `${String(m.clientNom ?? "Client")} : ${String(m.sujet ?? "").slice(0, 60)}`,
      });
      fetchMessages();
    };

    socket.on("message:new", handleNew);
    return () => { socket.off("message:new", handleNew); };
  }, [fetchMessages]);

  const marquerLu = useCallback(async (id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, lu: true } : m)));
    try {
      await messagesApi.markLu(id);
    } catch (e) {
      console.warn("Erreur marquage lu:", e);
    }
  }, []);

  const marquerTousLus = useCallback(async () => {
    setMessages((prev) => prev.map((m) => ({ ...m, lu: true })));
    try {
      await messagesApi.markAllLu(promoteurId);
    } catch (e) {
      console.warn("Erreur marquage tous lus:", e);
    }
  }, [promoteurId]);

  const nbNonLus = messages.filter((m) => !m.lu).length;

  return {
    messages,
    loading,
    error,
    fromSupabase: true,
    nbNonLus,
    marquerLu,
    marquerTousLus,
    refetch: fetchMessages,
  };
}
