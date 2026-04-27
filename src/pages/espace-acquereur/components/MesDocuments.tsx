import { useState, useRef } from "react";

type DocStatut = "valide" | "en_attente" | "expire" | "manquant";

interface Document {
  id: string;
  categorie: string;
  nom: string;
  description: string;
  requis: boolean;
  statut: DocStatut;
  fichier?: { nom: string; taille: string; date: string; type: string };
}

const STATUT_CFG: Record<DocStatut, { label: string; bg: string; text: string; icon: string; dot: string }> = {
  valide: { label: "Validé", bg: "bg-emerald-50", text: "text-emerald-700", icon: "ri-check-double-line", dot: "bg-emerald-500" },
  en_attente: { label: "En attente", bg: "bg-amber-50", text: "text-amber-700", icon: "ri-time-line", dot: "bg-amber-400" },
  expire: { label: "Expiré", bg: "bg-rose-50", text: "text-rose-600", icon: "ri-error-warning-line", dot: "bg-rose-500" },
  manquant: { label: "À fournir", bg: "bg-gray-50", text: "text-gray-500", icon: "ri-upload-2-line", dot: "bg-gray-300" },
};

const CATEGORIES = [
  {
    id: "identite",
    label: "Pièces d'identité",
    icon: "ri-id-card-line",
    docs: [
      { id: "cni", nom: "Carte nationale d'identité (CNI)", description: "Recto-verso en couleur, en cours de validité", requis: true, statut: "valide" as DocStatut, fichier: { nom: "CNI_Recto_verso.pdf", taille: "1.2 Mo", date: "12/03/2026", type: "pdf" } },
      { id: "passeport", nom: "Passeport", description: "Page de données personnelles + cachet entrée/sortie", requis: false, statut: "manquant" as DocStatut },
      { id: "acte_naissance", nom: "Acte de naissance", description: "Acte de naissance de moins de 3 mois", requis: true, statut: "en_attente" as DocStatut, fichier: { nom: "Acte_naissance.pdf", taille: "0.8 Mo", date: "15/03/2026", type: "pdf" } },
    ],
  },
  {
    id: "revenus",
    label: "Justificatifs de revenus",
    icon: "ri-money-dollar-circle-line",
    docs: [
      { id: "fiche_paie", nom: "Fiches de paie (3 derniers mois)", description: "Bulletins de salaire originaux ou certifiés conformes", requis: true, statut: "valide" as DocStatut, fichier: { nom: "Fiches_paie_janv_mars.pdf", taille: "2.4 Mo", date: "01/04/2026", type: "pdf" } },
      { id: "attestation_travail", nom: "Attestation de travail", description: "Attestation de travail récente (moins d'un mois)", requis: true, statut: "expire" as DocStatut, fichier: { nom: "Attestation_travail_fev.pdf", taille: "0.5 Mo", date: "10/02/2026", type: "pdf" } },
      { id: "releve_compte", nom: "Relevé de compte bancaire", description: "Relevés bancaires des 6 derniers mois", requis: true, statut: "manquant" as DocStatut },
    ],
  },
  {
    id: "financement",
    label: "Dossier financement",
    icon: "ri-bank-card-line",
    docs: [
      { id: "accord_cnl", nom: "Accord de principe CNL", description: "Document d'accord du financement CNL", requis: false, statut: "manquant" as DocStatut },
      { id: "accord_lpa", nom: "Notification attribution LPA", description: "Notification officielle d'attribution LPA", requis: false, statut: "manquant" as DocStatut },
      { id: "prefinancement", nom: "Accord de prêt bancaire", description: "Lettre d'accord de prêt de votre banque", requis: false, statut: "manquant" as DocStatut },
    ],
  },
  {
    id: "contrat",
    label: "Documents contractuels",
    icon: "ri-file-text-line",
    docs: [
      { id: "contrat_reserv", nom: "Contrat de réservation signé", description: "Contrat signé avec le promoteur", requis: false, statut: "valide" as DocStatut, fichier: { nom: "Contrat_reservation_2026.pdf", taille: "3.1 Mo", date: "20/03/2026", type: "pdf" } },
      { id: "quittances", nom: "Quittances de paiement", description: "Justificatifs de versements effectués", requis: false, statut: "en_attente" as DocStatut, fichier: { nom: "Quittances_versements.pdf", taille: "1.7 Mo", date: "05/04/2026", type: "pdf" } },
    ],
  },
];

const DOCS_INITAUX: Document[] = CATEGORIES.flatMap((cat) =>
  cat.docs.map((d) => ({ ...d, categorie: cat.id }))
);

function DocFileIcon({ type }: { type: string }) {
  const cfg: Record<string, { icon: string; color: string }> = {
    pdf: { icon: "ri-file-pdf-2-line", color: "text-rose-500" },
    jpg: { icon: "ri-image-line", color: "text-sky-500" },
    png: { icon: "ri-image-line", color: "text-sky-500" },
    docx: { icon: "ri-file-word-line", color: "text-blue-600" },
  };
  const c = cfg[type.toLowerCase()] ?? { icon: "ri-file-line", color: "text-gray-400" };
  return <i className={`${c.icon} ${c.color} text-xl`} />;
}

