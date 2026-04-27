import { useState } from "react";
import { reservations, messages } from "@/mocks/dashboard";

interface Client {
  nom: string;
  email: string;
  telephone: string;
  reservations: number;
  statut: string;
  wilaya: string;
}

interface Props {
  client: Client;
  onBack: () => void;
}

function formatDZD(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

const STATUT_CFG: Record<string, { bg: string; text: string }> = {
  "En attente": { bg: "bg-amber-50", text: "text-amber-700" },
  "Confirmée": { bg: "bg-emerald-50", text: "text-emerald-700" },
  "Annulée": { bg: "bg-rose-50", text: "text-rose-600" },
};

export default function DetailClient({ client, onBack }: Props) {
  const [activeTab, setActiveTab] = useState<"resume" | "reservations" | "messages">("resume");
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<string | null>(null);

  // Match reservations & messages for this client
  const clientReservations = reservations.filter((r) =>
    r.client.toLowerCase().includes(client.nom.split(" ")[0].toLowerCase())
  );
  const clientMessages = messages.filter((m) =>
    m.client.toLowerCase().includes(client.nom.split(" ")[0].toLowerCase()) ||
    m.email === client.email
  );

  const totalMontant = clientReservations.reduce((a, r) => a + r.montant, 0);

  const handleReply = () => {
    if (!replyText.trim()) return;
    setReplySent(true);
    setReplyText("");
    setTimeout(() => setReplySent(false), 3000);
  };

  const tabs = [
    { id: "resume" as const, label: "Fiche client", icon: "ri-user-line" },
    { id: "reservations" as const, label: `Réservations (${clientReservations.length})`, icon: "ri-calendar-check-line" },
    { id: "messages" as const, label: `Messages (${clientMessages.length})`, icon: "ri-message-3-line" },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb back */}
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0A2342] transition-colors cursor-pointer group"
        >
          <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-gray-200 group-hover:border-[#C9A227] transition-colors">
            <i className="ri-arrow-left-line text-sm" />
          </div>
          <span>Retour à la liste</span>
        </button>
        <i className="ri-arrow-right-s-line text-gray-300" />
        <span className="text-sm text-[#0A2342] font-semibold">{client.nom}</span>
      </div>

      {/* Hero client card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-[#0A2342] to-[#1a3d6e] relative">
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #C9A227 0%, transparent 50%)" }}
          />
        </div>
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-8 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-[#C9A227] flex items-center justify-center border-4 border-white shrink-0">
              <span className="text-white text-xl font-bold">{client.nom.charAt(0)}</span>
            </div>
            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${
              client.statut === "Actif" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
            }`}>
              {client.statut}
            </span>
          </div>

          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {client.nom}
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{client.email}</p>

          {/* Contact info row */}
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
                <i className="ri-phone-line text-[#0A2342] text-sm" />
              </div>
              <span>{client.telephone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
                <i className="ri-map-pin-line text-[#0A2342] text-sm" />
              </div>
              <span>{client.wilaya}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5">
                <i className="ri-mail-line text-[#0A2342] text-sm" />
              </div>
              <span>{client.email}</span>
            </div>
          </div>

          {/* KPIs mini */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-[#F5F5F5] rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-[#0A2342]">{clientReservations.length}</p>
              <p className="text-xs text-gray-400 mt-0.5">Réservation(s)</p>
            </div>
            <div className="bg-[#F5F5F5] rounded-xl p-4 text-center">
              <p className="text-lg font-bold text-[#0A2342]">{totalMontant > 0 ? formatDZD(totalMontant) : "—"}</p>
              <p className="text-xs text-gray-400 mt-0.5">Montant total</p>
            </div>
            <div className="bg-[#F5F5F5] rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-[#0A2342]">{clientMessages.length}</p>
              <p className="text-xs text-gray-400 mt-0.5">Message(s)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white p-1 rounded-xl border border-gray-100 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-[#0A2342] text-white"
                : "text-gray-500 hover:text-[#0A2342] hover:bg-gray-50"
            }`}
          >
            <i className={`${tab.icon} text-sm`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Fiche */}
      {activeTab === "resume" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 className="font-bold text-[#0A2342] text-sm uppercase tracking-wider">Informations personnelles</h3>
            {[
              { label: "Nom complet", value: client.nom, icon: "ri-user-line" },
              { label: "Email", value: client.email, icon: "ri-mail-line" },
              { label: "Téléphone", value: client.telephone, icon: "ri-phone-line" },
              { label: "Wilaya", value: client.wilaya, icon: "ri-map-pin-line" },
              { label: "Statut", value: client.statut, icon: "ri-shield-check-line" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 shrink-0">
                  <i className={`${row.icon} text-[#0A2342] text-sm`} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400">{row.label}</p>
                  <p className="text-sm font-semibold text-[#0A2342]">{row.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 className="font-bold text-[#0A2342] text-sm uppercase tracking-wider">Activité récente</h3>
            {clientReservations.length === 0 && clientMessages.length === 0 ? (
              <div className="py-8 text-center">
                <i className="ri-inbox-line text-3xl text-gray-200" />
                <p className="text-sm text-gray-400 mt-2">Aucune activité enregistrée</p>
              </div>
            ) : (
              <div className="space-y-3">
                {clientReservations.slice(0, 3).map((r) => (
                  <div key={r.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#F5F5F5]">
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#0A2342]/10 shrink-0">
                      <i className="ri-calendar-check-line text-[#0A2342] text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#0A2342]">Réservation {r.id}</p>
                      <p className="text-xs text-gray-500 truncate">{r.projet}</p>
                      <p className="text-xs text-gray-400">{r.date}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUT_CFG[r.statut].bg} ${STATUT_CFG[r.statut].text}`}>
                      {r.statut}
                    </span>
                  </div>
                ))}
                {clientMessages.slice(0, 2).map((m) => (
                  <div key={m.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#F5F5F5]">
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#C9A227]/15 shrink-0">
                      <i className="ri-message-3-line text-[#C9A227] text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#0A2342]">{m.sujet}</p>
                      <p className="text-xs text-gray-500 truncate">{m.message}</p>
                      <p className="text-xs text-gray-400">{m.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Réservations */}
      {activeTab === "reservations" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {clientReservations.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center">
              <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                <i className="ri-calendar-close-line text-2xl text-gray-300" />
              </div>
              <p className="text-sm text-gray-400">Aucune réservation pour ce client</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {clientReservations.map((r) => (
                <div key={r.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 shrink-0">
                    <i className="ri-building-2-line text-[#0A2342] text-base" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono bg-gray-100 text-[#0A2342] px-2 py-0.5 rounded">{r.id}</span>
                      <p className="text-sm font-semibold text-[#0A2342]">{r.projet}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{r.bien}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{r.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#0A2342]">{formatDZD(r.montant)}</p>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium mt-1 inline-block ${STATUT_CFG[r.statut].bg} ${STATUT_CFG[r.statut].text}`}>
                      {r.statut}
                    </span>
                  </div>
                </div>
              ))}

              {/* Total row */}
              <div className="flex items-center justify-between px-6 py-3 bg-[#0A2342]/[0.03]">
                <span className="text-sm font-semibold text-gray-500">Total engagé</span>
                <span className="text-base font-bold text-[#0A2342]">{formatDZD(totalMontant)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Messages */}
      {activeTab === "messages" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* List */}
          <div className="space-y-2">
            {clientMessages.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center">
                <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
                  <i className="ri-chat-off-line text-2xl text-gray-300" />
                </div>
                <p className="text-sm text-gray-400">Aucun message de ce client</p>
              </div>
            ) : (
              clientMessages.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMsg(m.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedMsg === m.id
                      ? "border-[#C9A227] bg-[#C9A227]/5"
                      : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-sm font-bold ${!m.lu ? "bg-[#0A2342]" : "bg-gray-300"}`}>
                      {m.client.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm ${!m.lu ? "font-bold text-[#0A2342]" : "font-medium text-gray-600"} truncate`}>
                          {m.sujet}
                        </p>
                        <span className="text-xs text-gray-400 shrink-0">{m.date}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 truncate">{m.message}</p>
                    </div>
                    {!m.lu && <div className="w-2 h-2 rounded-full bg-[#C9A227] shrink-0 mt-2" />}
                  </div>
                </button>
              ))
            )}
            {/* Send new message */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                <i className="ri-send-plane-line mr-1.5 text-[#C9A227]" />
                Envoyer un message
              </p>
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Écrire un message à ${client.nom}...`}
                maxLength={500}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-[#C9A227] focus:outline-none resize-none text-[#0A2342] placeholder:text-gray-300"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">{replyText.length}/500</span>
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-send-plane-line" />
                  Envoyer
                </button>
              </div>
              {replySent && (
                <div className="flex items-center gap-2 mt-2 text-emerald-600 text-xs font-semibold">
                  <i className="ri-check-double-line" />
                  Message envoyé à {client.email}
                </div>
              )}
            </div>
          </div>

          {/* Detail */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            {selectedMsg ? (() => {
              const msg = clientMessages.find((m) => m.id === selectedMsg);
              if (!msg) return null;
              return (
                <>
                  <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-[#0A2342] flex items-center justify-center text-white font-bold">
                      {msg.client.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-[#0A2342] text-sm">{msg.client}</p>
                      <p className="text-xs text-gray-400">{msg.email} · {msg.date}</p>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-[#C9A227] uppercase tracking-wider mb-3">{msg.sujet}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{msg.message}</p>
                </>
              );
            })() : (
              <div className="h-48 flex flex-col items-center justify-center text-center">
                <i className="ri-message-3-line text-3xl text-gray-200" />
                <p className="text-sm text-gray-400 mt-2">Sélectionnez un message</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
