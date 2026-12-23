// Milk House Lomé — comptes de l'espace commandes & sessions (D1 / SQLite local).
// Mots de passe : PBKDF2-SHA256 (Web Crypto). Sessions : jeton opaque aléatoire, stocké haché (SHA-256).
import { tokensMatch } from "./orders.mjs";

export const ROLES = ["admin", "equipe"];
export const ROLE_LABELS = { admin: "administrateur", equipe: "équipe" };
export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
// 100 000 itérations : plafond Web Crypto du runtime Cloudflare Workers pour PBKDF2.
const PBKDF2_ITER = 100000;
const SESSION_DAYS = 30;

const enc = new TextEncoder();

function toB64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
}
function fromB64(str) {
  const bin = atob(String(str));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}
function constTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export const normalizeUsername = (value) => String(value ?? "").trim().toLowerCase();
export const normalizeDisplayName = (value) =>
  String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 60);
export const validateUsername = (username) => USERNAME_RE.test(String(username || ""));
export const validatePassword = (password) => {
  const p = String(password ?? "");
  return p.length >= 6 && p.length <= 120;
};

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITER }, key, 256);
  return `pbkdf2$sha256$${PBKDF2_ITER}$${toB64(salt)}$${toB64(bits)}`;
}

export async function verifyPassword(password, stored) {
  try {
    const parts = String(stored || "").split("$");
    if (parts.length !== 5 || parts[0] !== "pbkdf2" || parts[1] !== "sha256") return false;
    const iter = Number(parts[2]);
    if (!Number.isFinite(iter) || iter < 1000) return false;
    const salt = fromB64(parts[3]);
    const expected = fromB64(parts[4]);
    const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(
      await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, expected.length * 8)
    );
    return constTimeEqual(bits, expected);
  } catch {
    return false;
  }
}

export function newSessionToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function hashToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(String(token)));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function newUserId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return "u" + Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* ---------- Schéma ---------- */

const ensured = new WeakSet();

export const AUTH_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'equipe',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)",
  "CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)",
];

export async function ensureAuthSchema(db) {
  if (!db) return;
  try {
    if (ensured.has(db)) return;
  } catch {
    return;
  }
  for (const sql of AUTH_SCHEMA) await db.prepare(sql).run();
  try { ensured.add(db); } catch {}
}

/* ---------- Utilisateurs ---------- */

const USER_COLS = "id, username, display_name, role, active, created_at, updated_at, last_login_at";

export function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    name: row.display_name || row.username,
    role: row.role === "admin" ? "admin" : "equipe",
    active: !!Number(row.active),
    created_at: row.created_at || null,
    last_login_at: row.last_login_at || null,
  };
}

export async function getUserByUsername(db, username) {
  await ensureAuthSchema(db);
  return db.prepare("SELECT * FROM users WHERE username = ?").bind(normalizeUsername(username)).first();
}
export async function getUserById(db, id) {
  await ensureAuthSchema(db);
  return db.prepare("SELECT * FROM users WHERE id = ?").bind(String(id || "")).first();
}
export async function listUsers(db) {
  await ensureAuthSchema(db);
  const res = await db.prepare(`SELECT ${USER_COLS} FROM users ORDER BY created_at ASC`).all();
  return (res.results || []).map(publicUser);
}
export async function countUsers(db) {
  await ensureAuthSchema(db);
  const row = await db.prepare("SELECT COUNT(*) AS n FROM users").first();
  return Number(row?.n || 0);
}
async function countOtherActiveAdmins(db, excludeId) {
  await ensureAuthSchema(db);
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1 AND id != ?")
    .bind(String(excludeId || ""))
    .first();
  return Number(row?.n || 0);
}

export async function createUserRow(db, { username, name, password, role = "equipe" }) {
  await ensureAuthSchema(db);
  const now = new Date().toISOString();
  const row = {
    id: newUserId(),
    username: normalizeUsername(username),
    display_name: normalizeDisplayName(name) || normalizeUsername(username),
    password_hash: await hashPassword(password),
    role: ROLES.includes(role) ? role : "equipe",
    active: 1,
    created_at: now,
    updated_at: now,
  };
  await db
    .prepare("INSERT INTO users (id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(row.id, row.username, row.display_name, row.password_hash, row.role, row.active, row.created_at, row.updated_at)
    .run();
  return publicUser(row);
}

/* ---------- Sessions ---------- */

export async function createSession(db, userId) {
  await ensureAuthSchema(db);
  const token = newSessionToken();
  const tokenHash = await hashToken(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now.toISOString()).run();
  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, now.toISOString(), expires.toISOString())
    .run();
  return { token, expiresAt: expires.toISOString() };
}

