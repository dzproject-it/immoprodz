import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { kpis as mockKpis, visitesStats } from "@/mocks/dashboard";
import { reservationsApi } from "@/api/reservations";
import { messagesApi } from "@/api/messages";
import { socket } from "@/api/socket";

/* ─── Types ──────────────────────────────────────────────────────────── */
interface LiveKpis {
  projetsActifs: number;
  biensDisponibles: number;
  reservationsAttente: number;
  messagesNonLus: number;
  chiffreAffaires: number;
  biensVendus: number;
  tauxConversion: number;
  visitesMois: number;
  reservationsTotal: number;
  reservationsConfirmees: number;
  reservationsAnnulees: number;
}

/* ─── Helpers ────────────────────────────────────────────────────────── */
function formatDZD(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md DA`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M DA`;
  return `${n.toLocaleString("fr-DZ")} DA`;
}

function useCountUp(target: number, duration = 800) {
  const [val, setVal] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    if (prev.current === target) return;
    const start = prev.current;
    const diff = target - start;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else prev.current = target;
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return val;
}

/* ─── Realtime pulse indicator ───────────────────────────────────────── */
function LiveBadge({ active }: { active: boolean }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${active ? "text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-gray-400 bg-gray-100 border border-gray-200"}`}>
      {active ? (
        <>
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          Temps réel
        </>
      ) : (
        <>
          <i className="ri-test-tube-line" />
          Démo
        </>
      )}
    </div>
  );
}

/* ─── KPI Card with animated counter ────────────────────────────────── */
interface KpiCardProps {
  label: string;
  value: number;
  icon: string;
  dark?: boolean;
  color?: string;
  textColor?: string;
  format?: (n: number) => string;
  flash?: boolean;
}

function KpiCard({ label, value, icon, dark, color, textColor, format, flash }: KpiCardProps) {
  const animated = useCountUp(value);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (flash) {
      setHighlight(true);
      const t = setTimeout(() => setHighlight(false), 1200);
      return () => clearTimeout(t);
    }
  }, [value, flash]);

  const bg = dark ? "bg-[#0A2342]" : (color ?? "bg-white");
  const border = dark ? "" : "border border-gray-100";

  return (
    <div className={`rounded-xl p-5 transition-all duration-300 ${bg} ${border} ${highlight ? "ring-2 ring-[#C9A227] ring-offset-1" : ""}`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`text-sm font-medium ${dark ? "text-white/70" : "text-gray-500"}`}>{label}</span>
        <div className={`w-9 h-9 flex items-center justify-center rounded-lg ${dark ? "bg-white/10" : "bg-white border border-gray-100"}`}>
          <i className={`${icon} ${dark ? "text-[#C9A227]" : (textColor ?? "text-[#0A2342]")} text-lg`} />
        </div>
      </div>
      <p className={`text-3xl font-bold transition-all duration-300 ${dark ? "text-white" : (textColor ?? "text-[#0A2342]")}`}>
        {format ? format(animated) : animated}
      </p>
      {highlight && (
        <div className="mt-1 flex items-center gap-1 text-[10px] text-[#C9A227] font-semibold animate-pulse">
          <i className="ri-arrow-up-line" /> Mis à jour
        </div>
      )}
    </div>
  );
}

/* ─── Courbe SVG des visites ─────────────────────────────────────────── */
function VisitesChart() {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<number | null>(null);
  const W = 560; const H = 160; const padL = 40; const padR = 20; const padT = 20; const padB = 30;
  const maxV = Math.max(...visitesStats.map((v) => v.visites));
  const minV = Math.min(...visitesStats.map((v) => v.visites));

  const pts = visitesStats.map((v, i) => ({
    x: padL + (i / (visitesStats.length - 1)) * (W - padL - padR),
    y: padT + (1 - (v.visites - minV) / (maxV - minV + 1)) * (H - padT - padB),
    ...v,
  }));

  const pathD = pts.reduce((acc, pt, i) => {
    if (i === 0) return `M${pt.x},${pt.y}`;
    const prev = pts[i - 1];
    const cpx = (prev.x + pt.x) / 2;
    return `${acc} C${cpx},${prev.y} ${cpx},${pt.y} ${pt.x},${pt.y}`;
  }, "");

  const areaD = `${pathD} L${pts[pts.length - 1].x},${H - padB} L${pts[0].x},${H - padB} Z`;

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.kpi.visites")}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("promo.kpi.visitesDesc")}</p>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <i className="ri-arrow-up-line text-xs" />
          <span className="text-xs font-semibold">{t("promo.kpi.visitesGrowth")}</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 160 }}>
        <defs>
          <linearGradient id="visitesGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((tp) => {
          const y = padT + tp * (H - padT - padB);
          const val = Math.round(maxV - tp * (maxV - minV));
          return (
            <g key={tp}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#F0F0F0" strokeWidth="1" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#aaa">{val}</text>
            </g>
          );
        })}
        <path d={areaD} fill="url(#visitesGrad)" />
        <path d={pathD} fill="none" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((pt, i) => (
          <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
            <circle cx={pt.x} cy={pt.y} r={hovered === i ? 6 : 4} fill={hovered === i ? "#C9A227" : "#fff"} stroke="#C9A227" strokeWidth="2.5" />
            <text x={pt.x} y={H - padB + 16} textAnchor="middle" fontSize="10" fill="#9CA3AF">{pt.mois}</text>
            {hovered === i && (
              <g>
                <rect x={pt.x - 28} y={pt.y - 30} width={56} height={22} rx={6} fill="#0A2342" />
                <text x={pt.x} y={pt.y - 15} textAnchor="middle" fontSize="10" fill="#C9A227" fontWeight="bold">{pt.visites}</text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ─── Donut réservations ─────────────────────────────────────────────── */
function DonutReservations({ kpis }: { kpis: LiveKpis }) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<number | null>(null);
  const total = kpis.reservationsTotal || 1;

  const segments = [
    { label: t("promo.kpi.enAttente"), value: kpis.reservationsAttente, color: "#C9A227" },
    { label: t("promo.kpi.confirmees"), value: kpis.reservationsConfirmees, color: "#10B981" },
    { label: t("promo.kpi.annulees"), value: kpis.reservationsAnnulees, color: "#F43F5E" },
  ];

  const R = 54; const r = 34; const cx = 70; const cy = 70;

  function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function describeArc(cx: number, cy: number, outerR: number, innerR: number, startAngle: number, endAngle: number) {
    if (endAngle - startAngle >= 360) endAngle = 359.99;
    const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
    const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
    const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
    const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return [`M ${outerStart.x} ${outerStart.y}`, `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`, `L ${innerEnd.x} ${innerEnd.y}`, `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x} ${innerStart.y}`, "Z"].join(" ");
  }

  let cumulative = 0;
  const arcs = segments.map((seg) => {
    const start = cumulative;
    const angle = (seg.value / total) * 360;
    cumulative += angle;
    return { ...seg, startAngle: start, sweepAngle: angle };
  });

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="mb-5">
        <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>{t("promo.kpi.reservationsRep")}</h3>
        <p className="text-xs text-gray-400 mt-0.5">{total} {t("promo.kpi.reservationsTotal")}</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="relative shrink-0">
          <svg width={140} height={140} viewBox="0 0 140 140">
            {arcs.map((arc, i) => {
              const isHov = hovered === i;
              const outerR = isHov ? R + 5 : R;
              return (
                <path
                  key={arc.label}
                  d={describeArc(cx, cy, outerR, r, arc.startAngle, arc.startAngle + arc.sweepAngle)}
                  fill={arc.color}
                  opacity={hovered !== null && !isHov ? 0.35 : 1}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
            <circle cx={cx} cy={cy} r={r - 2} fill="white" />
            <text x={cx} y={cy - 6} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0A2342">{total}</text>
            <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#9CA3AF">{t("promo.kpi.reservationsTotal")}</text>
          </svg>
        </div>
        <div className="flex-1 space-y-3">
          {segments.map((seg, i) => (
            <div key={seg.label} className="flex items-center justify-between cursor-pointer" onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-xs text-gray-600 font-medium">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${(seg.value / total) * 60}px`, backgroundColor: seg.color, opacity: hovered !== null && hovered !== i ? 0.3 : 1 }} />
                <span className="text-xs font-bold text-[#0A2342] w-4 text-right">{seg.value}</span>
                <span className="text-xs text-gray-400 w-10 text-right">{Math.round((seg.value / total) * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Stats row ──────────────────────────────────────────────────────── */
function StatsRow({ kpis }: { kpis: LiveKpis }) {
  const { t } = useTranslation();
  const caAnimated = useCountUp(kpis.chiffreAffaires, 1200);
  const biensAnimated = useCountUp(kpis.biensVendus);
  const tauxAnimated = useCountUp(Math.round(kpis.tauxConversion * 10));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <p className="text-xs text-gray-400 mb-1">{t("promo.kpi.ca")}</p>
        <p className="text-2xl font-bold text-[#0A2342]">{formatDZD(caAnimated)}</p>
        <p className="text-xs text-gray-400 mt-1">{t("promo.kpi.caDesc")}</p>
      </div>
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <p className="text-xs text-gray-400 mb-1">{t("promo.kpi.biensVendus")}</p>
        <p className="text-2xl font-bold text-[#0A2342]">{biensAnimated}</p>
        <div className="mt-2 w-full bg-gray-100 rounded-full h-2">
          <div className="bg-[#C9A227] h-2 rounded-full transition-all duration-700" style={{ width: `${(kpis.biensVendus / (kpis.biensVendus + kpis.biensDisponibles)) * 100}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-1">{Math.round((kpis.biensVendus / (kpis.biensVendus + kpis.biensDisponibles)) * 100)}% {t("promo.kpi.biensVendusDesc")}</p>
      </div>
      <div className="bg-white rounded-xl p-5 border border-gray-100">
        <p className="text-xs text-gray-400 mb-1">{t("promo.kpi.tauxConversion")}</p>
        <p className="text-2xl font-bold text-[#0A2342]">{(tauxAnimated / 10).toFixed(1)}%</p>
        <p className="text-xs text-gray-400 mt-1">{t("promo.kpi.tauxConversionDesc")}</p>
      </div>
    </div>
  );
}

/* ─── Main export ────────────────────────────────────────────────────── */
export default function DashboardKPIs() {
  const { t } = useTranslation();
  const [liveKpis, setLiveKpis] = useState<LiveKpis>({
    projetsActifs: mockKpis.projetsActifs,
    biensDisponibles: mockKpis.biensDisponibles,
    reservationsAttente: mockKpis.reservationsAttente,
    messagesNonLus: mockKpis.messagesNonLus,
    chiffreAffaires: mockKpis.chiffreAffaires,
    biensVendus: mockKpis.biensVendus,
    tauxConversion: mockKpis.tauxConversion,
    visitesMois: mockKpis.visitesMois,
    reservationsTotal: 8,
    reservationsConfirmees: 4,
    reservationsAnnulees: 1,
  });
  const [isLive, setIsLive] = useState(false);
  const [flashKeys, setFlashKeys] = useState<Set<string>>(new Set());
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const flashKey = (key: string) => {
    setFlashKeys((prev) => new Set(prev).add(key));
    setTimeout(() => setFlashKeys((prev) => { const n = new Set(prev); n.delete(key); return n; }), 1500);
  };

  const fetchKpis = async () => {
    try {
      const [resResp, msgResp] = await Promise.all([
        reservationsApi.getAll({ limit: 200 }),
        messagesApi.getAll({ limit: 200 }),
      ]);

      const reservations = resResp.data as { statut: string; montant?: number }[];
      const msgData = msgResp.data as { messages: { lu: boolean }[] };
      const messages = msgData.messages ?? [];

      const attente = reservations.filter((r) => r.statut === "En attente").length;
      const confirmees = reservations.filter((r) => r.statut === "Confirmée").length;
      const annulees = reservations.filter((r) => r.statut === "Annulée").length;
      const ca = reservations.filter((r) => r.statut === "Confirmée").reduce((s, r) => s + (r.montant ?? 0), 0);
      const nonLus = messages.filter((m) => !m.lu).length;

      setLiveKpis((prev) => {
        const next: LiveKpis = {
          ...prev,
          reservationsAttente: attente,
          reservationsConfirmees: confirmees,
          reservationsAnnulees: annulees,
          reservationsTotal: reservations.length,
          chiffreAffaires: ca > 0 ? ca : prev.chiffreAffaires,
          biensVendus: confirmees > 0 ? confirmees : prev.biensVendus,
          messagesNonLus: nonLus,
          tauxConversion: reservations.length > 0 ? parseFloat(((confirmees / reservations.length) * 100).toFixed(1)) : prev.tauxConversion,
        };
        if (next.reservationsAttente !== prev.reservationsAttente) flashKey("reservationsAttente");
        if (next.messagesNonLus !== prev.messagesNonLus) flashKey("messagesNonLus");
        if (next.chiffreAffaires !== prev.chiffreAffaires) flashKey("chiffreAffaires");
        return next;
      });
      setIsLive(true);
      setLastUpdate(new Date());
    } catch (e) {
      console.warn("KPI fetch error:", e);
    }
  };

  useEffect(() => {
    fetchKpis();

    // Socket.io subscriptions for real-time KPI updates
    const refresh = () => { void fetchKpis(); };
    socket.on("reservation:new", refresh);
    socket.on("reservation:updated", refresh);
    socket.on("message:new", refresh);

    return () => {
      socket.off("reservation:new", refresh);
      socket.off("reservation:updated", refresh);
      socket.off("message:new", refresh);
    };
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const cards = [
    { key: "projetsActifs", label: t("promo.kpi.projetsActifs"), value: liveKpis.projetsActifs, icon: "ri-building-2-line", dark: true },
    { key: "biensDisponibles", label: t("promo.kpi.biensDisponibles"), value: liveKpis.biensDisponibles, icon: "ri-home-4-line", textColor: "text-emerald-600" },
    { key: "reservationsAttente", label: t("promo.kpi.reservationsAttente"), value: liveKpis.reservationsAttente, icon: "ri-calendar-check-line", textColor: "text-amber-600" },
    { key: "messagesNonLus", label: t("promo.kpi.messagesNonLus"), value: liveKpis.messagesNonLus, icon: "ri-message-3-line", textColor: "text-rose-500" },
  ];

  return (
    <div className="space-y-6">
      {/* Header with live badge */}
      <div className="flex items-center justify-between reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Tableau de bord
          </h2>
          {lastUpdate && (
            <p className="text-xs text-gray-400 mt-0.5">
              Dernière mise à jour : {lastUpdate.toLocaleTimeString("fr-DZ", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <LiveBadge active={isLive} />
          <button
            onClick={fetchKpis}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-400 hover:text-[#C9A227] transition-colors cursor-pointer"
            title="Actualiser"
          >
            <i className="ri-refresh-line text-sm" />
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c, idx) => (
          <div key={c.key} className={`reveal delay-${(idx + 1) * 100}`}>
            <KpiCard
              label={c.label}
              value={c.value}
              icon={c.icon}
              dark={c.dark}
              textColor={c.textColor}
              flash={flashKeys.has(c.key)}
            />
          </div>
        ))}
      </div>

      {/* Mini stats */}
      <div className="reveal delay-200">
        <StatsRow kpis={liveKpis} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="reveal delay-300">
          <VisitesChart />
        </div>
        <div className="reveal delay-400">
          <DonutReservations kpis={liveKpis} />
        </div>
      </div>
    </div>
  );
}
