// app.js - SQLite WASM init (OPFS + memory fallback), schema, seed, PRNG generator, JSON export, grader
import sqlite3InitModule, { sqlite3Worker1Promiser } from "./vendor/sqlite3/index.mjs";

export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS menu (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT DEFAULT '',
  price REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'A' CHECK (status IN ('A', 'I'))
);

CREATE TABLE IF NOT EXISTS salespeople (
  salesid INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer TEXT,
  item_id INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  FOREIGN KEY (item_id) REFERENCES menu(id)
);

CREATE TABLE IF NOT EXISTS sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  salesid INTEGER,
  item_id INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  subtotal REAL NOT NULL,
  tax REAL NOT NULL,
  total REAL NOT NULL,
  sale_date TEXT NOT NULL,
  FOREIGN KEY (salesid) REFERENCES salespeople(salesid),
  FOREIGN KEY (item_id) REFERENCES menu(id)
);

CREATE TABLE IF NOT EXISTS menu_staging (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  category TEXT,
  description TEXT,
  wholesale_cost REAL
);
`;

export const DROP_SQL = `
PRAGMA foreign_keys = OFF;
DROP VIEW IF EXISTS v_active_menu;
DROP INDEX IF EXISTS idx_sales_date;
DROP TABLE IF EXISTS sales;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_staging;
DROP TABLE IF EXISTS menu;
DROP TABLE IF EXISTS salespeople;
PRAGMA foreign_keys = ON;
`;

export const SEED_SQL = `
INSERT INTO salespeople (salesid, name) VALUES
  (10, 'Alice'),
  (20, 'Bobby'),
  (30, 'Carla'),
  (40, 'Devon');

INSERT INTO menu (name, category, description, price, status) VALUES
  ('Espresso', 'Drink', 'Rich single-shot roasted cofee espresso', 3.00, 'A'),
  ('Latte', 'Drink', 'Velvety steamed milk with house espresso', 4.75, 'A'),
  ('Matcha', 'Drink', 'Ceremonial grade green tea latte', 5.25, 'A'),
  ('Cold Brew', 'Drink', 'Slow-steeped iced cofee concentrate', 4.50, 'A'),
  ('Cherry Cola', 'Drink', 'Classic fountain cherry cola', 2.75, 'A'),
  ('Dr Pepper', 'Drink', 'Classic 23-flavor fountain soda', 2.75, 'A'),
  ('Red Bull Shot', 'Promo', 'Limited-time energy add-on shot', 2.50, 'A'),
  ('Brownie', 'Food', 'Double chocolate fudge brownie', 3.50, 'A'),
  ('Croissant', 'Food', 'Flaky butter pastry baked daily', 3.50, 'A'),
  ('Muffin', 'Food', 'Blueberry streusel breakfast muffin', 3.25, 'A');

INSERT INTO orders (customer, item_id, qty, order_date) VALUES
  ('Maya', 5, 2, '2026-12-02'),
  ('Maya', 2, 1, '2026-12-05'),
  ('Liam', 6, 3, '2026-12-03'),
  ('Noah', 5, 1, '2026-12-04'),
  ('Noah', 6, 1, '2026-12-06'),
  ('Chloe', 3, 2, '2026-12-07');

INSERT INTO sales (salesid, item_id, qty, subtotal, tax, total, sale_date) VALUES
  (10, 1, 2, 6.00, 0.51, 6.51, '2026-11-26'),
  (20, 2, 1, 4.75, 0.40, 5.15, '2026-11-26'),
  (NULL, 4, 1, 4.50, 0.38, 4.88, '2026-11-26'),
  (30, 8, 2, 7.00, 0.60, 7.60, '2026-11-27');

INSERT INTO sales (salesid, item_id, qty, subtotal, tax, total, sale_date) VALUES
  (10, 8, 20, 70.00, 5.95, 75.95, '2026-12-10'),
  (10, 8, 15, 52.50, 4.46, 56.96, '2026-12-15'),
  (20, 8, 12, 42.00, 3.57, 45.57, '2026-12-12');
