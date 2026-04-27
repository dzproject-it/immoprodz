import { useState, useEffect, useMemo } from "react";
import { sendRappelPaiement } from "@/services/emailService";

const STORAGE_KEY = "immopromdz_rappels_paiement";

interface Echeance {
  id: string;
  label: string;
  montant: number;
  dateEcheance: string;
  statut: "payée" | "en_attente" | "en_retard" | "a_venir";
  projet: string;
  bien: string;
}

interface RappelConfig {
  echeanceId: string;
  delais: ("j-30" | "j-7" | "j-3" | "j-1")[];
  email: string;
  sms: boolean;
  telephone: string;
  actif: boolean;
}

const ECHEANCES_DEMO: Echeance[] = [
  {
    id: "e1",
    label: "Apport initial (10%)",
    montant: 3600000,
    dateEcheance: "2025-11-15",
    statut: "payée",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
  },
  {
    id: "e2",
    label: "1ère tranche (25%)",
    montant: 9000000,
    dateEcheance: "2026-01-20",
    statut: "payée",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
  },
  {
    id: "e3",
    label: "2ème tranche (25%)",
    montant: 9000000,
    dateEcheance: "2026-05-15",
    statut: "en_attente",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
  },
  {
    id: "e4",
    label: "3ème tranche (25%)",
    montant: 9000000,
    dateEcheance: "2026-11-15",
    statut: "a_venir",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
  },
  {
    id: "e5",
    label: "Solde final (15%)",
    montant: 5400000,
    dateEcheance: "2027-11-15",
    statut: "a_venir",
    projet: "Résidence Les Jasmin",
    bien: "JAS-F4-301 — F4 135m²",
  },
];

const DELAI_OPTIONS: { val: "j-30" | "j-7" | "j-3" | "j-1"; label: string; desc: string; icon: string }[] = [
  { val: "j-30", label: "J-30", desc: "1 mois avant", icon: "ri-calendar-2-line" },
  { val: "j-7", label: "J-7", desc: "1 semaine avant", icon: "ri-calendar-event-line" },
  { val: "j-3", label: "J-3", desc: "3 jours avant", icon: "ri-alarm-warning-line" },
  { val: "j-1", label: "J-1", desc: "La veille", icon: "ri-notification-3-line" },
];

