import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { reservationsApi } from "@/api/reservations";
import { messagesApi } from "@/api/messages";
import { socket } from "@/api/socket";
import { useSyncReservationsMessages } from "@/hooks/useSyncReservationsMessages";
import { pushToast } from "@/components/base/RealtimeToast";

interface ReservationRow {
  id: string;
  client: string;
  client_nom?: string;
  client_email?: string;
  telephone?: string;
  client_telephone?: string;
  projet: string;
  bien: string;
  date: string;
  date_reservation?: string;
  statut: "En attente" | "Confirmée" | "Annulée";
  montant: number;
  projet_id?: string;
}

interface MessageRow {
  id: string;
  client: string;
  client_nom?: string;
  email?: string;
  client_email?: string;
  sujet: string;
  message: string;
  date: string;
  date_message?: string;
  lu: boolean;
  projet_id?: string;
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(1)} M DA`;
}

const STATUT_CFG: Record<string, { bg: string; text: string; icon: string }> = {
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line" },
};

// ─── Reservations Tab ─────────────────────────────────────────────────────────
function ReservationsTab({ clientNom }: { clientNom: string }) {
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { sendMessage } = useSyncReservationsMessages();
  const [contactingId, setContactingId] = useState<string | null>(null);
  const [contactMsg, setContactMsg] = useState("");
  const [sent, setSent] = useState<Set<string>>(new Set());

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reservationsApi.getAll({ limit: 50 });
      const rows = data as ReservationRow[];
      if (rows && rows.length > 0) {
        const firstName = clientNom.split(" ")[0].toLowerCase();
        const filtered = rows.filter((r) => {
          const name = (r.client ?? r.client_nom ?? "").toLowerCase();
          return name.includes(firstName);
        });
        setReservations(filtered.length > 0 ? filtered : rows.slice(0, 3));
      }
    } catch (e) {
      console.warn("Erreur chargement réservations:", e);
    } finally {
      setLoading(false);
    }
  }, [clientNom]);

  useEffect(() => {
    fetchReservations();

    const refresh = () => { void fetchReservations(); };
    socket.on("reservation:new", refresh);
    socket.on("reservation:updated", refresh);
    return () => {
      socket.off("reservation:new", refresh);
      socket.off("reservation:updated", refresh);
    };
  }, [fetchReservations]);

  const handleContact = async (r: ReservationRow) => {
    if (!contactMsg.trim()) return;
    const result = await sendMessage({
      promoteurId: "p1",
      clientNom: r.client ?? r.client_nom ?? clientNom,
      clientEmail: r.client_email ?? "client@exemple.dz",
      sujet: `Suivi réservation ${r.id} — ${r.projet ?? ""}`,
      message: contactMsg,
      projetId: r.projet_id,
    });
    if (result.success) {
      setSent((prev) => new Set(prev).add(r.id));
      setContactingId(null);
      setContactMsg("");
      pushToast({ type: "success", title: "Message envoyé", body: "Votre message a été transmis au promoteur" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-3 border-[#C9A227] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (reservations.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-[#0A2342]/5 rounded-2xl">
          <i className="ri-calendar-check-line text-[#0A2342]/30 text-3xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">Aucune réservation trouvée</p>
        <p className="text-xs text-gray-300 mb-4">Vos réservations apparaîtront ici après confirmation</p>
        <Link
          to="/promotions"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap"
        >
          <i className="ri-search-line" /> Explorer les projets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* KPI row */}
      <div className="grid grid-cols-3 gap-3">
        {(["En attente", "Confirmée", "Annulée"] as const).map((s) => {
          const count = reservations.filter((r) => r.statut === s).length;
          const cfg = STATUT_CFG[s];
          return (
            <div key={s} className={`rounded-xl p-4 border ${cfg.bg} border-transparent text-center`}>
              <p className={`text-2xl font-bold ${cfg.text}`}>{count}</p>
              <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
                <i className={`${cfg.icon} text-xs`} />{s}
              </p>
            </div>
          );
        })}
      </div>

      {/* List */}
      <div className="space-y-3">
        {reservations.map((r) => {
          const cfg = STATUT_CFG[r.statut] ?? STATUT_CFG["En attente"];
          const isContacting = contactingId === r.id;
          const wasSent = sent.has(r.id);
          return (
            <div key={r.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-[#0A2342] flex items-center justify-center shrink-0">
                  <i className="ri-key-2-line text-[#C9A227] text-lg" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{r.bien}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
                      <i className={`${cfg.icon} mr-0.5`} />{r.statut}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 flex items-center gap-1 truncate">
                    <i className="ri-building-2-line text-[10px]" />{r.projet}
                  </p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <i className="ri-calendar-line text-[10px]" />
                      {String(r.date ?? r.date_reservation ?? "").slice(0, 10)}
                    </span>
                    <span className="text-xs font-bold text-[#C9A227]">{formatDZD(r.montant)}</span>
                    <span className="text-xs font-mono text-gray-300">{r.id}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {!wasSent ? (
                    <button
                      onClick={() => setContactingId(isContacting ? null : r.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#0A2342]/20 text-[#0A2342] rounded-lg hover:bg-[#0A2342]/5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-message-3-line text-[#C9A227]" />
                      Contacter
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                      <i className="ri-check-double-line" /> Envoyé
                    </span>
                  )}
                </div>
              </div>

              {/* Contact form inline */}
              {isContacting && (
                <div className="px-4 pb-4 border-t border-gray-50 pt-3">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Message au promoteur</p>
                  <textarea
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="Votre question sur cette réservation..."
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] resize-none mb-2"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setContactingId(null); setContactMsg(""); }}
                      className="flex-1 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-500 cursor-pointer whitespace-nowrap"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleContact(r)}
                      disabled={!contactMsg.trim()}
                      className="flex-1 py-2 bg-[#0A2342] text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-40 flex items-center justify-center gap-1"
                    >
                      <i className="ri-send-plane-line" /> Envoyer
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Messages Tab ─────────────────────────────────────────────────────────────
function MessagesTab({ clientNom }: { clientNom: string }) {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MessageRow | null>(null);
  const { sendMessage } = useSyncReservationsMessages();
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState<Set<string>>(new Set());

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await messagesApi.getAll({ limit: 50 });
      const msgData = data as { messages: MessageRow[] };
      const rows = msgData.messages ?? [];
      if (rows.length > 0) {
        const firstName = clientNom.split(" ")[0].toLowerCase();
        const filtered = rows.filter((m) => {
          const name = (m.client ?? m.client_nom ?? "").toLowerCase();
          return name.includes(firstName);
        });
        setMessages(filtered.length > 0 ? filtered : rows.slice(0, 5));
      }
    } catch (e) {
      console.warn("Erreur chargement messages:", e);
    } finally {
      setLoading(false);
    }
  }, [clientNom]);

  useEffect(() => {
    fetchMessages();

    const refresh = () => { void fetchMessages(); };
    socket.on("message:new", refresh);
    return () => { socket.off("message:new", refresh); };
  }, [fetchMessages]);

  const handleReply = async (m: MessageRow) => {
    if (!replyText.trim()) return;
    const result = await sendMessage({
      promoteurId: "p1",
      clientNom: m.client ?? m.client_nom ?? clientNom,
      clientEmail: m.email ?? m.client_email ?? "client@exemple.dz",
      sujet: `Re: ${m.sujet}`,
      message: replyText,
    });
    if (result.success) {
      setReplySent((prev) => new Set(prev).add(m.id));
      setSelected(null);
      setReplyText("");
      pushToast({ type: "success", title: "Réponse envoyée", body: "Votre message a été transmis au promoteur" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-3 border-[#C9A227] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-[#0A2342]/5 rounded-2xl">
          <i className="ri-message-3-line text-[#0A2342]/30 text-3xl" />
        </div>
        <p className="text-sm font-semibold text-gray-400 mb-1">Aucun message</p>
        <p className="text-xs text-gray-300">Vos échanges avec les promoteurs apparaîtront ici</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* List */}
      <div className="space-y-2">
        {messages.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelected(m)}
            className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
              selected?.id === m.id
                ? "border-[#C9A227] bg-[#C9A227]/5"
                : "border-gray-100 bg-white hover:border-gray-200"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-sm font-bold ${!m.lu ? "bg-[#0A2342]" : "bg-gray-300"}`}>
                {(m.client ?? m.client_nom ?? "?").charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm ${!m.lu ? "font-bold text-[#0A2342]" : "font-medium text-gray-600"} truncate`}>
                    {m.client ?? m.client_nom}
                  </p>
                  <span className="text-xs text-gray-400 shrink-0">
                    {String(m.date ?? m.date_message ?? "").slice(0, 10)}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#C9A227] truncate">{m.sujet}</p>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{m.message}</p>
              </div>
              {!m.lu && <div className="w-2 h-2 rounded-full bg-[#C9A227] shrink-0 mt-2" />}
            </div>
          </button>
        ))}
      </div>

      {/* Detail */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        {selected ? (
          <>
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-11 h-11 rounded-full bg-[#0A2342] flex items-center justify-center text-white font-bold">
                {(selected.client ?? selected.client_nom ?? "?").charAt(0)}
              </div>
              <div>
                <p className="font-bold text-[#0A2342] text-sm">{selected.client ?? selected.client_nom}</p>
                <p className="text-xs text-gray-400">{selected.email ?? selected.client_email} · {String(selected.date ?? selected.date_message ?? "").slice(0, 10)}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-[#C9A227] mb-2">{selected.sujet}</p>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">{selected.message}</p>

            {replySent.has(selected.id) ? (
              <div className="flex items-center gap-2 py-3 bg-emerald-50 rounded-xl px-4 text-emerald-700 text-sm font-semibold">
                <i className="ri-check-double-line" /> Réponse envoyée au promoteur
              </div>
            ) : (
              <>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Écrire une réponse au promoteur..."
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#C9A227] resize-none mb-3"
                />
                <button
                  onClick={() => handleReply(selected)}
                  disabled={!replyText.trim()}
                  className="w-full py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  <i className="ri-send-plane-line" /> Envoyer au promoteur
                </button>
              </>
            )}
          </>
        ) : (
          <div className="h-48 flex flex-col items-center justify-center text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
              <i className="ri-message-3-line text-2xl text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm">Sélectionnez un message</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
interface HistoriqueSupabaseProps {
  clientNom: string;
}

export default function HistoriqueSupabase({ clientNom }: HistoriqueSupabaseProps) {
  const [tab, setTab] = useState<"reservations" | "messages">("reservations");

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Historique en temps réel
          </h3>
          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Synchronisé avec Supabase en temps réel
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {([
          { key: "reservations", label: "Réservations", icon: "ri-key-2-line" },
          { key: "messages", label: "Messages", icon: "ri-message-3-line" },
        ] as const).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              tab === t.key
                ? "bg-white text-[#0A2342]"
                : "text-gray-500 hover:text-[#0A2342]"
            }`}
          >
            <i className={`${t.icon} text-sm`} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "reservations" && <ReservationsTab clientNom={clientNom} />}
      {tab === "messages" && <MessagesTab clientNom={clientNom} />}
    </div>
  );
}
