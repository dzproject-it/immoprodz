export interface Bien {
  id: string;
  type: string;
  superficie: number;
  prix: number;
  disponibilite: "Disponible" | "Réservé" | "Vendu";
  etage: number;
  reference: string;
}

export interface Projet {
  id: string;
  nom: string;
  wilaya: string;
  commune: string;
  type: "Résidence" | "Immeuble" | "Lotissement" | "Local commercial";
  gamme: "Économique" | "Promotionnel" | "Haut standing";
  avancement: number;
  prixMin: number;
  prixMax: number;
  disponibilite: "Disponible" | "Réservé" | "Vendu";
  image: string;
  images: string[];
  description: string;
  nbEtages: number;
  nbAppartements: number;
  nbLocaux: number;
  nbParkings: number;
  ascenseur: boolean;
  conformiteCNL: boolean;
  conformiteLPA: boolean;
  promoteur: string;
  datelivraison: string;
  biens: Bien[];
  lat: number;
  lng: number;
  superficie: number;
  videoUrl?: string;
  dateAjout?: string;
  isNew?: boolean;
}

export const projets: Projet[] = [
  {
    id: "1",
    nom: "Résidence Les Jasmin",
    wilaya: "Alger",
    commune: "Hydra",
    type: "Résidence",
    gamme: "Haut standing",
    avancement: 75,
    prixMin: 28000000,
    prixMax: 75000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20aerial%20view%20clean%20white%20facade%20palm%20trees%20driveway%20elegant%20architecture&width=800&height=500&seq=proj1&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=modern%20luxury%20apartment%20building%20Algeria%20Algiers%20premium%20residential%20complex%20aerial%20view%20clean%20white%20facade%20palm%20trees%20elegant%20architecture&width=1200&height=700&seq=proj1a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=luxury%20apartment%20interior%20living%20room%20Algeria%20modern%20design%20premium%20furniture%20bright%20natural%20light%20open%20plan&width=1200&height=700&seq=proj1b&orientation=landscape",
      "https://readdy.ai/api/search-image?query=rooftop%20garden%20terrace%20luxury%20residential%20building%20Algeria%20panoramic%20city%20view%20Algiers%20Mediterranean&width=1200&height=700&seq=proj1c&orientation=landscape",
      "https://readdy.ai/api/search-image?query=modern%20lobby%20entrance%20luxury%20apartment%20building%20Algeria%20marble%20floor%20reception%20elegant%20lighting&width=1200&height=700&seq=proj1d&orientation=landscape",
    ],
    description: "La Résidence Les Jasmin est un projet haut standing situé au cœur de Hydra, l'un des quartiers les plus prisés d'Alger. Ce complexe résidentiel de prestige offre des appartements lumineux avec des finitions de qualité supérieure, des espaces verts aménagés et une vue panoramique sur la Méditerranée. Chaque appartement bénéficie de matériaux nobles, de grandes terrasses et d'une domotique intégrée.",
    nbEtages: 8,
    nbAppartements: 48,
    nbLocaux: 4,
    nbParkings: 60,
    ascenseur: true,
    conformiteCNL: false,
    conformiteLPA: false,
    promoteur: "Groupe IMMOTEC Algérie",
    datelivraison: "Décembre 2025",
    dateAjout: "2026-04-18",
    isNew: true,
    lat: 36.7371,
    lng: 3.0417,
    superficie: 3200,
    biens: [
      { id: "b1", type: "F3", superficie: 105, prix: 28000000, disponibilite: "Disponible", etage: 2, reference: "JAS-F3-201" },
      { id: "b2", type: "F4", superficie: 135, prix: 36000000, disponibilite: "Disponible", etage: 3, reference: "JAS-F4-301" },
      { id: "b3", type: "F4", superficie: 140, prix: 38000000, disponibilite: "Réservé", etage: 4, reference: "JAS-F4-401" },
      { id: "b4", type: "Duplex", superficie: 210, prix: 65000000, disponibilite: "Disponible", etage: 7, reference: "JAS-DUP-701" },
      { id: "b5", type: "Duplex", superficie: 225, prix: 75000000, disponibilite: "Vendu", etage: 8, reference: "JAS-DUP-801" },
      { id: "b6", type: "F2", superficie: 78, prix: 22000000, disponibilite: "Disponible", etage: 1, reference: "JAS-F2-101" },
      { id: "b7", type: "Local", superficie: 65, prix: 18000000, disponibilite: "Disponible", etage: 0, reference: "JAS-LOC-001" },
      { id: "b8", type: "F3", superficie: 110, prix: 30000000, disponibilite: "Réservé", etage: 5, reference: "JAS-F3-501" },
    ],
  },
  {
    id: "2",
    nom: "Cité El Amal",
    wilaya: "Oran",
    commune: "Bir El Djir",
    type: "Résidence",
    gamme: "Promotionnel",
    avancement: 90,
    prixMin: 12000000,
    prixMax: 22000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=modern%20affordable%20apartment%20complex%20Algeria%20Oran%20residential%20building%20white%20beige%20facade%20social%20housing%20promotion%20immobilier%20clean&width=800&height=500&seq=proj2&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=modern%20affordable%20apartment%20complex%20Algeria%20Oran%20residential%20building%20white%20beige%20facade%20social%20housing%20promotion%20immobilier&width=1200&height=700&seq=proj2a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=apartment%20interior%20modern%20kitchen%20living%20dining%20Algeria%20promotionnel%20quality%20finish%20bright&width=1200&height=700&seq=proj2b&orientation=landscape",
    ],
    description: "La Cité El Amal est un programme promotionnel de qualité offrant des logements accessibles à Bir El Djir, commune en pleine expansion dans la wilaya d'Oran. Idéalement situé à proximité des commodités et des axes routiers principaux, ce projet bénéficie d'un environnement calme et sécurisé.",
    nbEtages: 6,
    nbAppartements: 72,
    nbLocaux: 8,
    nbParkings: 80,
    ascenseur: true,
    conformiteCNL: true,
    conformiteLPA: true,
    promoteur: "SARL Bâti Maghreb",
    datelivraison: "Mars 2025",
    dateAjout: "2026-04-10",
    isNew: true,
    lat: 35.7412,
    lng: -0.6218,
    superficie: 4500,
    biens: [
      { id: "b9", type: "F2", superficie: 68, prix: 12000000, disponibilite: "Disponible", etage: 1, reference: "ELA-F2-101" },
      { id: "b10", type: "F3", superficie: 88, prix: 16500000, disponibilite: "Disponible", etage: 2, reference: "ELA-F3-201" },
      { id: "b11", type: "F4", superficie: 108, prix: 22000000, disponibilite: "Réservé", etage: 3, reference: "ELA-F4-301" },
      { id: "b12", type: "F2", superficie: 70, prix: 13000000, disponibilite: "Vendu", etage: 4, reference: "ELA-F2-401" },
      { id: "b13", type: "F3", superficie: 90, prix: 17000000, disponibilite: "Disponible", etage: 5, reference: "ELA-F3-501" },
    ],
  },
  {
    id: "3",
    nom: "Les Terrasses de Constantine",
    wilaya: "Constantine",
    commune: "El Khroub",
    type: "Résidence",
    gamme: "Haut standing",
    avancement: 55,
    prixMin: 32000000,
    prixMax: 90000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=premium%20luxury%20apartment%20complex%20Constantine%20Algeria%20hillside%20terraced%20building%20panoramic%20view%20stone%20architecture%20Mediterranean&width=800&height=500&seq=proj3&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=premium%20luxury%20apartment%20complex%20Constantine%20Algeria%20hillside%20terraced%20building%20panoramic%20view%20stone%20architecture%20Mediterranean&width=1200&height=700&seq=proj3a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=high%20end%20apartment%20interior%20Constantine%20Algeria%20panoramic%20windows%20mountain%20view%20modern%20luxury&width=1200&height=700&seq=proj3b&orientation=landscape",
    ],
    description: "Projet de prestige sur les hauteurs d'El Khroub offrant une vue imprenable sur la ville de Constantine. Architecture contemporaine intégrant des matériaux locaux nobles. Chaque résidence dispose de grandes terrasses privatives et d'un jardin commun paysagé.",
    nbEtages: 10,
    nbAppartements: 60,
    nbLocaux: 6,
    nbParkings: 70,
    ascenseur: true,
    conformiteCNL: false,
    conformiteLPA: false,
    promoteur: "EURL Constantine Invest",
    datelivraison: "Juin 2026",
    dateAjout: "2026-03-25",
    lat: 36.3538,
    lng: 6.6922,
    superficie: 5200,
    biens: [
      { id: "b14", type: "F3", superficie: 115, prix: 32000000, disponibilite: "Disponible", etage: 2, reference: "TC-F3-201" },
      { id: "b15", type: "F4", superficie: 148, prix: 45000000, disponibilite: "Disponible", etage: 5, reference: "TC-F4-501" },
      { id: "b16", type: "Duplex", superficie: 240, prix: 90000000, disponibilite: "Disponible", etage: 9, reference: "TC-DUP-901" },
    ],
  },
  {
    id: "4",
    nom: "Lotissement Ghazala",
    wilaya: "Tipaza",
    commune: "Koléa",
    type: "Lotissement",
    gamme: "Promotionnel",
    avancement: 100,
    prixMin: 8500000,
    prixMax: 15000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=modern%20housing%20subdivision%20Algeria%20Tipaza%20individual%20villas%20plots%20land%20development%20aerial%20view%20green%20spaces%20roads%20infrastructure&width=800&height=500&seq=proj4&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=modern%20housing%20subdivision%20Algeria%20Tipaza%20individual%20villas%20plots%20land%20development%20aerial%20view%20green%20spaces&width=1200&height=700&seq=proj4a&orientation=landscape",
    ],
    description: "Lotissement résidentiel viabilisé situé à Koléa, offrant des parcelles de terrain constructibles à des prix attractifs. Toutes les viabilités sont réalisées (eau, électricité, gaz, assainissement). Cadre de vie agréable à proximité de la mer.",
    nbEtages: 0,
    nbAppartements: 0,
    nbLocaux: 0,
    nbParkings: 0,
    ascenseur: false,
    conformiteCNL: false,
    conformiteLPA: false,
    promoteur: "SPA Tipaza Immobilier",
    datelivraison: "Disponible immédiatement",
    dateAjout: "2026-02-14",
    lat: 36.6384,
    lng: 2.7699,
    superficie: 18000,
    biens: [
      { id: "b17", type: "Local", superficie: 200, prix: 8500000, disponibilite: "Disponible", etage: 0, reference: "GLZ-P-001" },
      { id: "b18", type: "Local", superficie: 250, prix: 10500000, disponibilite: "Disponible", etage: 0, reference: "GLZ-P-002" },
      { id: "b19", type: "Local", superficie: 300, prix: 12000000, disponibilite: "Réservé", etage: 0, reference: "GLZ-P-003" },
      { id: "b20", type: "Local", superficie: 350, prix: 15000000, disponibilite: "Disponible", etage: 0, reference: "GLZ-P-004" },
    ],
  },
  {
    id: "5",
    nom: "Tour Business Center Sétif",
    wilaya: "Sétif",
    commune: "Sétif",
    type: "Local commercial",
    gamme: "Haut standing",
    avancement: 40,
    prixMin: 18000000,
    prixMax: 55000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=modern%20office%20commercial%20tower%20building%20Setif%20Algeria%20business%20center%20glass%20facade%20urban%20development%20city%20center&width=800&height=500&seq=proj5&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=modern%20office%20commercial%20tower%20building%20Setif%20Algeria%20business%20center%20glass%20facade%20urban%20development&width=1200&height=700&seq=proj5a&orientation=landscape",
      "https://readdy.ai/api/search-image?query=modern%20office%20interior%20Algeria%20commercial%20space%20open%20plan%20professional%20workspace%20natural%20light&width=1200&height=700&seq=proj5b&orientation=landscape",
    ],
    description: "Tour de bureaux et commerces au cœur de Sétif, capitale économique de l'Est algérien. Conçue pour accueillir des entreprises, professions libérales et commerces de haut de gamme. Architecture moderne avec façade vitrée, espaces ouverts modulables.",
    nbEtages: 15,
    nbAppartements: 0,
    nbLocaux: 45,
    nbParkings: 50,
    ascenseur: true,
    conformiteCNL: false,
    conformiteLPA: false,
    promoteur: "SARL North Africa Real Estate",
    datelivraison: "Septembre 2026",
    dateAjout: "2026-03-05",
    lat: 36.1905,
    lng: 5.4098,
    superficie: 6800,
    biens: [
      { id: "b21", type: "Local", superficie: 65, prix: 18000000, disponibilite: "Disponible", etage: 1, reference: "TBS-LOC-101" },
      { id: "b22", type: "Local", superficie: 95, prix: 28000000, disponibilite: "Disponible", etage: 3, reference: "TBS-LOC-301" },
      { id: "b23", type: "Local", superficie: 150, prix: 45000000, disponibilite: "Réservé", etage: 8, reference: "TBS-LOC-801" },
      { id: "b24", type: "Local", superficie: 200, prix: 55000000, disponibilite: "Disponible", etage: 12, reference: "TBS-LOC-1201" },
    ],
  },
  {
    id: "6",
    nom: "Résidence Annaba Bay",
    wilaya: "Annaba",
    commune: "Annaba",
    type: "Résidence",
    gamme: "Haut standing",
    avancement: 65,
    prixMin: 25000000,
    prixMax: 60000000,
    disponibilite: "Disponible",
    image: "https://readdy.ai/api/search-image?query=luxury%20beachfront%20apartment%20complex%20Annaba%20Algeria%20Mediterranean%20sea%20view%20modern%20white%20architecture%20swimming%20pool%20garden&width=800&height=500&seq=proj6&orientation=landscape",
    images: [
      "https://readdy.ai/api/search-image?query=luxury%20beachfront%20apartment%20complex%20Annaba%20Algeria%20Mediterranean%20sea%20view%20modern%20white%20architecture%20swimming%20pool&width=1200&height=700&seq=proj6a&orientation=landscape",
    ],
    description: "Résidence de luxe en bord de mer à Annaba, offrant une vue exceptionnelle sur la Méditerranée. Piscine à débordement, spa, salle de sport et espaces verts paysagés. Matériaux haut de gamme importés, architecture contemporaine.",
    nbEtages: 7,
    nbAppartements: 42,
    nbLocaux: 3,
    nbParkings: 55,
    ascenseur: true,
    conformiteCNL: false,
    conformiteLPA: false,
    promoteur: "Groupe Baie d\'Annaba",
    datelivraison: "Avril 2026",
    dateAjout: "2026-04-15",
    isNew: true,
    lat: 36.9012,
    lng: 7.7539,
    superficie: 3800,
    biens: [
      { id: "b25", type: "F3", superficie: 98, prix: 25000000, disponibilite: "Disponible", etage: 2, reference: "ABY-F3-201" },
      { id: "b26", type: "F4", superficie: 128, prix: 38000000, disponibilite: "Disponible", etage: 4, reference: "ABY-F4-401" },
      { id: "b27", type: "Duplex", superficie: 195, prix: 60000000, disponibilite: "Réservé", etage: 6, reference: "ABY-DUP-601" },
    ],
  },
];

