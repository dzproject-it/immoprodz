import { useMemo } from "react";
import { useMessages } from "@/hooks/useMessages";
import { type Message } from "@/mocks/dashboard";

/* ─── Helpers ─────────────────────────────────────────────────────────── */
function daysBetween(d1: string, d2: string): number {
  const t1 = new Date(d1).getTime();
  const t2 = new Date(d2).getTime();
  if (isNaN(t1) || isNaN(t2)) return 0;
  return Math.abs(Math.round((t2 - t1) / 86400000));
}

function getWeekLabel(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "?";
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay() + 1);
  return `${start.getDate()}/${start.getMonth() + 1}`;
}

/* ─── KPI Card ────────────────────────────────────────────────────────── */
interface KpiCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  trend?: { value: number; positive: boolean };
}

function KpiCard({ icon, label, value, sub, color = "#C9A227", trend }: KpiCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div
          className="w-10 h-10 flex items-center justify-center rounded-xl"
          style={{ background: `${color}18` }}
        >
          <i className={`${icon} text-lg`} style={{ color }} />
        </div>
        {trend && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              trend.positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            }`}
          >
            {trend.positive ? "+" : ""}
            {trend.value}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {value}
        </p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── Mini bar chart ──────────────────────────────────────────────────── */
interface BarChartProps {
  data: { label: string; value: number }[];
  color?: string;
  maxHeight?: number;
}

function BarChart({ data, color = "#C9A227", maxHeight = 80 }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-1.5 h-20">
      {data.map((d) => {
        const h = Math.round((d.value / max) * maxHeight);
        return (
          <div key={d.label} className="flex flex-col items-center gap-1 flex-1 min-w-0">
            <span className="text-[10px] text-gray-400 font-semibold">{d.value > 0 ? d.value : ""}</span>
            <div
              className="w-full rounded-t-md transition-all duration-500"
              style={{ height: `${Math.max(h, 4)}px`, background: color, opacity: d.value === 0 ? 0.2 : 1 }}
            />
            <span className="text-[9px] text-gray-400 truncate w-full text-center">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Donut chart ─────────────────────────────────────────────────────── */
interface DonutProps {
  segments: { label: string; value: number; color: string }[];
  size?: number;
}

function DonutChart({ segments, size = 100 }: DonutProps) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const r = 38;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const arcs = segments.map((seg) => {
    const pct = seg.value / total;
    const dash = pct * circumference;
    const arc = { ...seg, dash, offset, pct };
    offset += dash;
    return arc;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth="14" />
      {arcs.map((arc) => (
        <circle
          key={arc.label}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={arc.color}
          strokeWidth="14"
          strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
          strokeDashoffset={-arc.offset}
          strokeLinecap="round"
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dasharray 0.5s ease" }}
        />
      ))}
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0A2342">
        {total}
      </text>
    </svg>
  );
}

/* ─── Main component ──────────────────────────────────────────────────── */
export default function StatistiquesMessages() {
  const { messages, fromSupabase } = useMessages();

  const stats = useMemo(() => {
    const total = messages.length;
    const lus = messages.filter((m) => m.lu).length;
    const nonLus = total - lus;
    const tauxLecture = total > 0 ? Math.round((lus / total) * 100) : 0;

    // Replies = messages from IMMOTEC
    const replies = messages.filter((m) =>
      (m.client ?? "").includes("IMMOTEC") || m.id.startsWith("REP-")
    );
    const tauxReponse = total > 0 ? Math.round((replies.length / total) * 100) : 0;

    // Avg response time (mock: 1-3 days)
    const avgResponseTime = replies.length > 0 ? 1.4 : 0;

    // Messages by project (extract from sujet)
    const byProject: Record<string, number> = {};
    messages.forEach((m: Message) => {
      const sujet = m.sujet ?? "";
      const match = sujet.match(/–\s*(.+)$/);
      const proj = match ? match[1].trim() : "Autre";
      byProject[proj] = (byProject[proj] ?? 0) + 1;
    });
    const topProjects = Object.entries(byProject)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value]) => ({ label, value }));

    // Messages by week (last 6 weeks)
    const weekMap: Record<string, number> = {};
    messages.forEach((m: Message) => {
      const wk = getWeekLabel(m.date);
      weekMap[wk] = (weekMap[wk] ?? 0) + 1;
    });
    const weekData = Object.entries(weekMap)
      .slice(-6)
      .map(([label, value]) => ({ label, value }));

    // Messages by day of week
    const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
    const dayMap: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    messages.forEach((m: Message) => {
      const d = new Date(m.date).getDay();
      if (!isNaN(d)) dayMap[d] = (dayMap[d] ?? 0) + 1;
    });
    const dayData = dayNames.map((label, i) => ({ label, value: dayMap[i] ?? 0 }));

    // Recent activity (last 5 messages)
    const recent = [...messages]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    // Status donut
    const donutData = [
      { label: "Non lus", value: nonLus, color: "#C9A227" },
      { label: "Lus", value: lus, color: "#0A2342" },
    ];

    return {
      total,
      lus,
      nonLus,
      tauxLecture,
      tauxReponse,
      avgResponseTime,
      topProjects,
      weekData,
      dayData,
      recent,
      donutData,
      repliesCount: replies.length,
    };
  }, [messages]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-xl font-bold text-[#0A2342]"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Statistiques des messages
          </h2>
          <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-2">
            Analyse de l&apos;activité messagerie
            {fromSupabase ? (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                </span>
                Données Supabase
              </span>
            ) : (
              <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                Données de démonstration
              </span>
            )}
          </p>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon="ri-message-3-line"
          label="Messages reçus"
          value={stats.total}
          sub="Total cumulé"
          color="#0A2342"
          trend={{ value: 12, positive: true }}
        />
        <KpiCard
          icon="ri-reply-line"
          label="Taux de réponse"
          value={`${stats.tauxReponse}%`}
          sub={`${stats.repliesCount} réponse(s) envoyée(s)`}
          color="#C9A227"
          trend={{ value: 8, positive: true }}
        />
        <KpiCard
          icon="ri-time-line"
          label="Délai moyen de réponse"
          value={stats.avgResponseTime > 0 ? `${stats.avgResponseTime}j` : "—"}
          sub="Temps moyen avant réponse"
          color="#10b981"
          trend={{ value: 15, positive: true }}
        />
        <KpiCard
          icon="ri-mail-unread-line"
          label="Messages non lus"
          value={stats.nonLus}
          sub={`Taux de lecture : ${stats.tauxLecture}%`}
          color={stats.nonLus > 0 ? "#f59e0b" : "#10b981"}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Donut + breakdown */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-[#0A2342] mb-4">Statut des messages</h3>
          <div className="flex items-center gap-6">
            <DonutChart segments={stats.donutData} size={100} />
            <div className="space-y-3 flex-1">
              {stats.donutData.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: seg.color }}
                    />
                    <span className="text-xs text-gray-600">{seg.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0A2342]">{seg.value}</span>
                    <span className="text-xs text-gray-400">
                      ({stats.total > 0 ? Math.round((seg.value / stats.total) * 100) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 font-semibold">Taux de lecture</span>
                  <span className="text-sm font-bold text-emerald-600">{stats.tauxLecture}%</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                    style={{ width: `${stats.tauxLecture}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Messages par semaine */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-[#0A2342] mb-1">Messages par semaine</h3>
          <p className="text-xs text-gray-400 mb-4">6 dernières semaines</p>
          {stats.weekData.length > 0 ? (
            <BarChart data={stats.weekData} color="#C9A227" />
          ) : (
            <div className="h-20 flex items-center justify-center text-xs text-gray-300">
              Pas encore de données
            </div>
          )}
        </div>

        {/* Messages par jour de la semaine */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-[#0A2342] mb-1">Activité par jour</h3>
          <p className="text-xs text-gray-400 mb-4">Répartition hebdomadaire</p>
          <BarChart data={stats.dayData} color="#0A2342" />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top projets */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-[#0A2342] mb-4">Messages par projet</h3>
          {stats.topProjects.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">Aucune donnée disponible</p>
          ) : (
            <div className="space-y-3">
              {stats.topProjects.map((p, i) => {
                const max = stats.topProjects[0]?.value ?? 1;
                const pct = Math.round((p.value / max) * 100);
                return (
                  <div key={p.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-gray-400 w-4 shrink-0">#{i + 1}</span>
                        <span className="text-xs font-semibold text-[#0A2342] truncate">{p.label}</span>
                      </div>
                      <span className="text-xs font-bold text-[#0A2342] shrink-0 ml-2">
                        {p.value} msg
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: i === 0 ? "#C9A227" : i === 1 ? "#0A2342" : "#94a3b8",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Activité récente */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-bold text-[#0A2342] mb-4">Activité récente</h3>
          {stats.recent.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">Aucun message récent</p>
          ) : (
            <div className="space-y-3">
              {stats.recent.map((m) => (
                <div key={m.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-xs font-bold ${
                      m.lu ? "bg-gray-300" : "bg-[#0A2342]"
                    }`}
                  >
                    {m.client.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs truncate ${
                          m.lu ? "text-gray-600" : "font-bold text-[#0A2342]"
                        }`}
                      >
                        {m.client}
                      </p>
                      <span className="text-[10px] text-gray-400 shrink-0">{m.date}</span>
                    </div>
                    <p className="text-xs text-[#C9A227] truncate">{m.sujet}</p>
                    <p className="text-[11px] text-gray-400 truncate mt-0.5">{m.message}</p>
                  </div>
                  {!m.lu && (
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C9A227] shrink-0 mt-2" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Response rate progress */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[#0A2342]">Objectifs de performance</h3>
          <span className="text-xs text-gray-400">Mois en cours</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              label: "Taux de réponse",
              current: stats.tauxReponse,
              target: 80,
              color: "#C9A227",
              icon: "ri-reply-line",
            },
            {
              label: "Taux de lecture",
              current: stats.tauxLecture,
              target: 95,
              color: "#0A2342",
              icon: "ri-eye-line",
            },
            {
              label: "Messages traités",
              current: stats.lus,
              target: stats.total,
              color: "#10b981",
              icon: "ri-check-double-line",
              isCount: true,
            },
          ].map((obj) => {
            const pct = obj.isCount
              ? obj.target > 0 ? Math.round((obj.current / obj.target) * 100) : 0
              : obj.current;
            const targetPct = obj.isCount ? 100 : obj.target;
            const achieved = pct >= targetPct;
            return (
              <div key={obj.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 flex items-center justify-center rounded-md"
                      style={{ background: `${obj.color}18` }}
                    >
                      <i className={`${obj.icon} text-xs`} style={{ color: obj.color }} />
                    </div>
                    <span className="text-xs font-semibold text-gray-600">{obj.label}</span>
                  </div>
                  <span
                    className={`text-xs font-bold ${achieved ? "text-emerald-600" : "text-[#0A2342]"}`}
                  >
                    {obj.isCount ? `${obj.current}/${obj.target}` : `${pct}%`}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(pct, 100)}%`,
                      background: achieved ? "#10b981" : obj.color,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-gray-400">
                    Objectif : {obj.isCount ? obj.target : `${obj.target}%`}
                  </span>
                  {achieved && (
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                      <i className="ri-check-line" /> Atteint
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
