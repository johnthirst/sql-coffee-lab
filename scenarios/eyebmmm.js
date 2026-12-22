// scenarios/eyebmmm.js - Eye-B-Mmm Store (IBM i QSYS2 System Objects & SQL Services Lab, #601-#612)
// Uses qsys2_* table names in SQLite (with comments showing the exact real IBM i QSYS2. syntax;
// real QSYS2.* and TABLE(QSYS2.*) queries also work via translateIbmiSql in app.js).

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
DROP TABLE IF EXISTS qsys2_job_info;
DROP TABLE IF EXISTS systools_group_ptf_currency;
DROP TABLE IF EXISTS qsys2_output_queue_entries;
DROP TABLE IF EXISTS qsys2_user_info;
DROP TABLE IF EXISTS qsys2_object_statistics;
DROP TABLE IF EXISTS qsys2_data_queue_entries;
DROP TABLE IF EXISTS qsys2_data_queue_info;
DROP TABLE IF EXISTS qsys2_data_area_info;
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
CREATE TABLE IF NOT EXISTS qsys2_data_area_info (
  data_area_name TEXT NOT NULL,
  data_area_library TEXT NOT NULL,
  data_area_type TEXT NOT NULL,
  length INTEGER NOT NULL,
  decimal_positions INTEGER,
  data_area_value TEXT,
  text_description TEXT,
  PRIMARY KEY (data_area_library, data_area_name)
);
CREATE TABLE IF NOT EXISTS qsys2_data_queue_info (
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
CREATE TABLE IF NOT EXISTS qsys2_data_queue_entries (
  data_queue_library TEXT NOT NULL,
  data_queue_name TEXT NOT NULL,
  ordinal_position INTEGER NOT NULL,
  key_data TEXT,
  message_data TEXT NOT NULL,
  message_enqueue_timestamp TEXT NOT NULL,
  sender_job_name TEXT NOT NULL,
  PRIMARY KEY (data_queue_library, data_queue_name, ordinal_position),
  FOREIGN KEY (data_queue_library, data_queue_name) REFERENCES qsys2_data_queue_info(data_queue_library, data_queue_name)
);
CREATE TABLE IF NOT EXISTS qsys2_object_statistics (
  objlib TEXT NOT NULL,
  objname TEXT NOT NULL,
  objtype TEXT NOT NULL,
  objattribute TEXT NOT NULL,
  objsize INTEGER NOT NULL,
  objowner TEXT NOT NULL,
  days_used_count INTEGER NOT NULL,
  last_used_timestamp TEXT,
  save_timestamp TEXT,
  objtext TEXT,
  PRIMARY KEY (objlib, objname, objtype)
);
CREATE TABLE IF NOT EXISTS qsys2_user_info (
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
CREATE TABLE IF NOT EXISTS qsys2_output_queue_entries (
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
CREATE TABLE IF NOT EXISTS systools_group_ptf_currency (
  ptf_group_id TEXT PRIMARY KEY,
  ptf_group_title TEXT NOT NULL,
  ptf_group_level_installed INTEGER NOT NULL,
  ptf_group_level_available INTEGER NOT NULL,
  ptf_group_currency TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS qsys2_job_info (
  job_name TEXT PRIMARY KEY,
  job_user TEXT NOT NULL,
  job_status TEXT NOT NULL,
  job_type TEXT NOT NULL,
  subsystem TEXT NOT NULL,
  job_entered_system_time TEXT NOT NULL
);
`,
  seedSql: `
INSERT INTO qsys2_data_area_info (data_area_name, data_area_library, data_area_type, length, decimal_positions, data_area_value, text_description) VALUES
  ('STORECONFIG', 'EYEBMMMLIB', '*CHAR', 32, NULL, 'EBM1MIDWEST   085ACTIVE', 'Store code(1-4), Region(5-14), Tax(15-17), Status(18-23)'),
  ('NEXTORDER',   'EYEBMMMLIB', '*DEC',   9,    0, '104825',                  'Next sequential web order number'),
  ('NIGHTBATCH',  'EYEBMMMLIB', '*LGL',   1, NULL, '1',                       '1 = Nightly batch window active'),
  ('ENVBANNER',   'EYEBMMMLIB', '*CHAR', 40, NULL, 'PROD-PUB400-V7R5M0',      'Environment banner for 5250 menus'),
  ('TAXRATE',     'EYEBMMMLIB', '*DEC',   5,    3, '0.085',                   'Default store sales tax rate'),
  ('NUMDTAARA',   'EYEBMMMLIB', '*DEC',   9,    2, '1250.75',                 'Numeric batch control total');

INSERT INTO qsys2_data_queue_info (data_queue_name, data_queue_library, data_queue_type, sequence, maximum_message_length, key_length, current_messages, text_description) VALUES
  ('ORDERQ',   'EYEBMMMLIB', 'STANDARD', 'KEYED', 256, 10, 3, 'Incoming e-commerce order queue'),
  ('AUDITQ',   'EYEBMMMLIB', 'STANDARD', 'FIFO',  128,  0, 2, 'Security and price-change audit events'),
  ('PRINTERQ', 'EYEBMMMLIB', 'STANDARD', 'FIFO',   64,  0, 0, 'Warehouse label printer notifications');

INSERT INTO qsys2_data_queue_entries (data_queue_library, data_queue_name, ordinal_position, key_data, message_data, message_enqueue_timestamp, sender_job_name) VALUES
  ('EYEBMMMLIB', 'ORDERQ', 1, 'VIP-000101', 'ORD=104821;CUST=GRACE;AMT=499.95', '2026-12-20 08:12:04', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'ORDERQ', 2, 'STD-000102', 'ORD=104822;CUST=LARRY;AMT=42.50',  '2026-12-20 08:14:19', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'ORDERQ', 3, 'VIP-000103', 'ORD=104823;CUST=SONIA;AMT=1250.00','2026-12-20 08:19:51', '341205/QTMHHTTP/WEBSHOP'),
  ('EYEBMMMLIB', 'AUDITQ', 1, NULL,         'PRICE_UPD SKU=EBM-5250 BY=BBDJOHN','2026-12-20 07:55:00', '341190/BBDJOHN/QPADEV0001'),
  ('EYEBMMMLIB', 'AUDITQ', 2, NULL,         'DTAARA_CHG NEXTORDER BY=NIGHTJOB', '2026-12-20 08:00:02', '341198/QPGMR/NIGHTBATCH');

INSERT INTO qsys2_object_statistics (objlib, objname, objtype, objattribute, objsize, objowner, days_used_count, last_used_timestamp, save_timestamp, objtext) VALUES
  ('EYEBMMMLIB', 'ORDPROC',     '*PGM',    'SQLRPGLE',  315392, 'BBDJOHN', 142, '2026-12-20 08:15:00', '2026-12-20 01:30:00', 'Order processing main program'),
  ('EYEBMMMLIB', 'WASMQSQ',     '*PGM',    '',           53248, 'BBDJOHN',   7, '2026-12-20 08:10:00', NULL,                  'Pure OPM MI DB2 query program'),
  ('EYEBMMMLIB', 'TUCUST',      '*FILE',   'PF',        655360, 'BBDJOHN', 210, '2026-12-20 08:19:00', '2026-12-20 01:30:00', 'Customer master physical file'),
  ('EYEBMMMLIB', 'OLDARCHIVE',  '*SAVF',   'SAVF',     2457600, 'QPGMR',     0, NULL,                  '2024-12-31 23:00:00', '2024 backup save file - unused'),
  ('EYEBMMMLIB', 'LEGACYRPT',   '*PGM',    'RPG',        98304, 'QPGMR',     0, NULL,                  '2025-06-01 02:00:00', 'Retired RPG III report'),
  ('EYEBMMMLIB', 'STORECONFIG', '*DTAARA', '',            8192, 'BBDJOHN', 198, '2026-12-20 08:12:00', '2026-12-20 01:30:00', 'Store configuration data area'),
  ('EYEBMMMLIB', 'ORDERQ',      '*DTAQ',   '',           16384, 'BBDJOHN', 180, '2026-12-20 08:19:51', '2026-12-20 01:30:00', 'Order processing data queue'),
  ('QSYS',       'EYEBMMMLIB',  '*LIB',    'PROD',      262144, 'BBDJOHN', 210, '2026-12-20 08:19:51', '2026-12-20 01:30:00', 'Eye-B-Mmm Production Library'),
  ('QSYS',       'PAYROLLLIB',  '*LIB',    'PROD',      524288, 'QPGMR',   185, '2026-12-19 17:00:00', '2026-12-19 23:45:00', 'Payroll Production Library'),
  ('QSYS',       'NEWAPPLIB',   '*LIB',    'PROD',      131072, 'BBDJOHN',  14, '2026-12-20 07:50:00', NULL,                  'New Web API Library - NOT IN BACKUP'),
  ('QSYS',       'SANDBOXLIB',  '*LIB',    'TEST',       65536, 'DEVOPS01',  9, '2026-12-18 14:22:00', NULL,                  'Dev Sandbox Library - Never Saved'),
  ('QSYS',       'QUSRSYS',     '*LIB',    'PROD',     1048576, 'QSYS',    365, '2026-12-20 08:20:00', NULL,                  'IBM System Library');

INSERT INTO qsys2_user_info (authorization_name, status, user_class_name, special_authorities, set_password_to_expire, days_until_password_expires, sign_on_attempts_not_valid, previous_signon, text_description) VALUES
  ('QSECOFR',  '*ENABLED',  '*SECOFR', '*ALLOBJ *AUDIT *IOSYSCFG *JOBCTL *SAVSYS *SECADM *SERVICE *SPLCTL', '*NO',  NULL, 0, '2026-12-19 18:00:00', 'Security Officer'),
  ('BBDJOHN',  '*ENABLED',  '*PGMR',   '*JOBCTL *SPLCTL',                                                   '*NO',    42, 0, '2026-12-20 08:05:00', 'Lead IBM i Developer'),
  ('NIGHTJOB', '*ENABLED',  '*USER',   '*JOBCTL',                                                           '*NO',  NULL, 0, '2026-12-20 02:00:00', 'Automated Batch Runner'),
  ('OLDADMIN', '*DISABLED', '*SECOFR', '*ALLOBJ *SECADM',                                                   '*YES',  -30, 5, '2025-11-02 14:22:10', 'Former Contractor Admin'),
  ('INTERN01', '*DISABLED', '*USER',   '*NONE',                                                             '*NO',   -12, 3, '2026-08-15 16:40:00', 'Summer Intern Profile'),
  ('DEVOPS01', '*ENABLED',  '*PGMR',   '*ALLOBJ *JOBCTL',                                                   '*NO',    18, 0, '2026-12-20 07:45:00', 'CI/CD Deployment Profile'),
  ('CLERK01',  '*ENABLED',  '*USER',   '*NONE',                                                             '*YES',    0, 1, '2026-12-10 09:15:00', 'Front Counter Clerk - Forced Expire'),
  ('TEMP99',   '*ENABLED',  '*USER',   '*NONE',                                                             '*NO',    -5, 2, '2026-11-28 13:20:00', 'Seasonal Temp - Password Expired');

INSERT INTO qsys2_output_queue_entries (output_queue_library, output_queue_name, spooled_file_name, user_name, status, pages, size_kb, create_timestamp) VALUES
  ('QUSRSYS',    'QPRINT',   'QPJOBLOG',  'NIGHTJOB', 'RDY',   18,   64, '2026-12-20 02:05:11'),
  ('QUSRSYS',    'QPRINT',   'INVFULL',   'BBDJOHN',  'RDY',  842, 4210, '2026-12-19 23:10:00'),
  ('EYEBMMMLIB', 'HOLDQ',    'GLDETAIL',  'NIGHTJOB', 'HLD', 1240, 6180, '2026-12-18 03:00:45'),
  ('EYEBMMMLIB', 'HOLDQ',    'ERRDUMP',   'OLDADMIN', 'HLD',   95,  320, '2026-12-10 11:12:30'),
  ('QUSRSYS',    'QEZDEBUG', 'QPPGMDMP',  'BBDJOHN',  'SAV',   44,  190, '2026-12-20 06:30:00');

INSERT INTO systools_group_ptf_currency (ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, ptf_group_currency) VALUES
  ('SF99950', 'IBM i Cumulative PTF Package',  25120, 25120, 'INSTALLED LEVEL IS CURRENT'),
  ('SF99951', 'DB2 for IBM i',                    14,    17, 'UPDATE AVAILABLE'),
  ('SF99952', 'IBM HTTP Server for i',            18,    20, 'UPDATE AVAILABLE'),
  ('SF99953', 'Java',                             11,    11, 'INSTALLED LEVEL IS CURRENT'),
  ('SF99954', 'Technology Refresh',                5,     6, 'UPDATE AVAILABLE'),
  ('SF99955', 'Security',                          9,    12, 'UPDATE AVAILABLE'),
  ('SF99957', 'Performance Tools',                 4,     4, 'INSTALLED LEVEL IS CURRENT');

INSERT INTO qsys2_job_info (job_name, job_user, job_status, job_type, subsystem, job_entered_system_time) VALUES
  ('000000/QSYS/SCPF',          'QSYS',     '*ACTIVE', 'SYS', 'QCTL',    '2026-10-15 03:12:00'),
  ('000102/QSYS/QCTL',          'QSYS',     '*ACTIVE', 'SBS', 'QCTL',    '2026-10-15 03:13:05'),
  ('341190/BBDJOHN/QPADEV0001', 'BBDJOHN',  '*ACTIVE', 'INT', 'QINTER',  '2026-12-20 07:50:12'),
  ('341205/QTMHHTTP/WEBSHOP',   'QTMHHTTP', '*ACTIVE', 'BCI', 'QHTTPSVR','2026-12-19 22:00:00'),
  ('341198/QPGMR/NIGHTBATCH',   'QPGMR',    '*OUTQ',   'BCH', 'QBATCH',  '2026-12-20 02:00:00');
`,
  lessons: [
    {
      id: 601,
      title: "Query *CHAR Data Areas (qsys2_data_area_info)",
      sender: "IBM i Ops",
      priority: "High",
      kind: "query",
      prompt: "Query `qsys2_data_area_info` for all `*CHAR` data areas in library `'EYEBMMMLIB'`. Return `data_area_name, data_area_type, length, data_area_value`, ordered by `data_area_name`. *(On a real IBM i, replace `qsys2_` with `QSYS2.`!)*",
      starterSql: "-- IBM i copy-paste:\n-- SELECT data_area_name, data_area_type, length, data_area_value\n-- FROM QSYS2.DATA_AREA_INFO\n-- WHERE data_area_library = 'EYEBMMMLIB' AND data_area_type = '*CHAR'\n-- ORDER BY data_area_name;\n-- TODO: Filter by library 'EYEBMMMLIB' and type '*CHAR'\nSELECT data_area_name, data_area_type, length, data_area_value\nFROM qsys2_data_area_info\nORDER BY data_area_name;",
      hints: [
        "Filter with `WHERE data_area_library = 'EYEBMMMLIB' AND data_area_type = '*CHAR'`.",
        "On a real IBM i (like PUB400), swap `qsys2_data_area_info` -> `QSYS2.DATA_AREA_INFO`.",
        "Full query: `SELECT data_area_name, data_area_type, length, data_area_value FROM qsys2_data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_type = '*CHAR' ORDER BY data_area_name;`"
      ],
      expectedSql: "SELECT data_area_name, data_area_type, length, data_area_value FROM qsys2_data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_type = '*CHAR' ORDER BY data_area_name;"
    },
    {
      id: 602,
      title: "Slice Fixed-Position Fields From a Data Area",
      sender: "ERP Configuration",
      priority: "High",
      kind: "query",
      prompt: "Classic IBM i pattern: `'STORECONFIG'` in `'EYEBMMMLIB'` packs fixed-position fields into `data_area_value` — pos 1–4 = `store_code`, pos 5–14 = `region` (trimmed), pos 15–17 = `tax_pct` (3 digits with 1 implied decimal, e.g. `'085'` -> `8.5`). Extract `store_code`, `region`, and `tax_pct`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT data_area_name, data_area_value\n-- FROM TABLE(QSYS2.DATA_AREA_INFO(\n--     DATA_AREA_NAME    => 'STORECONFIG',\n--     DATA_AREA_LIBRARY => 'EYEBMMMLIB'\n-- ));\n-- TODO: Use SUBSTR() + TRIM() + CAST(... AS REAL) / 10.0 on STORECONFIG\nSELECT data_area_name, data_area_value\nFROM qsys2_data_area_info\nWHERE data_area_name = 'STORECONFIG';",
      hints: [
        "Use `SUBSTR(data_area_value, 1, 4) AS store_code` and `TRIM(SUBSTR(data_area_value, 5, 10)) AS region`.",
        "Parse the implied decimal with `ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct`.",
        "Full query: `SELECT SUBSTR(data_area_value, 1, 4) AS store_code, TRIM(SUBSTR(data_area_value, 5, 10)) AS region, ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct FROM qsys2_data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_name = 'STORECONFIG';`"
      ],
      expectedSql: "SELECT SUBSTR(data_area_value, 1, 4) AS store_code, TRIM(SUBSTR(data_area_value, 5, 10)) AS region, ROUND(CAST(SUBSTR(data_area_value, 15, 3) AS REAL) / 10.0, 1) AS tax_pct FROM qsys2_data_area_info WHERE data_area_library = 'EYEBMMMLIB' AND data_area_name = 'STORECONFIG';"
    },
    {
      id: 603,
      title: "Inspect *DEC & *LGL Control Data Areas",
      sender: "Batch Control",
      priority: "Medium",
      kind: "query",
      prompt: "Find all numeric (`*DEC`) and logical (`*LGL`) data areas (`data_area_type IN ('*DEC', '*LGL')`) in `qsys2_data_area_info`. Return `data_area_name, data_area_library, data_area_type, data_area_value`, ordered by `data_area_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT data_area_name, data_area_type, data_area_value\n-- FROM TABLE(QSYS2.DATA_AREA_INFO(\n--     DATA_AREA_NAME    => 'NUMDTAARA',\n--     DATA_AREA_LIBRARY => 'EYEBMMMLIB'\n-- ));\n-- TODO: Filter for *DEC and *LGL data areas\nSELECT data_area_name, data_area_library, data_area_type, data_area_value\nFROM qsys2_data_area_info\nORDER BY data_area_name;",
      hints: [
        "Use `WHERE data_area_type IN ('*DEC', '*LGL')`.",
        "On a real IBM i, you can also inspect a single numeric data area with `TABLE(QSYS2.DATA_AREA_INFO(DATA_AREA_NAME => 'NUMDTAARA', DATA_AREA_LIBRARY => 'EYEBMMMLIB'))`.",
        "Full query: `SELECT data_area_name, data_area_library, data_area_type, data_area_value FROM qsys2_data_area_info WHERE data_area_type IN ('*DEC', '*LGL') ORDER BY data_area_name;`"
      ],
      expectedSql: "SELECT data_area_name, data_area_library, data_area_type, data_area_value FROM qsys2_data_area_info WHERE data_area_type IN ('*DEC', '*LGL') ORDER BY data_area_name;"
    },
    {
      id: 604,
      title: "Data Queue Backlog Audit (qsys2_data_queue_info)",
      sender: "Middleware Team",
      priority: "High",
      kind: "query",
      prompt: "Check `qsys2_data_queue_info` for queues with pending messages (`current_messages > 0`). Return `data_queue_name, data_queue_library, sequence, current_messages, maximum_message_length`, ordered by `current_messages DESC, data_queue_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT data_queue_name, data_queue_library, sequence, current_messages, maximum_message_length\n-- FROM QSYS2.DATA_QUEUE_INFO\n-- WHERE data_queue_library = 'EYEBMMMLIB' AND current_messages > 0\n-- ORDER BY current_messages DESC, data_queue_name;\n-- TODO: Filter where current_messages > 0\nSELECT data_queue_name, data_queue_library, sequence, current_messages, maximum_message_length\nFROM qsys2_data_queue_info\nORDER BY data_queue_name;",
      hints: [
        "Add `WHERE current_messages > 0`.",
        "Sort busiest queues first with `ORDER BY current_messages DESC, data_queue_name`.",
        "Full query: `SELECT data_queue_name, data_queue_library, sequence, current_messages, maximum_message_length FROM qsys2_data_queue_info WHERE current_messages > 0 ORDER BY current_messages DESC, data_queue_name;`"
      ],
      expectedSql: "SELECT data_queue_name, data_queue_library, sequence, current_messages, maximum_message_length FROM qsys2_data_queue_info WHERE current_messages > 0 ORDER BY current_messages DESC, data_queue_name;"
    },
    {
      id: 605,
      title: "Peek VIP Keyed Data Queue Messages",
      sender: "E-Commerce Ops",
      priority: "High",
      kind: "query",
      prompt: "Non-destructively peek messages in `'ORDERQ'` from `qsys2_data_queue_entries` whose `key_data` starts with `'VIP'`. Return `ordinal_position, key_data, message_data, message_enqueue_timestamp`, ordered by `ordinal_position`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT ordinal_position, key_data, message_data, message_enqueue_timestamp\n-- FROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(\n--     DATA_QUEUE         => 'ORDERQ',\n--     DATA_QUEUE_LIBRARY => 'EYEBMMMLIB'\n-- ))\n-- ORDER BY ordinal_position;\n-- TODO: Filter qsys2_data_queue_entries for ORDERQ and VIP keys\nSELECT ordinal_position, key_data, message_data, message_enqueue_timestamp\nFROM qsys2_data_queue_entries\nORDER BY ordinal_position;",
      hints: [
        "Filter with `WHERE data_queue_name = 'ORDERQ' AND key_data LIKE 'VIP%'`.",
        "On a real IBM i (like PUB400), call `FROM TABLE(QSYS2.DATA_QUEUE_ENTRIES(DATA_QUEUE => 'TESTDTAQ', DATA_QUEUE_LIBRARY => 'BBDJOHN1'))`.",
        "Full query: `SELECT ordinal_position, key_data, message_data, message_enqueue_timestamp FROM qsys2_data_queue_entries WHERE data_queue_name = 'ORDERQ' AND key_data LIKE 'VIP%' ORDER BY ordinal_position;`"
      ],
      expectedSql: "SELECT ordinal_position, key_data, message_data, message_enqueue_timestamp FROM qsys2_data_queue_entries WHERE data_queue_name = 'ORDERQ' AND key_data LIKE 'VIP%' ORDER BY ordinal_position;"
    },
    {
      id: 606,
      title: "Reconcile Data Queue Header vs. Entries",
      sender: "Middleware Team",
      priority: "Medium",
      kind: "query",
      prompt: "Join `qsys2_data_queue_info q` with `qsys2_data_queue_entries e` using a `LEFT JOIN` so empty queues like `'PRINTERQ'` still appear! Return `q.data_queue_name`, `q.sequence`, `q.current_messages`, and `COUNT(e.ordinal_position) AS entries_found`, ordered by `q.data_queue_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT q.data_queue_name, q.sequence, q.current_messages, COUNT(e.ordinal_position) AS entries_found\n-- FROM QSYS2.DATA_QUEUE_INFO q\n-- LEFT JOIN TABLE(QSYS2.DATA_QUEUE_ENTRIES(\n--     DATA_QUEUE         => q.data_queue_name,\n--     DATA_QUEUE_LIBRARY => q.data_queue_library\n-- )) e ON 1 = 1\n-- WHERE q.data_queue_library = 'EYEBMMMLIB'\n-- GROUP BY q.data_queue_name, q.sequence, q.current_messages;\n-- TODO: LEFT JOIN qsys2_data_queue_info to qsys2_data_queue_entries on library + queue name\nSELECT q.data_queue_name, q.sequence, q.current_messages\nFROM qsys2_data_queue_info q\nORDER BY q.data_queue_name;",
      hints: [
        "Join on both keys: `LEFT JOIN qsys2_data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name`.",
        "Count non-null entries with `COUNT(e.ordinal_position) AS entries_found` (not `COUNT(*)`!).",
        "Full query: `SELECT q.data_queue_name, q.sequence, q.current_messages, COUNT(e.ordinal_position) AS entries_found FROM qsys2_data_queue_info q LEFT JOIN qsys2_data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name GROUP BY q.data_queue_library, q.data_queue_name, q.sequence, q.current_messages ORDER BY q.data_queue_name;`"
      ],
      expectedSql: "SELECT q.data_queue_name, q.sequence, q.current_messages, COUNT(e.ordinal_position) AS entries_found FROM qsys2_data_queue_info q LEFT JOIN qsys2_data_queue_entries e ON e.data_queue_library = q.data_queue_library AND e.data_queue_name = q.data_queue_name GROUP BY q.data_queue_library, q.data_queue_name, q.sequence, q.current_messages ORDER BY q.data_queue_name;"
    },
    {
      id: 607,
      title: "Audit Unused or Large Objects (qsys2_object_statistics)",
      sender: "Storage Admin",
      priority: "High",
      kind: "query",
      prompt: "Audit `qsys2_object_statistics` for library `'EYEBMMMLIB'`: find objects that have **never been used** (`days_used_count = 0`) OR are at least 500,000 bytes (`objsize >= 500000`). Return `objname, objtype, objattribute, objsize, days_used_count`, ordered by `objsize DESC, objname`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT objname, objtype, objattribute, objsize, days_used_count\n-- FROM TABLE(QSYS2.OBJECT_STATISTICS(\n--     OBJECT_SCHEMA => 'EYEBMMMLIB',\n--     OBJTYPELIST   => '*ALL'\n-- ));\n-- TODO: Watch AND/OR parentheses when filtering objlib = 'EYEBMMMLIB'\nSELECT objname, objtype, objattribute, objsize, days_used_count\nFROM qsys2_object_statistics\nORDER BY objsize DESC, objname;",
      hints: [
        "Wrap the `OR` condition in parentheses: `WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000)`.",
        "Order by `objsize DESC, objname`.",
        "Full query: `SELECT objname, objtype, objattribute, objsize, days_used_count FROM qsys2_object_statistics WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000) ORDER BY objsize DESC, objname;`"
      ],
      expectedSql: "SELECT objname, objtype, objattribute, objsize, days_used_count FROM qsys2_object_statistics WHERE objlib = 'EYEBMMMLIB' AND (days_used_count = 0 OR objsize >= 500000) ORDER BY objsize DESC, objname;"
    },
    {
      id: 608,
      title: "Disk Usage Summary by IBM i Object Type",
      sender: "Storage Admin",
      priority: "Medium",
      kind: "query",
      prompt: "Summarize `qsys2_object_statistics` in `'EYEBMMMLIB'` grouped by `objtype` (`*PGM`, `*FILE`, `*SAVF`, `*DTAARA`, `*DTAQ`). Return `objtype`, `COUNT(*) AS obj_count`, and `ROUND(SUM(objsize) / 1024.0, 1) AS total_kb`, ordered by `total_kb DESC, objtype`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT objtype, COUNT(*) AS obj_count, ROUND(SUM(objsize) / 1024.0, 1) AS total_kb\n-- FROM TABLE(QSYS2.OBJECT_STATISTICS(\n--     OBJECT_SCHEMA => 'EYEBMMMLIB',\n--     OBJTYPELIST   => '*ALL'\n-- ))\n-- GROUP BY objtype;\n-- TODO: GROUP BY objtype and convert bytes to KB (/ 1024.0)\nSELECT objtype\nFROM qsys2_object_statistics\nWHERE objlib = 'EYEBMMMLIB'\nGROUP BY objtype;",
      hints: [
        "Divide `SUM(objsize)` by `1024.0` (floating point) and wrap in `ROUND(..., 1)`.",
        "Order by `total_kb DESC, objtype`.",
        "Full query: `SELECT objtype, COUNT(*) AS obj_count, ROUND(SUM(objsize) / 1024.0, 1) AS total_kb FROM qsys2_object_statistics WHERE objlib = 'EYEBMMMLIB' GROUP BY objtype ORDER BY total_kb DESC, objtype;`"
      ],
      expectedSql: "SELECT objtype, COUNT(*) AS obj_count, ROUND(SUM(objsize) / 1024.0, 1) AS total_kb FROM qsys2_object_statistics WHERE objlib = 'EYEBMMMLIB' GROUP BY objtype ORDER BY total_kb DESC, objtype;"
    },
    {
      id: 609,
      title: "Security Audit: Disabled or *ALLOBJ Profiles",
      sender: "Security Officer",
      priority: "High",
      kind: "query",
      prompt: "Audit `qsys2_user_info`: return every profile that is either `status = '*DISABLED'` OR has `'*ALLOBJ'` in `special_authorities`. Return `authorization_name, status, user_class_name, special_authorities`, ordered by `authorization_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT authorization_name, status, user_class_name, special_authorities\n-- FROM QSYS2.USER_INFO\n-- WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%'\n-- ORDER BY authorization_name;\n-- TODO: Find *DISABLED profiles or anyone with *ALLOBJ authority\nSELECT authorization_name, status, user_class_name, special_authorities\nFROM qsys2_user_info\nORDER BY authorization_name;",
      hints: [
        "Use `WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%'`.",
        "Sort alphabetically by `authorization_name`.",
        "Full query: `SELECT authorization_name, status, user_class_name, special_authorities FROM qsys2_user_info WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%' ORDER BY authorization_name;`"
      ],
      expectedSql: "SELECT authorization_name, status, user_class_name, special_authorities FROM qsys2_user_info WHERE status = '*DISABLED' OR special_authorities LIKE '%*ALLOBJ%' ORDER BY authorization_name;"
    },
    {
      id: 610,
      title: "Spool File Cleanup (qsys2_output_queue_entries)",
      sender: "System Operations",
      priority: "Medium",
      kind: "query",
      prompt: "Audit `qsys2_output_queue_entries`: find all spool files that are held (`status = 'HLD'`) OR have 500+ pages (`pages >= 500`). Return `output_queue_name, spooled_file_name, user_name, status, pages`, ordered by `pages DESC, spooled_file_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT output_queue_name, spooled_file_name, user_name, status, pages\n-- FROM QSYS2.OUTPUT_QUEUE_ENTRIES_BASIC\n-- WHERE status = 'HLD' OR pages >= 500\n-- ORDER BY pages DESC, spooled_file_name;\n-- TODO: Filter for status = 'HLD' or pages >= 500\nSELECT output_queue_name, spooled_file_name, user_name, status, pages\nFROM qsys2_output_queue_entries\nORDER BY pages DESC, spooled_file_name;",
      hints: [
        "Use `WHERE status = 'HLD' OR pages >= 500`.",
        "Sort largest spool files first with `ORDER BY pages DESC, spooled_file_name`.",
        "Full query: `SELECT output_queue_name, spooled_file_name, user_name, status, pages FROM qsys2_output_queue_entries WHERE status = 'HLD' OR pages >= 500 ORDER BY pages DESC, spooled_file_name;`"
      ],
      expectedSql: "SELECT output_queue_name, spooled_file_name, user_name, status, pages FROM qsys2_output_queue_entries WHERE status = 'HLD' OR pages >= 500 ORDER BY pages DESC, spooled_file_name;"
    },
    {
      id: 611,
      title: "User Profiles: Enabled, Disabled & Expired",
      sender: "Security Officer",
      priority: "High",
      kind: "query",
      prompt: "Classify every profile in `qsys2_user_info` into `account_state` using `CASE`: `status = '*DISABLED'` -> `'Disabled'`, `set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0` -> `'Expired Password'`, else `'Enabled'`. Return `authorization_name, status, set_password_to_expire, days_until_password_expires, account_state`, ordered by `account_state, authorization_name`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT authorization_name, status, set_password_to_expire, days_until_password_expires\n-- FROM QSYS2.USER_INFO\n-- ORDER BY authorization_name;\n-- TODO: Watch out for NULL days_until_password_expires (*NOMAX) using COALESCE(..., 999)\nSELECT authorization_name, status, set_password_to_expire, days_until_password_expires\nFROM qsys2_user_info\nORDER BY authorization_name;",
      hints: [
        "Check `status = '*DISABLED'` first so disabled profiles aren't labeled `'Expired Password'`.",
        "Use `COALESCE(days_until_password_expires, 999) <= 0` so `*NOMAX` (`NULL`) passwords stay `'Enabled'`.",
        "Full query: `SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state FROM qsys2_user_info ORDER BY account_state, authorization_name;`"
      ],
      expectedSql: "SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state FROM qsys2_user_info ORDER BY account_state, authorization_name;"
    },
    {
      id: 612,
      title: "User Profile Health Summary (Count by State)",
      sender: "Security Officer",
      priority: "Medium",
      kind: "query",
      prompt: "Summarize `qsys2_user_info` by `account_state` (`'Disabled'`, `'Expired Password'`, `'Enabled'` using the same rules as #611). Return `account_state` and `COUNT(*) AS profile_count`, ordered by `profile_count DESC, account_state`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT status, COUNT(*) AS profile_count\n-- FROM QSYS2.USER_INFO\n-- GROUP BY status;\n-- TODO: Group profiles by account_state and count each bucket\nSELECT status, COUNT(*) AS profile_count\nFROM qsys2_user_info\nGROUP BY status;",
      hints: [
        "Reuse the `CASE` expression from #611 (or wrap it in a CTE) and `GROUP BY account_state`.",
        "Order by `profile_count DESC, account_state`.",
        "Full query: `SELECT CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state, COUNT(*) AS profile_count FROM qsys2_user_info GROUP BY account_state ORDER BY profile_count DESC, account_state;`"
      ],
      expectedSql: "SELECT CASE WHEN status = '*DISABLED' THEN 'Disabled' WHEN set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 THEN 'Expired Password' ELSE 'Enabled' END AS account_state, COUNT(*) AS profile_count FROM qsys2_user_info GROUP BY account_state ORDER BY profile_count DESC, account_state;"
    },
    {
      id: 613,
      title: "PTF Group Currency Gap (systools_group_ptf_currency)",
      sender: "IBM i System Admin",
      priority: "High",
      kind: "query",
      prompt: "Start the new year current! Query `systools_group_ptf_currency` for PTF groups that are behind (`ptf_group_level_available > ptf_group_level_installed`). Return `ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, (ptf_group_level_available - ptf_group_level_installed) AS levels_behind, ptf_group_currency`, ordered by `levels_behind DESC, ptf_group_id`. *(IBM i tip: on a real box use `SYSTOOLS.GROUP_PTF_CURRENCY` — requires outbound access to IBM and a non-65535 job CCSID like 37!)*",
      starterSql: "-- IBM i copy-paste (needs outbound HTTPS to IBM + job CCSID != 65535, e.g. 37):\n-- SELECT ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, ptf_group_currency\n-- FROM SYSTOOLS.GROUP_PTF_CURRENCY ORDER BY ptf_group_currency;\n-- TODO: Filter for behind groups and calculate (ptf_group_level_available - ptf_group_level_installed) AS levels_behind\nSELECT ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, ptf_group_currency\nFROM systools_group_ptf_currency\nORDER BY ptf_group_currency, ptf_group_id;",
      hints: [
        "Filter with `WHERE ptf_group_level_available > ptf_group_level_installed`.",
        "Compute the gap with `(ptf_group_level_available - ptf_group_level_installed) AS levels_behind` and sort `ORDER BY levels_behind DESC, ptf_group_id`.",
        "Full query: `SELECT ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, (ptf_group_level_available - ptf_group_level_installed) AS levels_behind, ptf_group_currency FROM systools_group_ptf_currency WHERE ptf_group_level_available > ptf_group_level_installed ORDER BY levels_behind DESC, ptf_group_id;`"
      ],
      expectedSql: "SELECT ptf_group_id, ptf_group_title, ptf_group_level_installed, ptf_group_level_available, (ptf_group_level_available - ptf_group_level_installed) AS levels_behind, ptf_group_currency FROM systools_group_ptf_currency WHERE ptf_group_level_available > ptf_group_level_installed ORDER BY levels_behind DESC, ptf_group_id;"
    },
    {
      id: 614,
      title: "Recent Disabled or Expired Profiles (Max 30)",
      sender: "Security Officer",
      priority: "High",
      kind: "query",
      prompt: "Pull up to the **30 most recent** disabled or password-expired user profiles from `qsys2_user_info` (`status = '*DISABLED' OR set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0`), ordered newest to oldest by `previous_signon DESC, authorization_name` with `LIMIT 30`. Return `authorization_name, status, set_password_to_expire, days_until_password_expires, previous_signon`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, previous_signon\n-- FROM QSYS2.USER_INFO\n-- WHERE status = '*DISABLED'\n--    OR set_password_to_expire = '*YES'\n--    OR COALESCE(days_until_password_expires, 999) <= 0\n-- ORDER BY previous_signon DESC\n-- FETCH FIRST 30 ROWS ONLY;\n-- TODO: Filter disabled/expired profiles, sort newest to oldest, and cap at 30 rows\nSELECT authorization_name, status, set_password_to_expire, days_until_password_expires, previous_signon\nFROM qsys2_user_info\nORDER BY authorization_name;",
      hints: [
        "Filter with `WHERE status = '*DISABLED' OR set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0`.",
        "Sort newest sign-on first using `ORDER BY previous_signon DESC, authorization_name` and cap results with `LIMIT 30` (on IBM i, `FETCH FIRST 30 ROWS ONLY` or `LIMIT 30` both work).",
        "Full query: `SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, previous_signon FROM qsys2_user_info WHERE status = '*DISABLED' OR set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 ORDER BY previous_signon DESC, authorization_name LIMIT 30;`"
      ],
      expectedSql: "SELECT authorization_name, status, set_password_to_expire, days_until_password_expires, previous_signon FROM qsys2_user_info WHERE status = '*DISABLED' OR set_password_to_expire = '*YES' OR COALESCE(days_until_password_expires, 999) <= 0 ORDER BY previous_signon DESC, authorization_name LIMIT 30;"
    },
    {
      id: 615,
      title: "User Libraries Never Backed Up (Backup Audit)",
      sender: "Disaster Recovery",
      priority: "High",
      kind: "query",
      prompt: "Find all **user libraries** in `qsys2_object_statistics` (`objlib = 'QSYS' AND objtype = '*LIB' AND objname NOT LIKE 'Q%' AND objname NOT LIKE '#%'`) that have **never been backed up** (`save_timestamp IS NULL`). Return `objname, objattribute, objowner, objsize, objtext`, ordered by `objname`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT objname, objattribute, objowner, objsize, objtext\n-- FROM TABLE(QSYS2.OBJECT_STATISTICS(\n--     OBJECT_SCHEMA => 'QSYS',\n--     OBJTYPELIST   => '*LIB'\n-- ))\n-- WHERE objname NOT LIKE 'Q%'\n--   AND objname NOT LIKE '#%'\n--   AND save_timestamp IS NULL\n-- ORDER BY objname;\n-- TODO: Filter QSYS *LIB user libraries (exclude Q% and #%) where save_timestamp IS NULL\nSELECT objname, objattribute, objowner, objsize, objtext\nFROM qsys2_object_statistics\nWHERE objtype = '*LIB'\nORDER BY objname;",
      hints: [
        "Exclude IBM system libraries with `objname NOT LIKE 'Q%' AND objname NOT LIKE '#%'`.",
        "Check for never-saved libraries with `save_timestamp IS NULL` (never `= NULL`!).",
        "Full query: `SELECT objname, objattribute, objowner, objsize, objtext FROM qsys2_object_statistics WHERE objlib = 'QSYS' AND objtype = '*LIB' AND objname NOT LIKE 'Q%' AND objname NOT LIKE '#%' AND save_timestamp IS NULL ORDER BY objname;`"
      ],
      expectedSql: "SELECT objname, objattribute, objowner, objsize, objtext FROM qsys2_object_statistics WHERE objlib = 'QSYS' AND objtype = '*LIB' AND objname NOT LIKE 'Q%' AND objname NOT LIKE '#%' AND save_timestamp IS NULL ORDER BY objname;"
    },
    {
      id: 616,
      title: "Last System Reboot (IPL) & Uptime (qsys2_job_info)",
      sender: "IBM i System Admin",
      priority: "Medium",
      kind: "query",
      prompt: "On IBM i, the `000000/QSYS/SCPF` startup job's `job_entered_system_time` tells you when the system was last rebooted (IPL'd). Query `qsys2_job_info` for `job_name = '000000/QSYS/SCPF'` and return `job_name`, `job_entered_system_time AS last_ipl_time`, and `CAST(JULIANDAY('2026-12-20 08:20:00') - JULIANDAY(job_entered_system_time) AS INTEGER) AS uptime_days`.",
      starterSql: "-- IBM i copy-paste:\n-- SELECT job_name,\n--        job_entered_system_time AS last_ipl_time,\n--        TIMESTAMPDIFF(16, CAST(CURRENT TIMESTAMP - job_entered_system_time AS CHAR(22))) AS uptime_days\n-- FROM TABLE(QSYS2.JOB_INFO(\n--     JOB_STATUS_FILTER => '*ACTIVE',\n--     JOB_USER_FILTER   => 'QSYS'\n-- ))\n-- WHERE job_name = '000000/QSYS/SCPF';\n-- TODO: Filter for 000000/QSYS/SCPF and calculate uptime_days using JULIANDAY('2026-12-20 08:20:00')\nSELECT job_name, job_entered_system_time AS last_ipl_time\nFROM qsys2_job_info;",
      hints: [
        "Filter with `WHERE job_name = '000000/QSYS/SCPF'`.",
        "Compute whole uptime days in SQLite with `CAST(JULIANDAY('2026-12-20 08:20:00') - JULIANDAY(job_entered_system_time) AS INTEGER) AS uptime_days`.",
        "Full query: `SELECT job_name, job_entered_system_time AS last_ipl_time, CAST(JULIANDAY('2026-12-20 08:20:00') - JULIANDAY(job_entered_system_time) AS INTEGER) AS uptime_days FROM qsys2_job_info WHERE job_name = '000000/QSYS/SCPF';`"
      ],
      expectedSql: "SELECT job_name, job_entered_system_time AS last_ipl_time, CAST(JULIANDAY('2026-12-20 08:20:00') - JULIANDAY(job_entered_system_time) AS INTEGER) AS uptime_days FROM qsys2_job_info WHERE job_name = '000000/QSYS/SCPF';"
    }
  ]
};
