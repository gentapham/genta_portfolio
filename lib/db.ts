// MySQL access layer. Two generic tables hold all editable content:
//   settings(name, value JSON)                      -> singletons (profile, seo, ...)
//   items(id, collection, sort_order, data JSON)    -> lists (experiences, skills, ...)
// The database, tables and seed data are created automatically on first use.
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { DEFAULT_EDUCATION, DEFAULT_LISTS, DEFAULT_PROFILE, DEFAULT_SEO, DEFAULT_UI } from './defaults';
import type { ListId, SingleId } from './types';

const config = {
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'genta_portfolio',
};

const SINGLE_DEFAULTS: Record<SingleId, unknown> = {
  profile: DEFAULT_PROFILE,
  education: DEFAULT_EDUCATION,
  seo: DEFAULT_SEO,
  ui: DEFAULT_UI,
};

// Survive dev hot reloads: keep one pool per process.
const globalForDb = globalThis as unknown as { __gentaPool?: Promise<Pool> };

async function createPool(): Promise<Pool> {
  if (!/^[A-Za-z0-9_]+$/.test(config.database)) throw new Error('Invalid DB_NAME');

  const bootstrap = await mysql.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    connectTimeout: 5000,
  });
  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await bootstrap.end();

  const pool = mysql.createPool({ ...config, connectionLimit: 5, charset: 'utf8mb4', connectTimeout: 5000 });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      name VARCHAR(64) NOT NULL PRIMARY KEY,
      value LONGTEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      collection VARCHAR(64) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      data LONGTEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_collection_order (collection, sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      day DATE NOT NULL,
      type VARCHAR(16) NOT NULL,
      path VARCHAR(64) NOT NULL DEFAULT '',
      label VARCHAR(64) NOT NULL DEFAULT '',
      visitor CHAR(16) NOT NULL,
      device VARCHAR(8) NOT NULL DEFAULT '',
      referrer VARCHAR(128) NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_day_type (day, type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await seed(pool);
  await migrate(pool);
  return pool;
}

// ---------- data migrations ----------
// Stored content overrides the defaults in code, so changing a default does
// not reach a database that was seeded earlier. Each migration below runs once
// per database and only touches values that still equal the old default, so
// anything edited in the admin is left alone.
type Json = Record<string, unknown>;

async function editSetting(pool: Pool, name: string, change: (value: Json) => boolean): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT value FROM settings WHERE name = ?', [name]);
  if (rows.length === 0) return;
  const value = parse<Json>(rows[0].value as string, {});
  if (change(value)) await pool.query('UPDATE settings SET value = ? WHERE name = ?', [JSON.stringify(value), name]);
}

const MIGRATIONS: ((pool: Pool) => Promise<void>)[] = [
  // 1: card label "Class" -> "Role", "·" -> "&" in the role text, dd/mm/yyyy birth date in English
  async (pool) => {
    await editSetting(pool, 'ui', (ui) => {
      const label = ui['card.class'] as { vi?: string; en?: string } | undefined;
      if (label?.vi !== 'Class' || label?.en !== 'Class') return false;
      ui['card.class'] = { vi: 'Role', en: 'Role' };
      return true;
    });
    await editSetting(pool, 'profile', (profile) => {
      const old: Record<string, { vi: string; en: string }> = {
        role: { vi: 'Web Developer · Vận hành Game', en: 'Web Developer · Game Operations' },
        roleShort: { vi: 'Web Dev · Game Ops', en: 'Web Dev · Game Ops' },
      };
      let changed = false;
      for (const [key, before] of Object.entries(old)) {
        const current = profile[key] as { vi?: string; en?: string } | undefined;
        if (current?.vi === before.vi && current?.en === before.en) {
          profile[key] = { vi: before.vi.replace(' · ', ' & '), en: before.en.replace(' · ', ' & ') };
          changed = true;
        }
      }
      return changed;
    });
    const [rows] = await pool.query<RowDataPacket[]>("SELECT id, data FROM items WHERE collection = 'info'");
    for (const row of rows) {
      const data = parse<{ value?: { vi?: string; en?: string } }>(row.data as string, {});
      if (data.value?.en === 'October 20, 1998') {
        data.value.en = '20/10/1998';
        await pool.query('UPDATE items SET data = ? WHERE id = ?', [JSON.stringify(data), row.id]);
      }
    }
  },
];