export async function getSessionUser(db, token) {
  if (!token) return null;
  await ensureAuthSchema(db);
  const tokenHash = await hashToken(token);
  const row = await db
    .prepare(
      `SELECT s.token_hash, s.expires_at, u.id, u.username, u.display_name, u.role, u.active
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`
    )
    .bind(tokenHash)
    .first();
  if (!row) return null;
  if (!Number(row.active) || String(row.expires_at) <= new Date().toISOString()) {
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return {
    id: row.id,
    username: row.username,
    name: row.display_name || row.username,
    role: row.role === "admin" ? "admin" : "equipe",
    tokenHash,
  };
}

export async function deleteSessionByToken(db, token) {
  if (!token) return;
  await ensureAuthSchema(db);
  const tokenHash = await hashToken(token);
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

export async function deleteUserSessions(db, userId, exceptTokenHash = "") {
  await ensureAuthSchema(db);
  if (exceptTokenHash) {
    await db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(userId, exceptTokenHash).run();
  } else {
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).run();
  }
}

/**
 * Résout le jeton d'un appel /api/admin/* : session de compte, ou code historique ADMIN_TOKEN (si défini).
 * Retourne { user, legacy, tokenHash } ou null.
 */
export async function resolveAuth(db, env, token) {
  const raw = String(token || "");
  if (!raw) return null;
  if (env && env.ADMIN_TOKEN && tokensMatch(raw, env.ADMIN_TOKEN)) {
    return {
      legacy: true,
      tokenHash: "",
      user: { id: "legacy", username: "code-equipe", name: "Code d'accès", role: "admin", active: true },
    };
  }
  const session = await getSessionUser(db, raw);
  if (!session) return null;
  return {
    legacy: false,
    tokenHash: session.tokenHash,
    user: { id: session.id, username: session.username, name: session.name, role: session.role, active: true },
  };
}

/* ---------- Opérations API (retournent { status, body }) ---------- */

const fail = (status, error) => ({ status, body: { ok: false, error } });
const ok = (body, status = 200) => ({ status, body: { ok: true, ...body } });

export async function apiLogin(db, body) {
  if (!db) return fail(503, "Base de commandes non configurée.");
  await ensureAuthSchema(db);
  const username = normalizeUsername(body?.username);
  const password = String(body?.password ?? "");
  if (!username || !password) return fail(400, "Indiquez votre identifiant et votre code d'accès.");
  const user = await getUserByUsername(db, username);
  const valid = user ? await verifyPassword(password, user.password_hash) : false;
  if (!user || !valid) return fail(401, "Identifiant ou code d'accès incorrect.");
  if (!Number(user.active)) return fail(403, "Ce compte est désactivé. Contactez un administrateur.");
  const session = await createSession(db, user.id);
  const now = new Date().toISOString();
  await db.prepare("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?").bind(now, now, user.id).run();
  return ok({
    token: session.token,
    expiresAt: session.expiresAt,
    user: publicUser({ ...user, last_login_at: now }),
  });
}

export async function apiMe(auth) {
  return ok({ user: publicUser({ ...auth.user, active: 1 }) });
}

export async function apiLogout(db, auth, token) {
  if (!auth.legacy) await deleteSessionByToken(db, token);
  return ok({});
}

export async function apiChangePassword(db, auth, tokenHash, body) {
  const current = String(body?.current ?? "");
  const next = String(body?.next ?? "");
  if (auth.legacy) return fail(400, "Connectez-vous avec un compte pour changer votre code.");
  if (!current || !next) return fail(400, "Indiquez votre code actuel et le nouveau code.");
  if (!validatePassword(next)) return fail(400, "Le nouveau code doit contenir au moins 6 caractères.");
  const user = await getUserById(db, auth.user.id);
  if (!user) return fail(404, "Compte introuvable.");
  if (!(await verifyPassword(current, user.password_hash))) return fail(401, "Code actuel incorrect.");
  const hash = await hashPassword(next);
  await db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").bind(hash, new Date().toISOString(), user.id).run();
  await deleteUserSessions(db, user.id, tokenHash);
  return ok({});
}

export async function apiListUsers(db, auth) {
  if (auth.user.role !== "admin") return fail(403, "Action réservée aux administrateurs.");
  return ok({ users: await listUsers(db) });
}

export async function apiCreateUser(db, auth, body) {
  if (auth.user.role !== "admin") return fail(403, "Action réservée aux administrateurs.");
  await ensureAuthSchema(db);
  const username = normalizeUsername(body?.username);
  if (!validateUsername(username)) return fail(400, "Identifiant : 3 à 32 caractères (lettres minuscules, chiffres, point, tiret, underscore).");
  if (!validatePassword(body?.password)) return fail(400, "Le code d'accès doit contenir au moins 6 caractères.");
  const role = ROLES.includes(body?.role) ? body.role : "equipe";
  const existing = await getUserByUsername(db, username);
  if (existing) return fail(409, "Cet identifiant existe déjà.");
  const user = await createUserRow(db, { username, name: body?.name, password: body.password, role });
  return ok({ user }, 201);
}

export async function apiUpdateUser(db, auth, tokenHash, body) {
  if (auth.user.role !== "admin") return fail(403, "Action réservée aux administrateurs.");
  const id = String(body?.id || "").trim();
  const target = await getUserById(db, id);
  if (!target) return fail(404, "Compte introuvable.");
  const isSelf = target.id === auth.user.id;
  const nextName = body?.name != null ? normalizeDisplayName(body.name) || target.username : target.display_name;
  const nextRole = body?.role != null ? String(body.role) : target.role;
  const nextActive = body?.active != null ? (body.active ? 1 : 0) : Number(target.active);
  if (!ROLES.includes(nextRole)) return fail(400, "Rôle invalide.");
  if (isSelf && (nextRole !== "admin" || !nextActive)) {
    return fail(400, "Vous ne pouvez pas désactiver votre compte ni retirer vos propres droits d'administrateur.");
  }
  if (target.role === "admin" && Number(target.active) && (nextRole !== "admin" || !nextActive)) {
    if (!(await countOtherActiveAdmins(db, target.id))) {
      return fail(400, "Impossible : il faut au moins un administrateur actif.");
    }
  }
  let nextHash = null;
  if (body?.password != null && String(body.password) !== "") {
    if (!validatePassword(body.password)) return fail(400, "Le code d'accès doit contenir au moins 6 caractères.");
    nextHash = await hashPassword(body.password);
  }
  const now = new Date().toISOString();
  if (nextHash) {
    await db
      .prepare("UPDATE users SET display_name = ?, role = ?, active = ?, password_hash = ?, updated_at = ? WHERE id = ?")
      .bind(nextName, nextRole, nextActive, nextHash, now, target.id)
      .run();
    await deleteUserSessions(db, target.id, isSelf ? tokenHash : "");
  } else {
    await db
      .prepare("UPDATE users SET display_name = ?, role = ?, active = ?, updated_at = ? WHERE id = ?")
      .bind(nextName, nextRole, nextActive, now, target.id)
      .run();
    if (!nextActive) await deleteUserSessions(db, target.id, "");
  }
  const updated = await getUserById(db, target.id);
  return ok({ user: publicUser(updated) });
}

export async function apiDeleteUser(db, auth, body) {
  if (auth.user.role !== "admin") return fail(403, "Action réservée aux administrateurs.");
  const id = String(body?.id || "").trim();
  if (id === auth.user.id) return fail(400, "Impossible de supprimer votre propre compte.");
  const target = await getUserById(db, id);
  if (!target) return fail(404, "Compte introuvable.");
  if (target.role === "admin" && Number(target.active)) {
    if (!(await countOtherActiveAdmins(db, target.id))) {
      return fail(400, "Impossible : il faut au moins un administrateur actif.");
    }
  }
  await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
  await db.prepare("DELETE FROM users WHERE id = ?").bind(target.id).run();
  return ok({ id: target.id, deleted: true });
}
