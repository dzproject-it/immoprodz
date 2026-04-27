export interface WilayaAnnuaire {
  id: string;
  nom: string;
  code: string;
  region: "Centre" | "Est" | "Ouest" | "Sud";
  prixMedianM2: number;
  variationAnnuelle: number;
  nbProjetsActifs: number;
  nbPromoteurs: number;
  nbBiensDisponibles: number;
  tauxVente: number;
  topPromoteurs: { id: string; nom: string; note: number; nbProjets: number }[];
  typesPopulaires: string[];
  communesPrincipales: string[];
  description: string;
  image: string;
  coordonnees: { lat: number; lng: number };
  scoreActivite: number; // 0-100
}

export const annuaireWilayas: WilayaAnnuaire[] = [
  {
    id: "w-alger",
    nom: "Alger",
    code: "16",
    region: "Centre",
    prixMedianM2: 310000,
    variationAnnuelle: 8.2,
    nbProjetsActifs: 47,
    nbPromoteurs: 24,
    nbBiensDisponibles: 1840,
    tauxVente: 78,
    topPromoteurs: [
      { id: "p1", nom: "Groupe IMMOTEC Algérie", note: 4.8, nbProjets: 28 },
      { id: "p4", nom: "SPA Tipaza Immobilier", note: 4.3, nbProjets: 8 },
      { id: "p5", nom: "North Africa Real Estate", note: 4.6, nbProjets: 11 },
    ],
    typesPopulaires: ["Résidence", "Immeuble", "Local commercial"],
    communesPrincipales: ["Ben Aknoun", "Hydra", "Bir Mourad Raïs", "Kouba", "El Harrach"],
    description: "Capitale économique de l&apos;Algérie, Alger concentre le marché immobilier le plus actif du pays avec des prix au m² parmi les plus élevés. La demande en résidences haut de gamme y est particulièrement forte.",
    image: "https://readdy.ai/api/search-image?query=Alger%20Algeria%20capital%20city%20modern%20skyline%20real%20estate%20buildings%20boulevard%20seafront%20beautiful%20architecture%20aerial%20view%20Mediterranean%20coast&width=800&height=480&seq=wilaya-alger&orientation=landscape",
    coordonnees: { lat: 36.7372, lng: 3.0869 },
    scoreActivite: 95,
  },
  {
    id: "w-oran",
    nom: "Oran",
    code: "31",
    region: "Ouest",
    prixMedianM2: 145000,
    variationAnnuelle: 5.7,
    nbProjetsActifs: 32,
    nbPromoteurs: 16,
    nbBiensDisponibles: 1120,
    tauxVente: 82,
    topPromoteurs: [
      { id: "p2", nom: "SARL Bâti Maghreb", note: 4.5, nbProjets: 42 },
    ],
    typesPopulaires: ["Résidence", "Lotissement", "Logement promotionnel"],
    communesPrincipales: ["Es Senia", "Bir El Djir", "Aïn El Turck", "Arzew"],
    description: "Deuxième ville d&apos;Algérie, Oran est un pôle économique majeur de l&apos;Ouest avec un marché immobilier dynamique orienté vers le logement promotionnel et les lotissements viabilisés.",
    image: "https://readdy.ai/api/search-image?query=Oran%20Algeria%20city%20panorama%20real%20estate%20construction%20residential%20buildings%20modern%20architecture%20urban%20development%20Mediterranean&width=800&height=480&seq=wilaya-oran&orientation=landscape",
    coordonnees: { lat: 35.6987, lng: -0.6349 },
    scoreActivite: 82,
  },
  {
    id: "w-constantine",
    nom: "Constantine",
    code: "25",
    region: "Est",
    prixMedianM2: 285000,
    variationAnnuelle: 6.4,
    nbProjetsActifs: 19,
    nbPromoteurs: 9,
    nbBiensDisponibles: 620,
    tauxVente: 67,
    topPromoteurs: [
      { id: "p3", nom: "EURL Constantine Invest", note: 4.7, nbProjets: 15 },
    ],
    typesPopulaires: ["Résidence haut de gamme", "Immeuble", "Villa"],
    communesPrincipales: ["El Khroub", "Hamma Bouziane", "Aïn Abid", "Didouche Mourad"],
    description: "Cité millénaire des ponts suspendus, Constantine attire les promoteurs de haut standing grâce à son cadre architectural unique et sa position stratégique entre Alger et Annaba.",
    image: "https://readdy.ai/api/search-image?query=Constantine%20Algeria%20city%20suspended%20bridges%20aerial%20view%20stunning%20rock%20cliffs%20ancient%20city%20architecture%20unique%20landscape&width=800&height=480&seq=wilaya-constantine&orientation=landscape",
    coordonnees: { lat: 36.3650, lng: 6.6147 },
    scoreActivite: 68,
  },
  {
    id: "w-annaba",
    nom: "Annaba",
    code: "23",
    region: "Est",
    prixMedianM2: 220000,
    variationAnnuelle: 9.1,
    nbProjetsActifs: 14,
    nbPromoteurs: 7,
    nbBiensDisponibles: 480,
    tauxVente: 68,
    topPromoteurs: [
      { id: "p6", nom: "Groupe Baie d&apos;Annaba", note: 4.9, nbProjets: 7 },
    ],
    typesPopulaires: ["Résidence balnéaire", "Villa", "Appartement standing"],
    communesPrincipales: ["El Bouni", "Sidi Amar", "El Hadjar", "Berrahal"],
    description: "Perle de l&apos;Est algérien, Annaba bénéficie d&apos;un positionnement balnéaire unique qui en fait une destination prisée pour l&apos;immobilier de luxe et les résidences secondaires.",
    image: "https://readdy.ai/api/search-image?query=Annaba%20Algeria%20bay%20Mediterranean%20seafront%20beautiful%20coastal%20city%20real%20estate%20luxury%20residential%20beachfront%20blue%20sea&width=800&height=480&seq=wilaya-annaba&orientation=landscape",
    coordonnees: { lat: 36.9000, lng: 7.7667 },
    scoreActivite: 72,
  },
  {
    id: "w-setif",
    nom: "Sétif",
    code: "19",
    region: "Est",
    prixMedianM2: 195000,
    variationAnnuelle: 7.3,
    nbProjetsActifs: 22,
    nbPromoteurs: 11,
    nbBiensDisponibles: 780,
    tauxVente: 61,
    topPromoteurs: [
      { id: "p5", nom: "SARL North Africa Real Estate", note: 4.6, nbProjets: 11 },
    ],
    typesPopulaires: ["Local commercial", "Immeuble mixte", "Résidence"],
    communesPrincipales: ["El Eulma", "Aïn Arnat", "Bougaa", "Amoucha"],
    description: "Capitale des Hauts Plateaux et hub économique de l&apos;Est, Sétif connaît un essor immobilier commercial important grâce à son dynamisme industriel et sa jeune population.",
    image: "https://readdy.ai/api/search-image?query=Setif%20Algeria%20modern%20city%20high%20plateau%20economic%20center%20commercial%20real%20estate%20buildings%20urban%20skyline%20development&width=800&height=480&seq=wilaya-setif&orientation=landscape",
    coordonnees: { lat: 36.1898, lng: 5.4106 },
    scoreActivite: 65,
  },
  {
    id: "w-tipaza",
    nom: "Tipaza",
    code: "42",
    region: "Centre",
    prixMedianM2: 95000,
    variationAnnuelle: 4.2,
    nbProjetsActifs: 11,
    nbPromoteurs: 5,
    nbBiensDisponibles: 320,
    tauxVente: 88,
    topPromoteurs: [
      { id: "p4", nom: "SPA Tipaza Immobilier", note: 4.3, nbProjets: 8 },
    ],
    typesPopulaires: ["Lotissement", "Villa balnéaire", "Terrain viabilisé"],
    communesPrincipales: ["Koléa", "Hadjout", "Cherchell", "Fouka", "Bou Ismaïl"],
    description: "Wilaya côtière aux portes d&apos;Alger, Tipaza est le paradis des lotissements viabilisés et des villas balnéaires avec un taux de vente parmi les plus élevés du pays.",
    image: "https://readdy.ai/api/search-image?query=Tipaza%20Algeria%20coast%20Mediterranean%20sea%20villas%20residential%20houses%20green%20landscape%20ancient%20ruins%20seaside%20beautiful&width=800&height=480&seq=wilaya-tipaza&orientation=landscape",
    coordonnees: { lat: 36.5894, lng: 2.4444 },
    scoreActivite: 58,
  },
  {
    id: "w-blida",
    nom: "Blida",
    code: "09",
    region: "Centre",
    prixMedianM2: 175000,
    variationAnnuelle: 5.1,
    nbProjetsActifs: 18,
    nbPromoteurs: 8,
    nbBiensDisponibles: 640,
    tauxVente: 74,
    topPromoteurs: [
      { id: "p1", nom: "Groupe IMMOTEC Algérie", note: 4.8, nbProjets: 28 },
      { id: "p2", nom: "SARL Bâti Maghreb", note: 4.5, nbProjets: 42 },
    ],
    typesPopulaires: ["Résidence", "Logement promotionnel", "Appartement"],
    communesPrincipales: ["Boufarik", "Larbaa", "Meftah", "Bouinan", "Chréa"],
    description: "La Rose des vents de l&apos;Atlas, Blida offre un marché résidentiel abordable à proximité d&apos;Alger, idéal pour les primo-accédants et les logements promotionnels CNL.",
    image: "https://readdy.ai/api/search-image?query=Blida%20Algeria%20Atlas%20mountain%20city%20roses%20garden%20residential%20buildings%20modern%20construction%20panoramic%20view%20green&width=800&height=480&seq=wilaya-blida&orientation=landscape",
    coordonnees: { lat: 36.4719, lng: 2.8277 },
    scoreActivite: 70,
  },
  {
    id: "w-bejaia",
    nom: "Béjaïa",
    code: "06",
    region: "Est",
    prixMedianM2: 160000,
    variationAnnuelle: 6.8,
    nbProjetsActifs: 13,
    nbPromoteurs: 6,
    nbBiensDisponibles: 390,
    tauxVente: 71,
    topPromoteurs: [
      { id: "p3", nom: "EURL Constantine Invest", note: 4.7, nbProjets: 15 },
    ],
    typesPopulaires: ["Villa", "Résidence", "Appartement vue mer"],
    communesPrincipales: ["Béjaïa Ville", "Aokas", "Tichy", "El Kseur", "Akbou"],
    description: "Bijou de la côte Kabyle, Béjaïa séduit par son cadre naturel exceptionnel entre mer et montagne, attirant les projets résidentiels haut de gamme et les résidences touristiques.",
    image: "https://readdy.ai/api/search-image?query=Bejaia%20Algeria%20Kabylie%20coast%20sea%20mountain%20beautiful%20panoramic%20view%20residential%20city%20architecture%20Mediterranean&width=800&height=480&seq=wilaya-bejaia&orientation=landscape",
    coordonnees: { lat: 36.7506, lng: 5.0565 },
    scoreActivite: 62,
  },
];