async function migrate(pool: Pool): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT value FROM settings WHERE name = '_schema'");
  const done = rows.length > 0 ? Number(parse<number>(rows[0].value as string, 0)) : 0;
  for (let version = done; version < MIGRATIONS.length; version++) {
    await MIGRATIONS[version](pool);
    await pool.query(
      "INSERT INTO settings (name, value) VALUES ('_schema', ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
      [JSON.stringify(version + 1)],
    );
  }
}

async function seed(pool: Pool): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT name FROM settings WHERE name = '_seeded'");
  if (rows.length > 0) return;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const [name, value] of Object.entries(SINGLE_DEFAULTS)) {
      await conn.query('INSERT IGNORE INTO settings (name, value) VALUES (?, ?)', [name, JSON.stringify(value)]);
    }
    for (const [collection, list] of Object.entries(DEFAULT_LISTS)) {
      let order = 0;
      for (const data of list) {
        order += 10;
        await conn.query('INSERT INTO items (collection, sort_order, data) VALUES (?, ?, ?)', [
          collection,
          order,
          JSON.stringify(data),
        ]);
      }
    }
    await conn.query("INSERT INTO settings (name, value) VALUES ('_seeded', ?)", [JSON.stringify(Date.now())]);
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export function getPool(): Promise<Pool> {
  if (!globalForDb.__gentaPool) {
    globalForDb.__gentaPool = createPool().catch((error) => {
      // allow a retry on the next call instead of caching the failure forever
      globalForDb.__gentaPool = undefined;
      throw error;
    });
  }
  return globalForDb.__gentaPool;
}

function parse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// ---------- singletons ----------
export async function readSingle<T extends object>(name: SingleId): Promise<T> {
  const defaults = SINGLE_DEFAULTS[name] as T;
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>('SELECT value FROM settings WHERE name = ?', [name]);
  if (rows.length === 0) return defaults;
  // merge so that keys added in code later still have a value
  return { ...defaults, ...parse<Partial<T>>(rows[0].value as string, {}) };
}

export async function writeSingle(name: SingleId, value: object): Promise<void> {
  const pool = await getPool();
  await pool.query(
    'INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
    [name, JSON.stringify(value)],
  );
}

// ---------- lists ----------
export async function readList<T>(collection: ListId): Promise<(T & { id: number })[]> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, data FROM items WHERE collection = ? ORDER BY sort_order ASC, id ASC',
    [collection],
  );
  return rows.map((row) => ({ ...parse<T>(row.data as string, {} as T), id: row.id as number }));
}

export async function readItem<T>(collection: ListId, id: number): Promise<(T & { id: number }) | null> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>('SELECT id, data FROM items WHERE collection = ? AND id = ?', [
    collection,
    id,
  ]);
  if (rows.length === 0) return null;
  return { ...parse<T>(rows[0].data as string, {} as T), id: rows[0].id as number };
}

export async function createItem(collection: ListId, data: object): Promise<number> {
  const pool = await getPool();
  const [max] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(MAX(sort_order), 0) AS m FROM items WHERE collection = ?',
    [collection],
  );
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO items (collection, sort_order, data) VALUES (?, ?, ?)',
    [collection, Number(max[0].m) + 10, JSON.stringify(data)],
  );
  return result.insertId;
}

export async function updateItem(collection: ListId, id: number, data: object): Promise<void> {
  const pool = await getPool();
  await pool.query('UPDATE items SET data = ? WHERE collection = ? AND id = ?', [JSON.stringify(data), collection, id]);
}

export async function deleteItem(collection: ListId, id: number): Promise<void> {
  const pool = await getPool();
  await pool.query('DELETE FROM items WHERE collection = ? AND id = ?', [collection, id]);
}

/** Swap an item with its neighbour, then renumber so sort_order stays unique. */
export async function moveItem(collection: ListId, id: number, direction: 'up' | 'down'): Promise<void> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM items WHERE collection = ? ORDER BY sort_order ASC, id ASC',
    [collection],
  );
  const ids = rows.map((row) => row.id as number);
  const index = ids.indexOf(id);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= ids.length) return;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  await Promise.all(
    ids.map((itemId, i) => pool.query('UPDATE items SET sort_order = ? WHERE id = ?', [(i + 1) * 10, itemId])),
  );
}
