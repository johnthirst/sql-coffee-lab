// scenarios/coffee.js - John's Coffee Company (30 tickets, #101-#130)
import { LESSONS } from "../lessons.js";
import { SCHEMA_SQL, DROP_SQL, SEED_SQL } from "../app.js";

export const coffeeScenario = {
  id: "coffee",
  name: "John's Coffee Company",
  tagline: "Day 1–4 in IT: POS, Menu, Sales Tax, Bonuses & Analytics",
  dbFile: "johns-coffee-lab.sqlite3",
  hasRandomSales: true,
  hasCsvStaging: true,
  hasMenuExport: true,
  schemaSql: SCHEMA_SQL,
  dropSql: DROP_SQL,
  seedSql: SEED_SQL,
  lessons: LESSONS,
};
