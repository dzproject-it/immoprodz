import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Projet } from "@/mocks/projets";

interface Plan {
  id: string;
  titre: string;
  type: "plan-etage" | "plan-masse" | "facade" | "coupe";
  etage?: string;
  image: string;
  superficie?: number;
}

interface Document {
  id: string;
  nom: string;
  type: "pdf" | "dwg" | "xlsx" | "img";
  categorie: "technique" | "juridique" | "commercial" | "administratif";
  taille: string;
  date: string;
  icon: string;
}

const TYPE_LABELS: Record<Plan["type"], string> = {
  "plan-etage": "Plan d\u2019\u00e9tage",
  "plan-masse": "Plan de masse",
  "facade": "Fa\u00e7ade",
  "coupe": "Coupe transversale",
};

const DOC_COLORS: Record<Document["type"], string> = {
  pdf: "bg-rose-50 text-rose-600 border-rose-100",
  dwg: "bg-sky-50 text-sky-600 border-sky-100",
  xlsx: "bg-emerald-50 text-emerald-600 border-emerald-100",
  img: "bg-amber-50 text-amber-600 border-amber-100",
};

const CAT_LABELS: Record<Document["categorie"], string> = {
  technique: "Technique",
  juridique: "Juridique",
  commercial: "Commercial",
  administratif: "Administratif",
};

function getMockPlans(projet: Projet): Plan[] {
  return [
    {
      id: "p1",
      titre: "Plan RDC",
      type: "plan-etage",
      etage: "Rez-de-chaussée",
      image: `https://readdy.ai/api/search-image?query=architectural%20floor%20plan%20ground%20floor%20residential%20apartment%20building%20Algeria%20technical%20blueprint%20white%20background%20black%20lines%20rooms%20labels%20scale%20bar%20detailed%20engineering%20drawing&width=800&height=600&seq=plan-rdc-${projet.id}&orientation=landscape`,
      superficie: 850,
    },
    {
      id: "p2",
      titre: "Plan type 1er \u00e9tage",
      type: "plan-etage",
      etage: "1er \u00e9tage",
      image: `https://readdy.ai/api/search-image?query=architectural%20floor%20plan%20first%20floor%20apartment%20layout%20technical%20drawing%20blueprint%20white%20background%20rooms%20kitchen%20bedroom%20bathroom%20living%20precise%20measurements%20Algeria&width=800&height=600&seq=plan-1er-${projet.id}&orientation=landscape`,
    },
    {
      id: "p3",
      titre: "Plan \u00e9tage courant",
      type: "plan-etage",
      etage: "\u00c9tages 2\u20136",
      image: `https://readdy.ai/api/search-image?query=technical%20architectural%20floor%20plan%20typical%20floor%20layout%20apartments%20Algeria%20blueprint%20clean%20lines%20rooms%20dimensions%20labels%20precise%20drawing%20white%20background&width=800&height=600&seq=plan-std-${projet.id}&orientation=landscape`,
    },
    {
      id: "p4",
      titre: "Plan de masse",
      type: "plan-masse",
      image: `https://readdy.ai/api/search-image?query=site%20plan%20architectural%20mass%20plan%20Algeria%20residential%20building%20plot%20landscape%20green%20spaces%20parking%20roads%20aerial%20blueprint%20technical%20drawing%20clean&width=900&height=600&seq=plan-masse-${projet.id}&orientation=landscape`,
      superficie: projet.superficie,
    },
    {
      id: "p5",
      titre: "Fa\u00e7ade principale",
      type: "facade",
      image: `https://readdy.ai/api/search-image?query=architectural%20elevation%20facade%20drawing%20Algeria%20apartment%20building%20front%20view%20technical%20blueprint%20clean%20lines%20floors%20windows%20balconies%20labels%20white%20background&width=900&height=500&seq=facade-${projet.id}&orientation=landscape`,
    },
    {
      id: "p6",
      titre: "Coupe longitudinale",
      type: "coupe",
      image: `https://readdy.ai/api/search-image?query=architectural%20cross%20section%20cut%20building%20Algeria%20residential%20technical%20drawing%20floors%20structure%20foundation%20staircase%20elevator%20shaft%20blueprint%20detailed&width=900&height=500&seq=coupe-${projet.id}&orientation=landscape`,
    },
  ];
}

