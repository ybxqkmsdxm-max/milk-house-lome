# Sauvegarde — Espace admin Milk House Lomé

Ce dossier conserve le code de l'ancien espace admin / commandes, retiré du site
(les commandes et réservations sont suivies côté client, notamment par WhatsApp).
Il est volontairement placé hors de `site/` : il n'est donc **pas déployé**.

## Contenu

- `index.html` : la page admin complète (connexion bois sombre, effets Premium
  Noise / Click Spark / Text Scramble, topbar, gestion des commandes, dialogue
  « équipe »).
- `wood-bg.webp` : le fond bois de l'écran de connexion.
- `backend/worker.mjs` : version du Worker Cloudflare **avant retrait** (avec les
  routes `/api/admin/*` et les imports comptes).
- `backend/server.mjs` : version du serveur local **avant retrait** (seed du
  compte local, routes `/api/admin/*`, compte `admin` / `mh-admin-local`).
- `backend/lib/accounts.mjs` : PBKDF2-SHA256 (100 000 itérations), sessions
  hachées SHA-256 (30 jours), rôles `admin` / `equipe`, API comptes.
- `backend/lib/local-db.mjs` : adaptateur `node:sqlite` → API type D1.
- `backend/db/001_accounts.sql` : migration D1 `users` + `sessions`.

## Ce qui a été retiré du site actif

- `site/admin/` (`index.html`, `wood-bg.webp`) → `/admin` n'est plus servi.
- `worker.mjs` renvoie une 404 `no-store` (page 404 du site) pour `/admin` et
  `/admin/*`, afin de ne pas resservir un ancien cache Pages.
- Routes `POST /api/admin/login` et `/api/admin/*` dans `worker.mjs`.
- Routes `/api/admin/*`, seed du compte local et import SQLite dans `server.mjs`.
- Import de `lib/accounts.mjs` et `lib/local-db.mjs`.
- Mention « Tableau de bord : /admin » dans le texte de notification
  (`lib/orders.mjs`).
- Tables `users` / `sessions` de `db/schema.sql`.

Les commandes et demandes publiques passent désormais par WhatsApp
(`https://wa.me/22870274343`, +228 70 27 43 43). Les anciens endpoints
`POST /api/order`, `GET /api/order?id=`, `POST /api/request` répondent `410`
avec le lien WhatsApp, sans stockage ni notification. Les tables D1 `orders`,
`users` et `sessions` de production n'ont pas été supprimées (aucune donnée
détruite ; aucun mot de passe n'est stocké dans ce dossier).

## Pour restaurer si le client le redemande

1. Recopier `index.html` et `wood-bg.webp` dans `site/admin/`.
2. Recopier `backend/lib/accounts.mjs` et `backend/lib/local-db.mjs` dans `lib/`.
3. Rétablir les imports et routes `/api/admin/*` en repartant de
   `backend/worker.mjs` et `backend/server.mjs`, ou depuis l'historique git
   (commit `9642eed`).
4. Remettre `backend/db/001_accounts.sql` dans `db/migrations/` et les tables
   `users` / `sessions` dans `db/schema.sql` (déjà présentes en prod D1).
5. Redéployer : `npx --yes wrangler@4 pages deploy site --project-name milk-house-lome --branch main`.
