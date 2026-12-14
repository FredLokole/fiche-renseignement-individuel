# Sécurité et gestion des accès de SIGRI

## 1. Présentation

SIGRI intègre un système de sécurité permettant de protéger les comptes utilisateurs, de contrôler l'accès aux fonctionnalités et de garantir la traçabilité des opérations.

La gestion des accès repose principalement sur l'authentification, les rôles et les permissions.

## 2. Authentification

L'application propose les fonctionnalités suivantes :

- Création de comptes utilisateurs.
- Connexion et déconnexion.
- Vérification des comptes par code OTP.
- Réinitialisation du mot de passe.
- Modification du mot de passe depuis le profil utilisateur.
- Gestion du statut des comptes.

Les utilisateurs doivent être authentifiés pour accéder aux fonctionnalités protégées de l'application.

## 3. Gestion des rôles

SIGRI utilise un système de rôles permettant de regrouper les autorisations accordées aux utilisateurs.

Les principaux rôles sont :

| Rôle | Description |
|---|---|
| Super Administrateur | Dispose de l'ensemble des permissions et assure l'administration générale du système. |
| Administrateur | Assure l'administration de l'application selon les permissions attribuées. |
| Gestionnaire RH | Accède aux fonctionnalités de gestion des ressources humaines autorisées. |
| Agent | Accède aux fonctionnalités qui lui sont attribuées. |
| Utilisateur | Dispose d'un accès limité aux fonctionnalités autorisées. |

Le rôle Super Administrateur bénéficie d'une protection particulière contre la rétrogradation, la désactivation et la suppression.

## 4. Gestion des permissions

Les permissions permettent de contrôler précisément les fonctionnalités accessibles à chaque utilisateur.

Elles sont associées aux rôles et vérifiées lors de l'accès aux différentes fonctionnalités.

Le système permet notamment :

- La consultation des rôles.
- La création et la modification des rôles.
- L'attribution des permissions.
- Le contrôle des accès aux modules.
- La limitation des opérations selon les autorisations accordées.

Les contrôles d'accès sont notamment assurés par :

```text
app/middleware/auth_middleware.ts
app/middleware/check_permission_middleware.ts
```

## 5. Protection des comptes

SIGRI intègre plusieurs mécanismes destinés à protéger les comptes utilisateurs :

- Vérification des comptes par OTP.
- Réinitialisation sécurisée des mots de passe.
- Contrôle du statut des comptes.
- Protection du compte Super Administrateur.
- Vérification des permissions avant l'accès aux fonctionnalités protégées.

Les comptes créés par inscription publique reçoivent par défaut le rôle Utilisateur.

## 6. Gestion des sessions

La gestion des sessions est configurée dans :

```text
config/session.ts
```

Le pilote de session utilisé par défaut est :

```env
SESSION_DRIVER=cookie
```

Les paramètres de sécurité des cookies comprennent notamment :

- `httpOnly` pour limiter l'accès aux cookies depuis JavaScript.
- `sameSite` pour renforcer la protection contre certaines requêtes intersites.
- `secure` en environnement de production pour utiliser les cookies via HTTPS.

## 7. Journalisation des activités

SIGRI intègre un système de journalisation permettant de suivre les opérations réalisées dans l'application.

Les activités importantes peuvent être enregistrées afin de faciliter :

- Le suivi des actions des utilisateurs.
- La consultation de l'historique des opérations.
- La traçabilité des modifications.
- Le contrôle des activités administratives.

## 8. Bonnes pratiques de sécurité

Pour préserver la sécurité de SIGRI :

- Ne jamais partager les identifiants de connexion.
- Utiliser des mots de passe robustes.
- Protéger le fichier `.env`.
- Ne jamais publier les clés API et les secrets.
- Utiliser HTTPS en production.
- Attribuer uniquement les permissions nécessaires.
- Contrôler régulièrement les comptes et les rôles.
- Effectuer des sauvegardes régulières de la base de données.

---

**SIGRI — Système Intégré de Gestion des Renseignements Individuels**