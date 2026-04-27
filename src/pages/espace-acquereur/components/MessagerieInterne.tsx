import { useState, useRef, useEffect } from "react";
import { projets } from "@/mocks/projets";

interface Message {
  id: string;
  auteur: "acquereur" | "promoteur" | "systeme";
  contenu: string;
  date: string;
  heure: string;
  lu: boolean;
  type?: "texte" | "document" | "visite" | "info";
  attachement?: { nom: string; taille: string; icon: string };
}

interface Conversation {
  id: string;
  projetId: string;
  promoteur: string;
  sujet: string;
  messages: Message[];
  nonLus: number;
  statut: "actif" | "archive" | "en_attente";
  priorite: "normale" | "urgente";
  lastActivity: string;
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
function relatif(offsetDays: number, offsetMin = 0): string {
  if (offsetDays === 0 && offsetMin < 60) return `Il y a ${offsetMin} min`;
  if (offsetDays === 0) return "Aujourd'hui";
  if (offsetDays === 1) return "Hier";
  return `Il y a ${offsetDays} jours`;
}

const CONVERSATIONS_INIT: Conversation[] = [
  {
    id: "conv1",
    projetId: "1",
    promoteur: "Groupe IMMOTEC Algérie",
    sujet: "Réservation bien JAS-F4-301",
    statut: "actif",
    priorite: "normale",
    nonLus: 2,
    lastActivity: relatif(0, 25),
    messages: [
      {
        id: "m1",
        auteur: "systeme",
        contenu: "Conversation ouverte suite à votre réservation du 20 avril 2026",
        date: dateStr(4),
        heure: "09:00",
        lu: true,
        type: "info",
      },
      {
        id: "m2",
        auteur: "promoteur",
        contenu: "Bonjour ! Félicitations pour votre réservation du bien JAS-F4-301. Nous sommes ravis de vous accueillir dans la Résidence Les Jasmin. Toute notre équipe est à votre disposition pour vous accompagner.",
        date: dateStr(3),
        heure: "09:15",
        lu: true,
        type: "texte",
      },
      {
        id: "m3",
        auteur: "acquereur",
        contenu: "Merci beaucoup ! Pourriez-vous me communiquer le dernier rapport d'avancement des travaux ? Je voudrais suivre l'évolution du chantier.",
        date: dateStr(2),
        heure: "14:30",
        lu: true,
        type: "texte",
      },
      {
        id: "m4",
        auteur: "promoteur",
        contenu: "Voici le rapport de chantier du mois d'avril. L'avancement est à 75%, conformément au calendrier prévu.",
        date: dateStr(2),
        heure: "16:10",
        lu: true,
        type: "document",
        attachement: { nom: "Rapport_chantier_Avril2026.pdf", taille: "2.4 Mo", icon: "ri-file-pdf-line" },
      },
      {
        id: "m5",
        auteur: "acquereur",
        contenu: "Parfait, merci. J'aimerais organiser une visite du chantier ce samedi si possible ?",
        date: dateStr(1),
        heure: "10:45",
        lu: true,
        type: "texte",
      },
      {
        id: "m6",
        auteur: "promoteur",
        contenu: "Absolument ! Je vous confirme une visite ce samedi 26 avril à 10h. Présentez-vous à l'entrée principale du chantier muni d'une pièce d'identité. Un casque de protection vous sera remis sur place.",
        date: dateStr(0),
        heure: heure(45),
        lu: false,
        type: "visite",
      },
      {
        id: "m7",
        auteur: "promoteur",
        contenu: "N'hésitez pas à nous contacter si vous avez des questions supplémentaires avant votre visite.",
        date: dateStr(0),
        heure: heure(25),
        lu: false,
        type: "texte",
      },
    ],
  },
  {
    id: "conv2",
    projetId: "6",
    promoteur: "Groupe Baie d'Annaba",
    sujet: "Renseignements — F3 vue mer",
    statut: "actif",
    priorite: "normale",
    nonLus: 0,
    lastActivity: relatif(2),
    messages: [
      {
        id: "m8",
        auteur: "acquereur",
        contenu: "Bonjour, je suis intéressé par un appartement F3 avec vue mer. Avez-vous encore des disponibilités à l'étage 4 ou 5 ?",
        date: dateStr(3),
        heure: "11:00",
        lu: true,
        type: "texte",
      },
      {
        id: "m9",
        auteur: "promoteur",
        contenu: "Bonjour ! Nous avons effectivement un F3 disponible au 4ème étage avec vue directe sur la mer. Surface : 98 m², prix : 25 000 000 DA. Je vous transmets la fiche technique détaillée.",
        date: dateStr(2),
        heure: "09:30",
        lu: true,
        type: "texte",
      },
      {
        id: "m10",
        auteur: "promoteur",
        contenu: "Fiche technique et plans du bien ABY-F3-401",
        date: dateStr(2),
        heure: "09:35",
        lu: true,
        type: "document",
        attachement: { nom: "Fiche_ABY-F3-401.pdf", taille: "1.8 Mo", icon: "ri-file-pdf-line" },
      },
    ],
  },
  {
    id: "conv3",
    projetId: "3",
    promoteur: "EURL Constantine Invest",
    sujet: "Question financement CNL",
    statut: "en_attente",
    priorite: "urgente",
    nonLus: 1,
    lastActivity: relatif(1),
    messages: [
      {
        id: "m11",
        auteur: "acquereur",
        contenu: "Bonjour, votre projet est-il éligible au financement CNL ? J'ai un revenu mensuel de 65 000 DA.",
        date: dateStr(2),
        heure: "15:20",
        lu: true,
        type: "texte",
      },
      {
        id: "m12",
        auteur: "promoteur",
        contenu: "Bonjour ! Notre projet Les Terrasses de Constantine n'est malheureusement pas éligible au dispositif CNL. Cependant, nous proposons des facilités de paiement sur 36 mois avec un apport de seulement 15%. Souhaitez-vous plus d'informations sur nos conditions de paiement ?",
        date: dateStr(1),
        heure: "08:45",
        lu: false,
        type: "texte",
      },
    ],
  },
];

const REPLY_TEMPLATES = [
  "Bonjour, je souhaite des informations complémentaires sur ce projet.",
  "Quelles sont les conditions de paiement ?",
  "Pouvez-vous me confirmer la date de livraison ?",
  "Je souhaite organiser une visite de chantier.",
  "Quels documents dois-je préparer pour la réservation ?",
];

const PROMOTEUR_AUTO_REPLIES = [
  "Merci pour votre message. Notre équipe commerciale vous répondra dans les plus brefs délais (délai max 24h).",
  "Bien reçu ! Un conseiller dédié va prendre en charge votre demande.",
  "Votre message a bien été transmis au gestionnaire du projet. Nous revenons vers vous rapidement.",
  "Nous vous remercions de l'intérêt que vous portez à notre projet. Votre demande est bien enregistrée.",
];

interface Props {
  nomAcquereur: string;
}

export default function MessagerieInterne({ nomAcquereur }: Props) {
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS_INIT);
  const [convActive, setConvActive] = useState<string>("conv1");
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [filterStatut, setFilterStatut] = useState<"tout" | "actif" | "en_attente" | "archive">("tout");
  const [searchConv, setSearchConv] = useState("");
  const [newForm, setNewForm] = useState({ projetId: "", sujet: "", message: "", priorite: "normale" as "normale" | "urgente" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conv = conversations.find((c) => c.id === convActive);
  const projet = conv ? projets.find((p) => p.id === conv.projetId) : null;
  const totalNonLus = conversations.reduce((s, c) => s + c.nonLus, 0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [convActive, conversations]);

  useEffect(() => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convActive
          ? { ...c, nonLus: 0, messages: c.messages.map((m) => ({ ...m, lu: true })) }
          : c
      )
    );
  }, [convActive]);

  const sendMessage = (txt?: string) => {
    const content = (txt ?? input).trim();
    if (!content) return;
    const newMsg: Message = {
      id: `m${Date.now()}`,
      auteur: "acquereur",
      contenu: content,
      date: dateStr(0),
      heure: heure(0),
      lu: true,
      type: "texte",
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convActive ? { ...c, messages: [...c.messages, newMsg], lastActivity: "À l'instant" } : c
      )
    );
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      const reply: Message = {
        id: `m${Date.now() + 1}`,
        auteur: "promoteur",
        contenu: PROMOTEUR_AUTO_REPLIES[Math.floor(Math.random() * PROMOTEUR_AUTO_REPLIES.length)],
        date: dateStr(0),
        heure: heure(0),
        lu: true,
        type: "texte",
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convActive ? { ...c, messages: [...c.messages, reply] } : c
        )
      );
      setIsTyping(false);
    }, 1800 + Math.random() * 800);
  };

  const handleNewConv = () => {
    if (!newForm.projetId || !newForm.sujet || !newForm.message) return;
    const p = projets.find((x) => x.id === newForm.projetId);
    if (!p) return;
    const newConv: Conversation = {
      id: `conv${Date.now()}`,
      projetId: newForm.projetId,
      promoteur: p.promoteur,
      sujet: newForm.sujet,
      statut: "actif",
      priorite: newForm.priorite,
      nonLus: 1,
      lastActivity: "À l'instant",
      messages: [
        {
          id: `m${Date.now()}`,
          auteur: "systeme",
          contenu: `Nouvelle conversation ouverte le ${dateStr(0)}`,
          date: dateStr(0),
          heure: heure(0),
          lu: true,
          type: "info",
        },
        {
          id: `m${Date.now() + 1}`,
          auteur: "acquereur",
          contenu: newForm.message,
          date: dateStr(0),
          heure: heure(0),
          lu: true,
          type: "texte",
        },
        {
          id: `m${Date.now() + 2}`,
          auteur: "promoteur",
          contenu: "Bonjour ! Votre message a bien été reçu. Un conseiller vous contactera dans les plus brefs délais.",
          date: dateStr(0),
          heure: heure(0),
          lu: false,
          type: "texte",
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setConvActive(newConv.id);
    setShowNewModal(false);
    setNewForm({ projetId: "", sujet: "", message: "", priorite: "normale" });
  };

  const filteredConvs = conversations.filter((c) => {
    const statutOk = filterStatut === "tout" || c.statut === filterStatut;
    const searchOk = !searchConv || c.sujet.toLowerCase().includes(searchConv.toLowerCase()) || c.promoteur.toLowerCase().includes(searchConv.toLowerCase());
    return statutOk && searchOk;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">Messagerie</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {conversations.length} conversation{conversations.length > 1 ? "s" : ""}
            {totalNonLus > 0 && <span className="ml-2 text-[#C9A227] font-semibold">· {totalNonLus} non lu{totalNonLus > 1 ? "s" : ""}</span>}
          </p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line" />
          Nouveau message
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ height: 560 }}>

        {/* ─── Sidebar conversations ─── */}
        <div className="bg-white border border-gray-100 rounded-2xl flex flex-col overflow-hidden">
          {/* Recherche + filtre */}
          <div className="p-3 border-b border-gray-100 space-y-2">
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchConv}
                onChange={(e) => setSearchConv(e.target.value)}
                placeholder="Rechercher..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-100 rounded-lg bg-[#F8F8F8] focus:outline-none focus:border-[#C9A227]"
              />
            </div>
            <div className="flex gap-1">
              {[
                { key: "tout", label: "Tout" },
                { key: "actif", label: "Actif" },
                { key: "en_attente", label: "En att." },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilterStatut(f.key as typeof filterStatut)}
                  className={`flex-1 text-[10px] font-bold py-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${filterStatut === f.key ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Liste */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {filteredConvs.length === 0 && (
              <div className="p-6 text-center text-xs text-gray-400">Aucune conversation</div>
            )}
            {filteredConvs.map((c) => {
              const p = projets.find((x) => x.id === c.projetId);
              const isActive = convActive === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setConvActive(c.id)}
                  className={`w-full flex items-start gap-3 p-3.5 text-left transition-colors cursor-pointer ${isActive ? "bg-[#0A2342]/5 border-l-2 border-[#C9A227]" : "hover:bg-gray-50"}`}
                >
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0">
                    {p ? (
                      <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                    ) : (
                      <div className="w-full h-full bg-[#C9A227]/20 flex items-center justify-center">
                        <i className="ri-building-2-line text-[#C9A227] text-sm" />
                      </div>
                    )}
                    {c.nonLus > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C9A227] text-[#0A2342] text-[9px] font-black rounded-full flex items-center justify-center">
                        {c.nonLus}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className={`text-xs font-bold truncate ${isActive ? "text-[#0A2342]" : "text-gray-700"}`}>{c.sujet}</p>
                      {c.priorite === "urgente" && (
                        <i className="ri-alarm-warning-line text-rose-500 text-xs shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 truncate">{c.promoteur}</p>
                    {c.messages.length > 0 && (
                      <p className="text-[10px] text-gray-300 truncate mt-0.5">
                        {c.messages[c.messages.length - 1].contenu}
                      </p>
                    )}
                    <p className="text-[9px] text-gray-300 mt-0.5">{c.lastActivity}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── Zone messages ─── */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl flex flex-col overflow-hidden">
          {conv && (
            <>
              {/* Header conversation */}
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
                {projet && (
                  <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
                    <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#0A2342] truncate">{conv.sujet}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                    <p className="text-[10px] text-gray-400">{conv.promoteur}</p>
                    {projet && <p className="text-[10px] text-[#C9A227]">{projet.nom}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {conv.priorite === "urgente" && (
                    <span className="text-[10px] font-bold px-2 py-1 bg-rose-100 text-rose-600 rounded-full flex items-center gap-1">
                      <i className="ri-alarm-warning-line text-[9px]" />
                      Urgent
                    </span>
                  )}
                  <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${conv.statut === "actif" ? "bg-emerald-100 text-emerald-700" : conv.statut === "en_attente" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"}`}>
                    {conv.statut === "actif" ? "Actif" : conv.statut === "en_attente" ? "En attente" : "Archivé"}
                  </span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {conv.messages.map((msg, idx) => {
                  const showDate = idx === 0 || conv.messages[idx - 1].date !== msg.date;

                  if (msg.auteur === "systeme") {
                    return (
                      <div key={msg.id} className="flex items-center gap-3 py-1">
                        <div className="flex-1 h-px bg-gray-100" />
                        <span className="text-[10px] text-gray-400 bg-gray-50 px-3 py-1 rounded-full whitespace-nowrap flex items-center gap-1.5">
                          <i className="ri-information-line text-[9px]" />
                          {msg.contenu}
                        </span>
                        <div className="flex-1 h-px bg-gray-100" />
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id}>
                      {showDate && idx > 0 && (
                        <div className="flex items-center gap-3 my-2">
                          <div className="flex-1 h-px bg-gray-100" />
                          <span className="text-[10px] text-gray-400 whitespace-nowrap">{msg.date}</span>
                          <div className="flex-1 h-px bg-gray-100" />
                        </div>
                      )}
                      <div className={`flex gap-2.5 ${msg.auteur === "acquereur" ? "flex-row-reverse" : ""}`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 text-xs font-bold ${msg.auteur === "promoteur" ? "bg-[#0A2342] text-white" : "bg-[#C9A227] text-[#0A2342]"}`}>
                          {msg.auteur === "promoteur" ? "P" : nomAcquereur.charAt(0)}
                        </div>
                        <div className={`max-w-[78%] flex flex-col gap-1 ${msg.auteur === "acquereur" ? "items-end" : "items-start"}`}>
                          {/* Bulle */}
                          {msg.type === "document" && msg.attachement ? (
                            <div className={`px-4 py-3 rounded-2xl ${msg.auteur === "acquereur" ? "bg-[#0A2342] rounded-tr-none" : "bg-[#F5F5F5] rounded-tl-none"}`}>
                              {msg.contenu && (
                                <p className={`text-sm mb-2 ${msg.auteur === "acquereur" ? "text-white" : "text-[#0A2342]"}`}>{msg.contenu}</p>
                              )}
                              <div className={`flex items-center gap-3 p-2.5 rounded-xl ${msg.auteur === "acquereur" ? "bg-white/10" : "bg-white border border-gray-200"}`}>
                                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-100 shrink-0">
                                  <i className={`${msg.attachement.icon} text-rose-500 text-sm`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-xs font-semibold truncate ${msg.auteur === "acquereur" ? "text-white" : "text-[#0A2342]"}`}>{msg.attachement.nom}</p>
                                  <p className={`text-[10px] ${msg.auteur === "acquereur" ? "text-white/60" : "text-gray-400"}`}>{msg.attachement.taille}</p>
                                </div>
                                <button className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20 cursor-pointer hover:bg-[#C9A227]/30 transition-colors">
                                  <i className="ri-download-2-line text-[#C9A227] text-sm" />
                                </button>
                              </div>
                            </div>
                          ) : msg.type === "visite" ? (
                            <div className={`px-4 py-3 rounded-2xl ${msg.auteur === "acquereur" ? "bg-[#0A2342] rounded-tr-none" : "bg-[#F5F5F5] rounded-tl-none"}`}>
                              <div className="flex items-center gap-2 mb-2">
                                <i className="ri-calendar-check-line text-[#C9A227] text-sm" />
                                <span className={`text-xs font-bold ${msg.auteur === "acquereur" ? "text-[#C9A227]" : "text-[#0A2342]"}`}>Visite confirmée</span>
                              </div>
                              <p className={`text-sm leading-relaxed ${msg.auteur === "acquereur" ? "text-white" : "text-[#0A2342]"}`}>{msg.contenu}</p>
                            </div>
                          ) : (
                            <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.auteur === "acquereur" ? "bg-[#0A2342] text-white rounded-tr-none" : "bg-[#F5F5F5] text-[#0A2342] rounded-tl-none"}`}>
                              {msg.contenu}
                            </div>
                          )}
                          {/* Heure + lu */}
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
                    <div className="bg-[#F5F5F5] rounded-2xl rounded-tl-none px-4 py-3 flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions rapides */}
              <div className="px-3 py-2 border-t border-gray-50 flex gap-2 overflow-x-auto">
                {REPLY_TEMPLATES.slice(0, 3).map((t) => (
                  <button
                    key={t}
                    onClick={() => sendMessage(t)}
                    className="shrink-0 text-[10px] text-[#0A2342] border border-gray-200 px-2.5 py-1 rounded-full hover:bg-[#C9A227]/10 hover:border-[#C9A227] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-gray-100">
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder="Écrivez votre message..."
                    maxLength={500}
                    className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none"
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isTyping}
                    className="w-10 h-10 flex items-center justify-center bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shrink-0"
                  >
                    <i className="ri-send-plane-fill text-sm" />
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-1.5 px-1">Entrée pour envoyer · Maj+Entrée pour saut de ligne</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── Modal nouveau message ─── */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#0A2342]">Nouveau message</h3>
              <button onClick={() => setShowNewModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Projet concerné</label>
                <select
                  value={newForm.projetId}
                  onChange={(e) => setNewForm((p) => ({ ...p, projetId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  <option value="">Sélectionner un projet...</option>
                  {projets.map((p) => (
                    <option key={p.id} value={p.id}>{p.nom} — {p.promoteur}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Sujet</label>
                <input
                  type="text"
                  value={newForm.sujet}
                  onChange={(e) => setNewForm((p) => ({ ...p, sujet: e.target.value }))}
                  placeholder="Ex: Question sur les finitions, Délai de livraison..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Priorité</label>
                <div className="flex gap-2">
                  {[
                    { v: "normale", label: "Normale", color: "border-emerald-300 bg-emerald-50 text-emerald-700" },
                    { v: "urgente", label: "Urgente", color: "border-rose-300 bg-rose-50 text-rose-600" },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      onClick={() => setNewForm((p) => ({ ...p, priorite: opt.v as "normale" | "urgente" }))}
                      className={`flex-1 py-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${newForm.priorite === opt.v ? opt.color : "border-gray-200 text-gray-400"}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Message</label>
                <textarea
                  rows={4}
                  value={newForm.message}
                  onChange={(e) => setNewForm((p) => ({ ...p, message: e.target.value }))}
                  maxLength={500}
                  placeholder="Décrivez votre demande en détail..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
                />
                <p className="text-[10px] text-gray-400 text-right mt-1">{newForm.message.length}/500</p>
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowNewModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 cursor-pointer hover:bg-gray-50 whitespace-nowrap">
                  Annuler
                </button>
                <button
                  onClick={handleNewConv}
                  disabled={!newForm.projetId || !newForm.sujet || !newForm.message}
                  className="flex-1 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-bold hover:bg-[#0d2d54] cursor-pointer disabled:opacity-40 disabled:cursor-default whitespace-nowrap"
                >
                  <i className="ri-send-plane-line mr-1.5" />
                  Envoyer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
