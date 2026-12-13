# Guide d'installation de SIGRI

## 1. Présentation

Ce document décrit les étapes nécessaires pour installer, configurer et démarrer l'application **SIGRI (Système Intégré de Gestion des Renseignements Individuels)** dans un environnement de développement ou de production.

SIGRI est une application web développée avec AdonisJS et TypeScript. Elle utilise PostgreSQL comme système de gestion de base de données.

## 2. Prérequis

Avant de commencer l'installation, assurez-vous de disposer des outils suivants :

| Outil | Version / Configuration |
|---|---|
| Node.js | 24 ou supérieur |
| npm | Fourni avec Node.js |
| PostgreSQL | Version compatible avec le pilote `pg` |
| Git | Version récente |
| Navigateur web | Chrome, Firefox, Edge ou équivalent |

Vérifiez les versions installées :

```bash
node --version
npm --version
git --version
psql --version
```

## 3. Récupération du projet

Clonez le dépôt GitHub :

```bash
git clone https://github.com/FredLokole/fiche-renseignement-individuel.git Fiche-Rens
```

Accédez au répertoire du projet :

```bash
cd Fiche-Rens
```

Vérifiez que vous êtes bien dans le dossier du projet :

```bash
ls
```

## 4. Installation des dépendances

Installez les dépendances nécessaires au fonctionnement de l'application :

```bash
npm install
```

Cette commande installe les bibliothèques et les outils déclarés dans `package.json`.

## 5. Configuration des variables d'environnement

### 5.1. Création du fichier `.env`

À la racine du projet, créez une copie du fichier `.env.example`.

Sous Git Bash :

```bash
cp .env.example .env
```

Le fichier `.env` contient les paramètres propres à votre environnement.

**Attention :** ce fichier contient des informations confidentielles et ne doit jamais être publié sur GitHub.

### 5.2. Génération de la clé de l'application

Exécutez :

```bash
node ace generate:key
```

Cette commande génère la clé utilisée par AdonisJS pour les opérations cryptographiques de l'application.

### 5.3. Configuration générale

Modifiez les paramètres suivants dans `.env` :

```env
TZ=UTC
PORT=3333
HOST=localhost
NODE_ENV=development

LOG_LEVEL=info
APP_KEY=
APP_URL=http://localhost:3333
```

Remplacez `APP_KEY` par la clé générée précédemment si elle n'a pas été renseignée automatiquement.

### 5.4. Configuration de la base de données

Configurez les paramètres PostgreSQL :

```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_DATABASE=sigri
```

Adaptez ces valeurs à votre installation PostgreSQL.

### 5.5. Configuration des sessions

```env
SESSION_DRIVER=cookie
```

SIGRI utilise le mécanisme de session configuré dans AdonisJS avec le stockage par cookie.

### 5.6. Configuration des e-mails

```env
MAIL_MAILER=smtp
MAIL_FROM_NAME=SIGRI
MAIL_FROM_ADDRESS=no-reply@yourdomain.com

SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USERNAME=your_smtp_username
SMTP_PASSWORD=your_smtp_password
```

Remplacez les paramètres par les informations de votre fournisseur SMTP.

### 5.7. Configuration des SMS avec Infobip

```env
INFOBIP_BASE_URL=your_infobip_base_url
INFOBIP_API_KEY=your_infobip_api_key
INFOBIP_SENDER=SIGRI
```

Ces paramètres permettent de configurer le service d'envoi de SMS.

### 5.8. Configuration du service REST Countries

```env
REST_COUNTRIES_API_KEY=your_rest_countries_api_key
```

Cette variable est utilisée par le service de récupération des informations relatives aux pays.

**Remarque :** les variables d'intégration doivent être présentes dans `.env`, conformément au schéma défini dans `start/env.ts`. Pour utiliser réellement les services concernés, renseignez des identifiants valides.

## 6. Création de la base de données PostgreSQL

Assurez-vous que PostgreSQL est démarré.

Connectez-vous à PostgreSQL :

```bash
psql -U postgres
```

Créez la base de données :

```sql
CREATE DATABASE sigri;
```

Quittez PostgreSQL :

```sql
\q
```

Vérifiez ensuite que les paramètres de connexion dans `.env` correspondent à la base de données créée.

