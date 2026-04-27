import { useState } from "react";
import { useTranslation } from "react-i18next";

type AvisStatut = "En attente" | "Approuvé" | "Rejeté";

interface Avis {
  id: string;
  auteur: string;
  email: string;
  projet: string;
  note: number;
  commentaire: string;
  date: string;
  statut: AvisStatut;
  reponse?: string;
  afficher: boolean;
}

const STATUT_CFG: Record<AvisStatut, { bg: string; text: string; icon: string }> = {
  "En attente": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  "Approuvé": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  "Rejeté": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line" },
};

const INIT_AVIS: Avis[] = [
  { id: "av1", auteur: "Ahmed Bensalem", email: "a.bensalem@gmail.com", projet: "Résidence Les Jasmin", note: 5, commentaire: "Projet exceptionnel ! La qualité de construction est irréprochable, les finitions sont haut de gamme. L'équipe commerciale est très professionnelle et réactive. Je recommande vivement ce promoteur.", date: "12/03/2024", statut: "Approuvé", afficher: true, reponse: "Merci pour votre confiance, M. Bensalem ! Nous sommes ravis que vous soyez satisfait de votre acquisition." },
  { id: "av2", auteur: "Fatima Zohra Kaci", email: "fz.kaci@gmail.com", projet: "Cité El Amal", note: 4, commentaire: "Très bonne résidence, bien située. Le projet avance bien. J'aurais aimé plus de communication sur l'état d'avancement des travaux.", date: "18/03/2024", statut: "Approuvé", afficher: true },
  { id: "av3", auteur: "Mohamed Larbi", email: "m.larbi@hotmail.com", projet: "Les Terrasses de Constantine", note: 5, commentaire: "Investissement parfait ! Vue imprenable sur Constantine, architecture moderne et matériaux de qualité. Le promoteur est sérieux et respecte ses engagements.", date: "25/03/2024", statut: "Approuvé", afficher: true },
  { id: "av4", auteur: "Samira Ouali", email: "s.ouali@gmail.com", projet: "Résidence Les Jasmin", note: 3, commentaire: "Le projet est bien mais les délais de livraison ont été repoussés deux fois. Communication à améliorer absolument.", date: "02/04/2024", statut: "En attente", afficher: false },
  { id: "av5", auteur: "Khaled Djamel", email: "k.djamel@gmail.com", projet: "Résidence Annaba Bay", note: 5, commentaire: "Résidence de rêve en bord de mer ! La piscine et les espaces communs sont magnifiques. Personnel d'accueil très agréable. On se sent vraiment chez soi.", date: "08/04/2024", statut: "En attente", afficher: false },
  { id: "av6", auteur: "Nassima Hadjadj", email: "n.hadjadj@yahoo.fr", projet: "Tour Business Center Sétif", note: 2, commentaire: "Déçue par les promesses non tenues sur les délais. Le local commercial n'est pas encore livré malgré les engagements.", date: "14/04/2024", statut: "Rejeté", afficher: false },
  { id: "av7", auteur: "Youcef Brahimi", email: "y.brahimi@gmail.com", projet: "Lotissement Ghazala", note: 4, commentaire: "Lotissement bien viabilisé, l'infrastructure est complète. Bonne situation géographique à proximité de la mer. Prix raisonnables pour la région.", date: "20/04/2024", statut: "En attente", afficher: false },
];

function StarRating({ note, size = "sm" }: { note: number; size?: "sm" | "lg" }) {
  const sz = size === "lg" ? "text-base" : "text-xs";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={`${i <= note ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"} ${sz}`} />
      ))}
    </div>
  );
}

interface ReponseModalProps {
  avis: Avis;
  onClose: () => void;
  onSave: (id: string, reponse: string) => void;
}

