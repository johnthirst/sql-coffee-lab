// scenarios/birgitta.js - Birgitta Boutique & Apparel (12 SQL Mastery Tickets, #201-#212)
// Covers: LIKE ESCAPE (% and _), TRIM/LTRIM/RTRIM, SQL calculations, numeric formatting,
// legacy numeric YYYYMMDD/HHMMSS <-> SQL DATE/TIME, CASE/predicates, OLAP window functions,
// multi-dimensional GROUP BY (ROLLUP pattern), CTEs + multi-table JOINs, and safe transactions.

export const birgittaScenario = {
  id: "birgitta",
  name: "Birgitta Boutique",
  tagline: "SQL Functions, Dates/Times, OLAP Windows, Rollups & CTEs",
  dbFile: "birgitta-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS returns;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS products (
  sku TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  dept TEXT NOT NULL,
  cost REAL NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL,
  promo_note TEXT NOT NULL,
  raw_tag TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'Standard'
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  sku TEXT NOT NULL,
  qty INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  order_ymd INTEGER NOT NULL,
  order_hms INTEGER NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (sku) REFERENCES products(sku)
);
CREATE TABLE IF NOT EXISTS returns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_item_id INTEGER NOT NULL,
  reason TEXT NOT NULL,
  return_date TEXT NOT NULL,
  FOREIGN KEY (order_item_id) REFERENCES order_items(id)
);
`,
  seedSql: `
INSERT INTO products (sku, name, dept, cost, price, stock, promo_note, raw_tag) VALUES
  ('BG-101', 'Silk Scarf',       'Accessories', 18.00,  48.00, 14, '20% Off Holiday Promo',       '***SILK-101***'),
  ('BG-102', 'Wool Coat',        'Outerwear',   85.00, 189.00,  3, 'Winter_Edition Limited Run',  '--WOOL-102--'),
  ('BG-103', 'Linen Shirt',      'Tops',        24.00,  64.00, 22, '100% Pure Organic Linen',     '000LINEN-03000'),
  ('BG-104', 'Leather Tote',     'Accessories', 62.00, 145.00,  0, 'Artisan_Crafted Classic',     '***TOTE-04***'),
  ('BG-105', 'Cashmere Sweater', 'Tops',        54.00, 135.00,  5, 'Save 15% on VIP_Bundle',      '--CASH-05--'),
  ('BG-106', 'Rain Trench',      'Outerwear',   70.00, 160.00,  8, 'All-Weather Essential',       '00TRENCH-0600');

INSERT INTO customers (id, name, tier) VALUES
  (1, 'Elena',  'VIP'),
  (2, 'Marcus', 'Standard'),
  (3, 'Sonia',  'VIP'),
  (4, 'Trevor', 'Standard');

INSERT INTO order_items (customer_id, sku, qty, order_date, order_ymd, order_hms) VALUES
  (1, 'BG-101', 2, '2026-12-01', 20261201,  91530),
  (1, 'BG-102', 1, '2026-12-03', 20261203, 143005),
  (2, 'BG-103', 3, '2026-12-04', 20261204,  80500),
  (3, 'BG-105', 1, '2026-12-05', 20261205, 164512),
  (3, 'BG-101', 1, '2026-12-06', 20261206, 110209),
  (2, 'BG-106', 1, '2026-12-07', 20261207, 192045);

INSERT INTO returns (order_item_id, reason, return_date) VALUES
  (2, 'Size too large', '2026-12-08'),
  (5, 'Color exchange', '2026-12-10');
