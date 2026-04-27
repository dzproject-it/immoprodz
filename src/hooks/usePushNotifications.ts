import { useState, useCallback, useEffect } from "react";

export type PushNotifType = "reservation" | "message" | "paiement" | "document" | "parrainage";

export interface PushNotif {
  id: string;
  type: PushNotifType;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  action?: string;
}

const STORAGE_KEY = "immotec_push_notifs";

function loadFromStorage(): PushNotif[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(notifs: PushNotif[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs.slice(0, 50)));
  } catch {
    // storage unavailable
  }
}

// ─── Singleton store so all hook instances share state ────────────────────────
type Listener = (notifs: PushNotif[]) => void;
let _notifs: PushNotif[] = loadFromStorage();
const _listeners = new Set<Listener>();

function broadcastUpdate() {
  saveToStorage(_notifs);
  _listeners.forEach((l) => l([..._notifs]));
}

export function addPushNotif(type: PushNotifType, title: string, body: string, action?: string) {
  const notif: PushNotif = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type, title, body,
    timestamp: Date.now(),
    read: false,
    action,
  };
  _notifs = [notif, ..._notifs].slice(0, 50);
  broadcastUpdate();

  // Browser push notification
  if ("Notification" in window && Notification.permission === "granted") {
    const icons: Record<PushNotifType, string> = {
      reservation: "🏠", message: "💬", paiement: "💰", document: "📄", parrainage: "🏆",
    };
    try {
      new Notification(`${icons[type]} ${title}`, {
        body,
        icon: "/favicon.ico",
        tag: notif.id,
        silent: false,
      });
    } catch {
      // notification API unavailable
    }
  }

  return notif.id;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function usePushNotifications() {
  const [notifs, setNotifs] = useState<PushNotif[]>([..._notifs]);
  const [permission, setPermission] = useState<"default" | "granted" | "denied">(
    "Notification" in window ? Notification.permission : "denied"
  );

  // Subscribe to singleton store
  useEffect(() => {
    _listeners.add(setNotifs);
    return () => { _listeners.delete(setNotifs); };
  }, []);

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    const result = await Notification.requestPermission() as "default" | "granted" | "denied";
    setPermission(result);
    return result === "granted";
  }, []);

  const sendNotification = useCallback(
    (type: PushNotifType, title: string, body: string, action?: string) => {
      return addPushNotif(type, title, body, action);
    },
    []
  );

  const markRead = useCallback((id: string) => {
    _notifs = _notifs.map((n) => (n.id === id ? { ...n, read: true } : n));
    broadcastUpdate();
  }, []);

  const markAllRead = useCallback(() => {
    _notifs = _notifs.map((n) => ({ ...n, read: true }));
    broadcastUpdate();
  }, []);

  const clearAll = useCallback(() => {
    _notifs = [];
    broadcastUpdate();
  }, []);

  const unreadCount = notifs.filter((n) => !n.read).length;

  return {
    notifs,
    permission,
    unreadCount,
    requestPermission,
    sendNotification,
    markRead,
    markAllRead,
    clearAll,
  };
}
