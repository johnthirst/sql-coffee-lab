// scenarios/birgitta.js - Birgitta Boutique & Apparel (5 starter tickets, #201-#205)

export const birgittaScenario = {
  id: "birgitta",
  name: "Birgitta Boutique",
  tagline: "Retail Inventory, Online Orders & Returns Analytics",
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
  price REAL NOT NULL,
  stock INTEGER NOT NULL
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
INSERT INTO products (sku, name, dept, price, stock) VALUES
  ('BG-101', 'Silk Scarf', 'Accessories', 48.00, 14),
  ('BG-102', 'Wool Coat', 'Outerwear', 189.00, 3),
  ('BG-103', 'Linen Shirt', 'Tops', 64.00, 22),
  ('BG-104', 'Leather Tote', 'Accessories', 145.00, 0),
  ('BG-105', 'Cashmere Sweater', 'Tops', 135.00, 5);

INSERT INTO customers (id, name, tier) VALUES
  (1, 'Elena', 'VIP'),
  (2, 'Marcus', 'Standard'),
  (3, 'Sonia', 'VIP'),
  (4, 'Trevor', 'Standard');

INSERT INTO order_items (customer_id, sku, qty, order_date) VALUES
  (1, 'BG-101', 2, '2026-12-01'),
  (1, 'BG-102', 1, '2026-12-03'),
  (2, 'BG-103', 3, '2026-12-04'),
  (3, 'BG-105', 1, '2026-12-05'),
  (3, 'BG-101', 1, '2026-12-06');

INSERT INTO returns (order_item_id, reason, return_date) VALUES
  (2, 'Size too large', '2026-12-08');
`,
  lessons: [
    {
      id: 201,
      title: "Low-Stock Alert",
      sender: "Birgitta Merchandising",
      priority: "High",
      kind: "query",
      prompt: "Pull `sku`, `name`, and `stock` for all products with `stock <= 5`, ordered by `stock ASC, sku`.",
      starterSql: "SELECT sku, name, stock\nFROM products\nWHERE stock <= 5\nORDER BY stock ASC, sku;",
      hints: [
        "Filter `products` with `WHERE stock <= 5`.",
        "Sort lowest stock first using `ORDER BY stock ASC, sku`.",
        "Full query: `SELECT sku, name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC, sku;`"
      ],
      expectedSql: "SELECT sku, name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC, sku;"
    },
    {
      id: 202,
      title: "VIP Customer Spend",
      sender: "Birgitta CRM",
      priority: "Medium",
      kind: "query",
      prompt: "Calculate gross spend (`ROUND(SUM(oi.qty * p.price), 2) AS total_spend`) for each `'VIP'` customer. Return `c.name` and `total_spend`, ordered by `total_spend DESC, c.name`.",
      starterSql: "SELECT c.name, ROUND(SUM(oi.qty * p.price), 2) AS total_spend\nFROM customers c\nINNER JOIN order_items oi ON oi.customer_id = c.id\nINNER JOIN products p ON p.sku = oi.sku\nWHERE c.tier = 'VIP'\nGROUP BY c.id, c.name\nORDER BY total_spend DESC, c.name;",
      hints: [
        "Join `customers` → `order_items` → `products`.",
        "Filter `WHERE c.tier = 'VIP'` and `GROUP BY c.id, c.name`.",
        "Full query: `SELECT c.name, ROUND(SUM(oi.qty * p.price), 2) AS total_spend FROM customers c INNER JOIN order_items oi ON oi.customer_id = c.id INNER JOIN products p ON p.sku = oi.sku WHERE c.tier = 'VIP' GROUP BY c.id, c.name ORDER BY total_spend DESC, c.name;`"
      ],
      expectedSql: "SELECT c.name, ROUND(SUM(oi.qty * p.price), 2) AS total_spend FROM customers c INNER JOIN order_items oi ON oi.customer_id = c.id INNER JOIN products p ON p.sku = oi.sku WHERE c.tier = 'VIP' GROUP BY c.id, c.name ORDER BY total_spend DESC, c.name;"
    },
    {
      id: 203,
      title: "Returned Orders Report",
      sender: "Customer Service",
      priority: "Medium",
      kind: "query",
      prompt: "List every returned item with `c.name AS customer`, `p.name AS product`, `r.reason`, and `r.return_date`, ordered by `r.return_date`.",
      starterSql: "SELECT c.name AS customer, p.name AS product, r.reason, r.return_date\nFROM returns r\nINNER JOIN order_items oi ON oi.id = r.order_item_id\nINNER JOIN customers c ON c.id = oi.customer_id\nINNER JOIN products p ON p.sku = oi.sku\nORDER BY r.return_date;",
      hints: [
        "Start from `returns r` and join `order_items oi ON oi.id = r.order_item_id`.",
        "Join `customers` and `products` for the human-readable names.",
        "Full query: `SELECT c.name AS customer, p.name AS product, r.reason, r.return_date FROM returns r INNER JOIN order_items oi ON oi.id = r.order_item_id INNER JOIN customers c ON c.id = oi.customer_id INNER JOIN products p ON p.sku = oi.sku ORDER BY r.return_date;`"
      ],
      expectedSql: "SELECT c.name AS customer, p.name AS product, r.reason, r.return_date FROM returns r INNER JOIN order_items oi ON oi.id = r.order_item_id INNER JOIN customers c ON c.id = oi.customer_id INNER JOIN products p ON p.sku = oi.sku ORDER BY r.return_date;"
    },
    {
      id: 204,
      title: "Customers With Zero Orders (Anti-Join)",
      sender: "Marketing",
      priority: "Low",
      kind: "query",
      prompt: "Find customers who have not placed any orders yet (`LEFT JOIN order_items ... WHERE oi.id IS NULL`). Return `c.id, c.name`, ordered by `c.id`.",
      starterSql: "SELECT c.id, c.name\nFROM customers c\nLEFT JOIN order_items oi ON oi.customer_id = c.id\nWHERE oi.id IS NULL\nORDER BY c.id;",
      hints: [
        "Use `LEFT JOIN order_items oi ON oi.customer_id = c.id`.",
        "Keep unmatched customers with `WHERE oi.id IS NULL`.",
        "Full query: `SELECT c.id, c.name FROM customers c LEFT JOIN order_items oi ON oi.customer_id = c.id WHERE oi.id IS NULL ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.id, c.name FROM customers c LEFT JOIN order_items oi ON oi.customer_id = c.id WHERE oi.id IS NULL ORDER BY c.id;"
    },
    {
      id: 205,
      title: "Restock Leather Tote",
      sender: "Warehouse",
      priority: "High",
      kind: "mutation",
      prompt: "A shipment of 15 Leather Totes (`sku = 'BG-104'`) just arrived! Update `products.stock` by adding 15 inside a transaction.",
      starterSql: "BEGIN TRANSACTION;\nUPDATE products SET stock = stock + 15 WHERE sku = 'BG-104';\nCOMMIT;\n\nSELECT sku, name, stock FROM products WHERE sku = 'BG-104';",
      hints: [
        "Use `UPDATE products SET stock = stock + 15 WHERE sku = 'BG-104';`.",
        "Wrap in `BEGIN TRANSACTION; ... COMMIT;`.",
        "Full SQL: `BEGIN TRANSACTION; UPDATE products SET stock = stock + 15 WHERE sku = 'BG-104'; COMMIT;`"
      ],
      verifySql: "SELECT sku, stock FROM products WHERE sku = 'BG-104';",
      expectedRows: [["BG-104", 15]]
    }
  ]
};
