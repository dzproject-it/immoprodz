import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { projets as initialProjets, type Bien, type Projet } from "@/mocks/projets";
import BienFormModal from "./BienFormModal";

function exportBiensCSV(biens: (Bien & { projetNom: string; projetWilaya: string })[]) {
  const headers = ["Référence", "Projet", "Wilaya", "Type", "Étage", "Superficie (m²)", "Prix (DA)", "Prix (M DA)", "Disponibilité"];
  const rows = biens.map((b) => [
    b.reference, b.projetNom, b.projetWilaya, b.type,
    b.etage === 0 ? "RDC" : `Étage ${b.etage}`,
    b.superficie.toString(), b.prix.toString(),
    (b.prix / 1_000_000).toFixed(2),
    b.disponibilite,
  ]);
  const csv = "data:text/csv;charset=utf-8," + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csv));
  link.setAttribute("download", `biens_immotec_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportBiensPDF(biens: (Bien & { projetNom: string; projetWilaya: string })[]) {
  const printWin = window.open("", "_blank", "width=900,height=700");
  if (!printWin) return;
  const rows = biens.map((b) => `
    <tr>
      <td>${b.reference}</td>
      <td>${b.projetNom}</td>
      <td>${b.projetWilaya}</td>
      <td>${b.type}</td>
      <td>${b.etage === 0 ? "RDC" : `Ét. ${b.etage}`}</td>
      <td>${b.superficie} m²</td>
      <td>${(b.prix / 1_000_000).toFixed(2)} M DA</td>
      <td style="color:${b.disponibilite === "Disponible" ? "#059669" : b.disponibilite === "Réservé" ? "#d97706" : "#9ca3af"}">${b.disponibilite}</td>
    </tr>`).join("");
  printWin.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Biens ImmoPromDZ</title>
  <style>body{font-family:Arial,sans-serif;font-size:12px;padding:20px}h1{color:#0A2342;font-size:18px;margin-bottom:4px}p{color:#888;margin-bottom:16px}table{width:100%;border-collapse:collapse}th{background:#0A2342;color:#fff;padding:8px 10px;text-align:left;font-size:11px}td{padding:7px 10px;border-bottom:1px solid #f0f0f0}tr:nth-child(even){background:#fafafa}.footer{margin-top:20px;color:#bbb;font-size:10px}</style></head>
  <body><h1>Tableau des biens — ImmoPromDZ</h1><p>Exporté le ${new Date().toLocaleDateString("fr-DZ")} · ${biens.length} bien(s)</p>
  <table><thead><tr><th>Référence</th><th>Projet</th><th>Wilaya</th><th>Type</th><th>Étage</th><th>Superficie</th><th>Prix</th><th>Disponibilité</th></tr></thead>
  <tbody>${rows}</tbody></table>
  <div class="footer">ImmoPromDZ — Document généré automatiquement</div>
  <script>window.onload=function(){window.print();window.close();}<\/script></body></html>`);
  printWin.document.close();
}

const disponibiliteConfig: Record<Bien["disponibilite"], { bg: string; text: string }> = {
  Disponible: { bg: "bg-emerald-50", text: "text-emerald-700" },
  Réservé: { bg: "bg-amber-50", text: "text-amber-700" },
  Vendu: { bg: "bg-gray-100", text: "text-gray-500" },
};

function formatDZD(n: number) {
  return `${(n / 1_000_000).toFixed(2)} M DA`;
}

type BienEtendu = Bien & { projetNom: string; projetWilaya: string; projetId: string };

