import { useState } from "react";
import { useTranslation } from "react-i18next";

interface AvisPublic {
  id: string;
  auteur: string;
  wilaya: string;
  projet: string;
  note: number;
  commentaire: string;
  date: string;
  statut: "publié" | "en_attente";
  reponse?: string;
}

const AVIS_PUBLICS: AvisPublic[] = [
  {
    id: "av1",
    auteur: "Ahmed Bensalem",
    wilaya: "Alger",
    projet: "Résidence Les Jasmin",
    note: 5,
    commentaire: "Projet exceptionnel ! La qualité de construction est irréprochable, les finitions sont haut de gamme. L'équipe commerciale est très professionnelle et réactive. Je recommande vivement ce promoteur.",
    date: "12/03/2026",
    statut: "publié",
    reponse: "Merci pour votre confiance, M. Bensalem ! Nous sommes ravis que vous soyez satisfait de votre acquisition. L'équipe reste à votre disposition pour tout suivi.",
  },
  {
    id: "av2",
    auteur: "Fatima Zohra Kaci",
    wilaya: "Oran",
    projet: "Cité El Amal",
    note: 4,
    commentaire: "Très bonne résidence, bien située. Le projet avance bien. J'aurais aimé plus de communication sur l'état d'avancement des travaux, mais globalement je suis satisfaite de mon choix.",
    date: "18/03/2026",
    statut: "publié",
  },
  {
    id: "av3",
    auteur: "Mohamed Larbi",
    wilaya: "Constantine",
    projet: "Les Terrasses de Constantine",
    note: 5,
    commentaire: "Investissement parfait ! Vue imprenable, architecture moderne et matériaux de qualité. Le promoteur est sérieux et respecte ses engagements. La livraison est prévue dans les délais.",
    date: "25/03/2026",
    statut: "publié",
    reponse: "Merci beaucoup, M. Larbi ! Nous mettons tout en œuvre pour tenir nos engagements et livrer un bien de qualité dans les délais prévus.",
  },
  {
    id: "av4",
    auteur: "Youcef Brahimi",
    wilaya: "Tipaza",
    projet: "Lotissement Ghazala",
    note: 4,
    commentaire: "Lotissement bien viabilisé, l'infrastructure est complète. Bonne situation géographique à proximité de la mer. Prix raisonnables pour la région de Tipaza.",
    date: "20/04/2026",
    statut: "publié",
  },
];

const STORAGE_KEY = "immopromdz_avis_pending";

function getPendingAvis(): AvisPublic[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function addPendingAvis(avis: AvisPublic) {
  const current = getPendingAvis();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([avis, ...current]));
}

function StarDisplay({ note, size = "sm" }: { note: number; size?: "sm" | "lg" }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <i
          key={i}
          className={`${i <= note ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200"} ${size === "lg" ? "text-xl" : "text-sm"}`}
        />
      ))}
    </div>
  );
}

function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="cursor-pointer transition-all hover:scale-110 active:scale-95"
        >
          <i className={`text-3xl transition-colors ${i <= (hover || value) ? "ri-star-fill text-[#C9A227]" : "ri-star-line text-gray-200 hover:text-[#C9A227]/50"}`} />
        </button>
      ))}
    </div>
  );
}

const NOTE_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: "Très insatisfait", color: "text-rose-500" },
  2: { label: "Insatisfait", color: "text-orange-500" },
  3: { label: "Correct", color: "text-amber-500" },
  4: { label: "Satisfait", color: "text-[#C9A227]" },
  5: { label: "Très satisfait !", color: "text-emerald-600" },
};

function noteMoy(list: AvisPublic[]) {
  return list.length ? list.reduce((s, a) => s + a.note, 0) / list.length : 0;
}

