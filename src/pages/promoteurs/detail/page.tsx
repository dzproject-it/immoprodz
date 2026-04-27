import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/feature/Navbar";
import Footer from "@/components/feature/Footer";
import ShareButton from "@/components/base/ShareButton";
import { promoteurs } from "@/mocks/promoteurs";
import { projets, type Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import BiensFiltres from "@/pages/projet/components/BiensFiltres";
import FormulaireContact from "@/pages/projet/components/FormulaireContact";
import TableauBordPublic from "./components/TableauBordPublic";

function StarRating({ note }: { note: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <i key={s} className={`text-sm ${s <= Math.round(note) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-[#C9A227]"}`} />
      ))}
    </div>
  );
}

type TabKey = "projets" | "biens" | "stats" | "avis" | "contact";

function ContactPromoteurForm({ nomPromoteur }: { nomPromoteur: string }) {
  const { t } = useTranslation();
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [sujet, setSujet] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim() || !email.trim() || !message.trim()) return;
    setStatus("sending");
    try {
      const body = new URLSearchParams({
        nom, telephone, email, sujet,
        message: message.slice(0, 500),
        promoteur: nomPromoteur,
      });
      const res = await fetch("https://readdy.ai/api/form/d7jv0ikbs0feaacolkf0", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="max-w-lg py-12 text-center">
        <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-emerald-50 mx-auto mb-4">
          <i className="ri-mail-check-line text-emerald-500 text-2xl" />
        </div>
        <h3 className="text-lg font-bold text-[#0A2342] mb-2">{t("pd.contact.success.title")}</h3>
        <p className="text-sm text-gray-500 mb-5">{nomPromoteur} {t("pd.contact.success.desc")}</p>
        <button onClick={() => { setStatus("idle"); setNom(""); setEmail(""); setTelephone(""); setSujet(""); setMessage(""); }}
          className="px-5 py-2.5 bg-[#0A2342] text-white font-bold rounded-xl text-sm cursor-pointer hover:bg-[#0d2d54] transition-colors whitespace-nowrap">
          {t("pd.contact.success.again")}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <p className="text-sm text-gray-500 mb-5">{t("pd.contact.intro")} <strong>{nomPromoteur}</strong>. {t("pd.contact.reply")}</p>
      <form data-readdy-form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("pd.contact.name")} <span className="text-rose-400">*</span></label>
            <input name="nom" type="text" value={nom} onChange={(e) => setNom(e.target.value)} required placeholder={t("pd.contact.namePlaceholder")} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("pd.contact.phone")}</label>
            <input name="telephone" type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+213 ..." className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("pd.contact.email")} <span className="text-rose-400">*</span></label>
          <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="votre@email.com" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("pd.contact.subject")}</label>
          <select name="sujet" value={sujet} onChange={(e) => setSujet(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] cursor-pointer bg-white">
            <option value="">{t("pd.contact.selectSubject")}</option>
            <option value="Demande d'information">Demande d&apos;information</option>
            <option value="Demande de visite">Demande de visite</option>
            <option value="Réservation">Réservation</option>
            <option value="Financement">Financement CNL / LPA</option>
            <option value="Autre">Autre</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("pd.contact.message")} <span className="text-rose-400">*</span></label>
          <textarea name="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value.slice(0, 500))} required
            placeholder={`Bonjour, je suis intéressé par vos projets...`}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
          />
          <p className="text-[10px] text-gray-400 text-right mt-1">{message.length}/500 {t("pd.contact.charCount")}</p>
        </div>
        {status === "error" && (
          <p className="text-sm text-rose-500 flex items-center gap-2">
            <i className="ri-error-warning-line" />{t("pd.contact.error")}
          </p>
        )}
        <button type="submit" disabled={status === "sending"}
          className="w-full py-3 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] transition-colors cursor-pointer text-sm whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-60">
          {status === "sending" ? (
            <><i className="ri-loader-4-line animate-spin" />{t("pd.contact.sending")}</>
          ) : (
            <><i className="ri-send-plane-line" />{t("pd.contact.submit")}</>
          )}
        </button>
      </form>
    </div>
  );
}

const AVIS_MOCK = [
  { nom: "Rachid B.", wilaya: "Alger", note: 5, date: "Fév 2026", texte: "Sérieux, ponctuel et à l'écoute. Je recommande vivement ce promoteur." },
  { nom: "Samira K.", wilaya: "Oran", note: 4, date: "Jan 2026", texte: "Bon rapport qualité-prix. Quelques retards mais équipe très communicante." },
  { nom: "Hocine M.", wilaya: "Constantine", note: 5, date: "Déc 2025", texte: "Finitions impeccables, livraison respectée. Très satisfait de mon appartement." },
];