## 7. Exécution des migrations

Les migrations permettent de créer les tables et les structures nécessaires au fonctionnement de SIGRI.

À la racine du projet, exécutez :

```bash
node ace migration:run
```

Vérifiez que les migrations se terminent sans erreur.

## 8. Initialisation des données

SIGRI utilise des seeders pour initialiser les données nécessaires au fonctionnement de l'application, notamment :

- Les permissions.
- Les rôles.
- Les associations entre rôles et permissions.
- Le compte Super Administrateur.

Exécutez :

```bash
node ace db:seed
```

Cette commande permet d'initialiser les données prévues par les seeders du projet.

Consultez les règles de création du compte Super Administrateur avant de communiquer ses identifiants ou de mettre l'application en production.

## 9. Démarrage de l'application

Pour démarrer SIGRI en mode développement :

```bash
npm run dev
```

Par défaut, l'application est accessible à l'adresse :

```text
http://localhost:3333
```

L'adresse effective dépend des valeurs définies dans `HOST`, `PORT` et `APP_URL`.

## 10. Commandes utiles

Les principales commandes disponibles dans le projet sont les suivantes :

| Commande | Description |
|---|---|
| `npm install` | Installe les dépendances |
| `npm run dev` | Démarre le serveur en développement |
| `npm run build` | Compile l'application |
| `npm start` | Démarre l'application compilée |
| `node ace migration:run` | Exécute les migrations |
| `node ace db:seed` | Initialise les données |
| `node ace migration:rollback` | Annule la dernière migration |
| `node ace generate:key` | Génère une clé d'application |
| `npm run typecheck` | Vérifie les types TypeScript |
| `npm run lint` | Analyse le code avec ESLint |
| `npm test` | Exécute les tests configurés |

## 11. Compilation pour la production

Pour préparer l'application à un déploiement :

```bash
npm run build
```

Configurez ensuite les variables d'environnement du serveur de production, notamment :

- `NODE_ENV=production`
- `APP_KEY`
- `APP_URL`
- Les paramètres PostgreSQL.
- Les paramètres SMTP.
- Les paramètres Infobip.
- La clé REST Countries.

Le serveur de production doit disposer de Node.js, d'un accès à PostgreSQL et des dépendances nécessaires à l'exécution de l'application.

Démarrez ensuite l'application compilée :

```bash
npm start
```

Les migrations de production doivent être exécutées de manière contrôlée, après sauvegarde de la base de données et vérification des changements.

## 12. Sécurité et bonnes pratiques

Pour garantir la sécurité et la stabilité de SIGRI :

1. Ne publiez jamais le fichier `.env`.
2. Ne partagez jamais les clés API ou les mots de passe.
3. Utilisez une clé `APP_KEY` propre à chaque environnement.
4. Utilisez des identifiants PostgreSQL sécurisés.
5. Activez HTTPS en production.
6. Utilisez des identifiants SMTP et Infobip valides.
7. Sauvegardez régulièrement la base de données.
8. Vérifiez les permissions des comptes utilisateurs.
9. Changez les identifiants initiaux du Super Administrateur conformément à la procédure prévue.
10. N'utilisez pas les paramètres de développement en production.

## 13. Dépannage

### Problème de connexion à PostgreSQL

Vérifiez :

- Que le serveur PostgreSQL est démarré.
- Que `DB_HOST` et `DB_PORT` sont corrects.
- Que l'utilisateur et le mot de passe sont valides.
- Que la base de données indiquée dans `DB_DATABASE` existe.

### Erreur concernant une variable d'environnement

Vérifiez que toutes les variables déclarées dans `start/env.ts` sont présentes dans `.env`.

Comparez également votre fichier `.env` avec `.env.example`.

### Erreur lors des migrations

Vérifiez la connexion PostgreSQL et assurez-vous que l'utilisateur configuré possède les droits nécessaires sur la base de données.

### Problème d'envoi d'e-mails

Vérifiez les paramètres SMTP, notamment :

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USERNAME`
- `SMTP_PASSWORD`

### Problème d'envoi de SMS

Vérifiez les paramètres Infobip et la validité de la clé API.

---

**SIGRI — Système Intégré de Gestion des Renseignements Individuels**

Documentation technique du projet.