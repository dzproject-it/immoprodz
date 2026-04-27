import { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { sendNouveauMessage } from "@/services/emailService";

interface Message {
  id: string;
  expediteur: "acquereur" | "promoteur";
  contenu: string;
  heure: string;
  lu: boolean;
  type: "texte" | "document" | "image";
  fichier?: string;
}

interface Conversation {
  id: string;
  promoteur: { id: string; nom: string; avatar: string; wilaya: string; en_ligne: boolean; derniere_activite: string };
  projet: string;
  messages: Message[];
  non_lus: number;
  epinglee: boolean;
  statut: "active" | "archivee";
}

const CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    promoteur: { id: "p1", nom: "Groupe IMMOTEC Algérie", avatar: "IM", wilaya: "Alger", en_ligne: true, derniere_activite: "En ligne" },
    projet: "Résidence Les Jasmin",
    non_lus: 2,
    epinglee: true,
    statut: "active",
    messages: [
      { id: "m1", expediteur: "acquereur", contenu: "Bonjour, je suis intéressé par le F4 au 3ème étage de la Résidence Les Jasmin. Est-il encore disponible ?", heure: "09:15", lu: true, type: "texte" },
      { id: "m2", expediteur: "promoteur", contenu: "Bonjour ! Oui, le bien JAS-F4-301 est toujours disponible. C'est un F4 de 135m² au 3ème étage avec une belle vue. Prix : 36 000 000 DA.", heure: "09:32", lu: true, type: "texte" },
      { id: "m3", expediteur: "acquereur", contenu: "Excellent ! Pouvez-vous me donner plus de détails sur les finitions et les équipements inclus ?", heure: "09:45", lu: true, type: "texte" },
      { id: "m4", expediteur: "promoteur", contenu: "Bien sûr ! Les finitions comprennent : carrelage grès cérame 60x60, menuiserie aluminium double vitrage, cuisine équipée avec électroménager, salle de bain en marbre. Ascenseur, parking souterrain inclus.", heure: "10:02", lu: true, type: "texte" },
      { id: "m5", expediteur: "promoteur", contenu: "Je vous envoie également la brochure complète avec les plans.", heure: "10:03", lu: true, type: "document", fichier: "Brochure_Les_Jasmin.pdf" },
      { id: "m6", expediteur: "acquereur", contenu: "Merci beaucoup ! Est-ce que je peux organiser une visite ce week-end ?", heure: "10:20", lu: true, type: "texte" },
      { id: "m7", expediteur: "promoteur", contenu: "Absolument ! Nous sommes disponibles samedi de 10h à 17h et dimanche de 10h à 14h. Quel créneau vous convient ?", heure: "10:35", lu: false, type: "texte" },
      { id: "m8", expediteur: "promoteur", contenu: "N'hésitez pas à nous appeler au 0550 123 456 pour confirmer votre visite.", heure: "10:36", lu: false, type: "texte" },
    ],
  },
  {
    id: "c2",
    promoteur: { id: "p2", nom: "SARL Bâti Maghreb", avatar: "BM", wilaya: "Oran", en_ligne: false, derniere_activite: "Il y a 2h" },
    projet: "Cité El Amal",
    non_lus: 0,
    epinglee: false,
    statut: "active",
    messages: [
      { id: "m9", expediteur: "acquereur", contenu: "Bonjour, votre projet Cité El Amal est-il éligible au dispositif LPA ?", heure: "Hier 14:20", lu: true, type: "texte" },
      { id: "m10", expediteur: "promoteur", contenu: "Bonjour ! Oui, notre projet est entièrement éligible LPA et CNL. Nous pouvons vous accompagner dans toutes les démarches administratives.", heure: "Hier 15:45", lu: true, type: "texte" },
      { id: "m11", expediteur: "acquereur", contenu: "Parfait, merci pour l'information. Je reviendrai vers vous prochainement.", heure: "Hier 16:00", lu: true, type: "texte" },
    ],
  },
  {
    id: "c3",
    promoteur: { id: "p3", nom: "EURL Constantine Invest", avatar: "CI", wilaya: "Constantine", en_ligne: true, derniere_activite: "En ligne" },
    projet: "Les Terrasses de Constantine",
    non_lus: 1,
    epinglee: false,
    statut: "active",
    messages: [
      { id: "m12", expediteur: "acquereur", contenu: "Bonjour, je souhaite avoir des informations sur le duplex TC-DUP-901.", heure: "Lun 11:00", lu: true, type: "texte" },
      { id: "m13", expediteur: "promoteur", contenu: "Bonjour ! Le duplex TC-DUP-901 est un bien exceptionnel de 240m² sur 2 niveaux avec terrasse panoramique. Prix : 90 000 000 DA. Livraison prévue juin 2026.", heure: "Lun 11:30", lu: false, type: "texte" },
    ],
  },
  {
    id: "c4",
    promoteur: { id: "p6", nom: "Groupe Baie d'Annaba", avatar: "BA", wilaya: "Annaba", en_ligne: false, derniere_activite: "Il y a 1 jour" },
    projet: "Résidence Annaba Bay",
    non_lus: 0,
    epinglee: false,
    statut: "archivee",
    messages: [
      { id: "m14", expediteur: "acquereur", contenu: "Bonjour, avez-vous des F3 disponibles avec vue mer ?", heure: "Sem. dern.", lu: true, type: "texte" },
      { id: "m15", expediteur: "promoteur", contenu: "Oui ! Le bien ABY-F3-201 offre une vue mer partielle depuis le balcon. 98m², 25 000 000 DA.", heure: "Sem. dern.", lu: true, type: "texte" },
    ],
  },
];

