import { useState } from "react";

interface Evenement {
  id: string;
  titre: string;
  date: string; // YYYY-MM-DD
  heure: string;
  type: "livraison" | "rdv" | "reunion" | "visite" | "admin";
  projet: string;
  client?: string;
  description?: string;
  termine: boolean;
}

const TYPE_CFG: Record<Evenement["type"], { label: string; bg: string; text: string; border: string; icon: string }> = {
  livraison: { label: "Livraison", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: "ri-key-2-line" },
  rdv: { label: "Rendez-vous", bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", border: "border-[#C9A227]/30", icon: "ri-user-received-line" },
  reunion: { label: "Réunion", bg: "bg-indigo-50", text: "text-indigo-600", border: "border-indigo-200", icon: "ri-team-line" },
  visite: { label: "Visite chantier", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-200", icon: "ri-building-2-line" },
  admin: { label: "Administratif", bg: "bg-rose-50", text: "text-rose-600", border: "border-rose-200", icon: "ri-file-text-line" },
};

const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const MOIS_NOMS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

const INIT_EVENTS: Evenement[] = [
  { id: "E001", titre: "Livraison Résidence Les Jasmin", date: "2025-04-25", heure: "10:00", type: "livraison", projet: "Résidence Les Jasmin", description: "Remise des clés — Lots F4 niveaux 3 et 4", termine: false },
  { id: "E002", titre: "RDV Ahmed Bensalem", date: "2025-04-22", heure: "14:30", type: "rdv", projet: "Résidence Les Jasmin", client: "Ahmed Bensalem", description: "Signature contrat de réservation R001", termine: false },
  { id: "E003", titre: "Visite chantier Cité El Amal", date: "2025-04-23", heure: "09:00", type: "visite", projet: "Cité El Amal", description: "Inspection avancement niveau 5", termine: false },
  { id: "E004", titre: "Réunion bureau technique", date: "2025-04-24", heure: "11:00", type: "reunion", projet: "Les Terrasses de Constantine", description: "Révision plans étages 8-10", termine: false },
  { id: "E005", titre: "Dépôt dossier DLEP", date: "2025-04-28", heure: "09:30", type: "admin", projet: "Tour Business Center Sétif", description: "Dossier permis d'occupation partielle", termine: false },
  { id: "E006", titre: "RDV Nassima Hadjadj", date: "2025-04-29", heure: "15:00", type: "rdv", projet: "Résidence Annaba Bay", client: "Nassima Hadjadj", description: "Présentation appartement ABY-F3-201", termine: false },
  { id: "E007", titre: "Visite chantier Annaba Bay", date: "2025-05-02", heure: "08:30", type: "visite", projet: "Résidence Annaba Bay", description: "Contrôle travaux façade", termine: false },
  { id: "E008", titre: "Livraison Cité El Amal Phase 1", date: "2025-05-05", heure: "10:00", type: "livraison", projet: "Cité El Amal", description: "Remise 12 logements — Bâtiment A", termine: false },
  { id: "E009", titre: "RDV Khaled Djamel", date: "2025-05-07", heure: "16:00", type: "rdv", projet: "Les Terrasses de Constantine", client: "Khaled Djamel", description: "Finalisation réservation R005", termine: false },
  { id: "E010", titre: "Réunion partenaires bancaires", date: "2025-05-12", heure: "10:00", type: "reunion", projet: "Résidence Les Jasmin", description: "Convention financement BNA", termine: false },
  { id: "E011", titre: "RDV Mohamed Larbi", date: "2025-04-21", heure: "11:00", type: "rdv", projet: "Résidence Les Jasmin", client: "Mohamed Larbi", description: "Remise document R003", termine: true },
  { id: "E012", titre: "Visite Lotissement Ghazala", date: "2025-04-19", heure: "09:00", type: "visite", projet: "Lotissement Ghazala", description: "Visite parcelles disponibles", termine: true },
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  // 0=Sunday → convert to Mon-based
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1;
}

function padDate(n: number) {
  return String(n).padStart(2, "0");
}

export default function PlanningCalendrier() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [events, setEvents] = useState<Evenement[]>(INIT_EVENTS);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<Evenement["type"] | "Tous">("Tous");
  const [view, setView] = useState<"calendrier" | "liste">("calendrier");
  const [newEvent, setNewEvent] = useState<Partial<Evenement>>({
    type: "rdv",
    date: today.toISOString().split("T")[0],
    heure: "10:00",
    projet: "Résidence Les Jasmin",
    termine: false,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  };

  const getEventsForDay = (day: number) => {
    const key = `${viewYear}-${padDate(viewMonth + 1)}-${padDate(day)}`;
    return events.filter((e) => e.date === key && (filterType === "Tous" || e.type === filterType));
  };

  const selectedEvents = selectedDay
    ? events.filter((e) => e.date === selectedDay && (filterType === "Tous" || e.type === filterType))
    : [];

  const handleSave = () => {
    if (!newEvent.titre?.trim() || !newEvent.date || !newEvent.heure) return;
    setSaving(true);
    setTimeout(() => {
      const ev: Evenement = {
        id: `E${String(events.length + 1).padStart(3, "0")}`,
        titre: newEvent.titre!,
        date: newEvent.date!,
        heure: newEvent.heure!,
        type: newEvent.type as Evenement["type"],
        projet: newEvent.projet ?? "",
        client: newEvent.client,
        description: newEvent.description,
        termine: false,
      };
      setEvents((prev) => [...prev, ev]);
      setSaving(false);
      setSaved(true);
      setShowModal(false);
      setNewEvent({ type: "rdv", date: today.toISOString().split("T")[0], heure: "10:00", projet: "Résidence Les Jasmin", termine: false });
      setTimeout(() => setSaved(false), 3000);
    }, 800);
  };

  const toggleTermine = (id: string) => {
    setEvents((prev) => prev.map((e) => e.id === id ? { ...e, termine: !e.termine } : e));
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // upcoming events sorted
  const upcomingAll = events
    .filter((e) => !e.termine && e.date >= today.toISOString().split("T")[0])
    .sort((a, b) => `${a.date}${a.heure}`.localeCompare(`${b.date}${b.heure}`));

  const listEvents = events
    .filter((e) => filterType === "Tous" || e.type === filterType)
    .sort((a, b) => `${a.date}${a.heure}`.localeCompare(`${b.date}${b.heure}`));

  const todayStr = `${today.getFullYear()}-${padDate(today.getMonth() + 1)}-${padDate(today.getDate())}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Planning & Calendrier
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {upcomingAll.length} événement(s) à venir
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setView("calendrier")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                view === "calendrier" ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
              }`}
            >
              <i className="ri-calendar-2-line" />
              Calendrier
            </button>
            <button
              onClick={() => setView("liste")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                view === "liste" ? "bg-[#0A2342] text-white" : "text-gray-500 hover:text-[#0A2342]"
              }`}
            >
              <i className="ri-list-check-2" />
              Liste
            </button>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-add-line" />
            Ajouter
          </button>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
          <div className="w-7 h-7 flex items-center justify-center rounded-full bg-emerald-100 shrink-0">
            <i className="ri-check-line text-emerald-600 text-sm" />
          </div>
          <p className="text-sm font-semibold text-emerald-700">Événement ajouté avec succès !</p>
        </div>
      )}

      {/* Type filter pills */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterType("Tous")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            filterType === "Tous" ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
          }`}
        >
          Tous ({events.length})
        </button>
        {(Object.keys(TYPE_CFG) as Evenement["type"][]).map((t) => {
          const cfg = TYPE_CFG[t];
          const count = events.filter((e) => e.type === t).length;
          return (
            <button
              key={t}
              onClick={() => setFilterType(filterType === t ? "Tous" : t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                filterType === t ? `${cfg.bg} ${cfg.text} ${cfg.border}` : "bg-white border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
              }`}
            >
              <i className={`${cfg.icon} text-xs`} />
              {cfg.label} <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {view === "calendrier" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Calendar grid */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 overflow-hidden">
            {/* Month nav */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                <i className="ri-arrow-left-s-line text-gray-500" />
              </button>
              <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {MOIS_NOMS[viewMonth]} {viewYear}
              </h3>
              <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                <i className="ri-arrow-right-s-line text-gray-500" />
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-gray-100">
              {JOURS.map((j) => (
                <div key={j} className="py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {j}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7">
              {/* empty prefix */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`e${i}`} className="h-16 border-b border-r border-gray-50" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${viewYear}-${padDate(viewMonth + 1)}-${padDate(day)}`;
                const dayEvents = getEventsForDay(day);
                const isToday = dateStr === todayStr;
                const isSelected = selectedDay === dateStr;
                const col = (firstDay + i) % 7;
                const isLastCol = col === 6;
                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                    className={`h-16 border-b border-r border-gray-50 p-1.5 cursor-pointer transition-colors ${
                      isLastCol ? "border-r-0" : ""
                    } ${isSelected ? "bg-[#0A2342]/5" : "hover:bg-gray-50/60"}`}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                          isToday ? "bg-[#C9A227] text-[#0A2342]" : isSelected ? "text-[#0A2342]" : "text-gray-600"
                        }`}
                      >
                        {day}
                      </span>
                    </div>
                    <div className="mt-0.5 space-y-0.5">
                      {dayEvents.slice(0, 2).map((ev) => {
                        const cfg = TYPE_CFG[ev.type];
                        return (
                          <div
                            key={ev.id}
                            className={`text-[9px] font-semibold px-1 py-0.5 rounded truncate ${cfg.bg} ${cfg.text} ${ev.termine ? "opacity-40 line-through" : ""}`}
                          >
                            {ev.titre}
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-gray-400 font-semibold pl-1">+{dayEvents.length - 2}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {/* Selected day events */}
            {selectedDay ? (
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#0A2342]">
                      {new Date(selectedDay + "T12:00:00").toLocaleDateString("fr-DZ", { weekday: "long", day: "numeric", month: "long" })}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{selectedEvents.length} événement(s)</p>
                  </div>
                  <button onClick={() => setSelectedDay(null)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                    <i className="ri-close-line text-gray-400 text-sm" />
                  </button>
                </div>
                {selectedEvents.length === 0 ? (
                  <div className="py-8 text-center">
                    <i className="ri-calendar-line text-2xl text-gray-200" />
                    <p className="text-xs text-gray-400 mt-2">Aucun événement ce jour</p>
                    <button
                      onClick={() => { setNewEvent((p) => ({ ...p, date: selectedDay })); setShowModal(true); }}
                      className="mt-2 text-xs text-[#C9A227] font-semibold cursor-pointer hover:underline"
                    >
                      + Ajouter un événement
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {selectedEvents.map((ev) => {
                      const cfg = TYPE_CFG[ev.type];
                      return (
                        <div key={ev.id} className={`px-4 py-3 ${ev.termine ? "opacity-50" : ""}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 flex-1 min-w-0">
                              <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${cfg.bg}`}>
                                <i className={`${cfg.icon} ${cfg.text} text-sm`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-semibold text-[#0A2342] truncate ${ev.termine ? "line-through" : ""}`}>{ev.titre}</p>
                                <p className="text-xs text-gray-400">{ev.heure} · {ev.projet}</p>
                                {ev.client && <p className="text-xs text-[#C9A227] font-medium mt-0.5">{ev.client}</p>}
                                {ev.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ev.description}</p>}
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button
                                onClick={() => toggleTermine(ev.id)}
                                title={ev.termine ? "Marquer en cours" : "Marquer terminé"}
                                className={`w-6 h-6 flex items-center justify-center rounded cursor-pointer transition-colors ${ev.termine ? "bg-emerald-100 text-emerald-600" : "hover:bg-gray-100 text-gray-300 hover:text-emerald-500"}`}
                              >
                                <i className="ri-check-line text-xs" />
                              </button>
                              <button
                                onClick={() => deleteEvent(ev.id)}
                                className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 text-gray-300 hover:text-red-400 cursor-pointer transition-colors"
                              >
                                <i className="ri-delete-bin-line text-xs" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <i className="ri-mouse-line text-2xl text-gray-200" />
                <p className="text-xs text-gray-400 mt-2">Cliquez sur un jour pour voir ses événements</p>
              </div>
            )}

            {/* Upcoming mini list */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-bold text-[#0A2342]">Prochains événements</p>
              </div>
              <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
                {upcomingAll.slice(0, 6).map((ev) => {
                  const cfg = TYPE_CFG[ev.type];
                  return (
                    <div key={ev.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedDay(ev.date)}
                    >
                      <div className={`w-7 h-7 flex items-center justify-center rounded-lg shrink-0 ${cfg.bg}`}>
                        <i className={`${cfg.icon} ${cfg.text} text-xs`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#0A2342] truncate">{ev.titre}</p>
                        <p className="text-xs text-gray-400">{ev.date} à {ev.heure}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
                        {cfg.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Liste view */
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F5F5F5] border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Date & Heure</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Événement</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Projet</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Type</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">Statut</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {listEvents.map((ev) => {
                  const cfg = TYPE_CFG[ev.type];
                  return (
                    <tr key={ev.id} className={`hover:bg-gray-50/50 transition-colors ${ev.termine ? "opacity-50" : ""}`}>
                      <td className="py-3 px-4">
                        <p className="text-sm font-semibold text-[#0A2342] whitespace-nowrap">{ev.date}</p>
                        <p className="text-xs text-gray-400">{ev.heure}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className={`text-sm font-semibold text-[#0A2342] max-w-[200px] truncate ${ev.termine ? "line-through" : ""}`}>{ev.titre}</p>
                        {ev.client && <p className="text-xs text-[#C9A227] font-medium">{ev.client}</p>}
                        {ev.description && <p className="text-xs text-gray-400 truncate max-w-[200px]">{ev.description}</p>}
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs text-gray-600 max-w-[140px] truncate">{ev.projet}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
                          <i className={`${cfg.icon} mr-1`} />{cfg.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${ev.termine ? "bg-gray-100 text-gray-400" : "bg-emerald-50 text-emerald-600"}`}>
                          {ev.termine ? "Terminé" : "À venir"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleTermine(ev.id)} title="Toggle terminé" className={`w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer transition-colors ${ev.termine ? "bg-emerald-100 text-emerald-600" : "hover:bg-gray-100 text-gray-300 hover:text-emerald-500"}`}>
                            <i className="ri-check-line text-sm" />
                          </button>
                          <button onClick={() => deleteEvent(ev.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-400 cursor-pointer">
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.38)" }}>
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden" style={{ boxShadow: "0 12px 48px rgba(10,35,66,0.2)" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0A2342]/10">
                  <i className="ri-calendar-2-line text-[#0A2342] text-base" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    Nouvel événement
                  </h3>
                  <p className="text-xs text-gray-400">Planning promoteur</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Titre *</label>
                <input
                  type="text"
                  value={newEvent.titre ?? ""}
                  onChange={(e) => setNewEvent((p) => ({ ...p, titre: e.target.value }))}
                  placeholder="Ex: RDV client, Visite chantier..."
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Date *</label>
                  <input
                    type="date"
                    value={newEvent.date ?? ""}
                    onChange={(e) => setNewEvent((p) => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Heure *</label>
                  <input
                    type="time"
                    value={newEvent.heure ?? ""}
                    onChange={(e) => setNewEvent((p) => ({ ...p, heure: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Type</label>
                  <select
                    value={newEvent.type}
                    onChange={(e) => setNewEvent((p) => ({ ...p, type: e.target.value as Evenement["type"] }))}
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
                  >
                    {(Object.entries(TYPE_CFG) as [Evenement["type"], typeof TYPE_CFG[Evenement["type"]]][]).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Projet</label>
                  <input
                    type="text"
                    value={newEvent.projet ?? ""}
                    onChange={(e) => setNewEvent((p) => ({ ...p, projet: e.target.value }))}
                    placeholder="Nom du projet"
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Client (optionnel)</label>
                <input
                  type="text"
                  value={newEvent.client ?? ""}
                  onChange={(e) => setNewEvent((p) => ({ ...p, client: e.target.value }))}
                  placeholder="Nom du client concerné"
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">Description</label>
                <textarea
                  rows={2}
                  value={newEvent.description ?? ""}
                  onChange={(e) => setNewEvent((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Notes supplémentaires..."
                  maxLength={300}
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] resize-none transition-all"
                />
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer whitespace-nowrap">
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={!newEvent.titre?.trim() || saving}
                className="flex-1 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white text-sm font-semibold rounded-lg cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                {saving ? <><i className="ri-loader-4-line animate-spin" /> Enregistrement...</> : <><i className="ri-check-line" /> Enregistrer</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
