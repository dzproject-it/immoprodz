import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface NotaireDoc {
  id: string;
  nom: string;
  type: "acte_vente" | "acte_propriete" | "mainlevee" | "pv_livraison";
  statut: "brouillon" | "en_attente_acquéreur" | "en_attente_notaire" | "co_signe" | "finalise";
  dateCreation: string;
  dateExpiration?: string;
  notaire: {
    nom: string;
    etude: string;
    adresse: string;
    telephone: string;
    email: string;
    agrement: string;
    signature?: string;
  };
  acquéreur: {
    nom: string;
    statut: "en_attente" | "signe";
    dateSig?: string;
  };
  promoteur: {
    nom: string;
    statut: "en_attente" | "signe";
    dateSig?: string;
  };
  description: string;
  montantTransaction: number;
  bien: string;
  pages: number;
  urgence?: boolean;
}

const MOCK_NOTAIRE_DOCS: NotaireDoc[] = [
  {
    id: "nd1",
    nom: "Acte de vente définitif — Les Jasmin, Apt T3",
    type: "acte_vente",
    statut: "en_attente_acquéreur",
    dateCreation: "18/04/2026",
    dateExpiration: "18/05/2026",
    urgence: true,
    notaire: {
      nom: "Maître Benali Rachid",
      etude: "Étude Notariale Benali & Associés",
      adresse: "12 Rue Didouche Mourad, Alger Centre",
      telephone: "+213 21 63 45 12",
      email: "benali.notaire@gmail.com",
      agrement: "NOT-ALG-2003-0421",
      signature: "data:image/png;base64,iVBORw0KGgo="
    },
    acquéreur: { nom: "Karim Mansouri", statut: "en_attente" },
    promoteur: { nom: "Groupe IMMOTEC Algérie", statut: "signe", dateSig: "17/04/2026" },
    description: "Acte authentique de vente immobilière portant sur l'appartement T3, 3ème étage, Résidence Les Jasmin, Dar El Beïda, Alger. Superficie 87m², prix de cession 24 360 000 DA.",
    montantTransaction: 24360000,
    bien: "Les Jasmin — Apt T3, 3ème étage, 87m²",
    pages: 18,
  },
  {
    id: "nd2",
    nom: "Procès-verbal de livraison et remise des clés",
    type: "pv_livraison",
    statut: "co_signe",
    dateCreation: "01/03/2026",
    notaire: {
      nom: "Maître Benali Rachid",
      etude: "Étude Notariale Benali & Associés",
      adresse: "12 Rue Didouche Mourad, Alger Centre",
      telephone: "+213 21 63 45 12",
      email: "benali.notaire@gmail.com",
      agrement: "NOT-ALG-2003-0421",
    },
    acquéreur: { nom: "Karim Mansouri", statut: "signe", dateSig: "01/03/2026" },
    promoteur: { nom: "Groupe IMMOTEC Algérie", statut: "signe", dateSig: "28/02/2026" },
    description: "Procès-verbal constatant la livraison effective du bien immobilier, l'état des lieux contradictoire et la remise officielle des clés et documents techniques à l'acquéreur.",
    montantTransaction: 0,
    bien: "Les Jasmin — Apt T3, 3ème étage, 87m²",
    pages: 6,
  },
  {
    id: "nd3",
    nom: "Titre de propriété définitif",
    type: "acte_propriete",
    statut: "finalise",
    dateCreation: "05/03/2026",
    notaire: {
      nom: "Maître Benali Rachid",
      etude: "Étude Notariale Benali & Associés",
      adresse: "12 Rue Didouche Mourad, Alger Centre",
      telephone: "+213 21 63 45 12",
      email: "benali.notaire@gmail.com",
      agrement: "NOT-ALG-2003-0421",
    },
    acquéreur: { nom: "Karim Mansouri", statut: "signe", dateSig: "05/03/2026" },
    promoteur: { nom: "Groupe IMMOTEC Algérie", statut: "signe", dateSig: "05/03/2026" },
    description: "Titre de propriété officiel enregistré auprès de la Conservation foncière, conférant à l'acquéreur la pleine propriété du bien immobilier selon les dispositions légales algériennes.",
    montantTransaction: 24360000,
    bien: "Les Jasmin — Apt T3, 3ème étage, 87m²",
    pages: 9,
  },
];

