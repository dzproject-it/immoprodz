import { useState, useRef, useEffect } from "react";
import { reservations } from "@/mocks/dashboard";
import EspaceNotaire from "./EspaceNotaire";

const STORAGE_KEY = "immopromdz_signatures";

interface DocumentContrat {
  id: string;
  nom: string;
  type: "contrat" | "avenant" | "quittance" | "procuration";
  description: string;
  pages: number;
  dateEmission: string;
  statut: "en_attente" | "signe" | "refuse" | "expire";
  signataires: { nom: string; role: string; statut: "en_attente" | "signe"; dateSig?: string }[];
  urgence?: boolean;
}

interface SignatureData {
  reservationId: string;
  documents: DocumentContrat[];
}

function getSignatures(reservationId: string): DocumentContrat[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data: SignatureData[] = JSON.parse(raw);
      const found = data.find((d) => d.reservationId === reservationId);
      if (found) return found.documents;
    }
  } catch { /* empty */ }
  return [
    {
      id: "doc1",
      nom: "Contrat de réservation définitif",
      type: "contrat",
      description: "Contrat officiel de réservation du bien immobilier incluant les conditions générales de vente, le plan de financement et les garanties légales.",
      pages: 12,
      dateEmission: "15/04/2026",
      statut: "en_attente",
      urgence: true,
      signataires: [
        { nom: "Vous (Acquéreur)", role: "Acquéreur", statut: "en_attente" },
        { nom: "Groupe IMMOTEC Algérie", role: "Promoteur", statut: "signe", dateSig: "15/04/2026" },
        { nom: "Maître Benali Rachid", role: "Notaire", statut: "signe", dateSig: "16/04/2026" },
      ],
    },
    {
      id: "doc2",
      nom: "Avenant — Modification du plan de paiement",
      type: "avenant",
      description: "Avenant au contrat principal modifiant les modalités de paiement suite à l'accord entre les parties.",
      pages: 4,
      dateEmission: "18/04/2026",
      statut: "en_attente",
      signataires: [
        { nom: "Vous (Acquéreur)", role: "Acquéreur", statut: "en_attente" },
        { nom: "Groupe IMMOTEC Algérie", role: "Promoteur", statut: "en_attente" },
      ],
    },
    {
      id: "doc3",
      nom: "Quittance de paiement — Apport initial",
      type: "quittance",
      description: "Reçu officiel confirmant la réception de l'apport initial de 10% du montant total.",
      pages: 2,
      dateEmission: "01/03/2026",
      statut: "signe",
      signataires: [
        { nom: "Vous (Acquéreur)", role: "Acquéreur", statut: "signe", dateSig: "01/03/2026" },
        { nom: "Groupe IMMOTEC Algérie", role: "Promoteur", statut: "signe", dateSig: "01/03/2026" },
      ],
    },
    {
      id: "doc4",
      nom: "Procuration notariale",
      type: "procuration",
      description: "Procuration donnant pouvoir à un représentant légal pour les actes administratifs liés à la transaction.",
      pages: 3,
      dateEmission: "20/04/2026",
      statut: "expire",
      signataires: [
        { nom: "Vous (Acquéreur)", role: "Acquéreur", statut: "en_attente" },
      ],
    },
  ];
}

function saveSignatures(reservationId: string, documents: DocumentContrat[]) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data: SignatureData[] = raw ? JSON.parse(raw) : [];
    const idx = data.findIndex((d) => d.reservationId === reservationId);
    if (idx >= 0) data[idx].documents = documents;
    else data.push({ reservationId, documents });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* empty */ }
}

const TYPE_CFG: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  contrat: { label: "Contrat", icon: "ri-file-text-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
  avenant: { label: "Avenant", icon: "ri-file-edit-line", color: "text-amber-700", bg: "bg-amber-50" },
  quittance: { label: "Quittance", icon: "ri-receipt-line", color: "text-emerald-700", bg: "bg-emerald-50" },
  procuration: { label: "Procuration", icon: "ri-file-shield-2-line", color: "text-sky-700", bg: "bg-sky-50" },
};