function getMockDocuments(projet: Projet): Document[] {
  return [
    {
      id: "d1",
      nom: "Fiche technique compl\u00e8te",
      type: "pdf",
      categorie: "technique",
      taille: "2.4 Mo",
      date: "Jan. 2025",
      icon: "ri-file-pdf-line",
    },
    {
      id: "d2",
      nom: "Tableau des prix " + projet.nom,
      type: "xlsx",
      categorie: "commercial",
      taille: "185 Ko",
      date: "F\u00e9v. 2025",
      icon: "ri-file-excel-line",
    },
    {
      id: "d3",
      nom: "Plans architecturaux DWG",
      type: "dwg",
      categorie: "technique",
      taille: "12.8 Mo",
      date: "D\u00e9c. 2024",
      icon: "ri-file-3-line",
    },
    {
      id: "d4",
      nom: "Permis de construire",
      type: "pdf",
      categorie: "juridique",
      taille: "1.1 Mo",
      date: "Nov. 2024",
      icon: "ri-file-shield-2-line",
    },
    {
      id: "d5",
      nom: "Plaquette commerciale",
      type: "pdf",
      categorie: "commercial",
      taille: "5.6 Mo",
      date: "Mar. 2025",
      icon: "ri-book-open-line",
    },
    {
      id: "d6",
      nom: "Attestation de conformit\u00e9",
      type: "pdf",
      categorie: "administratif",
      taille: "840 Ko",
      date: "Jan. 2025",
      icon: "ri-award-line",
    },
    {
      id: "d7",
      nom: "Plan int\u00e9rieur F3 (JPG haute r\u00e9s.)",
      type: "img",
      categorie: "technique",
      taille: "3.2 Mo",
      date: "F\u00e9v. 2025",
      icon: "ri-image-line",
    },
    {
      id: "d8",
      nom: "Contrat type de r\u00e9servation",
      type: "pdf",
      categorie: "juridique",
      taille: "620 Ko",
      date: "Oct. 2024",
      icon: "ri-contract-line",
    },
  ];
}

