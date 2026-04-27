import { useState, useCallback } from "react";

const MAX = 3;

export function useComparer() {
  const [selection, setSelection] = useState<string[]>([]);

  const isSelected = useCallback((id: string) => selection.includes(id), [selection]);

  const toggle = useCallback((id: string) => {
    setSelection((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX) return prev; // max reached
      return [...prev, id];
    });
  }, []);

  const clear = useCallback(() => setSelection([]), []);

  const canAdd = selection.length < MAX;

  return { selection, isSelected, toggle, clear, canAdd };
}