export default function PromoteurDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const promoteur = promoteurs.find((p) => p.id === id);

  const [activeTab, setActiveTab] = useState<TabKey>("projets");
  const [modalBien, setModalBien] = useState<Bien | null>(null);
  const [modalMode, setModalMode] = useState<"visite" | "reservation">("visite");
  const [filterType, setFilterType] = useState("tous");

  if (!promoteur) {
    return (
      <div className="min-h-screen bg-[#F8F8F8] flex flex-col items-center justify-center gap-4">
        <Navbar forceScrolled />
        <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gray-100">
          <i className="ri-building-2-line text-gray-400 text-2xl" />
        </div>
        <h1 className="text-xl font-bold text-[#0A2342]">{t("pd.notFound")}</h1>
        <Link to="/promoteurs" className="text-sm text-[#C9A227] hover:underline">{t("pd.backToList")}</Link>
      </div>
    );
  }

  const projetsDuPromoteur = projets.filter((p) => p.promoteur === promoteur.nom);
  const typesUniques = [t("pd.filter.all"), ...Array.from(new Set(projetsDuPromoteur.map((p) => p.type)))];
  const projetsFiltres = filterType === t("pd.filter.all") ? projetsDuPromoteur : projetsDuPromoteur.filter((p) => p.type === filterType);
  const tousLesBiens = projetsDuPromoteur.flatMap((p) => p.biens);
  const biensDisponibles = tousLesBiens.filter((b) => b.disponibilite === "Disponible").length;
  const taux = promoteur.nbBiensTotal > 0 ? Math.round((promoteur.nbBiensVendus / promoteur.nbBiensTotal) * 100) : 0;
  const noteGlobale = (AVIS_MOCK.reduce((s, a) => s + a.note, 0) / AVIS_MOCK.length).toFixed(1);

  const STATS = [
    { icon: "ri-building-2-line", label: t("pd.stats.projects"), value: promoteur.nbProjets, color: "text-[#C9A227]" },
    { icon: "ri-home-4-line", label: t("pd.stats.biens"), value: promoteur.nbBiensTotal.toLocaleString(), color: "text-[#C9A227]" },
    { icon: "ri-key-line", label: t("pd.stats.available"), value: promoteur.nbBiensDisponibles, color: "text-[#C9A227]" },
    { icon: "ri-calendar-line", label: t("pd.stats.since"), value: promoteur.dateCreation, color: "text-[#C9A227]" },
    { icon: "ri-star-fill", label: t("pd.stats.note"), value: `${promoteur.note}/5`, color: "text-[#C9A227]" },
    { icon: "ri-map-pin-line", label: t("pd.stats.zones"), value: promoteur.zones.length, color: "text-[#C9A227]" },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F8]" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <Navbar forceScrolled />

      {/* Hero banner */}
      <div className="relative">
        <div className="w-full h-64 md:h-80 overflow-hidden">
          <img src={promoteur.image} alt={promoteur.nom} className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-[#0A2342]/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0A2342]/80" />
        </div>

        {/* Profile card */}
        <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-14 relative z-10 animate-[fadeInUp_0.5s_ease]">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-end gap-5">
            <div className="w-20 h-20 rounded-2xl bg-[#0A2342] flex items-center justify-center border-4 border-white shrink-0">
              <i className={`${promoteur.logo} text-[#C9A227] text-3xl`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl md:text-2xl font-bold text-[#0A2342]">{promoteur.nom}</h1>
                {promoteur.certifCNL && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">Certifié CNL</span>
                )}
                {promoteur.certifLPA && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">Certifié LPA</span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 mt-1 text-xs text-gray-400">
                <span className="flex items-center gap-1.5"><i className="ri-map-pin-line text-[#C9A227]" />{promoteur.ville}, {promoteur.wilaya}</span>
                <span className="flex items-center gap-1.5"><i className="ri-calendar-line text-[#C9A227]" />{t("pd.stats.since")} {promoteur.dateCreation}</span>
                <span className="flex items-center gap-1.5"><i className="ri-building-2-line text-[#C9A227]" />{promoteur.nbProjets} projets</span>
                <span className="flex items-center gap-1.5">
                  <StarRating note={promoteur.note} />
                  <span className="font-bold text-[#0A2342]">{promoteur.note}</span>
                  <span className="text-gray-400">({promoteur.nbAvis} avis)</span>
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <a
                href={`tel:${promoteur.telephone}`}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-[#C9A227] rounded-xl text-sm font-semibold text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-phone-line text-[#C9A227]" />
                {t("pd.call")}
              </a>
              <button
                onClick={() => setActiveTab("contact")}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-semibold hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
              >
                <i className="ri-mail-line" />
                {t("pd.contact")}
              </button>
              <ShareButton title={promoteur.nom} description={`Promoteur immobilier — ${promoteur.ville}, Algérie`} variant="icon" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-8">

        {/* Stats */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 reveal">
          {STATS.map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 text-center hover:border-[#C9A227]/40 transition-colors">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/10 mx-auto mb-2">
                <i className={`${s.icon} text-[#C9A227] text-base`} />
              </div>
              <p className="text-lg font-bold text-[#0A2342]">{s.value}</p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        {/* À propos + coordonnées */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 reveal">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-base font-bold text-[#0A2342] mb-3">{t("pd.about")}</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{promoteur.description}</p>

            {/* Taux de vente */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                <span>{t("pd.saleRate")}</span>
                <span className="font-bold text-emerald-600">{taux}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-2 rounded-full transition-all duration-700"
                  style={{ width: `${taux}%`, background: "linear-gradient(90deg,#0A2342,#C9A227)" }}
                />
              </div>
            </div>

            {/* Zones + types */}
            <div className="flex flex-wrap gap-2 mt-4">
              {promoteur.zones.map((z) => (
                <span key={z} className="px-2.5 py-1 bg-[#0A2342]/5 text-[#0A2342] text-xs font-semibold rounded-full flex items-center gap-1">
                  <i className="ri-map-pin-2-line text-[#C9A227] text-xs" />{z}
                </span>
              ))}
              {promoteur.types.map((tp) => (
                <span key={tp} className="px-2.5 py-1 bg-[#C9A227]/10 text-[#C9A227] text-xs font-semibold rounded-full">{tp}</span>
              ))}
            </div>

            {/* Agrément */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400">N° Agrément : <span className="font-mono font-semibold text-[#0A2342]">{promoteur.agrement}</span></p>
            </div>
          </div>

          {/* Coordonnées */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h3 className="font-bold text-[#0A2342] text-sm mb-3">{t("pd.coords")}</h3>
            {[
              { icon: "ri-map-pin-2-line", value: promoteur.adresse },
              { icon: "ri-phone-line", value: promoteur.telephone },
              { icon: "ri-mail-line", value: promoteur.email },
              ...(promoteur.siteWeb ? [{ icon: "ri-global-line", value: promoteur.siteWeb }] : []),
            ].map((row, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                  <i className={`${row.icon} text-[#C9A227] text-sm`} />
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{row.value}</p>
              </div>
            ))}

            {/* Certifications */}
            {(promoteur.certifCNL || promoteur.certifLPA) && (
              <div className="pt-3 border-t border-gray-100 space-y-2">
                {promoteur.certifCNL && (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-emerald-100">
                      <i className="ri-shield-check-line text-emerald-600 text-xs" />
                    </div>
                    <p className="text-xs font-semibold text-[#0A2342]">{t("pd.certifCNL")}</p>
                  </div>
                )}
                {promoteur.certifLPA && (
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-amber-100">
                      <i className="ri-shield-check-line text-amber-600 text-xs" />
                    </div>
                    <p className="text-xs font-semibold text-[#0A2342]">{t("pd.certifLPA")}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Onglets */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden reveal">
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {[
              { key: "projets", label: `${t("pd.tab.catalogue")} (${projetsDuPromoteur.length})`, icon: "ri-building-2-line" },
              { key: "biens", label: `${t("pd.tab.biens")} (${biensDisponibles})`, icon: "ri-home-4-line" },
              { key: "stats", label: t("pd.tab.stats"), icon: "ri-bar-chart-2-line" },
              { key: "avis", label: `${t("pd.tab.avis")} (${AVIS_MOCK.length})`, icon: "ri-star-line" },
              { key: "contact", label: t("pd.tab.contact"), icon: "ri-mail-send-line" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabKey)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab.key ? "text-[#C9A227] border-b-2 border-[#C9A227] bg-[#C9A227]/5" : "text-gray-400 hover:text-[#0A2342]"}`}
              >
                <div className="w-4 h-4 flex items-center justify-center"><i className={tab.icon} /></div>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Projets */}
            {activeTab === "projets" && (
              <div className="space-y-5">
                {projetsDuPromoteur.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-10">{t("pd.noProjects")}</p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {typesUniques.map((tp) => (
                        <button
                          key={tp}
                          onClick={() => setFilterType(tp)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap capitalize ${filterType === tp ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                        >
                          {tp === t("pd.filter.all") ? `${t("pd.filter.all")} (${projetsDuPromoteur.length})` : tp}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {projetsFiltres.map((p) => (
                        <Link
                          key={p.id}
                          to={`/projet/${p.id}`}
                          className="group rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer block bg-white"
                        >
                          <div className="relative h-44 overflow-hidden">
                            <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute top-3 left-3">
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.disponibilite === "Disponible" ? "bg-emerald-500 text-white" : "bg-gray-700 text-white"}`}>
                                {p.disponibilite}
                              </span>
                            </div>
                            <div className="absolute top-3 right-3 bg-[#0A2342]/80 rounded-full px-2.5 py-1">
                              <span className="text-xs font-bold text-white">{p.avancement}%</span>
                            </div>
                          </div>
                          <div className="p-4">
                            <p className="text-sm font-bold text-[#0A2342] truncate group-hover:text-[#C9A227] transition-colors">{p.nom}</p>
                            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                              <i className="ri-map-pin-line text-[#C9A227]" />{p.wilaya} — {p.commune}
                            </p>
                            <div className="flex items-center justify-between mt-3">
                              <span className="text-sm font-bold text-[#C9A227]">{formatPrix(p.prixMin)}</span>
                              <span className="text-xs bg-[#0A2342]/5 text-[#0A2342] px-2 py-0.5 rounded-md font-medium">{p.type}</span>
                            </div>
                            <div className="mt-3 h-1 bg-gray-100 rounded-full">
                              <div className="h-1 bg-[#C9A227] rounded-full" style={{ width: `${p.avancement}%` }} />
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    {projetsFiltres.length === 0 && (
                      <p className="text-center text-gray-400 text-sm py-8">{t("pd.noCategory")}</p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Stats performance */}
            {activeTab === "stats" && (
              <TableauBordPublic promoteur={promoteur} />
            )}

            {/* Biens disponibles */}
            {activeTab === "biens" && (
              <div>
                {tousLesBiens.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-10">{t("pd.noBiens")}</p>
                ) : (
                  <BiensFiltres
                    biens={tousLesBiens}
                    onReserver={(bien) => { setModalBien(bien); setModalMode("reservation"); }}
                    onDemanderVisite={(bien) => { setModalBien(bien); setModalMode("visite"); }}
                  />
                )}
              </div>
            )}

            {/* Avis */}
            {activeTab === "avis" && (
              <div className="space-y-5">
                <div className="flex items-center gap-6 p-5 bg-[#0A2342]/5 rounded-2xl">
                  <div className="text-center shrink-0">
                    <p className="text-4xl font-bold text-[#0A2342]">{noteGlobale}</p>
                    <StarRating note={Number(noteGlobale)} />
                    <p className="text-xs text-gray-400 mt-1">{AVIS_MOCK.length} avis</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((n) => {
                      const count = AVIS_MOCK.filter((a) => a.note === n).length;
                      const pct = Math.round((count / AVIS_MOCK.length) * 100);
                      return (
                        <div key={n} className="flex items-center gap-2 text-xs">
                          <span className="text-gray-400 w-4 text-right shrink-0">{n}</span>
                          <div className="w-4 h-4 flex items-center justify-center shrink-0">
                            <i className="ri-star-fill text-[#C9A227]" />
                          </div>
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-1.5 bg-[#C9A227] rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-gray-400 w-6 shrink-0">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-4">
                  {AVIS_MOCK.map((avis, idx) => (
                    <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#0A2342]/10 flex items-center justify-center shrink-0">
                            <span className="text-[#0A2342] font-bold text-sm">{avis.nom.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#0A2342]">{avis.nom}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <StarRating note={avis.note} />
                              <span className="text-[10px] text-gray-400">{avis.date}</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                          <i className="ri-shield-check-line" /> {t("pd.avis.verified")}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{avis.texte}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact */}
            {activeTab === "contact" && (
              <ContactPromoteurForm nomPromoteur={promoteur.nom} />
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#0A2342] rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6 reveal">
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-white font-bold text-xl mb-2">{t("pd.cta.title")} {promoteur.nom} ?</h3>
            <p className="text-white/60 text-sm">{t("pd.cta.desc")}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={() => setActiveTab("biens")}
              className="flex items-center gap-2 px-5 py-3 bg-white text-[#0A2342] font-bold rounded-xl hover:bg-gray-100 cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-home-4-line" />
              {t("pd.cta.viewBiens")}
            </button>
            <button
              onClick={() => setActiveTab("contact")}
              className="flex items-center gap-2 px-5 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] cursor-pointer whitespace-nowrap transition-colors text-sm"
            >
              <i className="ri-mail-send-line" />
              {t("pd.cta.contact")}
            </button>
          </div>
        </div>
      </div>

      <Footer />

      {/* Modal contact bien */}
      {modalBien && (
        <FormulaireContact
          bien={modalBien}
          nomProjet={projetsDuPromoteur.find((p) => p.biens.some((b) => b.id === modalBien.id))?.nom ?? ""}
          mode={modalMode}
          onClose={() => setModalBien(null)}
        />
      )}
    </div>
  );
}
