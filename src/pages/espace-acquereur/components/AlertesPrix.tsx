import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { projets, type Bien } from "@/mocks/projets";
import { usePushNotifications } from "@/hooks/usePushNotifications";

const ALERTES_PRIX_KEY = "immopromdz_alertes_prix";

interface AlertePrix {
  id: string;
  nom: string;
  budgetMax: number;
  superficieMin: number;
  typeBien: string;
  wilaya: string;
  dateCreation: string;
  active: boolean;
}

type BienMatch = Bien & { projetNom: string; projetId: string; wilaya: string; commune: string };

function getAlertes(): AlertePrix[] {
  try {
    const raw = localStorage.getItem(ALERTES_PRIX_KEY);
    if (!raw) {
      return [
        {
          id: "ap1",
          nom: "F3 budget 30M",
          budgetMax: 30_000_000,
          superficieMin: 80,
          typeBien: "F3",
          wilaya: "Alger",
          dateCreation: "15/03/2026",
          active: true,
        },
      ];
    }
    return JSON.parse(raw);
  } catch { return []; }
}

function saveAlertes(list: AlertePrix[]) {
  localStorage.setItem(ALERTES_PRIX_KEY, JSON.stringify(list));
}

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(0)} M DA`;
}

function matchBiens(alerte: AlertePrix): BienMatch[] {
  const result: BienMatch[] = [];
  for (const p of projets) {
    if (alerte.wilaya && p.wilaya !== alerte.wilaya) continue;
    for (const b of p.biens) {
      if (b.disponibilite !== "Disponible") continue;
      if (alerte.typeBien && alerte.typeBien !== "tous" && b.type !== alerte.typeBien) continue;
      if (b.prix > alerte.budgetMax) continue;
      if (b.superficie < alerte.superficieMin) continue;
      result.push({ ...b, projetNom: p.nom, projetId: p.id, wilaya: p.wilaya, commune: p.commune });
    }
  }
  return result.slice(0, 6);
}

const TYPES_BIEN = ["tous", "F1", "F2", "F3", "F4", "F5", "Duplex", "Villa", "Local"];
const WILAYAS = ["", "Alger", "Oran", "Constantine", "Annaba", "Tipaza", "Sétif", "Blida", "Tizi Ouzou"];

export default function AlertesPrix() {
  const { t } = useTranslation();
  const [alertes, setAlertes] = useState<AlertePrix[]>(getAlertes);
  const [showForm, setShowForm] = useState(false);
  const [selectedAlerte, setSelectedAlerte] = useState<AlertePrix | null>(null);
  const [form, setForm] = useState({
    nom: "",
    budgetMax: 30_000_000,
    superficieMin: 60,
    typeBien: "F3",
    wilaya: "Alger",
  });
  const [permissionAsked, setPermissionAsked] = useState(false);
  const [showPermBanner, setShowPermBanner] = useState(false);
  const lastMatchCountRef = useRef<Record<string, number>>({});
  const { requestPermission, sendNotification, permission } = usePushNotifications();

  useEffect(() => {
    saveAlertes(alertes);
  }, [alertes]);

  // Affiche le banner permission si pas encore autorisé
  useEffect(() => {
    if (permission === "default" && !permissionAsked) {
      setShowPermBanner(true);
    }
  }, [permission, permissionAsked]);

  const handleRequestPermission = useCallback(async () => {
    setPermissionAsked(true);
    setShowPermBanner(false);
    await requestPermission();
  }, [requestPermission]);

  // Vérifie les alertes actives et envoie des notifs si de nouveaux biens correspondent
  useEffect(() => {
    if (permission !== "granted") return;
    const activeAlertes = alertes.filter((a) => a.active);
    activeAlertes.forEach((alerte) => {
      const biens = matchBiens(alerte);
      const prev = lastMatchCountRef.current[alerte.id] ?? -1;
      if (prev === -1) {
        // première vérification, juste stocker le count
        lastMatchCountRef.current[alerte.id] = biens.length;
        return;
      }
      if (biens.length > prev) {
        const diff = biens.length - prev;
        sendNotification(
          "reservation",
          `Alerte prix : ${alerte.nom}`,
          `${diff} nouveau${diff > 1 ? "x" : ""} bien${diff > 1 ? "s" : ""} disponible${diff > 1 ? "s" : ""} dans votre budget (${formatDZD(alerte.budgetMax)}) !`
        );
      }
      lastMatchCountRef.current[alerte.id] = biens.length;
    });
  }, [alertes, permission, sendNotification]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const nouvelle: AlertePrix = {
      id: `ap-${Date.now()}`,
      ...form,
      dateCreation: new Date().toLocaleDateString("fr-DZ"),
      active: true,
    };
    const updated = [nouvelle, ...alertes];
    setAlertes(updated);
    setShowForm(false);
    setForm({ nom: "", budgetMax: 30_000_000, superficieMin: 60, typeBien: "F3", wilaya: "Alger" });
    setSelectedAlerte(nouvelle);
  };

  const toggleActive = (id: string) => {
    setAlertes((prev) => prev.map((a) => a.id === id ? { ...a, active: !a.active } : a));
  };

  const deleteAlerte = (id: string) => {
    setAlertes((prev) => prev.filter((a) => a.id !== id));
    if (selectedAlerte?.id === id) setSelectedAlerte(null);
  };

  const biensTrouves = selectedAlerte ? matchBiens(selectedAlerte) : [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-price-tag-3-line text-[#C9A227]" />
            {t("acq.alertesPrix.title")}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("acq.alertesPrix.subtitle")}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line" />
          {t("acq.alertesPrix.new")}
        </button>
      </div>

      {/* Formulaire de création */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#C9A227]/30 p-6">
          <div className="flex items-center justify-between mb-5">
            <h4 className="font-bold text-[#0A2342] text-sm">{t("acq.alertesPrix.form.title")}</h4>
            <button onClick={() => setShowForm(false)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
              <i className="ri-close-line text-gray-400" />
            </button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.alertesPrix.form.name")}</label>
              <input
                type="text"
                value={form.nom}
                onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
                placeholder={t("acq.alertesPrix.form.namePlaceholder")}
                required
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  {t("acq.alertesPrix.form.budget")}
                  <span className="ml-1 font-normal text-[#C9A227]">{formatDZD(form.budgetMax)}</span>
                </label>
                <input
                  type="range"
                  min={5_000_000}
                  max={100_000_000}
                  step={1_000_000}
                  value={form.budgetMax}
                  onChange={(e) => setForm((f) => ({ ...f, budgetMax: Number(e.target.value) }))}
                  className="w-full h-2 rounded-full accent-[#C9A227] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-300 mt-1">
                  <span>5 M</span><span>100 M</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  {t("acq.alertesPrix.form.superficie")}
                  <span className="ml-1 font-normal text-[#C9A227]">{form.superficieMin} m²</span>
                </label>
                <input
                  type="range"
                  min={20}
                  max={300}
                  step={10}
                  value={form.superficieMin}
                  onChange={(e) => setForm((f) => ({ ...f, superficieMin: Number(e.target.value) }))}
                  className="w-full h-2 rounded-full accent-[#C9A227] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-300 mt-1">
                  <span>20 m²</span><span>300 m²</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.alertesPrix.form.typeBien")}</label>
                <select
                  value={form.typeBien}
                  onChange={(e) => setForm((f) => ({ ...f, typeBien: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  {TYPES_BIEN.map((tp) => (
                    <option key={tp} value={tp}>{tp === "tous" ? t("acq.alertesPrix.form.allTypes") : tp}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("acq.alertesPrix.form.wilaya")}</label>
                <select
                  value={form.wilaya}
                  onChange={(e) => setForm((f) => ({ ...f, wilaya: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#C9A227] cursor-pointer"
                >
                  <option value="">{t("acq.alertesPrix.form.allWilayas")}</option>
                  {WILAYAS.filter(Boolean).map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Aperçu correspondances */}
            {form.nom && (
              <div className="p-3 bg-[#0A2342]/5 rounded-xl">
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <i className="ri-search-line text-[#C9A227]" />
                  {t("acq.alertesPrix.form.preview")}{" "}
                  <strong className="text-[#0A2342]">
                    {matchBiens({ ...form, id: "preview", dateCreation: "", active: true }).length}
                  </strong>{" "}
                  {t("acq.alertesPrix.form.previewMatch")}
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("acq.alertesPrix.form.cancel")}
              </button>
              <button
                type="submit"
                disabled={!form.nom.trim()}
                className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
              >
                <i className="ri-notification-line mr-1" />
                {t("acq.alertesPrix.form.create")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des alertes */}
      {alertes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 bg-gray-50 rounded-2xl">
            <i className="ri-price-tag-3-line text-gray-300 text-3xl" />
          </div>
          <p className="text-sm font-semibold text-gray-400 mb-1">{t("acq.alertesPrix.empty.title")}</p>
          <p className="text-xs text-gray-300 mb-4">{t("acq.alertesPrix.empty.desc")}</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A227] text-[#0A2342] font-bold rounded-xl text-sm cursor-pointer whitespace-nowrap hover:bg-[#b8911e] transition-colors"
          >
            <i className="ri-add-line" /> {t("acq.alertesPrix.empty.cta")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {alertes.map((alerte) => {
            const matches = matchBiens(alerte);
            const isSelected = selectedAlerte?.id === alerte.id;
            return (
              <div
                key={alerte.id}
                onClick={() => setSelectedAlerte(isSelected ? null : alerte)}
                className={`bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all ${
                  isSelected ? "border-[#C9A227] ring-2 ring-[#C9A227]/20" : "border-gray-100 hover:border-[#C9A227]/40"
                } ${!alerte.active ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{alerte.nom}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{t("acq.alertesPrix.createdOn")} {alerte.dateCreation}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleActive(alerte.id)}
                      className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${alerte.active ? "bg-[#C9A227]" : "bg-gray-200"}`}
                      title={alerte.active ? t("acq.alertesPrix.deactivate") : t("acq.alertesPrix.activate")}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${alerte.active ? "translate-x-4" : "translate-x-0.5"}`} />
                    </button>
                    <button
                      onClick={() => deleteAlerte(alerte.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line text-sm" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { icon: "ri-money-dollar-circle-line", label: t("acq.alertesPrix.budgetMax"), val: formatDZD(alerte.budgetMax) },
                    { icon: "ri-ruler-2-line", label: t("acq.alertesPrix.superficieMin"), val: `${alerte.superficieMin} m²` },
                    { icon: "ri-home-4-line", label: t("acq.alertesPrix.type"), val: alerte.typeBien === "tous" ? t("acq.alertesPrix.allTypes") : alerte.typeBien },
                    { icon: "ri-map-pin-line", label: t("acq.alertesPrix.wilaya"), val: alerte.wilaya || t("acq.alertesPrix.allWilayas") },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 bg-gray-50 rounded-lg px-2.5 py-2">
                      <div className="w-4 h-4 flex items-center justify-center shrink-0">
                        <i className={`${item.icon} text-[#C9A227] text-xs`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-gray-400 uppercase tracking-wide">{item.label}</p>
                        <p className="text-xs font-bold text-[#0A2342] truncate">{item.val}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={`flex items-center justify-between text-xs font-semibold rounded-lg px-3 py-2 ${matches.length > 0 ? "bg-emerald-50 text-emerald-700" : "bg-gray-50 text-gray-400"}`}>
                  <span className="flex items-center gap-1.5">
                    <i className={matches.length > 0 ? "ri-home-heart-line" : "ri-search-line"} />
                    {matches.length > 0 ? `${matches.length} ${t("acq.alertesPrix.matchCount")}` : t("acq.alertesPrix.noMatch")}
                  </span>
                  {matches.length > 0 && <i className="ri-arrow-down-s-line" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Résultats de l'alerte sélectionnée */}
      {selectedAlerte && biensTrouves.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-emerald-50/50">
            <div>
              <h4 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-home-heart-line text-emerald-600" />
                {t("acq.alertesPrix.resultsTitle")} « {selectedAlerte.nom} »
              </h4>
              <p className="text-xs text-emerald-600 mt-0.5">{biensTrouves.length} {t("acq.alertesPrix.resultsDesc")}</p>
            </div>
            <button onClick={() => setSelectedAlerte(null)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-100 cursor-pointer transition-colors">
              <i className="ri-close-line text-gray-400" />
            </button>
          </div>

          <div className="divide-y divide-gray-50">
            {biensTrouves.map((b) => (
              <div key={b.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/5 shrink-0">
                  <i className="ri-home-4-line text-[#0A2342]/30 text-lg" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#0A2342]">
                    {b.type}
                    <span className="ml-2 text-xs font-normal text-gray-400 font-mono">{b.reference}</span>
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {b.projetNom} · {b.commune}, {b.wilaya}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500">{b.superficie} m²</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">{b.etage === 0 ? t("acq.alertesPrix.groundFloor") : `${t("acq.alertesPrix.floor")} ${b.etage}`}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-[#C9A227]">{formatDZD(b.prix)}</p>
                  <p className="text-[10px] text-gray-400">{Math.round(b.prix / b.superficie).toLocaleString()} DA/m²</p>
                </div>
                <Link
                  to={`/projet/${b.projetId}`}
                  className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-[#0A2342] text-white hover:bg-[#0d2d54] transition-colors cursor-pointer"
                  title={t("acq.alertesPrix.viewProject")}
                >
                  <i className="ri-arrow-right-line text-sm" />
                </Link>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/40">
            <Link
              to={`/recherche?prixMax=${selectedAlerte.budgetMax}&pieces=${selectedAlerte.typeBien !== "tous" ? selectedAlerte.typeBien : ""}&wilaya=${selectedAlerte.wilaya}&supMin=${selectedAlerte.superficieMin}`}
              className="text-xs text-[#C9A227] font-semibold hover:underline flex items-center gap-1"
            >
              <i className="ri-search-line" /> {t("acq.alertesPrix.seeAll")}
            </Link>
          </div>
        </div>
      )}

      {/* Banner permission notifications */}
      {showPermBanner && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-amber-100 shrink-0">
            <i className="ri-notification-3-line text-amber-600 text-base" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-amber-800">{t("acq.alertesPrix.pushBanner.title")}</p>
            <p className="text-xs text-amber-600 mt-0.5 leading-relaxed">{t("acq.alertesPrix.pushBanner.desc")}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPermBanner(false)}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-amber-400 text-sm" />
            </button>
            <button
              onClick={handleRequestPermission}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-notification-line" />
              {t("acq.alertesPrix.pushBanner.activate")}
            </button>
          </div>
        </div>
      )}

      {/* Statut permission active */}
      {permission === "granted" && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 border border-emerald-100 rounded-xl">
          <div className="w-5 h-5 flex items-center justify-center shrink-0">
            <i className="ri-notification-badge-line text-emerald-600 text-sm" />
          </div>
          <p className="text-xs text-emerald-700 font-semibold">{t("acq.alertesPrix.pushGranted")}</p>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-auto shrink-0" />
        </div>
      )}

      {/* Statut permission refusée */}
      {permission === "denied" && (
        <div className="flex items-start gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl">
          <div className="w-5 h-5 flex items-center justify-center shrink-0">
            <i className="ri-notification-off-line text-gray-400 text-sm" />
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{t("acq.alertesPrix.pushDenied")}</p>
        </div>
      )}

      {/* Info box */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/5 rounded-xl">
        <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
          <i className="ri-information-line text-[#0A2342] text-sm" />
        </div>
        <div className="text-xs text-gray-500 leading-relaxed">{t("acq.alertesPrix.info")}</div>
      </div>
    </div>
  );
}
