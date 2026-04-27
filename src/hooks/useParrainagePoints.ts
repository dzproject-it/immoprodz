import { useState, useEffect, useCallback } from "react";
import { addPushNotif } from "@/hooks/usePushNotifications";

export type TransactionType = "parrainage" | "bonus" | "depense" | "conversion";

export interface Transaction {
  id: string;
  type: TransactionType;
  label: string;
  points: number;
  date: string;
  filleulId?: string;
  filleulNom?: string;
  recompenseId?: string;
  recompenseLabel?: string;
}

const STORAGE_KEY = "immotec_points_wallet";
const TX_KEY = "immotec_points_transactions";

interface StoredWallet {
  solde: number;
  totalGagne: number;
  totalDepense: number;
  lastUpdated: number;
}

function loadWallet(): StoredWallet {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { solde: 0, totalGagne: 0, totalDepense: 0, lastUpdated: 0 };
  } catch {
    return { solde: 0, totalGagne: 0, totalDepense: 0, lastUpdated: 0 };
  }
}

function saveWallet(w: StoredWallet) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(w)); } catch { /* ignore */ }
}

function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTransactions(txs: Transaction[]) {
  try { localStorage.setItem(TX_KEY, JSON.stringify(txs.slice(0, 100))); } catch { /* ignore */ }
}

// ─── Mock transactions for demo ──────────────────────────────────────────────
const MOCK_TRANSACTIONS: Transaction[] = [
  { id: "tx1", type: "parrainage", label: "Parrainage de Karim Benali", points: 500, date: "2025-01-15", filleulId: "f1", filleulNom: "Karim Benali" },
  { id: "tx2", type: "parrainage", label: "Parrainage de Samira Hadj", points: 500, date: "2025-01-22", filleulId: "f2", filleulNom: "Samira Hadj" },
  { id: "tx3", type: "bonus", label: "Bonus niveau Argent atteint", points: 1000, date: "2025-02-01" },
  { id: "tx4", type: "parrainage", label: "Parrainage de Yacine Meziane", points: 500, date: "2025-02-03", filleulId: "f3", filleulNom: "Yacine Meziane" },
  { id: "tx5", type: "bonus", label: "Bonus 3 filleuls actifs", points: 750, date: "2025-02-05" },
  { id: "tx6", type: "parrainage", label: "Parrainage de Rachid Amrani", points: 500, date: "2025-03-01", filleulId: "f5", filleulNom: "Rachid Amrani" },
  { id: "tx7", type: "depense", label: "Conversion 1 mois Premium", points: -2000, date: "2025-02-10", recompenseId: "r3", recompenseLabel: "1 mois Premium" },
];

const POINTS_PAR_PARRAINAGE = 500;
const BONUS_NIVEAU: Record<string, number> = {
  Bronze: 0,
  Argent: 1000,
  Or: 2500,
  Platine: 5000,
};

export function useParrainagePoints(userId?: string) {
  const [wallet, setWallet] = useState<StoredWallet>(loadWallet());
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedTxs = loadTransactions();
    const txs = storedTxs.length > 0 ? storedTxs : MOCK_TRANSACTIONS;
    setTransactions(txs);

    const storedWallet = loadWallet();
    if (storedWallet.lastUpdated === 0) {
      // Initialize from mock data
      const totalGagne = txs.filter((t) => t.points > 0).reduce((s, t) => s + t.points, 0);
      const totalDepense = Math.abs(txs.filter((t) => t.points < 0).reduce((s, t) => s + t.points, 0));
      const newWallet = { solde: totalGagne - totalDepense, totalGagne, totalDepense, lastUpdated: Date.now() };
      setWallet(newWallet);
      saveWallet(newWallet);
    } else {
      setWallet(storedWallet);
    }
    setLoading(false);
  }, [userId]);

  const addPoints = useCallback((amount: number, label: string, type: TransactionType, extra?: Partial<Transaction>) => {
    const tx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      label,
      points: amount,
      date: new Date().toISOString().split("T")[0],
      ...extra,
    };

    setTransactions((prev) => {
      const updated = [tx, ...prev];
      saveTransactions(updated);
      return updated;
    });

    setWallet((prev) => {
      const updated = {
        solde: prev.solde + amount,
        totalGagne: amount > 0 ? prev.totalGagne + amount : prev.totalGagne,
        totalDepense: amount < 0 ? prev.totalDepense + Math.abs(amount) : prev.totalDepense,
        lastUpdated: Date.now(),
      };
      saveWallet(updated);
      return updated;
    });
  }, []);

  const creditParrainage = useCallback((filleulId: string, filleulNom: string) => {
    addPoints(POINTS_PAR_PARRAINAGE, `Parrainage de ${filleulNom}`, "parrainage", { filleulId, filleulNom });
    addPushNotif(
      "parrainage",
      "Points crédités !",
      `+${POINTS_PAR_PARRAINAGE} pts pour le parrainage de ${filleulNom}`,
      "/mon-solde"
    );
  }, [addPoints]);

  const creditNiveauBonus = useCallback((niveau: string) => {
    const bonus = BONUS_NIVEAU[niveau] ?? 0;
    if (bonus > 0) {
      addPoints(bonus, `Bonus niveau ${niveau} atteint`, "bonus");
      addPushNotif(
        "parrainage",
        `Niveau ${niveau} atteint ! 🏆`,
        `Félicitations ! Vous avez gagné +${bonus} pts de bonus de niveau`,
        "/mon-solde"
      );
    }
  }, [addPoints]);

  const depenserPoints = useCallback((amount: number, recompenseLabel: string, recompenseId: string) => {
    if (wallet.solde < amount) return false;
    addPoints(-amount, `Conversion ${recompenseLabel}`, "depense", { recompenseId, recompenseLabel });
    addPushNotif(
      "parrainage",
      "Récompense échangée !",
      `Vous avez échangé ${amount} pts contre : ${recompenseLabel}`,
      "/mon-solde"
    );
    return true;
  }, [addPoints, wallet.solde]);

  const getTransactionsByType = useCallback((type?: TransactionType) => {
    return type ? transactions.filter((t) => t.type === type) : transactions;
  }, [transactions]);

  return {
    solde: wallet.solde,
    totalGagne: wallet.totalGagne,
    totalDepense: wallet.totalDepense,
    transactions,
    loading,
    addPoints,
    creditParrainage,
    creditNiveauBonus,
    depenserPoints,
    getTransactionsByType,
  };
}
