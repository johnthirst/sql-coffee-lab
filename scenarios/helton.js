// scenarios/helton.js - Helton's Harbor Bait & Tackle (#401-#416)
// Combines rare/advanced SQL concepts (#401-#408) + "How NOT to Do It Wrong" SQL traps (#409-#416).

export const heltonScenario = {
  id: "helton",
  name: "Helton's Harbor Bait & Tackle",
  tagline: "Marine Tackle & Charters — Pivots, Recursive CTEs, Window Frames & SQL Anti-Patterns",
  dbFile: "helton-harbor-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS vessel_checks;
DROP TABLE IF EXISTS repair_tickets;
DROP TABLE IF EXISTS charter_invoices;
DROP TABLE IF EXISTS charter_clients;
DROP TABLE IF EXISTS tackle_stock;
DROP TABLE IF EXISTS season_buyers;
DROP TABLE IF EXISTS daily_catch;
DROP TABLE IF EXISTS fishing_logs;
DROP TABLE IF EXISTS crew;
DROP TABLE IF EXISTS seasonal_budgets;
DROP TABLE IF EXISTS gear_sales;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS gear_sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dock TEXT NOT NULL,
  quarter TEXT NOT NULL,
  amount REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS seasonal_budgets (
  dept TEXT PRIMARY KEY,
  q1 REAL NOT NULL,
  q2 REAL NOT NULL,
  q3 REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS crew (
  crew_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  dept TEXT NOT NULL,
  status TEXT NOT NULL,
  skipper_id INTEGER,
  radio_ch TEXT,
  bonus REAL
);
CREATE TABLE IF NOT EXISTS fishing_logs (
  angler TEXT NOT NULL,
  day_num INTEGER NOT NULL,
  trip_date TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS daily_catch (
  catch_date TEXT PRIMARY KEY,
  revenue REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS season_buyers (
  quarter TEXT NOT NULL,
  boat_name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tackle_stock (
  sku TEXT PRIMARY KEY,
  item_name TEXT NOT NULL,
  qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS charter_clients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS charter_invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  inv_date TEXT NOT NULL,
  FOREIGN KEY (client_id) REFERENCES charter_clients(id)
);
CREATE TABLE IF NOT EXISTS repair_tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL,
  issue TEXT NOT NULL,
  FOREIGN KEY (client_id) REFERENCES charter_clients(id)
);
CREATE TABLE IF NOT EXISTS vessel_checks (
  vessel TEXT PRIMARY KEY,
  passed INTEGER NOT NULL,
  total INTEGER NOT NULL
);
`,
  seedSql: `
INSERT INTO gear_sales (dock, quarter, amount) VALUES
  ('North Pier',   'Q1', 1200.00), ('North Pier',   'Q1', 800.00),
  ('North Pier',   'Q2', 2500.00), ('North Pier',   'Q3', 1900.00), ('North Pier',   'Q4', 3100.00),
  ('South Marina', 'Q1', 1500.00), ('South Marina', 'Q2', 1750.00), ('South Marina', 'Q4', 2250.00),
  ('West Cove',    'Q1', 3000.00), ('West Cove',    'Q2', 2800.00), ('West Cove',    'Q3', 3400.00), ('West Cove',    'Q4', 4100.00);

INSERT INTO seasonal_budgets (dept, q1, q2, q3) VALUES
  ('Charter Fleet', 50000, 55000, 60000),
  ('Rods & Reels',  20000, 25000, 22000);

INSERT INTO crew (crew_id, name, role, dept, status, skipper_id, radio_ch, bonus) VALUES
  (1, 'Greg',  'Harbor Master',  'Command', 'Active',   NULL, 'VHF-16', 5000.00),
  (2, 'Ben',   'Lead Captain',   'Charter', 'Active',   1,    'VHF-68', 1000.00),
  (3, 'Cara',  'Tackle Manager', 'Tackle',  'Active',   1,    NULL,     NULL),
  (4, 'Dan',   'First Mate',     'Charter', 'Active',   2,    'VHF-72', NULL),
  (5, 'Eva',   'Dockmaster',     'Tackle',  'Off-Duty', 3,    NULL,     0.00),
  (6, 'Frank', 'Deckhand',       'Charter', 'Active',   4,    'VHF-72', 0.00);

INSERT INTO fishing_logs (angler, day_num, trip_date) VALUES
  ('Maya', 1, '2026-12-01'),
  ('Maya', 2, '2026-12-02'),
  ('Maya', 3, '2026-12-03'),
  ('Maya', 6, '2026-12-06'),
  ('Maya', 7, '2026-12-07'),
  ('Liam', 2, '2026-12-02'),
  ('Liam', 3, '2026-12-03'),
  ('Liam', 4, '2026-12-04'),
  ('Liam', 5, '2026-12-05');

INSERT INTO daily_catch (catch_date, revenue) VALUES
  ('2026-12-01', 100.00),
  ('2026-12-02', 200.00),
  ('2026-12-03', 300.00),
  ('2026-12-04', 400.00),
  ('2026-12-05', 200.00),
  ('2026-12-06', 600.00),
  ('2026-12-07', 500.00),
  ('2026-12-08', 700.00);

INSERT INTO season_buyers (quarter, boat_name) VALUES
  ('Q1', 'Bluefin'), ('Q1', 'Osprey'), ('Q1', 'Sea Hawk'), ('Q1', 'Tide Runner'),
  ('Q2', 'Osprey'), ('Q2', 'Tide Runner'), ('Q2', 'Wavecrest');

INSERT INTO tackle_stock (sku, item_name, qty) VALUES
  ('TK-01', 'Saltwater Spinning Reel', 10),
  ('TK-02', 'Braided Line 30lb', 5);

INSERT INTO charter_clients (id, name) VALUES
  (1, 'Bluewater Tours'),
  (2, 'Pelican Charters'),
  (3, 'Harbor Anglers');

INSERT INTO charter_invoices (client_id, amount, inv_date) VALUES
  (1, 100.00, '2026-12-01'),
  (1, 200.00, '2026-12-05'),
  (2, 150.00, '2026-11-15');

INSERT INTO repair_tickets (client_id, issue) VALUES
  (1, 'Bilge pump check'),
  (1, 'Outboard tune-up'),
  (1, 'Depth finder mount'),
  (2, 'Anchor winch lube');

INSERT INTO vessel_checks (vessel, passed, total) VALUES
  ('Bluefin',     3, 4),
  ('Osprey',      1, 2),
  ('Tide Runner', 5, 8);
`,
  lessons: [
    // ---- Part 1: Rare & Powerful SQL Concepts (#401-#408) ----
    {
      id: 401,
      title: "SQL Pivot Table (Dock Sales by Quarter)",
      sender: "Harbor Master Greg",
      priority: "High",
      kind: "query",
      prompt: "Most people export to Excel just to build a pivot table — but SQL can pivot natively! Turn `gear_sales` into one row per `dock` with columns `dock`, `q1`, `q2`, `q3`, `q4`, and `ytd_total` (rounded to 2 decimals, `0.0` for missing quarters). Order by `dock`.",
      starterSql: "-- Pivot rows into quarterly columns using conditional aggregation\nSELECT\n  dock,\n  ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q1' THEN amount END), 0.0), 2) AS q1,\n  ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q2' THEN amount END), 0.0), 2) AS q2,\n  ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q3' THEN amount END), 0.0), 2) AS q3,\n  ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q4' THEN amount END), 0.0), 2) AS q4,\n  ROUND(SUM(amount), 2) AS ytd_total\nFROM gear_sales\nGROUP BY dock\nORDER BY dock;",
      hints: [
        "Use `GROUP BY dock` and one `SUM(CASE WHEN quarter = 'Q1' THEN amount END)` (or `SUM(amount) FILTER (WHERE quarter = 'Q1')`) per quarter.",
        "Wrap each quarter in `COALESCE(..., 0.0)` and `ROUND(..., 2)` so South Marina's missing Q3 displays `0` instead of `NULL`.",
        "Full query: `SELECT dock, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q1' THEN amount END), 0.0), 2) AS q1, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q2' THEN amount END), 0.0), 2) AS q2, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q3' THEN amount END), 0.0), 2) AS q3, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q4' THEN amount END), 0.0), 2) AS q4, ROUND(SUM(amount), 2) AS ytd_total FROM gear_sales GROUP BY dock ORDER BY dock;`"
      ],
      expectedSql: "SELECT dock, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q1' THEN amount END), 0.0), 2) AS q1, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q2' THEN amount END), 0.0), 2) AS q2, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q3' THEN amount END), 0.0), 2) AS q3, ROUND(COALESCE(SUM(CASE WHEN quarter = 'Q4' THEN amount END), 0.0), 2) AS q4, ROUND(SUM(amount), 2) AS ytd_total FROM gear_sales GROUP BY dock ORDER BY dock;"
    },
    {
      id: 402,
      title: "Unpivot Wide Budget Columns to Rows",
      sender: "Marina Accounting",
      priority: "Medium",
      kind: "query",
      prompt: "The inverse of a pivot! Someone imported a wide spreadsheet into `seasonal_budgets(dept, q1, q2, q3)`. Unpivot it into normalized `(dept, quarter, budget)` rows with `quarter` values `'Q1'`, `'Q2'`, `'Q3'`, ordered by `dept, quarter`.",
      starterSql: "-- Unpivot wide columns back into tidy rows with UNION ALL\nSELECT dept, 'Q1' AS quarter, q1 AS budget FROM seasonal_budgets\nUNION ALL\nSELECT dept, 'Q2' AS quarter, q2 AS budget FROM seasonal_budgets\nUNION ALL\nSELECT dept, 'Q3' AS quarter, q3 AS budget FROM seasonal_budgets\nORDER BY dept, quarter;",
      hints: [
        "Write one `SELECT dept, 'Q1' AS quarter, q1 AS budget FROM seasonal_budgets` per quarter column.",
        "Combine all three with `UNION ALL` (faster than `UNION` because no deduplication is needed).",
        "Full query: `SELECT dept, 'Q1' AS quarter, q1 AS budget FROM seasonal_budgets UNION ALL SELECT dept, 'Q2' AS quarter, q2 AS budget FROM seasonal_budgets UNION ALL SELECT dept, 'Q3' AS quarter, q3 AS budget FROM seasonal_budgets ORDER BY dept, quarter;`"
      ],
      expectedSql: "SELECT dept, 'Q1' AS quarter, q1 AS budget FROM seasonal_budgets UNION ALL SELECT dept, 'Q2' AS quarter, q2 AS budget FROM seasonal_budgets UNION ALL SELECT dept, 'Q3' AS quarter, q3 AS budget FROM seasonal_budgets ORDER BY dept, quarter;"
    },
    {
      id: 403,
      title: "Recursive Chain of Command (WITH RECURSIVE)",
      sender: "Harbor Master Greg",
      priority: "High",
      kind: "query",
      prompt: "Trees and hierarchies stump many SQL users! Use `WITH RECURSIVE` on `crew` to walk from the Harbor Master (`skipper_id IS NULL`, `depth = 0`) down to every crew member. Return `crew_id`, `name`, `depth`, and `chain` (like `'Greg > Ben > Dan > Frank'`), ordered by `depth, crew_id`.",
      starterSql: "-- Walk a parent-child hierarchy with a recursive CTE\nWITH RECURSIVE tree AS (\n  SELECT crew_id, name, 0 AS depth, name AS chain\n  FROM crew\n  WHERE skipper_id IS NULL\n  UNION ALL\n  SELECT c.crew_id, c.name, t.depth + 1, t.chain || ' > ' || c.name\n  FROM crew c\n  INNER JOIN tree t ON c.skipper_id = t.crew_id\n)\nSELECT crew_id, name, depth, chain\nFROM tree\nORDER BY depth, crew_id;",
      hints: [
        "Anchor member: `SELECT crew_id, name, 0 AS depth, name AS chain FROM crew WHERE skipper_id IS NULL`.",
        "Recursive member: join `crew c` to `tree t ON c.skipper_id = t.crew_id`, incrementing `t.depth + 1` and appending `' > ' || c.name`.",
        "Full query: `WITH RECURSIVE tree AS (SELECT crew_id, name, 0 AS depth, name AS chain FROM crew WHERE skipper_id IS NULL UNION ALL SELECT c.crew_id, c.name, t.depth + 1, t.chain || ' > ' || c.name FROM crew c INNER JOIN tree t ON c.skipper_id = t.crew_id) SELECT crew_id, name, depth, chain FROM tree ORDER BY depth, crew_id;`"
      ],
      expectedSql: "WITH RECURSIVE tree AS (SELECT crew_id, name, 0 AS depth, name AS chain FROM crew WHERE skipper_id IS NULL UNION ALL SELECT c.crew_id, c.name, t.depth + 1, t.chain || ' > ' || c.name FROM crew c INNER JOIN tree t ON c.skipper_id = t.crew_id) SELECT crew_id, name, depth, chain FROM tree ORDER BY depth, crew_id;"
    },
    {
      id: 404,
      title: "Gaps & Islands (Consecutive Fishing Streaks)",
      sender: "Charter Logbook",
      priority: "High",
      kind: "query",
      prompt: "Classic SQL puzzle: find contiguous multi-day fishing streaks in `fishing_logs`! Subtract `ROW_NUMBER() OVER (PARTITION BY angler ORDER BY day_num)` from `day_num` — consecutive days share the exact same island key! Return `angler`, `MIN(trip_date) AS streak_start`, `MAX(trip_date) AS streak_end`, and `COUNT(*) AS streak_days`, ordered by `angler, streak_start`.",
      starterSql: "-- Gaps & Islands: day_num - ROW_NUMBER() stays constant across consecutive days\nWITH tagged AS (\n  SELECT\n    angler,\n    trip_date,\n    day_num - ROW_NUMBER() OVER (PARTITION BY angler ORDER BY day_num) AS grp\n  FROM fishing_logs\n)\nSELECT\n  angler,\n  MIN(trip_date) AS streak_start,\n  MAX(trip_date) AS streak_end,\n  COUNT(*) AS streak_days\nFROM tagged\nGROUP BY angler, grp\nORDER BY angler, streak_start;",
      hints: [
        "When `day_num` is 1, 2, 3 and `ROW_NUMBER()` is 1, 2, 3, their difference is 0, 0, 0. After a gap (day 6, 7 vs row 4, 5), the difference jumps to 2, 2!",
        "Group by `(angler, grp)` to collapse each streak into `(streak_start, streak_end, streak_days)`.",
        "Full query: `WITH tagged AS (SELECT angler, trip_date, day_num - ROW_NUMBER() OVER (PARTITION BY angler ORDER BY day_num) AS grp FROM fishing_logs) SELECT angler, MIN(trip_date) AS streak_start, MAX(trip_date) AS streak_end, COUNT(*) AS streak_days FROM tagged GROUP BY angler, grp ORDER BY angler, streak_start;`"
      ],
      expectedSql: "WITH tagged AS (SELECT angler, trip_date, day_num - ROW_NUMBER() OVER (PARTITION BY angler ORDER BY day_num) AS grp FROM fishing_logs) SELECT angler, MIN(trip_date) AS streak_start, MAX(trip_date) AS streak_end, COUNT(*) AS streak_days FROM tagged GROUP BY angler, grp ORDER BY angler, streak_start;"
    },
    {
      id: 405,
      title: "Rolling 3-Day Catch Average (Window Frames)",
      sender: "Dock Operations",
      priority: "Medium",
      kind: "query",
      prompt: "Most people stop at `OVER (ORDER BY ...)` and never learn window frame clauses! Compute a 3-day rolling revenue average on `daily_catch` using `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`. Return `catch_date`, `revenue`, and `ROUND(AVG(revenue) OVER (...), 2) AS ma3`, ordered by `catch_date`.",
      starterSql: "-- Window frame: average the current row plus the 2 preceding rows\nSELECT\n  catch_date,\n  revenue,\n  ROUND(\n    AVG(revenue) OVER (\n      ORDER BY catch_date\n      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n    ),\n    2\n  ) AS ma3\nFROM daily_catch\nORDER BY catch_date;",
      hints: [
        "Inside `OVER (...)`, specify `ORDER BY catch_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.",
        "Wrap `AVG(revenue) OVER (...)` in `ROUND(..., 2)` and alias as `ma3`.",
        "Full query: `SELECT catch_date, revenue, ROUND(AVG(revenue) OVER (ORDER BY catch_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma3 FROM daily_catch ORDER BY catch_date;`"
      ],
      expectedSql: "SELECT catch_date, revenue, ROUND(AVG(revenue) OVER (ORDER BY catch_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS ma3 FROM daily_catch ORDER BY catch_date;"
    },
    {
      id: 406,
      title: "Catch Revenue Quartiles With NTILE(4)",
      sender: "Harbor Analytics",
      priority: "Low",
      kind: "query",
      prompt: "Bucket the 8 days in `daily_catch` into 4 revenue quartiles (1 = quietest, 4 = biggest haul) using `NTILE(4) OVER (ORDER BY revenue, catch_date)`. Return `catch_date`, `revenue`, and `quartile`, ordered by `quartile, revenue, catch_date`.",
      starterSql: "-- NTILE(4) divides an ordered result set into 4 equal buckets\nSELECT\n  catch_date,\n  revenue,\n  NTILE(4) OVER (ORDER BY revenue, catch_date) AS quartile\nFROM daily_catch\nORDER BY quartile, revenue, catch_date;",
      hints: [
        "Use `NTILE(4) OVER (ORDER BY revenue, catch_date) AS quartile`.",
        "Sort the final output by `quartile, revenue, catch_date`.",
        "Full query: `SELECT catch_date, revenue, NTILE(4) OVER (ORDER BY revenue, catch_date) AS quartile FROM daily_catch ORDER BY quartile, revenue, catch_date;`"
      ],
      expectedSql: "SELECT catch_date, revenue, NTILE(4) OVER (ORDER BY revenue, catch_date) AS quartile FROM daily_catch ORDER BY quartile, revenue, catch_date;"
    },
    {
      id: 407,
      title: "Set Difference With EXCEPT (Boats That Didn't Return)",
      sender: "Bait Dock",
      priority: "Medium",
      kind: "query",
      prompt: "Almost everyone knows `UNION`, but few use `EXCEPT` or `INTERSECT`! Find boats in `season_buyers` that bought bait in `'Q1'` but NOT in `'Q2'` using `EXCEPT`, ordered by `boat_name`.",
      starterSql: "-- EXCEPT returns rows in the first SELECT that do not appear in the second\nSELECT boat_name FROM season_buyers WHERE quarter = 'Q1'\nEXCEPT\nSELECT boat_name FROM season_buyers WHERE quarter = 'Q2'\nORDER BY boat_name;",
      hints: [
        "Write two `SELECT boat_name FROM season_buyers WHERE quarter = ...` queries.",
        "Connect them with `EXCEPT` and add `ORDER BY boat_name` at the end.",
        "Full query: `SELECT boat_name FROM season_buyers WHERE quarter = 'Q1' EXCEPT SELECT boat_name FROM season_buyers WHERE quarter = 'Q2' ORDER BY boat_name;`"
      ],
      expectedSql: "SELECT boat_name FROM season_buyers WHERE quarter = 'Q1' EXCEPT SELECT boat_name FROM season_buyers WHERE quarter = 'Q2' ORDER BY boat_name;"
    },
    {
      id: 408,
      title: "Atomic UPSERT (Restock & Add Tackle in One Query)",
      sender: "Tackle Receiving",
      priority: "High",
      kind: "mutation",
      prompt: "Instead of checking `SELECT` then branching between `INSERT` and `UPDATE`, use SQL's `UPSERT`! Upsert two incoming shipment rows into `tackle_stock`: `('TK-02', 'Braided Line 30lb', 8)` (which ALREADY exists — add `excluded.qty` so 5 + 8 = 13) and `('TK-03', 'Jighead Assortment', 50)` (new SKU).",
      starterSql: "-- Atomic UPSERT: inserts new SKUs and adds to qty on primary key conflict\nINSERT INTO tackle_stock (sku, item_name, qty) VALUES\n  ('TK-02', 'Braided Line 30lb', 8),\n  ('TK-03', 'Jighead Assortment', 50)\nON CONFLICT(sku) DO UPDATE SET\n  qty = tackle_stock.qty + excluded.qty;\n\nSELECT sku, item_name, qty FROM tackle_stock ORDER BY sku;",
      hints: [
        "Use `INSERT INTO tackle_stock (sku, item_name, qty) VALUES (...) ON CONFLICT(sku) DO UPDATE SET qty = tackle_stock.qty + excluded.qty;`.",
        "`excluded` refers to the incoming row that collided with the primary key `sku`.",
        "Full SQL: `INSERT INTO tackle_stock (sku, item_name, qty) VALUES ('TK-02', 'Braided Line 30lb', 8), ('TK-03', 'Jighead Assortment', 50) ON CONFLICT(sku) DO UPDATE SET qty = tackle_stock.qty + excluded.qty;`"
      ],
      verifySql: "SELECT sku, qty FROM tackle_stock ORDER BY sku;",
      expectedRows: [["TK-01", 10], ["TK-02", 13], ["TK-03", 50]]
    },

    // ---- Part 2: "How NOT to Do It Wrong" — SQL Traps & Anti-Patterns (#409-#416) ----
    {
      id: 409,
      title: "Trap #1: NOT IN (NULL) Silent Wipeout",
      sender: "Code Review",
      priority: "High",
      kind: "query",
      prompt: "How NOT to do it wrong: run the buggy starter query first — it returns **ZERO rows**! Why? Because `Greg` has `skipper_id = NULL`, and in SQL `crew_id NOT IN (1, 2, 3, 4, NULL)` evaluates to `UNKNOWN` for EVERY row! Fix it with `NOT EXISTS` to find crew who do NOT supervise anyone (`crew_id, name`), ordered by `crew_id`.",
      starterSql: "-- BUGGY ANTI-PATTERN: Run this first to see it silently return 0 rows!\n-- Why: skipper_id contains NULL, so NOT IN (...) becomes UNKNOWN for every row.\nSELECT crew_id, name\nFROM crew\nWHERE crew_id NOT IN (SELECT skipper_id FROM crew)\nORDER BY crew_id;",
      hints: [
        "In three-valued logic, `5 NOT IN (1, 2, 3, 4, NULL)` means `5 <> 1 AND ... AND 5 <> NULL` -> `UNKNOWN` (dropped!).",
        "Use `WHERE NOT EXISTS (SELECT 1 FROM crew sub WHERE sub.skipper_id = crew.crew_id)` — `NOT EXISTS` is always NULL-safe!",
        "Full fixed query: `SELECT c.crew_id, c.name FROM crew c WHERE NOT EXISTS (SELECT 1 FROM crew sub WHERE sub.skipper_id = c.crew_id) ORDER BY c.crew_id;`"
      ],
      expectedSql: "SELECT c.crew_id, c.name FROM crew c WHERE NOT EXISTS (SELECT 1 FROM crew sub WHERE sub.skipper_id = c.crew_id) ORDER BY c.crew_id;"
    },
    {
      id: 410,
      title: "Trap #2: LEFT JOIN Destroyed by WHERE",
      sender: "Charter Billing",
      priority: "High",
      kind: "query",
      prompt: "Run the buggy query first — Pelican Charters and Harbor Anglers vanish! Putting `WHERE i.inv_date >= '2026-12-01'` on the right table of a `LEFT JOIN` filters out all `NULL` unmatched rows, silently turning it into an `INNER JOIN`. Move the date filter into `LEFT JOIN ... ON` so all 3 clients appear with `COALESCE(SUM(i.amount), 0.0) AS dec_total`, ordered by `c.id`.",
      starterSql: "-- BUGGY ANTI-PATTERN: WHERE on the right table turns LEFT JOIN into INNER JOIN!\nSELECT c.id, c.name, ROUND(COALESCE(SUM(i.amount), 0.0), 2) AS dec_total\nFROM charter_clients c\nLEFT JOIN charter_invoices i ON i.client_id = c.id\nWHERE i.inv_date >= '2026-12-01'\nGROUP BY c.id, c.name\nORDER BY c.id;",
      hints: [
        "For clients with no December invoices, `i.inv_date` is `NULL`, and `NULL >= '2026-12-01'` is `UNKNOWN`, so `WHERE` drops them.",
        "Move `AND i.inv_date >= '2026-12-01'` into the `LEFT JOIN charter_invoices i ON ...` clause and remove `WHERE`.",
        "Full fixed query: `SELECT c.id, c.name, ROUND(COALESCE(SUM(i.amount), 0.0), 2) AS dec_total FROM charter_clients c LEFT JOIN charter_invoices i ON i.client_id = c.id AND i.inv_date >= '2026-12-01' GROUP BY c.id, c.name ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.id, c.name, ROUND(COALESCE(SUM(i.amount), 0.0), 2) AS dec_total FROM charter_clients c LEFT JOIN charter_invoices i ON i.client_id = c.id AND i.inv_date >= '2026-12-01' GROUP BY c.id, c.name ORDER BY c.id;"
    },
    {
      id: 411,
      title: "Trap #3: AVG() Silently Ignores NULLs",
      sender: "Harbor Payroll",
      priority: "High",
      kind: "query",
      prompt: "Run the buggy query — it reports an average bonus of **$1,500** (`6000 / 4`) because `AVG(bonus)` silently skips Cara and Dan whose `bonus` is `NULL`! The true average across all 6 crew members is **$1,000** (`6000 / 6`). Return `COUNT(*) AS crew_count`, `COUNT(bonus) AS non_null_bonuses`, and `ROUND(AVG(COALESCE(bonus, 0.0)), 2) AS true_avg_bonus`.",
      starterSql: "-- BUGGY ANTI-PATTERN: AVG(bonus) divides by 4 instead of 6 because NULLs are skipped!\nSELECT\n  COUNT(*) AS crew_count,\n  COUNT(bonus) AS non_null_bonuses,\n  ROUND(AVG(bonus), 2) AS true_avg_bonus\nFROM crew;",
      hints: [
        "`COUNT(*)` counts all 6 rows, while `COUNT(bonus)` and `AVG(bonus)` only see the 4 non-NULL rows.",
        "Replace `AVG(bonus)` with `AVG(COALESCE(bonus, 0.0))` so missing bonuses count as `0.0`.",
        "Full fixed query: `SELECT COUNT(*) AS crew_count, COUNT(bonus) AS non_null_bonuses, ROUND(AVG(COALESCE(bonus, 0.0)), 2) AS true_avg_bonus FROM crew;`"
      ],
      expectedSql: "SELECT COUNT(*) AS crew_count, COUNT(bonus) AS non_null_bonuses, ROUND(AVG(COALESCE(bonus, 0.0)), 2) AS true_avg_bonus FROM crew;"
    },
    {
      id: 412,
      title: "Trap #4: '= NULL' Never Matches Anything",
      sender: "Marine Radio Watch",
      priority: "Medium",
      kind: "query",
      prompt: "Run the buggy query — it returns 0 rows even though Cara and Eva have no VHF radio channel assigned! In SQL, `NULL = NULL` is `UNKNOWN`, never `TRUE`. Fix it with `IS NULL` to list `crew_id, name` for crew missing a `radio_ch`, ordered by `crew_id`.",
      starterSql: "-- BUGGY ANTI-PATTERN: '= NULL' is always UNKNOWN in SQL!\nSELECT crew_id, name\nFROM crew\nWHERE radio_ch = NULL\nORDER BY crew_id;",
      hints: [
        "`NULL` means 'unknown', and 'unknown = unknown' is still unknown — never true.",
        "Replace `radio_ch = NULL` with `radio_ch IS NULL`.",
        "Full fixed query: `SELECT crew_id, name FROM crew WHERE radio_ch IS NULL ORDER BY crew_id;`"
      ],
      expectedSql: "SELECT crew_id, name FROM crew WHERE radio_ch IS NULL ORDER BY crew_id;"
    },
    {
      id: 413,
      title: "Trap #5: AND/OR Operator Precedence Leak",
      sender: "Safety Officer",
      priority: "High",
      kind: "query",
      prompt: "Run the buggy query — it accidentally includes **Eva (`Off-Duty`)**! Why? `AND` binds tighter than `OR`, so SQL reads `(status = 'Active' AND dept = 'Charter') OR dept = 'Tackle'`. Fix it with parentheses (or `dept IN ('Charter', 'Tackle')`) to return `crew_id, name, dept, status` for active Charter or Tackle crew, ordered by `crew_id`.",
      starterSql: "-- BUGGY ANTI-PATTERN: Missing parentheses around OR leaks Off-Duty Tackle crew!\nSELECT crew_id, name, dept, status\nFROM crew\nWHERE status = 'Active' AND dept = 'Charter' OR dept = 'Tackle'\nORDER BY crew_id;",
      hints: [
        "Always wrap `OR` conditions in parentheses: `WHERE status = 'Active' AND (dept = 'Charter' OR dept = 'Tackle')`.",
        "Even cleaner: `WHERE status = 'Active' AND dept IN ('Charter', 'Tackle')`.",
        "Full fixed query: `SELECT crew_id, name, dept, status FROM crew WHERE status = 'Active' AND (dept = 'Charter' OR dept = 'Tackle') ORDER BY crew_id;`"
      ],
      expectedSql: "SELECT crew_id, name, dept, status FROM crew WHERE status = 'Active' AND (dept = 'Charter' OR dept = 'Tackle') ORDER BY crew_id;"
    },
    {
      id: 414,
      title: "Trap #6: Integer Division Truncation (3 / 4 = 0)",
      sender: "Coast Guard Safety Check",
      priority: "Medium",
      kind: "query",
      prompt: "Run the buggy query — every boat gets **0%** pass rate! In SQLite (and Postgres / SQL Server), dividing two integers truncates the decimal (`3 / 4 = 0`). Multiply by `100.0` (a float) BEFORE dividing so `pct_passed` is accurate to 1 decimal place (`vessel, pct_passed`), ordered by `vessel`.",
      starterSql: "-- BUGGY ANTI-PATTERN: Integer / Integer truncates to 0 before multiplying by 100!\nSELECT vessel, ROUND((passed / total) * 100, 1) AS pct_passed\nFROM vessel_checks\nORDER BY vessel;",
      hints: [
        "`passed / total` evaluates `3 / 4` as integer `0`, then `0 * 100 = 0`.",
        "Use `ROUND(100.0 * passed / total, 1) AS pct_passed` to force floating-point division.",
        "Full fixed query: `SELECT vessel, ROUND(100.0 * passed / total, 1) AS pct_passed FROM vessel_checks ORDER BY vessel;`"
      ],
      expectedSql: "SELECT vessel, ROUND(100.0 * passed / total, 1) AS pct_passed FROM vessel_checks ORDER BY vessel;"
    },
    {
      id: 415,
      title: "Trap #7: Join Fan-Out Multiplies Totals",
      sender: "Harbor Treasurer",
      priority: "High",
      kind: "query",
      prompt: "Run the buggy query — Bluewater Tours' invoice total is **$900 instead of $300** (3x inflated!) and repair count is **6 instead of 3**! Joining two 1-to-many child tables (`charter_invoices` + `repair_tickets`) directly to `charter_clients` creates a 2x3 = 6 row Cartesian product! Fix it by pre-aggregating both child tables in CTEs before joining. Return `c.id`, `c.name`, `invoice_total`, `repair_count`, ordered by `c.id`.",
      starterSql: "-- BUGGY ANTI-PATTERN: Joining two 1-to-many tables multiplies SUM and COUNT!\nSELECT\n  c.id,\n  c.name,\n  ROUND(COALESCE(SUM(i.amount), 0.0), 2) AS invoice_total,\n  COUNT(r.id) AS repair_count\nFROM charter_clients c\nLEFT JOIN charter_invoices i ON i.client_id = c.id\nLEFT JOIN repair_tickets r ON r.client_id = c.id\nGROUP BY c.id, c.name\nORDER BY c.id;",
      hints: [
        "Create CTE `inv AS (SELECT client_id, ROUND(SUM(amount), 2) AS invoice_total FROM charter_invoices GROUP BY client_id)`.",
        "Create CTE `rep AS (SELECT client_id, COUNT(*) AS repair_count FROM repair_tickets GROUP BY client_id)`, then `LEFT JOIN` both CTEs to `charter_clients`.",
        "Full fixed query: `WITH inv AS (SELECT client_id, ROUND(SUM(amount), 2) AS invoice_total FROM charter_invoices GROUP BY client_id), rep AS (SELECT client_id, COUNT(*) AS repair_count FROM repair_tickets GROUP BY client_id) SELECT c.id, c.name, COALESCE(inv.invoice_total, 0.0) AS invoice_total, COALESCE(rep.repair_count, 0) AS repair_count FROM charter_clients c LEFT JOIN inv ON inv.client_id = c.id LEFT JOIN rep ON rep.client_id = c.id ORDER BY c.id;`"
      ],
      expectedSql: "WITH inv AS (SELECT client_id, ROUND(SUM(amount), 2) AS invoice_total FROM charter_invoices GROUP BY client_id), rep AS (SELECT client_id, COUNT(*) AS repair_count FROM repair_tickets GROUP BY client_id) SELECT c.id, c.name, COALESCE(inv.invoice_total, 0.0) AS invoice_total, COALESCE(rep.repair_count, 0) AS repair_count FROM charter_clients c LEFT JOIN inv ON inv.client_id = c.id LEFT JOIN rep ON rep.client_id = c.id ORDER BY c.id;"
    },
    {
      id: 416,
      title: "Trap #8: Safe Scoped UPDATE (Never Forget WHERE)",
      sender: "Harbor DBA",
      priority: "High",
      kind: "mutation",
      prompt: "The #1 production disaster in SQL is running `UPDATE` without a `WHERE` clause (overwriting every row in the table!). Give **only** `Cara` (`name = 'Cara'`) a `bonus` of `750.00` inside a `BEGIN TRANSACTION; ... COMMIT;` block — leaving the rest of the crew untouched.",
      starterSql: "-- SAFE HABIT: Preview with SELECT first, then UPDATE with WHERE inside a transaction!\n-- (NEVER run: UPDATE crew SET bonus = 750.00; -- that overwrites ALL 6 rows!)\nSELECT crew_id, name, bonus FROM crew WHERE name = 'Cara';\n\nBEGIN TRANSACTION;\nUPDATE crew SET bonus = 750.00 WHERE name = 'Cara';\nCOMMIT;\n\nSELECT crew_id, name, bonus FROM crew ORDER BY crew_id;",
      hints: [
        "Preview with `SELECT crew_id, name, bonus FROM crew WHERE name = 'Cara';` first.",
        "Run `BEGIN TRANSACTION; UPDATE crew SET bonus = 750.00 WHERE name = 'Cara'; COMMIT;`.",
        "Verify only Cara changed (Greg 5000, Ben 1000, Cara 750, Dan NULL, Eva 0, Frank 0)."
      ],
      verifySql: "SELECT crew_id, name, bonus FROM crew ORDER BY crew_id;",
      expectedRows: [[1, "Greg", 5000], [2, "Ben", 1000], [3, "Cara", 750], [4, "Dan", null], [5, "Eva", 0], [6, "Frank", 0]]
    }
  ]
};
