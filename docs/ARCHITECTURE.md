# Architecture technique de SIGRI

## 1. Présentation

SIGRI repose sur une architecture modulaire développée avec **AdonisJS 7**, TypeScript et Lucid ORM.

L'application sépare les responsabilités entre les contrôleurs, les modèles, les services, les middlewares, les validateurs et les vues.

Cette organisation facilite la maintenance, l'évolution et la réutilisation du code.

## 2. Architecture générale

Les principaux composants de l'application sont :

| Composant | Responsabilité |
|---|---|
| Routes | Définition des points d'accès HTTP. |
| Contrôleurs | Traitement des requêtes et coordination des opérations. |
| Modèles | Représentation des entités et interactions avec la base de données. |
| Services | Centralisation de la logique métier réutilisable. |
| Middlewares | Authentification, autorisations et traitements intermédiaires. |
| Validateurs | Vérification des données reçues. |
| Vues | Présentation des données à l'utilisateur. |

## 3. Organisation des dossiers

### `app/controllers`

Contient les contrôleurs chargés de traiter les requêtes HTTP et de coordonner les opérations de l'application.

### `app/models`

Contient les modèles Lucid représentant les entités de la base de données et leurs relations.

### `app/services`

Regroupe les services métier réutilisables, notamment pour les notifications, la journalisation et les traitements applicatifs.

### `app/middleware`

Contient les middlewares chargés notamment de :

- L'authentification.
- La vérification des permissions.
- Le partage des paramètres de l'application.
- La gestion des notifications.
- La détection de la langue de l'utilisateur.

### `app/validators`

Regroupe les schémas de validation des données à l'aide de VineJS.

### `app/helpers` et `app/utils`

Contiennent les fonctions d'aide et les utilitaires techniques utilisés dans l'application.

### `config`

Contient les fichiers de configuration des différents composants : base de données, sessions, messagerie et autres services.

### `database`

Contient les migrations et les seeders utilisés pour gérer la structure et les données initiales de PostgreSQL.

### `resources`

Regroupe les ressources de présentation :

- `views/` : vues et composants Edge.js.
- `css/` : feuilles de style.
- `js/` : scripts JavaScript.
- `lang/` : fichiers de traduction.

### `public`

Contient les ressources statiques accessibles depuis le navigateur, notamment les images, les fichiers CSS, JavaScript et les fichiers téléversés.

### `start`

Contient les fichiers d'initialisation de l'application, notamment :

- `routes.ts` : définition des routes.
- `kernel.ts` : configuration du fonctionnement HTTP.
- `env.ts` : validation des variables d'environnement.
- `validator.ts` : configuration de la validation.

### `tests`

Contient la configuration et les suites de tests du projet.

## 4. Fonctionnement d'une requête

Le traitement général d'une requête dans SIGRI suit les étapes suivantes :

1. L'utilisateur effectue une action depuis l'interface.
2. La requête est dirigée vers une route définie dans `start/routes.ts`.
3. Les middlewares applicables exécutent leurs contrôles.
4. Le contrôleur reçoit et traite la requête.
5. Les données sont validées à l'aide des validateurs lorsque nécessaire.
6. Le contrôleur utilise les modèles ou les services pour effectuer les opérations métier.
7. Les données sont enregistrées ou récupérées depuis PostgreSQL.
8. Le résultat est retourné à l'utilisateur sous forme de vue ou de réponse HTTP.

## 5. Technologies et composants

L'architecture repose principalement sur :

| Technologie | Utilisation |
|---|---|
| AdonisJS 7 | Framework backend. |
| TypeScript | Développement de l'application. |
| Lucid ORM | Interaction avec PostgreSQL. |
| VineJS | Validation des données. |
| Edge.js | Génération des vues. |
| Alpine.js | Interactions côté client. |
| Tailwind CSS | Mise en forme de l'interface. |
| ApexCharts | Visualisation des statistiques. |
| PostgreSQL | Stockage des données. |

## 6. Principes d'organisation

Le développement de SIGRI suit les principes suivants :

- Séparation des responsabilités.
- Réutilisation de la logique métier.
- Centralisation des validations.
- Contrôle des accès par rôles et permissions.
- Traçabilité des opérations importantes.
- Organisation modulaire des fonctionnalités.
- Maintenabilité et évolutivité du code.

---

**SIGRI — Système Intégré de Gestion des Renseignements Individuels**