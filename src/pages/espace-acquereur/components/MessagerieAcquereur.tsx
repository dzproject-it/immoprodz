import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface Message {
  id: string;
  auteur: "acquereur" | "promoteur";
  contenu: string;
  date: string;
  heure: string;
  lu: boolean;
}

interface Conversation {
  id: string;
  titre: string;
  projet: string;
  promoteur: string;
  messages: Message[];
  nonLus: number;
}

const now = new Date();
function heure(offsetMin = 0) {
  const d = new Date(now.getTime() - offsetMin * 60000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function dateStr(offsetDays = 0) {
  const d = new Date(now.getTime() - offsetDays * 86400000);
  return d.toLocaleDateString("fr-DZ", { day: "2-digit", month: "short", year: "numeric" });
}

const CONVERSATIONS_INIT: Conversation[] = [
  {
    id: "c1",
    titre: "Réservation JAS-F4-301",
    projet: "Résidence Les Jasmin",
    promoteur: "Groupe IMMOTEC Algérie",
    nonLus: 1,
    messages: [
      { id: "m1", auteur: "promoteur", contenu: "Bonjour ! Votre réservation pour le bien JAS-F4-301 a bien été enregistrée. Bienvenue dans notre résidence.", date: dateStr(3), heure: "09:15", lu: true },
      { id: "m2", auteur: "acquereur", contenu: "Merci beaucoup ! Pourriez-vous me confirmer la date de livraison prévue pour cet appartement ?", date: dateStr(2), heure: "14:30", lu: true },
      { id: "m3", auteur: "promoteur", contenu: "La livraison est prévue pour Décembre 2025. Les travaux avancent selon le calendrier prévu. Vous recevrez une notification dès que l'appartement sera prêt pour visite de pré-livraison.", date: dateStr(2), heure: "16:00", lu: true },
      { id: "m4", auteur: "acquereur", contenu: "Parfait, merci. J'aimerais aussi savoir si je peux organiser une visite du chantier prochainement ?", date: dateStr(1), heure: "10:45", lu: true },
      { id: "m5", auteur: "promoteur", contenu: "Absolument ! Des visites de chantier sont organisées chaque samedi matin de 9h à 12h. Souhaitez-vous que je vous inscrive pour le prochain samedi ?", date: dateStr(0), heure: heure(30), lu: false },
    ],
  },
  {
    id: "c2",
    titre: "Demande de renseignements",
    projet: "Cité El Amal",
    promoteur: "SARL Bâti Maghreb",
    nonLus: 0,
    messages: [
      { id: "m6", auteur: "acquereur", contenu: "Bonjour, je suis intéressé par un F3 dans votre programme. Quels sont les délais pour le dossier CNL ?", date: dateStr(5), heure: "11:00", lu: true },
      { id: "m7", auteur: "promoteur", contenu: "Bonjour ! Pour le dossier CNL, comptez 4 à 6 semaines après dépôt du dossier complet. Nous vous accompagnons dans toute la procédure.", date: dateStr(4), heure: "09:30", lu: true },
    ],
  },
];

interface Props {
  nomAcquereur: string;
}

export default function MessagerieAcquereur({ nomAcquereur }: Props) {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS_INIT);
  const [convActive, setConvActive] = useState<string>("c1");
  const [inputMsg, setInputMsg] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showNewConv, setShowNewConv] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conv = conversations.find((c) => c.id === convActive);

  const totalNonLus = conversations.reduce((s, c) => s + c.nonLus, 0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [convActive, conversations]);

  // Mark as read when opening
  useEffect(() => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convActive
          ? { ...c, nonLus: 0, messages: c.messages.map((m) => ({ ...m, lu: true })) }
          : c
      )
    );
  }, [convActive]);

  const sendMessage = () => {
    if (!inputMsg.trim()) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      auteur: "acquereur",
      contenu: inputMsg.trim(),
      date: dateStr(0),
      heure: heure(0),
      lu: true,
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convActive ? { ...c, messages: [...c.messages, newMsg] } : c
      )
    );
    setInputMsg("");

    // Simulate promoteur reply
    setIsTyping(true);
    setTimeout(() => {
      const replies = [
        "Merci pour votre message. Nous allons traiter votre demande dans les plus brefs délais.",
        "Bien reçu ! Un conseiller vous contactera sous 24h pour répondre à votre question.",
        "Nous prenons note de votre demande. N'hésitez pas si vous avez d'autres questions.",
        "Votre message a bien été transmis à notre équipe commerciale. Bonne journée !",
      ];
      const reply: Message = {
        id: `m${Date.now() + 1}`,
        auteur: "promoteur",
        contenu: replies[Math.floor(Math.random() * replies.length)],
        date: dateStr(0),
        heure: heure(0),
        lu: true,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convActive ? { ...c, messages: [...c.messages, reply] } : c
        )
      );
      setIsTyping(false);
    }, 2000 + Math.random() * 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-[#0A2342]">{t("acq.msg.title")}</h4>
          {totalNonLus > 0 && (
            <p className="text-xs text-[#C9A227] font-semibold mt-0.5">{totalNonLus} {t("acq.msg.unread")}</p>
          )}
        </div>
        <button
          onClick={() => setShowNewConv(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0A2342] text-white rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap hover:bg-[#0d2d54] transition-colors"
        >
          <i className="ri-add-line" />
          {t("acq.msg.newMessage")}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[500px]">
        {/* Conversations list */}
        <div className="border border-gray-100 rounded-2xl bg-white overflow-y-auto">
          <div className="p-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t("acq.msg.conversations")}</p>
          </div>
          <div className="divide-y divide-gray-50">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setConvActive(c.id)}
                className={`w-full flex items-start gap-3 p-3.5 text-left transition-colors cursor-pointer ${convActive === c.id ? "bg-[#0A2342]/5" : "hover:bg-gray-50"}`}
              >
                <div className="w-9 h-9 rounded-full bg-[#C9A227]/20 flex items-center justify-center shrink-0 mt-0.5">
                  <i className="ri-building-2-line text-[#C9A227] text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <p className={`text-xs font-bold truncate ${convActive === c.id ? "text-[#0A2342]" : "text-gray-700"}`}>{c.titre}</p>
                    {c.nonLus > 0 && (
                      <span className="text-[10px] font-bold bg-[#C9A227] text-[#0A2342] px-1.5 py-0.5 rounded-full shrink-0">
                        {c.nonLus}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 truncate">{c.projet}</p>
                  {c.messages.length > 0 && (
                    <p className="text-[10px] text-gray-400 truncate mt-0.5">
                      {c.messages[c.messages.length - 1].contenu}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="lg:col-span-2 border border-gray-100 rounded-2xl bg-white flex flex-col overflow-hidden">
          {conv && (
            <>
              {/* Conv header */}
              <div className="p-4 border-b border-gray-100 bg-[#F8F8F8] rounded-t-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0">
                  <i className="ri-building-2-line text-[#C9A227] text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#0A2342] truncate">{conv.promoteur}</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
                    <p className="text-[10px] text-gray-400">{conv.projet}</p>
                  </div>
                </div>
              </div>

              {/* Messages scroll */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {conv.messages.map((msg, idx) => {
                  const showDate = idx === 0 || conv.messages[idx - 1].date !== msg.date;
                  return (
                    <div key={msg.id}>
                      {showDate && (
                        <div className="flex items-center gap-3 my-3">
                          <div className="flex-1 h-px bg-gray-100" />
                          <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">{msg.date}</span>
                          <div className="flex-1 h-px bg-gray-100" />
                        </div>
                      )}
                      <div className={`flex gap-2.5 ${msg.auteur === "acquereur" ? "flex-row-reverse" : "flex-row"}`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 text-xs font-bold ${msg.auteur === "promoteur" ? "bg-[#0A2342] text-white" : "bg-[#C9A227] text-[#0A2342]"}`}>
                          {msg.auteur === "promoteur" ? "P" : nomAcquereur.charAt(0)}
                        </div>
                        <div className={`max-w-[75%] ${msg.auteur === "acquereur" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.auteur === "acquereur" ? "bg-[#0A2342] text-white rounded-tr-none" : "bg-[#F5F5F5] text-[#0A2342] rounded-tl-none"}`}>
                            {msg.contenu}
                          </div>
                          <div className={`flex items-center gap-1 text-[10px] text-gray-400 ${msg.auteur === "acquereur" ? "flex-row-reverse" : ""}`}>
                            <span>{msg.heure}</span>
                            {msg.auteur === "acquereur" && (
                              <i className={`text-xs ${msg.lu ? "ri-check-double-line text-[#C9A227]" : "ri-check-line text-gray-300"}`} />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex gap-2.5 items-center">
                    <div className="w-7 h-7 rounded-full bg-[#0A2342] flex items-center justify-center text-xs font-bold text-white shrink-0">P</div>
                    <div className="bg-[#F5F5F5] rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-gray-100">
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
                    }}
                    placeholder={t("acq.msg.placeholder")}
                    maxLength={500}
                    className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!inputMsg.trim() || isTyping}
                    className="w-10 h-10 flex items-center justify-center bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shrink-0"
                  >
                    <i className="ri-send-plane-fill text-sm" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-1.5 px-1">
                  <p className="text-[10px] text-gray-400">{t("acq.msg.hint")}</p>
                  <a
                    href="https://wa.me/213550000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[10px] text-green-600 font-semibold hover:underline cursor-pointer"
                  >
                    <i className="ri-whatsapp-line" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Notifications panel */}
      <div className="bg-[#0A2342]/5 rounded-2xl p-4 flex items-start gap-3">
        <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
          <i className="ri-notification-3-line text-[#C9A227] text-sm" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0A2342]">{t("acq.msg.notifTitle")}</p>
          <p className="text-xs text-gray-500 mt-0.5">{t("acq.msg.notifDesc")}</p>
        </div>
      </div>

      {/* Modal nouveau message */}
      {showNewConv && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#0A2342]">{t("acq.msg.modal.title")}</h3>
              <button onClick={() => setShowNewConv(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{t("acq.msg.modal.subject")}</label>
                <input
                  type="text"
                  placeholder={t("acq.msg.modal.subjectPlaceholder")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">{t("acq.msg.modal.message")}</label>
                <textarea
                  rows={4}
                  maxLength={500}
                  placeholder={t("acq.msg.modal.messagePlaceholder")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowNewConv(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 cursor-pointer hover:bg-gray-50">
                  {t("acq.msg.modal.cancel")}
                </button>
                <button
                  onClick={() => {
                    const newConv: Conversation = {
                      id: `c${Date.now()}`,
                      titre: t("acq.msg.newConvTitle"),
                      projet: "Résidence Les Jasmin",
                      promoteur: "Groupe IMMOTEC Algérie",
                      nonLus: 0,
                      messages: [{
                        id: `m${Date.now()}`,
                        auteur: "promoteur",
                        contenu: t("acq.msg.autoReply"),
                        date: dateStr(0),
                        heure: heure(0),
                        lu: true,
                      }],
                    };
                    setConversations((prev) => [newConv, ...prev]);
                    setConvActive(newConv.id);
                    setShowNewConv(false);
                  }}
                  className="flex-1 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-bold hover:bg-[#0d2d54] cursor-pointer"
                >
                  {t("acq.msg.modal.send")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
