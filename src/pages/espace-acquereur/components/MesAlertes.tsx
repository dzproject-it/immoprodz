import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { alertesApi } from "@/api/alertes";
import { useAuth } from "@/contexts/AuthContext";
import { projets as mockProjets } from "@/mocks/projets";
import { pushToast } from "@/components/base/RealtimeToast";

// ─── Types ────────────────────────────────────────────────────────────────────
interface AlerteCriteres {
  id?: string;
  projet_id?: string;
  projet_nom?: string;
  types: string[];
  email: string;
  active: boolean;
  // Extended local criteria
  wilaya?: string;
  type_bien?: string;
  prix_min?: number;
  prix_max?: number;
  superficie_min?: number;
  canal?: "email" | "sms" | "both";
  telephone?: string;
}

const WILAYAS = [
  "Alger", "Oran", "Constantine", "Annaba", "Blida", "Sétif", "Batna",
  "Tlemcen", "Béjaïa", "Tipaza", "Boumerdès", "Médéa", "Chlef", "Skikda",
  "Jijel", "Guelma", "Souk Ahras", "Tébessa", "Biskra", "Ouargla",
];

const TYPES_BIEN = ["Appartement", "Villa", "Duplex", "Studio", "Local commercial", "Terrain"];
const TYPES_NOTIF = ["Nouvelle disponibilité", "Baisse de prix", "Livraison imminente", "Promotion spéciale"];

const LOCAL_KEY = "immopromdz_alertes_criteres";

