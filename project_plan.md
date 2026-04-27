# ImmoPromDZ – Plateforme SaaS de Gestion de Promotions Immobilières

## 1. Description du Projet

ImmoPromDZ est une plateforme SaaS moderne destinée aux promoteurs immobiliers algériens. Elle permet de digitaliser et gérer les promotions immobilières : publication de projets, gestion des biens (appartements, locaux, parkings), suivi de disponibilité en temps réel, réservations en ligne et tableau de bord promoteur.

**Cible principale :** Promoteurs immobiliers en Algérie
**Valeur clé :** Visibilité digitale complète + gestion SaaS centralisée

## 2. Structure des Pages

- `/` — Page d'accueil (hero, carte Algérie, promotions vedette, témoignages, CTA, footer)
- `/promotions` — Liste des promotions immobilières (filtres avancés, cartes projets)
- `/projet/:id` — Détail d'un projet immobilier (galerie, tableau des biens, réservation)
- `/espace-promoteur` — Tableau de bord SaaS promoteur (dashboard, gestion projets/biens/réservations)
- `/a-propos` — Présentation de la plateforme
- `/contact` — Formulaire de contact + WhatsApp + carte

## 3. Fonctionnalités Principales

- [x] Page d'accueil avec hero section, stats, carte Algérie interactive
- [x] Listing des promotions avec filtres (wilaya, type, gamme, budget)
- [x] Page projet avec galerie photos, plans, tableau des biens disponibles
- [x] Système de réservation / demande de visite (formulaire)
- [x] Tableau de bord promoteur (KPIs, gestion projets, biens, réservations)
- [x] Géolocalisation par wilaya et commune (58 wilayas algériennes)
- [x] SEO optimisé pour le marché algérien
- [x] Responsive mobile-first
- [ ] Authentification promoteur (phase future avec Supabase)
- [ ] Upload de fichiers réels (phase future avec Supabase Storage)
- [ ] Notifications email/SMS (phase future)

## 4. Modèles de Données (Mock)

### Projet immobilier
| Champ | Type | Description |
|-------|------|-------------|
| id | string | Identifiant unique |
| nom | string | Nom du projet |
| wilaya | string | Wilaya de localisation |
| commune | string | Commune |
| type | string | Résidence / Immeuble / Lotissement / Local |
| gamme | string | Économique / Promotionnel / Haut standing |
| avancement | number | % d'avancement des travaux |
| prix_min | number | Prix minimum en DZD |
| prix_max | number | Prix maximum en DZD |
| disponibilite | string | Disponible / Réservé / Vendu |
| images | string[] | URLs des photos |
| description | string | Description complète |
| nb_etages | number | Nombre d'étages |
| nb_appartements | number | Nombre total d'appartements |

### Bien immobilier
| Champ | Type | Description |
|-------|------|-------------|
| id | string | Identifiant unique |
| projet_id | string | Référence au projet |
| type | string | F2/F3/F4/Duplex/Local/Parking |
| superficie | number | En m² |
| prix | number | En DZD |
| disponibilite | string | Disponible / Réservé / Vendu |
| etage | number | Numéro d'étage |

### Réservation
| Champ | Type | Description |
|-------|------|-------------|
| id | string | Identifiant unique |
| bien_id | string | Référence au bien |
| client_nom | string | Nom complet du client |
| client_email | string | Email |
| client_tel | string | Téléphone |
| statut | string | En attente / Confirmée / Annulée |
| date | string | Date de la demande |

## 5. Intégrations Tierces

- **Supabase** : À connecter en phase 2 pour auth JWT, stockage DB, upload fichiers
- **Shopify** : Non applicable
- **Stripe** : Non applicable (paiements gérés offline / virement bancaire)
- **Google Maps** : Embed iframe pour la localisation des projets

## 6. Plan de Développement

### Phase 1 : Pages publiques principales ✅ EN COURS
- Objectif : Interface publique complète et fonctionnelle
- Livrables : Accueil, Promotions, Détail projet (avec mock data)

### Phase 2 : Espace Promoteur (Dashboard SaaS)
- Objectif : Tableau de bord complet avec gestion des projets/biens/réservations
- Livrables : Dashboard, CRUD projets, CRUD biens, gestion réservations

### Phase 3 : Authentification & Backend
- Objectif : Sécuriser l'espace promoteur avec Supabase Auth
- Livrables : Login/Register, sessions JWT, RLS Supabase

### Phase 4 : Fonctionnalités avancées
- Objectif : Upload fichiers réels, notifications, export Excel/PDF
- Livrables : Supabase Storage, Edge Functions, intégrations email
