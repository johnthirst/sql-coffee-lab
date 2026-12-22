// scenarios/eyebmmm.js - Eye-B-Mmm Store (IBM i QSYS2 System Objects & SQL Services Lab, #601-#610)
// Mirrors real IBM i QSYS2 views: DATA_AREA_INFO, DATA_QUEUE_INFO, DATA_QUEUE_ENTRIES,
// OBJECT_STATISTICS, USER_INFO, and OUTPUT_QUEUE_ENTRIES.

export const eyebmmmScenario = {
  id: "eyebmmm",
  name: "Eye-B-Mmm Store",
  tagline: "IBM i QSYS2 SQL Services: Data Areas, Data Queues & System Objects",
  dbFile: "eyebmmm-lab.sqlite3",
  translateIbmiSql: true,
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS output_queue_entries;
DROP TABLE IF EXISTS user_info;
DROP TABLE IF EXISTS object_statistics;
DROP TABLE IF EXISTS data_queue_entries;
DROP TABLE IF EXISTS data_queue_info;
DROP TABLE IF EXISTS data_area_info;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS data_area_info (
  data_area_name TEXT NOT NULL,
  data_area_library TEXT NOT NULL,
  data_area_type TEXT NOT NULL,
  length INTEGER NOT NULL,
  decimal_positions INTEGER,
  data_area_value TEXT,
  text_description TEXT,
  PRIMARY KEY (data_area_library, data_area_name)
);
CREATE TABLE IF NOT EXISTS data_queue_info (
  data_queue_name TEXT NOT NULL,
  data_queue_library TEXT NOT NULL,
  data_queue_type TEXT NOT NULL,
  sequence TEXT NOT NULL,
  maximum_message_length INTEGER NOT NULL,
  key_length INTEGER NOT NULL,
  current_messages INTEGER NOT NULL,
  text_description TEXT,
  PRIMARY KEY (data_queue_library, data_queue_name)
);
CREATE TABLE IF NOT EXISTS data_queue_entries (
  data_queue_library TEXT NOT NULL,
  data_queue_name TEXT NOT NULL,
  ordinal_position INTEGER NOT NULL,
  key_data TEXT,
  message_data TEXT NOT NULL,
  enqueue_timestamp TEXT NOT NULL,
  sender_job_name TEXT NOT NULL,
  PRIMARY KEY (data_queue_library, data_queue_name, ordinal_position),
  FOREIGN KEY (data_queue_library, data_queue_name) REFERENCES data_queue_info(data_queue_library, data_queue_name)
);
CREATE TABLE IF NOT EXISTS object_statistics (
  objlib TEXT NOT NULL,
  objname TEXT NOT NULL,
  objtype TEXT NOT NULL,
  objattribute TEXT NOT NULL,
  objsize INTEGER NOT NULL,
  objowner TEXT NOT NULL,
  days_used_count INTEGER NOT NULL,
  last_used_timestamp TEXT,
  objtext TEXT,
  PRIMARY KEY (objlib, objname, objtype)
);
CREATE TABLE IF NOT EXISTS user_info (
  authorization_name TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  user_class_name TEXT NOT NULL,
  special_authorities TEXT NOT NULL,
  set_password_to_expire TEXT NOT NULL,
  days_until_password_expires INTEGER,
  sign_on_attempts_not_valid INTEGER NOT NULL,
  previous_signon TEXT,
  text_description TEXT
);
CREATE TABLE IF NOT EXISTS output_queue_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  output_queue_library TEXT NOT NULL,
  output_queue_name TEXT NOT NULL,
  spooled_file_name TEXT NOT NULL,
  user_name TEXT NOT NULL,
  status TEXT NOT NULL,
  pages INTEGER NOT NULL,
  size_kb INTEGER NOT NULL,
  create_timestamp TEXT NOT NULL
);
`,
  seedSql: `
