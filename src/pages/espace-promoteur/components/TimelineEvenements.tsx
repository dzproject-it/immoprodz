import { useState } from "react";
import { useTimeline, type TimelineEvent, type TimelineEventType } from "@/hooks/useTimeline";

// ─── Config ───────────────────────────────────────────────────────────────────
const TYPE_CFG: Record<TimelineEventType, {
  icon: string; bg: string; text: string; ring: string; label: string; dot: string;
}> = {
  reservation_new:       { icon: "ri-calendar-check-line",  bg: "bg-emerald-50",   text: "text-emerald-600", ring: "ring-emerald-200",  label: "Réservation",  dot: "bg-emerald-500" },
  reservation_confirmed: { icon: "ri-check-double-line",    bg: "bg-[#C9A227]/10", text: "text-[#C9A227]",   ring: "ring-[#C9A227]/30", label: "Confirmée",    dot: "bg-[#C9A227]" },
  reservation_cancelled: { icon: "ri-close-circle-line",    bg: "bg-rose-50",      text: "text-rose-500",    ring: "ring-rose-200",     label: "Annulée",      dot: "bg-rose-500" },
  message_new:           { icon: "ri-message-3-line",       bg: "bg-[#0A2342]/5",  text: "text-[#0A2342]",   ring: "ring-[#0A2342]/20", label: "Message",      dot: "bg-[#0A2342]" },
  message_read:          { icon: "ri-mail-open-line",       bg: "bg-gray-100",     text: "text-gray-500",    ring: "ring-gray-200",     label: "Lu",           dot: "bg-gray-400" },
  statut_change:         { icon: "ri-refresh-line",         bg: "bg-amber-50",     text: "text-amber-600",   ring: "ring-amber-200",    label: "Statut",       dot: "bg-amber-500" },
};

