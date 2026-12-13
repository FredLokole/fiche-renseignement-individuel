# Base de données de SIGRI

## 1. Présentation

SIGRI utilise **PostgreSQL** comme système de gestion de base de données et **Lucid ORM** pour les interactions entre l'application et les données.

La structure de la base de données est gérée à travers les migrations, tandis que les modèles Lucid représentent les différentes entités de l'application.

## 2. Configuration de la connexion

La configuration de PostgreSQL est définie dans :

```text
config/database.ts
```

Les paramètres de connexion sont renseignés dans le fichier `.env` :

```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_DATABASE=sigri
```

Adaptez ces paramètres à votre installation PostgreSQL.

## 3. Migrations

Les migrations permettent de créer et de faire évoluer la structure de la base de données.

Elles sont organisées dans :

```text
database/migrations/
```

Pour exécuter les migrations :

```bash
node ace migration:run
```

Pour annuler la dernière migration :

```bash
node ace migration:rollback
```

Toute modification de la structure de la base de données doit être réalisée à travers une migration afin de conserver un historique cohérent des évolutions.

## 4. Modèles Lucid

Les modèles sont situés dans :

```text
app/models/
```

Ils représentent les entités de l'application et permettent notamment :

- La récupération des données.
- La création et la modification des enregistrements.
- La suppression des données.
- La définition des relations entre les entités.

Les interactions avec PostgreSQL sont principalement réalisées à travers Lucid ORM.

## 5. Seeders

Les seeders permettent d'insérer les données initiales nécessaires au fonctionnement de SIGRI.

Ils sont organisés dans :

```text
database/seeders/
```

Les seeders principaux comprennent :

| Seeder | Description |
|---|---|
| `permission_seeder.ts` | Initialisation des permissions. |
| `role_seeder.ts` | Création des rôles applicatifs. |
| `role_permission_seeder.ts` | Association des permissions aux rôles. |
| `super_admin_seeder.ts` | Initialisation du compte Super Administrateur. |

Pour exécuter les seeders :

```bash
node ace db:seed
```

## 6. Initialisation de la base de données

Après avoir configuré PostgreSQL et créé la base de données, exécutez les commandes suivantes dans l'ordre :

```bash
node ace migration:run
node ace db:seed
```

Cette opération permet de créer les structures nécessaires et d'initialiser les données prévues par les seeders.

## 7. Bonnes pratiques

- Effectuer régulièrement des sauvegardes de la base de données.
- Utiliser les migrations pour toute évolution du schéma.
- Vérifier les relations entre les modèles.
- Éviter les modifications manuelles non documentées de la structure.
- Protéger les identifiants de connexion.
- Vérifier les données initiales avant leur utilisation en production.

---

**SIGRI — Système Intégré de Gestion des Renseignements Individuels**