INSERT INTO data_area_info (data_area_name, data_area_library, data_area_type, length, decimal_positions, data_area_value, text_description) VALUES
  ('STORECONFIG', 'EYEBMMMLIB', '*CHAR', 32, NULL, 'EBM1MIDWEST   085ACTIVE', 'Store code(1-4), Region(5-14), Tax(15-17), Status(18-23)'),
  ('NEXTORDER',   'EYEBMMMLIB', '*DEC',   9,    0, '104825',                  'Next sequential web order number'),
  ('NIGHTBATCH',  'EYEBMMMLIB', '*LGL',   1, NULL, '1',                       '1 = Nightly batch window active'),
  ('ENVBANNER',   'EYEBMMMLIB', '*CHAR', 40, NULL, 'PROD-PUB400-V7R5M0',      'Environment banner for 5250 menus'),
  ('TAXRATE',     'EYEBMMMLIB', '*DEC',   5,    3, '0.085',                   'Default store sales tax rate'),
  ('*LDA',        'QTEMP',      '*CHAR', 1024, NULL, 'JOB88412  BBDJOHN   20261220', 'Job Local Data Area');

INSERT INTO data_queue_info (data_queue_name, data_queue_library, data_queue_type, sequence, maximum_message_length, key_length, current_messages, text_description) VALUES
  ('ORDERQ',   'EYEBMMMLIB', '*STD', 'KEYED', 256, 10, 3, 'Incoming e-commerce order queue'),
  ('AUDITQ',   'EYEBMMMLIB', '*STD', 'FIFO',  128,  0, 2, 'Security and price-change audit events'),
  ('PRINTERQ', 'EYEBMMMLIB', '*STD', 'FIFO',   64,  0, 0, 'Warehouse label printer notifications');

INSERT INTO data_queue_entries (data_queue_library, data_queue_name, ordinal_position, key_data, message_data, enqueue_timestamp, sender_job_name) VALUES
  ('EYEBMMMLIB', 'ORDERQ', 1, 'VIP-000101', 'ORD=104821;CUST=GRACE;AMT=499.95', '2026-12-20 08:12:04', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'ORDERQ', 2, 'STD-000102', 'ORD=104822;CUST=LARRY;AMT=42.50',  '2026-12-20 08:14:19', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'ORDERQ', 3, 'VIP-000103', 'ORD=104823;CUST=SONIA;AMT=1250.00','2026-12-20 08:19:51', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'AUDITQ', 1, NULL,         'PRICE_UPD SKU=EBM-5250 BY=BBDJOHN','2026-12-20 07:55:00', '341190/BBDJOHN/QPADEV0001'),
  ('EYEBMMMLIB', 'AUDITQ', 2, NULL,         'DTAARA_CHG NEXTORDER BY=NIGHTJOB', '2026-12-20 08:00:02', '341198/QPGMR/NIGHTBATCH');

INSERT INTO object_statistics (objlib, objname, objtype, objattribute, objsize, objowner, days_used_count, last_used_timestamp, objtext) VALUES
  ('EYEBMMMLIB', 'ORDPROC',     '*PGM',    'SQLRPGLE',  315392, 'BBDJOHN', 142, '2026-12-20 08:15:00', 'Order processing main program'),
  ('EYEBMMMLIB', 'WASMQSQ',     '*PGM',    '',           53248, 'BBDJOHN',   7, '2026-12-20 08:10:00', 'Pure OPM MI DB2 query program'),
  ('EYEBMMMLIB', 'TUCUST',      '*FILE',   'PF',        655360, 'BBDJOHN', 210, '2026-12-20 08:19:00', 'Customer master physical file'),
  ('EYEBMMMLIB', 'OLDARCHIVE',  '*SAVF',   'SAVF',     2457600, 'QPGMR',     0, NULL,                  '2024 backup save file - unused'),
  ('EYEBMMMLIB', 'LEGACYRPT',   '*PGM',    'RPG',        98304, 'QPGMR',     0, NULL,                  'Retired RPG III report'),
  ('EYEBMMMLIB', 'STORECONFIG', '*DTAARA', '',            8192, 'BBDJOHN', 198, '2026-12-20 08:12:00', 'Store configuration data area'),
  ('EYEBMMMLIB', 'ORDERQ',      '*DTAQ',   '',           16384, 'BBDJOHN', 180, '2026-12-20 08:19:51', 'Order processing data queue');

