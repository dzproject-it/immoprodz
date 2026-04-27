export interface Reservation {
  id: string;
  client: string;
  telephone: string;
  projet: string;
  bien: string;
  date: string;
  statut: "En attente" | "Confirmée" | "Annulée";
  montant: number;
}

export interface Message {
  id: string;
  client: string;
  email: string;
  sujet: string;
  message: string;
  date: string;
  lu: boolean;
}

export const kpis = {
  projetsActifs: 6,
  biensDisponibles: 24,
  reservationsAttente: 8,
  messagesNonLus: 5,
  visitesMois: 1284,
  tauxConversion: 6.2,
  chiffreAffaires: 485000000,
  biensVendus: 18,
};

export const reservations: Reservation[] = [
  { id: "R001", client: "Ahmed Bensalem", telephone: "0550 123 456", projet: "Résidence Les Jasmin", bien: "JAS-F4-301 (F4 – 140m²)", date: "2025-04-18", statut: "En attente", montant: 38000000 },
  { id: "R002", client: "Fatima Zohra Kaci", telephone: "0661 789 012", projet: "Cité El Amal", bien: "ELA-F3-201 (F3 – 88m²)", date: "2025-04-17", statut: "Confirmée", montant: 16500000 },
  { id: "R003", client: "Mohamed Larbi", telephone: "0770 345 678", projet: "Résidence Les Jasmin", bien: "JAS-DUP-701 (Duplex – 210m²)", date: "2025-04-15", statut: "Confirmée", montant: 65000000 },
  { id: "R004", client: "Samira Ouali", telephone: "0559 234 567", projet: "Tour Business Center Sétif", bien: "TBS-LOC-301 (Local – 95m²)", date: "2025-04-14", statut: "Annulée", montant: 28000000 },
  { id: "R005", client: "Khaled Djamel", telephone: "0662 890 123", projet: "Les Terrasses de Constantine", bien: "TC-F4-501 (F4 – 148m²)", date: "2025-04-12", statut: "En attente", montant: 45000000 },
  { id: "R006", client: "Nassima Hadjadj", telephone: "0771 456 789", projet: "Résidence Annaba Bay", bien: "ABY-F3-201 (F3 – 98m²)", date: "2025-04-11", statut: "En attente", montant: 25000000 },
  { id: "R007", client: "Youcef Brahimi", telephone: "0558 567 890", projet: "Cité El Amal", bien: "ELA-F2-101 (F2 – 68m²)", date: "2025-04-10", statut: "Confirmée", montant: 12000000 },
  { id: "R008", client: "Leila Benali", telephone: "0660 678 901", projet: "Lotissement Ghazala", bien: "GLZ-P-002 (Parcelle – 250m²)", date: "2025-04-08", statut: "En attente", montant: 10500000 },
];

export const messages: Message[] = [
  { id: "M001", client: "Amine Chérif", email: "amine.cherif@gmail.com", sujet: "Demande de visite – Les Jasmin", message: "Bonjour, je suis intéressé par un F4 à la Résidence Les Jasmin. Pourriez-vous me donner une disponibilité pour une visite ce week-end ?", date: "2025-04-19", lu: false },
  { id: "M002", client: "Rania Boukhalfa", email: "r.boukhalfa@yahoo.fr", sujet: "Renseignements sur le financement", message: "Est-ce que vous proposez des facilités de paiement ou des partenariats avec des banques pour le projet Cité El Amal ?", date: "2025-04-18", lu: false },
  { id: "M003", client: "Nour Meziani", email: "nour.meziani@hotmail.com", sujet: "Disponibilité duplex Terrasses Constantine", message: "Le duplex TC-DUP-901 est-il encore disponible ? Quel est le délai de livraison prévu ?", date: "2025-04-17", lu: false },
  { id: "M004", client: "Hicham Belhocine", email: "h.belhocine@gmail.com", sujet: "Plans du niveau 5 – Annaba Bay", message: "Bonjour, pouvez-vous m'envoyer les plans détaillés du niveau 5 de la Résidence Annaba Bay ?", date: "2025-04-16", lu: false },
  { id: "M005", client: "Souad Keddari", email: "souad.k@gmail.com", sujet: "Offre spéciale LPA", message: "Est-ce que la Cité El Amal est éligible au dispositif LPA ? Quelles sont les démarches à suivre ?", date: "2025-04-15", lu: false },
  { id: "M006", client: "Tarek Mansouri", email: "t.mansouri@gmail.com", sujet: "Négociation prix local Sétif", message: "Je suis intéressé par un local au Business Center de Sétif. Y a-t-il une marge de négociation pour un achat au comptant ?", date: "2025-04-14", lu: true },
];

export const visitesStats = [
  { mois: "Nov", visites: 680 },
  { mois: "Déc", visites: 820 },
  { mois: "Jan", visites: 950 },
  { mois: "Fév", visites: 1050 },
  { mois: "Mar", visites: 1180 },
  { mois: "Avr", visites: 1284 },
];