const STATUT_CFG: Record<string, { label: string; icon: string; color: string; bg: string; dot: string }> = {
  en_attente: { label: "En attente de signature", icon: "ri-time-line", color: "text-amber-700", bg: "bg-amber-50", dot: "bg-amber-400" },
  signe: { label: "Signé", icon: "ri-check-double-line", color: "text-emerald-700", bg: "bg-emerald-50", dot: "bg-emerald-500" },
  refuse: { label: "Refusé", icon: "ri-close-circle-line", color: "text-rose-600", bg: "bg-rose-50", dot: "bg-rose-500" },
  expire: { label: "Expiré", icon: "ri-error-warning-line", color: "text-gray-500", bg: "bg-gray-50", dot: "bg-gray-400" },
};

interface SignaturePadProps {
  onSign: (dataUrl: string) => void;
  onCancel: () => void;
}

function SignaturePad({ onSign, onCancel }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#0A2342";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsDrawing(true);
    lastPos.current = getPos(e, canvas);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pos = getPos(e, canvas);
    if (lastPos.current) {
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    lastPos.current = pos;
    setHasSignature(true);
  };

  const stopDraw = () => {
    setIsDrawing(false);
    lastPos.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSign(canvas.toDataURL());
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-sm font-bold text-[#0A2342] mb-1">Apposez votre signature</p>
        <p className="text-xs text-gray-400">Dessinez votre signature dans le cadre ci-dessous</p>
      </div>

      <div className="relative border-2 border-dashed border-[#C9A227]/40 rounded-xl overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          width={500}
          height={160}
          className="w-full touch-none cursor-crosshair"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
        {!hasSignature && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-gray-300 text-sm">Signez ici...</p>
          </div>
        )}
        <div className="absolute bottom-2 right-2">
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-500 text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-eraser-line" /> Effacer
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <i className="ri-information-line text-amber-600 text-sm shrink-0" />
        <p className="text-xs text-amber-700">
          En signant, vous acceptez les termes du document et confirmez votre identité. Cette signature a valeur légale.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          Annuler
        </button>
        <button
          onClick={handleSign}
          disabled={!hasSignature}
          className="flex-1 py-3 bg-[#0A2342] hover:bg-[#0d2d54] text-white rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <i className="ri-pen-nib-line" />
          Valider la signature
        </button>
      </div>
    </div>
  );
}

interface SignatureElectroniqueProps {
  nomUser: string;
}

