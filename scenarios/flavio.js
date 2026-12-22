// scenarios/flavio.js - Concessionária do Flávio (26 Tickets em Português, #501-#526)
// Tabelas: carros, acessorios, carro_acessorios, clientes, vendedores, vendas, revisoes.

export const flavioScenario = {
  id: "flavio",
  name: "Concessionária do Flávio (PT-BR)",
  tagline: "Loja de Carros, Acessórios, Vendas & Revisões — 26 Tickets em Português",
  dbFile: "flavio-carros-lab.sqlite3",
  hasRandomSales: false,
  hasCsvStaging: false,
  hasMenuExport: false,
  dropSql: `
PRAGMA foreign_keys = OFF;
DROP TABLE IF EXISTS revisoes;
DROP TABLE IF EXISTS vendas;
DROP TABLE IF EXISTS vendedores;
DROP TABLE IF EXISTS clientes;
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
  FOREIGN KEY (carro_id) REFERENCES carros(id) ON DELETE CASCADE,
  FOREIGN KEY (acessorio_id) REFERENCES acessorios(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  cidade TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS vendedores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS vendas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  carro_id INTEGER NOT NULL,
  cliente_id INTEGER NOT NULL,
  vendedor_id INTEGER NOT NULL,
  data_venda TEXT NOT NULL,
  valor_total REAL NOT NULL,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (vendedor_id) REFERENCES vendedores(id)
);
CREATE TABLE IF NOT EXISTS revisoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  venda_id INTEGER NOT NULL,
  data_revisao TEXT NOT NULL,
  observacao TEXT NOT NULL,
  FOREIGN KEY (venda_id) REFERENCES vendas(id)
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
  ('Hyundai',    'HB20',    2024, 'Branco',    86000.00),
  ('Fiat',       'Argo',    2022, 'Prata',     74000.00),
  ('Honda',      'HR-V',    2022, 'Preto',    132000.00);

INSERT INTO acessorios (nome, categoria, preco) VALUES
  ('Ar-condicionado',    'Conforto',   3200.00),
  ('Teto solar',         'Exterior',   4500.00),
  ('Banco de couro',     'Interior',   3800.00),
  ('Central Multimídia', 'Tecnologia', 2400.00),
  ('Câmera de Ré',       'Segurança',   720.00),
  ('CD Player',          'Legado',      450.00);

-- Carros 5 (Corolla) e 7 (HB20) ficam sem acessórios para o Ticket #509
-- Ar-condicionado (id=1) aparece em 5 carros (mais popular para #512)
-- Carros 4 (Civic) e 6 (Compass) têm Ar-condicionado + Teto solar (#513)
-- Carros 8 (Argo) e 2 (Polo) têm CD Player (#518)
INSERT INTO carro_acessorios (carro_id, acessorio_id, qtd) VALUES
  (1, 1, 1), (1, 4, 1), (1, 5, 1),
  (2, 1, 1), (2, 6, 1),
  (3, 4, 1), (3, 5, 1),
  (4, 1, 1), (4, 2, 1), (4, 3, 1),
  (6, 1, 1), (6, 2, 1), (6, 4, 1),
  (8, 1, 1), (8, 6, 1);

INSERT INTO clientes (nome, cidade) VALUES
  ('Mariana Silva',  'São Paulo'),
  ('Carlos Eduardo', 'Curitiba'),
  ('Fernanda Lima',  'Belo Horizonte'),
  ('Rafael Souza',   'Campinas');

INSERT INTO vendedores (nome) VALUES
  ('Flávio'),
  ('Beatriz'),
  ('Lucas');

-- Datas relativas a 'now' para que os Tickets #524 (mês atual) e #525 (> 6 meses) funcionem sempre
INSERT INTO vendas (carro_id, cliente_id, vendedor_id, data_venda, valor_total) VALUES
  (4, 1, 1, date('now', '-2 days'),   179500.00),
  (6, 2, 2, date('now', '-4 days'),   195100.00),
  (2, 1, 1, date('now', '-1 days'),    95650.00),
  (8, 3, 3, date('now', '-8 months'),  77650.00),
  (9, 4, 2, date('now', '-9 months'), 132000.00);

-- Apenas a venda 5 (HR-V) já fez revisão; a venda 4 (Argo, 8 meses atrás) está pendente (#525)
INSERT INTO revisoes (venda_id, data_revisao, observacao) VALUES
  (5, date('now', '-2 months'), 'Revisão de 10.000 km concluída');
`,
  lessons: [
    // ---- Nível 1 — SELECT / WHERE básicos ----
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
    },
    {
      id: 502,
      title: "Todos os Carros Pretos",
      sender: "Flávio — Gerente de Vendas",
      priority: "Low",
      kind: "query",
      prompt: "Liste todas as colunas (`*`) dos carros cuja cor seja `'Preto'`, ordenados por `id`.",
      starterSql: "-- TODO: Filtre carros com cor = 'Preto'\nSELECT *\nFROM carros\nORDER BY id;",
      hints: [
        "Use `WHERE cor = 'Preto'`.",
        "Ordene por `id`.",
        "Consulta completa: `SELECT * FROM carros WHERE cor = 'Preto' ORDER BY id;`"
      ],
      expectedSql: "SELECT * FROM carros WHERE cor = 'Preto' ORDER BY id;"
    },
    {
      id: 503,
      title: "Carros Acima de R$ 100 mil",
      sender: "Flávio — Gerente de Vendas",
      priority: "Low",
      kind: "query",
      prompt: "Liste `marca`, `modelo` e `preco` dos carros com preço acima de `100000`, ordenados do mais caro para o mais barato (`preco DESC, modelo`).",
      starterSql: "-- TODO: Filtre preco > 100000 e ordene por preco DESC, modelo\nSELECT marca, modelo, preco\nFROM carros;",
      hints: [
        "Use `WHERE preco > 100000`.",
        "Ordene com `ORDER BY preco DESC, modelo`.",
        "Consulta completa: `SELECT marca, modelo, preco FROM carros WHERE preco > 100000 ORDER BY preco DESC, modelo;`"
      ],
      expectedSql: "SELECT marca, modelo, preco FROM carros WHERE preco > 100000 ORDER BY preco DESC, modelo;"
    },
    {
      id: 504,
      title: "Carros por Marca (Fiat)",
      sender: "Atendimento",
      priority: "Low",
      kind: "query",
      prompt: "Liste todas as colunas (`*`) de todos os carros da marca `'Fiat'`, ordenados por `id`.",
      starterSql: "-- TODO: Filtre carros da marca 'Fiat'\nSELECT *\nFROM carros\nORDER BY id;",
      hints: [
        "Use `WHERE marca = 'Fiat'`.",
        "Ordene por `id`.",
        "Consulta completa: `SELECT * FROM carros WHERE marca = 'Fiat' ORDER BY id;`"
      ],
      expectedSql: "SELECT * FROM carros WHERE marca = 'Fiat' ORDER BY id;"
    },
    {
      id: 505,
      title: "Carros 2023 ou Mais Novos",
      sender: "Estoque",
      priority: "Low",
      kind: "query",
      prompt: "Liste todas as colunas (`*`) dos carros com `ano >= 2023`, ordenados por `id`.",
      starterSql: "-- TODO: Filtre ano >= 2023\nSELECT *\nFROM carros\nORDER BY id;",
      hints: [
        "Use `WHERE ano >= 2023`.",
        "Ordene por `id`.",
        "Consulta completa: `SELECT * FROM carros WHERE ano >= 2023 ORDER BY id;`"
      ],
      expectedSql: "SELECT * FROM carros WHERE ano >= 2023 ORDER BY id;"
    },
    {
      id: 506,
      title: "Contagem de Carros por Cor",
      sender: "Estoque",
      priority: "Medium",
      kind: "query",
      prompt: "Quantos carros temos de cada cor em estoque? Retorne `cor` e `COUNT(*) AS total`, agrupados por `cor` e ordenados por `total DESC, cor`.",
      starterSql: "-- TODO: Agrupe por cor com COUNT(*) AS total\nSELECT cor\nFROM carros;",
      hints: [
        "Use `GROUP BY cor` e `COUNT(*) AS total`.",
        "Ordene com `ORDER BY total DESC, cor`.",
        "Consulta completa: `SELECT cor, COUNT(*) AS total FROM carros GROUP BY cor ORDER BY total DESC, cor;`"
      ],
      expectedSql: "SELECT cor, COUNT(*) AS total FROM carros GROUP BY cor ORDER BY total DESC, cor;"
    },

    // ---- Nível 2 — JOINs e Agregações ----
    {
      id: 507,
      title: "Acessórios de um Carro (ID 1)",
      sender: "Consultor de Vendas",
      priority: "Medium",
      kind: "query",
      prompt: "Mostre `a.nome` e `a.preco` de todos os acessórios instalados no carro `id = 1`, ordenados por `a.nome`.",
      starterSql: "-- TODO: Faça JOIN entre carros, carro_acessorios e acessorios para c.id = 1\nSELECT nome, preco\nFROM acessorios\nORDER BY nome;",
      hints: [
        "Conecte `carros c` -> `carro_acessorios ca ON ca.carro_id = c.id` -> `acessorios a ON a.id = ca.acessorio_id`.",
        "Filtre `WHERE c.id = 1` e ordene por `a.nome`.",
        "Consulta completa: `SELECT a.nome, a.preco FROM carros c JOIN carro_acessorios ca ON ca.carro_id = c.id JOIN acessorios a ON a.id = ca.acessorio_id WHERE c.id = 1 ORDER BY a.nome;`"
      ],
      expectedSql: "SELECT a.nome, a.preco FROM carros c JOIN carro_acessorios ca ON ca.carro_id = c.id JOIN acessorios a ON a.id = ca.acessorio_id WHERE c.id = 1 ORDER BY a.nome;"
    },
    {
      id: 508,
      title: "Preço Total com Acessórios",
      sender: "Financeiro",
      priority: "High",
      kind: "query",
      prompt: "Para cada carro (inclusive os que não têm acessórios!), mostre `c.marca`, `c.modelo`, `c.preco` e `c.preco + COALESCE(SUM(a.preco), 0) AS preco_total`, ordenados por `c.id`.",
      starterSql: "-- TODO: Use LEFT JOIN + COALESCE(SUM(a.preco), 0) para não perder carros sem acessórios\nSELECT marca, modelo, preco\nFROM carros\nORDER BY id;",
      hints: [
        "Use `LEFT JOIN carro_acessorios ca` e `LEFT JOIN acessorios a`.",
        "Agrupe por `c.id, c.marca, c.modelo, c.preco` e ordene por `c.id`.",
        "Consulta completa: `SELECT c.marca, c.modelo, c.preco, c.preco + COALESCE(SUM(a.preco), 0) AS preco_total FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id LEFT JOIN acessorios a ON a.id = ca.acessorio_id GROUP BY c.id, c.marca, c.modelo, c.preco ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.marca, c.modelo, c.preco, c.preco + COALESCE(SUM(a.preco), 0) AS preco_total FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id LEFT JOIN acessorios a ON a.id = ca.acessorio_id GROUP BY c.id, c.marca, c.modelo, c.preco ORDER BY c.id;"
    },
    {
      id: 509,
      title: "Carros Sem Acessórios (Anti-Join)",
      sender: "Pós-Venda",
      priority: "Medium",
      kind: "query",
      prompt: "Liste todas as colunas (`c.*`) dos carros que não possuem nenhum acessório cadastrado, ordenados por `c.id`.",
      starterSql: "-- TODO: Use LEFT JOIN carro_acessorios ... WHERE ca.acessorio_id IS NULL\nSELECT *\nFROM carros\nORDER BY id;",
      hints: [
        "Faça `LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id`.",
        "Filtre `WHERE ca.acessorio_id IS NULL` e ordene por `c.id`.",
        "Consulta completa: `SELECT c.* FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id WHERE ca.acessorio_id IS NULL ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.* FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id WHERE ca.acessorio_id IS NULL ORDER BY c.id;"
    },
    {
      id: 510,
      title: "Carro Mais Caro por Marca",
      sender: "Diretoria",
      priority: "Medium",
      kind: "query",
      prompt: "Para cada marca, qual é o maior preço? Retorne `marca` e `MAX(preco) AS maior_preco`, ordenados por `marca`.",
      starterSql: "-- TODO: Agrupe por marca usando MAX(preco)\nSELECT marca, preco\nFROM carros\nORDER BY marca;",
      hints: [
        "Use `MAX(preco) AS maior_preco` com `GROUP BY marca`.",
        "Ordene por `marca`.",
        "Consulta completa: `SELECT marca, MAX(preco) AS maior_preco FROM carros GROUP BY marca ORDER BY marca;`"
      ],
      expectedSql: "SELECT marca, MAX(preco) AS maior_preco FROM carros GROUP BY marca ORDER BY marca;"
    },
    {
      id: 511,
      title: "Preço Médio por Marca",
      sender: "Diretoria",
      priority: "Medium",
      kind: "query",
      prompt: "Qual é o preço médio dos carros por marca? Retorne `marca` e `ROUND(AVG(preco), 2) AS preco_medio`, ordenados por `marca`.",
      starterSql: "-- TODO: Calcule ROUND(AVG(preco), 2) AS preco_medio agrupado por marca\nSELECT marca, preco\nFROM carros\nORDER BY marca;",
      hints: [
        "Use `ROUND(AVG(preco), 2) AS preco_medio` com `GROUP BY marca`.",
        "Ordene por `marca`.",
        "Consulta completa: `SELECT marca, ROUND(AVG(preco), 2) AS preco_medio FROM carros GROUP BY marca ORDER BY marca;`"
      ],
      expectedSql: "SELECT marca, ROUND(AVG(preco), 2) AS preco_medio FROM carros GROUP BY marca ORDER BY marca;"
    },
    {
      id: 512,
      title: "Acessório Mais Popular",
      sender: "Compras",
      priority: "Medium",
      kind: "query",
      prompt: "Qual acessório aparece em mais carros? Retorne `a.nome` e `COUNT(*) AS total_carros` do 1º colocado (`ORDER BY total_carros DESC, a.nome LIMIT 1`).",
      starterSql: "-- TODO: Junte acessorios com carro_acessorios, conte e pegue o top 1\nSELECT nome\nFROM acessorios\nLIMIT 1;",
      hints: [
        "Faça `JOIN carro_acessorios ca ON ca.acessorio_id = a.id` e `GROUP BY a.id, a.nome`.",
        "Ordene por `total_carros DESC, a.nome` e use `LIMIT 1`.",
        "Consulta completa: `SELECT a.nome, COUNT(*) AS total_carros FROM acessorios a JOIN carro_acessorios ca ON ca.acessorio_id = a.id GROUP BY a.id, a.nome ORDER BY total_carros DESC, a.nome LIMIT 1;`"
      ],
      expectedSql: "SELECT a.nome, COUNT(*) AS total_carros FROM acessorios a JOIN carro_acessorios ca ON ca.acessorio_id = a.id GROUP BY a.id, a.nome ORDER BY total_carros DESC, a.nome LIMIT 1;"
    },
    {
      id: 513,
      title: "Carros com Ar-condicionado E Teto Solar",
      sender: "Consultor de Vendas",
      priority: "High",
      kind: "query",
      prompt: "Liste `c.marca` e `c.modelo` dos carros que possuem **AMBOS** os acessórios: `'Ar-condicionado'` e `'Teto solar'`, ordenados por `c.id`.",
      starterSql: "-- TODO: Filtre WHERE a.nome IN ('Ar-condicionado', 'Teto solar') + HAVING COUNT(DISTINCT a.nome) = 2\nSELECT marca, modelo\nFROM carros\nORDER BY id;",
      hints: [
        "Junte `carros`, `carro_acessorios` e `acessorios` com `WHERE a.nome IN ('Ar-condicionado', 'Teto solar')`.",
        "Agrupe por `c.id, c.marca, c.modelo` e exija `HAVING COUNT(DISTINCT a.nome) = 2`.",
        "Consulta completa: `SELECT c.marca, c.modelo FROM carros c JOIN carro_acessorios ca ON ca.carro_id = c.id JOIN acessorios a ON a.id = ca.acessorio_id WHERE a.nome IN ('Ar-condicionado', 'Teto solar') GROUP BY c.id, c.marca, c.modelo HAVING COUNT(DISTINCT a.nome) = 2 ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.marca, c.modelo FROM carros c JOIN carro_acessorios ca ON ca.carro_id = c.id JOIN acessorios a ON a.id = ca.acessorio_id WHERE a.nome IN ('Ar-condicionado', 'Teto solar') GROUP BY c.id, c.marca, c.modelo HAVING COUNT(DISTINCT a.nome) = 2 ORDER BY c.id;"
    },
    {
      id: 514,
      title: "Quantos Acessórios por Carro",
      sender: "Estoque",
      priority: "Medium",
      kind: "query",
      prompt: "Liste `c.marca`, `c.modelo` e `COUNT(ca.acessorio_id) AS total_acessorios` para cada carro (incluindo os com 0), ordenados por `c.id`.",
      starterSql: "-- TODO: Use LEFT JOIN e COUNT(ca.acessorio_id) — não COUNT(*)!\nSELECT marca, modelo\nFROM carros\nORDER BY id;",
      hints: [
        "Use `LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id`.",
        "Use `COUNT(ca.acessorio_id)` para que carros sem acessórios retornem `0`.",
        "Consulta completa: `SELECT c.marca, c.modelo, COUNT(ca.acessorio_id) AS total_acessorios FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id GROUP BY c.id, c.marca, c.modelo ORDER BY c.id;`"
      ],
      expectedSql: "SELECT c.marca, c.modelo, COUNT(ca.acessorio_id) AS total_acessorios FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id GROUP BY c.id, c.marca, c.modelo ORDER BY c.id;"
    },

    // ---- Nível 3 — UPDATE / INSERT / DELETE / Transações ----
    {
      id: 515,
      title: "Reajuste de 5% nos Carros Vermelhos",
      sender: "Financeiro",
      priority: "High",
      kind: "mutation",
      prompt: "Aumente em **5%** (`preco = ROUND(preco * 1.05, 2)`) o preço de todos os carros com `cor = 'Vermelho'`.",
      starterSql: "-- TODO: Atualize o preco dos carros vermelhos em +5%\nSELECT id, modelo, cor, preco FROM carros WHERE cor = 'Vermelho';",
      hints: [
        "Use `UPDATE carros SET preco = ROUND(preco * 1.05, 2) WHERE cor = 'Vermelho';`.",
        "Sempre teste o `WHERE` antes de rodar o `UPDATE`!",
        "SQL completo: `UPDATE carros SET preco = ROUND(preco * 1.05, 2) WHERE cor = 'Vermelho';`"
      ],
      verifySql: "SELECT id, preco FROM carros WHERE cor = 'Vermelho' ORDER BY id;",
      expectedRows: [[1, 110250], [3, 93450]]
    },
    {
      id: 516,
      title: "Cadastrar Novo Carro em Estoque",
      sender: "Estoque",
      priority: "Medium",
      kind: "mutation",
      prompt: "Insira um novo carro no estoque: `marca = 'Fiat'`, `modelo = 'Fastback'`, `cor = 'Branco'`, `ano = 2024`, `preco = 109990`.",
      starterSql: "-- TODO: INSERT INTO carros (marca, modelo, cor, ano, preco) VALUES (...)\nSELECT * FROM carros WHERE marca = 'Fiat';",
      hints: [
        "Informe as colunas `(marca, modelo, cor, ano, preco)` no `INSERT INTO carros`.",
        "Valores: `('Fiat', 'Fastback', 'Branco', 2024, 109990)`.",
        "SQL completo: `INSERT INTO carros (marca, modelo, cor, ano, preco) VALUES ('Fiat', 'Fastback', 'Branco', 2024, 109990);`"
      ],
      verifySql: "SELECT marca, modelo, cor, ano, preco FROM carros WHERE modelo = 'Fastback';",
      expectedRows: [["Fiat", "Fastback", "Branco", 2024, 109990]]
    },
    {
      id: 517,
      title: "Instalar Banco de Couro no Carro ID 3",
      sender: "Oficina",
      priority: "Medium",
      kind: "mutation",
      prompt: "Adicione o acessório `'Banco de couro'` ao carro `id = 3` na tabela `carro_acessorios` usando um subquery `(SELECT id FROM acessorios WHERE nome = 'Banco de couro')`.",
      starterSql: "-- TODO: INSERT INTO carro_acessorios (carro_id, acessorio_id) VALUES (3, (SELECT ...))\nSELECT * FROM carro_acessorios WHERE carro_id = 3;",
      hints: [
        "Busque o id do acessório dinamicamente com `(SELECT id FROM acessorios WHERE nome = 'Banco de couro')`.",
        "SQL completo: `INSERT INTO carro_acessorios (carro_id, acessorio_id) VALUES (3, (SELECT id FROM acessorios WHERE nome = 'Banco de couro'));`"
      ],
      verifySql: "SELECT ca.carro_id, a.nome FROM carro_acessorios ca JOIN acessorios a ON a.id = ca.acessorio_id WHERE ca.carro_id = 3 AND a.nome = 'Banco de couro';",
      expectedRows: [[3, "Banco de couro"]]
    },
    {
      id: 518,
      title: "Remover Acessório Descontinuado (CD Player)",
      sender: "Compras",
      priority: "High",
      kind: "mutation",
      prompt: "O `'CD Player'` foi descontinuado! Remova todas as associações dele na tabela `carro_acessorios`.",
      starterSql: "-- TODO: DELETE FROM carro_acessorios WHERE acessorio_id IN (...)\nSELECT ca.carro_id, a.nome FROM carro_acessorios ca JOIN acessorios a ON a.id = ca.acessorio_id WHERE a.nome = 'CD Player';",
      hints: [
        "Use `DELETE FROM carro_acessorios WHERE acessorio_id IN (SELECT id FROM acessorios WHERE nome = 'CD Player');`.",
        "Depois confira com `SELECT COUNT(*) ...` que restaram 0 registros."
      ],
      verifySql: "SELECT COUNT(*) FROM carro_acessorios ca JOIN acessorios a ON a.id = ca.acessorio_id WHERE a.nome = 'CD Player';",
      expectedRows: [[0]]
    },
    {
      id: 519,
      title: "Vender um Carro (Transação Atômica)",
      sender: "Flávio — Gerente de Vendas",
      priority: "High",
      kind: "mutation",
      prompt: "Em **uma única transação** (`BEGIN; ... COMMIT;`), registre a venda do carro `id = 1` para o cliente `1`, vendedor `1`, `data_venda = CURRENT_DATE`, `valor_total = 120000` em `vendas` **E** remova o carro `id = 1` do estoque (`DELETE FROM carros WHERE id = 1`).",
      starterSql: "-- TODO: BEGIN; INSERT INTO vendas ...; DELETE FROM carros WHERE id = 1; COMMIT;\nSELECT * FROM carros WHERE id = 1;",
      hints: [
        "Abra com `BEGIN;`, insira em `vendas (carro_id, cliente_id, vendedor_id, data_venda, valor_total) VALUES (1, 1, 1, CURRENT_DATE, 120000);`.",
        "Na mesma transação, faça `DELETE FROM carros WHERE id = 1;` e finalize com `COMMIT;`.",
        "SQL completo: `BEGIN; INSERT INTO vendas (carro_id, cliente_id, vendedor_id, data_venda, valor_total) VALUES (1, 1, 1, CURRENT_DATE, 120000); DELETE FROM carros WHERE id = 1; COMMIT;`"
      ],
      verifySql: "SELECT (SELECT COUNT(*) FROM carros WHERE id = 1), (SELECT COUNT(*) FROM vendas WHERE carro_id = 1 AND valor_total = 120000);",
      expectedRows: [[0, 1]]
    },
    {
      id: 520,
      title: "Desfazer Erro de Preço com ROLLBACK",
      sender: "Auditoria",
      priority: "High",
      kind: "mutation",
      prompt: "Pratique `ROLLBACK`! Primeiro simule um erro de digitação (`BEGIN; UPDATE carros SET preco = 999999 WHERE id = 1; ROLLBACK;`) para desfazer o valor errado, e depois aplique o preço correto `108000` no carro `id = 1` com `BEGIN; ... COMMIT;`.",
      starterSql: "-- TODO: Simule o erro com ROLLBACK, depois salve o preço correto 108000 com COMMIT\nSELECT id, modelo, preco FROM carros WHERE id = 1;",
      hints: [
        "Execute `BEGIN; UPDATE carros SET preco = 999999 WHERE id = 1; ROLLBACK;` — nada muda no banco!",
        "Em seguida execute `BEGIN; UPDATE carros SET preco = 108000 WHERE id = 1; COMMIT;`."
      ],
      verifySql: "SELECT id, preco FROM carros WHERE id = 1;",
      expectedRows: [[1, 108000]]
    },

    // ---- Nível 4 — Avançado / Mundo Real ----
    {
      id: 521,
      title: "Top 3 Carros Mais Caros com Acessórios (RANK)",
      sender: "Diretoria",
      priority: "High",
      kind: "query",
      prompt: "Crie o ranking dos **3 carros** com maior preço total (carro + acessórios). Retorne `marca`, `modelo`, `preco_total` e `RANK() OVER (ORDER BY preco_total DESC) AS ranking`, ordenados por `preco_total DESC, modelo LIMIT 3`.",
      starterSql: "-- TODO: Calcule preco_total em uma subquery/CTE e aplique RANK() OVER (ORDER BY preco_total DESC)\nSELECT marca, modelo, preco\nFROM carros\nORDER BY preco DESC\nLIMIT 3;",
      hints: [
        "Primeiro agregue `c.preco + COALESCE(SUM(a.preco), 0) AS preco_total` por carro com `LEFT JOIN`.",
        "Na consulta externa, aplique `RANK() OVER (ORDER BY preco_total DESC) AS ranking` e `ORDER BY preco_total DESC, modelo LIMIT 3`.",
        "Consulta completa: `SELECT marca, modelo, preco_total, RANK() OVER (ORDER BY preco_total DESC) AS ranking FROM (SELECT c.marca, c.modelo, c.preco + COALESCE(SUM(a.preco), 0) AS preco_total FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id LEFT JOIN acessorios a ON a.id = ca.acessorio_id GROUP BY c.id, c.marca, c.modelo, c.preco) t ORDER BY preco_total DESC, modelo LIMIT 3;`"
      ],
      expectedSql: "SELECT marca, modelo, preco_total, RANK() OVER (ORDER BY preco_total DESC) AS ranking FROM (SELECT c.marca, c.modelo, c.preco + COALESCE(SUM(a.preco), 0) AS preco_total FROM carros c LEFT JOIN carro_acessorios ca ON ca.carro_id = c.id LEFT JOIN acessorios a ON a.id = ca.acessorio_id GROUP BY c.id, c.marca, c.modelo, c.preco) t ORDER BY preco_total DESC, modelo LIMIT 3;"
    },
    {
      id: 522,
      title: "Carros Acima da Média da Própria Marca",
      sender: "Pricing",
      priority: "High",
      kind: "query",
      prompt: "Liste `marca`, `modelo` e `preco` dos carros com preço **acima da média** da sua própria marca (subquery correlacionada), ordenados por `marca, preco DESC`.",
      starterSql: "-- TODO: Compare c.preco > (SELECT AVG(preco) FROM carros WHERE marca = c.marca)\nSELECT marca, modelo, preco\nFROM carros c\nORDER BY marca, preco DESC;",
      hints: [
        "Use `WHERE c.preco > (SELECT AVG(preco) FROM carros WHERE marca = c.marca)`.",
        "Ordene por `marca, preco DESC`.",
        "Consulta completa: `SELECT marca, modelo, preco FROM carros c WHERE preco > (SELECT AVG(preco) FROM carros WHERE marca = c.marca) ORDER BY marca, preco DESC;`"
      ],
      expectedSql: "SELECT marca, modelo, preco FROM carros c WHERE preco > (SELECT AVG(preco) FROM carros WHERE marca = c.marca) ORDER BY marca, preco DESC;"
    },
    {
      id: 523,
      title: "Carros Há Mais Tempo Sem Vender",
      sender: "Estoque",
      priority: "Medium",
      kind: "query",
      prompt: "Quais carros ainda não foram vendidos (`LEFT JOIN vendas v ... WHERE v.id IS NULL`)? Retorne `c.marca`, `c.modelo`, `c.ano` e `c.preco`, ordenados do mais antigo para o mais novo (`c.ano ASC, c.id`).",
      starterSql: "-- TODO: LEFT JOIN vendas v ON v.carro_id = c.id WHERE v.id IS NULL\nSELECT marca, modelo, ano, preco\nFROM carros\nORDER BY ano ASC, id;",
      hints: [
        "Faça `LEFT JOIN vendas v ON v.carro_id = c.id` e filtre `WHERE v.id IS NULL`.",
        "Ordene com `ORDER BY c.ano ASC, c.id`.",
        "Consulta completa: `SELECT c.marca, c.modelo, c.ano, c.preco FROM carros c LEFT JOIN vendas v ON v.carro_id = c.id WHERE v.id IS NULL ORDER BY c.ano ASC, c.id;`"
      ],
      expectedSql: "SELECT c.marca, c.modelo, c.ano, c.preco FROM carros c LEFT JOIN vendas v ON v.carro_id = c.id WHERE v.id IS NULL ORDER BY c.ano ASC, c.id;"
    },
    {
      id: 524,
      title: "Melhor Vendedor do Mês",
      sender: "Flávio — Gerente de Vendas",
      priority: "High",
      kind: "query",
      prompt: "Quem vendeu mais em valor total **neste mês** (`strftime('%Y-%m', v.data_venda) = strftime('%Y-%m', 'now')`)? Retorne `ve.nome` e `SUM(v.valor_total) AS total_vendido` do 1º colocado.",
      starterSql: "-- TODO: Junte vendas com vendedores, filtre pelo mês atual e pegue o top 1\nSELECT nome\nFROM vendedores\nLIMIT 1;",
      hints: [
        "Filtre o mês atual com `WHERE strftime('%Y-%m', v.data_venda) = strftime('%Y-%m', 'now')`.",
        "Agrupe por `ve.id, ve.nome`, ordene por `total_vendido DESC` e use `LIMIT 1`.",
        "Consulta completa: `SELECT ve.nome, SUM(v.valor_total) AS total_vendido FROM vendas v JOIN vendedores ve ON ve.id = v.vendedor_id WHERE strftime('%Y-%m', v.data_venda) = strftime('%Y-%m', 'now') GROUP BY ve.id, ve.nome ORDER BY total_vendido DESC LIMIT 1;`"
      ],
      expectedSql: "SELECT ve.nome, SUM(v.valor_total) AS total_vendido FROM vendas v JOIN vendedores ve ON ve.id = v.vendedor_id WHERE strftime('%Y-%m', v.data_venda) = strftime('%Y-%m', 'now') GROUP BY ve.id, ve.nome ORDER BY total_vendido DESC LIMIT 1;"
    },
    {
      id: 525,
      title: "Carros Pendentes de Revisão (> 6 Meses)",
      sender: "Oficina",
      priority: "High",
      kind: "query",
      prompt: "Liste `v.id AS venda_id`, `c.marca`, `c.modelo` e `v.data_venda` dos carros vendidos há **mais de 6 meses** (`v.data_venda <= date('now', '-6 months')`) que ainda **não** têm revisão registrada (`NOT EXISTS`), ordenados por `v.id`.",
      starterSql: "-- TODO: Filtre data_venda <= date('now', '-6 months') AND NOT EXISTS (SELECT 1 FROM revisoes ...)\nSELECT v.id AS venda_id, c.marca, c.modelo, v.data_venda\nFROM vendas v\nJOIN carros c ON c.id = v.carro_id\nORDER BY v.id;",
      hints: [
        "Use `WHERE v.data_venda <= date('now', '-6 months') AND NOT EXISTS (SELECT 1 FROM revisoes r WHERE r.venda_id = v.id)`.",
        "Ordene por `v.id`.",
        "Consulta completa: `SELECT v.id AS venda_id, c.marca, c.modelo, v.data_venda FROM vendas v JOIN carros c ON c.id = v.carro_id WHERE v.data_venda <= date('now', '-6 months') AND NOT EXISTS (SELECT 1 FROM revisoes r WHERE r.venda_id = v.id) ORDER BY v.id;`"
      ],
      expectedSql: "SELECT v.id AS venda_id, c.marca, c.modelo, v.data_venda FROM vendas v JOIN carros c ON c.id = v.carro_id WHERE v.data_venda <= date('now', '-6 months') AND NOT EXISTS (SELECT 1 FROM revisoes r WHERE r.venda_id = v.id) ORDER BY v.id;"
    },
    {
      id: 526,
      title: "Cliente Que Mais Gastou",
      sender: "CRM",
      priority: "Medium",
      kind: "query",
      prompt: "Qual cliente mais gastou no total (carros + acessórios somados em `vendas.valor_total`)? Retorne `cl.nome` e `SUM(v.valor_total) AS total_gasto` do 1º colocado.",
      starterSql: "-- TODO: Junte vendas com clientes, some valor_total e retorne o top 1\nSELECT nome\nFROM clientes\nLIMIT 1;",
      hints: [
        "Junte `vendas v JOIN clientes cl ON cl.id = v.cliente_id`.",
        "Agrupe por `cl.id, cl.nome`, ordene por `total_gasto DESC` e use `LIMIT 1`.",
        "Consulta completa: `SELECT cl.nome, SUM(v.valor_total) AS total_gasto FROM vendas v JOIN clientes cl ON cl.id = v.cliente_id GROUP BY cl.id, cl.nome ORDER BY total_gasto DESC LIMIT 1;`"
      ],
      expectedSql: "SELECT cl.nome, SUM(v.valor_total) AS total_gasto FROM vendas v JOIN clientes cl ON cl.id = v.cliente_id GROUP BY cl.id, cl.nome ORDER BY total_gasto DESC LIMIT 1;"
    }
  ]
};