const TYPE_CFG: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  acte_vente: { label: "Acte de vente", icon: "ri-file-transfer-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
  acte_propriete: { label: "Titre de propriété", icon: "ri-award-line", color: "text-emerald-700", bg: "bg-emerald-50" },
  mainlevee: { label: "Mainlevée", icon: "ri-file-shield-line", color: "text-amber-700", bg: "bg-amber-50" },
  pv_livraison: { label: "PV Livraison", icon: "ri-key-2-line", color: "text-sky-700", bg: "bg-sky-50" },
};

const STATUT_CFG: Record<string, { label: string; icon: string; color: string; bg: string }> = {
  brouillon: { label: "Brouillon", icon: "ri-draft-line", color: "text-gray-500", bg: "bg-gray-100" },
  en_attente_acquéreur: { label: "Votre signature requise", icon: "ri-user-voice-line", color: "text-amber-700", bg: "bg-amber-50" },
  en_attente_notaire: { label: "En attente notaire", icon: "ri-time-line", color: "text-sky-700", bg: "bg-sky-50" },
  co_signe: { label: "Co-signé", icon: "ri-check-double-line", color: "text-emerald-700", bg: "bg-emerald-50" },
  finalise: { label: "Finalisé & Enregistré", icon: "ri-medal-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
};

function NotairePad({ onSign, onCancel }: { onSign: (dataUrl: string) => void; onCancel: () => void }) {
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
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      return { x: (e.touches[0].clientX - rect.left) * scaleX, y: (e.touches[0].clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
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

  const stopDraw = () => { setIsDrawing(false); lastPos.current = null; };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-sm font-bold text-[#0A2342] mb-1">Signature de co-validation</p>
        <p className="text-xs text-gray-400">Cette signature notariale authentifie l&apos;acte définitif</p>
      </div>
      <div className="relative border-2 border-dashed border-[#C9A227]/50 rounded-xl overflow-hidden bg-gray-50">
        <canvas
          ref={canvasRef}
          width={500}
          height={150}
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
            <p className="text-gray-300 text-sm">Signature notariale ici...</p>
          </div>
        )}
        <button onClick={clearCanvas} className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 bg-white border border-gray-200 text-gray-500 text-xs rounded-lg cursor-pointer hover:bg-gray-50 whitespace-nowrap">
          <i className="ri-eraser-line" /> Effacer
        </button>
      </div>
      <div className="flex gap-3">
        <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-semibold hover:bg-gray-50 cursor-pointer whitespace-nowrap">Annuler</button>
        <button onClick={() => { const c = canvasRef.current; if (c) onSign(c.toDataURL()); }} disabled={!hasSignature}
          className="flex-1 py-2.5 bg-[#0A2342] text-white rounded-xl text-sm font-bold cursor-pointer disabled:opacity-40 whitespace-nowrap flex items-center justify-center gap-2">
          <i className="ri-pen-nib-line" /> Co-signer l&apos;acte
        </button>
      </div>
    </div>
  );
}

export default function EspaceNotaire() {
  const { t } = useTranslation();
  const [docs, setDocs] = useState<NotaireDoc[]>(MOCK_NOTAIRE_DOCS);
  const [selected, setSelected] = useState<NotaireDoc | null>(null);
  const [showSignPad, setShowSignPad] = useState(false);
  const [showEnvoiModal, setShowEnvoiModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState<"signe" | "envoye" | null>(null);
  const [emailNotaire, setEmailNotaire] = useState("");
  const [messageEnvoi, setMessageEnvoi] = useState("");
  const [filterStatut, setFilterStatut] = useState<"tous" | "en_attente_acquéreur" | "co_signe" | "finalise">("tous");

  const filtered = docs.filter((d) => filterStatut === "tous" || d.statut === filterStatut);
  const pending = docs.filter((d) => d.statut === "en_attente_acquéreur").length;

  const handleSign = () => {
    if (!selected) return;
    const updated = docs.map((d) =>
      d.id === selected.id
        ? {
            ...d,
            statut: "co_signe" as const,
            acquéreur: { ...d.acquéreur, statut: "signe" as const, dateSig: new Date().toLocaleDateString("fr-DZ") },
          }
        : d
    );
    setDocs(updated);
    setShowSignPad(false);
    setSelected(null);
    setShowSuccess("signe");
    setTimeout(() => setShowSuccess(null), 4000);
  };

  const handleEnvoi = () => {
    if (!selected) return;
    const updated = docs.map((d) =>
      d.id === selected.id ? { ...d, statut: "finalise" as const } : d
    );
    setDocs(updated);
    setShowEnvoiModal(false);
    setEmailNotaire("");
    setMessageEnvoi("");
    setSelected(null);
    setShowSuccess("envoye");
    setTimeout(() => setShowSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">

      {/* Toast */}
      {showSuccess && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-emerald-600 text-white rounded-2xl">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20">
            <i className={showSuccess === "signe" ? "ri-check-double-line" : "ri-send-plane-line"} />
          </div>
          <div>
            <p className="text-sm font-bold">
              {showSuccess === "signe" ? t("acq.notaire.toast.signed") : t("acq.notaire.toast.sent")}
            </p>
            <p className="text-xs text-white/70">
              {showSuccess === "signe" ? t("acq.notaire.toast.signedDesc") : t("acq.notaire.toast.sentDesc")}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 reveal">
        <div>
          <h3 className="text-base font-bold text-[#0A2342] flex items-center gap-2">
            <i className="ri-scales-line text-[#C9A227]" />
            {t("acq.notaire.title")}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">{t("acq.notaire.subtitle")}</p>
        </div>
        {pending > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-amber-700">{pending} {t("acq.notaire.toSign")}</span>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 reveal">
        {[
          { label: t("acq.notaire.kpi.total"), value: docs.length, icon: "ri-file-list-3-line", color: "text-[#0A2342]", bg: "bg-[#0A2342]/5" },
          { label: t("acq.notaire.kpi.toSign"), value: pending, icon: "ri-pen-nib-line", color: "text-amber-600", bg: "bg-amber-50" },
          { label: t("acq.notaire.kpi.coSigned"), value: docs.filter((d) => d.statut === "co_signe").length, icon: "ri-check-double-line", color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: t("acq.notaire.kpi.finalized"), value: docs.filter((d) => d.statut === "finalise").length, icon: "ri-medal-line", color: "text-[#C9A227]", bg: "bg-[#C9A227]/10" },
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

      {/* Bannière info notaire */}
      <div className="flex items-start gap-4 p-4 bg-[#0A2342] rounded-2xl reveal">
        <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#C9A227]/20 shrink-0">
          <i className="ri-user-star-line text-[#C9A227] text-xl" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-white">{MOCK_NOTAIRE_DOCS[0].notaire.nom}</p>
          <p className="text-xs text-white/60">{MOCK_NOTAIRE_DOCS[0].notaire.etude}</p>
          <p className="text-xs text-white/40 mt-1">{MOCK_NOTAIRE_DOCS[0].notaire.adresse} — {t("acq.notaire.approved")} {MOCK_NOTAIRE_DOCS[0].notaire.agrement}</p>
        </div>
        <a href={`mailto:${MOCK_NOTAIRE_DOCS[0].notaire.email}`}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-[#C9A227]/20 hover:bg-[#C9A227]/30 text-[#C9A227] text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
          <i className="ri-mail-line" />
          {t("acq.notaire.contact")}
        </a>
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-2 flex-wrap reveal">
        {[
          { key: "tous", label: t("acq.notaire.filter.all") },
          { key: "en_attente_acquéreur", label: t("acq.notaire.filter.toSign") },
          { key: "co_signe", label: t("acq.notaire.filter.coSigned") },
          { key: "finalise", label: t("acq.notaire.filter.finalized") },
        ].map((f) => (
          <button key={f.key}
            onClick={() => setFilterStatut(f.key as typeof filterStatut)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${filterStatut === f.key ? "bg-[#0A2342] text-white" : "bg-white border border-gray-200 text-gray-500 hover:border-[#C9A227]/40"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste des actes */}
      <div className="space-y-3">
        {filtered.map((doc) => {
          const typeCfg = TYPE_CFG[doc.type];
          const statutCfg = STATUT_CFG[doc.statut];
          const isSelected = selected?.id === doc.id;
          const canCoSign = doc.statut === "en_attente_acquéreur";
          const canEnvoyer = doc.statut === "co_signe";

          return (
            <div key={doc.id}
              className={`bg-white rounded-2xl border-2 overflow-hidden transition-all reveal ${isSelected ? "border-[#C9A227]" : "border-gray-100"}`}>
              <div className="flex items-center gap-4 p-5 cursor-pointer" onClick={() => setSelected(isSelected ? null : doc)}>
                <div className={`w-12 h-12 flex items-center justify-center rounded-xl shrink-0 ${typeCfg.bg}`}>
                  <i className={`${typeCfg.icon} ${typeCfg.color} text-xl`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <p className="text-sm font-bold text-[#0A2342] truncate">{doc.nom}</p>
                    {doc.urgence && (
                      <span className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-full">
                        <i className="ri-alarm-warning-line" /> {t("acq.notaire.urgent")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeCfg.bg} ${typeCfg.color}`}>{typeCfg.label}</span>
                    <span className="text-xs text-gray-400">{doc.pages} {t("acq.notaire.pages")}</span>
                    <span className="text-xs text-gray-400">{t("acq.notaire.issuedOn")} {doc.dateCreation}</span>
                    {doc.montantTransaction > 0 && (
                      <span className="text-xs font-bold text-[#C9A227]">{doc.montantTransaction.toLocaleString("fr-DZ")} DA</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${statutCfg.bg} ${statutCfg.color} whitespace-nowrap`}>
                    <i className={statutCfg.icon} />
                    {statutCfg.label}
                  </span>
                  <i className={isSelected ? "ri-arrow-up-s-line text-gray-400" : "ri-arrow-down-s-line text-gray-400"} />
                </div>
              </div>

              {isSelected && (
                <div className="border-t border-gray-100 p-5 bg-gray-50/50 space-y-5">
                  <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                    <i className="ri-building-line text-[#C9A227] text-base" />
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-semibold">{t("acq.notaire.concernedBien")}</p>
                      <p className="text-xs font-bold text-[#0A2342]">{doc.bien}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t("acq.notaire.actObject")}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{doc.description}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t("acq.notaire.signatories")}</p>
                    <div className="space-y-2">
                      {[
                        { nom: doc.acquéreur.nom, role: t("acq.notaire.role.buyer"), statut: doc.acquéreur.statut, dateSig: doc.acquéreur.dateSig, icon: "ri-user-3-line" },
                        { nom: doc.promoteur.nom, role: t("acq.notaire.role.promoter"), statut: doc.promoteur.statut, dateSig: doc.promoteur.dateSig, icon: "ri-building-4-line" },
                        { nom: doc.notaire.nom, role: t("acq.notaire.role.notaire"), statut: "signe" as const, dateSig: doc.dateCreation, icon: "ri-user-star-line" },
                      ].map((s, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${s.statut === "signe" ? "bg-emerald-100" : "bg-amber-50"}`}>
                            <i className={`${s.icon} ${s.statut === "signe" ? "text-emerald-600" : "text-amber-500"} text-sm`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#0A2342] truncate">{s.nom}</p>
                            <p className="text-[10px] text-gray-400">{s.role}</p>
                          </div>
                          <div className="text-right shrink-0">
                            {s.statut === "signe" ? (
                              <div>
                                <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 justify-end">
                                  <i className="ri-check-double-line" /> {t("acq.notaire.signed")}
                                </span>
                                {s.dateSig && <p className="text-[10px] text-gray-400">{s.dateSig}</p>}
                              </div>
                            ) : (
                              <span className="text-[10px] text-amber-600 font-semibold">{t("acq.notaire.pending")}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {doc.dateExpiration && (
                    <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl">
                      <i className="ri-timer-2-line text-rose-500 text-sm" />
                      <p className="text-xs text-rose-700">
                        <strong>{t("acq.notaire.deadline")} :</strong> {t("acq.notaire.deadlineDesc")} {doc.dateExpiration}
                      </p>
                    </div>
                  )}

                  {canCoSign && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowEnvoiModal(true)}
                        className="flex items-center gap-2 px-4 py-2.5 border border-[#C9A227]/40 text-[#C9A227] hover:bg-[#C9A227]/5 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                        <i className="ri-send-plane-line" />
                        {t("acq.notaire.sendToNotaire")}
                      </button>
                      <button
                        onClick={() => setShowSignPad(true)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#0A2342] hover:bg-[#0d2d54] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                        <i className="ri-pen-nib-line" />
                        {t("acq.notaire.coSign")}
                      </button>
                    </div>
                  )}

                  {canEnvoyer && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                        <i className="ri-check-double-line text-emerald-600 text-lg" />
                        <div>
                          <p className="text-sm font-bold text-emerald-800">{t("acq.notaire.allSigned")}</p>
                          <p className="text-xs text-emerald-600">{t("acq.notaire.allSignedDesc")}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowEnvoiModal(true)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-[#C9A227] hover:bg-[#b8901f] text-white text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap">
                        <i className="ri-send-plane-fill" />
                        {t("acq.notaire.transmitFinal")}
                      </button>
                    </div>
                  )}

                  {doc.statut === "finalise" && (
                    <div className="flex items-center gap-3 p-4 bg-[#0A2342]/5 border border-[#0A2342]/10 rounded-xl">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342] shrink-0">
                        <i className="ri-medal-line text-[#C9A227] text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#0A2342]">{t("acq.notaire.finalized")}</p>
                        <p className="text-xs text-gray-500">{t("acq.notaire.finalizedDesc")}</p>
                      </div>
                      <button className="shrink-0 flex items-center gap-1.5 px-3 py-2 bg-[#0A2342] text-white text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap">
                        <i className="ri-download-2-line" />
                        {t("acq.notaire.download")}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bandeau légal */}
      <div className="flex items-start gap-3 p-4 bg-[#0A2342]/5 rounded-xl reveal">
        <i className="ri-shield-check-line text-[#0A2342] text-sm shrink-0 mt-0.5" />
        <p className="text-xs text-gray-500 leading-relaxed">
          <strong className="text-[#0A2342]">{t("acq.notaire.legal.title")} :</strong> {t("acq.notaire.legal.desc")}
        </p>
      </div>

      {/* Modal pad signature */}
      {showSignPad && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#0A2342]">{t("acq.notaire.coSign")}</h3>
                <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{selected.nom}</p>
              </div>
              <button onClick={() => setShowSignPad(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>
            <div className="p-6">
              <NotairePad onSign={handleSign} onCancel={() => setShowSignPad(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Modal envoi notaire */}
      {showEnvoiModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#0A2342] flex items-center gap-2">
                <i className="ri-send-plane-line text-[#C9A227]" />
                {t("acq.notaire.transmit")}
              </h3>
              <button onClick={() => setShowEnvoiModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 cursor-pointer">
                <i className="ri-close-line text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-xs font-bold text-amber-800 mb-1">{t("acq.notaire.transmittedAct")}</p>
                <p className="text-xs text-amber-700">{selected.nom}</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("acq.notaire.notaireEmail")} <span className="text-rose-500">*</span></label>
                <input
                  type="email"
                  value={emailNotaire}
                  onChange={(e) => setEmailNotaire(e.target.value)}
                  placeholder={selected.notaire.email}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">{t("acq.notaire.messageToNotaire")}</label>
                <textarea
                  value={messageEnvoi}
                  onChange={(e) => setMessageEnvoi(e.target.value.slice(0, 500))}
                  placeholder={t("acq.notaire.messagePlaceholder")}
                  rows={3}
                  maxLength={500}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A227] resize-none"
                />
                <p className="text-[10px] text-gray-400 text-right">{messageEnvoi.length}/500</p>
              </div>
              <div className="flex items-center gap-2 p-3 bg-[#0A2342]/5 rounded-xl">
                <i className="ri-information-line text-[#0A2342] text-sm" />
                <p className="text-xs text-gray-500">{t("acq.notaire.secureTransmit")}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowEnvoiModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm cursor-pointer whitespace-nowrap hover:bg-gray-50">{t("acq.notaire.cancel")}</button>
                <button onClick={handleEnvoi}
                  className="flex-1 py-2.5 bg-[#C9A227] hover:bg-[#b8901f] text-white rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap flex items-center justify-center gap-2">
                  <i className="ri-send-plane-fill" />
                  {t("acq.notaire.send")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