const SUGGESTIONS = [
  "Est-ce que le bien est encore disponible ?",
  "Pouvez-vous m'envoyer les plans ?",
  "Je souhaite organiser une visite",
  "Quelles sont les modalités de paiement ?",
  "Le projet est-il éligible CNL/LPA ?",
];

export default function MessageriePage() {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [activeConv, setActiveConv] = useState<Conversation>(CONVERSATIONS[0]);
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState<"all" | "active" | "archivee">("all");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [notifToast, setNotifToast] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConv.messages]);

  // Marquer comme lus quand on ouvre une conversation
  const openConversation = (conv: Conversation) => {
    setConversations((prev) =>
      prev.map((c) => c.id === conv.id ? { ...c, non_lus: 0, messages: c.messages.map((m) => ({ ...m, lu: true })) } : c)
    );
    setActiveConv({ ...conv, non_lus: 0, messages: conv.messages.map((m) => ({ ...m, lu: true })) });
    setShowSuggestions(false);
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const msg: Message = {
      id: `m${Date.now()}`,
      expediteur: "acquereur",
      contenu: newMessage.trim(),
      heure: new Date().toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit" }),
      lu: false,
      type: "texte",
    };

    const updatedConv = { ...activeConv, messages: [...activeConv.messages, msg] };
    setActiveConv(updatedConv);
    setConversations((prev) => prev.map((c) => c.id === activeConv.id ? updatedConv : c));
    setNewMessage("");
    setShowSuggestions(false);

    // Envoi email de notification au promoteur
    sendNouveauMessage({
      nom: "Kamel",
      expediteur: "Vous",
      projet: activeConv.projet,
      apercu: msg.contenu.substring(0, 80) + (msg.contenu.length > 80 ? "..." : ""),
      lien: `${window.location.origin}/messagerie`,
    }, "bchetti_1979@icloud.com").then((res) => {
      if (res.success) {
        console.log("Notification email envoyée au promoteur");
      }
    });

    // Simuler réponse promoteur
    setIsTyping(true);
    setTimeout(() => {
      const reponses = [
        "Merci pour votre message ! Nous allons traiter votre demande dans les plus brefs délais.",
        "Bien reçu ! Un de nos conseillers va vous contacter très prochainement.",
        "Parfait ! Nous vous confirmons la disponibilité et vous enverrons plus d'informations.",
        "Merci de votre intérêt ! Nous sommes disponibles pour vous accompagner dans votre projet.",
      ];
      const reponse: Message = {
        id: `m${Date.now() + 1}`,
        expediteur: "promoteur",
        contenu: reponses[Math.floor(Math.random() * reponses.length)],
        heure: new Date().toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit" }),
        lu: false,
        type: "texte",
      };
      setIsTyping(false);
      const withReponse = { ...updatedConv, messages: [...updatedConv.messages, reponse] };
      setActiveConv(withReponse);
      setConversations((prev) => prev.map((c) => c.id === activeConv.id ? withReponse : c));
      setNotifToast(`Nouveau message de ${activeConv.promoteur.nom}`);
      setTimeout(() => setNotifToast(""), 3000);
      
      // Envoi email de notification à l'acquéreur pour la réponse
      sendNouveauMessage({
        nom: "Kamel",
        expediteur: activeConv.promoteur.nom,
        projet: activeConv.projet,
        apercu: reponse.contenu.substring(0, 80) + (reponse.contenu.length > 80 ? "..." : ""),
        lien: `${window.location.origin}/messagerie`,
      }, "bchetti_1979@icloud.com").then((res) => {
        if (res.success) {
          console.log("Notification email envoyée à l'acquéreur");
        }
      });
    }, 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const toggleEpingle = (id: string) => {
    setConversations((prev) => prev.map((c) => c.id === id ? { ...c, epinglee: !c.epinglee } : c));
  };

  const filteredConvs = useMemo(() => {
    let list = conversations;
    if (filterStatut !== "all") list = list.filter((c) => c.statut === filterStatut);
    if (search) list = list.filter((c) => c.promoteur.nom.toLowerCase().includes(search.toLowerCase()) || c.projet.toLowerCase().includes(search.toLowerCase()));
    return [...list].sort((a, b) => {
      if (a.epinglee && !b.epinglee) return -1;
      if (!a.epinglee && b.epinglee) return 1;
      return b.non_lus - a.non_lus;
    });
  }, [conversations, filterStatut, search]);

  const totalNonLus = conversations.reduce((s, c) => s + c.non_lus, 0);

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Toast notification */}
      {notifToast && (
        <div className="fixed top-24 right-4 z-50 flex items-center gap-3 px-4 py-3 bg-[#0A2342] text-white rounded-xl shadow-lg animate-pulse max-w-xs">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#C9A227] shrink-0">
            <i className="ri-message-3-line text-[#0A2342] text-sm" />
          </div>
          <p className="text-xs font-semibold">{notifToast}</p>
        </div>
      )}

      <div className="pt-20 h-screen flex flex-col">
        {/* Header */}
        <div className="bg-[#0A2342] px-4 md:px-8 py-4 flex items-center justify-between gap-4 flex-wrap shrink-0">
          <div className="flex items-center gap-3">
            <Link to="/espace-acquereur" className="text-white/50 hover:text-white/80 cursor-pointer transition-colors">
              <i className="ri-arrow-left-line text-lg" />
            </Link>
            <div>
              <h1 className="text-white font-bold text-base flex items-center gap-2">
                {t("msg.title")}
                {totalNonLus > 0 && (
                  <span className="w-5 h-5 bg-[#C9A227] text-[#0A2342] text-[10px] font-bold rounded-full flex items-center justify-center">{totalNonLus}</span>
                )}
              </h1>
              <p className="text-white/40 text-xs">{conversations.filter((c) => c.promoteur.en_ligne).length} {t("msg.online")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
              <i className="ri-filter-line" /> {t("msg.filter")}
            </button>
          </div>
        </div>

        {/* Corps messagerie */}
        <div className="flex flex-1 overflow-hidden max-w-6xl w-full mx-auto px-4 md:px-8 py-4 gap-4">
          {/* Sidebar conversations */}
          <div className="w-80 shrink-0 flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Recherche */}
            <div className="p-3 border-b border-gray-100">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("msg.search")}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div className="flex gap-1 mt-2">
                {[
                  { val: "all", label: t("msg.tab.all") },
                  { val: "active", label: t("msg.tab.active") },
                  { val: "archivee", label: t("msg.tab.archived") },
                ].map((f) => (
                  <button
                    key={f.val}
                    onClick={() => setFilterStatut(f.val as typeof filterStatut)}
                    className={`flex-1 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${filterStatut === f.val ? "bg-[#0A2342] text-white" : "text-gray-400 hover:text-gray-600"}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Liste conversations */}
            <div className="flex-1 overflow-y-auto">
              {filteredConvs.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => openConversation(conv)}
                  className={`w-full flex items-start gap-3 p-4 border-b border-gray-50 transition-colors cursor-pointer text-left ${activeConv.id === conv.id ? "bg-[#C9A227]/5 border-l-2 border-l-[#C9A227]" : "hover:bg-gray-50"}`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${activeConv.id === conv.id ? "bg-[#C9A227] text-[#0A2342]" : "bg-[#0A2342]"}`}>
                      {conv.promoteur.avatar}
                    </div>
                    {conv.promoteur.en_ligne && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <div className="flex items-center gap-1 min-w-0">
                        {conv.epinglee && <i className="ri-pushpin-fill text-[#C9A227] text-[10px] shrink-0" />}
                        <p className={`text-sm truncate ${conv.non_lus > 0 ? "font-bold text-[#0A2342]" : "font-medium text-gray-700"}`}>{conv.promoteur.nom}</p>
                      </div>
                      {conv.non_lus > 0 && (
                        <span className="w-5 h-5 bg-[#C9A227] text-[#0A2342] text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">{conv.non_lus}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-[#C9A227] font-medium truncate">{conv.projet}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {conv.messages[conv.messages.length - 1]?.contenu}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Zone de chat */}
          <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden min-w-0">
            {/* Header conversation */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-[#0A2342] flex items-center justify-center text-white text-sm font-bold">
                    {activeConv.promoteur.avatar}
                  </div>
                  {activeConv.promoteur.en_ligne && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0A2342]">{activeConv.promoteur.nom}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${activeConv.promoteur.en_ligne ? "bg-emerald-500" : "bg-gray-300"}`} />
                    {activeConv.promoteur.derniere_activite} · {activeConv.promoteur.wilaya}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">
                  <i className="ri-building-2-line mr-1" />{activeConv.projet}
                </span>
                <button
                  onClick={() => toggleEpingle(activeConv.id)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${conversations.find((c) => c.id === activeConv.id)?.epinglee ? "bg-[#C9A227]/10 text-[#C9A227]" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                  title={t("msg.pin")}
                >
                  <i className="ri-pushpin-line text-sm" />
                </button>
                <Link
                  to="/projet/1"
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                  title={t("msg.viewProject")}
                >
                  <i className="ri-external-link-line text-sm" />
                </Link>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Date séparateur */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-[10px] text-gray-400 font-medium px-2">Aujourd&apos;hui</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              {activeConv.messages.map((msg) => {
                const isAcquereur = msg.expediteur === "acquereur";
                return (
                  <div key={msg.id} className={`flex ${isAcquereur ? "justify-end" : "justify-start"} gap-2`}>
                    {!isAcquereur && (
                      <div className="w-7 h-7 rounded-full bg-[#0A2342] flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-1">
                        {activeConv.promoteur.avatar}
                      </div>
                    )}
                    <div className={`max-w-[70%] ${isAcquereur ? "items-end" : "items-start"} flex flex-col gap-1`}>
                      {msg.type === "document" ? (
                        <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${isAcquereur ? "bg-[#0A2342] text-white rounded-br-sm" : "bg-gray-100 text-[#0A2342] rounded-bl-sm"}`}>
                          <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${isAcquereur ? "bg-white/20" : "bg-[#C9A227]/20"}`}>
                            <i className={`ri-file-pdf-line ${isAcquereur ? "text-white" : "text-[#C9A227]"} text-sm`} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{msg.fichier}</p>
                            <p className={`text-[10px] ${isAcquereur ? "text-white/60" : "text-gray-400"}`}>{t("msg.document")}</p>
                          </div>
                          <button className={`w-7 h-7 flex items-center justify-center rounded-lg ${isAcquereur ? "bg-white/20 hover:bg-white/30" : "bg-[#0A2342]/10 hover:bg-[#0A2342]/20"} cursor-pointer transition-colors`}>
                            <i className={`ri-download-2-line ${isAcquereur ? "text-white" : "text-[#0A2342]"} text-sm`} />
                          </button>
                        </div>
                      ) : (
                        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isAcquereur ? "bg-[#0A2342] text-white rounded-br-sm" : "bg-gray-100 text-[#0A2342] rounded-bl-sm"}`}>
                          {msg.contenu}
                        </div>
                      )}
                      <div className={`flex items-center gap-1 ${isAcquereur ? "flex-row-reverse" : ""}`}>
                        <span className="text-[10px] text-gray-400">{msg.heure}</span>
                        {isAcquereur && (
                          <i className={`text-[10px] ${msg.lu ? "ri-check-double-line text-[#C9A227]" : "ri-check-line text-gray-400"}`} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Indicateur "en train d'écrire" */}
              {isTyping && (
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#0A2342] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                    {activeConv.promoteur.avatar}
                  </div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {showSuggestions && (
              <div className="px-4 pb-2 flex gap-2 flex-wrap">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setNewMessage(s); setShowSuggestions(false); inputRef.current?.focus(); }}
                    className="text-xs px-3 py-1.5 bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] rounded-full transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Zone de saisie */}
            <div className="px-4 py-3 border-t border-gray-100 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSuggestions(!showSuggestions)}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer shrink-0 ${showSuggestions ? "bg-[#C9A227]/20 text-[#C9A227]" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
                  title={t("msg.suggestions.title")}
                >
                  <i className="ri-lightbulb-line text-sm" />
                </button>
                <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-400 transition-colors cursor-pointer shrink-0">
                  <i className="ri-attachment-line text-sm" />
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t("msg.send")}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] min-w-0"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] transition-colors cursor-pointer shrink-0 disabled:opacity-40"
                >
                  <i className="ri-send-plane-fill text-sm" />
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 text-center">
                {t("msg.enter")} <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[9px]">Entrée</kbd> {t("msg.enter.send")} · <i className="ri-shield-check-line" /> {t("msg.encrypted")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
