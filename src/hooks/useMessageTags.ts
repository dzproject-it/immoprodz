import { useState, useCallback } from "react";

export type TagId = "urgent" | "visite" | "financement" | "document" | "info" | "suivi";

export interface TagDef {
  id: TagId;
  label: string;
  color: string;
  bg: string;
  icon: string;
}

export const ALL_TAGS: TagDef[] = [
  { id: "urgent",     label: "Urgent",      color: "text-rose-600",   bg: "bg-rose-50 border-rose-200",   icon: "ri-alarm-warning-line" },
  { id: "visite",     label: "Visite",      color: "text-[#0A2342]",  bg: "bg-[#0A2342]/8 border-[#0A2342]/20", icon: "ri-eye-line" },
  { id: "financement",label: "Financement", color: "text-emerald-700",bg: "bg-emerald-50 border-emerald-200", icon: "ri-bank-line" },
  { id: "document",   label: "Document",    color: "text-amber-700",  bg: "bg-amber-50 border-amber-200",  icon: "ri-file-text-line" },
  { id: "info",       label: "Info",        color: "text-gray-600",   bg: "bg-gray-100 border-gray-200",   icon: "ri-information-line" },
  { id: "suivi",      label: "Suivi",       color: "text-violet-700", bg: "bg-violet-50 border-violet-200",icon: "ri-refresh-line" },
];

const STORAGE_KEY = "promo_message_tags";

function loadTags(): Record<string, TagId[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, TagId[]>) : {};
  } catch {
    return {};
  }
}

function saveTags(tags: Record<string, TagId[]>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tags));
  } catch {
    // ignore
  }
}

export function useMessageTags() {
  const [tagMap, setTagMap] = useState<Record<string, TagId[]>>(loadTags);

  const getTagsForMessage = useCallback(
    (messageId: string): TagId[] => tagMap[messageId] ?? [],
    [tagMap]
  );

  const toggleTag = useCallback((messageId: string, tagId: TagId) => {
    setTagMap((prev) => {
      const current = prev[messageId] ?? [];
      const updated = current.includes(tagId)
        ? current.filter((t) => t !== tagId)
        : [...current, tagId];
      const next = { ...prev, [messageId]: updated };
      saveTags(next);
      return next;
    });
  }, []);

  const clearTags = useCallback((messageId: string) => {
    setTagMap((prev) => {
      const next = { ...prev };
      delete next[messageId];
      saveTags(next);
      return next;
    });
  }, []);

  const getMessagesWithTag = useCallback(
    (tagId: TagId): string[] =>
      Object.entries(tagMap)
        .filter(([, tags]) => tags.includes(tagId))
        .map(([id]) => id),
    [tagMap]
  );

  return { tagMap, getTagsForMessage, toggleTag, clearTags, getMessagesWithTag };
}
