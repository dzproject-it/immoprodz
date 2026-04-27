export interface ActualiteMarche {
  id: string;
  titre: string;
  resume: string;
  theme: string;
  wilaya: string | "National";
  date: string;
  source: string;
  urgent: boolean;
  image: string;
  lien?: string;
}

export const actualitesMarche: ActualiteMarche[] = [
  {
    id: "am1",
    titre: "Alger : les prix au m² franchissent le cap des 280 000 DA dans les quartiers ouest",
    resume: "Hydra, El Biar et Dély Ibrahim enregistrent une hausse record de 9,2% sur le premier trimestre 2026, portée par la pénurie de foncier disponible et la forte demande de logements haut standing.",
    theme: "Prix & Tendances",
    wilaya: "Alger",
    date: "21 Avr 2026",
    source: "ImmoPromDZ Analyse",
    urgent: true,
    image: "https://readdy.ai/api/search-image?query=Algiers%20modern%20city%20center%20real%20estate%20market%20rising%20prices%20urban%20panoramic%20view%20aerial%20photography%20warm%20golden%20hour%20buildings%20residential%20towers&width=800&height=480&seq=am1&orientation=landscape",
  },
  {
    id: "am2",
    titre: "Nouveau programme AADL 3 : 80 000 logements supplémentaires annoncés",
    resume: "Le ministère de l'Habitat confirme le lancement de la troisième tranche du programme AADL avec une enveloppe de 420 milliards DA. Les inscriptions ouvriront en juin 2026 dans toutes les wilayas.",
    theme: "Politiques du logement",
    wilaya: "National",
    date: "19 Avr 2026",
    source: "Ministère de l'Habitat",
    urgent: true,
    image: "https://readdy.ai/api/search-image?query=Algeria%20government%20housing%20social%20program%20AADL%20apartment%20buildings%20construction%20new%20residential%20complex%20suburban%20cityscape%20clean%20modern&width=800&height=480&seq=am2&orientation=landscape",
  },
  {
    id: "am3",
    titre: "Oran : Bir El Djir devient le nouveau pôle résidentiel de la wilaya",
    resume: "Avec plus de 45 projets promotionnels actifs et une accessibilité améliorée grâce au tramway étendu, la commune concentre désormais 38% des nouvelles transactions immobilières oranaises.",
    theme: "Villes émergentes",
    wilaya: "Oran",
    date: "17 Avr 2026",
    source: "Observatoire Immobilier Ouest",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Oran%20Bir%20El%20Djir%20Algeria%20modern%20residential%20real%20estate%20development%20tramway%20new%20urbanization%20construction%20cranes%20city%20expansion&width=800&height=480&seq=am3&orientation=landscape",
  },
  {
    id: "am4",
    titre: "Taux de crédit immobilier : la CNEP ramène son taux à 5,5% pour les primo-accédants",
    resume: "Dans le cadre du soutien à l'accession à la propriété, la CNEP-Banque annonce une baisse de 0,5 point de son taux directeur immobilier pour les ménages sans logement propre, applicable dès mai 2026.",
    theme: "Financement",
    wilaya: "National",
    date: "15 Avr 2026",
    source: "CNEP-Banque",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Algeria%20bank%20CNEP%20mortgage%20loan%20real%20estate%20financing%20document%20signing%20professional%20office%20calculator%20money&width=800&height=480&seq=am4&orientation=landscape",
  },
  {
    id: "am5",
    titre: "Sétif : la capitale des Hauts Plateaux consolide son statut de hub économique",
    resume: "L'inauguration de la zone industrielle Sud-Ouest et l'arrivée de nouvelles entreprises multinationales dopent la demande locative et d'achat de bureaux dans la wilaya de Sétif, avec +14% sur les locaux commerciaux.",
    theme: "Investissement",
    wilaya: "Sétif",
    date: "12 Avr 2026",
    source: "Chambre de Commerce Sétif",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Setif%20Algeria%20modern%20commercial%20business%20district%20real%20estate%20offices%20investment%20industrial%20zone%20urban%20development&width=800&height=480&seq=am5&orientation=landscape",
  },
  {
    id: "am6",
    titre: "Constantine : le projet de métro léger relance l'immobilier des communes périphériques",
    resume: "La mise en service partielle du tramway reliant El Khroub au centre-ville entraîne une valorisation de 12 à 18% des biens situés dans un rayon de 800m des nouvelles stations.",
    theme: "Infrastructure & Mobilité",
    wilaya: "Constantine",
    date: "10 Avr 2026",
    source: "APC Constantine",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Constantine%20Algeria%20tram%20light%20rail%20modern%20transport%20infrastructure%20city%20development%20real%20estate%20valorization%20urban&width=800&height=480&seq=am6&orientation=landscape",
  },
  {
    id: "am7",
    titre: "Tipaza : l'immobilier balnéaire confirme sa reprise avec +22% de transactions",
    resume: "La wilaya côtière enregistre sa meilleure performance depuis 5 ans grâce à la demande croissante en résidences secondaires. Les prix des appartements vue mer dépassent désormais les 180 000 DA/m².",
    theme: "Prix & Tendances",
    wilaya: "Tipaza",
    date: "8 Avr 2026",
    source: "ImmoPromDZ Analyse",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Tipaza%20Algeria%20Mediterranean%20coast%20beach%20real%20estate%20seaside%20apartments%20balneal%20resort%20beautiful%20blue%20sea%20summer&width=800&height=480&seq=am7&orientation=landscape",
  },
  {
    id: "am8",
    titre: "Loi de finances 2026 : nouvelles exonérations fiscales pour les promoteurs du Sud",
    resume: "Les promoteurs opérant dans les wilayas du grand Sud bénéficient d'une exonération totale d'IBS pendant 10 ans et d'une réduction de 50% des droits de mutation pour les acquéreurs, afin d'encourager le développement immobilier dans ces zones.",
    theme: "Réglementation",
    wilaya: "National",
    date: "5 Avr 2026",
    source: "Journal Officiel",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Algeria%20government%20law%20regulation%20real%20estate%20tax%20south%20Sahara%20desert%20construction%20investment%20fiscal%20policy%20document%20official&width=800&height=480&seq=am8&orientation=landscape",
  },
  {
    id: "am9",
    titre: "Annaba : la zone touristique de la Corniche attire les investisseurs du Golfe",
    resume: "Plusieurs fonds qataris et émiratis ont signé des accords préliminaires pour le développement de complexes hôteliers et résidentiels sur la corniche d'Annaba. Un investissement total estimé à 850 millions USD.",
    theme: "Investissement",
    wilaya: "Annaba",
    date: "3 Avr 2026",
    source: "ANDI - Agence Nationale",
    urgent: false,
    image: "https://readdy.ai/api/search-image?query=Annaba%20Algeria%20Mediterranean%20coast%20corniche%20luxury%20hotel%20investment%20tourist%20resort%20development%20modern%20architecture%20sea%20view&width=800&height=480&seq=am9&orientation=landscape",
  },
];

export const themesMarche = ["Tous", "Prix & Tendances", "Politiques du logement", "Financement", "Investissement", "Infrastructure & Mobilité", "Villes émergentes", "Réglementation"];

export const wilayasActualites = ["Toutes", "National", "Alger", "Oran", "Constantine", "Sétif", "Tipaza", "Annaba"];
