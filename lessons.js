// lessons.js - All 12 IT Tickets (#101 - #112) for John's Coffee Company SQL Lab

export const LESSONS = [
  {
    id: 101,
    title: "Pull the Menu",
    sender: "John (Owner)",
    priority: "Low",
    kind: "query",
    prompt: "Welcome to Day 1! Click \"Open SQL Editor\" below to launch your pop-out SQL editor window, then pull the `name` and `price` for every item in the `menu` table, ordered by `id`.",
    starterSql: "SELECT name, price\nFROM menu\nORDER BY id;",
    hints: [
      "Slack #it-help (Sarah): Start with `SELECT name, price FROM menu`.",
      "Slack #it-help (Sarah): Add `ORDER BY id` so the menu matches the register order.",
      "Full query: `SELECT name, price FROM menu ORDER BY id;`"
    ],
    expectedSql: "SELECT name, price FROM menu ORDER BY id;"
  },
  {
    id: 102,
    title: "Premium Drinks",
    sender: "Marketing",
    priority: "Low",
    kind: "query",
    prompt: "We're printing a featured drinks board. List `name` and `price` for all items where `category = 'Drink'` and `price > 4.00`, sorted highest price first (`ORDER BY price DESC, name`).",
    starterSql: "SELECT name, price\nFROM menu\nWHERE -- filter drinks over $4.00\nORDER BY price DESC, name;",
    hints: [
      "Slack #marketing (Priya): Combine two conditions with `AND`: `category = 'Drink'` and `price > 4.00`.",
      "Slack #marketing (Priya): Use `ORDER BY price DESC, name` to put the priciest drinks at the top.",
      "Full query: `SELECT name, price FROM menu WHERE category = 'Drink' AND price > 4.00 ORDER BY price DESC, name;`"
    ],
    expectedSql: "SELECT name, price FROM menu WHERE category = 'Drink' AND price > 4.00 ORDER BY price DESC, name;"
  },
  {
    id: 103,
    title: "Customer Order Totals",
    sender: "Shift Lead",
    priority: "Low",
    kind: "query",
    prompt: "Show each `customer` and their total quantity ordered (`SUM(qty) AS total_qty`) from `orders`, grouped by `customer` and ordered by `total_qty DESC, customer`.",
    starterSql: "SELECT customer, SUM(qty) AS total_qty\nFROM orders\n-- group and sort\n;",
    hints: [
      "Slack #ops (Marcus): Aggregate functions like `SUM(qty)` need a `GROUP BY customer` clause.",
      "Slack #ops (Marcus): Sort by `ORDER BY total_qty DESC, customer` so top customers appear first.",
      "Full query: `SELECT customer, SUM(qty) AS total_qty FROM orders GROUP BY customer ORDER BY total_qty DESC, customer;`"
    ],
    expectedSql: "SELECT customer, SUM(qty) AS total_qty FROM orders GROUP BY customer ORDER BY total_qty DESC, customer;"
  },
  {
    id: 104,
    title: "Sales by Employee (Keep Kiosk Sales)",
    sender: "Accounting",
    priority: "Medium",
    kind: "query",
    prompt: "Join `sales` to `salespeople` using `LEFT JOIN` so self-serve kiosk rows (`salesid IS NULL`) are NOT dropped! Return `COALESCE(p.name, 'Kiosk') AS employee`, `COUNT(*) AS sale_count`, and `ROUND(SUM(s.total), 2) AS total_sales`, grouped by `employee` and ordered by `total_sales DESC, employee`.",
    starterSql: "SELECT\n  COALESCE(p.name, 'Kiosk') AS employee,\n  COUNT(*) AS sale_count,\n  ROUND(SUM(s.total), 2) AS total_sales\nFROM sales s\nLEFT JOIN salespeople p ON s.salesid = p.salesid\nGROUP BY employee\nORDER BY total_sales DESC, employee;",
    hints: [
      "Slack #accounting (Elena): An `INNER JOIN` drops rows where `sales.salesid IS NULL`. Use `LEFT JOIN salespeople p ON s.salesid = p.salesid`.",
      "Slack #accounting (Elena): Wrap `p.name` in `COALESCE(p.name, 'Kiosk')` so NULL kiosk rows get a clean label.",
      "Full query: `SELECT COALESCE(p.name, 'Kiosk') AS employee, COUNT(*) AS sale_count, ROUND(SUM(s.total), 2) AS total_sales FROM sales s LEFT JOIN salespeople p ON s.salesid = p.salesid GROUP BY employee ORDER BY total_sales DESC, employee;`"
    ],
    expectedSql: "SELECT COALESCE(p.name, 'Kiosk') AS employee, COUNT(*) AS sale_count, ROUND(SUM(s.total), 2) AS total_sales FROM sales s LEFT JOIN salespeople p ON s.salesid = p.salesid GROUP BY employee ORDER BY total_sales DESC, employee;"
  },
  {
    id: 105,
    title: "Bobby's Register Is Off",
    sender: "Store Manager",
    priority: "High",
    kind: "query",
    prompt: "Bobby's drawer was short. Pull all sales for Bobby (`s.id`, `m.name AS product`, `s.qty`, `s.total`, `s.sale_date`) by joining `sales`, `salespeople`, and `menu` and filtering on `p.name = 'Bobby'` (never hardcode `salesid = 20`!), ordered by `s.sale_date, s.id`.",
    starterSql: "SELECT s.id, m.name AS product, s.qty, s.total, s.sale_date\nFROM sales s\nINNER JOIN salespeople p ON s.salesid = p.salesid\nINNER JOIN menu m ON s.item_id = m.id\nWHERE p.name = 'Bobby'\nORDER BY s.sale_date, s.id;",
    hints: [
      "Slack #ops (Marcus): Never hardcode IDs in ad-hoc audit queries — join `salespeople p` and filter `WHERE p.name = 'Bobby'`.",
      "Slack #ops (Marcus): Also `INNER JOIN menu m ON s.item_id = m.id` to get the product name.",
      "Full query: `SELECT s.id, m.name AS product, s.qty, s.total, s.sale_date FROM sales s INNER JOIN salespeople p ON s.salesid = p.salesid INNER JOIN menu m ON s.item_id = m.id WHERE p.name = 'Bobby' ORDER BY s.sale_date, s.id;`"
    ],
    expectedSql: "SELECT s.id, m.name AS product, s.qty, s.total, s.sale_date FROM sales s INNER JOIN salespeople p ON s.salesid = p.salesid INNER JOIN menu m ON s.item_id = m.id WHERE p.name = 'Bobby' ORDER BY s.sale_date, s.id;"
  },
  {
    id: 106,
    title: "Wholesaler CSV Staging Import",
    sender: "Purchasing",
    priority: "Medium",
    kind: "mutation",
    prompt: "Click 'Load CSV into menu_staging' first (or inspect `menu_staging`). Flag invalid rows (`wholesale_cost <= 0`, missing/blank `description`, or duplicate `name` already in `menu`), then insert ONLY clean new rows into `menu` priced at `ROUND(wholesale_cost * 2.0, 2)` with `status = 'A'`.",
    starterSql: "-- Step 1: Preview clean vs rejected staging rows\nSELECT * FROM menu_staging;\n\n-- Step 2: Insert only valid, non-duplicate rows into menu:\n-- INSERT INTO menu (name, category, description, price, status)\n-- SELECT st.name, st.category, st.description, ROUND(st.wholesale_cost * 2.0, 2), 'A'\n-- FROM menu_staging st\n-- WHERE st.wholesale_cost > 0\n--   AND TRIM(COALESCE(st.description, '')) <> ''\n--   AND NOT EXISTS (SELECT 1 FROM menu m WHERE LOWER(m.name) = LOWER(st.name));",
    hints: [
      "Slack #purchasing (Dan): First click 'Load CSV into menu_staging' in the toolbar so `menu_staging` has the 5 wholesaler rows.",
      "Slack #purchasing (Dan): Reject `wholesale_cost <= 0` (Bad Price Item), blank descriptions (Seasonal Cider), and names already in `menu` (Espresso).",
      "Full SQL:\n`INSERT INTO menu (name, category, description, price, status) SELECT st.name, st.category, st.description, ROUND(st.wholesale_cost * 2.0, 2), 'A' FROM menu_staging st WHERE st.wholesale_cost > 0 AND TRIM(COALESCE(st.description, '')) <> '' AND NOT EXISTS (SELECT 1 FROM menu m WHERE LOWER(m.name) = LOWER(st.name));`"
    ],
    verifySql: "SELECT name, category, price FROM menu WHERE name IN ('Vanilla Bean Syrup', 'Red Sprinkles Jar', 'Bad Price Item', 'Seasonal Cider') ORDER BY name;",
    expectedRows: [
      ["Red Sprinkles Jar", "Addon", 3.0],
      ["Vanilla Bean Syrup", "Addon", 4.4]
    ]
  },
  {
    id: 107,
    title: "+15% Across-the-Board Price Bump",
    sender: "John (Owner)",
    priority: "High",
    kind: "mutation",
    prompt: "Bean costs jumped! Preview `ROUND(price * 1.15, 2)` first, then apply a +15% markup to all active (`status = 'A'`) items in `menu` inside a transaction (`BEGIN; ... COMMIT;`). Note: markup (`* 1.15`) adds 15% on top, whereas 15% gross margin would divide by `0.85`.",
    starterSql: "BEGIN TRANSACTION;\nUPDATE menu\nSET price = ROUND(price * 1.15, 2)\nWHERE status = 'A';\nCOMMIT;\n\nSELECT id, name, price FROM menu ORDER BY id;",
    hints: [
      "Slack #finance (Elena): Always preview with `SELECT name, price, ROUND(price * 1.15, 2) AS new_price FROM menu` before running `UPDATE`.",
      "Slack #finance (Elena): Wrap the `UPDATE` in `BEGIN TRANSACTION; ... COMMIT;` so it's atomic.",
      "Full SQL: `BEGIN TRANSACTION; UPDATE menu SET price = ROUND(price * 1.15, 2) WHERE status = 'A'; COMMIT;`"
    ],
    verifySql: "SELECT name, price FROM menu WHERE name IN ('Espresso', 'Latte', 'Brownie') ORDER BY name;",
    expectedRows: [
      ["Brownie", 4.02],
      ["Espresso", 3.45],
      ["Latte", 5.46]
    ]
  },
  {
    id: 108,
    title: "Fix Misspelled \"cofee\" Descriptions",
    sender: "Brand Team",
    priority: "Medium",
    kind: "mutation",
    prompt: "Someone misspelled \"coffee\" as \"cofee\" in `menu.description`! Audit affected rows with `LOWER(description) LIKE '%cofee%'`, then fix them in place using `REPLACE(description, 'cofee', 'coffee')` inside a transaction.",
    starterSql: "BEGIN TRANSACTION;\nUPDATE menu\nSET description = REPLACE(description, 'cofee', 'coffee')\nWHERE LOWER(description) LIKE '%cofee%';\nCOMMIT;\n\nSELECT id, name, description FROM menu WHERE LOWER(description) LIKE '%coffee%';",
    hints: [
      "Slack #brand (Tess): Audit first with `SELECT id, name, description FROM menu WHERE LOWER(description) LIKE '%cofee%' OR LOWER(description) LIKE '%cofffe%';`.",
      "Slack #brand (Tess): Use `REPLACE(description, 'cofee', 'coffee')` in an `UPDATE` statement.",
      "Full SQL: `BEGIN TRANSACTION; UPDATE menu SET description = REPLACE(description, 'cofee', 'coffee') WHERE LOWER(description) LIKE '%cofee%'; COMMIT;`"
    ],
    verifySql: "SELECT COUNT(*) AS remaining_typos FROM menu WHERE LOWER(description) LIKE '%cofee%' OR LOWER(description) LIKE '%cofffe%';",
    expectedRows: [[0]]
  },
  {
    id: 109,
    title: "December Brownie Bonus (Max $30.00)",
    sender: "HR / Payroll",
    priority: "High",
    kind: "query",
    prompt: "Pay every employee `$1.00` per Brownie sold in December 2026 (`2026-12-01` through `2026-12-31`), capped at `$30.00` using `MIN(..., 30.00)`. Put the date filter in `LEFT JOIN sales ... ON` so employees with 0 brownies (like Carla & Devon) still appear! Return `salesid`, `name`, `brownies_sold`, `bonus_payout` ordered by `bonus_payout DESC, name`.",
    starterSql: "SELECT\n  p.salesid,\n  p.name,\n  COALESCE(SUM(CASE WHEN LOWER(m.name) LIKE '%brownie%' THEN s.qty ELSE 0 END), 0) AS brownies_sold,\n  ROUND(\n    MIN(\n      COALESCE(SUM(CASE WHEN LOWER(m.name) LIKE '%brownie%' THEN s.qty * 1.00 ELSE 0.00 END), 0.00),\n      30.00\n    ),\n    2\n  ) AS bonus_payout\nFROM salespeople p\nLEFT JOIN sales s\n  ON p.salesid = s.salesid\n  AND s.sale_date >= '2026-12-01'\n  AND s.sale_date < '2027-01-01'\nLEFT JOIN menu m ON m.id = s.item_id\nGROUP BY p.salesid, p.name\nORDER BY bonus_payout DESC, p.name;",
    hints: [
      "Slack #payroll (Kim): If you put `s.sale_date >= '2026-12-01'` in `WHERE`, it turns your `LEFT JOIN` into an `INNER JOIN` and drops zero-sale employees! Put it in the `ON` clause instead.",
      "Slack #payroll (Kim): Use `CASE WHEN LOWER(m.name) LIKE '%brownie%' THEN s.qty ELSE 0 END` inside `SUM(...)` and cap with `MIN(raw_bonus, 30.00)`.",
      "Full query: see the starter template — check that Alice is capped at `30.0` (35 brownies) while Carla & Devon show `0`."
    ],
    expectedSql: "SELECT p.salesid, p.name, COALESCE(SUM(CASE WHEN LOWER(m.name) LIKE '%brownie%' THEN s.qty ELSE 0 END), 0) AS brownies_sold, ROUND(MIN(COALESCE(SUM(CASE WHEN LOWER(m.name) LIKE '%brownie%' THEN s.qty * 1.00 ELSE 0.00 END), 0.00), 30.00), 2) AS bonus_payout FROM salespeople p LEFT JOIN sales s ON p.salesid = s.salesid AND s.sale_date >= '2026-12-01' AND s.sale_date < '2027-01-01' LEFT JOIN menu m ON m.id = s.item_id GROUP BY p.salesid, p.name ORDER BY bonus_payout DESC, p.name;"
  },
  {
    id: 110,
    title: "Red Bull Shot Upsell Target List",
    sender: "Marketing",
    priority: "Medium",
    kind: "query",
    prompt: "Pull a deduplicated list of `customer`s from `orders` who ordered `'Cherry Cola'` OR `'Dr Pepper'` in December 2026 (`order_date >= '2026-12-01'`). Watch operator precedence — wrap your `OR` condition in parentheses! Return `DISTINCT o.customer` ordered by `o.customer`.",
    starterSql: "SELECT DISTINCT o.customer\nFROM orders o\nINNER JOIN menu m ON o.item_id = m.id\nWHERE o.order_date >= '2026-12-01'\n  AND (m.name = 'Cherry Cola' OR m.name = 'Dr Pepper')\nORDER BY o.customer;",
    hints: [
      "Slack #marketing (Priya): `AND` binds tighter than `OR`! Always write `AND (m.name = 'Cherry Cola' OR m.name = 'Dr Pepper')` (or use `m.name IN ('Cherry Cola', 'Dr Pepper')`).",
      "Slack #marketing (Priya): Use `SELECT DISTINCT o.customer` so Noah (who ordered both) only gets emailed once.",
      "Full query: `SELECT DISTINCT o.customer FROM orders o INNER JOIN menu m ON o.item_id = m.id WHERE o.order_date >= '2026-12-01' AND (m.name = 'Cherry Cola' OR m.name = 'Dr Pepper') ORDER BY o.customer;`"
    ],
    expectedSql: "SELECT DISTINCT o.customer FROM orders o INNER JOIN menu m ON o.item_id = m.id WHERE o.order_date >= '2026-12-01' AND (m.name = 'Cherry Cola' OR m.name = 'Dr Pepper') ORDER BY o.customer;"
  },
  {
    id: 111,
    title: "End Red Bull Promo (Soft Delete 'A'/'I')",
    sender: "John (Owner)",
    priority: "Medium",
    kind: "mutation",
    prompt: "The Red Bull Shot promo has ended. NEVER `DELETE` referenced menu items (foreign keys + historical sales!). Instead, soft-delete it by setting `status = 'I'` on `'Red Bull Shot'`, then verify active menu items (`status = 'A'`).",
    starterSql: "UPDATE menu\nSET status = 'I'\nWHERE name = 'Red Bull Shot';\n\nSELECT id, name, status FROM menu WHERE status = 'A' ORDER BY id;",
    hints: [
      "Slack #it-help (Sarah): Deleting a row from `menu` breaks historical sales and triggers FK errors. Use soft-delete: `status = 'I'`.",
      "Slack #it-help (Sarah): Run `UPDATE menu SET status = 'I' WHERE name = 'Red Bull Shot';`.",
      "Full SQL: `UPDATE menu SET status = 'I' WHERE name = 'Red Bull Shot';`"
    ],
    verifySql: "SELECT name, status FROM menu WHERE name = 'Red Bull Shot';",
    expectedRows: [["Red Bull Shot", "I"]]
  },
  {
    id: 112,
    title: "Thanksgiving Date Shift",
    sender: "Accounting",
    priority: "High",
    kind: "mutation",
    prompt: "The store was CLOSED on Thanksgiving (`2026-11-26`), and Black Friday's opening sales were accidentally keyed on Thursday! Preview `sale_date` counts for `2026-11-26` and `2026-11-27`, then shift all `2026-11-26` sales forward `+1 day` inside a transaction using `DATE(sale_date, '+1 day')`.",
    starterSql: "BEGIN TRANSACTION;\nUPDATE sales\nSET sale_date = DATE(sale_date, '+1 day')\nWHERE sale_date = '2026-11-26';\nCOMMIT;\n\nSELECT sale_date, COUNT(*) AS ticket_count, ROUND(SUM(total), 2) AS total_sales\nFROM sales\nWHERE sale_date IN ('2026-11-26', '2026-11-27')\nGROUP BY sale_date\nORDER BY sale_date;",
    hints: [
      "Slack #accounting (Elena): Check the dirty rows first: `SELECT sale_date, COUNT(*) FROM sales WHERE sale_date IN ('2026-11-26', '2026-11-27') GROUP BY sale_date;`.",
      "Slack #accounting (Elena): SQLite's `DATE(sale_date, '+1 day')` safely shifts `'2026-11-26'` to `'2026-11-27'`.",
      "Full SQL: `BEGIN TRANSACTION; UPDATE sales SET sale_date = DATE(sale_date, '+1 day') WHERE sale_date = '2026-11-26'; COMMIT;`"
    ],
    verifySql: "SELECT sale_date, COUNT(*) AS cnt FROM sales WHERE sale_date IN ('2026-11-26', '2026-11-27') GROUP BY sale_date ORDER BY sale_date;",
    expectedRows: [["2026-11-27", 4]]
  },
  {
    id: 113,
    title: "Best-Selling Items (HAVING)",
    sender: "Inventory",
    priority: "Low",
    kind: "query",
    prompt: "Find every menu item (`m.name`) that has sold **more than 10 total units** in `sales`. Return `m.name` and `SUM(s.qty) AS total_qty`, ordered by `total_qty DESC, m.name`.",
    starterSql: "SELECT m.name, SUM(s.qty) AS total_qty\nFROM sales s\nINNER JOIN menu m ON s.item_id = m.id\nGROUP BY m.name\n-- filter groups over 10 units\nORDER BY total_qty DESC, m.name;",
    hints: [
      "Slack #ops (Marcus): `WHERE` filters rows BEFORE grouping; `HAVING` filters groups AFTER `GROUP BY`.",
      "Slack #ops (Marcus): Add `HAVING SUM(s.qty) > 10` right after `GROUP BY m.name`.",
      "Full query: `SELECT m.name, SUM(s.qty) AS total_qty FROM sales s INNER JOIN menu m ON s.item_id = m.id GROUP BY m.name HAVING SUM(s.qty) > 10 ORDER BY total_qty DESC, m.name;`"
    ],
    expectedSql: "SELECT m.name, SUM(s.qty) AS total_qty FROM sales s INNER JOIN menu m ON s.item_id = m.id GROUP BY m.name HAVING SUM(s.qty) > 10 ORDER BY total_qty DESC, m.name;"
  },
  {
    id: 114,
    title: "Dead-Stock Audit (Anti-Join)",
    sender: "Purchasing",
    priority: "Medium",
    kind: "query",
    prompt: "Which active menu items (`m.status = 'A'`) have **never** been sold in `sales`? Return `m.id`, `m.name`, and `m.category` ordered by `m.id` using a `LEFT JOIN ... WHERE s.id IS NULL` anti-join.",
    starterSql: "SELECT m.id, m.name, m.category\nFROM menu m\nLEFT JOIN sales s ON m.id = s.item_id\nWHERE m.status = 'A'\n  AND -- keep only unmatched rows\nORDER BY m.id;",
    hints: [
      "Slack #purchasing (Dan): A `LEFT JOIN` keeps every menu row and fills `s.id` with `NULL` when there are no matching sales.",
      "Slack #purchasing (Dan): Add `AND s.id IS NULL` to keep only unsold items.",
      "Full query: `SELECT m.id, m.name, m.category FROM menu m LEFT JOIN sales s ON m.id = s.item_id WHERE m.status = 'A' AND s.id IS NULL ORDER BY m.id;`"
    ],
    expectedSql: "SELECT m.id, m.name, m.category FROM menu m LEFT JOIN sales s ON m.id = s.item_id WHERE m.status = 'A' AND s.id IS NULL ORDER BY m.id;"
  },
  {
    id: 115,
    title: "Above-Average Priced Items (Subquery)",
    sender: "Marketing",
    priority: "Low",
    kind: "query",
    prompt: "List `name` and `price` of active menu items (`status = 'A'`) priced strictly above the average active menu price. Order by `price DESC, name`.",
    starterSql: "SELECT name, price\nFROM menu\nWHERE status = 'A'\n  AND price > (SELECT AVG(price) FROM menu WHERE status = 'A')\nORDER BY price DESC, name;",
    hints: [
      "Slack #marketing (Priya): You can't write `WHERE price > AVG(price)` directly — use a scalar subquery in parentheses.",
      "Slack #marketing (Priya): `(SELECT AVG(price) FROM menu WHERE status = 'A')` returns the single average number.",
      "Full query: `SELECT name, price FROM menu WHERE status = 'A' AND price > (SELECT AVG(price) FROM menu WHERE status = 'A') ORDER BY price DESC, name;`"
    ],
    expectedSql: "SELECT name, price FROM menu WHERE status = 'A' AND price > (SELECT AVG(price) FROM menu WHERE status = 'A') ORDER BY price DESC, name;"
  },
  {
    id: 116,
    title: "Employee Sales Leaderboard (CTE + RANK)",
    sender: "Store Manager",
    priority: "Medium",
    kind: "query",
    prompt: "Use a CTE (`WITH emp_totals AS (...)`) and `RANK() OVER (ORDER BY total_sales DESC)` to rank all employees in `salespeople` (keep zero-sale employees at `0.0`). Return `name`, `total_sales`, and `sales_rank`, ordered by `sales_rank, name`.",
    starterSql: "WITH emp_totals AS (\n  SELECT p.name, ROUND(COALESCE(SUM(s.total), 0.0), 2) AS total_sales\n  FROM salespeople p\n  LEFT JOIN sales s ON p.salesid = s.salesid\n  GROUP BY p.salesid, p.name\n)\nSELECT\n  name,\n  total_sales,\n  RANK() OVER (ORDER BY total_sales DESC) AS sales_rank\nFROM emp_totals\nORDER BY sales_rank, name;",
    hints: [
      "Slack #ops (Marcus): Compute each employee's `total_sales` inside a CTE using `LEFT JOIN sales` and `COALESCE(SUM(s.total), 0.0)`.",
      "Slack #ops (Marcus): In the outer `SELECT`, add `RANK() OVER (ORDER BY total_sales DESC) AS sales_rank`.",
      "Full query: see the starter CTE + `RANK()` query — Alice should be #1, Bobby #2, Carla #3, Devon #4."
    ],
    expectedSql: "WITH emp_totals AS (SELECT p.name, ROUND(COALESCE(SUM(s.total), 0.0), 2) AS total_sales FROM salespeople p LEFT JOIN sales s ON p.salesid = s.salesid GROUP BY p.salesid, p.name) SELECT name, total_sales, RANK() OVER (ORDER BY total_sales DESC) AS sales_rank FROM emp_totals ORDER BY sales_rank, name;"
  },
  {
    id: 117,
    title: "Menu Price Tiers (CASE WHEN Bucketing)",
    sender: "Pricing Team",
    priority: "Low",
    kind: "query",
    prompt: "Bucket active menu items into `'Budget'` (`price < 3.00`), `'Standard'` (`price < 4.50`), and `'Premium'` (`price >= 4.50`). Return `tier` and `COUNT(*) AS item_count`, ordered by `tier`.",
    starterSql: "SELECT\n  CASE\n    WHEN price < 3.00 THEN 'Budget'\n    WHEN price < 4.50 THEN 'Standard'\n    ELSE 'Premium'\n  END AS tier,\n  COUNT(*) AS item_count\nFROM menu\nWHERE status = 'A'\nGROUP BY tier\nORDER BY tier;",
    hints: [
      "Slack #finance (Elena): Use a `CASE WHEN ... THEN ... ELSE ... END AS tier` expression.",
      "Slack #finance (Elena): In SQLite you can `GROUP BY tier` and `ORDER BY tier` directly.",
      "Full query: `SELECT CASE WHEN price < 3.00 THEN 'Budget' WHEN price < 4.50 THEN 'Standard' ELSE 'Premium' END AS tier, COUNT(*) AS item_count FROM menu WHERE status = 'A' GROUP BY tier ORDER BY tier;`"
    ],
    expectedSql: "SELECT CASE WHEN price < 3.00 THEN 'Budget' WHEN price < 4.50 THEN 'Standard' ELSE 'Premium' END AS tier, COUNT(*) AS item_count FROM menu WHERE status = 'A' GROUP BY tier ORDER BY tier;"
  },
  {
    id: 118,
    title: "Register Tax & Math Audit (Reconciliation)",
    sender: "Accounting",
    priority: "High",
    kind: "query",
    prompt: "Audit every row in `sales` to catch any register math discrepancies where `ABS(total - ROUND(subtotal + tax, 2)) > 0.01`. Return `id`, `subtotal`, `tax`, `total` ordered by `id`. (On clean data, this should return 0 rows!)",
    starterSql: "SELECT id, subtotal, tax, total\nFROM sales\nWHERE ABS(total - ROUND(subtotal + tax, 2)) > 0.01\nORDER BY id;",
    hints: [
      "Slack #accounting (Elena): Never compare floating-point numbers with `!=` — allow a tiny tolerance with `ABS(a - b) > 0.01`.",
      "Slack #accounting (Elena): An audit query returning 0 rows is a GOOD result — it proves every row balances!",
      "Full query: `SELECT id, subtotal, tax, total FROM sales WHERE ABS(total - ROUND(subtotal + tax, 2)) > 0.01 ORDER BY id;`"
    ],
    expectedSql: "SELECT id, subtotal, tax, total FROM sales WHERE ABS(total - ROUND(subtotal + tax, 2)) > 0.01 ORDER BY id;"
  },
  {
    id: 119,
    title: "Category Price Summary (MIN/MAX/AVG)",
    sender: "John (Owner)",
    priority: "Low",
    kind: "query",
    prompt: "For each `category` in `menu` (active items only), return `category`, `COUNT(*) AS item_count`, `MIN(price) AS min_price`, `MAX(price) AS max_price`, and `ROUND(AVG(price), 2) AS avg_price`, ordered by `category`.",
    starterSql: "SELECT\n  category,\n  COUNT(*) AS item_count,\n  MIN(price) AS min_price,\n  MAX(price) AS max_price,\n  ROUND(AVG(price), 2) AS avg_price\nFROM menu\nWHERE status = 'A'\nGROUP BY category\nORDER BY category;",
    hints: [
      "Slack #it-help (Sarah): You can compute `COUNT(*)`, `MIN(price)`, `MAX(price)`, and `AVG(price)` in the same `GROUP BY category` query.",
      "Slack #it-help (Sarah): Wrap `AVG(price)` in `ROUND(..., 2)` for clean currency formatting.",
      "Full query: `SELECT category, COUNT(*) AS item_count, MIN(price) AS min_price, MAX(price) AS max_price, ROUND(AVG(price), 2) AS avg_price FROM menu WHERE status = 'A' GROUP BY category ORDER BY category;`"
    ],
    expectedSql: "SELECT category, COUNT(*) AS item_count, MIN(price) AS min_price, MAX(price) AS max_price, ROUND(AVG(price), 2) AS avg_price FROM menu WHERE status = 'A' GROUP BY category ORDER BY category;"
  },
  {
    id: 120,
    title: "Repeat Customers (COUNT + HAVING)",
    sender: "Loyalty Team",
    priority: "Low",
    kind: "query",
    prompt: "Find repeat customers in `orders` who have placed **more than 1 order**. Return `customer` and `COUNT(*) AS order_count`, ordered by `order_count DESC, customer`.",
    starterSql: "SELECT customer, COUNT(*) AS order_count\nFROM orders\nGROUP BY customer\nHAVING COUNT(*) > 1\nORDER BY order_count DESC, customer;",
    hints: [
      "Slack #marketing (Priya): Group by `customer` and use `COUNT(*)` to count order rows per customer.",
      "Slack #marketing (Priya): Filter with `HAVING COUNT(*) > 1` so one-time buyers are excluded.",
      "Full query: `SELECT customer, COUNT(*) AS order_count FROM orders GROUP BY customer HAVING COUNT(*) > 1 ORDER BY order_count DESC, customer;`"
    ],
    expectedSql: "SELECT customer, COUNT(*) AS order_count FROM orders GROUP BY customer HAVING COUNT(*) > 1 ORDER BY order_count DESC, customer;"
  },
  {
    id: 121,
    title: "Monthly Sales Rollup (STRFTIME)",
    sender: "Accounting",
    priority: "Medium",
    kind: "query",
    prompt: "Roll up `sales` by month using `STRFTIME('%Y-%m', sale_date) AS month`. Return `month`, `COUNT(*) AS sale_count`, and `ROUND(SUM(total), 2) AS revenue`, ordered by `month`.",
    starterSql: "SELECT\n  STRFTIME('%Y-%m', sale_date) AS month,\n  COUNT(*) AS sale_count,\n  ROUND(SUM(total), 2) AS revenue\nFROM sales\nGROUP BY month\nORDER BY month;",
    hints: [
      "Slack #accounting (Elena): SQLite's `STRFTIME('%Y-%m', sale_date)` extracts `'2026-11'` and `'2026-12'` from ISO date strings.",
      "Slack #accounting (Elena): Group and order by `month` to produce a chronological monthly summary.",
      "Full query: `SELECT STRFTIME('%Y-%m', sale_date) AS month, COUNT(*) AS sale_count, ROUND(SUM(total), 2) AS revenue FROM sales GROUP BY month ORDER BY month;`"
    ],
    expectedSql: "SELECT STRFTIME('%Y-%m', sale_date) AS month, COUNT(*) AS sale_count, ROUND(SUM(total), 2) AS revenue FROM sales GROUP BY month ORDER BY month;"
  },
  {
    id: 122,
    title: "Combined People Directory (UNION)",
    sender: "HR / Marketing",
    priority: "Low",
    kind: "query",
    prompt: "Combine `salespeople` (`'Staff' AS role, name`) and distinct `orders` customers (`'Customer' AS role, customer AS name`) into a single directory using `UNION`, ordered by `role, name`.",
    starterSql: "SELECT 'Staff' AS role, name\nFROM salespeople\nUNION\nSELECT 'Customer' AS role, customer AS name\nFROM orders\nWHERE customer IS NOT NULL\nORDER BY role, name;",
    hints: [
      "Slack #it-help (Sarah): Both `SELECT` branches in a `UNION` must have the same number of columns (`role`, `name`).",
      "Slack #it-help (Sarah): `UNION` automatically deduplicates rows (unlike `UNION ALL`), and `ORDER BY` goes once at the very end.",
      "Full query: `SELECT 'Staff' AS role, name FROM salespeople UNION SELECT 'Customer' AS role, customer AS name FROM orders WHERE customer IS NOT NULL ORDER BY role, name;`"
    ],
    expectedSql: "SELECT 'Staff' AS role, name FROM salespeople UNION SELECT 'Customer' AS role, customer AS name FROM orders WHERE customer IS NOT NULL ORDER BY role, name;"
  },
  {
    id: 123,
    title: "Kiosk vs. Staff Revenue Share (%)",
    sender: "John (Owner)",
    priority: "Medium",
    kind: "query",
    prompt: "Compare `'Kiosk'` (`salesid IS NULL`) vs. `'Staff'` (`salesid IS NOT NULL`) revenue. Return `channel`, `ROUND(SUM(total), 2) AS revenue`, and `ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_share`, ordered by `revenue DESC`.",
    starterSql: "SELECT\n  CASE WHEN salesid IS NULL THEN 'Kiosk' ELSE 'Staff' END AS channel,\n  ROUND(SUM(total), 2) AS revenue,\n  ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_share\nFROM sales\nGROUP BY channel\nORDER BY revenue DESC;",
    hints: [
      "Slack #finance (Elena): Multiply by `100.0` (with `.0`) so SQLite does floating-point division instead of integer division.",
      "Slack #finance (Elena): Divide each channel's `SUM(total)` by the scalar subquery `(SELECT SUM(total) FROM sales)`.",
      "Full query: `SELECT CASE WHEN salesid IS NULL THEN 'Kiosk' ELSE 'Staff' END AS channel, ROUND(SUM(total), 2) AS revenue, ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_share FROM sales GROUP BY channel ORDER BY revenue DESC;`"
    ],
    expectedSql: "SELECT CASE WHEN salesid IS NULL THEN 'Kiosk' ELSE 'Staff' END AS channel, ROUND(SUM(total), 2) AS revenue, ROUND(100.0 * SUM(total) / (SELECT SUM(total) FROM sales), 2) AS pct_share FROM sales GROUP BY channel ORDER BY revenue DESC;"
  },
  {
    id: 124,
    title: "Most Expensive Item per Category",
    sender: "Marketing",
    priority: "Medium",
    kind: "query",
    prompt: "Return `category`, `name`, and `price` for the highest-priced active item(s) in each category (ties included!), ordered by `category, name`.",
    starterSql: "SELECT m.category, m.name, m.price\nFROM menu m\nWHERE m.status = 'A'\n  AND m.price = (\n    SELECT MAX(m2.price)\n    FROM menu m2\n    WHERE m2.status = 'A' AND m2.category = m.category\n  )\nORDER BY m.category, m.name;",
    hints: [
      "Slack #marketing (Priya): A correlated subquery references `m.category` from the outer query to find `MAX(m2.price)` for that specific category.",
      "Slack #marketing (Priya): Matching `m.price = (SELECT MAX(...) ...)` naturally keeps ties (like Brownie & Croissant both at $3.50!).",
      "Full query: `SELECT m.category, m.name, m.price FROM menu m WHERE m.status = 'A' AND m.price = (SELECT MAX(m2.price) FROM menu m2 WHERE m2.status = 'A' AND m2.category = m.category) ORDER BY m.category, m.name;`"
    ],
    expectedSql: "SELECT m.category, m.name, m.price FROM menu m WHERE m.status = 'A' AND m.price = (SELECT MAX(m2.price) FROM menu m2 WHERE m2.status = 'A' AND m2.category = m.category) ORDER BY m.category, m.name;"
  },
  {
    id: 125,
    title: "Running Cumulative Sales Total (Window SUM)",
    sender: "Finance",
    priority: "Medium",
    kind: "query",
    prompt: "Compute daily sales totals and a running cumulative total across dates using a CTE + `SUM(daily_total) OVER (ORDER BY sale_date)`. Return `sale_date`, `daily_total`, and `running_total`, ordered by `sale_date`.",
    starterSql: "WITH daily AS (\n  SELECT sale_date, ROUND(SUM(total), 2) AS daily_total\n  FROM sales\n  GROUP BY sale_date\n)\nSELECT\n  sale_date,\n  daily_total,\n  ROUND(SUM(daily_total) OVER (ORDER BY sale_date), 2) AS running_total\nFROM daily\nORDER BY sale_date;",
    hints: [
      "Slack #finance (Elena): First aggregate one row per day in a CTE `daily`.",
      "Slack #finance (Elena): Then apply the window function `SUM(daily_total) OVER (ORDER BY sale_date)`.",
      "Full query: `WITH daily AS (SELECT sale_date, ROUND(SUM(total), 2) AS daily_total FROM sales GROUP BY sale_date) SELECT sale_date, daily_total, ROUND(SUM(daily_total) OVER (ORDER BY sale_date), 2) AS running_total FROM daily ORDER BY sale_date;`"
    ],
    expectedSql: "WITH daily AS (SELECT sale_date, ROUND(SUM(total), 2) AS daily_total FROM sales GROUP BY sale_date) SELECT sale_date, daily_total, ROUND(SUM(daily_total) OVER (ORDER BY sale_date), 2) AS running_total FROM daily ORDER BY sale_date;"
  },
  {
    id: 126,
    title: "Day-over-Day Sales Change (LAG)",
    sender: "Finance",
    priority: "Medium",
    kind: "query",
    prompt: "Using `LAG(daily_total) OVER (ORDER BY sale_date)`, compare each day's total sales to the previous active sales day. Return `sale_date`, `daily_total`, `prev_total`, and `ROUND(daily_total - prev_total, 2) AS delta`, ordered by `sale_date`.",
    starterSql: "WITH daily AS (\n  SELECT sale_date, ROUND(SUM(total), 2) AS daily_total\n  FROM sales\n  GROUP BY sale_date\n)\nSELECT\n  sale_date,\n  daily_total,\n  LAG(daily_total) OVER (ORDER BY sale_date) AS prev_total,\n  ROUND(daily_total - LAG(daily_total) OVER (ORDER BY sale_date), 2) AS delta\nFROM daily\nORDER BY sale_date;",
    hints: [
      "Slack #finance (Elena): `LAG(col) OVER (ORDER BY sale_date)` peeks at the previous row's value (returning `NULL` on the first row).",
      "Slack #finance (Elena): Subtract `LAG(daily_total)` from `daily_total` and wrap in `ROUND(..., 2)`.",
      "Full query: `WITH daily AS (SELECT sale_date, ROUND(SUM(total), 2) AS daily_total FROM sales GROUP BY sale_date) SELECT sale_date, daily_total, LAG(daily_total) OVER (ORDER BY sale_date) AS prev_total, ROUND(daily_total - LAG(daily_total) OVER (ORDER BY sale_date), 2) AS delta FROM daily ORDER BY sale_date;`"
    ],
    expectedSql: "WITH daily AS (SELECT sale_date, ROUND(SUM(total), 2) AS daily_total FROM sales GROUP BY sale_date) SELECT sale_date, daily_total, LAG(daily_total) OVER (ORDER BY sale_date) AS prev_total, ROUND(daily_total - LAG(daily_total) OVER (ORDER BY sale_date), 2) AS delta FROM daily ORDER BY sale_date;"
  },
  {
    id: 127,
    title: "Co-Purchased Item Pairs (Self-Join)",
    sender: "Marketing",
    priority: "Medium",
    kind: "query",
    prompt: "Find pairs of distinct products bought by the same customer in `orders`! Self-join `orders o1` and `orders o2` on `o1.customer = o2.customer AND o1.item_id < o2.item_id`, join `menu` twice for names, and return `DISTINCT o1.customer`, `m1.name AS item_a`, `m2.name AS item_b`, ordered by `o1.customer, item_a, item_b`.",
    starterSql: "SELECT DISTINCT o1.customer, m1.name AS item_a, m2.name AS item_b\nFROM orders o1\nINNER JOIN orders o2\n  ON o1.customer = o2.customer AND o1.item_id < o2.item_id\nINNER JOIN menu m1 ON m1.id = o1.item_id\nINNER JOIN menu m2 ON m2.id = o2.item_id\nORDER BY o1.customer, item_a, item_b;",
    hints: [
      "Slack #marketing (Priya): Using `o1.item_id < o2.item_id` avoids pairing an item with itself AND avoids duplicate reversed pairs (A,B) vs (B,A).",
      "Slack #marketing (Priya): Join `menu` twice with aliases `m1` and `m2` to get both product names.",
      "Full query: `SELECT DISTINCT o1.customer, m1.name AS item_a, m2.name AS item_b FROM orders o1 INNER JOIN orders o2 ON o1.customer = o2.customer AND o1.item_id < o2.item_id INNER JOIN menu m1 ON m1.id = o1.item_id INNER JOIN menu m2 ON m2.id = o2.item_id ORDER BY o1.customer, item_a, item_b;`"
    ],
    expectedSql: "SELECT DISTINCT o1.customer, m1.name AS item_a, m2.name AS item_b FROM orders o1 INNER JOIN orders o2 ON o1.customer = o2.customer AND o1.item_id < o2.item_id INNER JOIN menu m1 ON m1.id = o1.item_id INNER JOIN menu m2 ON m2.id = o2.item_id ORDER BY o1.customer, item_a, item_b;"
  },
  {
    id: 128,
    title: "Create an Active Menu View (CREATE VIEW)",
    sender: "POS Team",
    priority: "Medium",
    kind: "mutation",
    prompt: "The register app keeps forgetting `WHERE status = 'A'`. Create a reusable view `v_active_menu` exposing `id, name, category, price` from `menu` where `status = 'A'`.",
    starterSql: "CREATE VIEW IF NOT EXISTS v_active_menu AS\nSELECT id, name, category, price\nFROM menu\nWHERE status = 'A';\n\nSELECT * FROM v_active_menu ORDER BY id;",
    hints: [
      "Slack #it-help (Sarah): Views are saved `SELECT` queries — use `CREATE VIEW IF NOT EXISTS v_active_menu AS SELECT ...`.",
      "Slack #it-help (Sarah): Include `id, name, category, price` and `WHERE status = 'A'`.",
      "Full SQL: `CREATE VIEW IF NOT EXISTS v_active_menu AS SELECT id, name, category, price FROM menu WHERE status = 'A';`"
    ],
    verifySql: "SELECT COUNT(*) FROM v_active_menu;",
    expectedRows: [[10]]
  },
  {
    id: 129,
    title: "Index Sales by Date (CREATE INDEX)",
    sender: "DBA / Performance",
    priority: "Medium",
    kind: "mutation",
    prompt: "Date-range reports on `sales` are scanning the whole table. Create an index named `idx_sales_date` on `sales(sale_date)`, then verify it exists in `sqlite_master`.",
    starterSql: "CREATE INDEX IF NOT EXISTS idx_sales_date\nON sales (sale_date);\n\nSELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_sales_date';",
    hints: [
      "Slack #dba (Raj): Syntax is `CREATE INDEX IF NOT EXISTS <index_name> ON <table> (<column>);`.",
      "Slack #dba (Raj): Name it `idx_sales_date` on `sales (sale_date)`.",
      "Full SQL: `CREATE INDEX IF NOT EXISTS idx_sales_date ON sales (sale_date);`"
    ],
    verifySql: "SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'idx_sales_date';",
    expectedRows: [["idx_sales_date", "sales"]]
  },
  {
    id: 130,
    title: "Export Active Menu as JSON (SQLite JSON)",
    sender: "Web Team",
    priority: "High",
    kind: "query",
    prompt: "The website wants a JSON feed straight from SQLite! Use `json_group_array(json_object('id', id, 'name', name, 'price', price))` over active `menu` items (`WHERE status = 'A'`, ordered by `id`) and alias the single column as `menu_json`.",
    starterSql: "SELECT json_group_array(\n  json_object('id', id, 'name', name, 'price', price)\n) AS menu_json\nFROM (\n  SELECT id, name, price FROM menu WHERE status = 'A' ORDER BY id\n);",
    hints: [
      "Slack #web (Dev): `json_object('id', id, 'name', name, 'price', price)` builds one JSON object per row.",
      "Slack #web (Dev): `json_group_array(...)` aggregates all row objects into a single JSON array string.",
      "Full query: `SELECT json_group_array(json_object('id', id, 'name', name, 'price', price)) AS menu_json FROM (SELECT id, name, price FROM menu WHERE status = 'A' ORDER BY id);`"
    ],
    expectedSql: "SELECT json_group_array(json_object('id', id, 'name', name, 'price', price)) AS menu_json FROM (SELECT id, name, price FROM menu WHERE status = 'A' ORDER BY id);"
  }
];
