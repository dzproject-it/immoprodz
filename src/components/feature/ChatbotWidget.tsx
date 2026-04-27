import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  id: string;
  role: "bot" | "user";
  text: string;
  links?: { label: string; to: string }[];
  options?: string[];
  category?: string;
}

type Category = "projets" | "financement" | "juridique" | "compte" | "general";

const CATEGORY_CFG: Record<Category, { label: string; icon: string; color: string; bg: string }> = {
  projets:     { label: "Projets",     icon: "ri-building-2-line",       color: "text-[#0A2342]",  bg: "bg-[#0A2342]/5" },
  financement: { label: "Financement", icon: "ri-money-dollar-circle-line", color: "text-emerald-600", bg: "bg-emerald-50" },
  juridique:   { label: "Juridique",   icon: "ri-scales-3-line",          color: "text-amber-600",  bg: "bg-amber-50" },
  compte:      { label: "Mon compte",  icon: "ri-user-heart-line",        color: "text-[#C9A227]",  bg: "bg-[#C9A227]/10" },
  general:     { label: "Général",     icon: "ri-question-line",          color: "text-gray-500",   bg: "bg-gray-100" },
};

// ─── FAQ Knowledge Base ───────────────────────────────────────────────────────
const FAQ: {
  keywords: string[];
  answer: string;
  links?: { label: string; to: string }[];
  options?: string[];
  category: Category;
}[] = [
  // Greetings
  { keywords: ["bonjour", "salut", "allo", "bonsoir", "hello", "salam", "hi"],
    answer: "Bonjour ! Je suis l'assistant ImmoPromDZ. Je peux vous aider à trouver un projet, comprendre les dispositifs CNL/LPA, ou naviguer sur la plateforme. Que puis-je faire pour vous ?",
    options: ["Trouver un projet", "Financement CNL/LPA", "Vérifier un promoteur", "Mon espace acquéreur"],
    category: "general" },

  // Projets
  { keywords: ["trouver", "chercher", "projet", "promotions", "liste", "catalogue", "disponible"],
    answer: "Explorez tous nos projets sur la page Promotions avec des filtres avancés : wilaya, type, budget, superficie. La Carte interactive vous donne une vue géographique complète.",
    links: [{ label: "Voir les promotions", to: "/promotions" }, { label: "Carte interactive", to: "/carte" }],
    options: ["Filtrer par wilaya", "Projets haut standing", "Projets CNL/LPA"],
    category: "projets" },

  { keywords: ["wilaya", "alger", "oran", "constantine", "annaba", "setif", "blida", "tipaza", "region"],
    answer: "Nous couvrons 38 wilayas en Algérie. Utilisez le filtre Wilaya sur la page Promotions ou consultez la Carte des prix pour voir les prix médians par région.",
    links: [{ label: "Carte des prix", to: "/carte-des-prix" }, { label: "Annuaire wilayas", to: "/annuaire-wilayas" }],
    category: "projets" },

  { keywords: ["haut standing", "luxe", "premium", "prestige"],
    answer: "Nos projets haut standing incluent des résidences avec piscine, spa, ascenseur, finitions premium et vue mer ou panoramique. Filtrez par gamme « Haut standing » sur la page Promotions.",
    links: [{ label: "Projets haut standing", to: "/promotions" }],
    category: "projets" },

  { keywords: ["comparer", "comparaison", "comparateur", "différence", "côte à côte"],
    answer: "Notre comparateur côte à côte vous permet de comparer 2 ou 3 biens sur tous les critères : prix, superficie, équipements, conformité CNL/LPA et score global. Très pratique pour choisir !",
    links: [{ label: "Comparateur de biens", to: "/comparer-biens" }],
    category: "projets" },

  { keywords: ["carte", "localisation", "géo", "map", "géographique"],
    answer: "La Carte Interactive géolocalise tous les projets par wilaya. Cliquez sur un marqueur pour voir les détails. La Carte des prix montre les prix médians par zone avec une heatmap colorée.",
    links: [{ label: "Carte interactive", to: "/carte" }, { label: "Carte des prix", to: "/carte-des-prix" }],
    category: "projets" },

  { keywords: ["prix", "coût", "tarif", "budget", "combien"],
    answer: "Les prix varient selon la wilaya et la gamme. À Alger, comptez 220 000–420 000 DA/m². À Oran, 110 000–190 000 DA/m². Consultez notre Carte des prix pour les données détaillées par commune.",
    links: [{ label: "Carte des prix", to: "/carte-des-prix" }, { label: "Historique des prix", to: "/historique-prix" }],
    category: "projets" },

  // Financement
  { keywords: ["cnl", "lpa", "aadl", "financement", "crédit", "mensualit", "banque", "simuler", "prêt", "emprunt"],
    answer: "Trois dispositifs principaux :\n• **CNL** : aide non remboursable jusqu'à 700 000 DA pour revenus modestes\n• **LPA** : crédit CNEP à 1–3.5% sur 25–40 ans pour revenus jusqu'à 108 000 DA/mois\n• **AADL** : location-vente sur 25 ans\nNotre simulateur calcule vos mensualités précisément !",
    links: [{ label: "Simulateur de financement", to: "/financement" }],
    options: ["Conditions CNL détaillées", "Conditions LPA détaillées", "Calculer mes mensualités"],
    category: "financement" },

  { keywords: ["cnl", "condition", "éligible", "eligibl", "aide"],
    answer: "Éligibilité CNL : revenus inférieurs à 24 000 DA/mois, logement auprès d'un promoteur agréé, prix dans les plafonds par wilaya. L'aide varie de 300 000 à 700 000 DA selon les revenus. Le bien doit être votre résidence principale.",
    links: [{ label: "Simulateur CNL", to: "/financement" }],
    category: "financement" },

  { keywords: ["lpa", "condition", "promotionnel", "aidé", "cnep"],
    answer: "LPA (Logement Promotionnel Aidé) : revenus jusqu'à 108 000 DA/mois, prix plafonné par l'État, crédit CNEP à taux préférentiel (1–3.5%) sur 25–40 ans. Apport minimum 10% du prix.",
    links: [{ label: "Simulateur LPA", to: "/financement" }],
    category: "financement" },

  { keywords: ["mensualit", "calculer", "simulation", "simulateur", "remboursement", "apport"],
    answer: "Notre simulateur intègre 4 dispositifs (CNL, CNEP, BNA, AADL). Indiquez le prix du bien, votre apport et la durée souhaitée pour obtenir vos mensualités estimées en temps réel.",
    links: [{ label: "Lancer le simulateur", to: "/financement" }],
    category: "financement" },

  { keywords: ["plus-value", "investissement", "rentabilité", "rendement"],
    answer: "L'immobilier algérien affiche une hausse moyenne de 5–9% par an selon les wilayas. Alger et Annaba sont les plus dynamiques. Notre simulateur de plus-value calcule votre gain potentiel sur 5–20 ans.",
    links: [{ label: "Simulateur plus-value", to: "/simulateur-plus-value" }],
    category: "financement" },

  // Juridique
  { keywords: ["promoteur", "fiable", "verifier", "vérifier", "agrement", "agrément", "arnaque"],
    answer: "Pour vérifier un promoteur : 1) Demandez son numéro d'agrément DLEP. 2) Vérifiez son registre du commerce. 3) Visitez le chantier physiquement. 4) Lisez les avis clients. 5) Faites relire le contrat par un notaire.",
    links: [{ label: "Guide vérification promoteur", to: "/blog/verifier-fiabilite-promoteur-algerie" }],
    category: "juridique" },

  { keywords: ["acte", "notaire", "juridique", "contrat", "vente", "authentique"],
    answer: "La vente immobilière en Algérie comprend 3 étapes : 1) Contrat de réservation (acompte 5–10%). 2) Financement bancaire (2–4 mois). 3) Acte authentique chez le notaire. Comptez 3–6 mois au total.",
    links: [{ label: "Guide juridique complet", to: "/blog/acte-vente-immobilier-algerie-guide" }],
    category: "juridique" },

  { keywords: ["reservation", "réservation", "acompte", "contrat réservation"],
    answer: "Le contrat de réservation engage les deux parties. L'acompte est généralement de 5–10% du prix. En cas d'annulation par le promoteur, il doit rembourser le double. Faites-le relire par un notaire.",
    category: "juridique" },

  // Compte & Espace
  { keywords: ["espace", "acquéreur", "compte", "connexion", "connecter", "login", "tableau de bord"],
    answer: "L'Espace Acquéreur vous donne accès à : favoris, alertes personnalisées, brochures, visites, contrat, échéancier et historique live Supabase. Utilisez le mode démo avec email de démonstration + mot de passe demo1234.",
    links: [{ label: "Accéder à mon espace", to: "/espace-acquereur" }],
    category: "compte" },

  { keywords: ["favori", "sauvegarder", "enregistrer", "liste souhait", "coeur"],
    answer: "Cliquez sur le cœur de n'importe quelle carte projet pour l'ajouter à vos favoris. Vos favoris sont synchronisés avec Supabase si vous êtes connecté, sinon stockés localement.",
    links: [{ label: "Mes favoris", to: "/favoris" }],
    category: "compte" },

  { keywords: ["alerte", "notification", "dispo", "nouveau", "disponib", "sms", "email"],
    answer: "Créez des alertes personnalisées avec vos critères (wilaya, type, budget, superficie) et choisissez votre canal (email, SMS ou les deux). Vous serez notifié dès qu'un bien correspondant est disponible.",
    links: [{ label: "Gérer mes alertes", to: "/espace-acquereur" }],
    category: "compte" },

  { keywords: ["visite", "visiter", "rdv", "rendez-vous", "rendez vous", "programmer"],
    answer: "Demandez une visite depuis la fiche d'un projet en cliquant sur « Demander une visite ». Renseignez vos disponibilités et le promoteur vous contactera sous 24–48h. Gérez vos visites dans l'Espace Acquéreur.",
    links: [{ label: "Voir les projets", to: "/promotions" }],
    category: "compte" },

  { keywords: ["brochure", "télécharger", "catalogue", "plan", "documentation", "pdf"],
    answer: "Chaque fiche projet dispose d'une section « Télécharger la brochure ». Renseignez votre email et vous recevrez immédiatement les plans, prix et détails. La brochure est archivée dans votre Espace Acquéreur.",
    links: [{ label: "Mon espace acquéreur", to: "/espace-acquereur" }],
    category: "compte" },

  // Général
  { keywords: ["contact", "appel", "téléphone", "email", "joindre", "support"],
    answer: "Notre équipe est disponible du dimanche au jeudi de 8h à 17h. Contactez-nous par formulaire ou téléphone depuis la page Contact.",
    links: [{ label: "Page contact", to: "/contact" }],
    category: "general" },

  { keywords: ["blog", "article", "actualité", "news", "marché", "analyse"],
    answer: "Notre blog publie des analyses de marché, guides d'achat et actualités de l'immobilier algérien. Catégories : Marché, Financement, Investissement, Conseils juridiques.",
    links: [{ label: "Lire le blog", to: "/blog" }],
    category: "general" },

  { keywords: ["promoteur", "espace promoteur", "dashboard", "gérer", "publier"],
    answer: "L'Espace Promoteur vous permet de gérer vos projets, biens, réservations, messages et statistiques. Accédez à la timeline des événements en temps réel et exportez vos rapports en PDF.",
    links: [{ label: "Espace promoteur", to: "/espace-promoteur" }],
    category: "general" },

  { keywords: ["agenda", "livraison", "calendrier", "planning"],
    answer: "L'Agenda des livraisons liste tous les projets avec leurs dates de livraison prévues. Filtrez par wilaya et trimestre pour planifier votre achat.",
    links: [{ label: "Agenda des livraisons", to: "/agenda-livraisons" }],
    category: "projets" },
];