export default function SignatureElectronique({ nomUser }: SignatureElectroniqueProps) {
  const reservation = reservations.find((r) =>
    r.client.toLowerCase().startsWith(nomUser.split(" ")[0].toLowerCase())
  ) ?? reservations[0];

  const [documents, setDocuments] = useState<DocumentContrat[]>(() =>
    getSignatures(reservation.id)
  );
  const [selectedDoc, setSelectedDoc] = useState<DocumentContrat | null>(null);
  const [showSignPad, setShowSignPad] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [signatureImg, setSignatureImg] = useState<string | null>(null);
  const [filterStatut, setFilterStatut] = useState<"tous" | "en_attente" | "signe">("tous");
  const [activeTab, setActiveTab] = useState<"documents" | "notaire">("documents");
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [refuseRaison, setRefuseRaison] = useState("");

  const filtered = documents.filter((d) => filterStatut === "tous" || d.statut === filterStatut);
  const enAttente = documents.filter((d) => d.statut === "en_attente").length;

  const handleSign = (dataUrl: string) => {
    setSignatureImg(dataUrl);
    setShowSignPad(false);
    setShowConfirm(true);
  };

  const confirmSign = () => {
    if (!selectedDoc) return;
    const updated = documents.map((d) => {
      if (d.id !== selectedDoc.id) return d;
      return {
        ...d,
        statut: "signe" as const,
        signataires: d.signataires.map((s) =>
          s.role === "Acquéreur" ? { ...s, statut: "signe" as const, dateSig: new Date().toLocaleDateString("fr-DZ") } : s
        ),
      };
    });
    setDocuments(updated);
    saveSignatures(reservation.id, updated);
    setShowConfirm(false);
    setShowSuccess(true);
    setSelectedDoc(null);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  const handleRefuse = () => {
    if (!selectedDoc || !refuseRaison.trim()) return;
    const updated = documents.map((d) =>
      d.id === selectedDoc.id ? { ...d, statut: "refuse" as const } : d
    );
    setDocuments(updated);
    saveSignatures(reservation.id, updated);
    setShowRefuseModal(false);
    setRefuseRaison("");
    setSelectedDoc(null);
  };

  return (
    <div className="space-y-6">

      {/* Toast succès */}
      {showSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-emerald-600 text-white rounded-2xl animate-fade-in">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20">
            <i className="ri-check-double-line text-white" />
          </div>
          <div>
            <p className="text-sm font-bold">Document signé avec succès !</p>
            <p className="text-xs text-white/70">Votre signature a été enregistrée et horodatée.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-pen-nib-line text-[#C9A227]" />
            Signature électronique
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Signez vos documents contractuels et actes notariés en ligne de manière sécurisée</p>
        </div>
        {enAttente > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-amber-700">{enAttente} document{enAttente > 1 ? "s" : ""} en attente</span>
          </div>
        )}
      </div>

      {/* Onglets */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {([
          { key: "documents", label: "Mes documents", icon: "ri-file-text-line" },
          { key: "notaire", label: "Espace notaire", icon: "ri-scales-line" },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.key ? "bg-white text-[#0A2342]" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <i className={tab.icon} />
            {tab.label}
            {tab.key === "notaire" && (
              <span className="px-1.5 py-0.5 bg-[#C9A227]/20 text-[#C9A227] text-[9px] font-bold rounded-full">1</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === "notaire" && <EspaceNotaire />}

      {activeTab === "documents" && <>
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: documents.length, icon: "ri-file-list-3-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: "En attente", value: enAttente, icon: "ri-time-line", color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Signés", value: documents.filter((d) => d.statut === "signe").length, icon: "ri-check-double-line", color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Refusés/Expirés", value: documents.filter((d) => d.statut === "refuse" || d.statut === "expire").length, icon: "ri-close-circle-line", color: "text-rose-500", bg: "bg-rose-50" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
            <div className={`w-9 h-9 flex items-center justify-center rounded-xl ${kpi.bg} mx-auto mb-2`}>
              <i className={`${kpi.icon} ${kpi.color} text-base`} />
            </div>
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { key: "tous", label: "Tous" },
          { key: "en_attente", label: "En attente" },
          { key: "signe", label: "Signés" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterStatut(f.key as typeof filterStatut)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${filterStatut === f.key ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]/40"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste documents */}
      <div className="space-y-3">
        {filtered.map((doc) => {
          const typeCfg = TYPE_CFG[doc.type];
          const statutCfg = STATUT_CFG[doc.statut];
          const isSelected = selectedDoc?.id === doc.id;
          const canSign = doc.statut === "en_attente";

          return (
            <div
              key={doc.id}
              className={`bg-white rounded-2xl border-2 overflow-hidden transition-all ${isSelected ? "border-[#C9A227]" : "border-gray-100"}`}
            >
              <div
                className="flex items-center gap-4 p-5 cursor-pointer"
                onClick={() => setSelectedDoc(isSelected ? null : doc)}
              >
                {/* Icône type */}
                <div className={`w-12 h-12 flex items-center justify-center rounded-xl shrink-0 ${typeCfg.bg}`}>
                  <i className={`${typeCfg.icon} ${typeCfg.color} text-xl`} />
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{doc.nom}</p>
                    {doc.urgence && (
                      <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-full">
                        <i className="ri-alarm-warning-line" /> URGENT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeCfg.bg} ${typeCfg.color}`}>
                      {typeCfg.label}
                    </span>
                    <span className="text-xs text-gray-400">{doc.pages} pages</span>
                    <span className="text-xs text-gray-400">Émis le {doc.dateEmission}</span>
                  </div>
                </div>

                {/* Statut */}
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${statutCfg.bg} ${statutCfg.color} whitespace-nowrap`}>
                    <i className={statutCfg.icon} />
                    {statutCfg.label}
                  </span>
                  <i className={isSelected ? "ri-arrow-up-s-line text-gray-400" : "ri-arrow-down-s-line text-gray-400"} />
                </div>
              </div>

              {/* Détail */}
              {isSelected && (
                <div className="border-t border-gray-100 p-5 bg-gray-50/50 space-y-5">
                  {/* Description */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{doc.description}</p>
                  </div>

                  {/* Signataires */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Signataires</p>
                    <div className="space-y-2">
                      {doc.signataires.map((s, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${s.statut === "signe" ? "bg-emerald-100" : "bg-amber-50"}`}>
                            <i className={`${s.statut === "signe" ? "ri-check-line text-emerald-600" : "ri-time-line text-amber-500"} text-sm`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#0A2342] truncate">{s.nom}</p>
                            <p className="text-[10px] text-gray-400">{s.role}</p>
                          </div>
                          <div className="text-right shrink-0">
                            {s.statut === "signe" ? (
                              <div>
                                <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                                  <i className="ri-check-double-line" /> Signé
                                </span>
                                {s.dateSig && <p className="text-[10px] text-gray-400">{s.dateSig}</p>}
                              </div>
                            ) : (
                              <span className="text-[10px] text-amber-600 font-semibold">En attente</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  {canSign && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => { setShowRefuseModal(true); }}
                        className="flex items-center gap-2 px-4 py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-close-circle-line" />
                        Refuser
                      </button>
                      <button
                        onClick={() => setShowSignPad(true)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-pen-nib-line" />
                        Signer ce document
                      </button>
                    </div>
                  )}

                  {doc.statut === "signe" && (
                    <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-emerald-100 shrink-0">
                        <i className="ri-check-double-line text-emerald-600 text-lg" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-emerald-800">Document signé et validé</p>
                        <p className="text-xs text-emerald-600">
                          Signé le {doc.signataires.find((s) => s.role === "Acquéreur")?.dateSig ?? "—"}
                        </p>
                      </div>
                      <button className="ml-auto flex items-center gap-1.5 px-3 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap">
                        <i className="ri-download-2-line" />
                        Télécharger
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info sécurité */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/5 rounded-xl">
        <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
          <i className="ri-shield-check-line text-[#0A2342] text-sm" />
        </div>
        <div className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-[#0A2342]">Signature sécurisée :</strong> Toutes les signatures sont horodatées, chiffrées et ont valeur légale conformément à la réglementation algérienne sur la signature électronique. Vos documents sont conservés de manière sécurisée.
        </div>
      </div>

      {/* Modal pad de signature */}
      {showSignPad && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#0A2342]">Signer le document</h3>
                <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{selectedDoc.nom}</p>
              </div>
              <button
                onClick={() => setShowSignPad(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
              >
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>
            <div className="p-6">
              <SignaturePad onSign={handleSign} onCancel={() => setShowSignPad(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmation */}
      {showConfirm && selectedDoc && signatureImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-shield-check-line text-[#C9A227]" />
                Confirmer la signature
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-400 mb-2">Aperçu de votre signature</p>
                <img src={signatureImg} alt="Signature" className="w-full h-20 object-contain bg-white rounded-lg border border-gray-100" />
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-xs font-bold text-amber-800 mb-1">Document à signer</p>
                <p className="text-xs text-amber-700">{selectedDoc.nom}</p>
              </div>
              <div className="flex items-start gap-2 p-3 bg-[#0A2342]/5 rounded-xl">
                <i className="ri-information-line text-[#0A2342] text-sm shrink-0 mt-0.5" />
                <p className="text-xs text-gray-500">
                  En confirmant, vous apposez votre signature électronique sur ce document. Cette action est irréversible et a valeur légale.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Retour
                </button>
                <button
                  onClick={confirmSign}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  <i className="ri-check-double-line" />
                  Confirmer la signature
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      </> }

      {/* Modal refus */}
      {showRefuseModal && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#0A2342]">Refuser le document</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">Veuillez indiquer la raison de votre refus :</p>
              <textarea
                value={refuseRaison}
                onChange={(e) => setRefuseRaison(e.target.value.slice(0, 500))}
                placeholder="Expliquez pourquoi vous refusez ce document..."
                rows={4}
                maxLength={500}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
              />
              <p className="text-xs text-gray-400 text-right">{refuseRaison.length}/500</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRefuseModal(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Annuler
                </button>
                <button
                  onClick={handleRefuse}
                  disabled={!refuseRaison.trim()}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                >
                  Confirmer le refus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
