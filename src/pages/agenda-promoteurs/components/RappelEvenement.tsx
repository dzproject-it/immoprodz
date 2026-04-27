import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { EvenementPromoteur } from "@/mocks/agendaPromoteurs";
import { sendRappelRendezVous } from "@/services/emailService";

interface Rappel {
  id: string;
  evenementId: string;
  evenementTitre: string;
  dateEvenement: string;
  heureDebut: string;
  email: string;
  telephone: string;
  delais: ("J-1" | "J-7")[];
  actif: boolean;
  createdAt: string;
}

const RAPPELS_KEY = "immoprom_rappels";

function getRappels(): Rappel[] {
  try {
    return JSON.parse(localStorage.getItem(RAPPELS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRappels(rappels: Rappel[]) {
  localStorage.setItem(RAPPELS_KEY, JSON.stringify(rappels));
}

interface Props {
  evenement: EvenementPromoteur;
  onClose: () => void;
}

export default function RappelEvenement({ evenement, onClose }: Props) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [delais, setDelais] = useState<("J-1" | "J-7")[]>(["J-1"]);
  const [step, setStep] = useState<"form" | "success">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dateEv = new Date(evenement.date);
  const dateFormatee = dateEv.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const getDateRappel = (delai: "J-1" | "J-7") => {
    const d = new Date(evenement.date);
    d.setDate(d.getDate() - (delai === "J-1" ? 1 : 7));
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  };

  const toggleDelai = (d: "J-1" | "J-7") => {
    setDelais((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.email = t("agp.rappel.email.error");
    }
    if (delais.length === 0) {
      e.delais = t("agp.rappel.delai.error");
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const rappels = getRappels();
    const existing = rappels.find((r) => r.evenementId === evenement.id && r.email === email);
    if (existing) {
      const updated = rappels.map((r) =>
        r.evenementId === evenement.id && r.email === email
          ? { ...r, delais, telephone, actif: true }
          : r
      );
      saveRappels(updated);
    } else {
      const nouveau: Rappel = {
        id: `rappel-${Date.now()}`,
        evenementId: evenement.id,
        evenementTitre: evenement.titre,
        dateEvenement: evenement.date,
        heureDebut: evenement.heureDebut,
        email,
        telephone,
        delais,
        actif: true,
        createdAt: new Date().toISOString(),
      };
      saveRappels([...rappels, nouveau]);
    }
    
    // Envoi email de confirmation du rappel
    const joursRestants = Math.ceil((new Date(evenement.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    sendRappelRendezVous({
      nom: email.split("@")[0],
      type: evenement.type,
      projet: evenement.titre,
      promoteur: evenement.promoteur,
      date: dateFormatee,
      heure: `${evenement.heureDebut} – ${evenement.heureFin}`,
      lieu: evenement.wilaya,
      joursRestants: Math.max(0, joursRestants),
      lien: `${window.location.origin}/agenda-promoteurs`,
    }, email).then((res) => {
      if (res.success) {
        console.log("Rappel email envoyé à", email);
      }
    });
    
    setStep("success");
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-[#0A2342] to-[#0A2342]/90 px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
                <i className="ri-alarm-line text-[#C9A227] text-lg" />
              </div>
              <div>
                <p className="text-white/50 text-xs">{t("agp.rappel.header")}</p>
                <h3 className="text-white font-bold text-sm leading-snug line-clamp-1">{evenement.titre}</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white/70 cursor-pointer shrink-0 transition-colors"
            >
              <i className="ri-close-line text-sm" />
            </button>
          </div>
          {/* Info événement */}
          <div className="mt-3 flex flex-wrap gap-3">
            <span className="flex items-center gap-1.5 text-white/60 text-xs">
              <i className="ri-calendar-line text-[#C9A227]" />
              <span className="capitalize">{dateFormatee}</span>
            </span>
            <span className="flex items-center gap-1.5 text-white/60 text-xs">
              <i className="ri-time-line text-[#C9A227]" />
              {evenement.heureDebut} – {evenement.heureFin}
            </span>
            <span className="flex items-center gap-1.5 text-white/60 text-xs">
              <i className="ri-map-pin-line text-[#C9A227]" />
              {evenement.wilaya}
            </span>
          </div>
        </div>

        <div className="p-6">
          {step === "success" ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#C9A227]/10 mx-auto">
                <i className="ri-alarm-line text-[#C9A227] text-3xl" />
              </div>
              <h4 className="text-lg font-bold text-[#0A2342]">{t("agp.rappel.success.title")}</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("agp.rappel.success.sub")}
              </p>
              <div className="bg-[#F8F8F8] rounded-xl p-4 space-y-2">
                {delais.includes("J-7") && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/8 shrink-0">
                      <i className="ri-calendar-todo-line text-[#0A2342] text-sm" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0A2342]">{t("agp.rappel.success.j7")}</p>
                      <p className="text-xs text-gray-400">{t("agp.filter.date.from").toLowerCase()} {getDateRappel("J-7")}</p>
                    </div>
                  </div>
                )}
                {delais.includes("J-1") && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                      <i className="ri-alarm-warning-line text-[#C9A227] text-sm" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0A2342]">{t("agp.rappel.success.j1")}</p>
                      <p className="text-xs text-gray-400">{t("agp.filter.date.from").toLowerCase()} {getDateRappel("J-1")}</p>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400">{t("agp.rappel.success.sub")} <strong>{email}</strong></p>
              <button
                onClick={onClose}
                className="w-full py-3 bg-[#0A2342] hover:bg-[#0A2342]/90 text-white text-sm font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap"
              >
                {t("agp.rappel.success.close")}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-sm text-gray-500 leading-relaxed">
                {t("agp.rappel.intro")}
              </p>

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  {t("agp.rappel.email.label")} *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: "" })); }}
                  placeholder="votre@email.dz"
                  className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${
                    errors.email
                      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                      : "border-gray-200 focus:border-[#C9A227] focus:ring-[#C9A227]/10"
                  }`}
                />
                {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
              </div>

              {/* Téléphone */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">
                  {t("agp.rappel.tel.label")}
                </label>
                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="+213 5XX XXX XXX"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-colors"
                />
                <p className="text-[10px] text-gray-400 mt-1">{t("agp.rappel.tel.hint")}</p>
              </div>

              {/* Délais */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  {t("agp.rappel.delai.label")} *
                </label>
                {errors.delais && <p className="text-xs text-rose-500 mb-2">{errors.delais}</p>}
                <div className="grid grid-cols-2 gap-3">
                  {(["J-7", "J-1"] as const).map((d) => {
                    const selected = delais.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDelai(d)}
                        className={`relative p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          selected
                            ? "border-[#C9A227] bg-[#C9A227]/5"
                            : "border-gray-100 bg-gray-50 hover:border-gray-200"
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full bg-[#C9A227]">
                            <i className="ri-check-line text-white text-xs" />
                          </span>
                        )}
                        <div className={`w-8 h-8 flex items-center justify-center rounded-lg mb-2 ${selected ? "bg-[#C9A227]/20" : "bg-white"}`}>
                          <i className={`${d === "J-7" ? "ri-calendar-todo-line" : "ri-alarm-warning-line"} text-sm ${selected ? "text-[#C9A227]" : "text-gray-400"}`} />
                        </div>
                        <p className={`text-sm font-bold ${selected ? "text-[#C9A227]" : "text-gray-600"}`}>
                          {d === "J-7" ? t("agp.rappel.j7") : t("agp.rappel.j1")}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {d === "J-7" ? `${getDateRappel("J-7")}` : `${getDateRappel("J-1")}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Résumé */}
              {delais.length > 0 && email && !errors.email && (
                <div className="bg-[#F8F8F8] rounded-xl p-3 flex items-start gap-2">
                  <i className="ri-information-line text-[#C9A227] text-sm shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {t("agp.rappel.resume").replace("{{delais}}", delais.length === 2 ? t("agp.rappel.resume.j7j1") : delais[0] === "J-7" ? t("agp.rappel.resume.j7") : t("agp.rappel.resume.j1"))} <strong>{email}</strong>.
                  </p>
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full py-3.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                <i className="ri-alarm-line" />
                {t("agp.rappel.submit")}
              </button>
              <p className="text-[10px] text-gray-400 text-center">
                {t("agp.rappel.disclaimer")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
