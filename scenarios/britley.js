// scenarios/britley.js - Britley's Bookstore (#301+)
// Includes real titles by Britley Hoff (britley.gumroad.com) plus indie bookstore catalog data.

export const britleyScenario = {
  id: "britley",
  name: "Britley's Bookstore",
  tagline: "Indie Bookstore, Authors, Orders & Reader Reviews",
  dbFile: "britley-bookstore-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS book_orders;
DROP TABLE IF EXISTS readers;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS authors;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS authors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  country TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  author_id INTEGER NOT NULL,
  genre TEXT NOT NULL,
  format TEXT NOT NULL,
  pages INTEGER NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL,
  pub_year INTEGER NOT NULL,
  FOREIGN KEY (author_id) REFERENCES authors(id)
);
CREATE TABLE IF NOT EXISTS readers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  member_tier TEXT NOT NULL DEFAULT 'Standard'
);
CREATE TABLE IF NOT EXISTS book_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reader_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  FOREIGN KEY (reader_id) REFERENCES readers(id),
  FOREIGN KEY (book_id) REFERENCES books(id)
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id INTEGER NOT NULL,
  reader_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_date TEXT NOT NULL,
  comment TEXT,
  FOREIGN KEY (book_id) REFERENCES books(id),
  FOREIGN KEY (reader_id) REFERENCES readers(id)
);
`,
  seedSql: `
INSERT INTO authors (name, country) VALUES
  ('Britley Hoff',  'USA'),
  ('Clara Mendes',  'Brazil'),
  ('Owen Patel',    'Canada'),
  ('Hannah Lind',   'Sweden'),
  ('Devon Brooks',  'USA');

INSERT INTO books (title, author_id, genre, format, pages, price, stock, pub_year) VALUES
  ('My Dad is Now My Mom Too', 1, 'Children',    'Paperback',  25, 14.99, 18, 2022),
  ('Still My Mom Too',         1, 'Children',    'Paperback',  28, 15.99, 12, 2023),
  ('My Dad is Now My Mom Too', 1, 'Children',    'eBook',      25,  7.99, 99, 2022),
  ('The Wren in Winter',       2, 'Fiction',     'Hardcover', 312, 24.50,  6, 2024),
  ('SQL for Storytellers',     3, 'Non-Fiction', 'Paperback', 220, 29.00,  4, 2025),
  ('Harbor Lights & Letters',  4, 'Poetry',      'Hardcover', 118, 18.00,  0, 2023),
  ('Midnight Bookshop Club',   5, 'Fiction',     'Paperback', 284, 16.50, 15, 2024),
  ('Little Fox Finds Home',    2, 'Children',    'Hardcover',  32, 17.50,  9, 2025);

INSERT INTO readers (name, city, member_tier) VALUES
  ('Maya',   'Minneapolis', 'Book Club'),
  ('Liam',   'Seattle',     'Standard'),
  ('Sofia',  'Austin',      'Book Club'),
  ('Noah',   'Chicago',     'Standard'),
  ('Avery',  'Portland',    'Book Club');

-- Avery (id=5) has no orders yet; Harbor Lights & Letters (id=6) has stock=0 and no orders
INSERT INTO book_orders (reader_id, book_id, qty, order_date) VALUES
  (1, 1, 2, '2026-11-12'),
  (1, 2, 1, '2026-11-18'),
  (2, 3, 1, '2026-11-25'),
  (3, 4, 1, '2026-12-01'),
  (3, 1, 1, '2026-12-02'),
  (3, 2, 1, '2026-12-02'),
  (4, 5, 2, '2026-12-05'),
  (1, 7, 1, '2026-12-08'),
  (2, 8, 1, '2026-12-10');

INSERT INTO reviews (book_id, reader_id, rating, review_date, comment) VALUES
  (1, 1, 5, '2026-11-20', 'Warm, thoughtful, and wonderful for family conversations.'),
  (2, 1, 5, '2026-11-28', 'A heartfelt follow-up that kids really connect with.'),
  (1, 3, 5, '2026-12-06', 'Bought both books for our library — highly recommend!'),
  (4, 3, 4, '2026-12-07', 'Cozy winter read.'),
  (5, 4, 5, '2026-12-09', NULL),
  (7, 1, 4, '2026-12-11', 'Great characters and cozy pacing.');
`,
  lessons: [
    {
      id: 301,
      title: "Featured Children's Shelf",
      sender: "Britley (Bookstore Owner)",
      priority: "Low",
      kind: "query",
      prompt: "Welcome to Britley's Bookstore! We're setting up the front window display. Pull `title`, `format`, and `price` for all books in the `'Children'` genre, ordered by `pub_year ASC, title, format`.",
      starterSql: "-- Ticket #301: Filter books where genre = 'Children' and sort by pub_year, title, format\nSELECT title, format, price\nFROM books\nORDER BY id;",
      hints: [
        "Filter the `books` table with `WHERE genre = 'Children'`.",
        "Sort chronologically and alphabetically using `ORDER BY pub_year ASC, title, format`.",
        "Full query: `SELECT title, format, price FROM books WHERE genre = 'Children' ORDER BY pub_year ASC, title, format;`"
      ],
      expectedSql: "SELECT title, format, price FROM books WHERE genre = 'Children' ORDER BY pub_year ASC, title, format;"
    }
  ]
};