function UploadModal({ doc, onClose, onUpload }: {
  doc: Document;
  onClose: () => void;
  onUpload: (docId: string, fichier: { nom: string; taille: string; date: string; type: string }) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<{ nom: string; taille: string; type: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const handleFile = (file: File) => {
    const ext = file.name.split(".").pop() ?? "pdf";
    const taille = file.size > 1_048_576
      ? `${(file.size / 1_048_576).toFixed(1)} Mo`
      : `${(file.size / 1024).toFixed(0)} Ko`;
    setPreview({ nom: file.name, taille, type: ext });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleConfirm = () => {
    if (!preview) return;
    setUploading(true);
    setTimeout(() => {
      onUpload(doc.id, {
        nom: preview.nom,
        taille: preview.taille,
        type: preview.type,
        date: new Date().toLocaleDateString("fr-DZ"),
      });
      setUploading(false);
      setDone(true);
      setTimeout(onClose, 1800);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(10,35,66,0.5)" }}>
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-[#0A2342]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#C9A227]/20">
              <i className="ri-upload-2-line text-[#C9A227]" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Déposer un document</p>
              <p className="text-white/50 text-xs truncate max-w-[240px]">{doc.nom}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer transition-colors">
            <i className="ri-close-line text-white/70" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {done ? (
            <div className="flex flex-col items-center py-8 gap-3 text-center">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-emerald-50">
                <i className="ri-check-double-line text-3xl text-emerald-500" />
              </div>
              <p className="font-bold text-[#0A2342]">Document envoyé !</p>
              <p className="text-sm text-gray-400">Il sera validé par notre équipe sous 24h.</p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2 px-3 py-2.5 bg-[#0A2342]/5 rounded-xl text-xs text-gray-500">
                <i className="ri-information-line text-[#0A2342] mt-0.5 shrink-0" />
                <span>{doc.description}</span>
              </div>

              {!preview ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${dragOver ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-200 hover:border-[#C9A227] hover:bg-gray-50"}`}
                >
                  <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-gray-100">
                    <i className="ri-upload-cloud-2-line text-gray-400 text-3xl" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-[#0A2342]">Glissez votre fichier ici</p>
                    <p className="text-xs text-gray-400 mt-1">ou cliquez pour parcourir</p>
                    <p className="text-[10px] text-gray-300 mt-2">PDF, JPG, PNG, DOCX — Max 10 Mo</p>
                  </div>
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.docx"
                    className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                  />
                </div>
              ) : (
                <div className="border border-gray-100 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-gray-50 shrink-0">
                    <DocFileIcon type={preview.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{preview.nom}</p>
                    <p className="text-xs text-gray-400">{preview.taille} · {preview.type.toUpperCase()}</p>
                  </div>
                  <button onClick={() => setPreview(null)} className="w-7 h-7 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 transition-colors cursor-pointer shrink-0">
                    <i className="ri-delete-bin-line text-sm" />
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap">
                  Annuler
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!preview || uploading}
                  className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8911e] text-[#0A2342] rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <><i className="ri-loader-4-line animate-spin" />Envoi...</>
                  ) : (
                    <><i className="ri-upload-2-line" />Envoyer</>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MesDocuments() {
  const [documents, setDocuments] = useState<Document[]>(DOCS_INITAUX);
  const [uploadModal, setUploadModal] = useState<Document | null>(null);
  const [activeCategorie, setActiveCategorie] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleUpload = (docId: string, fichier: { nom: string; taille: string; date: string; type: string }) => {
    setDocuments((prev) =>
      prev.map((d) => d.id === docId ? { ...d, statut: "en_attente" as DocStatut, fichier } : d)
    );
    setUploadModal(null);
  };

  const handleDelete = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => d.id === docId ? { ...d, statut: "manquant" as DocStatut, fichier: undefined } : d)
    );
    setDeleteConfirm(null);
  };

  const totalReqis = documents.filter((d) => d.requis).length;
  const fournis = documents.filter((d) => d.requis && d.statut !== "manquant").length;
  const pct = totalReqis > 0 ? Math.round((fournis / totalReqis) * 100) : 0;

  const filteredCats = activeCategorie === "all"
    ? CATEGORIES
    : CATEGORIES.filter((c) => c.id === activeCategorie);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-folder-open-line text-[#C9A227]" />
            Mes documents
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Gérez vos pièces justificatives pour votre dossier d&apos;acquisition</p>
        </div>
      </div>

      {/* Progression dossier */}
      <div className="bg-[#0A2342] rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-white/60 text-xs mb-0.5">Complétude de votre dossier</p>
            <p className="text-2xl font-bold text-[#C9A227]">{pct}%</p>
          </div>
          <div className="text-right">
            <p className="text-white font-bold">{fournis}/{totalReqis}</p>
            <p className="text-white/50 text-xs">documents requis</p>
          </div>
        </div>
        <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-2.5 rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: "linear-gradient(90deg, #C9A227, #f0c84e)" }}
          />
        </div>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          {[
            { statut: "valide", label: "Validés", count: documents.filter((d) => d.statut === "valide").length },
            { statut: "en_attente", label: "En attente", count: documents.filter((d) => d.statut === "en_attente").length },
            { statut: "expire", label: "Expirés", count: documents.filter((d) => d.statut === "expire").length },
            { statut: "manquant", label: "Manquants", count: documents.filter((d) => d.statut === "manquant").length },
          ].map((s) => (
            <div key={s.statut} className="flex items-center gap-1.5 text-xs">
              <span className={`w-2 h-2 rounded-full ${STATUT_CFG[s.statut as DocStatut].dot}`} />
              <span className="text-white/60">{s.label} :</span>
              <span className="font-bold text-white">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filtres catégorie */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategorie("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${activeCategorie === "all" ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
        >
          Tous ({documents.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = documents.filter((d) => d.categorie === cat.id).length;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategorie(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${activeCategorie === cat.id ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              <i className={cat.icon} />
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Documents par catégorie */}
      <div className="space-y-6">
        {filteredCats.map((cat) => {
          const catDocs = documents.filter((d) => d.categorie === cat.id);
          return (
            <div key={cat.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#0A2342]/5">
                  <i className={`${cat.icon} text-[#C9A227]`} />
                </div>
                <h4 className="text-sm font-bold text-[#0A2342]">{cat.label}</h4>
                <div className="ml-auto flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="text-emerald-600 font-semibold">{catDocs.filter((d) => d.statut === "valide").length} validé(s)</span>
                  <span>/</span>
                  <span>{catDocs.length}</span>
                </div>
              </div>

              <div className="divide-y divide-gray-50">
                {catDocs.map((doc) => {
                  const cfg = STATUT_CFG[doc.statut];
                  return (
                    <div key={doc.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                      {/* Icon */}
                      <div className={`w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${doc.fichier ? "bg-gray-50" : "bg-gray-100"}`}>
                        {doc.fichier ? (
                          <DocFileIcon type={doc.fichier.type} />
                        ) : (
                          <i className="ri-file-line text-gray-300 text-lg" />
                        )}
                      </div>

                      {/* Infos */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <p className="text-sm font-semibold text-[#0A2342] truncate">{doc.nom}</p>
                          {doc.requis && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#C9A227]/10 text-[#C9A227] whitespace-nowrap">Requis</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 truncate">{doc.description}</p>
                        {doc.fichier && (
                          <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                            <i className="ri-attachment-2 text-[9px]" />
                            {doc.fichier.nom} · {doc.fichier.taille} · {doc.fichier.date}
                          </p>
                        )}
                      </div>

                      {/* Statut */}
                      <div className="shrink-0 flex items-center gap-2">
                        <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
                          <i className={cfg.icon} />
                          {cfg.label}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          onClick={() => setUploadModal(doc)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#0A2342]/5 hover:bg-[#0A2342]/10 text-[#0A2342] transition-colors cursor-pointer"
                          title={doc.fichier ? "Remplacer" : "Uploader"}
                        >
                          <i className="ri-upload-2-line text-sm" />
                        </button>
                        {doc.fichier && (
                          <>
                            <button
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#C9A227]/10 hover:bg-[#C9A227]/20 text-[#C9A227] transition-colors cursor-pointer"
                              title="Télécharger"
                            >
                              <i className="ri-download-2-line text-sm" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(doc.id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-400 transition-colors cursor-pointer"
                              title="Supprimer"
                            >
                              <i className="ri-delete-bin-line text-sm" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Note sécurité */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/5 rounded-xl">
        <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
          <i className="ri-shield-keyhole-line text-[#0A2342] text-sm" />
        </div>
        <div className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-[#0A2342]">Vos documents sont sécurisés.</strong> Tous les fichiers sont chiffrés et uniquement accessibles par vous et le promoteur concerné. ImmoPromDZ ne partage jamais vos données personnelles avec des tiers.
        </div>
      </div>

      {/* Upload modal */}
      {uploadModal && (
        <UploadModal doc={uploadModal} onClose={() => setUploadModal(null)} onUpload={handleUpload} />
      )}

      {/* Confirm delete modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(10,35,66,0.4)" }}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-full bg-rose-50 mx-auto mb-4">
              <i className="ri-delete-bin-line text-rose-500 text-2xl" />
            </div>
            <p className="font-bold text-[#0A2342] mb-1">Supprimer ce document ?</p>
            <p className="text-xs text-gray-400 mb-5">Cette action est irréversible. Le document sera définitivement supprimé.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 cursor-pointer transition-colors whitespace-nowrap">
                Annuler
              </button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-bold cursor-pointer transition-colors whitespace-nowrap">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
