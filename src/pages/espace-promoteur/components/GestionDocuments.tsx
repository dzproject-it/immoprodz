import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { projets } from "@/mocks/projets";

interface Document {
  id: string;
  nom: string;
  type: "Plan" | "Brochure" | "Légal" | "Technique" | "Photo";
  projet: string;
  taille: string;
  date: string;
  ext: string;
}

const TYPE_CFG: Record<Document["type"], { bg: string; text: string; icon: string }> = {
  Plan: { bg: "bg-indigo-50", text: "text-indigo-600", icon: "ri-layout-line" },
  Brochure: { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", icon: "ri-file-pdf-line" },
  Légal: { bg: "bg-rose-50", text: "text-rose-600", icon: "ri-scales-line" },
  Technique: { bg: "bg-emerald-50", text: "text-emerald-600", icon: "ri-tools-line" },
  Photo: { bg: "bg-sky-50", text: "text-sky-500", icon: "ri-image-line" },
};

const EXT_COLORS: Record<string, string> = {
  pdf: "bg-rose-500",
  docx: "bg-indigo-500",
  xlsx: "bg-emerald-500",
  dwg: "bg-amber-500",
  jpg: "bg-sky-400",
  png: "bg-sky-400",
  zip: "bg-gray-500",
};

const MOCK_DOCS: Document[] = [
  { id: "D001", nom: "Plan masse RDC — Jasmin", type: "Plan", projet: "Résidence Les Jasmin", taille: "4.2 Mo", date: "2025-03-10", ext: "dwg" },
  { id: "D002", nom: "Brochure commerciale 2025", type: "Brochure", projet: "Résidence Les Jasmin", taille: "8.7 Mo", date: "2025-02-28", ext: "pdf" },
  { id: "D003", nom: "Permis de construire", type: "Légal", projet: "Résidence Les Jasmin", taille: "1.2 Mo", date: "2024-11-15", ext: "pdf" },
  { id: "D004", nom: "Cahier des charges techniques", type: "Technique", projet: "Cité El Amal", taille: "3.5 Mo", date: "2025-01-20", ext: "docx" },
  { id: "D005", nom: "Plan étages 3 à 6", type: "Plan", projet: "Cité El Amal", taille: "6.1 Mo", date: "2025-03-05", ext: "dwg" },
  { id: "D006", nom: "Contrat de réservation type", type: "Légal", projet: "Les Terrasses de Constantine", taille: "0.9 Mo", date: "2025-02-01", ext: "docx" },
  { id: "D007", nom: "Photos chantier — Avril 2025", type: "Photo", projet: "Les Terrasses de Constantine", taille: "45 Mo", date: "2025-04-15", ext: "zip" },
  { id: "D008", nom: "Tableau de financement LPA", type: "Légal", projet: "Cité El Amal", taille: "0.4 Mo", date: "2025-01-10", ext: "xlsx" },
  { id: "D009", nom: "Brochure Tour Business Sétif", type: "Brochure", projet: "Tour Business Center Sétif", taille: "12.3 Mo", date: "2025-04-01", ext: "pdf" },
  { id: "D010", nom: "Attestation conformité structure", type: "Technique", projet: "Résidence Annaba Bay", taille: "0.7 Mo", date: "2025-03-22", ext: "pdf" },
];

export default function GestionDocuments() {
  const { t } = useTranslation();
  const [docs, setDocs] = useState<Document[]>(MOCK_DOCS);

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
  const [filterProjet, setFilterProjet] = useState("Tous");
  const [filterType, setFilterType] = useState<"Tous" | Document["type"]>("Tous");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newDoc, setNewDoc] = useState({ nom: "", type: "Plan" as Document["type"], projet: projets[0].nom });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const projetList = ["Tous", ...projets.map((p) => p.nom)];
  const types: Array<"Tous" | Document["type"]> = ["Tous", "Plan", "Brochure", "Légal", "Technique", "Photo"];

  const filtered = docs.filter((d) => {
    const matchProjet = filterProjet === "Tous" || d.projet === filterProjet;
    const matchType = filterType === "Tous" || d.type === filterType;
    const matchSearch = !search || d.nom.toLowerCase().includes(search.toLowerCase());
    return matchProjet && matchType && matchSearch;
  });

  const handleUpload = () => {
    if (!newDoc.nom.trim()) return;
    setUploading(true);
    setTimeout(() => {
      const doc: Document = {
        id: `D${String(docs.length + 1).padStart(3, "0")}`,
        nom: newDoc.nom,
        type: newDoc.type,
        projet: newDoc.projet,
        taille: "1.0 Mo",
        date: new Date().toISOString().split("T")[0],
        ext: newDoc.type === "Plan" ? "dwg" : newDoc.type === "Photo" ? "jpg" : "pdf",
      };
      setDocs((prev) => [doc, ...prev]);
      setUploading(false);
      setUploadSuccess(true);
      setShowUploadModal(false);
      setNewDoc({ nom: "", type: "Plan", projet: projets[0].nom });
      setTimeout(() => setUploadSuccess(false), 3000);
    }, 1200);
  };

  const handleDelete = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {t("promo.docs.title")}
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{docs.length} {t("promo.docs.total")}</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-upload-cloud-2-line" />
          {t("promo.docs.add")}
        </button>
      </div>

      {uploadSuccess && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 reveal">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-emerald-100 shrink-0">
            <i className="ri-check-double-line text-emerald-600" />
          </div>
          <p className="text-sm font-semibold text-emerald-700">{t("promo.docs.addedSuccess")}</p>
        </div>
      )}

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-3 reveal delay-100">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center">
            <i className="ri-search-line text-gray-400 text-sm" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("promo.docs.search")}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10 transition-all"
          />
        </div>

        {/* Projet filter */}
        <select
          value={filterProjet}
          onChange={(e) => setFilterProjet(e.target.value)}
          className="px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
        >
          {projetList.map((p) => (
            <option key={p} value={p}>{p === "Tous" ? t("promo.docs.allProjects") : p}</option>
          ))}
        </select>
      </div>

      {/* Type filter pills */}
      <div className="flex gap-2 flex-wrap reveal delay-200">
        {types.map((tp) => (
          <button
            key={tp}
            onClick={() => setFilterType(tp)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              filterType === tp
                ? "bg-[#0A2342] text-white"
                : "bg-white border border-gray-200 text-gray-500 hover:border-[#0A2342]/30"
            }`}
          >
            {tp !== "Tous" && <i className={`${TYPE_CFG[tp as Document["type"]].icon} text-xs`} />}
            {tp === "Tous" ? t("promo.docs.allTypes") : tp}
            {tp !== "Tous" && (
              <span className="opacity-60">{docs.filter((d) => d.type === tp).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Docs grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center reveal">
          <div className="w-14 h-14 flex items-center justify-center rounded-full bg-gray-100 mb-3">
            <i className="ri-folder-open-line text-2xl text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">{t("promo.docs.notFound")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => {
            const typeCfg = TYPE_CFG[doc.type];
            const extColor = EXT_COLORS[doc.ext] ?? "bg-gray-400";
            return (
              <div
                key={doc.id}
                className="bg-white rounded-xl border border-gray-100 p-4 hover:border-gray-200 transition-all group reveal"
              >
                {/* Top */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className={`w-10 h-12 ${extColor} rounded-lg flex items-center justify-center`}>
                        <i className="ri-file-line text-white text-lg" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-white border border-gray-100 rounded px-1 py-0.5">
                        <span className="text-[9px] font-bold text-gray-500 uppercase">{doc.ext}</span>
                      </div>
                    </div>
                    <div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeCfg.bg} ${typeCfg.text}`}>
                        <i className={`${typeCfg.icon} mr-1`} />{doc.type}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteId(doc.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                  >
                    <i className="ri-delete-bin-line text-sm" />
                  </button>
                </div>

                {/* Name */}
                <p className="text-sm font-semibold text-[#0A2342] leading-snug line-clamp-2 mb-1">{doc.nom}</p>

                {/* Meta */}
                <div className="flex items-center gap-1 mb-3">
                  <i className="ri-building-2-line text-xs text-gray-300" />
                  <p className="text-xs text-gray-400 truncate">{doc.projet}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{doc.taille}</span>
                    <span className="text-xs text-gray-400">{doc.date}</span>
                  </div>
                  <button className="flex items-center gap-1 text-xs font-semibold text-[#C9A227] hover:text-[#b8911e] transition-colors cursor-pointer">
                    <i className="ri-download-2-line" />
                    {t("promo.docs.download")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 reveal delay-100">
        {(["Plan", "Brochure", "Légal", "Technique", "Photo"] as Document["type"][]).map((tp) => {
          const count = docs.filter((d) => d.type === tp).length;
          const cfg = TYPE_CFG[tp];
          return (
            <div key={tp} className={`${cfg.bg} rounded-xl p-3 flex items-center gap-2.5 cursor-pointer`}
              onClick={() => setFilterType(filterType === tp ? "Tous" : tp)}
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/70">
                <i className={`${cfg.icon} ${cfg.text} text-sm`} />
              </div>
              <div>
                <p className={`text-lg font-bold ${cfg.text}`}>{count}</p>
                <p className={`text-xs ${cfg.text} opacity-70`}>{tp}s</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.35)" }}>
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 overflow-hidden" style={{ boxShadow: "0 8px 40px rgba(10,35,66,0.18)" }}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#0A2342]/10">
                  <i className="ri-upload-cloud-2-line text-[#0A2342] text-base" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0A2342] text-sm" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {t("promo.docs.add")}
                  </h3>
                  <p className="text-xs text-gray-400">PDF, DOCX, DWG, XLSX, ZIP, JPG</p>
                </div>
              </div>
              <button onClick={() => setShowUploadModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Drop zone */}
              <div
                className="border-2 border-dashed border-[#C9A227]/30 rounded-xl p-8 text-center cursor-pointer hover:border-[#C9A227]/60 hover:bg-[#C9A227]/5 transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#C9A227]/10 mx-auto mb-3">
                  <i className="ri-upload-cloud-2-line text-xl text-[#C9A227]" />
                </div>
                <p className="text-sm font-semibold text-[#0A2342]">{t("promo.docs.clickToChoose")}</p>
                <p className="text-xs text-gray-400 mt-1">{t("promo.docs.maxSize")}</p>
                <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.docx,.dwg,.xlsx,.zip,.jpg,.png" />
              </div>

              {/* Fields */}
              <div>
                <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("promo.docs.docName")} *</label>
                <input
                  type="text"
                  value={newDoc.nom}
                  onChange={(e) => setNewDoc((v) => ({ ...v, nom: e.target.value }))}
                  placeholder={t("promo.docs.docNamePlaceholder")}
                  className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] placeholder:text-gray-300 focus:outline-none focus:border-[#C9A227] transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("promo.docs.type")}</label>
                  <select
                    value={newDoc.type}
                    onChange={(e) => setNewDoc((v) => ({ ...v, type: e.target.value as Document["type"] }))}
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
                  >
                    {(["Plan", "Brochure", "Légal", "Technique", "Photo"] as const).map((tp) => (
                      <option key={tp} value={tp}>{tp}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A2342] mb-1.5 uppercase tracking-wider">{t("promo.docs.project")}</label>
                  <select
                    value={newDoc.projet}
                    onChange={(e) => setNewDoc((v) => ({ ...v, projet: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-lg text-sm text-[#0A2342] focus:outline-none focus:border-[#C9A227] cursor-pointer"
                  >
                    {projets.map((p) => (
                      <option key={p.id} value={p.nom}>{p.nom}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t("promo.docs.cancel")}
              </button>
              <button
                onClick={handleUpload}
                disabled={!newDoc.nom.trim() || uploading}
                className="flex-1 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] disabled:opacity-40 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <><i className="ri-loader-4-line animate-spin" /> {t("promo.docs.uploading")}</>
                ) : (
                  <><i className="ri-upload-cloud-2-line" /> {t("promo.docs.addBtn")}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(10,35,66,0.35)" }}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4 text-center" style={{ boxShadow: "0 8px 40px rgba(10,35,66,0.18)" }}>
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-50 mx-auto mb-3">
              <i className="ri-delete-bin-line text-xl text-red-500" />
            </div>
            <h3 className="font-bold text-[#0A2342] mb-1.5">{t("promo.docs.deleteConfirm.title")}</h3>
            <p className="text-sm text-gray-500 mb-5">{t("promo.docs.deleteConfirm.desc")}</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer whitespace-nowrap">
                {t("promo.docs.deleteConfirm.cancel")}
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-lg cursor-pointer whitespace-nowrap">
                {t("promo.docs.deleteConfirm.confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