function loadLocalAlertes(): AlerteCriteres[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveLocalAlertes(a: AlerteCriteres[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(a));
  // Also keep legacy key for compatibility
  localStorage.setItem("immopromdz_alertes", JSON.stringify(a.map((x) => x.projet_id).filter(Boolean)));
}

// ─── Form ─────────────────────────────────────────────────────────────────────
interface AlerteFormProps {
  initial?: Partial<AlerteCriteres>;
  onSave: (a: AlerteCriteres) => void;
  onCancel: () => void;
}

function AlerteForm({ initial, onSave, onCancel }: AlerteFormProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState<AlerteCriteres>({
    types: initial?.types ?? ["Nouvelle disponibilité"],
    email: initial?.email ?? "",
    active: initial?.active ?? true,
    wilaya: initial?.wilaya ?? "",
    type_bien: initial?.type_bien ?? "",
    prix_min: initial?.prix_min ?? undefined,
    prix_max: initial?.prix_max ?? undefined,
    superficie_min: initial?.superficie_min ?? undefined,
    canal: initial?.canal ?? "email",
    telephone: initial?.telephone ?? "",
    projet_id: initial?.projet_id,
    projet_nom: initial?.projet_nom,
  });

  const toggleType = (t: string) => {
    setForm((prev) => ({
      ...prev,
      types: prev.types.includes(t) ? prev.types.filter((x) => x !== t) : [...prev.types, t],
    }));
  };

  const valid = form.email.includes("@") && form.types.length > 0 && (form.wilaya || form.type_bien || form.projet_id);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
        <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-amber-50">
          <i className="ri-notification-3-line text-amber-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#0A2342]">
            {initial?.id ? t("acq.alertes.form.title.edit") : t("acq.alertes.form.title.create")}
          </p>
          <p className="text-xs text-gray-400">{t("acq.alertes.form.subtitle")}</p>
        </div>
      </div>

      {/* Critères géographiques */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("acq.alertes.form.criteria")}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.wilaya")}</label>
            <select
              value={form.wilaya ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, wilaya: e.target.value }))}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white"
            >
              <option value="">{t("acq.alertes.form.allWilayas")}</option>
              {WILAYAS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.typeBien")}</label>
            <select
              value={form.type_bien ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, type_bien: e.target.value }))}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white"
            >
              <option value="">{t("acq.alertes.form.allTypes")}</option>
              {TYPES_BIEN.map((tp) => <option key={tp} value={tp}>{tp}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.prixMin")}</label>
            <input
              type="number"
              min={0}
              value={form.prix_min ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, prix_min: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="ex: 15"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.prixMax")}</label>
            <input
              type="number"
              min={0}
              value={form.prix_max ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, prix_max: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="ex: 80"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.superficieMin")}</label>
            <input
              type="number"
              min={0}
              value={form.superficie_min ?? ""}
              onChange={(e) => setForm((p) => ({ ...p, superficie_min: e.target.value ? Number(e.target.value) : undefined }))}
              placeholder="ex: 80"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">{t("acq.alertes.form.projet")}</label>
            <select
              value={form.projet_id ?? ""}
              onChange={(e) => {
                const p = mockProjets.find((x) => x.id === e.target.value);
                setForm((prev) => ({ ...prev, projet_id: e.target.value || undefined, projet_nom: p?.nom }));
              }}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227] bg-white"
            >
              <option value="">{t("acq.alertes.form.allProjets")}</option>
              {mockProjets.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Types de notifications */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("acq.alertes.form.notifTypes")}</p>
        <div className="flex flex-wrap gap-2">
          {TYPES_NOTIF.map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => toggleType(tp)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                form.types.includes(tp)
                  ? "bg-[#0A2342] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              <i className={form.types.includes(tp) ? "ri-check-line" : "ri-add-line"} />
              {tp}
            </button>
          ))}
        </div>
      </div>

      {/* Canal de notification */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("acq.alertes.form.canal")}</p>
        <div className="flex gap-2">
          {([
            { key: "email", labelKey: "acq.alertes.form.email", icon: "ri-mail-line" },
            { key: "sms", labelKey: "acq.alertes.form.sms", icon: "ri-message-2-line" },
            { key: "both", labelKey: "acq.alertes.form.both", icon: "ri-notification-3-line" },
          ] as const).map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setForm((p) => ({ ...p, canal: c.key }))}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex-1 justify-center ${
                form.canal === c.key
                  ? "bg-[#C9A227] text-[#0A2342]"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              <i className={c.icon} />
              {t(c.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Contact info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-gray-500 block mb-1.5">
            {t("acq.alertes.form.email")} <span className="text-rose-500">*</span>
          </label>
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
        {(form.canal === "sms" || form.canal === "both") && (
          <div>
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">
              {t("acq.alertes.form.phone")} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <i className="ri-phone-line absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="tel"
                value={form.telephone ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, telephone: e.target.value }))}
                placeholder="0550 123 456"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Validation hint */}
      {!valid && (
        <div className="flex items-start gap-2 px-3 py-2.5 bg-amber-50 rounded-xl border border-amber-100">
          <i className="ri-information-line text-amber-500 text-sm mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700">{t("acq.alertes.form.hint")}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t("acq.alertes.form.cancel")}
        </button>
        <button
          type="button"
          onClick={() => valid && onSave(form)}
          disabled={!valid}
          className="flex-1 py-3 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
        >
          <i className="ri-notification-3-line" />
          {initial?.id ? t("acq.alertes.form.update") : t("acq.alertes.form.create")}
        </button>
      </div>
    </div>
  );
}

// ─── Alerte card ──────────────────────────────────────────────────────────────
interface AlerteCardProps {
  alerte: AlerteCriteres;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (a: AlerteCriteres) => void;
}

function AlerteCard({ alerte, onToggle, onDelete, onEdit }: AlerteCardProps) {
  const { t } = useTranslation();
  const canalIcon = alerte.canal === "sms" ? "ri-message-2-line" : alerte.canal === "both" ? "ri-notification-3-line" : "ri-mail-line";
  const canalLabel = alerte.canal === "sms" ? "SMS" : alerte.canal === "both" ? "Email + SMS" : "Email";

  return (
    <div className={`bg-white rounded-2xl border p-5 transition-all ${alerte.active ? "border-gray-100" : "border-dashed border-gray-200 opacity-60"}`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${alerte.active ? "bg-amber-50" : "bg-gray-100"}`}>
          <i className={`ri-notification-3-line ${alerte.active ? "text-amber-600" : "text-gray-400"} text-lg`} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {alerte.projet_nom && (
              <span className="text-xs font-bold px-2 py-0.5 bg-[#0A2342]/5 text-[#0A2342] rounded-lg whitespace-nowrap">
                {alerte.projet_nom}
              </span>
            )}
            {alerte.wilaya && (
              <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-lg whitespace-nowrap">
                <i className="ri-map-pin-line mr-0.5" />{alerte.wilaya}
              </span>
            )}
            {alerte.type_bien && (
              <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-lg whitespace-nowrap">
                {alerte.type_bien}
              </span>
            )}
            {!alerte.projet_nom && !alerte.wilaya && !alerte.type_bien && (
              <span className="text-xs font-semibold text-gray-400">{t("acq.alertes.card.allProjets")}</span>
            )}
          </div>

          {/* Price range */}
          {(alerte.prix_min || alerte.prix_max) && (
            <p className="text-xs text-gray-500 mb-1">
              <i className="ri-money-dollar-circle-line text-[#C9A227] mr-1" />
              {alerte.prix_min ? `${alerte.prix_min} M DA` : "—"} → {alerte.prix_max ? `${alerte.prix_max} M DA` : "—"}
            </p>
          )}

          {/* Types */}
          <div className="flex flex-wrap gap-1 mb-2">
            {alerte.types.map((tp) => (
              <span key={tp} className="text-[10px] font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full whitespace-nowrap">
                {tp}
              </span>
            ))}
          </div>

          {/* Contact */}
          <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap">
            <span className="flex items-center gap-1">
              <i className={canalIcon} />{canalLabel}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-mail-line" />{alerte.email}
            </span>
            {alerte.telephone && (
              <span className="flex items-center gap-1">
                <i className="ri-phone-line" />{alerte.telephone}
              </span>
            )}
          </div>
        </div>

        {/* Status + actions */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex items-center gap-1">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${alerte.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-400"}`}>
              {alerte.active ? t("acq.alertes.card.active") : t("acq.alertes.card.inactive")}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(alerte)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] transition-colors cursor-pointer"
              title="Modifier"
            >
              <i className="ri-edit-line text-xs" />
            </button>
            <button
              onClick={() => alerte.id && onToggle(alerte.id)}
              className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${alerte.active ? "bg-amber-50 hover:bg-amber-100 text-amber-600" : "bg-emerald-50 hover:bg-emerald-100 text-emerald-600"}`}
              title={alerte.active ? "Désactiver" : "Activer"}
            >
              <i className={alerte.active ? "ri-pause-line text-xs" : "ri-play-line text-xs"} />
            </button>
            <button
              onClick={() => alerte.id && onDelete(alerte.id)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer"
              title="Supprimer"
            >
              <i className="ri-delete-bin-line text-xs" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function MesAlertes() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [alertes, setAlertes] = useState<AlerteCriteres[]>(loadLocalAlertes);
  const [showForm, setShowForm] = useState(false);
  const [editingAlerte, setEditingAlerte] = useState<AlerteCriteres | null>(null);
  const [saving, setSaving] = useState(false);

  // Sync from API if logged in
  const syncFromSupabase = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await alertesApi.getAll();
      const rows = data as { id: string; projetId: string; projetNom: string; types: string[]; email: string; active: boolean }[];
      if (rows && rows.length > 0) {
        const mapped: AlerteCriteres[] = rows.map((r) => ({
          id: r.id,
          projet_id: r.projetId,
          projet_nom: r.projetNom,
          types: r.types,
          email: r.email,
          active: r.active,
          canal: "email" as const,
        }));
        setAlertes(mapped);
        saveLocalAlertes(mapped);
      }
    } catch {
      // keep local state
    }
  }, [user]);

  useEffect(() => {
    syncFromSupabase();
  }, [syncFromSupabase]);

  const handleSave = async (form: AlerteCriteres) => {
    setSaving(true);
    const id = editingAlerte?.id ?? `alerte-${Date.now()}`;
    const updated = editingAlerte
      ? alertes.map((a) => (a.id === editingAlerte.id ? { ...form, id } : a))
      : [...alertes, { ...form, id }];

    setAlertes(updated);
    saveLocalAlertes(updated);

    if (user && form.projet_id) {
      try {
        if (editingAlerte?.id && !editingAlerte.id.startsWith("alerte-")) {
          await alertesApi.update(editingAlerte.id, { types: form.types as never, email: form.email, active: form.active });
        } else {
          await alertesApi.create({
            projetId: form.projet_id,
            projetNom: form.projet_nom ?? "",
            types: form.types,
            email: form.email,
          });
        }
      } catch (e) {
        console.warn("API sync error:", e);
      }
    }

    setSaving(false);
    setShowForm(false);
    setEditingAlerte(null);
    pushToast({
      type: "success",
      title: editingAlerte ? t("acq.alertes.toast.updated") : t("acq.alertes.toast.created"),
      body: `Vous serez notifié par ${form.canal === "both" ? "email et SMS" : form.canal} selon vos critères`,
    });
  };

  const handleToggle = (id: string) => {
    const updated = alertes.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
    setAlertes(updated);
    saveLocalAlertes(updated);
  };

  const handleDelete = (id: string) => {
    const updated = alertes.filter((a) => a.id !== id);
    setAlertes(updated);
    saveLocalAlertes(updated);
    pushToast({ type: "info", title: t("acq.alertes.toast.deleted"), body: t("acq.alertes.toast.deletedBody") });
  };

  const handleEdit = (a: AlerteCriteres) => {
    setEditingAlerte(a);
    setShowForm(true);
  };

  const activeCount = alertes.filter((a) => a.active).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("acq.alertes.title")}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {activeCount > 0
              ? `${activeCount} ${t("acq.alertes.activeCount")}`
              : t("acq.alertes.noAlerts")}
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setEditingAlerte(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-add-line" />
            {t("acq.alertes.newAlert")}
          </button>
        )}
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl">
        <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-amber-100 shrink-0">
          <i className="ri-information-line text-amber-600 text-sm" />
        </div>
        <div>
          <p className="text-xs font-semibold text-amber-800 mb-0.5">{t("acq.alertes.howTitle")}</p>
          <p className="text-xs text-amber-700 leading-relaxed">{t("acq.alertes.howDesc")}</p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <AlerteForm
          initial={editingAlerte ?? undefined}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingAlerte(null); }}
        />
      )}

      {saving && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="w-4 h-4 border-2 border-[#C9A227] border-t-transparent rounded-full animate-spin" />
          {t("acq.alertes.saving")}
        </div>
      )}

      {/* Alertes list */}
      {alertes.length === 0 && !showForm ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-amber-50 rounded-2xl">
            <i className="ri-notification-off-line text-amber-300 text-3xl" />
          </div>
          <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.alertes.empty.title")}</p>
          <p className="text-xs text-gray-300 mb-5">{t("acq.alertes.empty.desc")}</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap"
          >
            <i className="ri-add-line" /> {t("acq.alertes.empty.cta")}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {alertes.map((a) => (
            <AlerteCard
              key={a.id}
              alerte={a}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* CTA explore */}
      {alertes.length > 0 && (
        <div className="flex items-center justify-between p-4 bg-[#0A2342]/5 rounded-xl border border-[#0A2342]/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0A2342]/10">
              <i className="ri-search-line text-[#0A2342] text-sm" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0A2342]">{t("acq.alertes.cta.title")}</p>
              <p className="text-xs text-gray-400">{t("acq.alertes.cta.desc")}</p>
            </div>
          </div>
          <Link
            to="/promotions"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#C9A227] text-[#0A2342] font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap"
          >
            {t("acq.alertes.cta.btn")} <i className="ri-arrow-right-line" />
          </Link>
        </div>
      )}
    </div>
  );
}
