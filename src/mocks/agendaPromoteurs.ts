export interface EvenementPromoteur {
  id: string;
  titre: string;
  type: "Portes ouvertes" | "Journée de vente" | "Conférence" | "Inauguration" | "Visite chantier";
  promoteur: string;
  logoPromoteur: string;
  projet: string;
  projetId: string;
  wilaya: string;
  adresse: string;
  date: string;
  heureDebut: string;
  heureFin: string;
  description: string;
  image: string;
  capacite: number;
  inscrits: number;
  gratuit: boolean;
  tags: string[];
  statut: "À venir" | "Aujourd'hui" | "Complet" | "Terminé";
  offresExclusives?: string[];
}

export const evenementsPromoteurs: EvenementPromoteur[] = [
  {
    id: "ev1",
    titre: "Portes Ouvertes — Résidence Les Jasmin",
    type: "Portes ouvertes",
    promoteur: "Groupe IMMOTEC Algérie",
    logoPromoteur: "https://readdy.ai/api/search-image?query=modern%20real%20estate%20company%20logo%20Algeria%20professional%20branding%20minimalist%20clean%20dark%20background%20gold%20letters&width=80&height=80&seq=logo1&orientation=squarish",
    projet: "Résidence Les Jasmin",
    projetId: "1",
    wilaya: "Alger",
    adresse: "Rue des Hydrangées, Hydra, Alger",
    date: "2026-04-26",
    heureDebut: "09:00",
    heureFin: "17:00",
    description: "Découvrez en exclusivité nos appartements F3, F4 et duplex haut standing à Hydra. Nos conseillers seront présents pour vous guider, répondre à vos questions et vous accompagner dans votre projet d'acquisition. Offres de réservation spéciales pour les participants.",
    image: "https://readdy.ai/api/search-image?query=open%20house%20real%20estate%20event%20Algeria%20luxury%20apartment%20building%20modern%20architecture%20people%20visiting%20property%20professional%20photography%20daytime%20sunny&width=800&height=450&seq=ev1&orientation=landscape",
    capacite: 80,
    inscrits: 62,
    gratuit: true,
    tags: ["Haut standing", "Hydra", "F3/F4/Duplex"],
    statut: "À venir",
    offresExclusives: ["Réduction 5% sur réservation le jour même", "Parking offert 1 an"],
  },
  {
    id: "ev2",
    titre: "Journée de vente — Cité El Amal",
    type: "Journée de vente",
    promoteur: "SARL Bâti Maghreb",
    logoPromoteur: "https://readdy.ai/api/search-image?query=construction%20real%20estate%20company%20logo%20Algeria%20professional%20modern%20typography%20simple%20clean%20geometric%20mark&width=80&height=80&seq=logo2&orientation=squarish",
    projet: "Cité El Amal",
    projetId: "2",
    wilaya: "Oran",
    adresse: "Avenue du 1er Novembre, Bir El Djir, Oran",
    date: "2026-04-27",
    heureDebut: "08:30",
    heureFin: "16:00",
    description: "Profitez de notre journée exceptionnelle de vente pour signer votre contrat de réservation sur place. Financement CNL et LPA disponibles. Simulation sur-mesure avec nos conseillers financiers partenaires CPA et CNEP.",
    image: "https://readdy.ai/api/search-image?query=real%20estate%20sales%20event%20Algeria%20promotionnel%20apartment%20residential%20building%20signing%20contracts%20clients%20advisors%20office%20modern%20setting&width=800&height=450&seq=ev2&orientation=landscape",
    capacite: 120,
    inscrits: 98,
    gratuit: true,
    tags: ["Promotionnel", "CNL", "LPA", "Oran"],
    statut: "À venir",
    offresExclusives: ["Frais de notaire offerts", "3 ans de charges offertes"],
  },
  {
    id: "ev3",
    titre: "Inauguration — Annaba Bay Phase 1",
    type: "Inauguration",
    promoteur: "Groupe Baie d'Annaba",
    logoPromoteur: "https://readdy.ai/api/search-image?query=premium%20coastal%20real%20estate%20brand%20logo%20Algeria%20bay%20sea%20blue%20gold%20minimalist%20professional%20lettermark&width=80&height=80&seq=logo3&orientation=squarish",
    projet: "Résidence Annaba Bay",
    projetId: "6",
    wilaya: "Annaba",
    adresse: "Corniche Annaba, Boulevard de la Mer",
    date: "2026-04-22",
    heureDebut: "10:00",
    heureFin: "18:00",
    description: "Nous vous convions à l'inauguration de la première phase de notre résidence de prestige en bord de mer. Visite guidée des appartements témoins, cocktail de bienvenue et présentation exclusive de la deuxième phase avec des offres de lancement exceptionnelles.",
    image: "https://readdy.ai/api/search-image?query=real%20estate%20inauguration%20ceremony%20Algeria%20beachfront%20luxury%20residential%20building%20ribbon%20cutting%20celebration%20elegant%20event%20Mediterranean%20sea%20view&width=800&height=450&seq=ev3&orientation=landscape",
    capacite: 200,
    inscrits: 200,
    gratuit: true,
    tags: ["Inauguration", "Annaba", "Bord de mer", "Haut standing"],
    statut: "Aujourd'hui",
    offresExclusives: ["Prix de lancement Phase 2", "Cocktail offert"],
  },
  {
    id: "ev4",
    titre: "Visite chantier — Les Terrasses de Constantine",
    type: "Visite chantier",
    promoteur: "EURL Constantine Invest",
    logoPromoteur: "https://readdy.ai/api/search-image?query=real%20estate%20investment%20company%20logo%20Constantine%20Algeria%20modern%20elegant%20gold%20dark%20typography%20professional%20brand%20mark&width=80&height=80&seq=logo4&orientation=squarish",
    projet: "Les Terrasses de Constantine",
    projetId: "3",
    wilaya: "Constantine",
    adresse: "Route d'El Khroub, Constantine",
    date: "2026-05-03",
    heureDebut: "09:00",
    heureFin: "12:00",
    description: "Visitez le chantier en cours de votre future résidence ! Casques et gilets de sécurité fournis. Un ingénieur du projet vous présentera l'avancement des travaux, les délais et les matériaux utilisés. Réservation obligatoire, places limitées.",
    image: "https://readdy.ai/api/search-image?query=construction%20site%20visit%20Algeria%20real%20estate%20project%20tour%20visitors%20hard%20hats%20safety%20vests%20building%20progress%20concrete%20structure%20professionals&width=800&height=450&seq=ev4&orientation=landscape",
    capacite: 30,
    inscrits: 24,
    gratuit: true,
    tags: ["Chantier", "Constantine", "Haut standing"],
    statut: "À venir",
  },
  {
    id: "ev5",
    titre: "Conférence Financement — CNL & Crédit Bancaire 2026",
    type: "Conférence",
    promoteur: "Groupe IMMOTEC Algérie",
    logoPromoteur: "https://readdy.ai/api/search-image?query=modern%20real%20estate%20company%20logo%20Algeria%20professional%20branding%20minimalist%20clean%20dark%20background%20gold%20letters&width=80&height=80&seq=logo1b&orientation=squarish",
    projet: "Tour Business Center Sétif",
    projetId: "5",
    wilaya: "Sétif",
    adresse: "Hôtel El Hidhab, Avenue de l'ALN, Sétif",
    date: "2026-05-10",
    heureDebut: "14:00",
    heureFin: "17:30",
    description: "Rejoignez notre conférence dédiée aux nouvelles modalités de financement immobilier en Algérie pour 2026. Experts CNL, CPA et notaires présents. Simulez votre financement en direct et posez vos questions à nos spécialistes.",
    image: "https://readdy.ai/api/search-image?query=real%20estate%20conference%20Algeria%20professional%20seminar%20audience%20speakers%20modern%20conference%20room%20presentation%20financing%20mortgage%20banking%20experts&width=800&height=450&seq=ev5&orientation=landscape",
    capacite: 150,
    inscrits: 87,
    gratuit: true,
    tags: ["CNL", "Financement", "Notaire", "Sétif"],
    statut: "À venir",
  },
  {
    id: "ev6",
    titre: "Journée Portes Ouvertes — Lotissement Ghazala",
    type: "Portes ouvertes",
    promoteur: "SPA Tipaza Immobilier",
    logoPromoteur: "https://readdy.ai/api/search-image?query=coastal%20real%20estate%20company%20logo%20Tipaza%20Algeria%20modern%20simple%20geometric%20blue%20sea%20architecture%20brand&width=80&height=80&seq=logo5&orientation=squarish",
    projet: "Lotissement Ghazala",
    projetId: "4",
    wilaya: "Tipaza",
    adresse: "Route de Koléa, Tipaza",
    date: "2026-05-17",
    heureDebut: "09:00",
    heureFin: "15:00",
    description: "Venez découvrir nos parcelles viabilisées à Koléa, à seulement 15 km de la mer. Plans de masse, présentation des réseaux et démonstration des commodités disponibles. Devenez propriétaire d'un terrain prêt à construire avec toutes les viabilités déjà réalisées.",
    image: "https://readdy.ai/api/search-image?query=land%20real%20estate%20open%20house%20Algeria%20housing%20plot%20subdivision%20showing%20site%20outdoor%20sunny%20day%20families%20visitors%20promoter%20Tipaza&width=800&height=450&seq=ev6&orientation=landscape",
    capacite: 60,
    inscrits: 19,
    gratuit: true,
    tags: ["Lotissement", "Terrain", "Tipaza", "Koléa"],
    statut: "À venir",
  },
];
