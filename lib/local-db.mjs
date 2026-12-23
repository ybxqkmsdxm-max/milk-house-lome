// Adaptateur SQLite local (node:sqlite) exposant la même API que Cloudflare D1
// (prepare().bind().first()/all()/run()) pour partager la logique comptes avec le Worker.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export function openLocalDb(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  try { db.exec("PRAGMA journal_mode = WAL;"); } catch {}

  const prepare = (sql) => {
    const stmt = db.prepare(sql);
    let args = [];
    const api = {
      bind(...values) {
        args = values.map((v) => {
          if (v === undefined) return null;
          if (typeof v === "boolean") return v ? 1 : 0;
          return v;
        });
        return api;
      },
      async first() {
        const row = stmt.get(...args);
        return row ? { ...row } : null;
      },
      async all() {
        return { results: stmt.all(...args).map((row) => ({ ...row })) };
      },
      async run() {
        const info = stmt.run(...args);
        const changes = Number(info?.changes ?? 0);
        return { meta: { changes, rows_written: changes } };
      },
    };
    return api;
  };

  return {
    prepare,
    exec: (sql) => db.exec(sql),
    close: () => db.close(),
  };
}
