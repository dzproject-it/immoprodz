import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { type Reservation } from "@/mocks/dashboard";
import { useReservations } from "@/hooks/useReservations";
import { useReservationNotes, type ReservationNote } from "@/hooks/useReservationNotes";
import { emailApi } from "@/api/email";

type EmailSendStatus = "idle" | "sending" | "sent" | "error";
type NoteFormStatus = "idle" | "saving" | "saved";

const STATUT_CFG: Record<Reservation["statut"], { bg: string; text: string; icon: string }> = {
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line" },
};

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(1)} M DA`;
}

/* ─── Notes Panel ───────────────────────────────────────────────────── */
const PRIORITE_CFG: Record<ReservationNote["priorite"], { label: string; bg: string; text: string; icon: string }> = {
  normale: { label: "Normale", bg: "bg-gray-100", text: "text-gray-600", icon: "ri-sticky-note-line" },
  importante: { label: "Importante", bg: "bg-amber-50", text: "text-amber-700", icon: "ri-alert-line" },
  urgente: { label: "Urgente", bg: "bg-rose-50", text: "text-rose-600", icon: "ri-alarm-warning-line" },
};

interface NotesPanelProps {
  reservation: Reservation;
  onClose: () => void;
}

function NotesPanel({ reservation, onClose }: NotesPanelProps) {
  const { getNotesForReservation, addNote, updateNote, deleteNote } = useReservationNotes();
  const notes = getNotesForReservation(reservation.id);
  const [newContenu, setNewContenu] = useState("");
  const [newPriorite, setNewPriorite] = useState<ReservationNote["priorite"]>("normale");
  const [formStatus, setFormStatus] = useState<NoteFormStatus>("idle");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContenu, setEditContenu] = useState("");
  const [editPriorite, setEditPriorite] = useState<ReservationNote["priorite"]>("normale");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleAdd = useCallback(() => {
    if (!newContenu.trim()) return;
    setFormStatus("saving");
    setTimeout(() => {
      addNote(reservation.id, newContenu, newPriorite);
      setNewContenu("");
      setNewPriorite("normale");
      setFormStatus("saved");
      setTimeout(() => setFormStatus("idle"), 1200);
    }, 300);
  }, [newContenu, newPriorite, addNote, reservation.id]);

  const handleEdit = useCallback((note: ReservationNote) => {
    setEditingId(note.id);
    setEditContenu(note.contenu);
    setEditPriorite(note.priorite);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingId || !editContenu.trim()) return;
    updateNote(editingId, editContenu, editPriorite);
    setEditingId(null);
  }, [editingId, editContenu, editPriorite, updateNote]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("fr-DZ", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.45)" }}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden flex flex-col max-h-[90vh]" style={{ boxShadow: "0 16px 56px rgba(10,35,66,0.24)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#0A2342] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10">
              <i className="ri-sticky-note-line text-[#C9A227]" />
            </div>
            <div>
              <p className="text-sm font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>Notes internes</p>
              <p className="text-xs text-white/50">{reservation.client} · {reservation.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-white/10 text-white/70 px-2 py-0.5 rounded-full">{notes.length} note{notes.length !== 1 ? "s" : ""}</span>
            <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer">
              <i className="ri-close-line text-white/70" />
            </button>
          </div>
        </div>

        {/* Confidentiality banner */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-amber-50 border-b border-amber-100 shrink-0">
          <i className="ri-lock-line text-amber-600 text-sm" />
          <p className="text-xs text-amber-700 font-medium">Notes confidentielles — visibles uniquement par le promoteur</p>
        </div>

        {/* Notes list */}
        <div className="overflow-y-auto flex-1 p-5 space-y-3">
          {notes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                <i className="ri-sticky-note-line text-2xl text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">Aucune note pour cette réservation</p>
              <p className="text-xs text-gray-300 mt-1">Ajoutez un mémo ci-dessous</p>
            </div>
          )}
          {notes.map((note) => {
            const cfg = PRIORITE_CFG[note.priorite];
            const isEditing = editingId === note.id;
            return (
              <div key={note.id} className={`rounded-xl border p-4 ${cfg.bg} border-transparent`}>
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={editContenu}
                      onChange={(e) => setEditContenu(e.target.value.slice(0, 500))}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#C9A227] focus:outline-none resize-none bg-white"
                    />
                    <div className="flex items-center gap-2">
                      {(["normale", "importante", "urgente"] as const).map((p) => (
                        <button
                          key={p}
                          onClick={() => setEditPriorite(p)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            editPriorite === p ? `${PRIORITE_CFG[p].bg} ${PRIORITE_CFG[p].text} ring-1 ring-current` : "bg-white text-gray-400 border border-gray-200"
                          }`}
                        >
                          <i className={PRIORITE_CFG[p].icon} />
                          {PRIORITE_CFG[p].label}
                        </button>
                      ))}
                      <div className="ml-auto flex gap-2">
                        <button onClick={() => setEditingId(null)} className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer">Annuler</button>
                        <button onClick={handleSaveEdit} className="text-xs text-[#C9A227] font-semibold hover:text-[#0A2342] cursor-pointer">Sauvegarder</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                        <i className={cfg.icon} />
                        {cfg.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(note)}
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/60 text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <i className="ri-edit-line text-xs" />
                        </button>
                        {deleteConfirm === note.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => { deleteNote(note.id); setDeleteConfirm(null); }} className="text-xs text-rose-600 font-semibold cursor-pointer">Supprimer</button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-xs text-gray-400 cursor-pointer">Annuler</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(note.id)}
                            className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/60 text-gray-400 hover:text-rose-500 transition-colors cursor-pointer"
                            title="Supprimer"
                          >
                            <i className="ri-delete-bin-line text-xs" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#0A2342] leading-relaxed whitespace-pre-wrap">{note.contenu}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">{note.auteur}</span>
                      <span className="text-xs text-gray-400">{formatDate(note.createdAt)}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Add note form */}
        <div className="px-5 py-4 border-t border-gray-100 bg-[#F5F4F0]/50 shrink-0 space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ajouter une note</p>
          <textarea
            rows={3}
            value={newContenu}
            onChange={(e) => setNewContenu(e.target.value.slice(0, 500))}
            placeholder="Saisir un mémo interne..."
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:border-[#C9A227] focus:outline-none resize-none bg-white"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {(["normale", "importante", "urgente"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setNewPriorite(p)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    newPriorite === p ? `${PRIORITE_CFG[p].bg} ${PRIORITE_CFG[p].text} ring-1 ring-current` : "bg-white text-gray-400 border border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <i className={PRIORITE_CFG[p].icon} />
                  {PRIORITE_CFG[p].label}
                </button>
              ))}
            </div>
            <button
              onClick={handleAdd}
              disabled={!newContenu.trim() || formStatus === "saving"}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                formStatus === "saved" ? "bg-emerald-500 text-white" : "bg-[#0A2342] hover:bg-[#0d2d54] text-white"
              }`}
            >
              {formStatus === "saving" && <i className="ri-loader-4-line animate-spin" />}
              {formStatus === "saved" && <i className="ri-check-line" />}
              {formStatus === "idle" && <i className="ri-add-line" />}
              {formStatus === "saved" ? "Ajoutée !" : "Ajouter"}
            </button>
          </div>
          <p className="text-xs text-gray-400 text-right">{newContenu.length}/500</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Email templates ────────────────────────────────────────────────── */
const EMAIL_TEMPLATES = [
  {
    id: "confirmation",
    label: "Confirmation de réservation",
    icon: "ri-check-double-line",
    color: "#10b981",
    getSubject: (r: Reservation) => `[ImmoPromDZ] Confirmation de votre réservation ${r.id}`,
    getBody: (r: Reservation) =>
      `Madame / Monsieur ${r.client.split(" ").slice(-1)[0]},\n\nNous avons le plaisir de vous confirmer votre réservation.\n\nRéférence : ${r.id}\nProjet : ${r.projet}\nBien : ${r.bien}\nMontant : ${formatDZD(r.montant)}\nDate : ${r.date}\nStatut : ✅ Confirmée\n\nProchaines étapes :\n1. Notre équipe vous contactera sous 48h\n2. Un notaire sera désigné pour le contrat\n3. Les modalités de paiement seront définies lors du rendez-vous\n\nCordialement,\nGroupe IMMOTEC`,
  },
  {
    id: "relance",
    label: "Relance client",
    icon: "ri-notification-3-line",
    color: "#C9A227",
    getSubject: (r: Reservation) => `[ImmoPromDZ] Votre dossier ${r.id} est en attente`,
    getBody: (r: Reservation) =>
      `Madame / Monsieur ${r.client.split(" ").slice(-1)[0]},\n\nNous souhaitons vous informer que votre dossier de réservation (${r.id}) pour le bien ${r.bien} est toujours en attente de validation.\n\nAfin de finaliser votre dossier, nous vous invitons à nous contacter au plus vite.\n\nCordialement,\nGroupe IMMOTEC`,
  },
  {
    id: "annulation",
    label: "Notification d'annulation",
    icon: "ri-close-circle-line",
    color: "#ef4444",
    getSubject: (r: Reservation) => `[ImmoPromDZ] Annulation de votre réservation ${r.id}`,
    getBody: (r: Reservation) =>
      `Madame / Monsieur ${r.client.split(" ").slice(-1)[0]},\n\nNous vous informons que votre réservation ${r.id} pour le bien ${r.bien} a été annulée.\n\nPour toute question ou pour initier une nouvelle réservation, n'hésitez pas à nous contacter.\n\nCordialement,\nGroupe IMMOTEC`,
  },
  {
    id: "rdv",
    label: "Invitation rendez-vous",
    icon: "ri-calendar-check-line",
    color: "#0A2342",
    getSubject: (r: Reservation) => `[ImmoPromDZ] Rendez-vous pour votre réservation ${r.id}`,
    getBody: (r: Reservation) =>
      `Madame / Monsieur ${r.client.split(" ").slice(-1)[0]},\n\nSuite à votre réservation pour le bien ${r.bien}, nous souhaitons organiser un rendez-vous afin de finaliser les détails de votre acquisition.\n\nMerci de nous contacter pour convenir d'une date.\n\nCordialement,\nGroupe IMMOTEC`,
  },
];

