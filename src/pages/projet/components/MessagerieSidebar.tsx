import { useState, useRef, useEffect } from "react";

interface Message {
  id: string;
  auteur: "acquereur" | "promoteur";
  contenu: string;
  heure: string;
}

interface MessagerieSidebarProps {
  nomProjet: string;
  nomPromoteur: string;
}

const PROMOTEUR_REPLIES = [
  "Merci pour votre message ! Un conseiller vous rappellera sous 24h.",
  "Bonjour ! Je transmets votre question à notre équipe commerciale.",
  "Bien reçu. Nos conseillers sont disponibles du lundi au samedi de 9h à 18h.",
  "Merci de l'intérêt que vous portez à notre projet. Nous vous recontactons très prochainement.",
  "Votre demande est enregistrée. Pour toute urgence, vous pouvez nous appeler directement.",
];

function getHeure() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function MessagerieSidebar({ nomProjet, nomPromoteur }: MessagerieSidebarProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      auteur: "promoteur",
      contenu: `Bonjour ! Bienvenue sur la fiche de ${nomProjet}. Comment puis-je vous aider ?`,
      heure: "09:00",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    }
  }, [open, messages]);

  const sendMessage = () => {
    const txt = input.trim();
    if (!txt) return;
    const msg: Message = { id: `m${Date.now()}`, auteur: "acquereur", contenu: txt, heure: getHeure() };
    setMessages((prev) => [...prev, msg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply: Message = {
        id: `r${Date.now()}`,
        auteur: "promoteur",
        contenu: PROMOTEUR_REPLIES[Math.floor(Math.random() * PROMOTEUR_REPLIES.length)],
        heure: getHeure(),
      };
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
      if (!open) setUnread((n) => n + 1);
    }, 1600 + Math.random() * 800);
  };

  return (
    <div className="relative">
      {/* Trigger button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 bg-white border border-gray-100 rounded-2xl hover:border-[#C9A227]/40 transition-all cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 group-hover:bg-[#0A2342]/10 transition-colors">
            <i className="ri-message-3-line text-[#0A2342] text-lg" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Chat avec le promoteur</p>
            <p className="text-xs text-gray-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              En ligne · Répond en &lt; 24h
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-[#C9A227] text-[#0A2342] text-[10px] font-bold">
              {unread}
            </span>
          )}
          {open ? <i className="ri-arrow-up-s-line text-gray-400 text-lg" /> : <i className="ri-arrow-down-s-line text-gray-400 text-lg" />}
        </div>
      </button>

      {/* Chat panel */}
      {open && (
        <div className="mt-2 bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col" style={{ height: "380px" }}>
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[#0A2342] shrink-0">
            <div className="w-8 h-8 rounded-full bg-[#C9A227]/20 flex items-center justify-center shrink-0">
              <i className="ri-building-2-line text-[#C9A227] text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-xs truncate">{nomPromoteur}</p>
              <p className="text-white/50 text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                Disponible
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer transition-colors shrink-0">
              <i className="ri-close-line text-white/70 text-sm" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#F8F8F8]">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-2 ${msg.auteur === "acquereur" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 text-[10px] font-bold ${msg.auteur === "promoteur" ? "bg-[#0A2342] text-white" : "bg-[#C9A227] text-[#0A2342]"}`}>
                  {msg.auteur === "promoteur" ? "P" : "M"}
                </div>
                <div className={`max-w-[78%] flex flex-col gap-0.5 ${msg.auteur === "acquereur" ? "items-end" : "items-start"}`}>
                  <div className={`px-3 py-2 rounded-xl text-xs leading-relaxed ${msg.auteur === "acquereur" ? "bg-[#0A2342] text-white rounded-tr-none" : "bg-white text-[#0A2342] rounded-tl-none border border-gray-100"}`}>
                    {msg.contenu}
                  </div>
                  <span className="text-[9px] text-gray-400">{msg.heure}</span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center">
                <div className="w-6 h-6 rounded-full bg-[#0A2342] flex items-center justify-center text-[10px] font-bold text-white shrink-0">P</div>
                <div className="bg-white border border-gray-100 rounded-xl rounded-tl-none px-3 py-2 flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-2.5 border-t border-gray-100 bg-white shrink-0">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                placeholder="Votre question..."
                maxLength={300}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#C9A227] bg-gray-50"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                className="w-8 h-8 flex items-center justify-center bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <i className="ri-send-plane-fill text-xs" />
              </button>
            </div>
            <p className="text-[9px] text-gray-400 mt-1 px-1">Réponse sous 24h · Pour urgences : WhatsApp</p>
          </div>
        </div>
      )}
    </div>
  );
}
