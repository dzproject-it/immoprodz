import { useState, useCallback } from "react";

export interface ReservationNote {
  id: string;
  reservationId: string;
  contenu: string;
  createdAt: string;
  updatedAt: string;
  auteur: string;
  priorite: "normale" | "importante" | "urgente";
}

const STORAGE_KEY = "promo_reservation_notes";

function loadNotes(): ReservationNote[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as ReservationNote[];
  } catch {
    return [];
  }
}

function saveNotes(notes: ReservationNote[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch { /* ignore */ }
}

export function useReservationNotes() {
  const [notes, setNotes] = useState<ReservationNote[]>(loadNotes);

  const getNotesForReservation = useCallback(
    (reservationId: string) => notes.filter((n) => n.reservationId === reservationId),
    [notes]
  );

  const addNote = useCallback(
    (reservationId: string, contenu: string, priorite: ReservationNote["priorite"] = "normale") => {
      const newNote: ReservationNote = {
        id: `NOTE-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        reservationId,
        contenu: contenu.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        auteur: "Groupe IMMOTEC",
        priorite,
      };
      const updated = [newNote, ...notes];
      setNotes(updated);
      saveNotes(updated);
      return newNote;
    },
    [notes]
  );

  const updateNote = useCallback(
    (noteId: string, contenu: string, priorite: ReservationNote["priorite"]) => {
      const updated = notes.map((n) =>
        n.id === noteId
          ? { ...n, contenu: contenu.trim(), priorite, updatedAt: new Date().toISOString() }
          : n
      );
      setNotes(updated);
      saveNotes(updated);
    },
    [notes]
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      const updated = notes.filter((n) => n.id !== noteId);
      setNotes(updated);
      saveNotes(updated);
    },
    [notes]
  );

  const countForReservation = useCallback(
    (reservationId: string) => notes.filter((n) => n.reservationId === reservationId).length,
    [notes]
  );

  return { notes, getNotesForReservation, addNote, updateNote, deleteNote, countForReservation };
}