function ReponseModal({ avis, onClose, onSave }: ReponseModalProps) {
  const [text, setText] = useState(avis.reponse ?? "");
  const maxLen = 500;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.4)" }}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden" style={{ boxShadow: "0 12px 48px rgba(10,35,66,0.22)" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#0A2342]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10">
              <i className="ri-reply-line text-[#C9A227] text-sm" />
            </div>
            <div>
              <p className="text-sm font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Répondre à l&apos;avis
              </p>
              <p className="text-xs text-white/50">{avis.auteur} · {avis.date}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer">
            <i className="ri-close-line text-white/70" />
          </button>
        </div>

        {/* Avis original */}
        <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <StarRating note={avis.note} />
            <span className="text-xs font-semibold text-[#0A2342]">{avis.auteur}</span>
          </div>
          <p className="text-xs text-gray-600 italic leading-relaxed line-clamp-3">&ldquo;{avis.commentaire}&rdquo;</p>
        </div>

        <div className="px-5 py-4">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Votre réponse</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, maxLen))}
            rows={4}
            placeholder="Rédigez votre réponse officielle visible publiquement..."
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none"
          />
          <div className="flex justify-end mt-1">
            <span className={`text-xs ${text.length > maxLen * 0.9 ? "text-rose-500" : "text-gray-300"}`}>{text.length}/{maxLen}</span>
          </div>
        </div>

        <div className="px-5 pb-5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap">
            Annuler
          </button>
          <button
            onClick={() => { onSave(avis.id, text); onClose(); }}
            disabled={!text.trim()}
            className="flex-1 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <i className="ri-send-plane-line" />
            Publier la réponse
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GestionAvis() {
  const { t } = useTranslation();
  const [avis, setAvis] = useState<Avis[]>(INIT_AVIS);
  const [filterStatut, setFilterStatut] = useState<"Tous" | AvisStatut>("Tous");
  const [filterProjet, setFilterProjet] = useState("Tous");
  const [reponseAvis, setReponseAvis] = useState<Avis | null>(null);
  const [search, setSearch] = useState("");

  const projets = Array.from(new Set(avis.map((a) => a.projet)));

  const filtered = avis.filter((a) => {
    const matchStatut = filterStatut === "Tous" || a.statut === filterStatut;
    const matchProjet = filterProjet === "Tous" || a.projet === filterProjet;
    const q = search.toLowerCase();
    const matchSearch = !q || a.auteur.toLowerCase().includes(q) || a.commentaire.toLowerCase().includes(q);
    return matchStatut && matchProjet && matchSearch;
  });

  const handleStatut = (id: string, statut: AvisStatut) => {
    setAvis((prev) => prev.map((a) => a.id === id ? { ...a, statut, afficher: statut === "Approuvé" } : a));
  };

  const handleToggleAfficher = (id: string) => {
    setAvis((prev) => prev.map((a) => a.id === id ? { ...a, afficher: !a.afficher } : a));
  };

  const handleSaveReponse = (id: string, reponse: string) => {
    setAvis((prev) => prev.map((a) => a.id === id ? { ...a, reponse } : a));
  };

  // KPIs
  const approuves = avis.filter((a) => a.statut === "Approuvé").length;
  const enAttente = avis.filter((a) => a.statut === "En attente").length;
  const notesMoy = avis.filter((a) => a.statut === "Approuvé").reduce((s, a, _, arr) => s + a.note / arr.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.avis.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">{avis.length} {t("promo.avis.total")}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t("promo.avis.kpi.published"), value: String(approuves), icon: "ri-check-double-line", color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: t("promo.avis.kpi.moderation"), value: String(enAttente), icon: "ri-time-line", color: "text-amber-600", bg: "bg-amber-50" },
          { label: t("promo.avis.kpi.avgRating"), value: notesMoy > 0 ? notesMoy.toFixed(1) + " / 5" : "—", icon: "ri-star-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
          { label: t("promo.avis.kpi.total"), value: String(avis.length), icon: "ri-chat-3-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
            <div className={`w-10 h-10 flex items-center justify-center rounded-xl ${kpi.bg} shrink-0`}>
              <i className={`${kpi.icon} ${kpi.color} text-lg`} />
            </div>
            <div>
              <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
              <p className="text-xs text-gray-400">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("promo.avis.search")}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#C9A227]"
          />
        </div>
        <select
          value={filterProjet}
          onChange={(e) => setFilterProjet(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
        >
          <option value="Tous">{t("promo.avis.allProjects")}</option>
          {projets.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <div className="flex gap-2">
          {(["Tous", "En attente", "Approuvé", "Rejeté"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatut(s)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${filterStatut === s ? "bg-[#0A2342] text-white" : "border border-gray-200 text-gray-600 hover:border-[#0A2342]/30"}`}
            >
              {s === "Tous" ? t("promo.avis.filter.all") : s === "En attente" ? t("promo.avis.filter.pending") : s === "Approuvé" ? t("promo.avis.filter.approved") : t("promo.avis.filter.rejected")}
              {s !== "Tous" && <span className="ml-1 opacity-60">({avis.filter((a) => a.statut === s).length})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Avis list */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-xl border border-dashed border-gray-200">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 mx-auto mb-3">
              <i className="ri-chat-3-line text-2xl text-gray-300" />
            </div>
            <p className="text-sm text-gray-400">{t("promo.avis.empty")}</p>
          </div>
        ) : (
          filtered.map((a) => {
            const cfg = STATUT_CFG[a.statut];
            return (
              <div key={a.id} className={`bg-white rounded-xl border overflow-hidden transition-all ${a.statut === "En attente" ? "border-amber-200" : "border-gray-100"}`}>
                <div className="px-5 py-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    {/* Left — author + review */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                        <span className="text-[#0A2342] font-bold text-sm">{a.auteur.charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="text-sm font-bold text-[#0A2342]">{a.auteur}</p>
                          <span className="text-xs text-gray-400">{a.email}</span>
                          <span className="text-xs text-gray-300">&bull;</span>
                          <span className="text-xs text-gray-400">{a.date}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <StarRating note={a.note} />
                          <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">{a.projet}</span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{a.commentaire}</p>

                        {/* Réponse existante */}
                        {a.reponse && (
                          <div className="mt-3 pl-4 border-l-2 border-[#C9A227]">
                            <p className="text-xs font-semibold text-[#0A2342] mb-1">
                              <i className="ri-reply-line mr-1 text-[#C9A227]" />
                              {t("promo.avis.promoterReply")}
                            </p>
                            <p className="text-xs text-gray-500 leading-relaxed">{a.reponse}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right — actions */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
                        <i className={cfg.icon} />
                        {a.statut === "En attente" ? t("promo.avis.filter.pending") : a.statut === "Approuvé" ? t("promo.avis.filter.approved") : t("promo.avis.filter.rejected")}
                      </span>

                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {a.statut === "En attente" && (
                          <>
                            <button
                              onClick={() => handleStatut(a.id, "Approuvé")}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <i className="ri-check-line" /> {t("promo.avis.approve")}
                            </button>
                            <button
                              onClick={() => handleStatut(a.id, "Rejeté")}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <i className="ri-close-line" /> {t("promo.avis.reject")}
                            </button>
                          </>
                        )}
                        {a.statut === "Approuvé" && (
                          <button
                            onClick={() => handleToggleAfficher(a.id)}
                            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap border ${a.afficher ? "border-[#0A2342]/20 text-[#0A2342] hover:bg-[#0A2342]/5" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}
                          >
                            <i className={a.afficher ? "ri-eye-line" : "ri-eye-off-line"} />
                            {a.afficher ? t("promo.avis.shown") : t("promo.avis.hidden")}
                          </button>
                        )}
                        <button
                          onClick={() => setReponseAvis(a)}
                          className="flex items-center gap-1 px-2.5 py-1.5 border border-[#C9A227]/30 text-[#C9A227] hover:bg-[#C9A227]/5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <i className="ri-reply-line" />
                          {a.reponse ? t("promo.avis.editReply") : t("promo.avis.reply")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Warning banner for pending */}
                {a.statut === "En attente" && (
                  <div className="px-5 py-2 bg-amber-50 border-t border-amber-100 flex items-center gap-2">
                    <i className="ri-time-line text-amber-500 text-xs" />
                    <span className="text-xs text-amber-700">{t("promo.avis.pendingWarning")}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Aperçu public */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.avis.publicPreview")}
          </h3>
          <span className="text-xs text-gray-400">{avis.filter((a) => a.statut === "Approuvé" && a.afficher).length} {t("promo.avis.visible")}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {avis.filter((a) => a.statut === "Approuvé" && a.afficher).slice(0, 3).map((a) => (
            <div key={a.id} className="bg-[#F8F8F8] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-[#0A2342] flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {a.auteur.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0A2342]">{a.auteur}</p>
                  <StarRating note={a.note} />
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{a.commentaire}</p>
              {a.reponse && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <p className="text-[10px] text-[#C9A227] font-semibold">{t("promo.avis.promoterReply")} :</p>
                  <p className="text-[10px] text-gray-400 line-clamp-2">{a.reponse}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {reponseAvis && (
        <ReponseModal
          avis={reponseAvis}
          onClose={() => setReponseAvis(null)}
          onSave={handleSaveReponse}
        />
      )}
    </div>
  );
}
