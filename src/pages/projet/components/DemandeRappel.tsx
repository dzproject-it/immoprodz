import { useState, FormEvent } from "react";
import { toast } from "@/hooks/useToast";

interface DemandeRappelProps {
  nomProjet: string;
  nomPromoteur: string;
}

const CRENEAUX = [
  "09h00 – 10h00",
  "10h00 – 11h00",
  "11h00 – 12h00",
  "14h00 – 15h00",
  "15h00 – 16h00",
  "16h00 – 17h00",
  "17h00 – 18h00",
];

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Dimanche"];

export default function DemandeRappel({ nomProjet, nomPromoteur }: DemandeRappelProps) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedJour, setSelectedJour] = useState("");
  const [selectedCreneau, setSelectedCreneau] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedJour || !selectedCreneau || !nom || !telephone) {
      toast("Veuillez remplir tous les champs requis", "warning");
      return;
    }

    setLoading(true);

    const params = new URLSearchParams({
      nom,
      telephone,
      email: "",
      projet: nomProjet,
      promoteur: nomPromoteur,
      jour: selectedJour,
      creneau: selectedCreneau,
      message,
    });

    try {
      await fetch("https://readdy.ai/api/form/d7k428kbs0feaacolo60", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
      });
      setSubmitted(true);
      toast(`Demande de rappel envoyée ! Vous serez contacté ${selectedJour} entre ${selectedCreneau}`, "success", 5000);
    } catch {
      toast("Une erreur est survenue. Réessayez.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setNom("");
    setTelephone("");
    setMessage("");
    setSelectedJour("");
    setSelectedCreneau("");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0A2342]/5">
            <i className="ri-phone-line text-[#0A2342] text-base" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-[#0A2342]">Demande de rappel</p>
            <p className="text-xs text-gray-400">Choisissez votre créneau horaire</p>
          </div>
        </div>
        <i className={`ri-arrow-down-s-line text-gray-400 text-lg transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5">
          {submitted ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 bg-emerald-50 rounded-2xl">
                <i className="ri-checkbox-circle-line text-emerald-500 text-2xl" />
              </div>
              <p className="text-sm font-bold text-[#0A2342] mb-1">Demande envoyée !</p>
              <p className="text-xs text-gray-400 mb-4">
                Le promoteur vous rappellera <strong>{selectedJour}</strong> entre <strong>{selectedCreneau}</strong>
              </p>
              <div className="bg-emerald-50 rounded-xl p-3 mb-4 text-xs text-emerald-700">
                <i className="ri-information-line mr-1" />
                Un SMS de confirmation vous sera envoyé
              </div>
              <button
                onClick={handleReset}
                className="text-xs text-gray-400 hover:text-[#C9A227] transition-colors cursor-pointer underline"
              >
                Faire une nouvelle demande
              </button>
            </div>
          ) : (
            <form
              data-readdy-form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <input type="hidden" name="projet" value={nomProjet} />
              <input type="hidden" name="promoteur" value={nomPromoteur} />

              {/* Nom + Téléphone */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide block mb-1.5">
                    Nom complet *
                  </label>
                  <input
                    name="nom"
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    placeholder="Votre nom"
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 text-xs text-[#0A2342] outline-none focus:border-[#C9A227] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide block mb-1.5">
                    Téléphone *
                  </label>
                  <input
                    name="telephone"
                    type="tel"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="05 XX XX XX XX"
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 text-xs text-[#0A2342] outline-none focus:border-[#C9A227] transition-colors"
                  />
                </div>
              </div>

              {/* Sélection du jour */}
              <div>
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide block mb-1.5">
                  Jour préféré *
                </label>
                <input type="hidden" name="jour" value={selectedJour} />
                <div className="flex flex-wrap gap-2">
                  {JOURS.map((jour) => (
                    <button
                      key={jour}
                      type="button"
                      onClick={() => setSelectedJour(jour)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        selectedJour === jour
                          ? "bg-[#0A2342] text-white"
                          : "bg-gray-50 border border-gray-100 text-gray-500 hover:border-[#C9A227]/40"
                      }`}
                    >
                      {jour}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sélection du créneau */}
              <div>
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide block mb-1.5">
                  Créneau horaire *
                </label>
                <input type="hidden" name="creneau" value={selectedCreneau} />
                <div className="grid grid-cols-2 gap-2">
                  {CRENEAUX.map((creneau) => (
                    <button
                      key={creneau}
                      type="button"
                      onClick={() => setSelectedCreneau(creneau)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        selectedCreneau === creneau
                          ? "bg-[#C9A227] text-[#0A2342]"
                          : "bg-gray-50 border border-gray-100 text-gray-500 hover:border-[#C9A227]/40"
                      }`}
                    >
                      <i className={`ri-time-line text-xs ${selectedCreneau === creneau ? "text-[#0A2342]" : "text-[#C9A227]"}`} />
                      {creneau}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message optionnel */}
              <div>
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide block mb-1.5">
                  Message (optionnel)
                </label>
                <textarea
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 300))}
                  placeholder="Précisez votre demande..."
                  rows={3}
                  maxLength={300}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5 text-xs text-[#0A2342] outline-none focus:border-[#C9A227] transition-colors resize-none"
                />
                <p className="text-[9px] text-gray-300 text-right mt-0.5">{message.length}/300</p>
              </div>

              {/* Récap créneau */}
              {selectedJour && selectedCreneau && (
                <div className="bg-[#C9A227]/10 border border-[#C9A227]/30 rounded-xl p-3 flex items-center gap-2">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <i className="ri-calendar-check-line text-[#C9A227] text-sm" />
                  </div>
                  <p className="text-xs text-[#0A2342] font-semibold">
                    Rappel : <strong>{selectedJour}</strong> entre <strong>{selectedCreneau}</strong>
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedJour || !selectedCreneau || !nom || !telephone}
                className="w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <i className="ri-loader-4-line animate-spin" />
                    Envoi en cours...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <i className="ri-send-plane-line" />
                    Confirmer la demande de rappel
                  </span>
                )}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
