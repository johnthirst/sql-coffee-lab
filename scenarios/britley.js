// scenarios/britley.js - Britley Logistics & Fleet (5 starter tickets, #301-#305)

export const britleyScenario = {
  id: "britley",
  name: "Britley Logistics",
  tagline: "Fleet Dispatch, On-Time Delivery & Freight Miles",
  dbFile: "britley-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS deliveries;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS trucks;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS trucks (
  truck_id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS drivers (
  driver_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  hub TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id INTEGER NOT NULL,
  truck_id TEXT NOT NULL,
  miles INTEGER NOT NULL,
  on_time INTEGER NOT NULL,
  deliv_date TEXT NOT NULL,
  FOREIGN KEY (driver_id) REFERENCES drivers(driver_id),
  FOREIGN KEY (truck_id) REFERENCES trucks(truck_id)
);
`,
  seedSql: `
INSERT INTO trucks (truck_id, model, active) VALUES
  ('TRK-01', 'Freightliner Cascadia', 1),
  ('TRK-02', 'Volvo VNL', 1),
  ('TRK-03', 'Kenworth T680', 0);

INSERT INTO drivers (driver_id, name, hub) VALUES
  (1, 'Dana', 'Chicago'),
  (2, 'Carlos', 'Dallas'),
  (3, 'Priya', 'Chicago'),
  (4, 'Owen', 'Atlanta');

INSERT INTO deliveries (driver_id, truck_id, miles, on_time, deliv_date) VALUES
  (1, 'TRK-01', 420, 1, '2026-12-01'),
  (1, 'TRK-01', 310, 1, '2026-12-03'),
  (2, 'TRK-02', 580, 0, '2026-12-02'),
  (2, 'TRK-02', 290, 1, '2026-12-04'),
  (3, 'TRK-01', 510, 1, '2026-12-05');
`,
  lessons: [
    {
      id: 301,
      title: "Active Fleet Roster",
      sender: "Dispatch",
      priority: "Low",
      kind: "query",
      prompt: "List `truck_id` and `model` for all active trucks (`active = 1`), ordered by `truck_id`.",
      starterSql: "SELECT truck_id, model\nFROM trucks\nWHERE active = 1\nORDER BY truck_id;",
      hints: [
        "Filter `trucks` with `WHERE active = 1`.",
        "Order by `truck_id`.",
        "Full query: `SELECT truck_id, model FROM trucks WHERE active = 1 ORDER BY truck_id;`"
      ],
      expectedSql: "SELECT truck_id, model FROM trucks WHERE active = 1 ORDER BY truck_id;"
    },
    {
      id: 302,
      title: "Driver Total Miles",
      sender: "Operations",
      priority: "Medium",
      kind: "query",
      prompt: "Show every driver's `name`, `hub`, and `COALESCE(SUM(d.miles), 0) AS total_miles` (keep drivers with 0 deliveries!), ordered by `total_miles DESC, name`.",
      starterSql: "SELECT dr.name, dr.hub, COALESCE(SUM(d.miles), 0) AS total_miles\nFROM drivers dr\nLEFT JOIN deliveries d ON d.driver_id = dr.driver_id\nGROUP BY dr.driver_id, dr.name, dr.hub\nORDER BY total_miles DESC, dr.name;",
      hints: [
        "Use `LEFT JOIN deliveries` so Owen (0 deliveries) stays in the report.",
        "Wrap `SUM(d.miles)` in `COALESCE(..., 0)`.",
        "Full query: `SELECT dr.name, dr.hub, COALESCE(SUM(d.miles), 0) AS total_miles FROM drivers dr LEFT JOIN deliveries d ON d.driver_id = dr.driver_id GROUP BY dr.driver_id, dr.name, dr.hub ORDER BY total_miles DESC, dr.name;`"
      ],
      expectedSql: "SELECT dr.name, dr.hub, COALESCE(SUM(d.miles), 0) AS total_miles FROM drivers dr LEFT JOIN deliveries d ON d.driver_id = dr.driver_id GROUP BY dr.driver_id, dr.name, dr.hub ORDER BY total_miles DESC, dr.name;"
    },
    {
      id: 303,
      title: "On-Time Rate by Hub",
      sender: "VP Logistics",
      priority: "High",
      kind: "query",
      prompt: "Compute `ROUND(100.0 * AVG(d.on_time), 1) AS on_time_pct` per `dr.hub` across completed `deliveries`, ordered by `on_time_pct DESC, dr.hub`.",
      starterSql: "SELECT dr.hub, COUNT(*) AS trips, ROUND(100.0 * AVG(d.on_time), 1) AS on_time_pct\nFROM deliveries d\nINNER JOIN drivers dr ON dr.driver_id = d.driver_id\nGROUP BY dr.hub\nORDER BY on_time_pct DESC, dr.hub;",
      hints: [
        "Since `on_time` is `0` or `1`, `100.0 * AVG(d.on_time)` gives the exact on-time percentage!",
        "Group by `dr.hub` and round to 1 decimal place.",
        "Full query: `SELECT dr.hub, COUNT(*) AS trips, ROUND(100.0 * AVG(d.on_time), 1) AS on_time_pct FROM deliveries d INNER JOIN drivers dr ON dr.driver_id = d.driver_id GROUP BY dr.hub ORDER BY on_time_pct DESC, dr.hub;`"
      ],
      expectedSql: "SELECT dr.hub, COUNT(*) AS trips, ROUND(100.0 * AVG(d.on_time), 1) AS on_time_pct FROM deliveries d INNER JOIN drivers dr ON dr.driver_id = d.driver_id GROUP BY dr.hub ORDER BY on_time_pct DESC, dr.hub;"
    },
    {
      id: 304,
      title: "Late Delivery Audit",
      sender: "QA",
      priority: "Medium",
      kind: "query",
      prompt: "Pull all late deliveries (`d.on_time = 0`) with `d.id`, `dr.name AS driver`, `d.truck_id`, `d.miles`, and `d.deliv_date`, ordered by `d.deliv_date`.",
      starterSql: "SELECT d.id, dr.name AS driver, d.truck_id, d.miles, d.deliv_date\nFROM deliveries d\nINNER JOIN drivers dr ON dr.driver_id = d.driver_id\nWHERE d.on_time = 0\nORDER BY d.deliv_date;",
      hints: [
        "Join `deliveries d` to `drivers dr` and filter `WHERE d.on_time = 0`.",
        "Order by `d.deliv_date`.",
        "Full query: `SELECT d.id, dr.name AS driver, d.truck_id, d.miles, d.deliv_date FROM deliveries d INNER JOIN drivers dr ON dr.driver_id = d.driver_id WHERE d.on_time = 0 ORDER BY d.deliv_date;`"
      ],
      expectedSql: "SELECT d.id, dr.name AS driver, d.truck_id, d.miles, d.deliv_date FROM deliveries d INNER JOIN drivers dr ON dr.driver_id = d.driver_id WHERE d.on_time = 0 ORDER BY d.deliv_date;"
    },
    {
      id: 305,
      title: "Return TRK-03 to Active Service",
      sender: "Maintenance",
      priority: "High",
      kind: "mutation",
      prompt: "Kenworth T680 (`TRK-03`) passed inspection! Set `active = 1` on `TRK-03` in `trucks`.",
      starterSql: "UPDATE trucks SET active = 1 WHERE truck_id = 'TRK-03';\n\nSELECT * FROM trucks ORDER BY truck_id;",
      hints: [
        "Run `UPDATE trucks SET active = 1 WHERE truck_id = 'TRK-03';`.",
        "Verify all 3 trucks now have `active = 1`.",
        "Full SQL: `UPDATE trucks SET active = 1 WHERE truck_id = 'TRK-03';`"
      ],
      verifySql: "SELECT truck_id, active FROM trucks WHERE truck_id = 'TRK-03';",
      expectedRows: [["TRK-03", 1]]
    }
  ]
};