INSERT INTO user_info (authorization_name, status, user_class_name, special_authorities, set_password_to_expire, days_until_password_expires, sign_on_attempts_not_valid, previous_signon, text_description) VALUES
  ('QSECOFR',  '*ENABLED',  '*SECOFR', '*ALLOBJ *AUDIT *IOSYSCFG *JOBCTL *SAVSYS *SECADM *SERVICE *SPLCTL', '*NO',  NULL, 0, '2026-12-19 18:00:00', 'Security Officer'),
  ('BBDJOHN',  '*ENABLED',  '*PGMR',   '*JOBCTL *SPLCTL',                                                   '*NO',    42, 0, '2026-12-20 08:05:00', 'Lead IBM i Developer'),
  ('NIGHTJOB', '*ENABLED',  '*USER',   '*JOBCTL',                                                           '*NO',  NULL, 0, '2026-12-20 02:00:00', 'Automated Batch Runner'),
  ('OLDADMIN', '*DISABLED', '*SECOFR', '*ALLOBJ *SECADM',                                                   '*YES',  -30, 5, '2025-11-02 14:22:10', 'Former Contractor Admin'),
  ('INTERN01', '*DISABLED', '*USER',   '*NONE',                                                             '*NO',   -12, 3, '2026-08-15 16:40:00', 'Summer Intern Profile'),
  ('DEVOPS01', '*ENABLED',  '*PGMR',   '*ALLOBJ *JOBCTL',                                                   '*NO',    18, 0, '2026-12-20 07:45:00', 'CI/CD Deployment Profile'),
  ('CLERK01',  '*ENABLED',  '*USER',   '*NONE',                                                             '*YES',    0, 1, '2026-12-10 09:15:00', 'Front Counter Clerk - Forced Expire'),
  ('TEMP99',   '*ENABLED',  '*USER',   '*NONE',                                                             '*NO',    -5, 2, '2026-11-28 13:20:00', 'Seasonal Temp - Password Expired');

INSERT INTO output_queue_entries (output_queue_library, output_queue_name, spooled_file_name, user_name, status, pages, size_kb, create_timestamp) VALUES
  ('QUSRSYS',    'QPRINT',   'QPJOBLOG',  'NIGHTJOB', 'RDY',   18,   64, '2026-12-20 02:05:11'),
  ('QUSRSYS',    'QPRINT',   'INVFULL',   'BBDJOHN',  'RDY',  842, 4210, '2026-12-19 23:10:00'),
  ('EYEBMMMLIB', 'HOLDQ',    'GLDETAIL',  'NIGHTJOB', 'HLD', 1240, 6180, '2026-12-18 03:00:45'),
  ('EYEBMMMLIB', 'HOLDQ',    'ERRDUMP',   'OLDADMIN', 'HLD',   95,  320, '2026-12-10 11:12:30'),
  ('QUSRSYS',    'QEZDEBUG', 'QPPGMDMP',  'BBDJOHN',  'SAV',   44,  190, '2026-12-20 06:30:00');
