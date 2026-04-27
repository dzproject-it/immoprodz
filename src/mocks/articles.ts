export interface Article {
  id: string;
  titre: string;
  resume: string;
  categorie: string;
  date: string;
  tempsLecture: string;
  image: string;
  auteur: string;
  slug: string;
}

export const articles: Article[] = [
  {
    id: "1",
    titre: "Le marché immobilier algérien en 2026 : tendances et opportunités",
    resume: "Analyse complète des dynamiques du marché immobilier en Algérie : hausse des prix dans les grandes wilayas, nouveaux pôles d'attraction et perspectives pour les acquéreurs.",
    categorie: "Marché",
    date: "15 Avril 2026",
    tempsLecture: "5 min",
    image: "https://readdy.ai/api/search-image?query=Algeria%20Algiers%20modern%20city%20skyline%20real%20estate%20development%20urban%20growth%20aerial%20photography%20golden%20hour%20warm%20tones%20buildings%20residential%20commercial%20towers%20Mediterranean%20coast&width=800&height=500&seq=art1&orientation=landscape",
    auteur: "Sofiane Hadj Ali",
    slug: "marche-immobilier-algerie-2026",
  },
  {
    id: "2",
    titre: "CNL, LPA, AADL : quel dispositif choisir pour financer son logement ?",
    resume: "Guide complet des dispositifs d'aide à l'accession au logement en Algérie. Conditions d'éligibilité, plafonds de revenus, délais et démarches à suivre pas à pas.",
    categorie: "Financement",
    date: "8 Avril 2026",
    tempsLecture: "7 min",
    image: "https://readdy.ai/api/search-image?query=Algerian%20family%20couple%20signing%20real%20estate%20contract%20bank%20loan%20mortgage%20financing%20documents%20professional%20office%20clean%20bright%20modern%20interior&width=800&height=500&seq=art2&orientation=landscape",
    auteur: "Meriem Boudiaf",
    slug: "cnl-lpa-aadl-financement-logement",
  },
  {
    id: "3",
    titre: "Top 5 des wilayas à fort potentiel immobilier en dehors d'Alger",
    resume: "Oran, Sétif, Annaba, Constantine, Tlemcen… Ces villes affichent une demande locative et d'achat en forte progression. Décryptage des opportunités par wilaya.",
    categorie: "Investissement",
    date: "1er Avril 2026",
    tempsLecture: "6 min",
    image: "https://readdy.ai/api/search-image?query=Oran%20Algeria%20coastal%20city%20aerial%20view%20modern%20residential%20buildings%20Mediterranean%20real%20estate%20development%20urban%20landscape%20beautiful%20panorama&width=800&height=500&seq=art3&orientation=landscape",
    auteur: "Karim Ferhat",
    slug: "top-wilayas-potentiel-immobilier",
  },
  {
    id: "4",
    titre: "Comment vérifier la fiabilité d'un promoteur immobilier en Algérie ?",
    resume: "Registre de commerce, agrément DLEP, avis clients, état d'avancement des chantiers… Tous les critères à vérifier avant de signer une réservation.",
    categorie: "Conseils",
    date: "22 Mars 2026",
    tempsLecture: "4 min",
    image: "https://readdy.ai/api/search-image?query=professional%20real%20estate%20developer%20meeting%20client%20Algeria%20modern%20office%20reviewing%20documents%20contract%20building%20plans%20inspection%20trustworthy&width=800&height=500&seq=art4&orientation=landscape",
    auteur: "Yasmine Belkacemi",
    slug: "verifier-fiabilite-promoteur-algerie",
  },
];