export default function AvisClientsPublic({ nomProjet }: { nomProjet: string }) {
  const { t } = useTranslation();
  const [avisPublies] = useState<AvisPublic[]>(AVIS_PUBLICS);
  const [filterNote, setFilterNote] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [showForm, setShowForm] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [form, setForm] = useState({
    auteur: "",
    email: "",
    wilaya: "",
    note: 0,
    commentaire: "",
    acceptConditions: false,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filtered = filterNote === 0 ? avisPublies : avisPublies.filter((a) => a.note === filterNote);
  const moy = noteMoy(avisPublies);

  const repartition = [5, 4, 3, 2, 1].map((n) => ({
    note: n,
    count: avisPublies.filter((a) => a.note === n).length,
    pct: avisPublies.length ? (avisPublies.filter((a) => a.note === n).length / avisPublies.length) * 100 : 0,
  }));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.auteur.trim()) errs.auteur = t("projet.avis.form.name");
    if (!form.email.trim() || !form.email.includes("@")) errs.email = t("projet.avis.form.email");
    if (form.note === 0) errs.note = t("projet.avis.form.note");
    if (form.commentaire.trim().length < 20) errs.commentaire = t("projet.avis.form.commentMin");
    if (!form.acceptConditions) errs.conditions = t("projet.avis.form.conditions");
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    setFormErrors({});
    setSubmitStatus("sending");

    try {
      const body = new URLSearchParams({
        auteur: form.auteur,
        email: form.email,
        wilaya: form.wilaya,
        note: String(form.note),
        commentaire: form.commentaire.slice(0, 500),
        projet: nomProjet,
        statut: "en_attente",
      });
      const res = await fetch("https://readdy.ai/api/form/d7jv2d2ue8m12f68gh3g", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      if (res.ok) {
        const nouveauAvis: AvisPublic = {
          id: `av-pending-${Date.now()}`,
          auteur: form.auteur,
          wilaya: form.wilaya,
          projet: nomProjet,
          note: form.note,
          commentaire: form.commentaire,
          date: new Date().toLocaleDateString("fr-DZ"),
          statut: "en_attente",
        };
        addPendingAvis(nouveauAvis);
        setSubmitStatus("success");
      } else {
        setSubmitStatus("error");
      }
    } catch {
      setSubmitStatus("error");
    }
  };

  const resetForm = () => {
    setForm({ auteur: "", email: "", wilaya: "", note: 0, commentaire: "", acceptConditions: false });
    setSubmitStatus("idle");
    setShowForm(false);
    setFormErrors({});
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("projet.avis.title")}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {avisPublies.length} {t("projet.avis.verified")} · {t("projet.avis.avgNote")}{" "}
            <strong className="text-[#C9A227]">{moy.toFixed(1)} / 5</strong>
          </p>
        </div>
        <button
          onClick={() => { setShowForm((v) => !v); setSubmitStatus("idle"); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-edit-line" />
          {t("projet.avis.leaveReview")}
        </button>
      </div>

      {/* Formulaire d'avis */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#C9A227]/30 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 bg-[#0A2342] text-white">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                <i className="ri-star-line text-[#C9A227]" />
              </div>
              <div>
                <p className="font-bold text-sm">{t("projet.avis.form.title")}</p>
                <p className="text-white/50 text-xs">{t("projet.avis.form.subtitle")}</p>
              </div>
            </div>
            <button onClick={() => { setShowForm(false); setSubmitStatus("idle"); }} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer transition-colors">
              <i className="ri-close-line text-white/70" />
            </button>
          </div>

          <div className="p-6">
            {submitStatus === "success" ? (
              <div className="flex flex-col items-center py-10 gap-4 text-center">
                <div className="w-20 h-20 flex items-center justify-center rounded-full bg-emerald-50">
                  <i className="ri-check-double-line text-4xl text-emerald-500" />
                </div>
                <div>
                  <p className="text-lg font-bold text-[#0A2342]">{t("projet.avis.form.successTitle")}</p>
                  <p className="text-sm text-gray-500 mt-2 max-w-sm">{t("projet.avis.form.successDesc")}</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700">
                  <i className="ri-time-line" />
                  {t("projet.avis.form.pending")}
                </div>
                <button onClick={resetForm} className="px-6 py-2.5 bg-[#0A2342] text-white font-bold rounded-xl text-sm cursor-pointer hover:bg-[#0d2d54] transition-colors whitespace-nowrap">
                  {t("projet.avis.form.close")}
                </button>
              </div>
            ) : (
              <form data-readdy-form onSubmit={handleSubmit} className="space-y-5">
                {/* Identité */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      {t("projet.avis.form.name")} <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="auteur"
                      value={form.auteur}
                      onChange={(e) => setForm((f) => ({ ...f, auteur: e.target.value }))}
                      placeholder="Ex : Ahmed Bensalem"
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${formErrors.auteur ? "border-rose-300 focus:ring-rose-200" : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/10"}`}
                    />
                    {formErrors.auteur && <p className="text-rose-500 text-xs mt-1">{formErrors.auteur}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      {t("projet.avis.form.email")} <span className="text-rose-400">*</span>
                      <span className="normal-case font-normal text-gray-400 ml-1">{t("projet.avis.form.emailNote")}</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="votre@email.com"
                      className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${formErrors.email ? "border-rose-300 focus:ring-rose-200" : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/10"}`}
                    />
                    {formErrors.email && <p className="text-rose-500 text-xs mt-1">{formErrors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{t("projet.avis.form.wilaya")}</label>
                  <input
                    type="text"
                    name="wilaya"
                    value={form.wilaya}
                    onChange={(e) => setForm((f) => ({ ...f, wilaya: e.target.value }))}
                    placeholder="Ex: Alger, Oran..."
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                </div>

                {/* Note */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    {t("projet.avis.form.note")} <span className="text-rose-400">*</span>
                  </label>
                  <div className="flex items-center gap-4 flex-wrap">
                    <StarInput value={form.note} onChange={(n) => setForm((f) => ({ ...f, note: n }))} />
                    {form.note > 0 && (
                      <span className={`text-sm font-bold ${NOTE_LABELS[form.note].color}`}>
                        {NOTE_LABELS[form.note].label}
                      </span>
                    )}
                  </div>
                  {formErrors.note && <p className="text-rose-500 text-xs mt-2">{formErrors.note}</p>}
                </div>

                {/* Commentaire */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t("projet.avis.form.comment")} <span className="text-rose-400">*</span>
                    <span className="normal-case font-normal text-gray-400 ml-1">{t("projet.avis.form.commentMin")}</span>
                  </label>
                  <textarea
                    name="commentaire"
                    rows={4}
                    value={form.commentaire}
                    onChange={(e) => setForm((f) => ({ ...f, commentaire: e.target.value.slice(0, 500) }))}
                    placeholder="Partagez votre expérience : qualité de construction, respect des délais, service client, finitions..."
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 resize-none ${formErrors.commentaire ? "border-rose-300 focus:ring-rose-200" : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/10"}`}
                  />
                  <div className="flex items-center justify-between mt-1">
                    {formErrors.commentaire ? (
                      <p className="text-rose-500 text-xs">{formErrors.commentaire}</p>
                    ) : (
                      <span />
                    )}
                    <span className={`text-xs ${form.commentaire.length > 450 ? "text-rose-400" : "text-gray-300"}`}>
                      {form.commentaire.length}/500
                    </span>
                  </div>
                </div>

                {/* Conditions */}
                <div>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="mt-0.5 w-5 h-5 flex items-center justify-center shrink-0">
                      <input
                        type="checkbox"
                        checked={form.acceptConditions}
                        onChange={(e) => setForm((f) => ({ ...f, acceptConditions: e.target.checked }))}
                        className="w-4 h-4 rounded accent-[#C9A227] cursor-pointer"
                      />
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{t("projet.avis.form.conditions")}</p>
                  </label>
                  {formErrors.conditions && <p className="text-rose-500 text-xs mt-1.5 ml-7">{formErrors.conditions}</p>}
                </div>

                {/* Process info */}
                <div className="flex items-start gap-3 px-4 py-3 bg-[#0A2342]/5 rounded-xl">
                  <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
                    <i className="ri-shield-check-line text-[#0A2342] text-sm" />
                  </div>
                  <div className="text-xs text-gray-500 leading-relaxed">
                    <strong className="text-[#0A2342]">{t("projet.avis.form.subtitle")} :</strong> {t("projet.avis.form.successDesc")}
                  </div>
                </div>

                {submitStatus === "error" && (
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600">
                    <i className="ri-error-warning-line" />
                    Une erreur est survenue. Veuillez réessayer.
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setSubmitStatus("idle"); }}
                    className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t("projet.avis.form.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={submitStatus === "sending"}
                    className="flex-1 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitStatus === "sending" ? (
                      <><i className="ri-loader-4-line animate-spin" /> {t("projet.avis.form.sending")}</>
                    ) : (
                      <><i className="ri-send-plane-line" /> {t("projet.avis.form.submit")}</>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Résumé notes */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row gap-6">
        <div className="flex flex-col items-center justify-center px-6 shrink-0 text-center">
          <p className="text-5xl font-bold text-[#0A2342]">{moy.toFixed(1)}</p>
          <StarDisplay note={Math.round(moy)} size="lg" />
          <p className="text-xs text-gray-400 mt-2">{avisPublies.length} {t("projet.avis.verified")}</p>
          <div className="mt-2 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-full">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-shield-check-line text-emerald-600 text-xs" />
            </div>
            <span className="text-xs font-semibold text-emerald-700">{t("projet.avis.verifiedBuyer")}</span>
          </div>
        </div>
        <div className="w-px bg-gray-100 hidden sm:block" />
        <div className="flex-1 space-y-2.5">
          {repartition.map((r) => (
            <button
              key={r.note}
              onClick={() => setFilterNote(filterNote === r.note ? 0 : r.note as typeof filterNote)}
              className={`w-full flex items-center gap-3 cursor-pointer transition-opacity ${filterNote !== 0 && filterNote !== r.note ? "opacity-30" : ""}`}
            >
              <div className="flex items-center gap-0.5 w-20 shrink-0">
                {Array.from({ length: r.note }, (_, i) => (
                  <i key={i} className="ri-star-fill text-[#C9A227] text-xs" />
                ))}
              </div>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-2 bg-[#C9A227] rounded-full transition-all duration-500" style={{ width: `${r.pct}%` }} />
              </div>
              <span className="text-xs text-gray-400 w-5 text-right shrink-0">{r.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filtre actif */}
      {filterNote !== 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{t("projet.avis.filter")}</span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C9A227]/10 text-[#C9A227] text-xs font-semibold rounded-full">
            {filterNote} {filterNote > 1 ? t("projet.avis.stars") : t("projet.avis.star")}
            <button onClick={() => setFilterNote(0)} className="ml-1 cursor-pointer hover:text-[#0A2342]">×</button>
          </span>
          <span className="text-xs text-gray-400">{filtered.length} {t("projet.avis.verified")}</span>
        </div>
      )}

      {/* Liste des avis */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-200">
            <p className="text-sm text-gray-400">{t("projet.avis.noReviews")}</p>
            <button onClick={() => setFilterNote(0)} className="text-xs text-[#C9A227] font-semibold mt-2 cursor-pointer hover:underline">{t("projet.avis.seeAll")}</button>
          </div>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-gray-200 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#0A2342] flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">{a.auteur.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#0A2342]">{a.auteur}</p>
                      {a.wilaya && <span className="text-xs text-gray-400 flex items-center gap-1"><i className="ri-map-pin-line text-[10px]" />{a.wilaya}</span>}
                      <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                        <i className="ri-shield-check-line text-[10px]" /> {t("projet.avis.verifiedBuyer")}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{a.date}</span>
                  </div>
                  <StarDisplay note={a.note} />
                  <p className="text-sm text-gray-600 leading-relaxed mt-2">{a.commentaire}</p>

                  {a.reponse && (
                    <div className="mt-4 pl-4 border-l-2 border-[#C9A227] bg-[#C9A227]/5 rounded-r-xl py-3 pr-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-5 h-5 flex items-center justify-center rounded-full bg-[#0A2342]">
                          <i className="ri-building-2-fill text-white text-[9px]" />
                        </div>
                        <p className="text-xs font-bold text-[#0A2342]">{t("projet.avis.promoteurReply")}</p>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{a.reponse}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CTA */}
      {!showForm && (
        <div className="bg-gradient-to-r from-[#0A2342] to-[#0d2d54] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-white font-bold text-base">{t("projet.avis.ctaTitle")}</p>
            <p className="text-white/60 text-sm mt-1">{t("projet.avis.ctaDesc")}</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="shrink-0 px-6 py-3 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap text-sm"
          >
            <i className="ri-star-line mr-1.5" />
            {t("projet.avis.ctaBtn")}
          </button>
        </div>
      )}
    </div>
  );
}
