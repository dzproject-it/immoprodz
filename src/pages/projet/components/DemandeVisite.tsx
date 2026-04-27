import { useState } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  nomProjet: string;
  onClose: () => void;
}

type Step = "type" | "creneau" | "contact" | "confirm";

const TYPES_VISITE = [
  { id: "presentiel", label: "Visite sur site", icon: "ri-walk-line", desc: "Visitez le chantier ou le bien en personne" },
  { id: "virtuel", label: "Visite virtuelle 360°", icon: "ri-vidicon-line", desc: "Tour virtuel en visioconférence avec un conseiller" },
  { id: "notaire", label: "Rendez-vous notaire", icon: "ri-scales-3-line", desc: "Discussion avec le notaire pour l'acte de vente" },
];

const JOURS = ["Lun 28 Avr", "Mar 29 Avr", "Mer 30 Avr", "Jeu 1 Mai", "Sam 3 Mai", "Lun 5 Mai", "Mar 6 Mai", "Mer 7 Mai"];

const CRENEAUX = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

const INDISPONIBLES = ["09:00_Lun 28 Avr", "10:00_Lun 28 Avr", "14:00_Mar 29 Avr", "11:00_Mer 30 Avr", "09:30_Jeu 1 Mai", "15:00_Sam 3 Mai"];