export default function GestionBiens() {
  const { t } = useTranslation();
  const [projetsData, setProjetsData] = useState<Projet[]>(initialProjets);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const [projetFilter, setProjetFilter] = useState("Tous");
  const [dispoFilter, setDispoFilter] = useState<"Tous" | Bien["disponibilite"]>("Tous");
  const [sortField, setSortField] = useState<"prix" | "superficie" | "reference" | "">("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [showModal, setShowModal] = useState(false);
  const [editingBien, setEditingBien] = useState<BienEtendu | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const allBiens: BienEtendu[] = projetsData.flatMap((p) =>
    p.biens.map((b) => ({ ...b, projetNom: p.nom, projetWilaya: p.wilaya, projetId: p.id }))
  );

  let filtered = allBiens.filter((b) => {
    const matchProjet = projetFilter === "Tous" || b.projetNom === projetFilter;
    const matchDispo = dispoFilter === "Tous" || b.disponibilite === dispoFilter;
    return matchProjet && matchDispo;
  });

  if (sortField) {
    filtered = [...filtered].sort((a, b) => {
      const va = a[sortField];
      const vb = b[sortField];
      if (typeof va === "number" && typeof vb === "number") {
        return sortDir === "asc" ? va - vb : vb - va;
      }
      return sortDir === "asc"
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }

  const handleSort = (field: "prix" | "superficie" | "reference") => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const handleSave = (bien: Bien, projetId: string) => {
    setProjetsData((prev) =>
      prev.map((p) => {
        if (p.id !== projetId) return p;
        const exists = p.biens.some((b) => b.id === bien.id);
        return {
          ...p,
          biens: exists
            ? p.biens.map((b) => (b.id === bien.id ? bien : b))
            : [...p.biens, bien],
        };
      })
    );
    showToast(editingBien ? t("promo.biens.toast.updated") : t("promo.biens.toast.added"));
    setEditingBien(null);
  };

  const handleDelete = (b: BienEtendu) => {
    setProjetsData((prev) =>
      prev.map((p) =>
        p.id === b.projetId
          ? { ...p, biens: p.biens.filter((x) => x.id !== b.id) }
          : p
      )
    );
    setDeletingId(null);
    showToast("Bien supprimé", "error");
  };

  const SortIcon = ({ field }: { field: string }) => (
    sortField === field
      ? <i className={sortDir === "asc" ? "ri-arrow-up-s-line text-[#C9A227]" : "ri-arrow-down-s-line text-[#C9A227]"} />
      : <i className="ri-arrow-up-down-line text-gray-300" />
  );

  return (
    <div className="space-y-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 ${toast.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
          <i className={toast.type === "success" ? "ri-checkbox-circle-line" : "ri-delete-bin-line"} />
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">{t("promo.biens.title")}</h2>
          <p className="text-gray-500 text-sm mt-1">{allBiens.length} {t("promo.biens.total")} · {allBiens.filter(b => b.disponibilite === "Disponible").length} {t("promo.biens.available")}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => exportBiensCSV(filtered as (Bien & { projetNom: string; projetWilaya: string })[])}
            className="flex items-center gap-2 px-4 py-2.5 border border-[#C9A227]/40 bg-[#C9A227]/5 text-[#C9A227] rounded-xl text-sm font-semibold hover:bg-[#C9A227]/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-excel-line" />
            Excel
          </button>
          <button
            onClick={() => exportBiensPDF(filtered as (Bien & { projetNom: string; projetWilaya: string })[])}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-pdf-line" />
            PDF
          </button>
          <button
            onClick={() => { setEditingBien(null); setShowModal(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-semibold hover:bg-[#0d2d54] transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-add-line" />
            {t("promo.biens.add")}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 reveal delay-100">
        {(["Disponible", "Réservé", "Vendu"] as Bien["disponibilite"][]).map((d) => (
          <button
            key={d}
            onClick={() => setDispoFilter((prev) => prev === d ? "Tous" : d)}
            className={`rounded-xl p-4 border text-center transition-all cursor-pointer ${dispoFilter === d ? "border-[#C9A227] bg-[#C9A227]/5" : "bg-white border-gray-100 hover:border-gray-200"}`}
          >
            <p className={`text-2xl font-bold ${d === "Disponible" ? "text-emerald-600" : d === "Réservé" ? "text-amber-600" : "text-gray-500"}`}>
              {allBiens.filter((b) => b.disponibilite === d).length}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {d === "Disponible" ? t("promo.biens.dispo.available") : d === "Réservé" ? t("promo.biens.dispo.reserved") : t("promo.biens.dispo.sold")}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center reveal delay-200">
        <div className="flex gap-2 items-center text-sm">
          <span className="text-gray-400 text-xs">{t("promo.biens.filter.project")} :</span>
          <select
            value={projetFilter}
            onChange={(e) => setProjetFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-[#C9A227] focus:outline-none cursor-pointer"
          >
            <option value="Tous">{t("promo.biens.filter.allProjects")}</option>
            {projetsData.map((p) => <option key={p.id} value={p.nom}>{p.nom}</option>)}
          </select>
        </div>
        {sortField && (
          <button
            onClick={() => { setSortField(""); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A227]/10 text-[#C9A227] text-xs font-semibold cursor-pointer"
          >
            <i className="ri-filter-3-line" />
            {t("promo.biens.filter.active")} : {sortField}
            <i className="ri-close-line" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden reveal delay-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F5F5F5] border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <button onClick={() => handleSort("reference")} className="flex items-center gap-1 cursor-pointer hover:text-[#0A2342] whitespace-nowrap">
                    {t("promo.biens.col.ref")} <SortIcon field="reference" />
                  </button>
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("promo.biens.col.project")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("promo.biens.col.type")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("promo.biens.col.floor")}</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <button onClick={() => handleSort("superficie")} className="flex items-center gap-1 cursor-pointer hover:text-[#0A2342] whitespace-nowrap">
                    {t("promo.biens.col.area")} <SortIcon field="superficie" />
                  </button>
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <button onClick={() => handleSort("prix")} className="flex items-center gap-1 cursor-pointer hover:text-[#0A2342] whitespace-nowrap">
                    {t("promo.biens.col.price")} <SortIcon field="prix" />
                  </button>
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t("promo.biens.col.status")}</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-gray-400 text-sm">
                    {t("promo.biens.empty")}
                  </td>
                </tr>
              )}
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 text-xs font-mono font-semibold text-[#0A2342]">{b.reference}</td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-gray-700">{b.projetNom}</p>
                    <p className="text-xs text-gray-400">{b.projetWilaya}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-[#0A2342]/8 text-[#0A2342] font-medium">{b.type}</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{b.etage === 0 ? t("promo.biens.groundFloor") : `${t("promo.biens.floor")} ${b.etage}`}</td>
                  <td className="py-3 px-4 text-sm font-medium text-[#0A2342]">{b.superficie} m²</td>
                  <td className="py-3 px-4 text-sm font-bold text-[#0A2342]">{formatDZD(b.prix)}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${disponibiliteConfig[b.disponibilite].bg} ${disponibiliteConfig[b.disponibilite].text}`}>
                      {b.disponibilite === "Disponible" ? t("promo.biens.dispo.available") : b.disponibilite === "Réservé" ? t("promo.biens.dispo.reserved") : t("promo.biens.dispo.sold")}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      <button
                        onClick={() => { setEditingBien(b); setShowModal(true); }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#0A2342]/5 text-gray-400 hover:text-[#0A2342] transition-colors cursor-pointer"
                        title={t("promo.biens.edit")}
                      >
                        <i className="ri-pencil-line text-sm" />
                      </button>
                      <button
                        onClick={() => setDeletingId(b.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-rose-50 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                        title={t("promo.biens.delete")}
                      >
                        <i className="ri-delete-bin-line text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirm */}
      {deletingId && (() => {
        const bien = allBiens.find((b) => b.id === deletingId);
        if (!bien) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/30" onClick={() => setDeletingId(null)} />
            <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm">
              <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-rose-50 mx-auto mb-4">
                <i className="ri-delete-bin-2-line text-rose-500 text-xl" />
              </div>
              <h3 className="text-base font-bold text-[#0A2342] text-center mb-1">{t("promo.biens.deleteConfirm.title")}</h3>
              <p className="text-sm text-gray-500 text-center mb-5">
                <span className="font-semibold">{bien.reference}</span> — {bien.type} {bien.superficie} m² {t("promo.biens.deleteConfirm.desc")}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setDeletingId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 cursor-pointer hover:bg-gray-50 whitespace-nowrap">{t("promo.biens.deleteConfirm.cancel")}</button>
                <button onClick={() => handleDelete(bien)} className="flex-1 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-semibold cursor-pointer hover:bg-rose-600 whitespace-nowrap">{t("promo.biens.deleteConfirm.confirm")}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Form modal */}
      {showModal && (
        <BienFormModal
          bien={editingBien ?? undefined}
          onClose={() => { setShowModal(false); setEditingBien(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
