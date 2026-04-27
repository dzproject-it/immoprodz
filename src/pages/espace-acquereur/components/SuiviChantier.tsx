import { useState } from "react";

interface PhaseChantier {
  id: string;
  titre: string;
  description: string;
  avancement: number;
  dateDebut: string;
  dateFin: string;
  statut: "termine" | "en-cours" | "a-venir";
  photos: { url: string; legende: string; date: string }[];
}

interface ProjetChantier {
  id: string;
  nom: string;
  promoteur: string;
  wilaya: string;
  avancementGlobal: number;
  dateDebut: string;
  dateLivraison: string;
  reference: string;
  phases: PhaseChantier[];
  lastUpdate: string;
}

const projetsChantier: ProjetChantier[] = [
  {
    id: "pc1",
    nom: "Résidence Les Jasmin",
    promoteur: "Groupe IMMOTEC Algérie",
    wilaya: "Alger – Hydra",
    avancementGlobal: 75,
    dateDebut: "Janvier 2024",
    dateLivraison: "Décembre 2025",
    reference: "JAS-F4-301",
    lastUpdate: "Il y a 3 jours",
    phases: [
      {
        id: "p1",
        titre: "Terrassement & Fondations",
        description: "Excavation du terrain, coulage des semelles et infrastructure souterraine (parking, réseaux).",
        avancement: 100,
        dateDebut: "Jan 2024",
        dateFin: "Mar 2024",
        statut: "termine",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=construction%20site%20excavation%20Algeria%20foundations%20terrassement%20deep%20trenches%20concrete%20workers%20machinery%20professional%20site%20photography&width=600&height=380&seq=ch1a&orientation=landscape", legende: "Début d'excavation – Jan 2024", date: "15 Jan 2024" },
          { url: "https://readdy.ai/api/search-image?query=concrete%20foundations%20construction%20Algeria%20building%20base%20reinforcement%20steel%20rebar%20poured%20concrete%20site%20workers%20hard%20hat&width=600&height=380&seq=ch1b&orientation=landscape", legende: "Semelles coulées – Fév 2024", date: "20 Fév 2024" },
          { url: "https://readdy.ai/api/search-image?query=completed%20building%20foundations%20Algeria%20construction%20site%20underground%20parking%20level%20concrete%20walls%20waterproofing%20professional%20construction%20photography&width=600&height=380&seq=ch1c&orientation=landscape", legende: "Sous-sol finalisé – Mar 2024", date: "28 Mar 2024" },
        ],
      },
      {
        id: "p2",
        titre: "Structure en béton armé",
        description: "Montée des colonnes, voiles porteurs, dalles et escaliers des 8 niveaux.",
        avancement: 100,
        dateDebut: "Avr 2024",
        dateFin: "Sep 2024",
        statut: "termine",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=reinforced%20concrete%20structure%20construction%20Algeria%20apartment%20building%20columns%20beams%20floors%20rising%20structure%20construction%20workers%20site&width=600&height=380&seq=ch2a&orientation=landscape", legende: "RDC + R+1 – Avr 2024", date: "10 Avr 2024" },
          { url: "https://readdy.ai/api/search-image?query=building%20construction%20progress%20mid%20stages%20Algeria%20concrete%20frame%20rising%20multiple%20floors%20workers%20crane%20machinery%20aerial%20side%20view&width=600&height=380&seq=ch2b&orientation=landscape", legende: "Montée mi-hauteur – Juin 2024", date: "15 Jun 2024" },
          { url: "https://readdy.ai/api/search-image?query=completed%20concrete%20building%20frame%20Algeria%208%20floors%20residential%20building%20structure%20finished%20before%20cladding%20exterior%20clean%20construction%20site&width=600&height=380&seq=ch2c&orientation=landscape", legende: "Structure complète – Sep 2024", date: "25 Sep 2024" },
        ],
      },
      {
        id: "p3",
        titre: "Maçonnerie & Cloisonnement",
        description: "Réalisation des cloisons intérieures, fermetures façades et isolation thermique.",
        avancement: 100,
        dateDebut: "Oct 2024",
        dateFin: "Jan 2025",
        statut: "termine",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=building%20interior%20partition%20walls%20construction%20Algeria%20bricklaying%20workers%20apartment%20residential%20project%20masonry%20professional%20site&width=600&height=380&seq=ch3a&orientation=landscape", legende: "Cloisons RDC – Oct 2024", date: "08 Oct 2024" },
          { url: "https://readdy.ai/api/search-image?query=facade%20cladding%20thermal%20insulation%20building%20Algeria%20residential%20construction%20exterior%20works%20brick%20plaster%20workers%20professional%20site%20construction&width=600&height=380&seq=ch3b&orientation=landscape", legende: "Isolation façade – Déc 2024", date: "12 Déc 2024" },
        ],
      },
      {
        id: "p4",
        titre: "Réseaux & Second œuvre",
        description: "Installation électrique, plomberie, climatisation, ascenseurs et réseaux data.",
        avancement: 85,
        dateDebut: "Fév 2025",
        dateFin: "Jun 2025",
        statut: "en-cours",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=electrical%20plumbing%20installation%20Algeria%20apartment%20building%20interior%20conduits%20pipes%20cables%20workers%20technical%20second%20work%20construction&width=600&height=380&seq=ch4a&orientation=landscape", legende: "Réseau électrique – Fév 2025", date: "14 Fév 2025" },
          { url: "https://readdy.ai/api/search-image?query=elevator%20shaft%20installation%20Algeria%20residential%20building%20lift%20mechanism%20installation%20workers%20professionals%20elevator%20machinery%20technical&width=600&height=380&seq=ch4b&orientation=landscape", legende: "Pose ascenseurs – Mar 2025", date: "20 Mar 2025" },
          { url: "https://readdy.ai/api/search-image?query=plumbing%20pipes%20bathroom%20connections%20Algeria%20apartment%20under%20construction%20technical%20workers%20installation%20professional&width=600&height=380&seq=ch4c&orientation=landscape", legende: "Plomberie en cours – Avr 2025", date: "05 Avr 2025" },
        ],
      },
      {
        id: "p5",
        titre: "Finitions & Revêtements",
        description: "Carrelage, peinture, menuiseries, cuisine équipée et revêtements de qualité.",
        avancement: 30,
        dateDebut: "Jul 2025",
        dateFin: "Nov 2025",
        statut: "en-cours",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=luxury%20apartment%20finishing%20interior%20Algeria%20tiles%20flooring%20installation%20workers%20premium%20marble%20tile%20living%20room%20construction%20finishing%20works&width=600&height=380&seq=ch5a&orientation=landscape", legende: "Carrelage niveaux 1-2 – Juil 2025", date: "12 Jul 2025" },
        ],
      },
      {
        id: "p6",
        titre: "Espaces communs & Livraison",
        description: "Aménagement lobby, parking, espaces verts et réception des clés.",
        avancement: 0,
        dateDebut: "Déc 2025",
        dateFin: "Déc 2025",
        statut: "a-venir",
        photos: [],
      },
    ],
  },
  {
    id: "pc2",
    nom: "Les Terrasses de Constantine",
    promoteur: "EURL Constantine Invest",
    wilaya: "Constantine – El Khroub",
    avancementGlobal: 55,
    dateDebut: "Octobre 2023",
    dateLivraison: "Juin 2026",
    reference: "TC-F4-501",
    lastUpdate: "Il y a 1 semaine",
    phases: [
      {
        id: "p1",
        titre: "Fondations & Infrastructure",
        description: "Terrassement et fondations spéciales (terrain en pente).",
        avancement: 100,
        dateDebut: "Oct 2023",
        dateFin: "Jan 2024",
        statut: "termine",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=hillside%20construction%20foundations%20Constantine%20Algeria%20terraced%20building%20excavation%20slope%20terrain%20special%20foundations%20professional%20site&width=600&height=380&seq=cc1a&orientation=landscape", legende: "Terrassement en pente – Oct 2023", date: "10 Oct 2023" },
        ],
      },
      {
        id: "p2",
        titre: "Structure béton",
        description: "Élévation des 10 niveaux avec terrasses en gradins.",
        avancement: 100,
        dateDebut: "Fév 2024",
        dateFin: "Oct 2024",
        statut: "termine",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=terraced%20apartment%20building%20construction%20Constantine%20Algeria%20mid%20construction%2010%20floors%20reinforced%20concrete%20progress%20site&width=600&height=380&seq=cc2a&orientation=landscape", legende: "Structure complète R+10 – Oct 2024", date: "30 Oct 2024" },
        ],
      },
      {
        id: "p3",
        titre: "Maçonnerie & Façade",
        description: "Cloisons, isolation et revêtement façade pierre naturelle.",
        avancement: 75,
        dateDebut: "Nov 2024",
        dateFin: "Mar 2025",
        statut: "en-cours",
        photos: [
          { url: "https://readdy.ai/api/search-image?query=building%20facade%20stone%20cladding%20Constantine%20Algeria%20residential%20construction%20natural%20stone%20exterior%20premium%20quality%20workers%20professional%20construction&width=600&height=380&seq=cc3a&orientation=landscape", legende: "Pose façade pierre – Fév 2025", date: "18 Fév 2025" },
        ],
      },
      {
        id: "p4",
        titre: "Réseaux techniques",
        description: "Réseaux eau, électricité, gaz, domotique.",
        avancement: 40,
        dateDebut: "Avr 2025",
        dateFin: "Sep 2025",
        statut: "en-cours",
        photos: [],
      },
      {
        id: "p5",
        titre: "Finitions & Livraison",
        description: "Finitions intérieures, aménagements extérieurs et livraison.",
        avancement: 0,
        dateDebut: "Oct 2025",
        dateFin: "Juin 2026",
        statut: "a-venir",
        photos: [],
      },
    ],
  },
];

