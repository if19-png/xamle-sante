# Xamlé Santé

Annuaire intelligent des spécialistes et urgences médicales de Ziguinchor.
Projet 13, Licence 3 Ingénierie Informatique, Université Assane Seck de Ziguinchor (UASZ), 2026-2027.

**Équipe** : Isseu Fall, Adama Diop, Abdou Khadim Gueye, Moussa Gassama, Mariama Badji.

**Stack** : Spring Boot 4 · PostgreSQL 16 + PostGIS · React (Vite, PWA) · Leaflet · JWT · Swagger.

## Fonctionnalités

- **Annuaire géolocalisé** : recherche par spécialité, langue, texte, rayon, disponibilité ; résultats **triés par distance** (PostGIS) et affichés sur carte Leaflet.
- **Workflow de validation** des profils : BROUILLON → EN_ATTENTE → VALIDE / REJETE (seuls les profils VALIDES sont publics).
- **Établissements** : hôpitaux, cliniques, dispensaires et pharmacies sur carte, avec services, horaires, téléphone, filtre « ouvert 24h/24 » et itinéraire.
- **Fiches de spécialistes** : photo (par lien), horaires saisis par le professionnel, avis et notes des patients (1 à 5).
- **SOS** : position GPS, urgences les plus proches, message de position par SMS. L'envoi est **simulé** tant que Twilio n'est pas activé, et l'écran l'indique clairement (bandeau orange).
- **Épidémiologie** : signalements anonymes (aucun lien vers un utilisateur), modération médicale, carte de chaleur agrégée par quartier avec seuil d'anonymat (3), alertes.
- **Agenda santé** : campagnes, abonnement, rappel SMS 24 h avant (tâche `@Scheduled`).
- **Rendez-vous** : demande par le patient (fenêtre de réservation sur la fiche du spécialiste), confirmation par le professionnel, paiement des frais de dossier (1 000 FCFA) via un Wave **simulé** pour la visio.
- **Annulation d'un rendez-vous** (patient) : possible tant que le rendez-vous est demandé ou confirmé et futur. Un paiement en attente est invalidé, le professionnel est notifié. Un paiement déjà réglé n'est pas remboursé (Wave simulé).
- **Suppression d'un professionnel** (admin, onglet « Professionnels ») : profil, horaires, avis et rendez-vous supprimés, patients concernés notifiés, compte désactivé et anonymisé, action tracée dans `journal_audit`.
- **Gestion des erreurs** : jeton expiré ou invalide (401) ignoré sur les pages publiques et reconnexion guidée sur les pages privées, messages d'erreur clairs, bandeau « serveur en train de se réveiller », nouvelle tentative automatique des lectures, page de secours en cas d'erreur d'affichage.
- **Tableau de bord** santé publique, zones à risque, export CSV anonymisé.
- **Sécurité** : JWT, 4 rôles (ADMIN, PROFESSIONNEL, PATIENT, MODERATEUR), mots de passe BCrypt.
- **PWA** : mobile-first, Service Worker (mode hors ligne partiel).

## Application en ligne

| Élément | Adresse |
|---|---|
| Site (Vercel) | https://xamle-sante-uasz.vercel.app |
| API (Render) | https://xamle-sante.onrender.com |
| Swagger | https://xamle-sante.onrender.com/swagger-ui/index.html |
| Base de données | Neon (PostgreSQL + PostGIS) |

L'offre gratuite de Render met le serveur en veille : la première requête peut prendre une à deux minutes. Ouvrir le site quelques minutes avant une présentation.

Variables définies sur Render : `DB_HOST`, `DB_PORT`, `DB_NAME` (avec `?sslmode=require`), `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `SEED_DEMO=true` (comptes de démonstration), `CORS_ORIGINS` (adresse du site), `SPRING_FLYWAY_BASELINE_ON_MIGRATE=true` et `SPRING_FLYWAY_BASELINE_VERSION=0` (le schéma `public` de Neon contient déjà les tables PostGIS). Sur Vercel : `VITE_API_URL`.

## Prérequis

JDK 21, Node 20+, PostgreSQL 16 avec PostGIS, Git.

## Lancer en local

### 1. Base de données

```sql
CREATE DATABASE xamle_sante;
\c xamle_sante
CREATE EXTENSION postgis;
```

Flyway crée les tables (V1) et les données de départ (V2) au premier démarrage.

### 2. Backend

Variables d'environnement :

| Variable | Obligatoire | Rôle |
|---|---|---|
| `DB_PASSWORD` | oui | Mot de passe de l'utilisateur PostgreSQL |
| `JWT_SECRET` | oui | Secret de signature JWT, 32 caractères minimum |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` | non | Par défaut `localhost`, `5432`, `xamle_sante`, `postgres` |
| `SEED_DEMO` | non | `true` (défaut) crée les comptes et données de démonstration. **Mettre `false` en production.** |
| `CORS_ORIGINS` | non | Origines autorisées, par défaut `http://localhost:5173` |
| `SMS_MODE` | non | `simulation` (défaut, SMS journalisés) ou `twilio` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | si `twilio` | Identifiants Twilio |

