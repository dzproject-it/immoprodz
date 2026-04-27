import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import { evenementsPromoteurs, type EvenementPromoteur } from "@/mocks/agendaPromoteurs";
import RappelEvenement from "./components/RappelEvenement";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const TYPES = ["Tous", "Portes ouvertes", "Journée de vente", "Conférence", "Inauguration", "Visite chantier"];
const WILAYAS = ["Toutes", "Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza"];

function BadgeType({ type }: { type: EvenementPromoteur["type"] }) {
  const config: Record<string, { bg: string; text: string; icon: string }> = {
    "Portes ouvertes": { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-door-open-line" },
    "Journée de vente": { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", icon: "ri-price-tag-3-line" },
    "Conférence": { bg: "bg-[#0A2342]/8", text: "text-[#0A2342]", icon: "ri-presentation-line" },
    "Inauguration": { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-medal-line" },
    "Visite chantier": { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-building-4-line" },
  };
  const cfg = config[type] || { bg: "bg-gray-50", text: "text-gray-600", icon: "ri-calendar-line" };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
      <i className={cfg.icon} />
      {type}
    </span>
  );
}

function BadgeStatut({ statut }: { statut: EvenementPromoteur["statut"] }) {
  const cfg = {
    "À venir": { bg: "bg-[#0A2342]/8", text: "text-[#0A2342]", dot: "bg-[#0A2342]" },
    "Aujourd'hui": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
    "Complet": { bg: "bg-rose-50", text: "text-rose-600", dot: "bg-rose-400" },
    "Terminé": { bg: "bg-gray-50", text: "text-gray-400", dot: "bg-gray-300" },
  };
  const c = cfg[statut];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${statut === "Aujourd'hui" ? "animate-pulse" : ""}`} />
      {statut}
    </span>
  );
}

function ModalInscription({ evenement, onClose }: { evenement: EvenementPromoteur; onClose: () => void }) {
  const { t } = useTranslation();
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const placesRestantes = evenement.capacite - evenement.inscrits;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;
    const formData = new URLSearchParams();
    const elements = formRef.current.elements as HTMLFormControlsCollection;
    Array.from(elements).forEach((el) => {
      const input = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      if (input.name && input.value) formData.append(input.name, input.value);
    });
    formData.append("evenement", evenement.titre);
    formData.append("promoteur", evenement.promoteur);
    formData.append("date", `${evenement.date} — ${evenement.heureDebut} à ${evenement.heureFin}`);
    setLoading(true);
    try {
      await fetch("https://readdy.ai/api/form/d7k9mtl0lfokr4m6jbhg", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });
    } catch (_) { /* silent */ }
    setTimeout(() => { setLoading(false); setStep("success"); }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header modal */}
        <div className="bg-[#0A2342] px-6 py-5 rounded-t-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-white/50 text-xs mb-1">{t("agp.modal.title")}</p>
              <h3 className="text-white font-bold text-base leading-snug">{evenement.titre}</h3>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 cursor-pointer shrink-0">
              <i className="ri-close-line text-base" />
            </button>
          </div>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <i className="ri-calendar-line text-[#C9A227]" />
              {new Date(evenement.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </span>
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <i className="ri-time-line text-[#C9A227]" />
              {evenement.heureDebut} – {evenement.heureFin}
            </span>
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <i className="ri-map-pin-line text-[#C9A227]" />
              {evenement.wilaya}
            </span>
          </div>
        </div>

        <div className="p-6">
          {step === "success" ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-50 mx-auto">
                <i className="ri-checkbox-circle-line text-emerald-500 text-3xl" />
              </div>
              <h4 className="text-lg font-bold text-[#0A2342]">{t("agp.modal.success.title")}</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("agp.modal.success.sub")}
              </p>
              <div className="flex items-center gap-2 bg-[#C9A227]/10 p-4 rounded-xl text-left">
                <i className="ri-information-line text-[#C9A227] shrink-0" />
                <p className="text-xs text-[#0A2342]">
                  {t("agp.modal.success.info")
                    .replace("{{date}}", new Date(evenement.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }))
                    .replace("{{heure}}", evenement.heureDebut)
                  }
                </p>
              </div>
              <button onClick={onClose} className="w-full py-3 bg-[#0A2342] text-white text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap">
                {t("agp.modal.success.close")}
              </button>
            </div>
          ) : (
            <>
              {placesRestantes <= 10 && placesRestantes > 0 && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-xl mb-4">
                  <i className="ri-alarm-warning-line text-amber-500 shrink-0" />
                  <p className="text-xs text-amber-700 font-medium">{t("agp.modal.places.warning")} <strong>{placesRestantes} {placesRestantes > 1 ? t("agp.modal.places.dispo_plural") : t("agp.modal.places.dispo")}</strong></p>
                </div>
              )}

              <form
                ref={formRef}
                id="form-inscription-event"
                data-readdy-form
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.prenom")} *</label>
                    <input type="text" name="prenom" required placeholder={t("agp.modal.prenom")} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.nom")} *</label>
                    <input type="text" name="nom" required placeholder={t("agp.modal.nom")} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.email")} *</label>
                  <input type="email" name="email" required placeholder="votre@email.dz" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.telephone")} *</label>
                  <input type="tel" name="telephone" required placeholder="+213 5XX XXX XXX" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.personnes")}</label>
                  <select name="nombre_personnes" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white cursor-pointer">
                    <option value="1">{t("agp.modal.personne_1")}</option>
                    <option value="2">{t("agp.modal.personne_2")}</option>
                    <option value="3">{t("agp.modal.personne_3")}</option>
                    <option value="4">{t("agp.modal.personne_4")}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.projet")}</label>
                  <select name="projet_achat" className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white cursor-pointer">
                    <option value="achat_principal">{t("agp.modal.projet_principal")}</option>
                    <option value="investissement">{t("agp.modal.projet_investissement")}</option>
                    <option value="decouverte">{t("agp.modal.projet_decouverte")}</option>
                    <option value="revente">{t("agp.modal.projet_revente")}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.modal.message")}</label>
                  <textarea name="message" maxLength={500} rows={3} placeholder={t("agp.modal.placeholder.message")} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none" />
                </div>
                <button
                  type="submit"
                  disabled={loading || evenement.statut === "Complet"}
                  className="w-full py-3.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><i className="ri-loader-4-line animate-spin" /> {t("agp.modal.loading")}</>
                  ) : (
                    <><i className="ri-calendar-check-line" /> {t("agp.modal.submit")}</>
                  )}
                </button>
                <p className="text-[10px] text-gray-400 text-center">{t("agp.modal.disclaimer")}</p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CarteEvenement({ ev, onInscrire, onRappel }: { ev: EvenementPromoteur; onInscrire: (ev: EvenementPromoteur) => void; onRappel: (ev: EvenementPromoteur) => void }) {
  const { t } = useTranslation();
  const [survol, setSurvol] = useState(false);
  const placesRestantes = ev.capacite - ev.inscrits;
  const pctInscrits = Math.round((ev.inscrits / ev.capacite) * 100);
  const dateFormatee = new Date(ev.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  const isToday = ev.statut === "Aujourd'hui";
  const isComplet = ev.statut === "Complet";

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-200 hover:border-[#C9A227]/30"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
    >
      {/* Image */}
      <div className="relative w-full h-48 overflow-hidden">
        <img
          src={ev.image}
          alt={ev.titre}
          className={`w-full h-full object-cover object-top transition-transform duration-500 ${survol ? "scale-105" : "scale-100"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <BadgeType type={ev.type} />
          {isToday && <BadgeStatut statut={ev.statut} />}
        </div>
        {ev.gratuit && (
          <span className="absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full bg-white/90 text-emerald-600">
            {t("agp.card.gratuit")}
          </span>
        )}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-2">
            <i className="ri-calendar-line text-[#C9A227] text-xs" />
            <span className="text-[#0A2342] text-xs font-semibold capitalize">{dateFormatee}</span>
            <span className="text-gray-400 text-xs">{ev.heureDebut}</span>
          </div>
        </div>
        <div className="absolute bottom-3 right-3 w-9 h-9 rounded-full overflow-hidden border-2 border-white bg-white">
          <img src={ev.logoPromoteur} alt={ev.promoteur} className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[#0A2342] leading-snug line-clamp-2">{ev.titre}</h3>
          <p className="text-xs text-[#C9A227] font-medium mt-0.5">{ev.promoteur}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <i className="ri-map-pin-line" />{ev.wilaya}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <i className="ri-time-line" />{ev.heureDebut} – {ev.heureFin}
          </span>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{ev.description}</p>

        {ev.tags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {ev.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 border border-gray-100">{tag}</span>
            ))}
          </div>
        )}

        {ev.offresExclusives && ev.offresExclusives.length > 0 && (
          <div className="bg-[#C9A227]/8 rounded-xl p-3 space-y-1">
            <p className="text-[10px] font-bold text-[#C9A227] uppercase tracking-wider flex items-center gap-1">
              <i className="ri-gift-line" /> {t("agp.card.offres")}
            </p>
            {ev.offresExclusives.map((offre) => (
              <p key={offre} className="text-xs text-[#0A2342] flex items-center gap-1">
                <i className="ri-check-line text-[#C9A227]" />{offre}
              </p>
            ))}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-gray-400">{t("agp.card.places")}</span>
            <span className="text-[10px] font-semibold text-gray-600">
              {ev.inscrits}/{ev.capacite}
              {!isComplet && placesRestantes <= 15 && (
                <span className="text-amber-500 ml-1">— {placesRestantes} {placesRestantes > 1 ? t("agp.card.restantes_plural") : t("agp.card.restantes")}</span>
              )}
            </span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all ${pctInscrits >= 90 ? "bg-rose-400" : pctInscrits >= 70 ? "bg-amber-400" : "bg-emerald-400"}`}
              style={{ width: `${pctInscrits}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => onInscrire(ev)}
            disabled={isComplet || ev.statut === "Terminé"}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
              isComplet || ev.statut === "Terminé"
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
            }`}
          >
            <i className={isComplet ? "ri-calendar-close-line" : "ri-calendar-check-line"} />
            {isComplet ? t("agp.card.complet") : ev.statut === "Terminé" ? t("agp.card.termine") : t("agp.card.inscrire")}
          </button>
          {ev.statut !== "Terminé" && (
            <button
              onClick={() => onRappel(ev)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 hover:bg-[#C9A227]/10 hover:text-[#C9A227] text-[#0A2342] transition-colors cursor-pointer"
              title={t("agp.card.rappel")}
            >
              <i className="ri-alarm-line text-sm" />
            </button>
          )}
          <Link
            to={`/projet/${ev.projetId}`}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 hover:bg-[#0A2342]/10 transition-colors cursor-pointer"
            title={t("agp.card.voir")}
          >
            <i className="ri-arrow-right-line text-[#0A2342] text-sm" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AgendaPromoteursPage() {
  const { t } = useTranslation();
  useScrollReveal();
  const [filtreType, setFiltreType] = useState(t("agp.filter.type.tous"));
  const [filtreWilaya, setFiltreWilaya] = useState(t("agp.filter.wilaya.toutes"));
  const [filtreStatut, setFiltreStatut] = useState(t("agp.filter.statut.tous"));
  const [recherche, setRecherche] = useState("");
  const [evenementModal, setEvenementModal] = useState<EvenementPromoteur | null>(null);
  const [rappelModal, setRappelModal] = useState<EvenementPromoteur | null>(null);
  const [vueMode, setVueMode] = useState<"grille" | "liste" | "tableau" | "calendrier">("grille");
  type SortKey = "titre" | "date" | "promoteur" | "wilaya" | "places" | "statut";
  type SortDir = "asc" | "desc";
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [visibleRows, setVisibleRows] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [calMois, setCalMois] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const handleSort = useCallback((key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }, [sortKey]);

  const TYPES = [t("agp.filter.type.tous"), "Portes ouvertes", "Journée de vente", "Conférence", "Inauguration", "Visite chantier"];
  const WILAYAS = [t("agp.filter.wilaya.toutes"), "Alger", "Oran", "Constantine", "Annaba", "Sétif", "Tipaza"];

  const evenementsFiltres = evenementsPromoteurs.filter((ev) => {
    if (filtreType !== t("agp.filter.type.tous") && ev.type !== filtreType) return false;
    if (filtreWilaya !== t("agp.filter.wilaya.toutes") && ev.wilaya !== filtreWilaya) return false;
    if (filtreStatut !== t("agp.filter.statut.tous") && ev.statut !== filtreStatut) return false;
    if (recherche && !ev.titre.toLowerCase().includes(recherche.toLowerCase()) && !ev.promoteur.toLowerCase().includes(recherche.toLowerCase()) && !ev.projet.toLowerCase().includes(recherche.toLowerCase())) return false;
    if (dateDebut && ev.date < dateDebut) return false;
    if (dateFin && ev.date > dateFin) return false;
    return true;
  });

  useEffect(() => { setPage(1); }, [filtreType, filtreWilaya, filtreStatut, recherche, sortKey, sortDir, dateDebut, dateFin]);

  const hasDateFilter = dateDebut || dateFin;

  // Calendrier
  const MOIS_I18N = Array.from({ length: 12 }, (_, i) => t(`agp.cal.months.${i}`));
  const JOURS_I18N = Array.from({ length: 7 }, (_, i) => t(`agp.cal.days.${i}`));
  const todayMois = useMemo(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; }, []);
  const isCurrentMonth = calMois.year === todayMois.year && calMois.month === todayMois.month;

  const calDays = useMemo(() => {
    const { year, month } = calMois;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    // lundi = 0
    let startDow = firstDay.getDay() - 1;
    if (startDow < 0) startDow = 6;
    const days: (Date | null)[] = [];
    for (let i = 0; i < startDow; i++) days.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) days.push(new Date(year, month, d));
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [calMois]);

  const evParDate = useMemo(() => {
    const map: Record<string, EvenementPromoteur[]> = {};
    evenementsFiltres.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [evenementsFiltres]);

  const todayStr = new Date().toISOString().split("T")[0];

  const evenementsAujourdhui = evenementsPromoteurs.filter(e => e.statut === "Aujourd'hui");
  const evenementsAvenir = evenementsPromoteurs.filter(e => e.statut === "À venir").length;

  const STATUT_ORDER: Record<string, number> = { "Aujourd'hui": 0, "À venir": 1, "Complet": 2, "Terminé": 3 };

  const evenementsTableau = useMemo(() => {
    return [...evenementsFiltres].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "titre") cmp = a.titre.localeCompare(b.titre);
      else if (sortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (sortKey === "promoteur") cmp = a.promoteur.localeCompare(b.promoteur);
      else if (sortKey === "wilaya") cmp = a.wilaya.localeCompare(b.wilaya);
      else if (sortKey === "places") cmp = (a.capacite - a.inscrits) - (b.capacite - b.inscrits);
      else if (sortKey === "statut") cmp = (STATUT_ORDER[a.statut] ?? 9) - (STATUT_ORDER[b.statut] ?? 9);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [evenementsFiltres, sortKey, sortDir]);

  const exportCSV = useCallback(() => {
    const headers = ["Titre", "Type", "Promoteur", "Projet", "Wilaya", "Date", "Horaire", "Capacite", "Inscrits", "Places restantes", "Statut", "Gratuit", "Adresse"];
    const rows = evenementsTableau.map((ev) => [
      ev.titre,
      ev.type,
      ev.promoteur,
      ev.projet,
      ev.wilaya,
      ev.date,
      `${ev.heureDebut}-${ev.heureFin}`,
      String(ev.capacite),
      String(ev.inscrits),
      String(ev.capacite - ev.inscrits),
      ev.statut,
      ev.gratuit ? "Oui" : "Non",
      ev.adresse,
    ]);
    const csv = [headers.join(";"), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agenda-promoteurs-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [evenementsTableau]);

  const totalPages = Math.max(1, Math.ceil(evenementsTableau.length / itemsPerPage));
  const evenementsPage = evenementsTableau.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  useEffect(() => {
    if (vueMode !== "tableau") return;
    setVisibleRows(new Set());
    evenementsPage.forEach((_, idx) => {
      setTimeout(() => {
        setVisibleRows((prev) => new Set([...prev, idx]));
      }, idx * 60);
    });
  }, [vueMode, evenementsPage]);

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero */}
      <section className="relative bg-[#0A2342] pt-24 pb-16 overflow-hidden animate-[fadeInDown_0.5s_ease]">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://readdy.ai/api/search-image?query=real%20estate%20event%20exhibition%20Algeria%20promoter%20open%20house%20professional%20gathering%20modern%20architecture%20elegant%20gathering%20large%20hall&width=1400&height=500&seq=hero-agenda&orientation=landscape"
            alt="Agenda"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A2342]/80 to-[#0A2342]" />
        <div className="relative max-w-6xl mx-auto px-4 md:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#C9A227]/20 text-[#C9A227]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227] animate-pulse" />
                {evenementsAujourdhui.length > 0
                  ? `${evenementsAujourdhui.length} ${t("agp.hero.badge.today")}`
                  : `${evenementsAvenir} ${t("agp.hero.badge.upcoming")}`}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
              {t("agp.hero.title")}
            </h1>
            <p className="text-white/60 text-base leading-relaxed mb-6">
              {t("agp.hero.subtitle")}
            </p>
            <div className="flex items-center gap-6 flex-wrap">
              {[
                { val: `${evenementsPromoteurs.length}`, label: t("agp.hero.stat.evenements"), icon: "ri-calendar-event-line" },
                { val: `${new Set(evenementsPromoteurs.map(e => e.promoteur)).size}`, label: t("agp.hero.stat.promoteurs"), icon: "ri-building-2-line" },
                { val: `${new Set(evenementsPromoteurs.map(e => e.wilaya)).size}`, label: t("agp.hero.stat.wilayas"), icon: "ri-map-pin-line" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-2">
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10">
                    <i className={`${s.icon} text-[#C9A227] text-sm`} />
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg leading-none">{s.val}</p>
                    <p className="text-white/40 text-xs">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Événements aujourd'hui */}
      {evenementsAujourdhui.length > 0 && (
        <section className="bg-white border-b border-gray-100 reveal">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <h2 className="text-sm font-bold text-emerald-700 uppercase tracking-wider">{t("agp.today.title")}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {evenementsAujourdhui.map((ev) => (
                <div key={ev.id} className="flex items-center gap-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                    <img src={ev.image} alt={ev.titre} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-emerald-600 mb-0.5">{ev.promoteur}</p>
                    <p className="text-sm font-bold text-[#0A2342] leading-tight line-clamp-1">{ev.titre}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      <i className="ri-time-line mr-1" />{ev.heureDebut} – {ev.heureFin} · {ev.adresse}
                    </p>
                  </div>
                  <button
                    onClick={() => setEvenementModal(ev)}
                    className="shrink-0 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {t("agp.card.inscrire")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Filtres */}
      <section className="bg-white border-b border-gray-100 sticky top-20 z-30">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder={t("agp.filter.search")}
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
              />
            </div>
            <select value={filtreType} onChange={(e) => setFiltreType(e.target.value)} className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              {TYPES.map((tp) => <option key={tp}>{tp}</option>)}
            </select>
            <select value={filtreWilaya} onChange={(e) => setFiltreWilaya(e.target.value)} className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              {WILAYAS.map((w) => <option key={w}>{w}</option>)}
            </select>
            <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)} className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer">
              {[t("agp.filter.statut.tous"), "À venir", "Aujourd'hui", "Complet", "Terminé"].map((s) => <option key={s}>{s}</option>)}
            </select>

            {/* Filtre date */}
            <div className="relative">
              <button
                onClick={() => setShowDateFilter((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-2.5 border rounded-xl text-sm cursor-pointer transition-colors whitespace-nowrap ${
                  hasDateFilter
                    ? "border-[#C9A227] bg-[#C9A227]/5 text-[#C9A227] font-semibold"
                    : "border-gray-200 bg-white text-gray-600 hover:border-[#C9A227]/50"
                }`}
              >
                <i className="ri-calendar-line text-sm" />
                {hasDateFilter ? t("agp.filter.date.active") : t("agp.filter.date.label")}
                {hasDateFilter && (
                  <span
                    onClick={(e) => { e.stopPropagation(); setDateDebut(""); setDateFin(""); }}
                    className="ml-1 w-4 h-4 flex items-center justify-center rounded-full bg-[#C9A227]/20 hover:bg-[#C9A227]/40 cursor-pointer"
                  >
                    <i className="ri-close-line text-[10px]" />
                  </span>
                )}
              </button>
              {showDateFilter && (
                <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-gray-100 rounded-2xl p-4 w-72 space-y-3"
                  style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
                >
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.filter.date.from")}</label>
                    <input
                      type="date"
                      value={dateDebut}
                      onChange={(e) => setDateDebut(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{t("agp.filter.date.to")}</label>
                    <input
                      type="date"
                      value={dateFin}
                      onChange={(e) => setDateFin(e.target.value)}
                      min={dateDebut}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer"
                    />
                  </div>
                  <div className="flex gap-2">
                    {hasDateFilter && (
                      <button
                        onClick={() => { setDateDebut(""); setDateFin(""); }}
                        className="flex-1 py-2 text-xs font-semibold text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        {t("agp.filter.date.clear")}
                      </button>
                    )}
                    <button
                      onClick={() => setShowDateFilter(false)}
                      className="flex-1 py-2 text-xs font-bold bg-[#C9A227] text-[#0A2342] rounded-xl hover:bg-[#b8911e] cursor-pointer transition-colors"
                    >
                      OK
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1 py-1 ml-auto">
              {(["grille", "liste", "tableau", "calendrier"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setVueMode(mode)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${vueMode === mode ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-gray-600"}`}
                  title={mode === "grille" ? "Vue grille" : mode === "liste" ? "Vue liste" : mode === "tableau" ? "Vue tableau" : "Vue calendrier"}
                >
                  <i className={mode === "grille" ? "ri-grid-line text-sm" : mode === "liste" ? "ri-list-check-2 text-sm" : mode === "tableau" ? "ri-table-line text-sm" : "ri-calendar-2-line text-sm"} />
                </button>
              ))}
            </div>

            <span className="text-xs text-gray-400 whitespace-nowrap">
              {evenementsFiltres.length} {evenementsFiltres.length > 1 ? t("agp.filter.results_plural") : t("agp.filter.results")}
            </span>
          </div>
        </div>
      </section>

      {/* Liste événements */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        {evenementsFiltres.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-100 mx-auto">
              <i className="ri-calendar-2-line text-gray-300 text-2xl" />
            </div>
            <p className="text-gray-500 font-medium">{t("agp.empty.title")}</p>
            <p className="text-gray-400 text-sm">{t("agp.empty.sub")}</p>
          </div>
        ) : vueMode === "grille" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {evenementsFiltres.map((ev, idx) => (
              <div key={ev.id} className={`reveal delay-${Math.min(idx * 100, 300)}`}>
                <CarteEvenement key={ev.id} ev={ev} onInscrire={setEvenementModal} onRappel={setRappelModal} />
              </div>
            ))}
          </div>
        ) : vueMode === "liste" ? (
          <div className="space-y-3 reveal">
            {evenementsFiltres.map((ev) => {
              const dateFormatee = new Date(ev.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
              const placesRestantes = ev.capacite - ev.inscrits;
              return (
                <div key={ev.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 flex-wrap md:flex-nowrap">
                  <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                    <img src={ev.image} alt={ev.titre} className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <BadgeType type={ev.type} />
                      <BadgeStatut statut={ev.statut} />
                    </div>
                    <p className="text-sm font-bold text-[#0A2342] leading-tight">{ev.titre}</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs text-gray-400 capitalize">{dateFormatee}</span>
                      <span className="text-xs text-gray-400">{ev.heureDebut}–{ev.heureFin}</span>
                      <span className="text-xs text-gray-400">{ev.wilaya}</span>
                    </div>
                  </div>
                  <div className="text-center shrink-0 hidden md:block">
                    <p className="text-xs text-gray-400">{t("agp.list.places")}</p>
                    <p className="text-sm font-bold text-[#0A2342]">{placesRestantes > 0 ? `${placesRestantes} ${t("agp.list.libres")}` : t("agp.list.complet")}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEvenementModal(ev)}
                      disabled={ev.statut === "Complet" || ev.statut === "Terminé"}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${ev.statut === "Complet" || ev.statut === "Terminé" ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"}`}
                    >
                      {ev.statut === "Complet" ? t("agp.card.complet") : ev.statut === "Terminé" ? t("agp.card.termine") : t("agp.card.inscrire")}
                    </button>
                    {ev.statut !== "Terminé" && (
                      <button
                        onClick={() => setRappelModal(ev)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 hover:bg-[#C9A227]/10 text-[#0A2342] hover:text-[#C9A227] transition-colors cursor-pointer"
                        title={t("agp.card.rappel")}
                      >
                        <i className="ri-alarm-line text-sm" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : vueMode === "calendrier" ? (
          /* Vue Calendrier */
          <div className="space-y-4 reveal">
            {/* Header calendrier */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                <button
                  onClick={() => setCalMois((m) => {
                    const d = new Date(m.year, m.month - 1, 1);
                    return { year: d.getFullYear(), month: d.getMonth() };
                  })}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-[#C9A227]/10 hover:text-[#C9A227] text-gray-500 transition-colors cursor-pointer"
                  title={t("agp.cal.prev")}
                >
                  <i className="ri-arrow-left-s-line text-lg" />
                </button>
                <div className="text-center flex flex-col items-center gap-1">
                  <h3 className="text-base font-bold text-[#0A2342] capitalize">
                    {MOIS_I18N[calMois.month]} {calMois.year}
                  </h3>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-400">
                      {evenementsFiltres.filter(ev => {
                        const d = new Date(ev.date);
                        return d.getFullYear() === calMois.year && d.getMonth() === calMois.month;
                      }).length} {t("agp.cal.events_count_plural")}
                    </p>
                    {!isCurrentMonth && (
                      <button
                        onClick={() => setCalMois(todayMois)}
                        className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C9A227]/15 hover:bg-[#C9A227]/30 text-[#C9A227] text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-focus-3-line text-[10px]" />
                        {t("agp.cal.today")}
                      </button>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setCalMois((m) => {
                    const d = new Date(m.year, m.month + 1, 1);
                    return { year: d.getFullYear(), month: d.getMonth() };
                  })}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-[#C9A227]/10 hover:text-[#C9A227] text-gray-500 transition-colors cursor-pointer"
                  title={t("agp.cal.next")}
                >
                  <i className="ri-arrow-right-s-line text-lg" />
                </button>
              </div>

              {/* Jours de la semaine */}
              <div className="grid grid-cols-7 border-b border-gray-50">
                {JOURS_I18N.map((j) => (
                  <div key={j} className="py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">{j}</div>
                ))}
              </div>

              {/* Grille jours */}
              <div className="grid grid-cols-7">
                {calDays.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} className="min-h-[90px] border-b border-r border-gray-50/80" />;
                  const dateStr = day.toISOString().split("T")[0];
                  const evsDuJour = evParDate[dateStr] || [];
                  const isToday = dateStr === todayStr;
                  const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                  return (
                    <div
                      key={dateStr}
                      className={`min-h-[90px] p-2 border-b border-r border-gray-50/80 transition-colors ${
                        evsDuJour.length > 0 ? "bg-[#C9A227]/3 hover:bg-[#C9A227]/8" : isWeekend ? "bg-gray-50/40" : "hover:bg-gray-50/60"
                      }`}
                    >
                      <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold mb-1.5 transition-transform ${
                        isToday
                          ? "bg-[#C9A227] text-[#0A2342] ring-2 ring-[#C9A227]/30"
                          : evsDuJour.length > 0
                          ? "text-[#0A2342] font-extrabold"
                          : "text-gray-400"
                      }`}>
                        {day.getDate()}
                      </div>
                      <div className="space-y-0.5">
                        {evsDuJour.slice(0, 2).map((ev) => (
                          <button
                            key={ev.id}
                            onClick={() => setEvenementModal(ev)}
                            className="w-full text-left px-1.5 py-0.5 rounded-md text-[10px] font-semibold leading-tight truncate cursor-pointer"
                            style={{
                              backgroundColor: ev.statut === "Complet" ? "#fee2e2" : ev.statut === "Aujourd'hui" ? "#d1fae5" : "#fef3c7",
                              color: ev.statut === "Complet" ? "#dc2626" : ev.statut === "Aujourd'hui" ? "#065f46" : "#92400e",
                              transition: "transform 0.15s ease, opacity 0.15s ease",
                            }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.04)"; (e.currentTarget as HTMLButtonElement).style.opacity = "0.9"; }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                          >
                            {ev.titre}
                          </button>
                        ))}
                        {evsDuJour.length > 2 && (
                          <button
                            onClick={() => setEvenementModal(evsDuJour[2])}
                            className="text-[10px] text-[#C9A227] font-semibold px-1 cursor-pointer hover:underline transition-all"
                            style={{ transition: "transform 0.15s ease" }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.05)"; }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; }}
                          >
                            +{evsDuJour.length - 2} {t("agp.cal.events_count_plural")}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Légende */}
            <div className="flex items-center gap-4 flex-wrap px-1">
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#fef3c7" }} /> {t("agp.filter.statut.avenir")}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#d1fae5" }} /> {t("agp.filter.statut.aujourdhui")}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#fee2e2" }} /> {t("agp.filter.statut.complet")}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-3 h-3 rounded-full bg-[#C9A227]" /> {t("agp.cal.today")}
              </span>
            </div>

            {/* Événements du mois */}
            {evenementsFiltres.filter(ev => {
              const d = new Date(ev.date);
              return d.getFullYear() === calMois.year && d.getMonth() === calMois.month;
            }).length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">{t("agp.cal.no_event")}</div>
            ) : (
              <div className="space-y-2">
                {evenementsFiltres
                  .filter(ev => {
                    const d = new Date(ev.date);
                    return d.getFullYear() === calMois.year && d.getMonth() === calMois.month;
                  })
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((ev) => {
                    const placesRestantes = ev.capacite - ev.inscrits;
                    return (
                      <div key={ev.id} className="bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-3 hover:border-[#C9A227]/30 transition-colors">
                        <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0">
                          <img src={ev.image} alt={ev.titre} className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <BadgeType type={ev.type} />
                            <BadgeStatut statut={ev.statut} />
                          </div>
                          <p className="text-sm font-bold text-[#0A2342] leading-tight truncate">{ev.titre}</p>
                          <p className="text-xs text-gray-400">{ev.promoteur} · {ev.wilaya} · {ev.heureDebut}–{ev.heureFin}</p>
                        </div>
                        <div className="text-center shrink-0 hidden md:block">
                          <p className="text-xs text-gray-400">{t("agp.list.places")}</p>
                          <p className="text-xs font-bold text-[#0A2342]">{placesRestantes > 0 ? `${placesRestantes} ${t("agp.list.libres")}` : t("agp.list.complet")}</p>
                        </div>
                        <button
                          onClick={() => setEvenementModal(ev)}
                          disabled={ev.statut === "Complet" || ev.statut === "Terminé"}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors shrink-0 ${
                            ev.statut === "Complet" || ev.statut === "Terminé"
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                              : "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
                          }`}
                        >
                          {ev.statut === "Complet" ? t("agp.card.complet") : ev.statut === "Terminé" ? t("agp.card.termine") : t("agp.card.inscrire")}
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        ) : (
          /* Vue Tableau */
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#0A2342] text-white">
                    {([
                      { key: "titre" as const, label: t("agp.table.col.evenement"), align: "left", sortable: true },
                      { key: null, label: t("agp.table.col.type"), align: "left", sortable: false },
                      { key: "promoteur" as const, label: t("agp.table.col.promoteur"), align: "left", sortable: true },
                      { key: "date" as const, label: t("agp.table.col.date"), align: "left", sortable: true },
                      { key: null, label: t("agp.table.col.horaire"), align: "left", sortable: false },
                      { key: "wilaya" as const, label: t("agp.table.col.wilaya"), align: "left", sortable: true },
                      { key: "places" as const, label: t("agp.table.col.places"), align: "center", sortable: true },
                      { key: "statut" as const, label: t("agp.table.col.statut"), align: "center", sortable: true },
                      { key: null, label: t("agp.table.col.actions"), align: "center", sortable: false },
                    ]).map((col, ci) => (
                      <th
                        key={ci}
                        onClick={col.sortable && col.key ? () => handleSort(col.key!) : undefined}
                        className={`px-${ci === 0 ? "5" : "4"} py-3.5 text-xs font-semibold uppercase tracking-wider whitespace-nowrap select-none
                          text-${col.align} ${col.sortable ? "cursor-pointer hover:bg-white/10 transition-colors" : ""}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {col.label}
                          {col.sortable && col.key && (
                            <span className="flex flex-col gap-px opacity-60">
                              <i className={`ri-arrow-up-s-fill text-[10px] leading-none ${
                                sortKey === col.key && sortDir === "asc" ? "opacity-100 text-[#C9A227]" : "opacity-40"
                              }`} />
                              <i className={`ri-arrow-down-s-fill text-[10px] leading-none ${
                                sortKey === col.key && sortDir === "desc" ? "opacity-100 text-[#C9A227]" : "opacity-40"
                              }`} />
                            </span>
                          )}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {evenementsPage.map((ev, idx) => {
                    const placesRestantes = ev.capacite - ev.inscrits;
                    const pct = Math.round((ev.inscrits / ev.capacite) * 100);
                    const dateFormatee = new Date(ev.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
                    const isVisible = visibleRows.has(idx);
                    return (
                      <tr
                        key={ev.id}
                        style={{
                          opacity: isVisible ? 1 : 0,
                          transform: isVisible ? "translateY(0)" : "translateY(12px)",
                          transition: `opacity 0.3s ease ${idx * 40}ms, transform 0.3s ease ${idx * 40}ms`,
                        }}
                        className={`hover:bg-[#C9A227]/5 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                      >
                        {/* Événement */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0">
                              <img src={ev.image} alt={ev.titre} className="w-full h-full object-cover object-top" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#0A2342] leading-tight line-clamp-1 max-w-[200px]">{ev.titre}</p>
                              {ev.gratuit && (
                                <span className="text-[10px] font-semibold text-emerald-600">{t("agp.table.gratuit")}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        {/* Type */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <BadgeType type={ev.type} />
                        </td>
                        {/* Promoteur */}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-gray-100">
                              <img src={ev.logoPromoteur} alt={ev.promoteur} className="w-full h-full object-cover" />
                            </div>
                            <span className="text-xs font-medium text-gray-700 whitespace-nowrap max-w-[140px] truncate">{ev.promoteur}</span>
                          </div>
                        </td>
                        {/* Date */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="text-xs text-gray-600 font-medium">{dateFormatee}</span>
                        </td>
                        {/* Horaire */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="text-xs text-gray-500">{ev.heureDebut} – {ev.heureFin}</span>
                        </td>
                        {/* Wilaya */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="flex items-center gap-1 text-xs text-gray-600">
                            <i className="ri-map-pin-line text-[#C9A227]" />
                            {ev.wilaya}
                          </span>
                        </td>
                        {/* Places */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col items-center gap-1 min-w-[80px]">
                            <span className="text-xs font-semibold text-[#0A2342]">{ev.inscrits}/{ev.capacite}</span>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-700 ${pct >= 90 ? "bg-rose-400" : pct >= 70 ? "bg-amber-400" : "bg-emerald-400"}`}
                                style={{ width: isVisible ? `${pct}%` : "0%" }}
                              />
                            </div>
                            {placesRestantes > 0 && placesRestantes <= 15 && (
                              <span className="text-[10px] text-amber-500 font-medium whitespace-nowrap">{placesRestantes} {t("agp.table.restantes")}</span>
                            )}
                          </div>
                        </td>
                        {/* Statut */}
                        <td className="px-4 py-4 text-center whitespace-nowrap">
                          <BadgeStatut statut={ev.statut} />
                        </td>
                        {/* Actions */}
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setEvenementModal(ev)}
                              disabled={ev.statut === "Complet" || ev.statut === "Terminé"}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                                ev.statut === "Complet" || ev.statut === "Terminé"
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : "bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342]"
                              }`}
                            >
                              {ev.statut === "Complet" ? t("agp.card.complet") : ev.statut === "Terminé" ? t("agp.card.termine") : t("agp.card.inscrire")}
                            </button>
                            {ev.statut !== "Terminé" && (
                              <button
                                onClick={() => setRappelModal(ev)}
                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#C9A227]/10 text-[#0A2342] hover:text-[#C9A227] transition-colors cursor-pointer"
                                title={t("agp.card.rappel")}
                              >
                                <i className="ri-alarm-line text-xs" />
                              </button>
                            )}
                            <Link
                              to={`/projet/${ev.projetId}`}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 transition-colors cursor-pointer"
                              title={t("agp.card.voir")}
                            >
                              <i className="ri-arrow-right-line text-[#0A2342] text-xs" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* Footer tableau */}
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs text-gray-400">
                  {evenementsTableau.length} {evenementsTableau.length > 1 ? t("agp.table.footer.affiche_plural") : t("agp.table.footer.affiche")}
                </span>
                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <i className="ri-arrow-left-s-line" /> {t("agp.pagination.prev")}
                    </button>
                    <span className="text-xs text-gray-500 px-2">
                      {t("agp.pagination.page")} {page} {t("agp.pagination.of")} {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      {t("agp.pagination.next")} <i className="ri-arrow-right-s-line" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2342] hover:bg-[#0A2342]/90 text-white text-xs font-medium cursor-pointer transition-colors"
                  title={t("agp.table.export.title")}
                >
                  <i className="ri-download-line" /> {t("agp.table.export")}
                </button>
                <span className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> {t("agp.table.legend.dispo")}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> {t("agp.table.legend.presque")}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-rose-400" /> {t("agp.table.legend.complet")}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* CTA alerte */}
      <section className="bg-[#0A2342] py-12 reveal">
        <div className="max-w-3xl mx-auto px-4 md:px-8 text-center space-y-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[#C9A227]/20 mx-auto">
            <i className="ri-notification-3-line text-[#C9A227] text-xl" />
          </div>
          <h2 className="text-xl font-bold text-white">{t("agp.cta.title")}</h2>
          <p className="text-white/50 text-sm">{t("agp.cta.sub")}</p>
          <Link
            to="/espace-acquereur"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-alarm-line" />
            {t("agp.cta.btn")}
          </Link>
        </div>
      </section>

      {evenementModal && (
        <ModalInscription evenement={evenementModal} onClose={() => setEvenementModal(null)} />
      )}
      {rappelModal && (
        <RappelEvenement evenement={rappelModal} onClose={() => setRappelModal(null)} />
      )}

      <Footer />
    </div>
  );
}
