# SIGRI — Système Intégré de Gestion des Renseignements Individuels

**SIGRI** est une application web de gestion des renseignements individuels destinée à centraliser, organiser et faciliter le suivi des informations administratives et professionnelles des agents.

L'application propose une plateforme intégrée permettant de gérer les dossiers individuels, les parcours professionnels, les évaluations, les utilisateurs, les permissions, les notifications et les paramètres du système.

---

## Sommaire

- [Présentation](#présentation)
- [Fonctionnalités principales](#fonctionnalités-principales)
- [Technologies utilisées](#technologies-utilisées)
- [Architecture du projet](#architecture-du-projet)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration de l'environnement](#configuration-de-lenvironnement)
- [Base de données](#base-de-données)
- [Commandes disponibles](#commandes-disponibles)
- [Internationalisation](#internationalisation)
- [Sécurité et gestion des accès](#sécurité-et-gestion-des-accès)
- [Structure des fichiers](#structure-des-fichiers)
- [Tests](#tests)
- [Licence](#licence)

---

## Présentation

SIGRI est développé avec **AdonisJS 7** et utilise une architecture organisée autour de contrôleurs, modèles, services, middlewares et validateurs.

L'objectif est de disposer d'un système centralisé permettant notamment :

- La gestion des informations individuelles des agents.
- Le suivi de la situation administrative et familiale.
- La gestion des parcours académiques et professionnels.
- Le suivi des évaluations et des dossiers disciplinaires.
- L'administration des utilisateurs et des autorisations.
- La traçabilité des opérations réalisées dans l'application.

L'interface est conçue pour offrir une expérience utilisateur moderne, claire et adaptée à une utilisation professionnelle.

## Fonctionnalités principales

### 1. Tableau de bord
- Consultation des informations générales.
- Affichage des statistiques et indicateurs.
- Accès rapide aux principales fonctionnalités.

### 2. Gestion des agents
- Enregistrement et gestion des agents.
- Consultation des fiches individuelles.
- Modification des informations personnelles et administratives.
- Gestion des informations familiales.
- Suivi des parcours académiques et professionnels.
- Gestion des compétences, langues et formations.

### 3. Gestion administrative et organisationnelle
- Gestion des structures.
- Gestion des fonctions et grades.
- Gestion des supérieurs hiérarchiques.
- Gestion des situations administratives.
- Gestion des provinces, territoires et secteurs.
- Gestion des pays, continents et nationalités.

### 4. Évaluations
- Gestion des périodes d'évaluation.
- Gestion des critères d'évaluation.
- Enregistrement des scores.
- Calcul et suivi des résultats d'évaluation.

### 5. Gestion disciplinaire et missions
- Gestion des dossiers disciplinaires.
- Gestion des lettres de mission.

### 6. Gestion des utilisateurs
- Gestion des comptes utilisateurs.
- Gestion des profils.
- Gestion des rôles.
- Gestion des permissions.
- Administration des comptes et de leurs statuts.

### 7. Notifications
- Notifications internes.
- Gestion des préférences de notification.
- Configuration des canaux de notification.
- Historique des livraisons.
- Exportation de l'historique au format Excel et PDF.

### 8. Journalisation
- Enregistrement des activités.
- Consultation de l'historique des opérations.
- Suivi des actions réalisées par les utilisateurs.

### 9. Paramètres et préférences
- Configuration générale de l'application.
- Personnalisation du nom et du logo.
- Gestion des paramètres de notification.
- Préférences individuelles.
- Gestion du thème d'affichage.

### 10. Authentification et sécurité
- Création de comptes.
- Connexion et déconnexion.
- Vérification des comptes par code OTP.
- Réinitialisation du mot de passe.
- Gestion de la sécurité des comptes.
- Contrôle des accès selon les permissions.

## Technologies utilisées

### Backend
- [AdonisJS 7](https://adonisjs.com/) — Framework backend.
- [TypeScript](https://www.typescriptlang.org/) — Langage de programmation.
- [Lucid ORM](https://lucid.adonisjs.com/) — Gestion de la base de données.
- [PostgreSQL](https://www.postgresql.org/) — Système de gestion de base de données.
- [VineJS](https://vinejs.dev/) — Validation des données.
- [Edge.js](https://edgejs.dev/) — Moteur de templates.

### Frontend
- HTML5.
- CSS3.
- Tailwind CSS — utilisé via CDN.
- JavaScript.
- Alpine.js.
- ApexCharts.

### Internationalisation
- @adonisjs/i18n.
- Fichiers de traduction JSON.

### Notifications et communication
- AdonisJS Mail.
- Twilio.
- Infobip.

### Exportation
- ExcelJS — génération de fichiers Excel.
- PDFKit — génération de fichiers PDF.

### Outils de développement
- Vite.
- ESLint.
- Prettier.
- Japa.

## Architecture du projet

Le projet suit une organisation modulaire qui sépare les responsabilités de chaque composant.

| Dossier | Description |
|---|---|
| `app/controllers` | Contrôleurs chargés de traiter les requêtes HTTP. |
| `app/models` | Modèles Lucid représentant les entités de la base de données. |
| `app/services` | Services contenant la logique métier réutilisable. |
| `app/middleware` | Middlewares d'authentification, de sécurité et de gestion des accès. |
| `app/validators` | Schémas de validation des données. |
| `app/helpers` | Fonctions utilitaires et aides applicatives. |
| `app/utils` | Utilitaires techniques. |
| `config` | Fichiers de configuration de l'application. |
| `database/migrations` | Migrations de la base de données. |
| `database/seeders` | Données initiales de l'application. |
| `resources/css` | Feuilles de style. |
| `resources/js` | Scripts JavaScript. |
| `resources/lang` | Fichiers de traduction. |
| `resources/views` | Vues et composants Edge.js. |
| `public` | Ressources statiques accessibles publiquement. |
| `start` | Initialisation de l'application et définition des routes. |
| `tests` | Configuration et fichiers de tests. |

## Prérequis

Avant d'installer le projet, assurez-vous de disposer des éléments suivants :

- Node.js version 24 ou supérieure.
- npm.
- PostgreSQL.
- Git.

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/FredLokole/fiche-renseignement-individuel.git Fiche-Rens
```

Accéder au répertoire du projet :

```bash
cd Fiche-Rens
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Créer le fichier `.env` à partir du modèle fourni :

```bash
cp .env.example .env
```

### 4. Générer la clé de l'application

```bash
node ace generate:key
```

### 5. Configurer la base de données

Créer une base de données PostgreSQL, puis renseigner les paramètres de connexion dans le fichier `.env`.

### 6. Exécuter les migrations

```bash
node ace migration:run
```

### 7. Initialiser les données

Le projet contient des seeders dédiés à l'initialisation des permissions, des rôles, des associations entre rôles et permissions ainsi que du compte Super Administrateur.

```bash
node ace db:seed
```

### 8. Démarrer le serveur de développement

```bash
npm run dev
```

L'application sera accessible à l'adresse correspondant à la configuration `HOST` et `PORT` définie dans le fichier `.env`.

## Configuration de l'environnement

Le fichier `.env.example` contient les principales variables nécessaires au fonctionnement de l'application.

| Variable | Description |
|---|---|
| `TZ` | Fuseau horaire de l'application. |
| `PORT` | Port du serveur HTTP. |
| `HOST` | Adresse d'écoute du serveur. |
| `NODE_ENV` | Environnement d'exécution. |
| `LOG_LEVEL` | Niveau de journalisation. |
| `APP_KEY` | Clé de chiffrement de l'application. |
| `APP_URL` | URL de base de l'application. |
| `SESSION_DRIVER` | Pilote de gestion des sessions. |
| `DB_HOST` | Hôte PostgreSQL. |
| `DB_PORT` | Port PostgreSQL. |
| `DB_USER` | Utilisateur de la base de données. |
| `DB_PASSWORD` | Mot de passe de la base de données. |
| `DB_DATABASE` | Nom de la base de données. |
| `MAIL_MAILER` | Pilote d'envoi des courriels. |
| `MAIL_FROM_NAME` | Nom de l'expéditeur. |
| `MAIL_FROM_ADDRESS` | Adresse électronique de l'expéditeur. |
| `SMTP_HOST` | Serveur SMTP. |
| `SMTP_PORT` | Port SMTP. |
| `SMTP_SECURE` | Active ou désactive la connexion SMTP sécurisée. |
| `SMTP_USERNAME` | Nom d'utilisateur du serveur SMTP. |
| `SMTP_PASSWORD` | Mot de passe du serveur SMTP. |
| `INFOBIP_BASE_URL` | URL de base de l'API Infobip. |
| `INFOBIP_API_KEY` | Clé d'accès à l'API Infobip. |
| `INFOBIP_SENDER` | Expéditeur des SMS. |
| `REST_COUNTRIES_API_KEY` | Clé d'accès au service REST Countries. |

**Important :** le fichier `.env` contient des informations sensibles. Il ne doit jamais être publié dans le dépôt Git.

## Base de données

SIGRI utilise PostgreSQL comme système de gestion de base de données.

La connexion est configurée dans :

```text
config/database.ts
```

Les évolutions de la structure de la base de données sont gérées par les migrations situées dans :

```text
database/migrations/
```

Les données initiales sont organisées dans :

```text
database/seeders/
```

Les seeders disponibles comprennent notamment :

- `permission_seeder.ts`
- `role_seeder.ts`
- `role_permission_seeder.ts`
- `super_admin_seeder.ts`

## Commandes disponibles

Les principales commandes définies dans `package.json` sont les suivantes :

| Commande | Description |
|---|---|
| `npm run dev` | Démarre le serveur de développement avec HMR. |
| `npm run build` | Compile l'application pour la production. |
| `npm start` | Démarre l'application compilée. |
| `npm test` | Exécute les tests. |
| `npm run lint` | Vérifie la qualité du code avec ESLint. |
| `npm run format` | Formate les fichiers avec Prettier. |
| `npm run typecheck` | Vérifie les types TypeScript. |

## Internationalisation

SIGRI prend en charge plusieurs langues grâce au package `@adonisjs/i18n`.

Les traductions sont organisées dans :

```text
resources/lang/
```

Les langues actuellement disponibles sont :

- Français (`fr`).
- Anglais (`en`).

## Sécurité et gestion des accès

L'application intègre un système de gestion des rôles et permissions permettant de contrôler l'accès aux différentes fonctionnalités.

Les rôles applicatifs comprennent notamment :

- Super Administrateur.
- Administrateur.
- Gestionnaire RH.
- Agent.
- Utilisateur.

La vérification des permissions est assurée par les middlewares de l'application, notamment :

```text
app/middleware/auth_middleware.ts
app/middleware/check_permission_middleware.ts
```

Les informations sensibles sont gérées à travers les variables d'environnement et les mécanismes de sécurité fournis par AdonisJS.

## Structure des fichiers

```text
Fiche-Rens/
│
├── app/
│   ├── controllers/
│   ├── exceptions/
│   ├── helpers/
│   ├── middleware/
│   ├── models/
│   ├── services/
│   ├── utils/
│   └── validators/
│
├── bin/
│
├── config/
│
├── database/
│   ├── migrations/
│   └── seeders/
│
├── public/
│   ├── assets/
│   ├── images/
│   └── uploads/
│
├── resources/
│   ├── css/
│   ├── js/
│   ├── lang/
│   └── views/
│
├── start/
│   ├── routes.ts
│   ├── kernel.ts
│   ├── env.ts
│   └── validator.ts
│
├── tests/
│
├── .env.example
├── adonisrc.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Tests

Le projet utilise Japa, l'environnement de test intégré à AdonisJS.

La configuration prévoit trois catégories de tests :

- Tests unitaires (`tests/unit`).
- Tests fonctionnels (`tests/functional`).
- Tests navigateur (`tests/browser`).

Les fichiers de tests métier restent à développer.

Pour exécuter les tests :

```bash
npm test
```

## Licence

Le projet est actuellement configuré avec la licence `UNLICENSED` dans son fichier `package.json`.

Il s'agit donc d'un projet privé qui n'est pas publié sous une licence open source.

---

**SIGRI — Système Intégré de Gestion des Renseignements Individuels**