function formatDZD(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} M DA`;
  return `${Math.round(n).toLocaleString("fr-DZ")} DA`;
}

function formatDate(d: string): string {
  const parts = d.split("-");
  if (parts.length !== 3) return d;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getRappelDate(echeanceDate: string, delai: string): string {
  const d = new Date(echeanceDate);
  const days = delai === "j-30" ? 30 : delai === "j-7" ? 7 : delai === "j-3" ? 3 : 1;
  d.setDate(d.getDate() - days);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function getRappels(): RappelConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveRappels(r: RappelConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
}

const STATUT_CFG = {
  payée: { label: "Payée", bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line" },
  en_attente: { label: "En attente", bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line" },
  en_retard: { label: "En retard", bg: "bg-rose-50", text: "text-rose-600", icon: "ri-alarm-warning-line" },
  a_venir: { label: "À venir", bg: "bg-gray-50", text: "text-gray-500", icon: "ri-calendar-2-line" },
};

export default function RappelPaiement() {
  const [rappels, setRappels] = useState<RappelConfig[]>(getRappels);
  const [selectedEch, setSelectedEch] = useState<Echeance | null>(null);
  const [form, setForm] = useState<{ delais: ("j-30" | "j-7" | "j-3" | "j-1")[]; email: string; sms: boolean; telephone: string }>({
    delais: ["j-7", "j-1"],
    email: "kamel@exemple.dz",
    sms: false,
    telephone: "",
  });
  const [saved, setSaved] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "actif" | "inactif">("all");
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => { saveRappels(rappels); }, [rappels]);

  const openModal = (ech: Echeance) => {
    const existing = rappels.find((r) => r.echeanceId === ech.id);
    if (existing) {
      setForm({ delais: existing.delais, email: existing.email, sms: existing.sms, telephone: existing.telephone });
    } else {
      setForm({ delais: ["j-7", "j-1"], email: "kamel@exemple.dz", sms: false, telephone: "" });
    }
    setSelectedEch(ech);
    setSaved(false);
  };

  const handleSave = () => {
    if (!selectedEch) return;
    const existing = rappels.find((r) => r.echeanceId === selectedEch.id);
    if (existing) {
      setRappels((prev) => prev.map((r) => r.echeanceId === selectedEch.id ? { ...r, ...form, actif: true } : r));
    } else {
      setRappels((prev) => [...prev, { echeanceId: selectedEch.id, ...form, actif: true }]);
    }
    setSaved(true);
    setToastMsg(`Rappels configurés pour "${selectedEch.label}" !`);
    
    // Envoi email de confirmation immédiat
    const joursRestants = getDaysUntil(selectedEch.dateEcheance);
    sendRappelPaiement({
      nom: "Kamel",
      projet: selectedEch.projet,
      bien: selectedEch.bien,
      montant: formatDZD(selectedEch.montant),
      dateEcheance: formatDate(selectedEch.dateEcheance),
      joursRestants: Math.max(0, joursRestants),
    }, form.email).then((res) => {
      if (res.success) {
        setToastMsg(`Rappels configurés + email envoyé à ${form.email}`);
      } else {
        setToastMsg(`Rappels configurés (email en attente de connexion)`);
      }
    });
    
    setTimeout(() => { setSaved(false); setSelectedEch(null); setToastMsg(""); }, 2800);
  };

  const toggleRappel = (echeanceId: string) => {
    setRappels((prev) => prev.map((r) => r.echeanceId === echeanceId ? { ...r, actif: !r.actif } : r));
  };

  const deleteRappel = (echeanceId: string) => {
    setRappels((prev) => prev.filter((r) => r.echeanceId !== echeanceId));
  };

  const toggleDelai = (val: "j-30" | "j-7" | "j-3" | "j-1") => {
    setForm((prev) => ({
      ...prev,
      delais: prev.delais.includes(val) ? prev.delais.filter((d) => d !== val) : [...prev.delais, val],
    }));
  };

  const echeancesActives = useMemo(() => {
    return ECHEANCES_DEMO.filter((e) => e.statut !== "payée");
  }, []);

  const nbRappelsActifs = rappels.filter((r) => r.actif).length;
  const prochaine = ECHEANCES_DEMO.filter((e) => e.statut === "en_attente" || e.statut === "a_venir")
    .sort((a, b) => a.dateEcheance.localeCompare(b.dateEcheance))[0];
  const joursProchaine = prochaine ? getDaysUntil(prochaine.dateEcheance) : null;

  const filteredEch = ECHEANCES_DEMO.filter((e) => {
    if (activeFilter === "actif") return rappels.some((r) => r.echeanceId === e.id && r.actif);
    if (activeFilter === "inactif") return !rappels.some((r) => r.echeanceId === e.id && r.actif);
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toastMsg && (
        <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl animate-pulse">
          <i className="ri-check-double-line text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-700">{toastMsg}</p>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Rappels actifs", val: nbRappelsActifs, icon: "ri-notification-3-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
          { label: "Échéances restantes", val: echeancesActives.length, icon: "ri-calendar-schedule-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: "Prochaine échéance", val: joursProchaine !== null ? `J-${joursProchaine}` : "—", icon: "ri-time-line", color: joursProchaine !== null && joursProchaine <= 30 ? "text-amber-600" : "text-gray-500", bg: joursProchaine !== null && joursProchaine <= 30 ? "bg-amber-50" : "bg-gray-50" },
          { label: "Montant prochain", val: prochaine ? formatDZD(prochaine.montant) : "—", icon: "ri-money-cny-circle-line", color: "text-rose-500", bg: "bg-rose-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl shrink-0 ${kpi.bg}`}>
              <i className={`${kpi.icon} ${kpi.color} text-base`} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{kpi.label}</p>
              <p className={`text-sm font-bold ${kpi.color}`}>{kpi.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Alerte prochaine échéance */}
      {prochaine && joursProchaine !== null && joursProchaine <= 30 && (
        <div className={`flex items-center gap-4 p-4 rounded-xl border ${joursProchaine <= 7 ? "bg-rose-50 border-rose-200" : "bg-amber-50 border-amber-200"}`}>
          <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${joursProchaine <= 7 ? "bg-rose-100" : "bg-amber-100"}`}>
            <i className={`ri-alarm-warning-line ${joursProchaine <= 7 ? "text-rose-600" : "text-amber-600"} text-lg`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold ${joursProchaine <= 7 ? "text-rose-800" : "text-amber-800"}`}>
              {joursProchaine <= 7 ? "Échéance imminente !" : "Échéance dans moins d'un mois"}
            </p>
            <p className={`text-xs ${joursProchaine <= 7 ? "text-rose-600" : "text-amber-600"}`}>
              {prochaine.label} — <strong>{formatDZD(prochaine.montant)}</strong> le {formatDate(prochaine.dateEcheance)} (dans {joursProchaine} jours)
            </p>
          </div>
          <button
            onClick={() => openModal(prochaine)}
            className={`shrink-0 px-3 py-2 text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap transition-colors ${joursProchaine <= 7 ? "bg-rose-500 hover:bg-rose-600 text-white" : "bg-amber-500 hover:bg-amber-600 text-white"}`}
          >
            Configurer rappel
          </button>
        </div>
      )}

      {/* Filtres */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Filtrer :</span>
        {[
          { val: "all", label: "Toutes" },
          { val: "actif", label: "Avec rappel" },
          { val: "inactif", label: "Sans rappel" },
        ].map((f) => (
          <button
            key={f.val}
            onClick={() => setActiveFilter(f.val as typeof activeFilter)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${activeFilter === f.val ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste des échéances */}
      <div className="space-y-3">
        {filteredEch.map((ech) => {
          const cfg = STATUT_CFG[ech.statut];
          const rappel = rappels.find((r) => r.echeanceId === ech.id);
          const daysUntil = getDaysUntil(ech.dateEcheance);
          const isUrgent = ech.statut !== "payée" && daysUntil <= 30 && daysUntil >= 0;

          return (
            <div key={ech.id} className={`bg-white rounded-2xl border p-5 transition-all ${isUrgent ? "border-amber-200" : "border-gray-100"}`}>
              <div className="flex items-start gap-4 flex-wrap">
                <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${cfg.bg}`}>
                  <i className={`${cfg.icon} ${cfg.text} text-base`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 className="text-sm font-bold text-[#0A2342]">{ech.label}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>
                    {isUrgent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 animate-pulse">
                        J-{daysUntil}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mb-1">{ech.projet} · {ech.bien}</p>
                  <div className="flex items-center gap-4 text-xs flex-wrap">
                    <span className="text-gray-500">
                      <i className="ri-calendar-line mr-1" />Échéance : <strong className="text-[#0A2342]">{formatDate(ech.dateEcheance)}</strong>
                    </span>
                    <span className="font-bold text-[#C9A227]">{formatDZD(ech.montant)}</span>
                  </div>

                  {/* Rappels configurés */}
                  {rappel && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${rappel.actif ? "bg-emerald-50 text-emerald-600" : "bg-gray-100 text-gray-400"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${rappel.actif ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
                        {rappel.actif ? "Rappels actifs" : "Rappels désactivés"}
                      </span>
                      {rappel.delais.map((d) => (
                        <span key={d} className="text-[10px] px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] rounded-full font-medium">
                          {DELAI_OPTIONS.find((o) => o.val === d)?.label}
                        </span>
                      ))}
                      <span className="text-[10px] text-gray-400">
                        <i className="ri-mail-line mr-0.5" />{rappel.email}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rappel && (
                    <>
                      <button
                        onClick={() => toggleRappel(ech.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${rappel.actif ? "bg-gray-100 text-gray-500 hover:bg-gray-200" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}
                      >
                        {rappel.actif ? "Désactiver" : "Activer"}
                      </button>
                      <button
                        onClick={() => deleteRappel(ech.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer"
                      >
                        <i className="ri-delete-bin-line text-sm" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => openModal(ech)}
                    disabled={ech.statut === "payée"}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${ech.statut === "payée" ? "bg-gray-50 text-gray-300 cursor-not-allowed" : "bg-[#0A2342] hover:bg-[#0d2d54] text-white"}`}
                  >
                    <i className="ri-notification-3-line" />
                    {rappel ? "Modifier" : "Configurer"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/3 rounded-xl border border-[#0A2342]/10">
        <div className="w-7 h-7 flex items-center justify-center shrink-0 bg-[#0A2342]/10 rounded-lg">
          <i className="ri-shield-check-line text-[#0A2342] text-sm" />
        </div>
        <p className="text-xs text-[#0A2342]/70 leading-relaxed">
          <strong>Rappels sécurisés :</strong> Les notifications sont envoyées par email et/ou SMS aux coordonnées renseignées. Vous pouvez modifier ou désactiver vos rappels à tout moment. Aucune donnée n&apos;est partagée avec des tiers.
        </p>
      </div>

      {/* Modal configuration */}
      {selectedEch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-[#0A2342]">Configurer les rappels</h3>
                <p className="text-xs text-gray-400 mt-0.5">{selectedEch.label} — {formatDZD(selectedEch.montant)}</p>
              </div>
              <button onClick={() => setSelectedEch(null)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Résumé échéance */}
              <div className="bg-[#0A2342] rounded-xl p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/50 text-xs">Échéance</p>
                    <p className="text-sm font-bold text-[#C9A227]">{selectedEch.label}</p>
                    <p className="text-white/60 text-xs mt-0.5">{selectedEch.projet}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/50 text-xs">Date</p>
                    <p className="text-sm font-bold">{formatDate(selectedEch.dateEcheance)}</p>
                    <p className="text-[#C9A227] font-bold text-sm">{formatDZD(selectedEch.montant)}</p>
                  </div>
                </div>
              </div>

              {/* Délais */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                  Quand souhaitez-vous être rappelé ?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {DELAI_OPTIONS.map((opt) => {
                    const rappelDate = getRappelDate(selectedEch.dateEcheance, opt.val);
                    const selected = form.delais.includes(opt.val);
                    return (
                      <button
                        key={opt.val}
                        onClick={() => toggleDelai(opt.val)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${selected ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-gray-300"}`}
                      >
                        <div className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${selected ? "bg-[#C9A227]/20" : "bg-gray-100"}`}>
                          <i className={`${opt.icon} ${selected ? "text-[#C9A227]" : "text-gray-400"} text-sm`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold ${selected ? "text-[#0A2342]" : "text-gray-500"}`}>{opt.label}</p>
                          <p className="text-[10px] text-gray-400">{opt.desc}</p>
                          <p className="text-[10px] text-[#C9A227] font-medium">{rappelDate}</p>
                        </div>
                        {selected && <i className="ri-checkbox-circle-fill text-[#C9A227] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Email de notification *</label>
                <div className="relative">
                  <i className="ri-mail-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="votre@email.dz"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                  />
                </div>
              </div>

              {/* SMS */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Rappel SMS (optionnel)</label>
                  <button
                    onClick={() => setForm((p) => ({ ...p, sms: !p.sms }))}
                    className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${form.sms ? "bg-[#C9A227]" : "bg-gray-200"}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.sms ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                </div>
                {form.sms && (
                  <div className="relative">
                    <i className="ri-phone-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                    <input
                      type="tel"
                      value={form.telephone}
                      onChange={(e) => setForm((p) => ({ ...p, telephone: e.target.value }))}
                      placeholder="0555 000 000"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
                    />
                  </div>
                )}
              </div>

              {saved && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <i className="ri-check-double-line text-emerald-600" />
                  <p className="text-sm font-semibold text-emerald-700">Rappels enregistrés avec succès !</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 p-5 border-t border-gray-100">
              <button
                onClick={() => setSelectedEch(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={!form.email || form.delais.length === 0 || saved}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap transition-colors disabled:opacity-40"
              >
                <i className="ri-save-line" /> Enregistrer les rappels
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