const FILTERS: { key: TimelineEventType | "all"; label: string; icon: string }[] = [
  { key: "all",                   label: "Tout",         icon: "ri-list-check-2" },
  { key: "reservation_new",       label: "Nouvelles",    icon: "ri-calendar-check-line" },
  { key: "reservation_confirmed", label: "Confirmées",   icon: "ri-check-double-line" },
  { key: "reservation_cancelled", label: "Annulées",     icon: "ri-close-circle-line" },
  { key: "message_new",           label: "Messages",     icon: "ri-message-3-line" },
  { key: "statut_change",         label: "Statuts",      icon: "ri-refresh-line" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTimestamp(ts: string): string {
  if (!ts) return "—";
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts.slice(0, 10);
  const now = Date.now();
  const diff = Math.floor((now - d.getTime()) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 172800) return "Hier";
  return d.toLocaleDateString("fr-DZ", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function groupByDay(events: TimelineEvent[]): { label: string; events: TimelineEvent[] }[] {
  const groups: Record<string, TimelineEvent[]> = {};
  const now = new Date();
  const today = now.toDateString();
  const yesterday = new Date(now.getTime() - 86400000).toDateString();

  events.forEach((e) => {
    const d = new Date(e.timestamp);
    const key = isNaN(d.getTime()) ? "Récent" : d.toDateString();
    const label = key === today ? "Aujourd'hui" : key === yesterday ? "Hier" : isNaN(d.getTime()) ? "Récent" : d.toLocaleDateString("fr-DZ", { weekday: "long", day: "2-digit", month: "long" });
    if (!groups[label]) groups[label] = [];
    groups[label].push(e);
  });

  return Object.entries(groups).map(([label, evts]) => ({ label, events: evts }));
}

// ─── Event card ───────────────────────────────────────────────────────────────
function EventCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CFG[event.type];
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="flex gap-4 group cursor-pointer"
      onClick={() => setExpanded((v) => !v)}
    >
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ring-2 ${cfg.bg} ${cfg.ring} transition-transform group-hover:scale-110`}>
          <i className={`${cfg.icon} ${cfg.text} text-sm`} />
        </div>
        <div className="w-px flex-1 bg-gray-100 mt-1 min-h-[16px]" />
      </div>

      {/* Content */}
      <div className={`flex-1 pb-4 min-w-0 transition-all`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text} whitespace-nowrap`}>
                {cfg.label}
              </span>
              <p className="text-sm font-semibold text-[#0A2342] truncate">{event.title}</p>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 truncate">{event.description}</p>
          </div>
          <span className="text-[10px] text-gray-300 whitespace-nowrap shrink-0 mt-0.5">
            {formatTimestamp(event.timestamp)}
          </span>
        </div>

        {/* Expanded meta */}
        {expanded && event.meta && (
          <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100 text-xs space-y-1">
            {event.meta.client && (
              <div className="flex items-center gap-2">
                <i className="ri-user-line text-gray-400" />
                <span className="text-gray-600">Client : <strong className="text-[#0A2342]">{event.meta.client}</strong></span>
              </div>
            )}
            {event.meta.projet && (
              <div className="flex items-center gap-2">
                <i className="ri-building-2-line text-gray-400" />
                <span className="text-gray-600">Projet : <strong className="text-[#0A2342]">{event.meta.projet}</strong></span>
              </div>
            )}
            {event.meta.bien && (
              <div className="flex items-center gap-2">
                <i className="ri-home-4-line text-gray-400" />
                <span className="text-gray-600">Bien : <strong className="text-[#0A2342]">{event.meta.bien}</strong></span>
              </div>
            )}
            {event.meta.montant && event.meta.montant > 0 && (
              <div className="flex items-center gap-2">
                <i className="ri-money-dollar-circle-line text-[#C9A227]" />
                <span className="text-gray-600">Montant : <strong className="text-[#C9A227]">{(event.meta.montant / 1_000_000).toFixed(1)} M DA</strong></span>
              </div>
            )}
            {event.meta.oldStatut && (
              <div className="flex items-center gap-2">
                <i className="ri-refresh-line text-amber-500" />
                <span className="text-gray-600">
                  <strong className="text-gray-500">{event.meta.oldStatut}</strong>
                  <i className="ri-arrow-right-line mx-1 text-gray-400" />
                  <strong className="text-[#0A2342]">{event.meta.statut}</strong>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function TimelineEvenements() {
  const { events, allEvents, loading, fromSupabase, filter, setFilter } = useTimeline(60);
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(20);

  const searched = search.trim()
    ? events.filter((e) =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        (e.meta?.client ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : events;

  const visible = searched.slice(0, showCount);
  const grouped = groupByDay(visible);

  const stats = {
    total: allEvents.length,
    reservations: allEvents.filter((e) => e.type.startsWith("reservation")).length,
    messages: allEvents.filter((e) => e.type.startsWith("message")).length,
    today: allEvents.filter((e) => {
      const d = new Date(e.timestamp);
      return !isNaN(d.getTime()) && d.toDateString() === new Date().toDateString();
    }).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Timeline des événements
          </h2>
          <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            {fromSupabase ? "Synchronisé avec Supabase en temps réel" : "Données de démonstration"}
          </p>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Événements total", value: stats.total, icon: "ri-list-check-2", bg: "bg-[#0A2342]", dark: true },
          { label: "Réservations", value: stats.reservations, icon: "ri-calendar-check-line", bg: "bg-emerald-50", tc: "text-emerald-600" },
          { label: "Messages", value: stats.messages, icon: "ri-message-3-line", bg: "bg-[#0A2342]/5", tc: "text-[#0A2342]" },
          { label: "Aujourd'hui", value: stats.today, icon: "ri-time-line", bg: "bg-amber-50", tc: "text-amber-600" },
        ].map((k) => (
          <div key={k.label} className={`rounded-xl p-4 border ${k.dark ? "bg-[#0A2342] border-transparent" : `${k.bg} border-gray-100`}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-medium ${k.dark ? "text-white/60" : "text-gray-500"}`}>{k.label}</span>
              <div className={`w-7 h-7 flex items-center justify-center rounded-lg ${k.dark ? "bg-white/10" : "bg-white"}`}>
                <i className={`${k.icon} ${k.dark ? "text-[#C9A227]" : k.tc} text-sm`} />
              </div>
            </div>
            <p className={`text-2xl font-bold ${k.dark ? "text-white" : "text-[#0A2342]"}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
            <i className="ri-search-line text-gray-400 text-sm" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un client, projet, événement..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0A2342] cursor-pointer">
              <i className="ri-close-line text-sm" />
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                filter === f.key
                  ? "bg-[#0A2342] text-white"
                  : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]/40"
              }`}
            >
              <i className={f.icon} />
              {f.label}
              {f.key !== "all" && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${filter === f.key ? "bg-white/20 text-white" : "bg-gray-100 text-gray-400"}`}>
                  {allEvents.filter((e) => e.type === f.key).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-3 border-[#C9A227] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400">Chargement de la timeline...</p>
            </div>
          </div>
        ) : searched.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 flex items-center justify-center mx-auto mb-4 bg-gray-100 rounded-2xl">
              <i className="ri-list-check-2 text-gray-300 text-3xl" />
            </div>
            <p className="text-sm font-semibold text-gray-400">Aucun événement trouvé</p>
            <button onClick={() => { setSearch(""); setFilter("all"); }} className="text-xs text-[#C9A227] font-semibold mt-2 cursor-pointer hover:underline">
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <div key={group.label}>
                {/* Day separator */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-gray-100" />
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap px-2">
                    {group.label}
                  </span>
                  <div className="h-px flex-1 bg-gray-100" />
                </div>

                {/* Events */}
                <div>
                  {group.events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            ))}

            {/* Load more */}
            {searched.length > showCount && (
              <div className="text-center pt-2">
                <button
                  onClick={() => setShowCount((n) => n + 20)}
                  className="flex items-center gap-2 mx-auto px-5 py-2.5 border border-gray-200 hover:border-[#C9A227] rounded-xl text-sm font-semibold text-gray-600 hover:text-[#0A2342] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-arrow-down-line" />
                  Charger plus ({searched.length - showCount} restants)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="flex items-center justify-between text-xs text-gray-400 px-1">
        <span>
          {searched.length} événement(s) affiché(s)
          {filter !== "all" && <span> · Filtre : <strong className="text-[#0A2342]">{FILTERS.find((f) => f.key === filter)?.label}</strong></span>}
          {search && <span> · Recherche : &ldquo;<strong className="text-[#0A2342]">{search}</strong>&rdquo;</span>}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          Mise à jour en temps réel
        </span>
      </div>
    </div>
  );
}