```bash
cd backend
./mvnw spring-boot:run        # Windows : mvnw.cmd spring-boot:run
```

API : http://localhost:8080 · Swagger : http://localhost:8080/swagger-ui/index.html

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Application : http://localhost:5173 (l'URL de l'API se règle avec `VITE_API_URL`, voir `.env.example`).

## Comptes de démonstration

Mot de passe de tous les comptes : `Xamle2026!`

| E-mail | Rôle |
|---|---|
| admin@xamle.sn | ADMIN |
| moderateur@xamle.sn | MODERATEUR |
| patient@xamle.sn | PATIENT |
| pro1@xamle.sn à pro3@xamle.sn | PROFESSIONNEL (profils validés) |
| pro4@xamle.sn | PROFESSIONNEL (profil EN_ATTENTE, pour démontrer la validation) |

## Anonymisation (critère du brief)

- La table `signalement` n'a aucune colonne vers `utilisateur` : même avec un accès à la base, aucun signalement n'est rattachable à une personne.
- La carte de chaleur et l'export CSV n'affichent un quartier qu'à partir de `app.epidemio.seuil-anonymat` signalements validés (3).
- Les signalements sont soumis à modération avant de compter.

## Scénario de démonstration (5 min)

Le déroulé détaillé, avec le temps de chaque étape et les réponses aux questions probables, est dans `docs/SCENARIO_DEMO.md`. En résumé :

1. Annuaire : recherche par spécialité, tri par distance, carte ; ouvrir une fiche (photo, horaires, avis).
2. Établissements : carte, filtres, services, horaires, itinéraire.
3. SOS : saisir un numéro, appuyer ; le bandeau précise que le SMS est simulé.
4. Connexion `pro4@xamle.sn` : profil EN_ATTENTE. Connexion `admin@xamle.sn` : valider, puis retrouver le profil dans l'annuaire.
5. Connexion `moderateur@xamle.sn` : modération. Carte de chaleur : Boucotte et Lyndiane visibles, Kandé masqué (2 signalements, sous le seuil d'anonymat).
6. Connexion `patient@xamle.sn` : donner un avis, s'abonner à une campagne, prendre un rendez-vous en visio (bouton « Prendre rendez-vous » sur la fiche, paiement Wave simulé dans « Mes RDV », lien de visioconférence), puis en annuler un.
7. Admin : tableau de bord, zones à risque, export CSV, onglet « Professionnels » (suppression).

## Tests

```bash
cd backend
./mvnw clean test        # Windows PowerShell : .\mvnw clean test
```

- **Tests unitaires** (sans base) : validation des données, gestionnaire d'erreurs, jetons JWT, SMS, règles des horaires et des avis.
- **Tests d'intégration** (`ApiIntegrationTest`, `ApiScenariosTest`) : l'application démarre pour de vrai et l'API est appelée (sécurité par rôles, SOS, anonymat de la carte de chaleur, rendez-vous, annulation et paiement simulé, campagnes, validation, modération et suppression d'un professionnel). Ils s'exécutent seulement si `DB_PASSWORD` est défini et utilisent une base **dédiée** (`DB_TEST_NAME`, par défaut `xamle_sante_test`), jamais la base de développement ni celle du déploiement. Pour une base Neon, mettre `?sslmode=require` à la suite du nom.
- Environ 70 tests au total (à confirmer par `mvnw clean test`). **Couverture** mesurée précédemment : 85 % des instructions et 72 % des branches.
- **Couverture** (JaCoCo) : rapport dans `backend/target/site/jacoco/index.html` après `mvnw clean test`.

## Dépannage

