import { useState, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Bien } from "@/mocks/projets";
import { formatPrix } from "@/pages/home/components/ProjetCard";
import { useSyncReservationsMessages } from "@/hooks/useSyncReservationsMessages";
import { pushToast } from "@/components/base/RealtimeToast";

interface FormulaireContactProps {
  bien: Bien | null;
  nomProjet: string;
  projetId?: string;
  promoteurId?: string;
  mode: "visite" | "reservation";
  onClose: () => void;
}

export default function FormulaireContact({
  bien,
  nomProjet,
  projetId,
  promoteurId,
  mode,
  onClose,
}: FormulaireContactProps) {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { createReservation, sendMessage } = useSyncReservationsMessages();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setFormError(null);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const nom = fd.get("nom") as string;
    const prenom = fd.get("prenom") as string;
    const email = fd.get("email") as string;
    const telephone = fd.get("telephone") as string;
    const messageText = fd.get("message") as string;

    try {
      if (mode === "reservation" && bien && projetId && promoteurId) {
        const result = await createReservation({
          promoteurId: promoteurId,
          projetId: projetId,
          bienId: bien.id,
          clientNom: `${prenom} ${nom}`.trim(),
          clientEmail: email,
          clientTelephone: telephone,
          montant: bien.prix,
          messageClient: messageText || undefined,
        });

        if (!result.success) {
          await submitToFormEndpoint(fd, nomProjet, bien, mode);
        } else {
          pushToast({
            type: "success",
            title: t("projet.contact.successReserve"),
            body: `${bien.type} – ${bien.reference}`,
          });
        }
      } else if (mode === "visite" || (mode === "reservation" && (!projetId || !promoteurId))) {
        await submitToFormEndpoint(fd, nomProjet, bien, mode);

        if (promoteurId) {
          await sendMessage({
            promoteurId: promoteurId,
            clientNom: `${prenom} ${nom}`.trim(),
            clientEmail: email,
            sujet: mode === "visite"
              ? `${t("projet.contact.visitTitle")} – ${nomProjet}`
              : `${t("projet.contact.reserveTitle")} – ${nomProjet}`,
            message: messageText || `${bien?.type ?? ""} – ${bien?.reference ?? ""}`,
            projetId: projetId,
          });
        }
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Erreur soumission:", err);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0A2342] px-6 py-5 flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold text-lg" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {mode === "visite" ? t("projet.contact.visitTitle") : t("projet.contact.reserveTitle")}
            </h3>
            <p className="text-white/60 text-xs mt-1">{nomProjet}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
          >
            <i className="ri-close-line text-xl" />
          </button>
        </div>

        {submitted ? (
          <div className="px-6 py-12 text-center">
            <div className="w-16 h-16 flex items-center justify-center bg-emerald-100 rounded-full mx-auto mb-4">
              <i className="ri-check-double-line text-emerald-600 text-3xl" />
            </div>
            <h4 className="text-[#0A2342] font-bold text-xl mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {mode === "reservation" ? t("projet.contact.successReserve") : t("projet.contact.successVisit")}
            </h4>
            <p className="text-gray-500 text-sm mb-2">
              {mode === "reservation" ? t("projet.contact.successReserveDesc") : t("projet.contact.successDesc")}
            </p>
            {mode === "reservation" && bien && (
              <div className="bg-[#F8F8F8] rounded-xl p-3 mb-5 text-left">
                <p className="text-xs text-gray-400 mb-1">{t("projet.contact.recap")}</p>
                <p className="text-sm font-bold text-[#0A2342]">{bien.type} – {bien.reference}</p>
                <p className="text-xs text-gray-500">{bien.superficie} m² · {formatPrix(bien.prix)}</p>
              </div>
            )}
            <button
              onClick={onClose}
              className="px-6 py-3 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl cursor-pointer whitespace-nowrap"
            >
              {t("projet.contact.close")}
            </button>
          </div>
        ) : (
          <form data-readdy-form onSubmit={handleSubmit} className="px-6 py-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Bien info */}
            {bien && (
              <div className="bg-[#F5F5F5] rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs text-gray-400">{t("projet.contact.selectedBien")}</span>
                    <p className="font-bold text-[#0A2342] text-sm">{bien.type} – {bien.reference}</p>
                    <p className="text-xs text-gray-500">{bien.superficie} m² | {bien.etage === 0 ? t("projet.contact.rdc") : `${t("projet.contact.floor")} ${bien.etage}`}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#C9A227] font-bold text-base">{formatPrix(bien.prix)}</p>
                    {mode === "reservation" && (
                      <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                        {t("projet.contact.available")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Mode badge */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold ${
              mode === "reservation" ? "bg-[#C9A227]/10 text-[#0A2342]" : "bg-[#0A2342]/5 text-[#0A2342]"
            }`}>
              <i className={mode === "reservation" ? "ri-calendar-check-line text-[#C9A227]" : "ri-eye-line text-[#0A2342]"} />
              {mode === "reservation" ? t("projet.contact.reserveMode") : t("projet.contact.visitMode")}
            </div>

            <input type="hidden" name="projet" value={nomProjet} />
            <input type="hidden" name="bien_reference" value={bien?.reference || ""} />
            <input type="hidden" name="type_demande" value={mode === "visite" ? t("projet.contact.visitTitle") : t("projet.contact.reserveTitle")} />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("projet.contact.nom")} *</label>
                <input
                  type="text"
                  name="nom"
                  required
                  placeholder={t("projet.contact.nom")}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("projet.contact.prenom")} *</label>
                <input
                  type="text"
                  name="prenom"
                  required
                  placeholder={t("projet.contact.prenom")}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("projet.contact.email")} *</label>
              <input
                type="email"
                name="email"
                required
                placeholder="votre@email.com"
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("projet.contact.telephone")} *</label>
              <input
                type="tel"
                name="telephone"
                required
                placeholder="+213 5XX XX XX XX"
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            {mode === "visite" && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("projet.contact.dateVisite")}</label>
                <input
                  type="date"
                  name="date_visite"
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227]"
                />
              </div>
            )}

            {mode === "reservation" && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <i className="ri-information-line text-amber-600 text-sm mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-700">{t("projet.contact.reserveWarning")}</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                {mode === "reservation" ? t("projet.contact.messageReserve") : t("projet.contact.message")}
              </label>
              <textarea
                name="message"
                rows={3}
                maxLength={500}
                placeholder={mode === "reservation" ? "Questions sur le financement, délais, modalités..." : "Vos questions ou remarques..."}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#C9A227] resize-none"
              />
            </div>

            {formError && (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-600 font-semibold">
                <i className="ri-error-warning-line" />
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl hover:bg-[#b8911e] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap flex items-center justify-center gap-2"
            >
              {loading ? (
                <><i className="ri-loader-4-line animate-spin" /> {t("projet.contact.sending")}</>
              ) : mode === "visite" ? (
                <><i className="ri-calendar-line" /> {t("projet.contact.submitVisit")}</>
              ) : (
                <><i className="ri-calendar-check-line" /> {t("projet.contact.submitReserve")}</>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center">{t("projet.contact.privacy")}</p>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── Helper: fallback form endpoint ──────────────────────────────────────────
async function submitToFormEndpoint(
  fd: FormData,
  nomProjet: string,
  bien: Bien | null,
  mode: string
) {
  const data = new URLSearchParams();
  fd.forEach((v, k) => data.append(k, v.toString()));
  data.set("projet", nomProjet);
  data.set("bien_reference", bien?.reference || "");
  data.set("type_demande", mode === "visite" ? "Demande de visite" : "Réservation");

  await fetch("https://readdy.ai/api/form/d7jllrm0l883cmjgve70", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: data.toString(),
  });
}