const WELCOME_MSG: Message = {
  id: "w0",
  role: "bot",
  text: "Bonjour ! Je suis l'assistant ImmoPromDZ. Comment puis-je vous aider aujourd'hui ?",
  options: ["Trouver un projet", "Financement CNL/LPA", "Vérifier un promoteur", "Mon espace acquéreur"],
  category: "general",
};

const QUICK_SUGGESTIONS = [
  { label: "Projets Alger", query: "projets disponibles alger" },
  { label: "Simulateur CNL", query: "simulateur cnl financement" },
  { label: "Carte des prix", query: "carte prix wilaya" },
  { label: "Comparateur", query: "comparer biens" },
  { label: "Contact", query: "contact support" },
];

// ─── FAQ Engine ───────────────────────────────────────────────────────────────
function findAnswer(input: string): Message {
  const lower = input.toLowerCase();
  const match = FAQ.find((f) => f.keywords.some((k) => lower.includes(k)));
  if (match) {
    return {
      id: `bot-${Date.now()}`,
      role: "bot",
      text: match.answer,
      links: match.links,
      options: match.options,
      category: match.category,
    };
  }
  return {
    id: `bot-${Date.now()}`,
    role: "bot",
    text: "Je n'ai pas trouvé de réponse précise à votre question. Voici quelques pistes :",
    links: [
      { label: "Explorer les projets", to: "/promotions" },
      { label: "Simulateur financement", to: "/financement" },
      { label: "Nous contacter", to: "/contact" },
    ],
    options: ["Trouver un projet", "Financement CNL/LPA", "Contacter l'équipe"],
    category: "general",
  };
}