| Symptôme | Cause et solution |
|---|---|
| Page lente, bandeau « serveur en train de se réveiller » | L'offre gratuite de Render met le serveur en veille. Attendre une à deux minutes, la page se recharge seule. |
| « Erreur 401 » ou « session expirée » | Jeton périmé. Sur une page publique il est ignoré automatiquement ; sur une page privée l'application déconnecte et renvoie vers la connexion. En dernier recours : F12, Application, Local Storage, supprimer `token`. |
| « Prendre rendez-vous » ne fait rien | Il faut un compte **patient** : sans connexion le bouton renvoie vers la connexion, avec un autre rôle un message l'explique. |
| « Annulation impossible » (409) | Le rendez-vous est passé, déjà annulé ou terminé. |
| Erreur 403 | Le rôle du compte n'autorise pas l'action. |
| Tests d'intégration ignorés | `DB_PASSWORD` n'est pas défini dans l'environnement. |

## Limites connues

- Les coordonnées des quartiers et les établissements marqués « (démo) » sont **fictifs ou approximatifs**. Les numéros `33 000 00 0X` des établissements sont **fictifs** : à remplacer par les vrais.
- **L'envoi de SMS est simulé** par défaut (message généré et journalisé, aucun SMS réel). Twilio est codé et s'active avec `SMS_MODE=twilio` ; en compte d'essai il n'envoie qu'à des numéros vérifiés, et vers le Sénégal les opérateurs Orange et Expresso exigent un identifiant d'expéditeur alphanumérique enregistré.
- **Wave est simulé** (aucune API externe appelée).
- Pas de notification push : seuls le SMS (simulé) et les notifications internes existent.
- Photos des spécialistes : par lien vers une image, pas d'envoi de fichier.
- L'éditeur d'horaires gère une seule plage par jour.
- L'annulation d'un rendez-vous déjà payé ne déclenche aucun remboursement (paiement simulé).
- La suppression d'un professionnel est définitive (le compte est anonymisé, pas réutilisable).
- Pas de limitation de débit (rate limiting) sur les endpoints publics (signalements, SOS).
- Offre gratuite de Render : mise en veille du serveur après inactivité.

## Structure du dépôt

```
backend/    API Spring Boot (src/main/java/sn/uasz/xamle_sante/{annuaire,rdv,epidemio,...}, migrations Flyway, tests)
frontend/   Application React (src/pages, src/api.js, src/Retour.jsx, PWA)
docs/       UML (.puml + img/), SCENARIO_DEMO.md, openapi.json
README.md   Ce fichier
```

## Principales routes de l'API

| Groupe | Routes |
|---|---|
| Authentification | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me` |
| Public | `GET /api/public/{specialites,langues,quartiers,etablissements,professionnels,urgences,campagnes,heatmap,alertes}`, `POST /api/public/{sos,signalements}` |
| Patient | `POST` et `GET /api/patient/rendez-vous`, `POST /api/patient/rendez-vous/{id}/annuler`, `POST /api/patient/paiements/{id}/payer`, `POST /api/patient/professionnels/{id}/avis` |
| Professionnel | `GET`/`PUT /api/pro/mon-profil`, `POST /api/pro/mon-profil/soumettre`, `GET`/`PUT /api/pro/horaires`, `GET /api/pro/rendez-vous`, `POST /api/pro/rendez-vous/{id}/confirmer` |
| Modération | `GET /api/moderation/signalements`, `POST …/{id}/valider` ou `rejeter` |
| Admin | `GET /api/admin/professionnels`, `DELETE /api/admin/professionnels/{id}`, `GET /api/admin/professionnels/en-attente`, `POST …/{id}/valider` ou `rejeter`, `GET /api/admin/dashboard`, `GET /api/admin/export/signalements.csv` |

La liste complète est dans Swagger.

## Documentation

- Rapport de projet : `docs/` ou remis séparément (PDF).
- UML (PlantUML) dans `docs/` : cas d'utilisation, classes, séquences SOS, validation et rendez-vous ; images dans `docs/img/`.
- Swagger / OpenAPI : `/swagger-ui/index.html` et `/v3/api-docs` ; export dans `docs/openapi.json`.
- Déroulé de la démonstration : `docs/SCENARIO_DEMO.md`.

## Branches Git

`main` (stable), `develop` (intégration), `feature/*` (une branche par fonctionnalité).