/* ─── Email Modal ────────────────────────────────────────────────────── */
interface EmailModalProps {
  reservation: Reservation;
  onClose: () => void;
  onSent: (id: string) => void;
}

function EmailModal({ reservation, onClose, onSent }: EmailModalProps) {
  const [templateId, setTemplateId] = useState(EMAIL_TEMPLATES[0].id);
  const [customSubject, setCustomSubject] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [sendStatus, setSendStatus] = useState<EmailSendStatus>("idle");
  const [recipientEmail, setRecipientEmail] = useState("");

  const tpl = EMAIL_TEMPLATES.find((t) => t.id === templateId) ?? EMAIL_TEMPLATES[0];

  useEffect(() => {
    setCustomSubject(tpl.getSubject(reservation));
    setCustomBody(tpl.getBody(reservation));
  }, [templateId, reservation, tpl]);

  const handleSend = useCallback(async () => {
    if (!recipientEmail.trim() || !customSubject.trim() || !customBody.trim()) return;
    setSendStatus("sending");
    try {
      await emailApi.sendAlerte({
        type: "nouveau_projet",
        email: recipientEmail.trim(),
        projetNom: customSubject.trim(),
        wilaya: "",
        details: customBody.trim(),
      });
      setSendStatus("sent");
      setTimeout(() => { onSent(reservation.id); onClose(); }, 2000);
    } catch (e) {
      console.warn("Erreur envoi email:", e);
      setSendStatus("error");
      setTimeout(() => setSendStatus("idle"), 3000);
    }
  }, [recipientEmail, customSubject, customBody, reservation, onSent, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.45)" }}>
      <div className="bg-white rounded-2xl w-full max-w-xl mx-4 overflow-hidden flex flex-col max-h-[90vh]" style={{ boxShadow: "0 16px 56px rgba(10,35,66,0.24)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#0A2342] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10">
              <i className="ri-mail-send-line text-[#C9A227]" />
            </div>
            <div>
              <p className="text-sm font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Email personnalisé
              </p>
              <p className="text-xs text-white/50">{reservation.client} · {reservation.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer">
            <i className="ri-close-line text-white/70" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          {/* Template selector */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Modèle d&apos;email</p>
            <div className="grid grid-cols-2 gap-2">
              {EMAIL_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplateId(t.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    templateId === t.id
                      ? "border-[#C9A227] bg-[#C9A227]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="w-6 h-6 flex items-center justify-center rounded-md shrink-0" style={{ background: `${t.color}18` }}>
                    <i className={`${t.icon} text-xs`} style={{ color: t.color }} />
                  </div>
                  <span className="text-xs font-semibold text-[#0A2342] leading-tight">{t.label}</span>
                  {templateId === t.id && <i className="ri-check-line text-[#C9A227] ml-auto text-xs" />}
                </button>
              ))}
            </div>
          </div>

          {/* Recipient */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
              Email du destinataire
            </label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="client@exemple.dz"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:border-[#C9A227] focus:outline-none"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
              Objet
            </label>
            <input
              type="text"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:border-[#C9A227] focus:outline-none"
            />
          </div>

          {/* Body */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
              Corps du message
            </label>
            <textarea
              rows={8}
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value.slice(0, 1000))}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:border-[#C9A227] focus:outline-none resize-none"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{customBody.length}/1000</p>
          </div>

          {/* Reservation summary */}
          <div className="bg-[#0A2342]/[0.03] rounded-lg p-3 border border-[#0A2342]/10">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Récapitulatif réservation</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {[
                { label: "Réf.", value: reservation.id },
                { label: "Statut", value: reservation.statut },
                { label: "Projet", value: reservation.projet },
                { label: "Montant", value: formatDZD(reservation.montant) },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-1.5">
                  <span className="text-xs text-gray-400">{row.label} :</span>
                  <span className="text-xs font-semibold text-[#0A2342] truncate">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Annuler
          </button>
          <button
            onClick={handleSend}
            disabled={!recipientEmail.trim() || !customSubject.trim() || sendStatus === "sending" || sendStatus === "sent"}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed ${
              sendStatus === "sent"
                ? "bg-emerald-500 text-white"
                : sendStatus === "error"
                ? "bg-rose-500 text-white"
                : "bg-[#0A2342] hover:bg-[#0d2d54] text-white"
            }`}
          >
            {sendStatus === "sending" && <i className="ri-loader-4-line animate-spin" />}
            {sendStatus === "sent" && <i className="ri-check-double-line" />}
            {sendStatus === "error" && <i className="ri-error-warning-line" />}
            {sendStatus === "idle" && <i className="ri-send-plane-line" />}
            {sendStatus === "sending" ? "Envoi en cours..." : sendStatus === "sent" ? "Email envoyé !" : sendStatus === "error" ? "Erreur" : "Envoyer l'email"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Action Modal ───────────────────────────────────────────────────── */
interface ActionModalProps {
  reservation: Reservation;
  onClose: () => void;
  onUpdate: (id: string, statut: Reservation["statut"]) => void;
  onShowEmail: () => void;
  onArchive: (id: string) => void;
  onShowNotes: () => void;
  notesCount: number;
}

function ActionModal({ reservation, onClose, onUpdate, onShowEmail, onArchive, onShowNotes, notesCount }: ActionModalProps) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.4)" }}>
      <div className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden" style={{ boxShadow: "0 8px 40px rgba(10,35,66,0.18)" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {t("promo.reservations.col.ref")} {reservation.id}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">{reservation.client}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
            <i className="ri-close-line text-gray-500" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-2.5">
          {[
            { label: t("promo.reservations.col.client"), value: reservation.client, icon: "ri-user-line" },
            { label: t("promo.reservations.col.projet"), value: reservation.bien, icon: "ri-home-4-line" },
            { label: t("promo.reservations.col.montant"), value: formatDZD(reservation.montant), icon: "ri-money-dollar-circle-line" },
            { label: t("promo.reservations.col.date"), value: reservation.date, icon: "ri-calendar-line" },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 shrink-0">
                <i className={`${row.icon} text-[#0A2342] text-sm`} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs text-gray-400">{row.label}</span>
                <p className="text-sm font-semibold text-[#0A2342] truncate">{row.value}</p>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2.5 pt-1">
            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 shrink-0">
              <i className="ri-flag-line text-[#0A2342] text-sm" />
            </div>
            <div className="flex-1">
              <span className="text-xs text-gray-400">{t("promo.reservations.col.statut")}</span>
              <div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUT_CFG[reservation.statut].bg} ${STATUT_CFG[reservation.statut].text}`}>
                  <i className={`${STATUT_CFG[reservation.statut].icon} mr-1`} />
                  {reservation.statut}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 pb-4 space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("promo.reservations.action.changeStatus")}</p>
          {(["Confirmée", "En attente", "Annulée"] as const).map((s) => (
            <button
              key={s}
              onClick={() => { onUpdate(reservation.id, s); onClose(); }}
              disabled={reservation.statut === s}
              className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                s === "Confirmée"
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                  : s === "Annulée"
                  ? "bg-rose-500 hover:bg-rose-600 text-white"
                  : "bg-amber-100 hover:bg-amber-200 text-amber-800"
              }`}
            >
              <i className={STATUT_CFG[s].icon} />
              {s === "Confirmée" ? t("promo.reservations.action.confirm") : s === "Annulée" ? t("promo.reservations.action.cancel") : t("promo.reservations.action.pending")}
            </button>
          ))}
        </div>

        <div className="px-6 pb-5 space-y-2">
          <div className="h-px bg-gray-100 mb-4" />
          <button
            onClick={onShowEmail}
            className="w-full py-2.5 border border-[#0A2342]/20 hover:bg-[#0A2342]/5 rounded-lg text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <i className="ri-mail-send-line text-[#C9A227]" />
            {t("promo.reservations.action.sendEmail")}
          </button>
          <button
            onClick={onShowNotes}
            className="w-full py-2.5 border border-amber-200 hover:bg-amber-50 rounded-lg text-sm font-semibold text-amber-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <i className="ri-sticky-note-line text-amber-500" />
            Notes internes
            {notesCount > 0 && (
              <span className="text-xs bg-amber-100 text-amber-700 font-bold px-1.5 py-0.5 rounded-full">{notesCount}</span>
            )}
          </button>
          {reservation.statut === "Annulée" && (
            <button
              onClick={() => { onArchive(reservation.id); onClose(); }}
              className="w-full py-2.5 border border-rose-200 hover:bg-rose-50 rounded-lg text-sm font-semibold text-rose-600 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
            >
              <i className="ri-archive-line" />
              Archiver cette réservation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── CSV Export ─────────────────────────────────────────────────────── */
function exportCSV(reservations: Reservation[]) {
  const BOM = "\uFEFF";
  const headers = ["Référence", "Client", "Téléphone", "Projet", "Bien", "Date", "Statut", "Montant (DA)"];
  const rows = reservations.map((r) => [r.id, r.client, r.telephone, r.projet, r.bien, r.date, r.statut, r.montant]);
  const csv =
    BOM +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))
      .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `reservations-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ─── Archives panel ────────────────────────────────────────────────── */
const ARCHIVE_KEY = "promo_archived_reservations";

function loadArchived(): string[] {
  try { return JSON.parse(localStorage.getItem(ARCHIVE_KEY) ?? "[]") as string[]; }
  catch { return []; }
}

function saveArchived(ids: string[]) {
  try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify(ids)); } catch { /* ignore */ }
}

interface ArchivesPanelProps {
  archived: Reservation[];
  onRestore: (id: string) => void;
  onExport: () => void;
}

function ArchivesPanel({ archived, onRestore, onExport }: ArchivesPanelProps) {
  const [search, setSearch] = useState("");
  const filtered = archived.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return r.client.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.projet.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>Archives</h3>
          <p className="text-xs text-gray-400 mt-0.5">{archived.length} réservation{archived.length !== 1 ? "s" : ""} archivée{archived.length !== 1 ? "s" : ""}</p>
        </div>
        {archived.length > 0 && (
          <button
            onClick={onExport}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0A2342] border border-[#0A2342]/20 rounded-lg hover:bg-[#0A2342]/5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-download-2-line text-[#C9A227]" />
            Exporter CSV
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher dans les archives..."
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:border-[#C9A227] focus:outline-none bg-white"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-gray-100 text-center">
          <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
            <i className="ri-archive-line text-2xl text-gray-300" />
          </div>
          <p className="text-sm font-semibold text-gray-400">
            {archived.length === 0 ? "Aucune réservation archivée" : "Aucun résultat"}
          </p>
          <p className="text-xs text-gray-300 mt-1">
            {archived.length === 0 ? "Les réservations annulées archivées apparaîtront ici" : "Essayez d\'autres termes"}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F5F5] border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Réf.</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Client</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Projet / Bien</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Montant</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Date</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors opacity-75">
                    <td className="py-3 px-4">
                      <span className="text-xs font-mono bg-rose-50 text-rose-600 px-2 py-0.5 rounded font-semibold">{r.id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-semibold text-gray-600 whitespace-nowrap">{r.client}</p>
                      <p className="text-xs text-gray-400">{r.telephone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-500 max-w-[160px] truncate">{r.projet}</p>
                      <p className="text-xs text-gray-400 max-w-[160px] truncate">{r.bien}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-bold text-gray-500 whitespace-nowrap">{formatDZD(r.montant)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs text-gray-400 whitespace-nowrap">{r.date}</span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => onRestore(r.id)}
                        className="flex items-center gap-1.5 text-xs text-[#C9A227] hover:text-[#0A2342] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        title="Restaurer cette réservation"
                      >
                        <i className="ri-arrow-go-back-line" />
                        Restaurer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 bg-[#F5F5F5]/50">
            <p className="text-xs text-gray-400">
              {filtered.length} réservation{filtered.length !== 1 ? "s" : ""} archivée{filtered.length !== 1 ? "s" : ""} · Statut : Annulée
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main export ────────────────────────────────────────────────────── */
export default function GestionReservations() {
  const { t } = useTranslation();
  const { reservations: allData, updateStatut, fromSupabase } = useReservations();
  const [activeTab, setActiveTab] = useState<"actives" | "archives">("actives");
  const [archivedIds, setArchivedIds] = useState<string[]>(loadArchived);
  const [filter, setFilter] = useState<"Tous" | Reservation["statut"]>("Tous");
  const [search, setSearch] = useState("");
  const [exportLoading, setExportLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [emailSent, setEmailSent] = useState<Set<string>>(new Set());
  const { countForReservation } = useReservationNotes();

  // Separate active vs archived
  const data = allData.filter((r) => !archivedIds.includes(r.id));
  const archivedData = allData.filter((r) => archivedIds.includes(r.id));

  const archiveReservation = useCallback((id: string) => {
    const updated = [...archivedIds, id];
    setArchivedIds(updated);
    saveArchived(updated);
    setSelectedId(null);
  }, [archivedIds]);

  const restoreReservation = useCallback((id: string) => {
    const updated = archivedIds.filter((aid) => aid !== id);
    setArchivedIds(updated);
    saveArchived(updated);
  }, [archivedIds]);

  // suppress unused warning
  void useRef;

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filtered = (filter === "Tous" ? data : data.filter((r) => r.statut === filter)).filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.client.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q) ||
      r.projet.toLowerCase().includes(q) ||
      r.bien.toLowerCase().includes(q) ||
      r.telephone.includes(q)
    );
  });

  const handleExportCSV = () => {
    setExportLoading(true);
    setTimeout(() => { exportCSV(filtered); setExportLoading(false); }, 300);
  };

  const selected = data.find((r) => r.id === selectedId);

  // If archives tab is active, show archives panel
  if (activeTab === "archives") {
    return (
      <div className="space-y-6">
        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveTab("actives")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap text-gray-500 hover:text-[#0A2342]"
          >
            <i className="ri-calendar-check-line" />
            Réservations actives
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{data.length}</span>
          </button>
          <button
            onClick={() => setActiveTab("archives")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap bg-[#0A2342] text-white"
          >
            <i className="ri-archive-line" />
            Archives
            {archivedData.length > 0 && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">{archivedData.length}</span>
            )}
          </button>
        </div>
        <ArchivesPanel
          archived={archivedData}
          onRestore={restoreReservation}
          onExport={() => exportCSV(archivedData)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.reservations.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-2">
            {data.length} {t("promo.reservations.total")}
            {data.filter((r) => r.statut === "En attente").length > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
                </span>
                {data.filter((r) => r.statut === "En attente").length} {t("promo.reservations.pending")}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Archives tab button */}
          <button
            onClick={() => setActiveTab("archives")}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-archive-line text-gray-400" />
            Archives
            {archivedData.length > 0 && (
              <span className="text-xs bg-rose-100 text-rose-600 font-bold px-1.5 py-0.5 rounded-full">{archivedData.length}</span>
            )}
          </button>
          <button
            onClick={handleExportCSV}
            disabled={exportLoading || filtered.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0A2342] border border-[#0A2342]/20 rounded-lg hover:bg-[#0A2342]/5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {exportLoading ? <i className="ri-loader-4-line animate-spin text-[#C9A227]" /> : <i className="ri-download-2-line text-[#C9A227]" />}
            Exporter CSV ({filtered.length})
          </button>
          {fromSupabase ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
              <i className="ri-database-2-line text-emerald-600" />
              <span className="font-semibold">Données Supabase</span>
              <span className="relative flex h-1.5 w-1.5 ml-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
              <i className="ri-test-tube-line text-amber-600" />
              <span className="font-semibold">Données de démonstration</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-white border border-gray-100 px-3 py-2 rounded-lg">
            <i className="ri-mail-check-line text-[#C9A227]" />
            <span>{emailSent.size} {t("promo.reservations.confirmations")}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap reveal delay-100">
        {(["Tous", "En attente", "Confirmée", "Annulée"] as const).map((f) => {
          const count = f === "Tous" ? data.length : data.filter((r) => r.statut === f).length;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                filter === f ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#C9A227]"
              }`}
            >
              {f !== "Tous" && <i className={`${STATUT_CFG[f as Reservation["statut"]].icon} text-xs`} />}
              {f === "Tous" ? t("promo.reservations.filter.all") : f}
              <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-3 reveal delay-150">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher client, réf, projet..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:border-[#C9A227] focus:outline-none bg-white"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
              <i className="ri-close-line text-sm" />
            </button>
          )}
        </div>
        {(search || filter !== "Tous") && (
          <p className="text-xs text-gray-400">{filtered.length} résultat{filtered.length !== 1 ? "s" : ""}</p>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden reveal delay-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5F5F5] border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.ref")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.client")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.projet")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.montant")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.date")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{t("promo.reservations.col.statut")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Email</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Notes</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100">
                        <i className="ri-search-line text-gray-300 text-xl" />
                      </div>
                      <p className="text-sm text-gray-400">Aucune réservation trouvée</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  const cfg = STATUT_CFG[r.statut];
                  const sent = emailSent.has(r.id);
                  return (
                    <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="text-xs font-mono bg-gray-100 text-[#0A2342] px-2 py-0.5 rounded font-semibold">{r.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-semibold text-[#0A2342] whitespace-nowrap">{r.client}</p>
                        <p className="text-xs text-gray-400">{r.telephone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm text-gray-700 max-w-[160px] truncate">{r.projet}</p>
                        <p className="text-xs text-gray-400 max-w-[160px] truncate">{r.bien}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-bold text-[#0A2342] whitespace-nowrap">{formatDZD(r.montant)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs text-gray-500 whitespace-nowrap">{r.date}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap flex items-center gap-1 w-fit ${cfg.bg} ${cfg.text}`}>
                          <i className={`${cfg.icon} text-xs`} />
                          {r.statut}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {sent ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold whitespace-nowrap">
                            <i className="ri-check-double-line" /> Envoyé
                          </span>
                        ) : (
                          <button
                            onClick={() => { setSelectedId(r.id); setShowEmail(true); setShowNotes(false); }}
                            className="flex items-center gap-1 text-xs text-[#C9A227] hover:text-[#0A2342] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <i className="ri-mail-send-line" /> Envoyer
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => { setSelectedId(r.id); setShowNotes(true); setShowEmail(false); }}
                          className="flex items-center gap-1.5 text-xs text-amber-600 hover:text-amber-800 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          title="Notes internes"
                        >
                          <i className="ri-sticky-note-line" />
                          {countForReservation(r.id) > 0 ? (
                            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-1.5 py-0.5 rounded-full">{countForReservation(r.id)}</span>
                          ) : (
                            <span className="text-gray-300">0</span>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => { setSelectedId(r.id); setShowEmail(false); setShowNotes(false); }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
                        >
                          <i className="ri-more-2-line text-sm" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Modal */}
      {selected && !showEmail && !showNotes && (
        <ActionModal
          reservation={selected}
          onClose={() => setSelectedId(null)}
          onUpdate={updateStatut}
          onShowEmail={() => setShowEmail(true)}
          onArchive={archiveReservation}
          onShowNotes={() => setShowNotes(true)}
          notesCount={countForReservation(selected.id)}
        />
      )}

      {/* Email Modal */}
      {selected && showEmail && (
        <EmailModal
          reservation={selected}
          onClose={() => { setShowEmail(false); setSelectedId(null); }}
          onSent={(id) => setEmailSent((prev) => new Set(prev).add(id))}
        />
      )}

      {/* Notes Panel */}
      {selected && showNotes && (
        <NotesPanel
          reservation={selected}
          onClose={() => { setShowNotes(false); setSelectedId(null); }}
        />
      )}
    </div>
  );
}