// ─── Message bubble ───────────────────────────────────────────────────────────
function MessageBubble({ msg, onLink, onOption }: {
  msg: Message;
  onLink: (to: string) => void;
  onOption: (opt: string) => void;
}) {
  const isBot = msg.role === "bot";
  const catCfg = msg.category ? CATEGORY_CFG[msg.category as Category] : null;

  return (
    <div className={`flex gap-2 ${isBot ? "justify-start" : "justify-end"}`}>
      {isBot && (
        <div className="w-7 h-7 flex items-center justify-center rounded-full bg-[#0A2342] shrink-0 mt-0.5">
          <i className="ri-robot-line text-[#C9A227] text-xs" />
        </div>
      )}
      <div className={`max-w-[82%] ${isBot ? "" : "order-1"}`}>
        {/* Category badge */}
        {isBot && catCfg && msg.category !== "general" && (
          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold mb-1 ${catCfg.bg} ${catCfg.color}`}>
            <i className={`${catCfg.icon} text-[9px]`} />
            {catCfg.label}
          </div>
        )}
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
          isBot
            ? "bg-white text-gray-700 rounded-tl-sm border border-gray-100"
            : "bg-[#0A2342] text-white rounded-tr-sm"
        }`}>
          {msg.text}
        </div>
        {/* Links */}
        {msg.links && msg.links.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {msg.links.map((l) => (
              <button key={l.to} onClick={() => onLink(l.to)}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#0A2342] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                <i className="ri-arrow-right-line text-[#C9A227] text-[10px]" />
                {l.label}
              </button>
            ))}
          </div>
        )}
        {/* Quick options */}
        {msg.options && msg.options.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {msg.options.map((opt) => (
              <button key={opt} onClick={() => onOption(opt)}
                className="px-3 py-1.5 border border-gray-200 bg-white hover:border-[#C9A227] hover:bg-[#C9A227]/5 text-gray-600 hover:text-[#0A2342] text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Widget ──────────────────────────────────────────────────────────────
export default function ChatbotWidget() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [showCategories, setShowCategories] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
        inputRef.current?.focus();
      }, 50);
    }
  }, [open, messages]);

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: `user-${Date.now()}`, role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const botReply = findAnswer(text);
      setMessages((prev) => [...prev, botReply]);
      setTyping(false);
      if (!open) setUnread((n) => n + 1);
    }, 600 + Math.random() * 400);
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); sendMessage(input); };
  const handleOption = (opt: string) => sendMessage(opt);
  const handleLink = (to: string) => { navigate(to); setOpen(false); };
  const handleReset = () => { setMessages([WELCOME_MSG]); setActiveCategory("all"); };

  const filteredMessages = activeCategory === "all"
    ? messages
    : messages.filter((m) => m.role === "user" || m.category === activeCategory);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 flex items-center justify-center rounded-full bg-[#0A2342] hover:bg-[#0d2d54] transition-all cursor-pointer"
        style={{ boxShadow: "0 8px 32px rgba(10,35,66,0.35)" }}
        aria-label={t("chatbot.ariaLabel")}
      >
        <div className={`transition-all duration-200 ${open ? "scale-0 opacity-0 absolute" : "scale-100 opacity-100"}`}>
          <i className="ri-customer-service-2-line text-[#C9A227] text-xl" />
        </div>
        <div className={`transition-all duration-200 ${open ? "scale-100 opacity-100" : "scale-0 opacity-0 absolute"}`}>
          <i className="ri-close-line text-white text-xl" />
        </div>
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
            {unread}
          </span>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-96 flex flex-col rounded-2xl overflow-hidden"
          style={{ height: 560, maxHeight: "82vh", maxWidth: "calc(100vw - 1.5rem)", boxShadow: "0 20px 60px rgba(10,35,66,0.28)", animation: "fadeInUp 0.2s ease" }}
        >
          {/* Header */}
          <div className="bg-[#0A2342] px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227] shrink-0">
              <i className="ri-building-2-line text-[#0A2342] text-base" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm">{t("chatbot.title")}</p>
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                </span>
                <span className="text-white/50 text-[10px]">{t("chatbot.online")}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowCategories((v) => !v)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors cursor-pointer"
                title={t("chatbot.filterCategories")}>
                <i className="ri-filter-3-line text-sm" />
              </button>
              <button onClick={handleReset}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors cursor-pointer"
                title={t("chatbot.newConversation")}>
                <i className="ri-refresh-line text-sm" />
              </button>
            </div>
          </div>

          {/* Category filter bar */}
          {showCategories && (
            <div className="bg-[#0A2342]/95 px-4 py-2.5 flex gap-1.5 overflow-x-auto shrink-0 border-t border-white/10">
              <button onClick={() => setActiveCategory("all")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${activeCategory === "all" ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/10 text-white/60 hover:bg-white/20"}`}>
                {t("chatbot.all")}
              </button>
              {(Object.entries(CATEGORY_CFG) as [Category, typeof CATEGORY_CFG[Category]][]).map(([key, cfg]) => (
                <button key={key} onClick={() => setActiveCategory(key)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${activeCategory === key ? "bg-[#C9A227] text-[#0A2342]" : "bg-white/10 text-white/60 hover:bg-white/20"}`}>
                  <i className={`${cfg.icon} text-[10px]`} />
                  {cfg.label}
                </button>
              ))}
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-[#F8F7F5] px-4 py-4 space-y-4">
            {filteredMessages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} onLink={handleLink} onOption={handleOption} />
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="flex gap-2 justify-start">
                <div className="w-7 h-7 flex items-center justify-center rounded-full bg-[#0A2342] shrink-0 mt-0.5">
                  <i className="ri-robot-line text-[#C9A227] text-xs" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white border border-gray-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick suggestions */}
          <div className="bg-white border-t border-gray-100 px-3 py-2 flex gap-1.5 overflow-x-auto shrink-0">
            {QUICK_SUGGESTIONS.map((s) => (
              <button key={s.label} onClick={() => sendMessage(s.query)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-100 hover:bg-[#C9A227]/10 text-gray-600 hover:text-[#0A2342] text-[10px] font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap">
                {s.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="bg-white border-t border-gray-100 px-4 py-3 flex gap-2 shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chatbot.placeholder")}
              className="flex-1 px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-[#C9A227] transition-colors"
            />
            <button type="submit" disabled={!input.trim()}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 transition-colors cursor-pointer shrink-0">
              <i className="ri-send-plane-fill text-white text-sm" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
