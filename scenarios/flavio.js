// scenarios/flavio.js - Concessionária do Flávio (Loja de Carros & Acessórios em Português, #501+)

export const flavioScenario = {
  id: "flavio",
  name: "Concessionária do Flávio (PT-BR)",
  tagline: "Loja de Carros & Acessórios — Banco em Português (carros, acessorios, carro_acessorios)",
  dbFile: "flavio-carros-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS carro_acessorios;
DROP TABLE IF EXISTS acessorios;
DROP TABLE IF EXISTS carros;
PRAGMA foreign_keys = ON;
`,
  schemaSql: `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS carros (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  ano INTEGER NOT NULL,
  cor TEXT NOT NULL,
  preco REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS acessorios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  categoria TEXT NOT NULL,
  preco REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS carro_acessorios (
  carro_id INTEGER NOT NULL,
  acessorio_id INTEGER NOT NULL,
  qtd INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (carro_id, acessorio_id),
  FOREIGN KEY (carro_id) REFERENCES carros(id),
  FOREIGN KEY (acessorio_id) REFERENCES acessorios(id)
);
`,
  seedSql: `
INSERT INTO carros (marca, modelo, ano, cor, preco) VALUES
  ('Fiat',       'Pulse',   2025, 'Vermelho', 105000.00),
  ('Volkswagen', 'Polo',    2024, 'Branco',    92000.00),
  ('Chevrolet',  'Onix',    2025, 'Vermelho',  89000.00),
  ('Honda',      'Civic',   2025, 'Preto',    168000.00),
  ('Toyota',     'Corolla', 2024, 'Prata',    155000.00),
  ('Jeep',       'Compass', 2025, 'Preto',    185000.00),
  ('Hyundai',    'HB20',    2024, 'Branco',    86000.00);

INSERT INTO acessorios (nome, categoria, preco) VALUES
  ('Película Solar',      'Conforto',    650.00),
  ('Sensor de Ré',        'Segurança',   480.00),
  ('Câmera de Ré',        'Segurança',   720.00),
  ('Rack de Teto',        'Exterior',   1200.00),
  ('Tapete de Borracha',  'Interior',    250.00),
  ('Central Multimídia',  'Tecnologia', 2400.00),
  ('Engate de Reboque',   'Exterior',    950.00);

-- Alguns carros têm vários acessórios; HB20 (id=7) e Corolla (id=5) ficam sem acessórios para futuras consultas
INSERT INTO carro_acessorios (carro_id, acessorio_id, qtd) VALUES
  (1, 1, 1), (1, 2, 1), (1, 5, 1),
  (2, 1, 1), (2, 6, 1),
  (3, 2, 1), (3, 3, 1),
  (4, 1, 1), (4, 3, 1), (4, 6, 1),
  (6, 4, 1), (6, 7, 1), (6, 5, 1);
`,
  lessons: [
    {
      id: 501,
      title: "Carros Vermelhos em Estoque",
      sender: "Flávio — Gerente de Vendas",
      priority: "High",
      kind: "query",
      prompt: "Bem-vindo à Concessionária do Flávio! Um cliente procura carros vermelhos. Liste `id`, `marca`, `modelo`, `ano` e `preco` de todos os carros com `cor = 'Vermelho'`, ordenados por `preco DESC, modelo`.",
      starterSql: "-- Ticket #501: Filtre os carros vermelhos e ordene por preco DESC, modelo\nSELECT id, marca, modelo, ano, preco\nFROM carros\nORDER BY id;",
      hints: [
        "Consulte a tabela `carros` filtrando `WHERE cor = 'Vermelho'`.",
        "Ordene do maior para o menor preço com `ORDER BY preco DESC, modelo`.",
        "Consulta completa: `SELECT id, marca, modelo, ano, preco FROM carros WHERE cor = 'Vermelho' ORDER BY preco DESC, modelo;`"
      ],
      expectedSql: "SELECT id, marca, modelo, ano, preco FROM carros WHERE cor = 'Vermelho' ORDER BY preco DESC, modelo;"
    }
  ]
};
