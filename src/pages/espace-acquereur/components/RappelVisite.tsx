import { useState } from "react";

interface Creneau {
  heure: string;
  dispo: boolean;
}

interface RappelVisiteData {
  id: string;
  projetNom: string;
  projetId: string;
  date: string;
  heure: string;
  statut: "confirmé" | "en_attente" | "annulé";
  rappel: "30min" | "1h" | "2h" | "1j";
  note?: string;
}

const PROJETS_DEMO = [
  { id: "1", nom: "Résidence Les Jasmin", wilaya: "Alger", commune: "Hydra", image: "https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20aerial%20view%20clean%20white%20facade%20palm%20trees%20elegant%20architecture&width=400&height=250&seq=rv1&orientation=landscape" },
  { id: "2", nom: "Cité El Amal", wilaya: "Oran", commune: "Bir El Djir", image: "https://readdy.ai/api/search-image?query=modern%20affordable%20apartment%20complex%20Algeria%20Oran%20residential%20building%20white%20beige%20facade%20social%20housing%20promotion%20immobilier%20clean&width=400&height=250&seq=rv2&orientation=landscape" },
  { id: "3", nom: "Les Terrasses de Constantine", wilaya: "Constantine", commune: "El Khroub", image: "https://readdy.ai/api/search-image?query=premium%20luxury%20apartment%20complex%20Constantine%20Algeria%20hillside%20terraced%20building%20panoramic%20view%20stone%20architecture%20Mediterranean&width=400&height=250&seq=rv3&orientation=landscape" },
  { id: "6", nom: "Résidence Annaba Bay", wilaya: "Annaba", commune: "Annaba", image: "https://readdy.ai/api/search-image?query=luxury%20beachfront%20apartment%20complex%20Annaba%20Algeria%20Mediterranean%20sea%20view%20modern%20white%20architecture%20swimming%20pool%20garden&width=400&height=250&seq=rv4&orientation=landscape" },
];

const CRENEAUX: Creneau[] = [
  { heure: "09:00", dispo: true },
  { heure: "09:30", dispo: false },
  { heure: "10:00", dispo: true },
  { heure: "10:30", dispo: true },
  { heure: "11:00", dispo: false },
  { heure: "11:30", dispo: true },
  { heure: "14:00", dispo: true },
  { heure: "14:30", dispo: true },
  { heure: "15:00", dispo: false },
  { heure: "15:30", dispo: true },
  { heure: "16:00", dispo: true },
  { heure: "16:30", dispo: false },
];

const RAPPELS: { val: RappelVisiteData["rappel"]; label: string }[] = [
  { val: "30min", label: "30 minutes avant" },
  { val: "1h", label: "1 heure avant" },
  { val: "2h", label: "2 heures avant" },
  { val: "1j", label: "La veille" },
];