export default function SuiviChantier() {
  const [projetActif, setProjetActif] = useState(projetsChantier[0]);
  const [phaseSelectee, setPhaseSelectee] = useState<PhaseChantier | null>(projetsChantier[0].phases[3]);
  const [photoSelectee, setPhotoSelectee] = useState<{ url: string; legende: string; date: string } | null>(null);

  const statutConfig = {
    "termine": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", icon: "ri-check-double-line", label: "Terminée" },
    "en-cours": { bg: "bg-[#C9A227]/10", text: "text-[#C9A227]", dot: "bg-[#C9A227]", icon: "ri-loader-4-line", label: "En cours" },
    "a-venir": { bg: "bg-gray-50", text: "text-gray-400", dot: "bg-gray-300", icon: "ri-time-line", label: "À venir" },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#0A2342]">Suivi d'avancement chantier</h3>
          <p className="text-xs text-gray-400 mt-0.5">Timeline photographique de votre projet en cours</p>
        </div>
        <div className="flex items-center gap-2 bg-[#C9A227]/10 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 bg-[#C9A227] rounded-full animate-pulse" />
          <span className="text-xs font-semibold text-[#C9A227]">Mis à jour {projetActif.lastUpdate}</span>
        </div>
      </div>

      {/* Sélecteur de projet */}
      {projetsChantier.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {projetsChantier.map((p) => (
            <button
              key={p.id}
              onClick={() => { setProjetActif(p); setPhaseSelectee(p.phases.find(ph => ph.statut === "en-cours") || p.phases[0]); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${projetActif.id === p.id ? "bg-[#0A2342] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {p.nom}
            </button>
          ))}
        </div>
      )}

      {/* Carte projet */}
      <div className="bg-[#0A2342] rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-5">
        <div className="flex-1 min-w-0">
          <p className="text-white/50 text-xs mb-1">Votre bien réservé</p>
          <p className="text-[#C9A227] font-bold text-lg">{projetActif.nom}</p>
          <p className="text-white/60 text-sm">{projetActif.promoteur} · {projetActif.wilaya}</p>
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-white/50 text-xs">
              <i className="ri-calendar-line text-[#C9A227]" />
              Début : {projetActif.dateDebut}
            </div>
            <div className="flex items-center gap-1.5 text-white/50 text-xs">
              <i className="ri-flag-line text-[#C9A227]" />
              Livraison : {projetActif.dateLivraison}
            </div>
            <div className="flex items-center gap-1.5 text-white/50 text-xs">
              <i className="ri-file-list-line text-[#C9A227]" />
              Réf : {projetActif.reference}
            </div>
          </div>
        </div>
        <div className="shrink-0 text-center">
          <div className="relative w-20 h-20 mx-auto">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
              <circle cx="40" cy="40" r="32" fill="none" stroke="#C9A227" strokeWidth="7"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - projetActif.avancementGlobal / 100)}`}
                strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-white font-bold text-lg leading-none">{projetActif.avancementGlobal}%</span>
              <span className="text-white/40 text-[9px] mt-0.5">Global</span>
            </div>
          </div>
          <p className="text-white/40 text-xs mt-2">Avancement</p>
        </div>
      </div>

      {/* Timeline des phases */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h4 className="text-sm font-bold text-[#0A2342] mb-4 flex items-center gap-2">
          <i className="ri-route-line text-[#C9A227]" />
          Timeline des phases
        </h4>

        <div className="relative">
          {/* Ligne verticale */}
          <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-gray-100" />

          <div className="space-y-3">
            {projetActif.phases.map((phase) => {
              const cfg = statutConfig[phase.statut];
              const isActive = phaseSelectee?.id === phase.id;
              return (
                <button
                  key={phase.id}
                  onClick={() => setPhaseSelectee(isActive ? null : phase)}
                  className={`w-full text-left relative pl-12 transition-all cursor-pointer ${isActive ? "opacity-100" : "opacity-80 hover:opacity-100"}`}
                >
                  {/* Dot sur la timeline */}
                  <div className={`absolute left-3.5 top-3.5 w-3 h-3 rounded-full border-2 border-white ${cfg.dot} z-10`} />

                  <div className={`rounded-xl border p-4 transition-all ${isActive ? "border-[#C9A227] bg-[#C9A227]/5" : "border-gray-100 bg-gray-50/50 hover:border-gray-200"}`}>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                          <i className={`${cfg.icon} mr-1`} />{cfg.label}
                        </span>
                        <span className="text-sm font-bold text-[#0A2342]">{phase.titre}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400">{phase.dateDebut} → {phase.dateFin}</span>
                        {phase.photos.length > 0 && (
                          <span className="flex items-center gap-1 text-xs text-[#C9A227] font-medium">
                            <i className="ri-image-line" />{phase.photos.length} photo{phase.photos.length > 1 ? "s" : ""}
                          </span>
                        )}
                        <i className={`ri-arrow-down-s-line text-gray-400 transition-transform ${isActive ? "rotate-180" : ""}`} />
                      </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-700"
                          style={{
                            width: `${phase.avancement}%`,
                            background: phase.statut === "termine" ? "#10b981" : phase.statut === "en-cours" ? "linear-gradient(90deg,#0A2342,#C9A227)" : "#e5e7eb"
                          }}
                        />
                      </div>
                      <span className={`text-xs font-bold shrink-0 ${phase.statut === "termine" ? "text-emerald-600" : phase.statut === "en-cours" ? "text-[#C9A227]" : "text-gray-300"}`}>
                        {phase.avancement}%
                      </span>
                    </div>

                    {/* Contenu expandé */}
                    {isActive && (
                      <div className="mt-4 pt-4 border-t border-[#C9A227]/20 space-y-4">
                        <p className="text-xs text-gray-500 leading-relaxed">{phase.description}</p>

                        {phase.photos.length > 0 ? (
                          <div>
                            <p className="text-xs font-semibold text-[#0A2342] mb-3 flex items-center gap-1.5">
                              <i className="ri-camera-line text-[#C9A227]" />
                              Photos de chantier ({phase.photos.length})
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {phase.photos.map((photo, idx) => (
                                <button
                                  key={idx}
                                  onClick={(e) => { e.stopPropagation(); setPhotoSelectee(photo); }}
                                  className="relative group rounded-xl overflow-hidden cursor-pointer border border-gray-100"
                                >
                                  <div className="w-full h-36">
                                    <img
                                      src={photo.url}
                                      alt={photo.legende}
                                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                    />
                                  </div>
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                  <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                    <p className="text-white text-[10px] font-medium leading-tight">{photo.legende}</p>
                                  </div>
                                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                                      <i className="ri-zoom-in-line text-white text-xs" />
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                            <i className="ri-image-line text-gray-300 text-lg" />
                            <p className="text-xs text-gray-400">Photos disponibles dès le début des travaux</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Prochaine étape */}
      {(() => {
        const prochaine = projetActif.phases.find(p => p.statut === "a-venir");
        if (!prochaine) return null;
        return (
          <div className="flex items-center gap-4 p-4 bg-[#0A2342]/5 border border-[#0A2342]/10 rounded-xl">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#0A2342]/10 shrink-0">
              <i className="ri-flag-2-line text-[#0A2342] text-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#0A2342]">Prochaine étape prévue</p>
              <p className="text-xs text-gray-500 mt-0.5">{prochaine.titre} — début {prochaine.dateDebut}</p>
            </div>
            <span className="shrink-0 text-xs font-semibold px-3 py-1.5 bg-[#0A2342] text-white rounded-full whitespace-nowrap">
              {prochaine.dateDebut}
            </span>
          </div>
        );
      })()}

      {/* Modal photo plein écran */}
      {photoSelectee && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPhotoSelectee(null)}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPhotoSelectee(null)}
              className="absolute -top-10 right-0 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
            >
              <i className="ri-close-line text-xl" />
            </button>
            <div className="w-full h-auto rounded-xl overflow-hidden">
              <img src={photoSelectee.url} alt={photoSelectee.legende} className="w-full h-auto object-cover" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-white font-medium text-sm">{photoSelectee.legende}</p>
              <p className="text-white/40 text-xs">{photoSelectee.date}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
