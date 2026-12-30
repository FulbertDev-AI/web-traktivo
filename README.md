# Traktivo Web

Interface web **Traktivo** construite avec **Next.js 14 (App Router)**, React et TypeScript.

Elle regroupe :

- la **console d'administration** : tableau de bord, utilisateurs, machines, demandes et devis, commandes, paiements, litiges et exports CSV ;
- un **espace propriétaire** (`/owner`) pour consulter et gérer ses machines, demandes, devis, commandes et paiements.

L'interface consomme l'API Express du dossier `../api` via les rewrites Next.js.

## Stack technique

- **Next.js 14** (App Router)
- **React 18** et **TypeScript**
- **Tailwind CSS 3**
- **axios** pour les appels API
- **zod** et **react-hook-form** pour les formulaires
- **js-cookie** pour le stockage du token de session côté client
- **recharts** pour les graphiques et **lucide-react** pour les icônes

## Prérequis

- Node.js LTS et npm
- L'API Traktivo démarrée et accessible (par défaut sur `http://localhost:4000`)

## Installation et configuration

```bash
cd web
npm install
cp .env.example .env.local
```

Sous PowerShell :

```powershell
Copy-Item .env.example .env.local
```

Contenu attendu de `web/.env.local` :

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000
```

`NEXT_PUBLIC_API_URL` est **obligatoire** : `next.config.js` lève une erreur si la variable est absente. Next.js redirige ensuite les requêtes `/api/*` vers `${NEXT_PUBLIC_API_URL}/api/*` (les slashs finaux sont retirés automatiquement).

> La variable est lue au démarrage de Next.js et lors du build. Redémarrez le serveur de développement après l'avoir modifiée. Ne mettez aucun secret dans une variable préfixée `NEXT_PUBLIC_` : sa valeur est exposée au navigateur.

## Démarrage

Lancer d'abord l'API depuis `api/` :

```bash
npm run dev
```

Puis lancer le web :

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts npm

| Commande | Description |
|---|---|
| `npm run dev` | Démarre Next.js en mode développement |
| `npm run build` | Construit l'application pour la production |
| `npm start` | Démarre le serveur Next.js de production |
| `npm run lint` | Lance le lint Next.js |
| `npm run typecheck` | Vérifie les types TypeScript (`tsc --noEmit`) |

> `npm run build` exige que `NEXT_PUBLIC_API_URL` soit défini dans `web/.env.local` (ou dans l'environnement du build).

## Authentification et session

- La page `/login` utilise le téléphone au format `+228XXXXXXXX` et le mot de passe.
- La connexion appelle `POST /api/auth/login` sur l'API Express.
- La console d'administration est réservée aux comptes ayant le rôle `ADMIN`.
- Le token JWT est stocké dans le cookie côté client `traktivo_admin_token` (durée 1 jour, `sameSite: lax`, `secure` en production).
- Chaque requête API ajoute automatiquement l'en-tête `Authorization: Bearer <token>`.
- Une réponse `401` supprime le cookie et renvoie vers `/login`.
- L'espace propriétaire utilise `OwnerGuard`, qui vérifie via `/api/auth/me` la présence des rôles `OWNER` ou `ADMIN`.

Le cookie de session est lisible par JavaScript (nécessaire pour l'interceptor axios côté client) ; ne stockez pas d'informations sensibles dans le stockage navigateur et servez l'application en HTTPS en production.

## Pages et fonctionnalités

### Console d'administration

Réservée aux comptes `ADMIN` via `AppShell`.

| Route | Fonction |
|---|---|
| `/` | Vue d'ensemble : statistiques, utilisateurs, machines, commandes, litiges |
| `/login` | Connexion administrateur |
| `/users` | Gestion et vérification des utilisateurs |
| `/machines` | Gestion et publication des machines |
| `/requests` | Demandes de location et devis |
| `/orders` | Commandes et locations |
| `/payments` | Paiements déclarés, vérification ou contestation |
| `/disputes` | Litiges |
| `/export` | Exports CSV (statistiques, utilisateurs, machines, demandes, commandes, paiements, litiges) |

### Espace propriétaire

Les pages sous `/owner` s'appuient sur `OwnerGuard` et sont en cours de finalisation.

| Route | Fonction |
|---|---|
| `/owner` | Tableau de bord propriétaire |
| `/owner/machines` | Liste des machines du propriétaire |
| `/owner/machines/new` | Ajout d'une machine |
| `/owner/machines/[id]` | Modification d'une machine |
| `/owner/requests` | Demandes de location disponibles |
| `/owner/quotes` | Devis proposés |
| `/owner/orders` | Commandes du propriétaire |
| `/owner/payments` | Paiements liés aux commandes |

## Appels API et proxy Next.js

Les composants utilisent des chemins relatifs (`/api/...`) via l'instance axios de `src/lib/api.ts`. Les rewrites de `next.config.js` transmettent ces appels à l'API Express :

```js
source: "/api/:path*",
destination: `${NEXT_PUBLIC_API_URL}/api/:path*`,
```

Cela évite les appels cross-origin directs depuis le navigateur. Les requêtes côté serveur Next.js utilisent la même URL de base configurée.

## Structure du projet

```text
web/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Layout racine et AppShell administrateur
│   │   ├── page.tsx            # Tableau de bord admin
│   │   ├── login/              # Connexion
│   │   ├── users/              # Utilisateurs
│   │   ├── machines/           # Machines (admin)
│   │   ├── requests/           # Demandes et devis (admin)
│   │   ├── orders/             # Commandes (admin)
│   │   ├── payments/           # Paiements (admin)
│   │   ├── disputes/           # Litiges (admin)
│   │   ├── export/             # Exports CSV
│   │   └── owner/              # Espace propriétaire
│   ├── components/             # Composants UI (AppShell, tables, modales, guards, etc.)
│   ├── lib/                    # Client API, hooks, formatage, labels
│   └── types/                  # Types TypeScript
├── next.config.js              # Rewrites /api/* vers l'API Express
├── tailwind.config.ts
├── .env.example                # Modèle de configuration locale
└── package.json
```

## Vérifications

```bash
npm run lint
npm run typecheck
npm run build
```

Aucun script de test automatisé n'est défini dans `web/package.json` à ce jour.

## Dépannage

- **Erreur `NEXT_PUBLIC_API_URL must be defined in web/.env.local` :** créez `web/.env.local` à partir de `web/.env.example` ou définissez la variable dans l'environnement, puis redémarrez Next.js.
- **Erreur réseau ou 404 sur `/api/...` :** vérifiez que l'API Express tourne sur l'URL indiquée par `NEXT_PUBLIC_API_URL` et que la route existe côté API.
- **Redirection systématique vers `/login` :** vérifiez que le compte est `ACTIVE`, que le mot de passe est correct et que le rôle requis (`ADMIN` pour la console, `OWNER` ou `ADMIN` pour l'espace propriétaire) est présent.
- **Erreur CORS depuis le navigateur :** les appels passent normalement par le rewrite Next.js ; si vous appelez l'API directement, ajoutez l'origine du web dans `CLIENT_URL` côté API.

## Sécurité et bonnes pratiques

- Ne committez jamais `web/.env.local` ni de secret dans une variable `NEXT_PUBLIC_*`.
- Utilisez HTTPS en production afin que le cookie de session soit marqué `Secure`.
- Ne stockez pas de token ou de donnée sensible dans les journaux ou les messages d'erreur.
- Les fichiers de debug et secrets accidentellement présents sont ignorés par `web/.gitignore` ; vérifiez toujours `git status` avant de committer.
