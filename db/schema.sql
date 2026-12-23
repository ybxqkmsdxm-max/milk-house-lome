-- Milk House Lomé — commandes & demandes (Cloudflare D1)
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'commande',      -- 'commande' | 'demande'
  subject TEXT NOT NULL DEFAULT '',             -- 'Retrait sur place' | 'Livraison Lomé' | 'Commande express' | 'Réservation groupe'...
  mode TEXT NOT NULL DEFAULT 'retrait',         -- 'retrait' | 'livraison' | 'demande'
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL DEFAULT 0,
  items TEXT NOT NULL DEFAULT '[]',             -- JSON des articles
  status TEXT NOT NULL DEFAULT 'nouvelle'       -- nouvelle | en_preparation | prete | livree | traitee | annulee
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

-- Comptes de l'espace commandes & sessions (voir db/migrations/001_accounts.sql)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'equipe',          -- 'admin' | 'equipe'
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions (expires_at);
