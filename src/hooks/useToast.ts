import { useState, useCallback, useRef } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

let globalAddToast: ((toast: Omit<Toast, "id">) => void) | null = null;

export function setGlobalToastHandler(fn: (toast: Omit<Toast, "id">) => void) {
  globalAddToast = fn;
}

export function toast(message: string, type: ToastType = "success", duration = 3000) {
  if (globalAddToast) {
    globalAddToast({ message, type, duration });
  }
}

export function useToastState() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const addToast = useCallback((t: Omit<Toast, "id">) => {
    const id = `toast-${++counter.current}`;
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, t.duration ?? 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}