export default function DemandeVisite({ nomProjet, onClose }: Props) {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>("type");
  const [typeVisite, setTypeVisite] = useState("presentiel");
  const [jourSelec, setJourSelec] = useState<string | null>(null);
  const [creneauSelec, setCreneauSelec] = useState<string | null>(null);
  const [contact, setContact] = useState({ nom: "", telephone: "", email: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const TYPES_VISITE_I18N = [
    { id: "presentiel", label: t("projet.visite.type.presentiel"), icon: "ri-walk-line", desc: t("projet.visite.type.presentielDesc") },
    { id: "virtuel", label: t("projet.visite.type.virtuel"), icon: "ri-vidicon-line", desc: t("projet.visite.type.virtuelDesc") },
    { id: "notaire", label: t("projet.visite.type.notaire"), icon: "ri-scales-3-line", desc: t("projet.visite.type.notaireDesc") },
  ];

  const canStep2 = jourSelec && creneauSelec;
  const canStep3 = contact.nom && contact.telephone && contact.email;

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div>
            <h2 className="font-bold text-[#0A2342] text-lg">{t("projet.visite.title")}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{nomProjet}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 cursor-pointer transition-colors">
            <i className="ri-close-line text-gray-500" />
          </button>
        </div>

        {done ? (
          <div className="p-10 text-center">
            <div className="w-20 h-20 flex items-center justify-center mx-auto mb-5 rounded-full bg-emerald-100">
              <i className="ri-calendar-check-line text-emerald-600 text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-[#0A2342] mb-3">{t("projet.visite.confirmed")}</h3>
            <p className="text-sm text-gray-500 mb-2">{t("projet.visite.confirmedDesc")}</p>
            <div className="bg-[#0A2342]/5 rounded-2xl p-4 my-6 text-left space-y-2">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                  <i className="ri-calendar-line text-[#C9A227]" />
                </div>
                <span className="text-gray-600"><strong className="text-[#0A2342]">{jourSelec}</strong> à <strong className="text-[#0A2342]">{creneauSelec}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                  <i className="ri-map-pin-line text-[#C9A227]" />
                </div>
                <span className="text-gray-600">{TYPES_VISITE_I18N.find((tv) => tv.id === typeVisite)?.label} — {nomProjet}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#C9A227]/20">
                  <i className="ri-user-line text-[#C9A227]" />
                </div>
                <span className="text-gray-600">{contact.nom} · {contact.telephone}</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mb-6">{t("projet.visite.advisorContact")}</p>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] cursor-pointer whitespace-nowrap transition-colors"
            >
              {t("projet.visite.close")}
            </button>
          </div>
        ) : (
          <div className="p-6">
            {/* Stepper */}
            <div className="flex items-center gap-2 mb-8">
              {[
                { key: "type", label: t("projet.visite.step.type") },
                { key: "creneau", label: t("projet.visite.step.creneau") },
                { key: "contact", label: t("projet.visite.step.contact") },
              ].map((s, idx) => {
                const steps: Step[] = ["type", "creneau", "contact"];
                const currentIdx = steps.indexOf(step);
                const isActive = steps.indexOf(s.key as Step) === currentIdx;
                const isDone = steps.indexOf(s.key as Step) < currentIdx;
                return (
                  <div key={s.key} className="flex items-center gap-2 flex-1">
                    <div className="flex items-center gap-2 flex-1">
                      <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shrink-0 transition-colors ${isDone ? "bg-emerald-500 text-white" : isActive ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-400"}`}>
                        {isDone ? <i className="ri-check-line" /> : idx + 1}
                      </div>
                      <span className={`text-xs font-semibold whitespace-nowrap ${isActive ? "text-[#0A2342]" : isDone ? "text-emerald-600" : "text-gray-400"}`}>{s.label}</span>
                    </div>
                    {idx < 2 && <div className="flex-1 h-px bg-gray-200 min-w-[20px]" />}
                  </div>
                );
              })}
            </div>

            {/* Step 1 : Type de visite */}
            {step === "type" && (
              <div className="space-y-4">
                <h3 className="font-bold text-[#0A2342] mb-4">{t("projet.visite.chooseType")}</h3>
                <div className="space-y-3">
                  {TYPES_VISITE_I18N.map((tv) => (
                    <button
                      key={tv.id}
                      onClick={() => setTypeVisite(tv.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${typeVisite === tv.id ? "border-[#0A2342] bg-[#0A2342]/5" : "border-gray-100 hover:border-gray-200"}`}
                    >
                      <div className={`w-12 h-12 flex items-center justify-center rounded-xl shrink-0 ${typeVisite === tv.id ? "bg-[#0A2342] text-[#C9A227]" : "bg-gray-100 text-gray-400"}`}>
                        <i className={`${tv.icon} text-xl`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-[#0A2342] text-sm">{tv.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{tv.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${typeVisite === tv.id ? "border-[#0A2342] bg-[#0A2342]" : "border-gray-200"}`}>
                        {typeVisite === tv.id && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setStep("creneau")}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {t("projet.visite.next")} <i className="ri-arrow-right-line" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 : Créneau */}
            {step === "creneau" && (
              <div className="space-y-5">
                <h3 className="font-bold text-[#0A2342]">{t("projet.visite.chooseCreneau")}</h3>

                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{t("projet.visite.selectDay")}</p>
                  <div className="grid grid-cols-4 gap-2">
                    {JOURS.map((j) => (
                      <button
                        key={j}
                        onClick={() => { setJourSelec(j); setCreneauSelec(null); }}
                        className={`px-2 py-2.5 rounded-xl text-center text-xs font-semibold transition-all cursor-pointer ${jourSelec === j ? "bg-[#0A2342] text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100"}`}
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                </div>

                {jourSelec && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{t("projet.visite.selectTime")} — <span className="text-[#0A2342] normal-case">{jourSelec}</span></p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {CRENEAUX.map((c) => {
                        const isUnavailable = INDISPONIBLES.includes(`${c}_${jourSelec}`);
                        const isSelected = creneauSelec === c;
                        return (
                          <button
                            key={c}
                            disabled={isUnavailable}
                            onClick={() => setCreneauSelec(c)}
                            className={`py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                              isUnavailable
                                ? "bg-gray-50 text-gray-300 cursor-not-allowed line-through"
                                : isSelected
                                ? "bg-[#C9A227] text-[#0A2342]"
                                : "bg-gray-50 text-gray-600 hover:bg-[#C9A227]/10 hover:text-[#0A2342] border border-gray-100"
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">{t("projet.visite.unavailable")}</p>
                  </div>
                )}

                {canStep2 && (
                  <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-100">
                      <i className="ri-calendar-check-line text-emerald-600" />
                    </div>
                    <p className="text-sm text-emerald-700 font-semibold">
                      {jourSelec} à {creneauSelec} — {TYPES_VISITE_I18N.find((tv) => tv.id === typeVisite)?.label}
                    </p>
                  </div>
                )}

                <div className="flex justify-between pt-2">
                  <button onClick={() => setStep("type")} className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-500 font-semibold rounded-xl cursor-pointer hover:bg-gray-50 text-sm whitespace-nowrap">
                    <i className="ri-arrow-left-line" /> {t("projet.visite.back")}
                  </button>
                  <button
                    onClick={() => setStep("contact")}
                    disabled={!canStep2}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#0A2342] text-white font-bold rounded-xl hover:bg-[#0d2d54] disabled:opacity-40 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {t("projet.visite.next")} <i className="ri-arrow-right-line" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 : Contact */}
            {step === "contact" && (
              <div className="space-y-4">
                <h3 className="font-bold text-[#0A2342]">{t("projet.visite.yourCoords")}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{t("projet.visite.fullName")} *</label>
                    <input
                      type="text"
                      value={contact.nom}
                      onChange={(e) => setContact((c) => ({ ...c, nom: e.target.value }))}
                      placeholder="Prénom NOM"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">{t("projet.visite.phone")} *</label>
                    <input
                      type="tel"
                      value={contact.telephone}
                      onChange={(e) => setContact((c) => ({ ...c, telephone: e.target.value }))}
                      placeholder="0550 000 000"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("projet.contact.email")} *</label>
                  <input
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                    placeholder="votre@email.dz"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">{t("projet.visite.notes")}</label>
                  <textarea
                    rows={3}
                    value={contact.notes}
                    onChange={(e) => setContact((c) => ({ ...c, notes: e.target.value }))}
                    maxLength={500}
                    placeholder="Ex: Je souhaite voir les appartements du 4ème étage..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 resize-none"
                  />
                </div>

                {/* Récap */}
                <div className="bg-[#0A2342]/5 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold text-[#0A2342] uppercase tracking-wider mb-3">{t("projet.visite.recap")}</p>
                  {[
                    { icon: "ri-building-line", val: nomProjet },
                    { icon: "ri-walk-line", val: TYPES_VISITE_I18N.find((tv) => tv.id === typeVisite)?.label },
                    { icon: "ri-calendar-line", val: `${jourSelec} à ${creneauSelec}` },
                  ].map((r) => (
                    <div key={r.icon} className="flex items-center gap-2 text-sm">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`${r.icon} text-[#C9A227]`} />
                      </div>
                      <span className="text-gray-600">{r.val}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-2">
                  <button onClick={() => setStep("creneau")} className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-500 font-semibold rounded-xl cursor-pointer hover:bg-gray-50 text-sm whitespace-nowrap">
                    <i className="ri-arrow-left-line" /> {t("projet.visite.back")}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!canStep3 || submitting}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] disabled:opacity-40 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {submitting ? (
                      <><i className="ri-loader-4-line animate-spin" /> {t("projet.visite.sending")}</>
                    ) : (
                      <><i className="ri-calendar-check-line" /> {t("projet.visite.confirm")}</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