`;

export const DB_FILENAME = "file:johns-coffee-lab.sqlite3?vfs=opfs";

/**
 * Translates IBM i QSYS2 view names and TABLE(QSYS2.<fn>(PARAM => 'VAL', ...))
 * table-function calls into equivalent SQLite subqueries for the Eye-B-Mmm Store lab.
 */
export function translateIbmiSql(sql) {
  if (!sql || !/(qsys2|systools)\./i.test(sql)) return sql;

  const parseNamedArgs = (argStr) => {
    const out = {};
    const re = /([A-Za-z_][A-Za-z0-9_]*)\s*=>\s*'((?:''|[^'])*)'/g;
    let m;
    while ((m = re.exec(argStr)) !== null) {
      out[m[1].toUpperCase()] = m[2];
    }
    return out;
  };

  // 1. TABLE(QSYS2.DATA_QUEUE_ENTRIES(...))
  let out = sql.replace(
    /\bTABLE\s*\(\s*QSYS2\.DATA_QUEUE_ENTRIES\s*\(([\s\S]*?)\)\s*\)/gi,
    (_, args) => {
      const a = parseNamedArgs(args);
      const conds = [];
      if (a.DATA_QUEUE) conds.push(`data_queue_name = '${a.DATA_QUEUE}'`);
      if (a.DATA_QUEUE_LIBRARY && a.DATA_QUEUE_LIBRARY !== "*LIBL" && a.DATA_QUEUE_LIBRARY !== "*CURLIB") {
        conds.push(`data_queue_library = '${a.DATA_QUEUE_LIBRARY}'`);
      }
      if (a.KEY_DATA) conds.push(`key_data = '${a.KEY_DATA}'`);
      const where = conds.length ? ` WHERE ${conds.join(" AND ")}` : "";
      return `(SELECT * FROM qsys2_data_queue_entries${where})`;
    }
  );

  // 2. TABLE(QSYS2.DATA_AREA_INFO(...))
  out = out.replace(
    /\bTABLE\s*\(\s*QSYS2\.DATA_AREA_INFO\s*\(([\s\S]*?)\)\s*\)/gi,
    (_, args) => {
      const a = parseNamedArgs(args);
      const conds = [];
      if (a.DATA_AREA_NAME) conds.push(`data_area_name = '${a.DATA_AREA_NAME}'`);
      if (a.DATA_AREA_LIBRARY && a.DATA_AREA_LIBRARY !== "*LIBL" && a.DATA_AREA_LIBRARY !== "*CURLIB") {
        conds.push(`data_area_library = '${a.DATA_AREA_LIBRARY}'`);
      }
      const where = conds.length ? ` WHERE ${conds.join(" AND ")}` : "";
      return `(SELECT * FROM qsys2_data_area_info${where})`;
    }
  );

  // 3. TABLE(QSYS2.OBJECT_STATISTICS(...))
  out = out.replace(
    /\bTABLE\s*\(\s*QSYS2\.OBJECT_STATISTICS\s*\(([\s\S]*?)\)\s*\)/gi,
    (_, args) => {
      const a = parseNamedArgs(args);
      const conds = [];
      const lib = a.OBJECT_SCHEMA || a.LIBRARY_NAME;
      if (lib && lib !== "*LIBL" && lib !== "*ALLUSR") conds.push(`objlib = '${lib}'`);
      if (a.OBJTYPELIST && a.OBJTYPELIST !== "*ALL") conds.push(`objtype = '${a.OBJTYPELIST}'`);
      if (a.OBJECT_NAME && a.OBJECT_NAME !== "*ALL") conds.push(`objname = '${a.OBJECT_NAME}'`);
      const where = conds.length ? ` WHERE ${conds.join(" AND ")}` : "";
      return `(SELECT * FROM qsys2_object_statistics${where})`;
    }
  );

  // 4. TABLE(QSYS2.JOB_INFO(...))
  out = out.replace(
    /\bTABLE\s*\(\s*QSYS2\.JOB_INFO\s*\(([\s\S]*?)\)\s*\)/gi,
    (_, args) => {
      const a = parseNamedArgs(args);
      const conds = [];
      if (a.JOB_STATUS_FILTER && a.JOB_STATUS_FILTER !== "*ALL") {
        conds.push(`job_status = '${a.JOB_STATUS_FILTER}'`);
      }
      if (a.JOB_USER_FILTER && a.JOB_USER_FILTER !== "*ALL") {
        conds.push(`job_user = '${a.JOB_USER_FILTER}'`);
      }
      const where = conds.length ? ` WHERE ${conds.join(" AND ")}` : "";
      return `(SELECT * FROM qsys2_job_info${where})`;
    }
  );

  // 5. Bare QSYS2.<view> & SYSTOOLS.<view> references -> qsys2_<view> / systools_<view>
  out = out.replace(/\bQSYS2\.OUTPUT_QUEUE_ENTRIES_BASIC\b/gi, "qsys2_output_queue_entries");
  out = out.replace(
    /\bQSYS2\.(DATA_AREA_INFO|DATA_QUEUE_INFO|DATA_QUEUE_ENTRIES|OBJECT_STATISTICS|USER_INFO|OUTPUT_QUEUE_ENTRIES|JOB_INFO)\b/gi,
    (_, tbl) => `qsys2_${tbl.toLowerCase()}`
  );
  out = out.replace(/\bSYSTOOLS\.GROUP_PTF_CURRENCY\b/gi, "systools_group_ptf_currency");

  return out;
}

/**
 * Unified async wrapper over either SQLite WASM Worker1 (OPFS) or main-thread in-memory DB.
 */
export class CoffeeDB {
  constructor({ vfs, promiser = null, dbId = null, memDb = null, scenario = null }) {
    this.vfs = vfs;
    this.promiser = promiser;
    this.dbId = dbId;
    this.memDb = memDb;
    this.scenario = scenario || { schemaSql: SCHEMA_SQL, dropSql: DROP_SQL, seedSql: SEED_SQL };
  }

  async exec(sql, bind = null) {
    if (this.promiser) {
      const args = { dbId: this.dbId, sql };
      if (bind) args.bind = bind;
      await this.promiser("exec", args);
      return;
    }
    this.memDb.exec({ sql, bind: bind || undefined });
  }

  async query(sql, bind = null) {
    const runSql = this.scenario && this.scenario.translateIbmiSql ? translateIbmiSql(sql) : sql;
    if (this.promiser) {
      const columnNames = [];
      const rows = [];
      const args = {
        dbId: this.dbId,
        sql: runSql,
        rowMode: "array",
        columnNames,
        resultRows: rows,
      };
      if (bind) args.bind = bind;
      const res = await this.promiser("exec", args);
      return {
        columns: res.result.columnNames || columnNames,
        rows: res.result.resultRows || rows,
      };
    }
    const columnNames = [];
    const rows = [];
    this.memDb.exec({
      sql: runSql,
      bind: bind || undefined,
      rowMode: "array",
      columnNames,
      resultRows: rows,
    });
    return { columns: columnNames, rows };
  }

  async queryObjects(sql) {
    const { columns, rows } = await this.query(sql);
    return rows.map((r) => {
      const obj = {};
      for (let i = 0; i < columns.length; i++) obj[columns[i]] = r[i];
      return obj;
    });
  }

  async ensureInitialized() {
    await this.exec(this.scenario.schemaSql);
    const tbls = await this.query(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name LIMIT 1;"
    );
    if (tbls.rows.length > 0) {
      const firstTable = tbls.rows[0][0];
      const { rows } = await this.query(`SELECT COUNT(*) FROM "${firstTable}";`);
      if (!rows.length || rows[0][0] === 0) {
        await this.exec(this.scenario.seedSql);
      }
    }
  }

  async reset() {
    await this.exec(this.scenario.dropSql);
    await this.exec(this.scenario.schemaSql);
    await this.exec(this.scenario.seedSql);
  }

  async close() {
    try {
      if (this.promiser && this.dbId) {
        await this.promiser("close", { dbId: this.dbId });
      } else if (this.memDb) {
        this.memDb.close();
      }
    } catch (_) {
      // ignore close errors
    }
  }
}

let cachedPromiser = null;
let cachedSqlite3 = null;

export async function initCoffeeDB(scenario = null) {
  const sc = scenario || {
    dbFile: "johns-coffee-lab.sqlite3",
    schemaSql: SCHEMA_SQL,
    dropSql: DROP_SQL,
    seedSql: SEED_SQL,
  };
  const filename = `file:${sc.dbFile || "johns-coffee-lab.sqlite3"}?vfs=opfs`;

  // Prefer OPFS via Worker1 when cross-origin isolated (serve.py sends COOP/COEP headers)
  if (typeof self !== "undefined" && self.crossOriginIsolated && typeof Worker !== "undefined") {
    try {
      if (!cachedPromiser) cachedPromiser = await sqlite3Worker1Promiser.v2();
      const openRes = await cachedPromiser("open", { filename });
      const db = new CoffeeDB({ vfs: "opfs", promiser: cachedPromiser, dbId: openRes.result.dbId, scenario: sc });
      await db.ensureInitialized();
      return db;
    } catch (err) {
      console.warn("OPFS init failed, falling back to in-memory SQLite:", err);
    }
  }

  if (!cachedSqlite3) {
    cachedSqlite3 = await sqlite3InitModule({
      print: () => {},
      printErr: (msg) => console.warn(msg),
    });
  }
  const memDb = new cachedSqlite3.oo1.DB(":memory:", "c");
  const db = new CoffeeDB({ vfs: "memory", memDb, scenario: sc });
  await db.ensureInitialized();
  return db;
}

/**
 * Deterministic Mulberry32 PRNG sales generator (250 rows, 8.5% tax, ~20% NULL kiosk sales).
 */
export async function seedRandomSalesWithTax(db, { count = 250, taxRate = 0.085, seed = 42 } = {}) {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const repRes = await db.query("SELECT salesid FROM salespeople ORDER BY salesid;");
  const reps = repRes.rows.map((r) => r[0]);
  reps.push(null); // self-serve kiosk

  const itemRes = await db.query("SELECT id, price FROM menu WHERE COALESCE(status, 'A') = 'A' ORDER BY id;");
  const items = itemRes.rows.map(([id, price]) => ({ id, price }));
  if (!items.length) throw new Error("Seed menu items before generating sales.");

  const stmts = ["BEGIN TRANSACTION;"];
  for (let i = 0; i < count; i++) {
    const salesid = pick(reps);
    const item = pick(items);
    const qty = 1 + Math.floor(rand() * 3);
    const subtotal = Math.round(qty * item.price * 100) / 100;
    const tax = Math.round(subtotal * taxRate * 100) / 100;
    const total = Math.round((subtotal + tax) * 100) / 100;
    const day = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
    const sidSql = salesid === null ? "NULL" : String(salesid);
    stmts.push(
      `INSERT INTO sales (salesid, item_id, qty, subtotal, tax, total, sale_date) VALUES (${sidSql}, ${item.id}, ${qty}, ${subtotal}, ${tax}, ${total}, '2026-12-${day}');`
    );
  }
  stmts.push("COMMIT;");
  await db.exec(stmts.join("\n"));
  return count;
}

/**
 * Load wholesaler_catalog.csv into menu_staging for Ticket #106.
 */
export async function loadWholesalerCsv(db, csvText = null) {
  let text = csvText;
  if (text === null) {
    const resp = await fetch("wholesaler_catalog.csv");
    if (!resp.ok) throw new Error("Could not fetch wholesaler_catalog.csv");
    text = await resp.text();
  }
  const lines = text.trim().split(/\r?\n/).slice(1); // skip header
  await db.exec("DELETE FROM menu_staging;");
  let loaded = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    const parts = line.split(",");
    const name = (parts[0] || "").trim();
    const category = (parts[1] || "").trim();
    const description = (parts[2] || "").trim();
    const cost = parseFloat(parts[3]);
    await db.exec(
      "INSERT INTO menu_staging (name, category, description, wholesale_cost) VALUES (?, ?, ?, ?);",
      [name, category, description, Number.isNaN(cost) ? null : cost]
    );
    loaded++;
  }
  return loaded;
}

/**
 * Export active (or all) menu items as downloadable JSON.
 */
export async function exportMenuJson(db, { includeInactive = false } = {}) {
  const whereClause = includeInactive ? "" : "WHERE COALESCE(status, 'A') = 'A'";
  const items = await db.queryObjects(
    `SELECT id, name, category, price, COALESCE(status, 'A') AS status FROM menu ${whereClause} ORDER BY id;`
  );
  const payload = JSON.stringify(
    { exported_at: new Date().toISOString(), count: items.length, items },
    null,
    2
  );
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = includeInactive ? "menu-all.json" : "menu-active.json";
  link.click();
  URL.revokeObjectURL(url);
  return items.length;
}

/**
 * Dynamic schema inspection via PRAGMA table_info(<table>).
 */
export async function getSchemaInfo(db) {
  const tbls = await db.query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  const schema = [];
  for (const [name] of tbls.rows) {
    const cols = await db.query(`PRAGMA table_info("${name}");`);
    const cnt = await db.query(`SELECT COUNT(*) FROM "${name}";`);
    schema.push({
      name,
      rowCount: cnt.rows[0] ? cnt.rows[0][0] : 0,
      columns: cols.rows.map((r) => ({
        name: r[1],
        type: r[2],
        notnull: !!r[3],
        pk: !!r[5],
      })),
    });
  }
  return schema;
}

function normVal(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Math.round(v * 10000) / 10000;
  return String(v);
}

function rowsEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].length !== b[i].length) return false;
    for (let j = 0; j < a[i].length; j++) {
      if (normVal(a[i][j]) !== normVal(b[i][j])) return false;
    }
  }
  return true;
}

/**
 * Grade a learner's SQL against a lesson's expectedSql (query) or verifySql/expectedRows (mutation).
 */
export async function gradeLesson(db, lesson, userSql) {
  if (lesson.kind === "mutation") {
    const check = await db.query(lesson.verifySql);
    const pass = rowsEqual(check.rows, lesson.expectedRows);
    return {
      pass,
      message: pass
        ? `Ticket #${lesson.id} PASSED! Database state verified.`
        : `Not quite yet for Ticket #${lesson.id}. Expected ${JSON.stringify(lesson.expectedRows)}, got ${JSON.stringify(check.rows)}.`,
      actual: check,
    };
  }

  const userRes = await db.query(userSql);
  const expRes = await db.query(lesson.expectedSql);
  const pass = rowsEqual(userRes.rows, expRes.rows);
  return {
    pass,
    message: pass
      ? `Ticket #${lesson.id} PASSED! (${userRes.rows.length} rows match expected output)`
      : `Mismatch on Ticket #${lesson.id}: your query returned ${userRes.rows.length} row(s), expected ${expRes.rows.length} row(s). Check columns, filters, or sorting.`,
    actual: userRes,
    expected: expRes,
  };
}
