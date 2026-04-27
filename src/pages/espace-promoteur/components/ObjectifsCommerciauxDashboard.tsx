import { useState, useEffect, useRef } from "react";
import { socket } from "@/api/socket";

/* ─── Types ──────────────────────────────────────────────────────────── */
interface Objectif {
  id: string;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  unite: string;
  cible: number;
  actuel: number;
  precedent: number;
}

interface KpiFlash {
  id: string;
  active: boolean;
}

/* ─── Helpers ────────────────────────────────────────────────────────── */
function formatDA(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M`;
  return n.toLocaleString("fr");
}

function useCountUp(target: number, duration = 900) {
  const [val, setVal] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const start = prev.current;
    const diff = target - start;
    if (diff === 0) return;
    const startTime = performance.now();
    const raf = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + diff * eased);
      setVal(current);
      if (progress < 1) requestAnimationFrame(raf);
      else prev.current = target;
    };
    requestAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

/* ─── Objectif Card ──────────────────────────────────────────────────── */
function ObjectifCard({ obj, flash }: { obj: Objectif; flash: boolean }) {
  const pct = Math.min((obj.actuel / obj.cible) * 100, 100);
  const isDA = obj.unite === "DA";
  const displayActuel = isDA ? formatDA(obj.actuel) : obj.actuel.toLocaleString("fr");
  const displayCible = isDA ? formatDA(obj.cible) : obj.cible.toLocaleString("fr");
  const diff = obj.actuel - obj.precedent;
  const diffPct = obj.precedent > 0 ? ((diff / obj.precedent) * 100).toFixed(1) : "0";
  const isPos = diff >= 0;

  const animVal = useCountUp(obj.actuel);
  const displayAnim = isDA ? formatDA(animVal) : animVal.toLocaleString("fr");

  return (
    <div
      className={`bg-white rounded-xl p-5 border transition-all duration-300 ${
        flash ? "ring-2 ring-[#C9A227] border-[#C9A227]/30" : "border-gray-100"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${obj.bgColor}`}>
          <i className={`${obj.icon} text-lg`} style={{ color: obj.color }} />
        </div>
        <div className="text-right">
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${isPos ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
            {isPos ? "+" : ""}{diffPct}%
          </span>
          {flash && (
            <div className="flex items-center justify-end gap-1 mt-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A227] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#C9A227]" />
              </span>
              <span className="text-[10px] text-[#C9A227] font-semibold">Mis à jour</span>
            </div>
          )}
        </div>
      </div>

      <p className="text-2xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
        {displayAnim}
        {!isDA && <span className="text-sm font-normal text-gray-400 ml-1">{obj.unite}</span>}
      </p>
      <p className="text-xs text-gray-500 mt-0.5 mb-3">{obj.label}</p>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] text-gray-400">
          <span>Objectif mensuel</span>
          <span className="font-semibold text-[#0A2342]">{displayActuel} / {displayCible}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: pct >= 100 ? "#10b981" : pct >= 70 ? obj.color : pct >= 40 ? "#C9A227" : "#ef4444",
            }}
          />
        </div>
        <div className="flex justify-between text-[10px]">
          <span className={`font-semibold ${pct >= 100 ? "text-emerald-600" : pct >= 70 ? "text-[#C9A227]" : "text-red-500"}`}>
            {pct.toFixed(0)}% atteint
          </span>
          {pct < 100 && (
            <span className="text-gray-400">
              Reste : {isDA ? formatDA(obj.cible - obj.actuel) : (obj.cible - obj.actuel).toLocaleString("fr")} {!isDA ? obj.unite : ""}
            </span>
          )}
          {pct >= 100 && <span className="text-emerald-600 font-semibold">Objectif atteint !</span>}
        </div>
      </div>
    </div>
  );
}

/* ─── Activité temps réel ────────────────────────────────────────────── */
interface RealtimeEvent {
  id: string;
  type: "reservation" | "message" | "confirmation";
  texte: string;
  ts: string;
}

/* ─── Main Component ─────────────────────────────────────────────────── */
export default function ObjectifsCommerciauxDashboard() {
  const now = new Date();
  const moisLabel = now.toLocaleDateString("fr-DZ", { month: "long", year: "numeric" });
  const joursDansMois = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const joursEcoules = now.getDate();
  const joursRestants = joursDansMois - joursEcoules;

  const [objectifs, setObjectifs] = useState<Objectif[]>([
    {
      id: "ca",
      label: "Chiffre d'affaires",
      icon: "ri-money-dollar-circle-line",
      color: "#C9A227",
      bgColor: "bg-[#C9A227]/10",
      unite: "DA",
      cible: 500_000_000,
      actuel: 312_000_000,
      precedent: 280_000_000,
    },
    {
      id: "reservations",
      label: "Nouvelles réservations",
      icon: "ri-calendar-check-line",
      color: "#0A2342",
      bgColor: "bg-[#0A2342]/8",
      unite: "rés.",
      cible: 20,
      actuel: 14,
      precedent: 11,
    },
    {
      id: "confirmations",
      label: "Confirmations",
      icon: "ri-check-double-line",
      color: "#10b981",
      bgColor: "bg-emerald-50",
      unite: "conf.",
      cible: 15,
      actuel: 9,
      precedent: 7,
    },
    {
      id: "messages",
      label: "Messages traités",
      icon: "ri-message-3-line",
      color: "#f97316",
      bgColor: "bg-orange-50",
      unite: "msg",
      cible: 80,
      actuel: 54,
      precedent: 48,
    },
  ]);

  const [flashes, setFlashes] = useState<KpiFlash[]>([]);
  const [realtimeEvents, setRealtimeEvents] = useState<RealtimeEvent[]>([
    { id: "1", type: "reservation", texte: "Nouvelle réservation — Résidence Les Jasmin (F4)", ts: "Il y a 2 min" },
    { id: "2", type: "confirmation", texte: "Réservation confirmée — Cité El Amal F3-501", ts: "Il y a 8 min" },
    { id: "3", type: "message", texte: "Nouveau message — Ahmed Bensalem (Financement)", ts: "Il y a 15 min" },
    { id: "4", type: "reservation", texte: "Nouvelle réservation — Résidence Annaba Bay (F2)", ts: "Il y a 32 min" },
    { id: "5", type: "message", texte: "Nouveau message — Fatima Zohra Kaci (Visite)", ts: "Il y a 1h" },
  ]);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [connected, setConnected] = useState(false);

  const flashKpi = (id: string) => {
    setFlashes((prev) => [...prev, { id, active: true }]);
    setTimeout(() => setFlashes((prev) => prev.filter((f) => f.id !== id)), 1500);
  };

  // Socket.io Realtime
  useEffect(() => {
    const handleReservationNew = (r: { statut?: string; client?: string; projet?: string }) => {
      setObjectifs((prev) =>
        prev.map((o) =>
          o.id === "reservations" ? { ...o, actuel: o.actuel + 1 } : o
        )
      );
      flashKpi("reservations");
      setLastUpdate(new Date());
      const newEvent: RealtimeEvent = {
        id: `rt-${Date.now()}`,
        type: "reservation",
        texte: `Nouvelle réservation — ${r.client ?? "Client"} (${r.projet ?? "Projet"})`,
        ts: "À l'instant",
      };
      setRealtimeEvents((prev) => [newEvent, ...prev].slice(0, 10));
    };

    const handleReservationUpdated = (r: { statut?: string; client?: string }) => {
      if (r.statut === "Confirmée") {
        setObjectifs((prev) =>
          prev.map((o) =>
            o.id === "confirmations" ? { ...o, actuel: o.actuel + 1 } : o
          )
        );
        flashKpi("confirmations");
        setLastUpdate(new Date());
        const newEvent: RealtimeEvent = {
          id: `rt-${Date.now()}`,
          type: "confirmation",
          texte: `Réservation confirmée — ${r.client ?? "Client"}`,
          ts: "À l'instant",
        };
        setRealtimeEvents((prev) => [newEvent, ...prev].slice(0, 10));
      }
    };

    const handleMessageNew = (m: { clientNom?: string; sujet?: string }) => {
      setObjectifs((prev) =>
        prev.map((o) =>
          o.id === "messages" ? { ...o, actuel: o.actuel + 1 } : o
        )
      );
      flashKpi("messages");
      setLastUpdate(new Date());
      const newEvent: RealtimeEvent = {
        id: `rt-${Date.now()}`,
        type: "message",
        texte: `Nouveau message — ${m.clientNom ?? "Client"} (${m.sujet ?? "Sans sujet"})`,
        ts: "À l'instant",
      };
      setRealtimeEvents((prev) => [newEvent, ...prev].slice(0, 10));
    };

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("reservation:new", handleReservationNew);
    socket.on("reservation:updated", handleReservationUpdated);
    socket.on("message:new", handleMessageNew);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("reservation:new", handleReservationNew);
      socket.off("reservation:updated", handleReservationUpdated);
      socket.off("message:new", handleMessageNew);
    };
  }, []);

  const EVENT_STYLE: Record<string, { bg: string; icon: string; color: string }> = {
    reservation: { bg: "bg-[#C9A227]/10", icon: "ri-calendar-check-line", color: "text-[#C9A227]" },
    confirmation: { bg: "bg-emerald-50", icon: "ri-check-double-line", color: "text-emerald-600" },
    message: { bg: "bg-orange-50", icon: "ri-message-3-line", color: "text-orange-500" },
  };

  const globalPct = Math.round(
    objectifs.reduce((acc, o) => acc + Math.min((o.actuel / o.cible) * 100, 100), 0) / objectifs.length
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Objectifs commerciaux
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 capitalize">{moisLabel} · {joursEcoules} jours écoulés · {joursRestants} restants</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${connected ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-amber-700 bg-amber-50 border-amber-200"}`}>
            <span className="relative flex h-1.5 w-1.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${connected ? "bg-emerald-400" : "bg-amber-400"}`} />
              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${connected ? "bg-emerald-500" : "bg-amber-500"}`} />
            </span>
            {connected ? "Temps réel" : "Démo"}
          </div>
          <span className="text-xs text-gray-400">
            Mis à jour : {lastUpdate.toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        </div>
      </div>

      {/* Global progress */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-bold text-[#0A2342]">Progression globale du mois</p>
            <p className="text-xs text-gray-400 mt-0.5">Moyenne de tous les objectifs</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>{globalPct}%</p>
            <p className="text-xs text-gray-400">objectif global</p>
          </div>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${globalPct}%`,
              background: globalPct >= 80 ? "#10b981" : globalPct >= 50 ? "#C9A227" : "#ef4444",
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          <span>0%</span>
          <span className="font-semibold text-[#0A2342]">
            {globalPct >= 80 ? "Excellent rythme !" : globalPct >= 50 ? "Bon rythme" : "À accélérer"}
          </span>
          <span>100%</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {objectifs.map((obj) => (
          <ObjectifCard
            key={obj.id}
            obj={obj}
            flash={flashes.some((f) => f.id === obj.id)}
          />
        ))}
      </div>

      {/* Bottom: Activité + Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activité temps réel */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <i className="ri-live-line text-[#C9A227]" />
              <p className="text-sm font-bold text-[#0A2342]">Activité en temps réel</p>
            </div>
            <span className="text-xs text-gray-400">{realtimeEvents.length} événements</span>
          </div>
          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {realtimeEvents.map((ev) => {
              const s = EVENT_STYLE[ev.type] ?? EVENT_STYLE.message;
              return (
                <div key={ev.id} className="flex items-start gap-3 px-5 py-3">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${s.bg}`}>
                    <i className={`${s.icon} text-sm ${s.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#0A2342] leading-snug">{ev.texte}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{ev.ts}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Projection fin de mois */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
            <i className="ri-line-chart-line text-[#C9A227]" />
            <p className="text-sm font-bold text-[#0A2342]">Projection fin de mois</p>
          </div>
          <div className="p-5 space-y-4">
            {objectifs.map((obj) => {
              const rythme = joursEcoules > 0 ? obj.actuel / joursEcoules : 0;
              const projection = Math.round(rythme * joursDansMois);
              const projPct = Math.min((projection / obj.cible) * 100, 150);
              const isDA = obj.unite === "DA";
              const displayProj = isDA ? formatDA(projection) : projection.toLocaleString("fr");
              const displayCible = isDA ? formatDA(obj.cible) : obj.cible.toLocaleString("fr");
              const onTrack = projection >= obj.cible;

              return (
                <div key={obj.id} className="flex items-center gap-4">
                  <div className={`w-7 h-7 flex items-center justify-center rounded-lg shrink-0 ${obj.bgColor}`}>
                    <i className={`${obj.icon} text-sm`} style={{ color: obj.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-600 truncate">{obj.label}</span>
                      <span className={`text-xs font-bold ml-2 shrink-0 ${onTrack ? "text-emerald-600" : "text-red-500"}`}>
                        {onTrack ? "En bonne voie" : "Risque de manquer"}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.min(projPct, 100)}%`,
                          background: onTrack ? "#10b981" : "#ef4444",
                          opacity: 0.7,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                      <span>Projection : <strong className="text-[#0A2342]">{displayProj}</strong></span>
                      <span>Cible : {displayCible}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-5 pb-4">
            <div className="bg-[#F5F4F0] rounded-lg p-3 text-center">
              <p className="text-xs text-gray-500">
                Rythme actuel : <strong className="text-[#0A2342]">{joursEcoules} jours</strong> écoulés sur {joursDansMois} ·
                <strong className="text-[#C9A227] ml-1">{joursRestants} jours restants</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