`,
  lessons: [
    {
      id: 601,
      title: "Query *CHAR Data Areas (QSYS2.DATA_AREA_INFO)",
      sender: "IBM i Ops",
      priority: "High",
      kind: "query",
      prompt: "Query `QSYS2.DATA_AREA_INFO` for all `*CHAR` data areas in library `'EYEBMMMLIB'`. Return `DATA_AREA_NAME, DATA_AREA_TYPE, LENGTH, DATA_AREA_VALUE`, ordered by `DATA_AREA_NAME`.",
      starterSql: "-- TODO: Filter QSYS2.DATA_AREA_INFO by library 'EYEBMMMLIB' and type '*CHAR'\nSELECT DATA_AREA_NAME, DATA_AREA_TYPE, LENGTH, DATA_AREA_VALUE\nFROM QSYS2.DATA_AREA_INFO\nORDER BY DATA_AREA_NAME;",
      hints: [
        "Filter with `WHERE DATA_AREA_LIBRARY = 'EYEBMMMLIB' AND DATA_AREA_TYPE = '*CHAR'`.",
        "This exact query runs unchanged on a real IBM i (like PUB400)!",
        "Full query: `SELECT DATA_AREA_NAME, DATA_AREA_TYPE, LENGTH, DATA_AREA_VALUE FROM QSYS2.DATA_AREA_INFO WHERE DATA_AREA_LIBRARY = 'EYEBMMMLIB' AND DATA_AREA_TYPE = '*CHAR' ORDER BY DATA_AREA_NAME;`"
      ],
      expectedSql: "SELECT DATA_AREA_NAME, DATA_AREA_TYPE, LENGTH, DATA_AREA_VALUE FROM QSYS2.DATA_AREA_INFO WHERE DATA_AREA_LIBRARY = 'EYEBMMMLIB' AND DATA_AREA_TYPE = '*CHAR' ORDER BY DATA_AREA_NAME;"
    },
    {
      id: 602,
      title: "Slice Fixed-Position Fields From a Data Area",
      sender: "ERP Configuration",
      priority: "High",
      kind: "query",
      prompt: "Classic IBM i pattern: `'STORECONFIG'` in `'EYEBMMMLIB'` packs fixed-position fields into `data_area_value` — pos 1–4 = `store_code`, pos 5–14 = `region` (trimmed), pos 15–17 = `tax_pct` (3 digits with 1 implied decimal, e.g. `'085'` -> `8.5`). Extract `store_code`, `region`, and `tax_pct`.",
      starterSql: "-- TODO: Use SUBSTR() + TRIM() + CAST(... AS REAL) / 10.0 on STORECONFIG\nSELECT data_area_name, data_area_value\nFROM data_area_info\nWHERE data_area_name = 'STORECONFIG';",
      hints: [
        "Use `SUBSTR(data_area_value, 1, 4) AS store_code` and `TRIM(SUBSTR(data_area_value, 5, 10)) AS region`.",
        "Parse the implied decimal with `ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct`.",
        "Full query: `SELECT SUBSTR(data_area_value, 1, 4) AS store_code, TRIM(SUBSTR(data_area_value, 5, 10)) AS region, ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct FROM data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_name = 'STORECONFIG';`"
      ],
      expectedSql: "SELECT SUBSTR(data_area_value, 1, 4) AS store_code, TRIM(SUBSTR(data_area_value, 5, 10)) AS region, ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct FROM data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_name = 'STORECONFIG';"
    },
    {
      id: 603,
      title: "Inspect *DEC, *LGL & *LDA Data Areas",
      sender: "Batch Control",
      priority: "Medium",
      kind: "query",
      prompt: "Find all non-character data areas (`data_area_type IN ('*DEC', '*LGL')`) **or** the Local Data Area (`data_area_name = '*LDA'`). Return `data_area_name, data_area_library, data_area_type, data_area_value`, ordered by `data_area_name`.",
      starterSql: "-- TODO: Filter for *DEC, *LGL, or *LDA\nSELECT data_area_name, data_area_library, data_area_type, data_area_value\nFROM data_area_info\nORDER BY data_area_name;",
      hints: [
        "Use `WHERE data_area_type IN ('*DEC', '*LGL') OR data_area_name = '*LDA'`.",
        "On IBM i, `TABLE(QSYS2.DATA_AREA_INFO(DATA_AREA_NAME => '*LDA'))` reads the job's Local Data Area directly.",
        "Full query: `SELECT data_area_name, data_area_library, data_area_type, data_area_value FROM data_area_info WHERE data_area_type IN ('*DEC', '*LGL') OR data_area_name = '*LDA' ORDER BY data_area_name;`"
      ],
      expectedSql: "SELECT data_area_name, data_area_library, data_area_type, data_area_value FROM data_area_info WHERE data_area_type IN ('*DEC', '*LGL') OR data_area_name = '*LDA' ORDER BY data_area_name;"
    },
    {
      id: 604,
      title: "Data Queue Backlog Audit (QSYS2.DATA_QUEUE_INFO)",
      sender: "Middleware Team",
      priority: "High",
      kind: "query",
      prompt: "Query `QSYS2.DATA_QUEUE_INFO` for queues with pending messages (`CURRENT_MESSAGES > 0`). Return `DATA_QUEUE_NAME, DATA_QUEUE_LIBRARY, SEQUENCE, CURRENT_MESSAGES, MAXIMUM_MESSAGE_LENGTH`, ordered by `CURRENT_MESSAGES DESC, DATA_QUEUE_NAME`.",
      starterSql: "-- TODO: Filter QSYS2.DATA_QUEUE_INFO where CURRENT_MESSAGES > 0\nSELECT DATA_QUEUE_NAME, DATA_QUEUE_LIBRARY, SEQUENCE, CURRENT_MESSAGES, MAXIMUM_MESSAGE_LENGTH\nFROM QSYS2.DATA_QUEUE_INFO\nORDER BY DATA_QUEUE_NAME;",
      hints: [
        "Add `WHERE CURRENT_MESSAGES > 0`.",
        "Sort busiest queues first with `ORDER BY CURRENT_MESSAGES DESC, DATA_QUEUE_NAME`.",
        "Full query: `SELECT DATA_QUEUE_NAME, DATA_QUEUE_LIBRARY, SEQUENCE, CURRENT_MESSAGES, MAXIMUM_MESSAGE_LENGTH FROM QSYS2.DATA_QUEUE_INFO WHERE CURRENT_MESSAGES > 0 ORDER BY CURRENT_MESSAGES DESC, DATA_QUEUE_NAME;`"
      ],
      expectedSql: "SELECT DATA_QUEUE_NAME, DATA_QUEUE_LIBRARY, SEQUENCE, CURRENT_MESSAGES, MAXIMUM_MESSAGE_LENGTH FROM QSYS2.DATA_QUEUE_INFO WHERE CURRENT_MESSAGES > 0 ORDER BY CURRENT_MESSAGES DESC, DATA_QUEUE_NAME;"
    },
    {
      id: 605,
      title: "Peek VIP Messages (TABLE(QSYS2.DATA_QUEUE_ENTRIES))",
      sender: "E-Commerce Ops",
      priority: "High",
      kind: "query",
      prompt: "Use IBM i's `TABLE(QSYS2.DATA_QUEUE_ENTRIES(DATA_QUEUE => 'ORDERQ', DATA_QUEUE_LIBRARY => 'EYEBMMMLIB'))` to non-destructively peek messages whose `KEY_DATA` starts with `'VIP'`. Return `ORDINAL_POSITION, KEY_DATA, MESSAGE_DATA, ENQUEUE_TIMESTAMP`, ordered by `ORDINAL_POSITION`.",
      starterSql: "-- TODO: Add WHERE KEY_DATA LIKE 'VIP%' using TABLE(QSYS2.DATA_QUEUE_ENTRIES(...))\nSELECT ORDINAL_POSITION, KEY_DATA, MESSAGE_DATA, ENQUEUE_TIMESTAMP\nFROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(\n    DATA_QUEUE         => 'ORDERQ',\n    DATA_QUEUE_LIBRARY => 'EYEBMMMLIB'\n))\nORDER BY ORDINAL_POSITION;",
      hints: [
        "Use `FROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(DATA_QUEUE => 'ORDERQ', DATA_QUEUE_LIBRARY => 'EYEBMMMLIB'))`.",
        "Filter with `WHERE KEY_DATA LIKE 'VIP%'` and `ORDER BY ORDINAL_POSITION`.",
        "Full query: `SELECT ORDINAL_POSITION, KEY_DATA, MESSAGE_DATA, ENQUEUE_TIMESTAMP FROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(DATA_QUEUE => 'ORDERQ', DATA_QUEUE_LIBRARY => 'EYEBMMMLIB')) WHERE KEY_DATA LIKE 'VIP%' ORDER BY ORDINAL_POSITION;`"
      ],
      expectedSql: "SELECT ORDINAL_POSITION, KEY_DATA, MESSAGE_DATA, ENQUEUE_TIMESTAMP FROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(DATA_QUEUE => 'ORDERQ', DATA_QUEUE_LIBRARY => 'EYEBMMMLIB')) WHERE KEY_DATA LIKE 'VIP%' ORDER BY ORDINAL_POSITION;"
    },
    {
      id: 606,
      title: "Reconcile Data Queue Header vs. Entries",
      sender: "Middleware Team",
      priority: "Medium",
      kind: "query",
      prompt: "Join `data_queue_info q` with `data_queue_entries e` using a `LEFT JOIN` so empty queues like `'PRINTERQ'` still appear! Return `q.data_queue_name`, `q.sequence`, `q.current_messages`, and `COUNT(e.ordinal_position) AS entries_found`, ordered by `q.data_queue_name`.",
      starterSql: "-- TODO: LEFT JOIN data_queue_info to data_queue_entries on library + queue name\nSELECT q.data_queue_name, q.sequence, q.current_messages\nFROM data_queue_info q\nORDER BY q.data_queue_name;",
      hints: [
        "Join on both keys: `LEFT JOIN data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name`.",
        "Count non-null entries with `COUNT(e.ordinal_position) AS entries_found` (not `COUNT(*)`!).",
        "Full query: `SELECT q.data_queue_name, q.sequence, q.current_messages, COUNT(e.ordinal_position) AS entries_found FROM data_queue_info q LEFT JOIN data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name GROUP BY q.data_queue_library, q.data_queue_name, q.sequence, q.current_messages ORDER BY q.data_queue_name;`"
      ],
      expectedSql: "SELECT q.data_queue_name, q.sequence, q.current_messages, COUNT(e.ordinal_position) AS entries_found FROM data_queue_info q LEFT JOIN data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name GROUP BY q.data_queue_library, q.data_queue_name, q.sequence, q.current_messages ORDER BY q.data_queue_name;"
    },
    {
      id: 607,
      title: "Audit Unused or Large Objects (OBJECT_STATISTICS)",
      sender: "Storage Admin",
      priority: "High",
      kind: "query",
      prompt: "Audit `object_statistics` (mirrors `QSYS2.OBJECT_STATISTICS`) for library `'EYEBMMMLIB'`: find objects that have **never been used** (`days_used_count = 0`) OR are at least 500,000 bytes (`objsize >= 500000`). Return `objname, objtype, objattribute, objsize, days_used_count`, ordered by `objsize DESC, objname`.",
      starterSql: "-- TODO: Watch AND/OR parentheses when filtering objlib = 'EYEBMMMLIB'\nSELECT objname, objtype, objattribute, objsize, days_used_count\nFROM object_statistics\nORDER BY objsize DESC, objname;",
      hints: [
        "Wrap the `OR` condition in parentheses: `WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000)`.",
        "Order by `objsize DESC, objname`.",
        "Full query: `SELECT objname, objtype, objattribute, objsize, days_used_count FROM object_statistics WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000) ORDER BY objsize DESC, objname;`"
      ],
      expectedSql: "SELECT objname, objtype, objattribute, objsize, days_used_count FROM object_statistics WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000) ORDER BY objsize DESC, objname;"
    },
    {
      id: 608,
      title: "Disk Usage Summary by IBM i Object Type",
      sender: "Storage Admin",
      priority: "Medium",
      kind: "query",
      prompt: "Summarize `object_statistics` in `'EYEBMMMLIB'` grouped by `objtype` (`*PGM`, `*FILE`, `*SAVF`, `*DTAARA`, `*DTAQ`). Return `objtype`, `COUNT(*) AS obj_count`, and `ROUND(SUM(objsize) / 1024.0, 1) AS total_kb`, ordered by `total_kb DESC, objtype`.",
      starterSql: "-- TODO: GROUP BY objtype and convert bytes to KB (/ 1024.0)\nSELECT objtype\nFROM object_statistics\nWHERE objlib = 'EYEBMMMLIB'\nGROUP BY objtype;",
      hints: [
        "Divide `SUM(objsize)` by `1024.0` (floating point) and wrap in `ROUND(..., 1)`.",
        "Order by `total_kb DESC, objtype`.",
        "Full query: `SELECT objtype, COUNT(*) AS obj_count, ROUND(SUM(objsize) / 1024.0, 1) AS total_kb FROM object_statistics WHERE objlib = 'EYEBMMMLIB' GROUP BY objtype ORDER BY total_kb DESC, objtype;`"
      ],
      expectedSql: "SELECT objtype, COUNT(*) AS obj_count, ROUND(SUM(objsize) / 1024.0, 1) AS total_kb FROM object_statistics WHERE objlib = 'EYEBMMMLIB' GROUP BY objtype ORDER BY total_kb DESC, objtype;"
    },
    {
      id: 609,
      title: "Security Audit: Disabled or *ALLOBJ Profiles (USER_INFO)",
      sender: "Security Officer",
      priority: "High",
      kind: "query",
      prompt: "Audit `user_info` (mirrors `QSYS2.USER_INFO`): return every profile that is either `status = '*DISABLED'` OR has `'*ALLOBJ'` in `special_authorities`. Return `authorization_name, status, user_class_name, special_authorities`, ordered by `authorization_name`.",
      starterSql: "-- TODO: Find *DISABLED profiles or anyone with *ALLOBJ authority\nSELECT authorization_name, status, user_class_name, special_authorities\nFROM user_info\nORDER BY authorization_name;",
      hints: [
        "Use `WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%'`.",
        "Sort alphabetically by `authorization_name`.",
        "Full query: `SELECT authorization_name, status, user_class_name, special_authorities FROM user_info WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%' ORDER BY authorization_name;`"
      ],
      expectedSql: "SELECT authorization_name, status, user_class_name, special_authorities FROM user_info WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%' ORDER BY authorization_name;"
    },
    {
      id: 610,
      title: "Spool File Cleanup (OUTPUT_QUEUE_ENTRIES)",
      sender: "System Operations",
      priority: "Medium",
      kind: "query",
      prompt: "Audit `output_queue_entries` (mirrors `QSYS2.OUTPUT_QUEUE_ENTRIES_BASIC`): find all spool files that are held (`status = 'HLD'`) OR have 500+ pages (`pages >= 500`). Return `output_queue_name, spooled_file_name, user_name, status, pages`, ordered by `pages DESC, spooled_file_name`.",
      starterSql: "-- TODO: Filter for status = 'HLD' or pages >= 500\nSELECT output_queue_name, spooled_file_name, user_name, status, pages\nFROM output_queue_entries\nORDER BY pages DESC, spooled_file_name;",
      hints: [
        "Use `WHERE status = 'HLD' OR pages >= 500`.",
        "Sort largest spool files first with `ORDER BY pages DESC, spooled_file_name`.",
        "Full query: `SELECT output_queue_name, spooled_file_name, user_name, status, pages FROM output_queue_entries WHERE status = 'HLD' OR pages >= 500 ORDER BY pages DESC, spooled_file_name;`"
      ],
      expectedSql: "SELECT output_queue_name, spooled_file_name, user_name, status, pages FROM output_queue_entries WHERE status = 'HLD' OR pages >= 500 ORDER BY pages DESC, spooled_file_name;"
    },
    {
      id: 611,
      title: "User Profiles: Enabled, Disabled & Expired",
      sender: "Security Officer",
      priority: "High",
      kind: "query",
      prompt: "Classify every profile in `user_info` into `account_state` using `CASE`: `status = '*DISABLED'` -> `'Disabled'`, `set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0` -> `'Expired Password'`, else `'Enabled'`. Return `authorization_name, status, set_password_to_expire, days_until_password_expires, account_state`, ordered by `account_state, authorization_name`.",
      starterSql: "-- TODO: Watch out for NULL days_until_password_expires (*NOMAX) using COALESCE(..., 999)\nSELECT authorization_name, status, set_password_to_expire, days_until_password_expires\nFROM user_info\nORDER BY authorization_name;",
      hints: [
        "Check `status = '*DISABLED'` first so disabled profiles aren't labeled `'Expired Password'`.",
        "Use `COALESCE(days_until_password_expires, 999) <= 0` so `*NOMAX` (`NULL`) passwords stay `'Enabled'`.",
        "Full query: `SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state FROM user_info ORDER BY account_state, authorization_name;`"
      ],
      expectedSql: "SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state FROM user_info ORDER BY account_state, authorization_name;"
    },
    {
      id: 612,
      title: "User Profile Health Summary (Count by State)",
      sender: "Security Officer",
      priority: "Medium",
      kind: "query",
      prompt: "Summarize `user_info` by `account_state` (`'Disabled'`, `'Expired Password'`, `'Enabled'` using the same rules as #611). Return `account_state` and `COUNT(*) AS profile_count`, ordered by `profile_count DESC, account_state`.",
      starterSql: "-- TODO: Group profiles by account_state and count each bucket\nSELECT status, COUNT(*) AS profile_count\nFROM user_info\nGROUP BY status;",
      hints: [
        "Reuse the `CASE` expression from #611 (or wrap it in a CTE) and `GROUP BY account_state`.",
        "Order by `profile_count DESC, account_state`.",
        "Full query: `SELECT CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state, COUNT(*) AS profile_count FROM user_info GROUP BY account_state ORDER BY profile_count DESC, account_state;`"
      ],
      expectedSql: "SELECT CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state, COUNT(*) AS profile_count FROM user_info GROUP BY account_state ORDER BY profile_count DESC, account_state;"
    }
  ]
};