const INITIAL_RAPPELS: RappelVisiteData[] = [
  {
    id: "rv1",
    projetNom: "Résidence Les Jasmin",
    projetId: "1",
    date: "2026-04-28",
    heure: "10:00",
    statut: "confirmé",
    rappel: "1h",
    note: "Demander à voir l'appartement F4 au 3ème étage",
  },
  {
    id: "rv2",
    projetNom: "Cité El Amal",
    projetId: "2",
    date: "2026-05-05",
    heure: "14:30",
    statut: "en_attente",
    rappel: "2h",
  },
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function formatDateFr(dateStr: string) {
  const [y, m, d] = dateStr.split("-");
  const months = ["jan.", "fév.", "mar.", "avr.", "mai", "juin", "juil.", "août", "sep.", "oct.", "nov.", "déc."];
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
}

const STATUT_CFG: Record<string, { bg: string; text: string; icon: string; label: string }> = {
  confirmé: { bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line", label: "Confirmé" },
  en_attente: { bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line", label: "En attente" },
  annulé: { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-close-circle-line", label: "Annulé" },
};

export default function RappelVisite() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedCreneau, setSelectedCreneau] = useState<string | null>(null);
  const [selectedProjet, setSelectedProjet] = useState<string>(PROJETS_DEMO[0].id);
  const [selectedRappel, setSelectedRappel] = useState<RappelVisiteData["rappel"]>("1h");
  const [note, setNote] = useState("");
  const [rappels, setRappels] = useState<RappelVisiteData[]>(INITIAL_RAPPELS);
  const [step, setStep] = useState<"calendar" | "creneau" | "confirm" | "success">("calendar");
  const [activeView, setActiveView] = useState<"nouveau" | "mes-rappels">("mes-rappels");

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const adjustedFirstDay = (firstDay + 6) % 7; // Monday first

  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const dayNames = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const rappelDates = rappels.map((r) => r.date);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentYear((y) => y - 1); setCurrentMonth(11); }
    else setCurrentMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentYear((y) => y + 1); setCurrentMonth(0); }
    else setCurrentMonth((m) => m + 1);
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const d = new Date(currentYear, currentMonth, day);
    if (d < new Date(today.getFullYear(), today.getMonth(), today.getDate())) return;
    setSelectedDate(dateStr);
    setSelectedCreneau(null);
    setStep("creneau");
  };

  const handleConfirm = () => {
    if (!selectedDate || !selectedCreneau) return;
    const projet = PROJETS_DEMO.find((p) => p.id === selectedProjet);
    const newRappel: RappelVisiteData = {
      id: `rv${Date.now()}`,
      projetNom: projet?.nom ?? "",
      projetId: selectedProjet,
      date: selectedDate,
      heure: selectedCreneau,
      statut: "en_attente",
      rappel: selectedRappel,
      note: note.trim() || undefined,
    };
    setRappels((prev) => [newRappel, ...prev]);
    setStep("success");
    setNote("");
  };

  const handleAnnuler = (id: string) => {
    setRappels((prev) => prev.map((r) => (r.id === id ? { ...r, statut: "annulé" as const } : r)));
  };

  const resetForm = () => {
    setStep("calendar");
    setSelectedDate(null);
    setSelectedCreneau(null);
    setActiveView("mes-rappels");
  };

  return (
    <div className="space-y-5" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]">Rappels de visite</h3>
          <p className="text-xs text-gray-400 mt-0.5">Planifiez vos visites et recevez des rappels automatiques</p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
          {(["mes-rappels", "nouveau"] as const).map((v) => (
            <button
              key={v}
              onClick={() => { setActiveView(v); if (v === "nouveau") setStep("calendar"); }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeView === v ? "bg-white text-[#0A2342]" : "text-gray-500 hover:text-[#0A2342]"
              }`}
            >
              {v === "mes-rappels" ? "Mes rappels" : "+ Nouveau rappel"}
            </button>
          ))}
        </div>
      </div>

      {/* ── MES RAPPELS ── */}
      {activeView === "mes-rappels" && (
        <div className="space-y-3">
          {rappels.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <i className="ri-calendar-check-line text-3xl text-gray-300 block mb-2" />
              <p className="text-sm text-gray-400">Aucun rappel de visite planifié</p>
              <button
                onClick={() => setActiveView("nouveau")}
                className="mt-3 text-xs text-[#C9A227] hover:underline cursor-pointer"
              >
                Planifier une visite
              </button>
            </div>
          ) : (
            rappels.map((r) => {
              const cfg = STATUT_CFG[r.statut];
              const projet = PROJETS_DEMO.find((p) => p.id === r.projetId);
              return (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                  <div className="flex items-stretch">
                    {/* Date badge */}
                    <div className="w-20 shrink-0 bg-[#0A2342] flex flex-col items-center justify-center py-4 px-2">
                      <span className="text-[#C9A227] text-xs font-semibold uppercase">
                        {monthNames[parseInt(r.date.split("-")[1]) - 1].slice(0, 3)}
                      </span>
                      <span className="text-white text-2xl font-bold leading-none">
                        {parseInt(r.date.split("-")[2])}
                      </span>
                      <span className="text-white/50 text-[10px]">{r.date.split("-")[0]}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0A2342] truncate">{r.projetNom}</p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <i className="ri-time-line text-[#C9A227]" />
                              {r.heure}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <i className="ri-alarm-line text-[#C9A227]" />
                              Rappel {RAPPELS.find((x) => x.val === r.rappel)?.label}
                            </span>
                          </div>
                          {r.note && (
                            <p className="text-[10px] text-gray-400 mt-1.5 italic truncate">&ldquo;{r.note}&rdquo;</p>
                          )}
                        </div>
                        <span className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
                          <i className={cfg.icon} />
                          {cfg.label}
                        </span>
                      </div>

                      {/* Project image strip */}
                      {projet && (
                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-50">
                          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
                            <img src={projet.image} alt={projet.nom} className="w-full h-full object-cover object-top" />
                          </div>
                          <span className="text-[10px] text-gray-400">{projet.commune}, {projet.wilaya}</span>
                          {r.statut !== "annulé" && (
                            <button
                              onClick={() => handleAnnuler(r.id)}
                              className="ml-auto text-[10px] text-rose-400 hover:text-rose-600 cursor-pointer whitespace-nowrap transition-colors"
                            >
                              Annuler
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── NOUVEAU RAPPEL ── */}
      {activeView === "nouveau" && (
        <div className="space-y-5">
          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {["calendar", "creneau", "confirm"].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  step === s ? "bg-[#0A2342] text-white" :
                  (step === "creneau" && i === 0) || (step === "confirm" && i <= 1) || step === "success" ? "bg-emerald-500 text-white" :
                  "bg-gray-100 text-gray-400"
                }`}>
                  {((step === "creneau" && i === 0) || (step === "confirm" && i <= 1) || step === "success") ? (
                    <i className="ri-check-line text-xs" />
                  ) : (
                    i + 1
                  )}
                </div>
                <span className="text-xs text-gray-500 hidden sm:block">
                  {["Choisir la date", "Choisir le créneau", "Confirmer"][i]}
                </span>
                {i < 2 && <div className="w-8 h-px bg-gray-200" />}
              </div>
            ))}
          </div>

          {/* SUCCESS */}
          {step === "success" && (
            <div className="text-center py-12 bg-emerald-50 rounded-2xl border border-emerald-100">
              <div className="w-16 h-16 flex items-center justify-center mx-auto rounded-full bg-emerald-100 mb-4">
                <i className="ri-check-double-line text-emerald-600 text-3xl" />
              </div>
              <h4 className="text-base font-bold text-emerald-800 mb-1">Visite planifiée !</h4>
              <p className="text-sm text-emerald-600 mb-1">
                {selectedDate && formatDateFr(selectedDate)} à {selectedCreneau}
              </p>
              <p className="text-xs text-emerald-500 mb-5">
                Vous recevrez un rappel {RAPPELS.find((x) => x.val === selectedRappel)?.label?.toLowerCase()}
              </p>
              <button
                onClick={resetForm}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors"
              >
                Voir mes rappels
              </button>
            </div>
          )}

          {/* STEP 1 — Calendar */}
          {step === "calendar" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h4 className="text-sm font-bold text-[#0A2342] mb-4">Choisissez une date de visite</h4>

              {/* Month nav */}
              <div className="flex items-center justify-between mb-4">
                <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <i className="ri-arrow-left-s-line text-gray-500" />
                </button>
                <span className="text-sm font-bold text-[#0A2342]">{monthNames[currentMonth]} {currentYear}</span>
                <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <i className="ri-arrow-right-s-line text-gray-500" />
                </button>
              </div>

              {/* Day names */}
              <div className="grid grid-cols-7 mb-2">
                {dayNames.map((d) => (
                  <div key={d} className="text-center text-[10px] font-semibold text-gray-400 py-1">{d}</div>
                ))}
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: adjustedFirstDay }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const isPast = new Date(currentYear, currentMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                  const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
                  const hasRappel = rappelDates.includes(dateStr);
                  const isSelected = selectedDate === dateStr;
                  const isWeekend = ((adjustedFirstDay + i) % 7) >= 5;

                  return (
                    <button
                      key={day}
                      onClick={() => !isPast && handleDayClick(day)}
                      disabled={isPast}
                      className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isPast ? "text-gray-200 cursor-not-allowed" :
                        isSelected ? "bg-[#0A2342] text-white" :
                        isToday ? "bg-[#C9A227]/20 text-[#C9A227] font-bold" :
                        isWeekend ? "text-gray-400 hover:bg-gray-50" :
                        "text-gray-700 hover:bg-[#0A2342]/5"
                      }`}
                    >
                      {day}
                      {hasRappel && !isSelected && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C9A227]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 mt-4 text-[10px] text-gray-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#C9A227]" />
                  <span>Visite planifiée</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-lg bg-[#C9A227]/20 inline-block" />
                  <span>Aujourd&apos;hui</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — Créneau */}
          {step === "creneau" && selectedDate && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep("calendar")}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                >
                  <i className="ri-arrow-left-line text-gray-500 text-sm" />
                </button>
                <div>
                  <h4 className="text-sm font-bold text-[#0A2342]">Choisissez un créneau</h4>
                  <p className="text-xs text-gray-400">{formatDateFr(selectedDate)}</p>
                </div>
              </div>

              {/* Projet selector */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Projet à visiter</p>
                <div className="grid grid-cols-2 gap-2">
                  {PROJETS_DEMO.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProjet(p.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border-2 transition-all cursor-pointer text-left ${
                        selectedProjet === p.id ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                        <img src={p.image} alt={p.nom} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-[#0A2342] truncate">{p.nom}</p>
                        <p className="text-[9px] text-gray-400 truncate">{p.commune}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Creneaux */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Créneaux disponibles</p>
                <div className="grid grid-cols-4 gap-2">
                  {CRENEAUX.map((c) => (
                    <button
                      key={c.heure}
                      disabled={!c.dispo}
                      onClick={() => c.dispo && setSelectedCreneau(c.heure)}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        !c.dispo ? "bg-gray-50 text-gray-300 cursor-not-allowed" :
                        selectedCreneau === c.heure ? "bg-[#0A2342] text-white" :
                        "bg-gray-50 text-gray-600 hover:bg-[#0A2342]/10"
                      }`}
                    >
                      {c.heure}
                    </button>
                  ))}
                </div>
              </div>

              {selectedCreneau && (
                <button
                  onClick={() => setStep("confirm")}
                  className="w-full py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors"
                >
                  Continuer <i className="ri-arrow-right-line" />
                </button>
              )}
            </div>
          )}

          {/* STEP 3 — Confirm */}
          {step === "confirm" && selectedDate && selectedCreneau && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep("creneau")}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                >
                  <i className="ri-arrow-left-line text-gray-500 text-sm" />
                </button>
                <div>
                  <h4 className="text-sm font-bold text-[#0A2342]">Confirmer la visite</h4>
                  <p className="text-xs text-gray-400">Vérifiez les détails avant de valider</p>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-[#0A2342]/[0.03] rounded-xl p-4 space-y-3">
                {[
                  { icon: "ri-building-2-line", label: "Projet", val: PROJETS_DEMO.find((p) => p.id === selectedProjet)?.nom ?? "" },
                  { icon: "ri-calendar-line", label: "Date", val: formatDateFr(selectedDate) },
                  { icon: "ri-time-line", label: "Heure", val: selectedCreneau },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 shrink-0">
                      <i className={`${item.icon} text-[#C9A227] text-sm`} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">{item.label}</p>
                      <p className="text-xs font-bold text-[#0A2342]">{item.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rappel selector */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Rappel automatique</p>
                <div className="grid grid-cols-2 gap-2">
                  {RAPPELS.map((r) => (
                    <button
                      key={r.val}
                      onClick={() => setSelectedRappel(r.val)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap text-left flex items-center gap-2 ${
                        selectedRappel === r.val ? "bg-[#0A2342] text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <i className={`ri-alarm-line ${selectedRappel === r.val ? "text-[#C9A227]" : "text-gray-400"}`} />
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Note (optionnel)</p>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 200))}
                  placeholder="Ex : Demander à voir l'appartement F4 au 3ème étage..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#C9A227] resize-none"
                />
                <p className="text-[10px] text-gray-400 text-right mt-1">{note.length}/200</p>
              </div>

              <button
                onClick={handleConfirm}
                className="w-full py-3.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors flex items-center justify-center gap-2"
              >
                <i className="ri-calendar-check-line" />
                Confirmer la visite
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