interface ZoomModalProps {
  plan: Plan;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

function ZoomModal({ plan, onClose, onPrev, onNext, hasPrev, hasNext }: ZoomModalProps) {
  const [scale, setScale] = useState(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-5xl max-h-[90vh] mx-4" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0A2342] rounded-t-2xl px-5 py-3">
          <div>
            <h3 className="text-white font-bold text-sm">{plan.titre}</h3>
            <p className="text-white/50 text-[10px]">{TYPE_LABELS[plan.type]}{plan.etage ? ` — ${plan.etage}` : ""}{plan.superficie ? ` — ${plan.superficie.toLocaleString()} m²` : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
              className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-lg cursor-pointer transition-colors"
            >
              <i className="ri-zoom-out-line text-sm" />
            </button>
            <span className="text-white/60 text-xs min-w-[3rem] text-center">{Math.round(scale * 100)}%</span>
            <button
              onClick={() => setScale((s) => Math.min(3, s + 0.25))}
              className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-lg cursor-pointer transition-colors"
            >
              <i className="ri-zoom-in-line text-sm" />
            </button>
            <button
              onClick={() => setScale(1)}
              className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white rounded-lg cursor-pointer transition-colors"
            >
              <i className="ri-refresh-line text-sm" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-rose-500/60 text-white rounded-lg cursor-pointer transition-colors ml-2"
            >
              <i className="ri-close-line text-sm" />
            </button>
          </div>
        </div>

        {/* Image */}
        <div className="bg-[#F0F0F0] rounded-b-2xl overflow-hidden relative" style={{ height: "65vh" }}>
          <div className="w-full h-full overflow-auto flex items-center justify-center">
            <img
              src={plan.image}
              alt={plan.titre}
              style={{ transform: `scale(${scale})`, transformOrigin: "center", transition: "transform 0.2s", maxWidth: "100%", maxHeight: "100%" }}
              className="object-contain"
            />
          </div>
          {/* Navigation arrows */}
          {hasPrev && (
            <button
              onClick={onPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white rounded-xl cursor-pointer transition-colors"
            >
              <i className="ri-arrow-left-s-line text-[#0A2342] text-lg" />
            </button>
          )}
          {hasNext && (
            <button
              onClick={onNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white rounded-xl cursor-pointer transition-colors"
            >
              <i className="ri-arrow-right-s-line text-[#0A2342] text-lg" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PlansDocumentsProps {
  projet: Projet;
}

export default function PlansDocuments({ projet }: PlansDocumentsProps) {
  const { t } = useTranslation();
  const plans = getMockPlans(projet);
  const documents = getMockDocuments(projet);
  const [activeSection, setActiveSection] = useState<"plans" | "documents">("plans");
  const [typeFilter, setTypeFilter] = useState<Plan["type"] | "tous">("tous");
  const [docCatFilter, setDocCatFilter] = useState<Document["categorie"] | "tous">("tous");
  const [zoomPlan, setZoomPlan] = useState<Plan | null>(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  const filteredPlans = typeFilter === "tous" ? plans : plans.filter((p) => p.type === typeFilter);
  const filteredDocs = docCatFilter === "tous" ? documents : documents.filter((d) => d.categorie === docCatFilter);

  const openZoom = (plan: Plan) => {
    const idx = filteredPlans.findIndex((p) => p.id === plan.id);
    setZoomIndex(idx);
    setZoomPlan(plan);
  };

  const navigateZoom = (dir: 1 | -1) => {
    const newIdx = zoomIndex + dir;
    if (newIdx >= 0 && newIdx < filteredPlans.length) {
      setZoomIndex(newIdx);
      setZoomPlan(filteredPlans[newIdx]);
    }
  };

  const TYPE_LABELS_I18N: Record<Plan["type"], string> = {
    "plan-etage": t("projet.plans.type.planEtage"),
    "plan-masse": t("projet.plans.type.planMasse"),
    "facade": t("projet.plans.type.facade"),
    "coupe": t("projet.plans.type.coupe"),
  };

  const CAT_LABELS_I18N: Record<Document["categorie"], string> = {
    technique: t("projet.plans.cat.technique"),
    juridique: t("projet.plans.cat.juridique"),
    commercial: t("projet.plans.cat.commercial"),
    administratif: t("projet.plans.cat.administratif"),
  };

  const planTypes: { key: Plan["type"] | "tous"; label: string }[] = [
    { key: "tous", label: t("projet.plans.all") },
    { key: "plan-etage", label: t("projet.plans.floorPlans") },
    { key: "plan-masse", label: t("projet.plans.massePlan") },
    { key: "facade", label: t("projet.plans.facades") },
    { key: "coupe", label: t("projet.plans.coupes") },
  ];

  const docCats: { key: Document["categorie"] | "tous"; label: string }[] = [
    { key: "tous", label: t("projet.plans.all") },
    { key: "technique", label: t("projet.plans.cat.technique") },
    { key: "commercial", label: t("projet.plans.cat.commercial") },
    { key: "juridique", label: t("projet.plans.cat.juridique") },
    { key: "administratif", label: t("projet.plans.cat.administratif") },
  ];

  return (
    <div className="space-y-5">
      {/* Toggle Plans / Documents */}
      <div className="flex gap-2 p-1 bg-[#F8F8F8] rounded-xl w-fit">
        <button
          onClick={() => setActiveSection("plans")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeSection === "plans" ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-[#0A2342]"
          }`}
        >
          <i className="ri-layout-2-line" />
          {t("projet.plans.plans")} ({plans.length})
        </button>
        <button
          onClick={() => setActiveSection("documents")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeSection === "documents" ? "bg-white text-[#0A2342]" : "text-gray-400 hover:text-[#0A2342]"
          }`}
        >
          <i className="ri-folder-open-line" />
          {t("projet.plans.documents")} ({documents.length})
        </button>
      </div>

      {/* Plans section */}
      {activeSection === "plans" && (
        <div>
          <div className="flex gap-2 flex-wrap mb-5">
            {planTypes.map((tp) => (
              <button
                key={tp.key}
                onClick={() => setTypeFilter(tp.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  typeFilter === tp.key ? "bg-[#0A2342] text-white" : "bg-[#F8F8F8] text-gray-500 hover:bg-gray-200"
                }`}
              >
                {tp.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => openZoom(plan)}
                className="group text-left bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A227]/40 transition-all cursor-pointer"
              >
                <div className="relative overflow-hidden" style={{ height: "180px" }}>
                  <img
                    src={plan.image}
                    alt={plan.titre}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 flex items-center justify-center bg-white/90 rounded-2xl">
                      <i className="ri-zoom-in-line text-[#0A2342] text-xl" />
                    </div>
                  </div>
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 bg-[#0A2342]/80 text-white text-[9px] font-bold rounded-lg uppercase tracking-wider">
                      {TYPE_LABELS_I18N[plan.type]}
                    </span>
                  </div>
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm font-bold text-[#0A2342] group-hover:text-[#C9A227] transition-colors">{plan.titre}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[10px] text-gray-400">
                      {plan.etage ?? ""}
                      {plan.superficie ? ` \u2022 ${plan.superficie.toLocaleString()} m\u00b2` : ""}
                    </p>
                    <span className="flex items-center gap-1 text-[10px] text-[#C9A227] font-semibold">
                      <i className="ri-zoom-in-line text-[10px]" /> {t("projet.plans.enlarge")}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {filteredPlans.length === 0 && (
            <div className="text-center py-12">
              <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-xl mx-auto mb-3">
                <i className="ri-layout-2-line text-gray-300 text-xl" />
              </div>
              <p className="text-sm text-gray-400">{t("projet.plans.noPlans")}</p>
            </div>
          )}

          <p className="text-[10px] text-gray-400 mt-4 flex items-center gap-1.5">
            <i className="ri-information-line" />
            {t("projet.plans.clickHint")}
          </p>
        </div>
      )}

      {/* Documents section */}
      {activeSection === "documents" && (
        <div>
          <div className="flex gap-2 flex-wrap mb-5">
            {docCats.map((c) => (
              <button
                key={c.key}
                onClick={() => setDocCatFilter(c.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  docCatFilter === c.key ? "bg-[#0A2342] text-white" : "bg-[#F8F8F8] text-gray-500 hover:bg-gray-200"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-[#C9A227]/30 transition-all group"
              >
                <div className={`w-11 h-11 flex items-center justify-center rounded-xl border flex-shrink-0 ${DOC_COLORS[doc.type]}`}>
                  <i className={`${doc.icon} text-lg`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#0A2342] truncate">{doc.nom}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[10px] text-gray-400">{doc.taille}</span>
                    <span className="text-[10px] text-gray-300">\u2022</span>
                    <span className="text-[10px] text-gray-400">{doc.date}</span>
                    <span className="text-[10px] text-gray-300">\u2022</span>
                    <span className="text-[10px] font-semibold text-gray-400 uppercase">{CAT_LABELS_I18N[doc.categorie]}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${DOC_COLORS[doc.type]}`}>
                    {doc.type.toUpperCase()}
                  </span>
                  <button
                    className="w-9 h-9 flex items-center justify-center bg-[#0A2342] hover:bg-[#C9A227] text-white hover:text-[#0A2342] rounded-xl transition-all cursor-pointer"
                    title={`${t("projet.plans.download")} ${doc.nom}`}
                    onClick={() => {
                      const link = document.createElement("a");
                      link.href = "#";
                      link.download = doc.nom;
                      link.click();
                    }}
                  >
                    <i className="ri-download-2-line text-sm" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredDocs.length === 0 && (
            <div className="text-center py-12">
              <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-xl mx-auto mb-3">
                <i className="ri-folder-open-line text-gray-300 text-xl" />
              </div>
              <p className="text-sm text-gray-400">{t("projet.plans.noDocuments")}</p>
            </div>
          )}

          <div className="mt-6 p-4 bg-[#0A2342]/5 rounded-2xl border border-[#0A2342]/10 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-[#0A2342]">{t("projet.plans.packTitle")}</p>
              <p className="text-xs text-gray-400">{documents.length} {t("projet.plans.packFiles")} — {
                (() => {
                  const total = documents.reduce((s, d) => {
                    const num = parseFloat(d.taille.replace(" Mo", "").replace(" Ko", (parseFloat(d.taille) > 100 ? "" : "/ 1000")));
                    return s + (d.taille.includes("Ko") ? num / 1000 : num);
                  }, 0);
                  return `${total.toFixed(1)} Mo`;
                })()
              }</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-[#0A2342] hover:bg-[#C9A227] text-white hover:text-[#0A2342] font-bold rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap">
              <i className="ri-folder-zip-line" />
              {t("projet.plans.downloadAll")}
            </button>
          </div>
        </div>
      )}

      {/* Zoom Modal */}
      {zoomPlan && (
        <ZoomModal
          plan={zoomPlan}
          onClose={() => setZoomPlan(null)}
          onPrev={() => navigateZoom(-1)}
          onNext={() => navigateZoom(1)}
          hasPrev={zoomIndex > 0}
          hasNext={zoomIndex < filteredPlans.length - 1}
        />
      )}
    </div>
  );
}