export const temoignages = [
  {
    id: "1",
    nom: "Kamel Bensalem",
    poste: "Promoteur immobilier – Alger",
    avis: "ImmoPromDZ a révolutionné la gestion de mes projets. En quelques clics, je publie mes résidences et je gère les réservations en temps réel. Un gain de temps considérable !",
    avatar: "https://readdy.ai/api/search-image?query=professional%20Algerian%20businessman%20portrait%20confident%20smile%20suit%20office%20background%20clean%20headshot&width=100&height=100&seq=temo1&orientation=squarish",
    note: 5,
  },
  {
    id: "2",
    nom: "Nadia Chérif",
    poste: "Directrice – SARL Immo Ouest",
    avis: "La plateforme est intuitive et complète. Nos clients trouvent facilement nos projets par wilaya. Le tableau de bord nous donne une vision claire de toutes nos activités.",
    avatar: "https://readdy.ai/api/search-image?query=professional%20Algerian%20businesswoman%20portrait%20confident%20smile%20elegant%20office%20background%20clean%20headshot&width=100&height=100&seq=temo2&orientation=squarish",
    note: 5,
  },
  {
    id: "3",
    nom: "Abdelkader Messaoud",
    poste: "Promoteur – Constantine",
    avis: "Grâce à ImmoPromDZ, nous avons vendu 30% de nos appartements en ligne avant même le début des travaux. Les clients apprécient la transparence et les informations détaillées.",
    avatar: "https://readdy.ai/api/search-image?query=professional%20Algerian%20male%20entrepreneur%20portrait%20suit%20glasses%20confident%20friendly%20headshot&width=100&height=100&seq=temo3&orientation=squarish",
    note: 5,
  },
  {
    id: "4",
    nom: "Farid Benali",
    poste: "Gérant – Groupe BatiEst",
    avis: "L\'intégration de la carte interactive et des filtres par wilaya est exactement ce dont nous avions besoin pour cibler nos clients à l\'échelle nationale.",
    avatar: "https://readdy.ai/api/search-image?query=professional%20Algerian%20businessman%20middle%20age%20portrait%20formal%20suit%20confident%20headshot%20clean%20background&width=100&height=100&seq=temo4&orientation=squarish",
    note: 4,
  },
];

export const stats = [
  { label: "Projets actifs", valeur: "240+", icone: "ri-building-2-line" },
  { label: "Wilayas couvertes", valeur: "38", icone: "ri-map-pin-line" },
  { label: "Promoteurs inscrits", valeur: "180+", icone: "ri-user-star-line" },
  { label: "Réservations traitées", valeur: "1 200+", icone: "ri-calendar-check-line" },
];

export const partenaires = [
  { nom: "BNA Banque", logo: "ri-bank-line" },
  { nom: "CPA Banque", logo: "ri-bank-line" },
  { nom: "CNEP-Banque", logo: "ri-bank-line" },
  { nom: "DLEP Alger", logo: "ri-government-line" },
  { nom: "APC Oran", logo: "ri-community-line" },
  { nom: "Chambre Notaires", logo: "ri-award-line" },
];