`,
  lessons: [
    {
      id: 201,
      title: "Searching for Literal % Characters",
      sender: "Birgitta Merchandising",
      priority: "High",
      kind: "query",
      prompt: "In SQL `LIKE`, `%` is a wildcard! Find all products whose `promo_note` contains a **literal `%` character** using `LIKE ... ESCAPE '\\'`. Return `sku, name, promo_note`, ordered by `sku`.",
      starterSql: "-- TODO: Use LIKE '%\\%%' ESCAPE '\\' to match a literal percent sign\nSELECT sku, name, promo_note\nFROM products\nORDER BY sku;",
      hints: [
        "Without `ESCAPE`, `LIKE '%%%'` matches every row because `%` means 'any characters'.",
        "Use `WHERE promo_note LIKE '%\\%%' ESCAPE '\\'`.",
        "Full query: `SELECT sku, name, promo_note FROM products WHERE promo_note LIKE '%\\%%' ESCAPE '\\' ORDER BY sku;`"
      ],
      expectedSql: "SELECT sku, name, promo_note FROM products WHERE promo_note LIKE '%\\%%' ESCAPE '\\' ORDER BY sku;"
    },
    {
      id: 202,
      title: "Searching for Literal _ Characters",
      sender: "Birgitta Merchandising",
      priority: "High",
      kind: "query",
      prompt: "In SQL `LIKE`, `_` matches any single character! Find all products whose `promo_note` contains a **literal underscore `_`** using `LIKE ... ESCAPE '\\'`. Return `sku, name, promo_note`, ordered by `sku`.",
      starterSql: "-- TODO: Escape the underscore with ESCAPE '\\'\nSELECT sku, name, promo_note\nFROM products\nORDER BY sku;",
      hints: [
        "`LIKE '%_%'` would match any non-empty string because `_` is a single-char wildcard.",
        "Use `WHERE promo_note LIKE '%\\_%' ESCAPE '\\'`.",
        "Full query: `SELECT sku, name, promo_note FROM products WHERE promo_note LIKE '%\\_%' ESCAPE '\\' ORDER BY sku;`"
      ],
      expectedSql: "SELECT sku, name, promo_note FROM products WHERE promo_note LIKE '%\\_%' ESCAPE '\\' ORDER BY sku;"
    },
    {
      id: 203,
      title: "Trim Leading & Trailing Characters Only",
      sender: "Data Hygiene",
      priority: "Medium",
      kind: "query",
      prompt: "Our supplier padded `products.raw_tag` with extra `*`, `-`, and `0` characters on the outside (like `'000LINEN-03000'`). Strip **only** leading and trailing `*`, `-`, and `0` characters — keeping interior `-` and `0` intact! Return `sku, raw_tag, clean_tag`, ordered by `sku`.",
      starterSql: "-- TODO: Use TRIM(raw_tag, '*-0') — NOT REPLACE (which would wipe interior hyphens/zeros!)\nSELECT sku, raw_tag, '' AS clean_tag\nFROM products\nORDER BY sku;",
      hints: [
        "`REPLACE` removes characters everywhere in the string; `TRIM(col, chars)` removes them only from the start and end.",
        "In SQLite (and DB2 `TRIM(BOTH ...)`), `TRIM(raw_tag, '*-0')` strips any leading or trailing `*`, `-`, or `0`.",
        "Full query: `SELECT sku, raw_tag, TRIM(raw_tag, '*-0') AS clean_tag FROM products ORDER BY sku;`"
      ],
      expectedSql: "SELECT sku, raw_tag, TRIM(raw_tag, '*-0') AS clean_tag FROM products ORDER BY sku;"
    },
    {
      id: 204,
      title: "Calculating New Columns (Margin & %)",
      sender: "Finance",
      priority: "Medium",
      kind: "query",
      prompt: "Generate two calculated columns for every product: `margin` (`ROUND(price - cost, 2)`) and `margin_pct` (`ROUND(100.0 * (price - cost) / price, 1)`). Return `sku, name, margin, margin_pct`, ordered by `margin_pct DESC, sku`.",
      starterSql: "-- TODO: Calculate unit margin and margin percentage\nSELECT sku, name\nFROM products\nORDER BY sku;",
      hints: [
        "Multiply by `100.0` (floating point) so SQL does not truncate with integer division.",
        "Use `ROUND(price - cost, 2) AS margin` and `ROUND(100.0 * (price - cost) / price, 1) AS margin_pct`.",
        "Full query: `SELECT sku, name, ROUND(price - cost, 2) AS margin, ROUND(100.0 * (price - cost) / price, 1) AS margin_pct FROM products ORDER BY margin_pct DESC, sku;`"
      ],
      expectedSql: "SELECT sku, name, ROUND(price - cost, 2) AS margin, ROUND(100.0 * (price - cost) / price, 1) AS margin_pct FROM products ORDER BY margin_pct DESC, sku;"
    },
    {
      id: 205,
      title: "Editing & Formatting Numeric Values",
      sender: "Catalog Publishing",
      priority: "Medium",
      kind: "query",
      prompt: "Format numeric values for our print catalog: return `sku`, zero-padded 4-digit stock (`PRINTF('%04d', stock) AS stock_code`), and 2-decimal currency price (`PRINTF('$%.2f', price) AS price_fmt`), ordered by `sku`.",
      starterSql: "-- TODO: Use PRINTF to zero-pad stock and format price with '$' and 2 decimals\nSELECT sku, stock, price\nFROM products\nORDER BY sku;",
      hints: [
        "`PRINTF('%04d', stock)` pads integers with leading zeros to 4 digits (e.g. `0003`, `0014`).",
        "`PRINTF('$%.2f', price)` formats reals with a dollar sign and 2 decimal places (like DB2 `VARCHAR_FORMAT`).",
        "Full query: `SELECT sku, PRINTF('%04d', stock) AS stock_code, PRINTF('$%.2f', price) AS price_fmt FROM products ORDER BY sku;`"
      ],
      expectedSql: "SELECT sku, PRINTF('%04d', stock) AS stock_code, PRINTF('$%.2f', price) AS price_fmt FROM products ORDER BY sku;"
    },
    {
      id: 206,
      title: "Numeric YYYYMMDD & HHMMSS to SQL Date/Time",
      sender: "Legacy ERP Migration",
      priority: "High",
      kind: "query",
      prompt: "Legacy systems store dates as 8-digit integers (`order_ymd`, e.g. `20261201`) and times as 6-digit integers (`order_hms`, e.g. `91530` for `09:15:30`). Convert them to ISO `YYYY-MM-DD` (`order_iso_date`) and `HH:MM:SS` (`order_iso_time`). Return `id, order_ymd, order_iso_date, order_hms, order_iso_time`, ordered by `id`.",
      starterSql: "-- TODO: Zero-pad order_hms with PRINTF('%06d', order_hms) before slicing HH:MM:SS\nSELECT id, order_ymd, order_hms\nFROM order_items\nORDER BY id;",
      hints: [
        "Cast `order_ymd` to text (or `PRINTF('%08d', order_ymd)`) and slice positions `1,4`, `5,2`, `7,2` joined with `'-'`.",
        "Pad `order_hms` with `PRINTF('%06d', order_hms)` first so `91530` becomes `'091530'`, then slice `1,2`, `3,2`, `5,2` joined with `':'`.",
        "Full query: `SELECT id, order_ymd, SUBSTR(PRINTF('%08d', order_ymd), 1, 4) || '-' || SUBSTR(PRINTF('%08d', order_ymd), 5, 2) || '-' || SUBSTR(PRINTF('%08d', order_ymd), 7, 2) AS order_iso_date, order_hms, SUBSTR(PRINTF('%06d', order_hms), 1, 2) || ':' || SUBSTR(PRINTF('%06d', order_hms), 3, 2) || ':' || SUBSTR(PRINTF('%06d', order_hms), 5, 2) AS order_iso_time FROM order_items ORDER BY id;`"
      ],
      expectedSql: "SELECT id, order_ymd, SUBSTR(PRINTF('%08d', order_ymd), 1, 4) || '-' || SUBSTR(PRINTF('%08d', order_ymd), 5, 2) || '-' || SUBSTR(PRINTF('%08d', order_ymd), 7, 2) AS order_iso_date, order_hms, SUBSTR(PRINTF('%06d', order_hms), 1, 2) || ':' || SUBSTR(PRINTF('%06d', order_hms), 3, 2) || ':' || SUBSTR(PRINTF('%06d', order_hms), 5, 2) AS order_iso_time FROM order_items ORDER BY id;"
    },
    {
      id: 207,
      title: "SQL Date Back to Numeric YYYYMMDD (+7 Days)",
      sender: "Legacy ERP Migration",
      priority: "Medium",
      kind: "query",
      prompt: "Refunds are due 7 days after `returns.return_date`. Compute the due date and convert it **back** into a legacy 8-digit integer `refund_due_ymd` (`YYYYMMDD`). Return `id, return_date, refund_due_ymd`, ordered by `id`.",
      starterSql: "-- TODO: Add '+7 days' with DATE() and format with STRFTIME('%Y%m%d', ...)\nSELECT id, return_date\nFROM returns\nORDER BY id;",
      hints: [
        "Shift the date with `DATE(return_date, '+7 days')`.",
        "Convert to integer `YYYYMMDD` with `CAST(STRFTIME('%Y%m%d', DATE(return_date, '+7 days')) AS INTEGER)`.",
        "Full query: `SELECT id, return_date, CAST(STRFTIME('%Y%m%d', DATE(return_date, '+7 days')) AS INTEGER) AS refund_due_ymd FROM returns ORDER BY id;`"
      ],
      expectedSql: "SELECT id, return_date, CAST(STRFTIME('%Y%m%d', DATE(return_date, '+7 days')) AS INTEGER) AS refund_due_ymd FROM returns ORDER BY id;"
    },
    {
      id: 208,
      title: "Conditional Logic (CASE & Predicates)",
      sender: "Inventory Ops",
      priority: "Medium",
      kind: "query",
      prompt: "Classify each product with two `CASE` columns: `stock_status` (`stock = 0` -> `'Out of Stock'`, `stock BETWEEN 1 AND 5` -> `'Low Stock'`, else `'In Stock'`) and `price_band` (`price >= 130` -> `'Luxury'`, else `'Core'`). Return `sku, name, stock_status, price_band`, ordered by `sku`.",
      starterSql: "-- TODO: Add stock_status and price_band using CASE WHEN ... END\nSELECT sku, name\nFROM products\nORDER BY sku;",
      hints: [
        "Use `CASE WHEN stock = 0 THEN 'Out of Stock' WHEN stock BETWEEN 1 AND 5 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status`.",
        "Add `CASE WHEN price >= 130 THEN 'Luxury' ELSE 'Core' END AS price_band`.",
        "Full query: `SELECT sku, name, CASE WHEN stock = 0 THEN 'Out of Stock' WHEN stock BETWEEN 1 AND 5 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status, CASE WHEN price >= 130 THEN 'Luxury' ELSE 'Core' END AS price_band FROM products ORDER BY sku;`"
      ],
      expectedSql: "SELECT sku, name, CASE WHEN stock = 0 THEN 'Out of Stock' WHEN stock BETWEEN 1 AND 5 THEN 'Low Stock' ELSE 'In Stock' END AS stock_status, CASE WHEN price >= 130 THEN 'Luxury' ELSE 'Core' END AS price_band FROM products ORDER BY sku;"
    },
    {
      id: 209,
      title: "OLAP Windows: Dept Rank & Revenue Share",
      sender: "Birgitta Analytics",
      priority: "High",
      kind: "query",
      prompt: "Using a CTE + OLAP window functions (`RANK() OVER` and `SUM() OVER (PARTITION BY dept)`), calculate each sold product's `dept`, `sku`, `gross_rev`, `dept_rank` (highest revenue = 1 within each `dept`), and `dept_share_pct` (`ROUND(100.0 * gross_rev / SUM(gross_rev) OVER (PARTITION BY dept), 1)`). Order by `dept, dept_rank, sku`.",
      starterSql: "-- TODO: Aggregate product revenue in a CTE, then apply RANK() OVER and SUM() OVER (PARTITION BY dept)\nWITH prod_rev AS (\n  SELECT p.dept, p.sku, ROUND(SUM(oi.qty * p.price), 2) AS gross_rev\n  FROM order_items oi\n  INNER JOIN products p ON p.sku = oi.sku\n  GROUP BY p.dept, p.sku\n)\nSELECT dept, sku, gross_rev\nFROM prod_rev\nORDER BY dept, sku;",
      hints: [
        "Add `RANK() OVER (PARTITION BY dept ORDER BY gross_rev DESC) AS dept_rank`.",
        "Add `ROUND(100.0 * gross_rev / SUM(gross_rev) OVER (PARTITION BY dept), 1) AS dept_share_pct`.",
        "Full query: `WITH prod_rev AS (SELECT p.dept, p.sku, ROUND(SUM(oi.qty * p.price), 2) AS gross_rev FROM order_items oi INNER JOIN products p ON p.sku = oi.sku GROUP BY p.dept, p.sku) SELECT dept, sku, gross_rev, RANK() OVER (PARTITION BY dept ORDER BY gross_rev DESC) AS dept_rank, ROUND(100.0 * gross_rev / SUM(gross_rev) OVER (PARTITION BY dept), 1) AS dept_share_pct FROM prod_rev ORDER BY dept, dept_rank, sku;`"
      ],
      expectedSql: "WITH prod_rev AS (SELECT p.dept, p.sku, ROUND(SUM(oi.qty * p.price), 2) AS gross_rev FROM order_items oi INNER JOIN products p ON p.sku = oi.sku GROUP BY p.dept, p.sku) SELECT dept, sku, gross_rev, RANK() OVER (PARTITION BY dept ORDER BY gross_rev DESC) AS dept_rank, ROUND(100.0 * gross_rev / SUM(gross_rev) OVER (PARTITION BY dept), 1) AS dept_share_pct FROM prod_rev ORDER BY dept, dept_rank, sku;"
    },
    {
      id: 210,
      title: "Multi-Dimensional GROUP BY (ROLLUP Pattern)",
      sender: "Executive Reporting",
      priority: "High",
      kind: "query",
      prompt: "Build a multi-dimensional sales rollup (like DB2 `GROUP BY ROLLUP(dept, tier)`) with three levels combined via `UNION ALL`: (1) detail by `dept, tier`, (2) department subtotals with `tier = 'ALL'`, and (3) one grand total with `dept = 'ALL', tier = 'ALL'`. Return `dept, tier, total_rev`, ordered by `dept, tier`.",
      starterSql: "-- TODO: Build a base CTE of (dept, tier, line_total), then UNION ALL the 3 grouping levels\nWITH base AS (\n  SELECT p.dept, c.tier, oi.qty * p.price AS line_total\n  FROM order_items oi\n  INNER JOIN products p ON p.sku = oi.sku\n  INNER JOIN customers c ON c.id = oi.customer_id\n)\nSELECT dept, tier, ROUND(SUM(line_total), 2) AS total_rev\nFROM base\nGROUP BY dept, tier\nORDER BY dept, tier;",
      hints: [
        "Level 1 groups by `dept, tier`. Level 2 selects `dept, 'ALL' AS tier, ROUND(SUM(line_total), 2)` grouped by `dept`.",
        "Level 3 selects `'ALL' AS dept, 'ALL' AS tier, ROUND(SUM(line_total), 2)` with no `GROUP BY`.",
        "Full query: `WITH base AS (SELECT p.dept, c.tier, oi.qty * p.price AS line_total FROM order_items oi INNER JOIN products p ON p.sku = oi.sku INNER JOIN customers c ON c.id = oi.customer_id) SELECT dept, tier, ROUND(SUM(line_total), 2) AS total_rev FROM base GROUP BY dept, tier UNION ALL SELECT dept, 'ALL' AS tier, ROUND(SUM(line_total), 2) AS total_rev FROM base GROUP BY dept UNION ALL SELECT 'ALL' AS dept, 'ALL' AS tier, ROUND(SUM(line_total), 2) AS total_rev FROM base ORDER BY dept, tier;`"
      ],
      expectedSql: "WITH base AS (SELECT p.dept, c.tier, oi.qty * p.price AS line_total FROM order_items oi INNER JOIN products p ON p.sku = oi.sku INNER JOIN customers c ON c.id = oi.customer_id) SELECT dept, tier, ROUND(SUM(line_total), 2) AS total_rev FROM base GROUP BY dept, tier UNION ALL SELECT dept, 'ALL' AS tier, ROUND(SUM(line_total), 2) AS total_rev FROM base GROUP BY dept UNION ALL SELECT 'ALL' AS dept, 'ALL' AS tier, ROUND(SUM(line_total), 2) AS total_rev FROM base ORDER BY dept, tier;"
    },
    {
      id: 211,
      title: "CTEs & Multi-Table Joins: Net Customer Spend",
      sender: "Birgitta CRM",
      priority: "High",
      kind: "query",
      prompt: "Combine `customers`, `order_items`, `products`, and `returns` using a CTE to report **every** customer (including zero-order customers!) with `name`, `gross_spend`, `returned_amt`, and `net_spend` (`gross_spend - returned_amt`), all rounded to 2 decimals. Order by `net_spend DESC, name`.",
      starterSql: "-- TODO: Use LEFT JOINs so Trevor (zero orders) is still included with 0.0\nSELECT c.name\nFROM customers c\nORDER BY c.name;",
      hints: [
        "Start from `customers c`, `LEFT JOIN order_items oi`, `LEFT JOIN products p`, and `LEFT JOIN returns r ON r.order_item_id = oi.id`.",
        "Use `CASE WHEN r.id IS NOT NULL THEN oi.qty * p.price ELSE 0.0 END` to sum returned amounts.",
        "Full query: `WITH cust_lines AS (SELECT c.id, c.name, COALESCE(oi.qty * p.price, 0.0) AS line_amt, CASE WHEN r.id IS NOT NULL THEN oi.qty * p.price ELSE 0.0 END AS ret_amt FROM customers c LEFT JOIN order_items oi ON oi.customer_id = c.id LEFT JOIN products p ON p.sku = oi.sku LEFT JOIN returns r ON r.order_item_id = oi.id) SELECT name, ROUND(SUM(line_amt), 2) AS gross_spend, ROUND(SUM(ret_amt), 2) AS returned_amt, ROUND(SUM(line_amt - ret_amt), 2) AS net_spend FROM cust_lines GROUP BY id, name ORDER BY net_spend DESC, name;`"
      ],
      expectedSql: "WITH cust_lines AS (SELECT c.id, c.name, COALESCE(oi.qty * p.price, 0.0) AS line_amt, CASE WHEN r.id IS NOT NULL THEN oi.qty * p.price ELSE 0.0 END AS ret_amt FROM customers c LEFT JOIN order_items oi ON oi.customer_id = c.id LEFT JOIN products p ON p.sku = oi.sku LEFT JOIN returns r ON r.order_item_id = oi.id) SELECT name, ROUND(SUM(line_amt), 2) AS gross_spend, ROUND(SUM(ret_amt), 2) AS returned_amt, ROUND(SUM(line_amt - ret_amt), 2) AS net_spend FROM cust_lines GROUP BY id, name ORDER BY net_spend DESC, name;"
    },
    {
      id: 212,
      title: "Restock Out-of-Stock Items (Transaction)",
      sender: "Warehouse",
      priority: "High",
      kind: "mutation",
      prompt: "A shipment of 15 Leather Totes (`sku = 'BG-104'`) just arrived! Update `products.stock` by adding 15 for `sku = 'BG-104'` inside a transaction.",
      starterSql: "-- TODO: Update BG-104 stock inside BEGIN TRANSACTION ... COMMIT\nSELECT sku, name, stock FROM products WHERE sku = 'BG-104';",
      hints: [
        "Use `UPDATE products SET stock = stock + 15 WHERE sku = 'BG-104';`.",
        "Wrap in `BEGIN TRANSACTION; ... COMMIT;`.",
        "Full SQL: `BEGIN TRANSACTION; UPDATE products SET stock = stock + 15 WHERE sku = 'BG-104'; COMMIT;`"
      ],
      verifySql: "SELECT sku, stock FROM products WHERE sku = 'BG-104';",
      expectedRows: [["BG-104", 15]]
    },
    {
      id: 213,
      title: "Trap: CASE WHEN Branch Order Matters",
      sender: "Birgitta Merchandising",
      priority: "High",
      kind: "query",
      prompt: "A junior analyst wrote the starter query below to tag products as `'Luxury'` (`price >= 150`), `'Mid-Range'` (`price >= 60`), or `'Value'` (`< 60`) — but `Wool Coat ($189)` and `Rain Trench ($160)` are coming back as `'Mid-Range'`! Why? SQL `CASE` stops at the **first** matching `WHEN`. Fix the branch order (highest threshold first!) and return `sku, name, price, price_tier`, ordered by `price DESC, sku`.",
      starterSql: "-- BUGGY STARTER: Run this first and see why 'Luxury' NEVER appears!\n-- SQL CASE short-circuits on the FIRST true WHEN clause.\nSELECT sku, name, price,\n  CASE\n    WHEN price >= 60  THEN 'Mid-Range'\n    WHEN price >= 150 THEN 'Luxury'\n    ELSE 'Value'\n  END AS price_tier\nFROM products\nORDER BY price DESC, sku;",
      hints: [
        "When `price = 189`, `price >= 60` is already TRUE, so SQL returns `'Mid-Range'` and never checks `price >= 150`!",
        "Put the strictest / highest condition (`WHEN price >= 150 THEN 'Luxury'`) FIRST, followed by `WHEN price >= 60 THEN 'Mid-Range'`, then `ELSE 'Value'`.",
        "Full query: `SELECT sku, name, price, CASE WHEN price >= 150 THEN 'Luxury' WHEN price >= 60 THEN 'Mid-Range' ELSE 'Value' END AS price_tier FROM products ORDER BY price DESC, sku;`"
      ],
      expectedSql: "SELECT sku, name, price, CASE WHEN price >= 150 THEN 'Luxury' WHEN price >= 60 THEN 'Mid-Range' ELSE 'Value' END AS price_tier FROM products ORDER BY price DESC, sku;"
    }
  ]
};
