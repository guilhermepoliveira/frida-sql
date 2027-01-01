// Frida — trilha principal, unidade 17 (SQL avançado: teoria e motor).
window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u17', n: 17, title: 'SQL avançado: teoria e motor',
  desc: 'Álgebra relacional e equivalências, páginas e B+trees, estatísticas e custo, log, recuperação e o grafo de precedência.',
  color: 'orange', mood: 'desconfiada',
  lessons: [
    // ───────────────────────── u17l1 ─────────────────────────
    { id: 'u17l1', title: 'Álgebra relacional e equivalências', db: 'loja', items: [
      { t: 'card', title: 'A consulta vira uma árvore', md: `Você escreve **o que** quer; o otimizador decide **como**. Primeiro, a consulta vira uma expressão da álgebra relacional (a tabela da unidade 8), com mais dois operadores: **×**, o produto cartesiano (\`CROSS JOIN\`), e **ρ**, que renomeia (o \`AS\`). A junção é um produto filtrado: R ⋈ S = σ(R × S).

\`\`\`sql
SELECT c.nome FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'enviado';
\`\`\`

vira **π** nome ( **σ** status = 'enviado' ( ρc(clientes) ⋈ ρp(pedidos) ) ).

Depois, o otimizador troca essa árvore por outras **equivalentes**, que dão o mesmo resultado para quaisquer dados, estima o custo de cada uma e executa a mais barata.` },
      { t: 'card', title: 'Regras que o otimizador usa', md: `- **Cascata**: σ a∧b (R) = σ a (σ b (R)); um AND pode ser aplicado em partes.
- **Empurrar a seleção**: σ c (R ⋈ S) = σ c (R) ⋈ S, se c só usa colunas de R. Filtrar antes deixa a junção menor.
- **Comutar e associar junções internas**: R ⋈ S = S ⋈ R e (R ⋈ S) ⋈ T = R ⋈ (S ⋈ T). A ordem em que você escreve os JOINs não obriga o banco.
- **Projetar cedo**: colunas que nenhum passo seguinte usa saem logo.

O LEFT JOIN não é comutativo, e um filtro sobre a tabela da direita muda de sentido quando passa do WHERE para o ON.

> A Frida também filtra antes: escolhe o sachê antes de sair do sofá.` },
      { t: 'mc', q: 'Nesta consulta, qual reescrita o otimizador pode fazer sem mudar o resultado?',
        code: `SELECT c.nome, p.id
FROM clientes c JOIN pedidos p ON p.cliente_id = c.id
WHERE c.estado = 'PE' AND p.status = 'enviado';`,
        opts: ['Filtrar clientes (estado) e pedidos (status) antes do JOIN', 'Nenhuma: o WHERE só pode rodar depois que o JOIN termina', 'Filtrar só os clientes antes, porque o status depende do JOIN', 'Trocar o JOIN por LEFT JOIN para filtrar clientes primeiro'], a: 0,
        exp: 'Cada condição usa colunas de uma tabela só, então as duas podem descer para baixo da junção (pela cascata, o AND se divide). A ordem lógica, FROM antes de WHERE, descreve o resultado, não a execução. Trocar por LEFT JOIN mudaria o resultado.' },
      { t: 'predict', q: 'O filtro de status está no **ON** do LEFT JOIN. Quantas linhas a junção gera? (Os números de que você precisa estão na tabela.)', db: 'loja',
        show: [`SELECT (SELECT COUNT(*) FROM clientes) AS clientes, COUNT(*) AS pedidos_enviados, COUNT(DISTINCT cliente_id) AS clientes_com_enviado FROM pedidos WHERE status = 'enviado'`],
        code: `SELECT COUNT(*)
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'enviado';`,
        opts: ['43', '16', '40', '56'], a: 0,
        exp: 'Os 13 clientes com pedido enviado aparecem uma vez por pedido (16 linhas), e os outros 27 aparecem uma vez, com NULL nas colunas de pedidos: 16 + 27 = 43. Com o filtro no WHERE, as 27 linhas com NULL seriam descartadas e sobrariam 16, como numa junção interna. Por isso o otimizador não pode mover esse filtro livremente.' },
      { t: 'card', title: 'Semijunção, antijunção e o NULL', md: `- **Semijunção** R ⋉ S: as linhas de R que têm **algum** par em S, cada uma **uma vez**. É o \`EXISTS\` (ou o \`IN\` com subconsulta).
- **Antijunção** R ▷ S: as linhas de R **sem** par em S. É o \`NOT EXISTS\`.

O otimizador troca uma forma pela outra à vontade. Com \`NOT IN\`, não. Na unidade 8, você viu que um NULL **na lista** zera o resultado. Há um segundo caso: se o valor **de fora** é NULL, \`x NOT IN (...)\` dá UNKNOWN sempre que a lista tem alguma linha, e a linha some, enquanto o NOT EXISTS a mantém.

Por isso o NOT IN só equivale a uma antijunção quando as **duas** colunas são NOT NULL.` },
      { t: 'match', q: 'Ligue o operador da álgebra ao SQL que o expressa.', pairs: [
        ['ρ (renomear)', 'AS, o apelido de tabela ou coluna'],
        ['× (produto cartesiano)', 'CROSS JOIN'],
        ['⋉ (semijunção)', 'EXISTS, ou IN com subconsulta'],
        ['▷ (antijunção)', 'NOT EXISTS'],
        ['− (diferença)', 'EXCEPT'],
      ], exp: 'O NOT IN ficou de fora de propósito: ele só vira antijunção quando nenhum dos lados pode ter NULL.' },
      { t: 'query', q: 'A logística quer os clientes com **pelo menos um** pedido `enviado`: `id` e `nome`, cada cliente uma vez. Escreva como semijunção (EXISTS ou IN), sem DISTINCT.',
        db: 'loja',
        sol: `SELECT c.id, c.nome FROM clientes c
WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.status = 'enviado');`,
        alt: [`SELECT id, nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = 'enviado');`],
        hint: 'Para cada cliente, pergunte: existe algum pedido dele com status enviado?',
        exp: 'São 13 clientes. Um JOIN sem DISTINCT daria 16 linhas, porque o cliente 32 tem três pedidos enviados e o 35 tem dois. A semijunção para no primeiro par de cada cliente e nunca duplica.' },
      { t: 'predict', q: 'Lembrete: `SELECT 1 WHERE 0` não devolve nenhuma linha. O que sai em `a`, `b` e `c`?', db: 'loja',
        code: `SELECT NULL NOT IN (SELECT 1 WHERE 0) AS a,
       NULL NOT IN (SELECT 1) AS b,
       2 NOT IN (SELECT 1 UNION SELECT NULL) AS c;`,
        opts: ['a = 1, b = NULL, c = NULL', 'a = NULL, b = NULL, c = NULL', 'a = 1, b = NULL, c = 1', 'a = NULL, b = NULL, c = 1'], a: 0,
        exp: 'Com a lista vazia, "não está em nenhum" é verdade para qualquer valor, até NULL (a = 1). Em b, NULL <> 1 é UNKNOWN. Em c, 2 <> 1 é verdade, mas 2 <> NULL é UNKNOWN, e TRUE AND UNKNOWN dá UNKNOWN. Num WHERE, só a expressão a deixaria a linha passar.' },
      { t: 'query', q: 'Uma campanha de vacinação fora da capital paulista quer os gatos que **não** têm tutor em São Paulo, **incluindo os gatos de rua** (sem tutor). Colunas: `id` e `nome` do gato.',
        db: 'gatos',
        sol: `SELECT g.id, g.nome FROM gatos g
WHERE NOT EXISTS (SELECT 1 FROM tutores t WHERE t.id = g.tutor_id AND t.cidade = 'São Paulo');`,
        alt: [`SELECT g.id, g.nome FROM gatos g LEFT JOIN tutores t ON t.id = g.tutor_id AND t.cidade = 'São Paulo' WHERE t.id IS NULL;`,
          `SELECT id, nome FROM gatos WHERE tutor_id IS NULL OR tutor_id NOT IN (SELECT id FROM tutores WHERE cidade = 'São Paulo');`],
        hint: 'Com `tutor_id NOT IN (...)`, o que acontece com um gato cujo tutor_id é NULL?',
        exp: 'São 18 gatos. Com `tutor_id NOT IN (SELECT id FROM tutores WHERE cidade = \'São Paulo\')`, sairiam 16: para o Zeca e a Fumaça, tutor_id é NULL, a comparação dá UNKNOWN e os dois somem, mesmo sem nenhum NULL na lista. O NOT EXISTS não tem esse problema: para eles, não existe tutor de São Paulo, e pronto.' },
      { t: 'query', q: 'Uma colega diz que as consultas **A** (clientes com algum pedido não cancelado) e **B** (clientes sem nenhum pedido cancelado), que estão no editor, são a mesma coisa. Teste nos dois sentidos com EXCEPT: liste `lado` (o texto `só A` ou `só B`) e `id` de cada cliente que aparece em só uma delas.',
        db: 'loja',
        starter: `-- A: SELECT DISTINCT c.id FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado'
-- B: SELECT id FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado')
`,
        sol: `SELECT 'só A' AS lado, id FROM (
  SELECT DISTINCT c.id FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado'
  EXCEPT
  SELECT id FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado'))
UNION ALL
SELECT 'só B', id FROM (
  SELECT id FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado')
  EXCEPT
  SELECT DISTINCT c.id FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado');`,
        alt: [`WITH a AS (SELECT DISTINCT c.id FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado'),
b AS (SELECT id FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos WHERE status = 'cancelado'))
SELECT 'só A', id FROM (SELECT id FROM a EXCEPT SELECT id FROM b)
UNION ALL
SELECT 'só B', id FROM (SELECT id FROM b EXCEPT SELECT id FROM a);`],
        hint: 'A EXCEPT B mostra o que só A tem; B EXCEPT A, o que só B tem. Rotule cada lado com um texto fixo e junte os dois com UNION ALL.',
        exp: 'Saem 15 clientes: 12 "só A", que compram normalmente mas também têm um pedido cancelado, e 3 "só B" (12, 28 e 29), que nunca compraram e por isso não têm nenhum cancelado. Testar um sentido só esconderia metade da diferença. Aqui o NOT IN é seguro, porque pedidos.cliente_id é NOT NULL.' },
      { t: 'mc', q: 'Você rodou A EXCEPT B e B EXCEPT A, e os dois vieram vazios. O que isso prova?',
        opts: ['Que as duas dão o mesmo conjunto de linhas nestes dados', 'Que as duas são equivalentes para quaisquer dados', 'Que as duas dão as mesmas linhas, contando as repetições', 'Que o otimizador vai gerar o mesmo plano para as duas'], a: 0,
        exp: 'O teste vale para os dados que estão ali: uma diferença pode surgir só com um NULL ou uma linha nova, como no caso do NOT IN. E o EXCEPT remove duplicatas, então uma consulta que repete linhas passaria despercebida; compare também os COUNT(*). Equivalência para quaisquer dados se prova com as regras da álgebra.' },
    ] },

    // ───────────────────────── u17l2 ─────────────────────────
    { id: 'u17l2', title: 'Páginas, B+trees e onde mora a linha', db: 'loja', items: [
      { t: 'card', title: 'Tudo é página', md: `O arquivo do banco é dividido em **páginas** de tamanho fixo, e o banco sempre lê e grava páginas inteiras. Por isso o custo de uma consulta se mede em **páginas lidas**, não em linhas.

| Banco | Página padrão |
|---|---|
| SQLite | 4 KB (4096 bytes) |
| PostgreSQL, SQL Server, Oracle | 8 KB |
| MySQL/InnoDB | 16 KB |

No SQLite, cada tabela e cada índice é uma árvore de páginas separada, com a sua **página-raiz**:

\`\`\`sql:loja
SELECT name, type, rootpage FROM sqlite_schema;
\`\`\`

\`PRAGMA page_size\` e \`PRAGMA page_count\` dão o tamanho da página e o total de páginas do arquivo.` },
      { t: 'card', title: 'B+tree: largura é tudo', md: `Num nó interno da B+tree, cada entrada é uma chave e um ponteiro para a página de baixo. O **fan-out** é quantas entradas cabem numa página: cerca de tamanho da página ÷ tamanho da entrada. Com página de 8192 bytes e entrada de 16 bytes, cabem até 512 (na prática, menos, por causa de cabeçalhos e espaço livre).

A altura cresce com o logaritmo **na base do fan-out**: com 512, dois níveis endereçam 512² ≈ 262 mil entradas, e três, 512³ ≈ 134 milhões. Altura ≈ ⌈log_fanout N⌉, e cada nível é uma página lida (a raiz quase sempre já está na memória).

Chave curta, fan-out maior, árvore mais baixa: é um dos motivos para evitar chaves longas, como textos de 100 bytes.` },
      { t: 'query', q: 'Índice também ocupa espaço. O banco loja tinha 16 páginas, e o índice `idx_itens_produto`, em `itens_pedido(produto_id)`, acabou de ser criado. Mostre `page_count` (total de páginas do banco agora) e `bytes` (páginas × tamanho da página). Dica: no SQLite, PRAGMAs de leitura também funcionam como tabelas, como em `SELECT page_count FROM pragma_page_count()`.',
        db: 'loja',
        setup: `CREATE INDEX idx_itens_produto ON itens_pedido(produto_id);`,
        sol: `SELECT c.page_count, c.page_count * s.page_size AS bytes
FROM pragma_page_count() c, pragma_page_size() s;`,
        alt: [`SELECT (SELECT page_count FROM pragma_page_count()), (SELECT page_count FROM pragma_page_count()) * (SELECT page_size FROM pragma_page_size());`],
        hint: 'Cada PRAGMA vira uma tabela de uma linha só. Ponha as duas no mesmo FROM, separadas por vírgula, e multiplique as colunas delas.',
        exp: 'São 17 páginas, 69 632 bytes, contra 16 páginas (65 536 bytes) antes: o índice novo, com 293 entradas pequenas, coube numa página só. Numa tabela de milhões de linhas, cada índice soma milhares de páginas, que precisam ser lidas, gravadas e mantidas a cada INSERT.' },
      { t: 'mc', q: 'Página de 16 KB (16 384 bytes) e entrada de 32 bytes no nó interno. Quantos níveis, aproximadamente, uma B+tree precisa para 100 milhões de entradas?',
        opts: ['3', '2', '4', '27'], a: 0,
        exp: 'Fan-out ≈ 16 384 ÷ 32 = 512. Dois níveis alcançam 512² ≈ 262 mil entradas, pouco; três alcançam 512³ ≈ 134 milhões, o suficiente. 27 seria a altura de uma árvore binária (log₂ de 100 milhões ≈ 26,6), que tem fan-out 2.' },
      { t: 'query', q: 'A tabela `cenarios` traz o tamanho da página, o tamanho de cada entrada do nó interno e o número de linhas de cinco tabelas. Para cada uma, mostre `banco`, `fanout` (quantas entradas **inteiras** cabem numa página) e `niveis` (altura estimada: o logaritmo de `linhas` na base `fanout`, arredondado para cima). Use `LOG(base, x)`; para arredondar para cima, pegue a parte inteira com `CAST(x AS INTEGER)` e some 1 quando sobrar fração.',
        db: 'loja',
        setup: `CREATE TABLE cenarios (banco TEXT, pagina INTEGER, entrada INTEGER, linhas INTEGER);
INSERT INTO cenarios VALUES ('SQLite', 4096, 16, 1000000), ('SQLite, tabela pequena', 4096, 16, 65536), ('SQLite, chave longa', 4096, 100, 1000000), ('PostgreSQL', 8192, 16, 100000000), ('InnoDB', 16384, 16, 10000000000);`,
        show: ['SELECT * FROM cenarios'],
        sol: `SELECT banco, fanout, CAST(l AS INTEGER) + (l > CAST(l AS INTEGER)) AS niveis
FROM (SELECT banco, pagina / entrada AS fanout, LOG(pagina / entrada, linhas) AS l FROM cenarios);`,
        alt: [`WITH c AS (SELECT banco, pagina / entrada AS fanout, LOG(pagina / entrada, linhas) AS l FROM cenarios)
SELECT banco, fanout, CASE WHEN l > CAST(l AS INTEGER) THEN CAST(l AS INTEGER) + 1 ELSE CAST(l AS INTEGER) END FROM c;`],
        hint: 'Entre inteiros, `pagina / entrada` já descarta a fração, que é o que "entradas inteiras" pede. Para arredondar para cima, a comparação `l > CAST(l AS INTEGER)` vale 1 quando `l` tem fração e 0 quando não tem.',
        exp: 'Fan-outs de 256, 256, 40, 512 e 1024. A tabela pequena dá exatamente 2 níveis (256² = 65 536): somar 1 sempre daria 3. Com chave de 100 bytes, o mesmo milhão de linhas pede 4 níveis em vez de 3: a árvore fica mais alta porque cada página guarda menos entradas. E 10 bilhões de linhas no InnoDB cabem em 4 níveis, porque 1024⁴ passa de um trilhão.' },
      { t: 'card', title: 'Onde mora a linha: heap ou clusterizada', md: `- **PostgreSQL** (e o **Oracle**, por padrão): a tabela é um **heap**, páginas sem ordem. Todo índice aponta para o endereço físico da linha (no PostgreSQL, o CTID: número da página e posição nela).
- **InnoDB**: a tabela **é** o índice clusterizado da chave primária, com as linhas nas folhas. Cada entrada de índice secundário guarda a chave primária, e a busca por ele desce duas árvores.
- **SQL Server**: com índice clusterizado (a PRIMARY KEY cria um, por padrão), funciona como o InnoDB; sem ele, a tabela é um heap.
- **SQLite**: a tabela comum é uma B+tree pelo **rowid**, e os índices guardam (chave, rowid). Com \`WITHOUT ROWID\`, a tabela é organizada pela própria PRIMARY KEY, numa árvore só.` },
      { t: 'mc', q: 'No InnoDB, `clientes` tem chave primária `id` e um índice secundário em `email`. O que cada entrada do índice em `email` guarda para chegar à linha?',
        opts: ['O e-mail e o id (a chave primária) da linha', 'O e-mail e o endereço físico (página e posição) da linha', 'O e-mail e todas as colunas da linha, em cópia', 'Só o e-mail; a tabela é varrida depois para achar a linha'], a: 0,
        exp: 'No InnoDB, a linha mora nas folhas do índice clusterizado, e o índice secundário aponta para ela pela chave primária: acha o id e desce a árvore da chave. O endereço físico é o jeito do PostgreSQL e dos heaps do SQL Server. Por isso uma chave primária longa deixa todos os índices secundários maiores.' },
      { t: 'predict', q: 'Quantas linhas o catálogo mostra para a tabela `estoque`? (Cada linha é uma árvore de páginas.)', db: 'loja',
        code: `CREATE TABLE estoque (
  loja_id INTEGER, produto_id INTEGER, qtd INTEGER NOT NULL,
  PRIMARY KEY (loja_id, produto_id)
) WITHOUT ROWID;
SELECT name, type FROM sqlite_schema WHERE tbl_name = 'estoque';`,
        opts: ['1: só a tabela, organizada pela chave', '2: a tabela e o índice da chave primária', '0: tabela WITHOUT ROWID fica fora do catálogo', '3: a tabela, o índice da chave e o rowid'], a: 0,
        exp: 'Sem rowid, a própria tabela é a árvore da chave primária. Sem o `WITHOUT ROWID`, o catálogo teria duas linhas: a tabela, organizada pelo rowid, e `sqlite_autoindex_estoque_1`, o índice que garante a chave composta, com cada par (loja, produto) guardado duas vezes.' },
      { t: 'query', q: 'O estoque por loja é sempre buscado pelo par (loja, produto). Crie a tabela `estoque_loja`, **sem rowid**, com `loja_id INTEGER`, `produto_id INTEGER`, `quantidade INTEGER NOT NULL` e chave primária `(loja_id, produto_id)`, nessa ordem.',
        db: 'loja',
        sol: `CREATE TABLE estoque_loja (
  loja_id INTEGER,
  produto_id INTEGER,
  quantidade INTEGER NOT NULL,
  PRIMARY KEY (loja_id, produto_id)
) WITHOUT ROWID;`,
        check: `SELECT t.wr, i.name, i.pk, i."notnull" FROM pragma_table_list t, pragma_table_info('estoque_loja') i WHERE t.name = 'estoque_loja' ORDER BY i.cid;`,
        exp: 'A conferência lê `pragma_table_list` (a coluna `wr` é 1 nas tabelas sem rowid) e a posição de cada coluna na chave. Numa tabela assim, as linhas ficam em ordem de (loja, produto), e a busca pelo par desce uma árvore só. Repare que as colunas da chave viram NOT NULL: sem rowid, o SQLite segue o padrão e proíbe NULL na chave primária.' },
      { t: 'predict', q: 'O índice parcial abaixo guarda só os pedidos pendentes. Qual o plano?', db: 'loja',
        code: `CREATE INDEX idx_pend ON pedidos(data_pedido) WHERE status = 'pendente';
EXPLAIN QUERY PLAN
SELECT id FROM pedidos
WHERE status IN ('pendente', 'pago') AND data_pedido >= '2026-01-01';`,
        opts: ['SCAN pedidos', 'SEARCH pedidos USING COVERING INDEX idx_pend (data_pedido>?)', 'SEARCH pedidos USING INDEX idx_pend (status=?)', 'SCAN pedidos USING COVERING INDEX idx_pend'], a: 0,
        exp: 'O índice não tem os pedidos pagos, então não pode responder a essa consulta. O SQLite só usa um índice parcial quando o WHERE da consulta garante o WHERE do índice; com `status = \'pendente\' AND data_pedido >= ...`, o plano seria `SEARCH pedidos USING COVERING INDEX idx_pend (data_pedido>?)`.' },
      { t: 'fill', q: 'Complete para criar uma tabela organizada pela chave primária, sem o rowid escondido.', code: `CREATE TABLE avaliacao_diaria (
  titulo_id INTEGER, dia TEXT, media REAL,
  PRIMARY KEY (titulo_id, dia)
) WITHOUT ___;`, a: ['ROWID'],
        exp: 'Vale a pena para chaves compostas ou de texto, com linhas pequenas. Para uma chave de uma coluna INTEGER, não: ela já é o próprio rowid.' },
    ] },

    // ───────────────────────── u17l3 ─────────────────────────
    { id: 'u17l3', title: 'Estatísticas, cardinalidade e custo', db: 'loja', items: [
      { t: 'card', title: 'O otimizador estima antes de escolher', md: `Na unidade 14 você viu que o otimizador fica com o plano de menor **custo estimado**. A estimativa começa pela **cardinalidade**: quantas linhas cada passo devolve.

Sem mais informação, para \`col = valor\` o banco supõe valores **uniformes**: linhas ÷ valores distintos. Numa tabela de 1 milhão de pedidos com 5 status, seriam 200 mil por status, mesmo que um status tenha 900 mil e outro, 50.

Por isso os bancos guardam **histogramas** e listas dos valores mais comuns: o PostgreSQL em \`pg_stats\`; o SQL Server e o Oracle nas estatísticas de coluna; o MySQL 8 com \`ANALYZE TABLE ... UPDATE HISTOGRAM\`. O SQLite guarda médias em \`sqlite_stat1\` e só tem histograma (\`sqlite_stat4\`) quando é compilado com essa opção; o do app não é.` },
      { t: 'query', q: 'Veja quanto a suposição uniforme erra em `pedidos`. Colunas: `status`, `real` (quantos pedidos têm aquele status) e `estimado` (total de pedidos ÷ número de status distintos), do status mais frequente para o menos frequente.',
        db: 'loja', ordered: true,
        sol: `SELECT status, COUNT(*) AS real,
       (SELECT COUNT(*) FROM pedidos) * 1.0 / (SELECT COUNT(DISTINCT status) FROM pedidos) AS estimado
FROM pedidos
GROUP BY status
ORDER BY real DESC;`,
        alt: [`SELECT status, COUNT(*) AS real, SUM(COUNT(*)) OVER () * 1.0 / COUNT(*) OVER () AS estimado FROM pedidos GROUP BY status ORDER BY real DESC;`],
        hint: 'O estimado é o mesmo número em todas as linhas. Calcule-o com duas subconsultas: COUNT(*) e COUNT(DISTINCT status).',
        exp: 'A estimativa uniforme é 24 para todos, mas entregue tem 73 (três vezes mais) e pago tem 9. Para "pago", um índice em status é ótimo; para "entregue", a varredura pode sair mais barata. Sem histograma, o otimizador não enxerga essa diferença.' },
      { t: 'card', title: 'Colunas que andam juntas', md: `Com duas condições ligadas por AND, o otimizador costuma supor que elas são **independentes** e multiplica as seletividades.

Em \`clientes\`, 5 dos 40 moram em Brasília e 5 são do DF. A estimativa fica 40 × 5/40 × 5/40 ≈ 0,6 cliente; na verdade são 5, porque a cidade já determina o estado.

Subestimar assim gera planos ruins, como um laço aninhado escolhido para "uma linha" que são milhares. As saídas são estatísticas sobre grupos de colunas: \`CREATE STATISTICS\` no PostgreSQL, grupos de colunas (*column groups*) no Oracle, estatísticas de várias colunas no SQL Server. Às vezes basta filtrar só pela coluna que já determina a outra.

> A Frida não se engana: onde tem sachê, tem barulho de pacote.` },
      { t: 'query', q: 'Calcule a estimativa com independência para `cidade = \'Florianópolis\' AND estado = \'SC\'` e compare com a realidade. Colunas: `estimado` (total de clientes × fração de Florianópolis × fração de SC, 2 casas) e `real`.',
        db: 'loja',
        sol: `SELECT ROUND((SELECT COUNT(*) FROM clientes WHERE cidade = 'Florianópolis') * 1.0
             * (SELECT COUNT(*) FROM clientes WHERE estado = 'SC')
             / (SELECT COUNT(*) FROM clientes), 2) AS estimado,
       (SELECT COUNT(*) FROM clientes WHERE cidade = 'Florianópolis' AND estado = 'SC') AS real;`,
        alt: [`SELECT ROUND(COUNT(*) * (AVG(cidade = 'Florianópolis') * AVG(estado = 'SC')), 2), SUM(cidade = 'Florianópolis' AND estado = 'SC') FROM clientes;`],
        hint: 'n × (a/n) × (b/n) simplifica para a × b / n. Cuidado com a divisão inteira: multiplique por 1.0 antes de dividir.',
        exp: 'A estimativa é 6 × 6 / 40 = 0,9, e a realidade, 6: um erro de quase 7 vezes, só por tratar como independentes duas colunas que não são. Sem o `* 1.0`, a divisão inteira daria 0.' },
      { t: 'mc', q: 'Por causa de duas colunas correlacionadas, o otimizador estimou **1 linha** para um filtro que devolve 50 mil. Que plano ruim costuma sair desse erro?',
        opts: ['Um laço aninhado que faz 50 mil buscas na tabela de dentro', 'Um hash join que monta a tabela hash com as 50 mil linhas', 'Uma varredura completa no lugar de uma busca pelo índice', 'Um merge join sobre duas entradas que já estão ordenadas'], a: 0,
        exp: 'Para "uma linha", o laço aninhado parece imbatível: uma busca só do lado de dentro. Com 50 mil, vira 50 mil buscas, quando um hash join leria cada tabela uma vez. Subestimar empurra para o índice e o laço, não para a varredura.' },
      { t: 'query', q: 'Crie o índice `idx_pedidos_status_data` em `pedidos(status, data_pedido)`, colete as estatísticas do banco e mostre `idx` e `stat` de `sqlite_stat1` para a tabela `pedidos`.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_status_data ON pedidos(status, data_pedido);
ANALYZE;
SELECT idx, stat FROM sqlite_stat1 WHERE tbl = 'pedidos';`,
        check: `SELECT idx, stat FROM sqlite_stat1 WHERE tbl = 'pedidos';`,
        alt: [`CREATE INDEX idx_pedidos_status_data ON pedidos(status, data_pedido);
ANALYZE pedidos;
SELECT idx, stat FROM sqlite_stat1 WHERE tbl = 'pedidos';`],
        hint: 'O comando que coleta as estatísticas é o ANALYZE; a tabela sqlite_stat1 só existe depois dele.',
        exp: '`120 24 1`: 120 linhas no índice; cerca de 24 linhas por valor de status (a média, que esconde os 73 entregues); e 1 linha por par (status, data). Com essa média, o SQLite sabe que a primeira coluna tem muitas repetições e pode usar o índice mesmo sem filtro nela, pulando de um status para o outro: é o *skip scan* que você viu na unidade 14.' },
      { t: 'predict', q: 'Há um índice em `(status, data_pedido)`, e o filtro é **só** pela data. Sem estatísticas, o plano é `SCAN pedidos`. E depois do ANALYZE?', db: 'loja',
        code: `CREATE INDEX ix ON pedidos(status, data_pedido);
ANALYZE;
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE data_pedido >= '2026-06-01';`,
        opts: ['SEARCH pedidos USING INDEX ix (ANY(status) AND data_pedido>?)', 'SCAN pedidos', 'SEARCH pedidos USING INDEX ix (data_pedido>?)', 'SEARCH pedidos USING COVERING INDEX ix (ANY(status) AND data_pedido>?)'], a: 0,
        exp: 'É o *skip scan*: com só 5 status, cada um com cerca de 24 linhas, compensa fazer uma busca por data dentro de cada status (o `ANY(status)`). Não é COVERING porque o `SELECT *` precisa de colunas fora do índice, como `frete`. A documentação do SQLite diz que o skip scan compensa a partir de umas 18 repetições por valor da primeira coluna; sem ANALYZE, ele supõe cerca de 10 e nunca o usa.' },
      { t: 'card', title: 'O preço de juntar e de ordenar', md: `Juntar R (mil linhas) e S (1 milhão) por igualdade custa, aproximadamente:

| Algoritmo | Trabalho |
|---|---|
| laço aninhado sem índice | R × S = 1 bilhão de comparações |
| laço aninhado com índice em S | mil buscas de 3 ou 4 páginas cada |
| hash join | ler R e S uma vez (a hash de R na memória) |
| merge join | ler as duas uma vez, se já vierem ordenadas |

O hash join exige **igualdade**. O SQLite não tem hash join: no lugar, pode montar um **índice automático**, que dura só aquela consulta.

**Ordenação externa**: quando os dados não cabem na memória de ordenação (\`work_mem\` no PostgreSQL, 4 MB por padrão), o banco ordena pedaços que cabem, grava cada um como uma **sequência ordenada** e depois intercala todas.` },
      { t: 'match', q: 'Ligue a situação à estratégia que tende a ser a mais barata.', pairs: [
        ['Poucas linhas de fora e índice na coluna de junção do lado de dentro', 'Laço aninhado com índice'],
        ['Duas tabelas grandes, igualdade e nenhum índice útil', 'Hash join'],
        ['Duas entradas que já chegam ordenadas pela chave da junção', 'Merge join'],
        ['Dados para ordenar maiores que a memória disponível', 'Ordenação externa, intercalando sequências'],
      ], exp: 'Não há algoritmo sempre melhor: o otimizador escolhe pelo tamanho estimado das entradas, pelos índices e pela memória. Por isso uma estimativa errada de cardinalidade pode levar à estratégia errada.' },
      { t: 'mc', q: 'Um ORDER BY precisa ordenar 20 GB com 2 GB de memória de ordenação. Na primeira fase da ordenação externa, quantas sequências ordenadas vão para o disco?',
        opts: ['10', '20', '2', '1'], a: 0,
        exp: 'No algoritmo básico, cada sequência ocupa a memória inteira: 20 ÷ 2 = 10. Na segunda fase, o banco intercala as 10, lendo um pedaço de cada uma por vez. Com mais memória, as sequências ficam maiores e em menor número.' },
      { t: 'predict', q: 'O SQLite não tem hash join, e não há índice em `pedidos(cliente_id)`. O que o plano mostra que ele faz neste LEFT JOIN?', db: 'loja',
        code: `EXPLAIN QUERY PLAN
SELECT c.nome, COUNT(p.id)
FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id;`,
        opts: ['Monta um índice temporário em p.cliente_id e busca nele', 'Varre a tabela pedidos inteira, uma vez para cada cliente', 'Faz um hash join entre as tabelas clientes e pedidos', 'Ordena as duas tabelas pela chave e faz um merge join'], a: 0,
        exp: 'O plano mostra `SEARCH p USING AUTOMATIC COVERING INDEX (cliente_id=?) LEFT-JOIN`, um índice que dura só essa consulta, e um `BLOOM FILTER`, que descarta rápido as buscas sem chance de par. A documentação do SQLite diz que o índice automático é quase um hash join, com uma B-tree no lugar da tabela hash.' },
    ] },

    // ───────────────────────── u17l4 ─────────────────────────
    { id: 'u17l4', title: 'Log, recuperação e o grafo de precedência', db: 'banco', items: [
      { t: 'card', title: 'Escreva no diário primeiro', md: `O **write-ahead log** (WAL, ou *redo log*) tem uma regra: o registro que descreve uma mudança vai para o disco **antes** da página de dados que mudou.

No COMMIT, basta forçar o **log** ao disco (\`fsync\`); as páginas de dados podem ficar na memória e ser gravadas depois. Se o servidor cair, o log tem o que falta para refazer.

A durabilidade depende desse fsync, e trocá-la por velocidade é uma escolha explícita:

- PostgreSQL, \`synchronous_commit = off\`: uma queda pode perder as últimas transações confirmadas, sem corromper o banco.
- MySQL, \`innodb_flush_log_at_trx_commit\` em 0 ou 2: pode perder até cerca de 1 segundo de transações.
- SQLite em WAL com \`synchronous = NORMAL\`: consistente, mas os últimos COMMITs podem sumir numa queda de energia.` },
      { t: 'card', title: 'Checkpoint e recuperação', md: `O log não pode crescer para sempre. O **checkpoint** grava no arquivo de dados as páginas modificadas e marca o ponto do log de onde uma recuperação precisa partir. No SQLite em modo WAL, as mudanças ficam no arquivo \`-wal\` e o checkpoint as copia de volta para o banco (automaticamente, quando o WAL chega a 1000 páginas).

Depois de uma queda, a recuperação do **ARIES** (a tradicional do SQL Server, por exemplo) tem três fases:

1. **Análise**: lê o log desde o último checkpoint e descobre quais transações estavam abertas.
2. **Refazer**: reaplica as mudanças registradas que não chegaram às páginas, até o banco ficar como no instante da queda.
3. **Desfazer**: percorre o log de trás para frente e desfaz as transações que não tinham COMMIT.` },
      { t: 'predict', q: 'A tabela `contas` inteira cabe numa página, e cada UPDATE roda sozinho (autocommit). O `wal_checkpoint` devolve três números: `busy` (0 = não foi bloqueado), `log` (páginas gravadas no WAL) e `checkpointed` (páginas copiadas de volta ao banco). O que sai?', db: 'banco',
        code: `PRAGMA journal_mode = WAL;
UPDATE contas SET saldo = saldo + 10 WHERE id = 1;
UPDATE contas SET saldo = saldo + 10 WHERE id = 2;
PRAGMA wal_checkpoint;`,
        opts: ['busy 0, log 2, checkpointed 2', 'busy 0, log 1, checkpointed 1', 'busy 0, log 2, checkpointed 0', 'busy 0, log 0, checkpointed 0'], a: 0,
        exp: 'O WAL do SQLite guarda páginas inteiras. Cada COMMIT acrescenta a sua cópia da página de contas, então dois autocommits deixam 2 páginas no log, mesmo sendo a mesma página do banco; o checkpoint copiou as 2 de volta. Com os dois UPDATEs numa transação só, seria 1.' },
      { t: 'order', q: 'Ordene o caminho típico de um UPDATE confirmado num banco com WAL, até a página chegar ao arquivo de dados.',
        tokens: ['O UPDATE muda a página na memória e gera um registro no log', 'O COMMIT força o log ao disco (fsync)', 'O banco responde ao cliente que o COMMIT deu certo', 'O checkpoint grava a página modificada no arquivo de dados'],
        exp: 'A confirmação ao cliente só vem depois que o log está no disco: é isso que torna o COMMIT durável. A página de dados pode ir bem depois, no checkpoint; se o banco cair antes, a fase de refazer reaplica a mudança a partir do log. (Um banco também pode gravar uma página antes do COMMIT, quando precisa liberar memória: a regra do WAL só exige que o registro dela vá antes. É por isso que a recuperação também tem a fase de desfazer.)' },
      { t: 'query', q: 'O servidor caiu, e a tabela `diario` tem o log desde o último checkpoint. Faça a **análise**: liste `tx` de cada transação que aparece no log e não chegou ao `COMMIT`, ou seja, as que a recuperação precisa desfazer.',
        db: 'banco',
        setup: `CREATE TABLE diario (lsn INTEGER PRIMARY KEY, tx TEXT NOT NULL, tipo TEXT NOT NULL, conta INTEGER, antes REAL, depois REAL);
INSERT INTO diario VALUES
 (1, 'T1', 'UPDATE', 1, 2500, 2300),
 (2, 'T2', 'UPDATE', 2, 12000, 12500),
 (3, 'T1', 'COMMIT', NULL, NULL, NULL),
 (4, 'T3', 'UPDATE', 1, 2300, 2000),
 (5, 'T2', 'UPDATE', 4, 0, 500),
 (6, 'T3', 'COMMIT', NULL, NULL, NULL),
 (7, 'T2', 'UPDATE', 2, 12500, 11000),
 (8, 'T4', 'UPDATE', 5, 58000, 57000),
 (9, 'T2', 'UPDATE', 2, 11000, 11200),
 (10, 'T5', 'UPDATE', 3, 340.5, 540.5),
 (11, 'T5', 'COMMIT', NULL, NULL, NULL);`,
        show: ['SELECT lsn, tx, tipo, conta, antes, depois FROM diario'],
        sol: `SELECT tx FROM diario
EXCEPT
SELECT tx FROM diario WHERE tipo = 'COMMIT';`,
        alt: [`SELECT DISTINCT tx FROM diario d WHERE NOT EXISTS (SELECT 1 FROM diario c WHERE c.tx = d.tx AND c.tipo = 'COMMIT');`,
          `SELECT tx FROM diario GROUP BY tx HAVING SUM(tipo = 'COMMIT') = 0;`],
        hint: 'Quem aparece no log, menos quem tem COMMIT. Um filtro `tipo <> \'COMMIT\'` não serve: T1 também tem linhas que não são COMMIT.',
        exp: 'T2 e T4 são as perdedoras: as mudanças delas (contas 2, 4 e 5) serão desfeitas. As de T1, T3 e T5 ficam, mesmo que a página ainda não tivesse sido gravada, porque o refazer as reaplica. A conta 1, alterada por T1 e depois por T3, termina com 2000.' },
      { t: 'card', title: 'Onde ficam as versões antigas', md: `Na unidade 15 você viu que o MVCC guarda versões de cada linha. Elas moram em lugares diferentes:

- **PostgreSQL**: na própria tabela. Cada versão tem \`xmin\` (a transação que a criou) e \`xmax\` (a que a apagou ou substituiu). O UPDATE cria uma versão nova e marca a velha; o **VACUUM** (em geral, o autovacuum) libera o espaço das versões que nenhuma transação enxerga mais.
- **InnoDB** e **Oracle**: a tabela guarda a versão atual, e as antigas são remontadas a partir do **undo**. No InnoDB, a *purge* descarta o que ninguém mais precisa.

Num modelo simplificado, supondo que todas as transações citadas já confirmaram, a foto do instante S enxerga a versão com \`xmin ≤ S\` e \`xmax\` vazio ou maior que S.` },
      { t: 'query', q: 'A tabela `versoes` imita as versões do PostgreSQL. Usando a regra do card, liste `conta` e `saldo` como a foto do instante **105** enxerga.',
        db: 'banco',
        setup: `CREATE TABLE versoes (conta INTEGER, saldo REAL, xmin INTEGER, xmax INTEGER);
INSERT INTO versoes VALUES
 (1, 2500, 100, 104), (1, 2300, 104, 112), (1, 2350, 112, NULL),
 (2, 12000, 100, NULL),
 (3, 340.5, 100, 103), (3, 540.5, 103, 108), (3, 500.5, 108, NULL),
 (4, 0, 101, 107),
 (5, 800, 106, NULL),
 (6, -150, 100, 105), (6, -100, 105, NULL),
 (7, 150000, 100, 110);`,
        show: ['SELECT conta, saldo, xmin, xmax FROM versoes'],
        sol: `SELECT conta, saldo FROM versoes
WHERE xmin <= 105 AND (xmax IS NULL OR xmax > 105);`,
        alt: [`SELECT conta, saldo FROM versoes WHERE xmin <= 105 AND COALESCE(xmax, 999999) > 105;`],
        hint: 'Duas condições: a versão já existia (xmin) e ainda não tinha sido apagada ou substituída (xmax). Cuidado com o xmax NULL.',
        exp: 'A foto 105 vê 6 contas: 2300, 12000, 540.5, 0, -100 e 150000. Ela não vê a conta 5, criada depois (106), e vê a conta 4, que a transação 107 apagou depois da foto. Na conta 6, a troca aconteceu exatamente em 105, então a foto já vê a versão nova (-100). Só olhar `xmax IS NULL` daria a versão atual, que é o que uma transação nova veria, não essa foto.' },
      { t: 'mc', q: 'Um UPDATE muda o saldo de uma conta. Onde fica a versão antiga da linha, para as transações que ainda precisam dela?',
        opts: ['No PostgreSQL, na própria tabela; no InnoDB, no undo', 'Nos dois, no undo, fora da tabela', 'Nos dois, na própria tabela, ao lado da nova', 'No PostgreSQL, no undo; no InnoDB, na própria tabela'], a: 0,
        exp: 'Por isso o PostgreSQL precisa do VACUUM para limpar a tabela, e o InnoDB, da purge para limpar o undo. Nos dois, uma transação esquecida aberta impede a limpeza: no PostgreSQL a tabela incha, no InnoDB cresce o undo.' },
      { t: 'card', title: 'O grafo de precedência', md: `Duas operações **conflitam** quando são de transações diferentes, mexem no mesmo item e pelo menos uma grava (leitura com leitura nunca conflita). No **grafo de precedência**, há uma seta Ti → Tj quando uma operação de Ti vem antes de uma operação conflitante de Tj.

| passo | T1 | T2 |
|---|---|---|
| 1 | lê X | |
| 2 | | lê X |
| 3 | grava X | |
| 4 | | grava X |

O passo 1 com o 4 dá T1 → T2; o 2 com o 3 dá T2 → T1. Há **ciclo**: o escalonamento não é serializável por conflito. (É a atualização perdida da unidade 15.)

Sem ciclo, é serializável: ponha cada transação depois das que apontam para ela, e essa é uma ordem em série equivalente.` },
      { t: 'mc', q: 'Monte o grafo de precedência deste escalonamento. Qual ordem em série é equivalente a ele?',
        show: [`SELECT column1 AS passo, column2 AS T1, column3 AS T2, column4 AS T3 FROM (VALUES (1, 'lê A', '', ''), (2, '', 'lê B', ''), (3, 'grava A', '', ''), (4, '', '', 'lê A'), (5, '', 'grava B', ''), (6, '', '', 'grava B'), (7, 'lê C', '', ''), (8, '', 'grava C', ''))`],
        opts: ['T1, depois T2, depois T3', 'T1, depois T3, depois T2', 'T2, depois T1, depois T3', 'Nenhuma: o grafo tem ciclo'], a: 0,
        exp: 'As setas são T1 → T3 (T1 grava A antes de T3 ler), T2 → T3 (B) e T1 → T2 (T1 lê C antes de T2 gravar). Não há ciclo, e a única ordem que respeita as três setas é T1, T2, T3. T1, T3, T2 quebraria a seta T2 → T3, e T2, T1, T3 quebraria a T1 → T2.' },
      { t: 'query', q: 'O mesmo escalonamento está na tabela `esc`, agora com mais dois passos. Calcule as setas do grafo: liste `de` e `para`, sem repetição, para cada par de operações conflitantes (transações diferentes, mesmo item, a de `de` antes, pelo menos uma `grava`).',
        db: 'banco',
        setup: `CREATE TABLE esc (passo INTEGER PRIMARY KEY, tx TEXT, op TEXT, item TEXT);
INSERT INTO esc VALUES
 (1, 'T1', 'lê', 'A'), (2, 'T2', 'lê', 'B'), (3, 'T1', 'grava', 'A'), (4, 'T3', 'lê', 'A'),
 (5, 'T2', 'grava', 'B'), (6, 'T3', 'grava', 'B'), (7, 'T1', 'lê', 'C'), (8, 'T2', 'grava', 'C'),
 (9, 'T3', 'lê', 'D'), (10, 'T2', 'lê', 'D');`,
        show: ['SELECT passo, tx, op, item FROM esc WHERE passo >= 7'],
        sol: `SELECT DISTINCT a.tx AS de, b.tx AS para
FROM esc a JOIN esc b
  ON a.item = b.item AND a.tx <> b.tx AND a.passo < b.passo
WHERE a.op = 'grava' OR b.op = 'grava';`,
        alt: [`SELECT a.tx, b.tx FROM esc a, esc b WHERE a.item = b.item AND a.tx <> b.tx AND a.passo < b.passo AND 'grava' IN (a.op, b.op) GROUP BY a.tx, b.tx;`],
        hint: 'Junte `esc` com ela mesma (apelidos a e b). As quatro condições do enunciado viram o ON e o WHERE.',
        exp: 'Saem as três setas, T1 → T2, T1 → T3 e T2 → T3. Os passos 9 e 10 são duas leituras de D: sem a condição "pelo menos uma grava", apareceria uma seta falsa T3 → T2, que fecharia um ciclo com T2 → T3 e acusaria um problema que não existe.' },
    ] },

    // ───────────────────────── u17l5 ─────────────────────────
    { id: 'u17l5', title: 'Chefão: teoria e motor', db: 'loja', items: [
      { t: 'card', title: 'Hora do chefão', md: `Perguntas de quem entende o motor:

1. As duas consultas são **equivalentes** para quaisquer dados, ou só nestes? (álgebra, NULL, EXCEPT nos dois sentidos)
2. Quantas **páginas** essa busca lê, e onde a linha mora? (fan-out, heap ou clusterizada)
3. A **estimativa** de linhas bate com a realidade? (estatísticas, colunas correlacionadas)
4. O que sobrevive a uma **queda**, e as transações se cruzaram com segurança? (log, recuperação, grafo de precedência)

> A Frida está desconfiada: alguém derrubou o servidor e disse que já estava assim quando chegou.` },
      { t: 'mc', q: 'Qual destas reescritas **pode mudar** o resultado de uma consulta?',
        opts: ['Trocar NOT EXISTS por NOT IN sobre uma coluna que aceita NULL', 'Trocar `A JOIN B` por `B JOIN A`, numa junção interna', 'Trocar `IN (subconsulta)` por um EXISTS correlacionado', 'Aplicar o filtro de uma tabela antes de uma junção interna'], a: 0,
        exp: 'Com NULL de qualquer lado, o NOT IN pode dar UNKNOWN e perder linhas que o NOT EXISTS mantém. As outras três são regras de equivalência: junção interna comuta, IN com subconsulta e EXISTS são semijunções, e a seleção que só usa colunas de uma tabela pode descer para baixo da junção.' },
      { t: 'query', q: 'Continuando a recuperação do `diario`: na fase de **desfazer**, as perdedoras são T2 e T4. Para cada conta alterada por elas, mostre `conta` e `restaurar`: o saldo de **antes** da primeira alteração que uma perdedora fez nessa conta.',
        db: 'banco',
        setup: `CREATE TABLE diario (lsn INTEGER PRIMARY KEY, tx TEXT NOT NULL, tipo TEXT NOT NULL, conta INTEGER, antes REAL, depois REAL);
INSERT INTO diario VALUES
 (1, 'T1', 'UPDATE', 1, 2500, 2300),
 (2, 'T2', 'UPDATE', 2, 12000, 12500),
 (3, 'T1', 'COMMIT', NULL, NULL, NULL),
 (4, 'T3', 'UPDATE', 1, 2300, 2000),
 (5, 'T2', 'UPDATE', 4, 0, 500),
 (6, 'T3', 'COMMIT', NULL, NULL, NULL),
 (7, 'T2', 'UPDATE', 2, 12500, 11000),
 (8, 'T4', 'UPDATE', 5, 58000, 57000),
 (9, 'T2', 'UPDATE', 2, 11000, 11200),
 (10, 'T5', 'UPDATE', 3, 340.5, 540.5),
 (11, 'T5', 'COMMIT', NULL, NULL, NULL);`,
        show: [`SELECT lsn, tx, conta, antes, depois FROM diario WHERE tx IN ('T2', 'T4') AND tipo = 'UPDATE'`],
        sol: `SELECT d.conta, d.antes AS restaurar
FROM diario d
WHERE d.tx IN ('T2', 'T4') AND d.tipo = 'UPDATE'
  AND d.lsn = (SELECT MIN(lsn) FROM diario x
               WHERE x.conta = d.conta AND x.tx IN ('T2', 'T4') AND x.tipo = 'UPDATE');`,
        alt: [`SELECT conta, antes FROM (SELECT conta, antes, ROW_NUMBER() OVER (PARTITION BY conta ORDER BY lsn) AS rn FROM diario WHERE tx IN ('T2', 'T4') AND tipo = 'UPDATE') WHERE rn = 1;`,
          `SELECT conta, antes FROM diario WHERE tx IN ('T2', 'T4') AND tipo = 'UPDATE' AND lsn IN (SELECT MIN(lsn) FROM diario WHERE tx IN ('T2', 'T4') AND tipo = 'UPDATE' GROUP BY conta);`],
        hint: 'A conta 2 foi alterada três vezes por T2. Desfazer de trás para frente termina no `antes` do registro de menor lsn.',
        exp: 'Conta 2 volta a 12000, a 4 a 0 e a 5 a 58000. Desfazendo de trás para frente, o lsn 9 leva a conta 2 a 11000, o 7 a 12500 e o 2 a 12000. O `antes` do último registro (11000) e o maior `antes` (12500) são valores que nunca foram confirmados. No ARIES real, cada passo desfeito ainda ganha um registro próprio no log, para a recuperação não desfazer nada duas vezes se cair de novo.' },
      { t: 'predict', q: 'Na tabela sem rowid, a chave é `(loja_id, produto_id)`. Qual o plano de uma busca **só** por `produto_id`?', db: 'loja',
        code: `CREATE TABLE estoque (
  loja_id INTEGER, produto_id INTEGER, qtd INTEGER NOT NULL,
  PRIMARY KEY (loja_id, produto_id)
) WITHOUT ROWID;
EXPLAIN QUERY PLAN
SELECT qtd FROM estoque WHERE produto_id = 2;`,
        opts: ['SCAN estoque', 'SEARCH estoque USING PRIMARY KEY (produto_id=?)', 'SEARCH estoque USING INDEX sqlite_autoindex_estoque_1 (produto_id=?)', 'SEARCH estoque USING INTEGER PRIMARY KEY (rowid=?)'], a: 0,
        exp: 'A tabela está ordenada por loja e, dentro de cada loja, por produto: a regra do prefixo à esquerda vale para ela como para qualquer índice composto. Buscando por `loja_id`, o plano seria `SEARCH estoque USING PRIMARY KEY (loja_id=?)`. Escolher a ordem da chave de uma tabela clusterizada é escolher qual busca fica barata.' },
      { t: 'query', q: 'Derrete-cérebro: o escalonamento em `esc` não tem nenhum par de transações com setas nos dois sentidos, mas pode ter um ciclo maior. Calcule as setas do grafo (como na lição anterior) e, com uma CTE recursiva, liste `tx` de cada transação que está em algum ciclo.',
        db: 'banco',
        setup: `CREATE TABLE esc (passo INTEGER PRIMARY KEY, tx TEXT, op TEXT, item TEXT);
INSERT INTO esc VALUES
 (1, 'T1', 'lê', 'A'), (2, 'T2', 'grava', 'A'), (3, 'T2', 'lê', 'B'), (4, 'T3', 'grava', 'B'),
 (5, 'T3', 'lê', 'C'), (6, 'T1', 'grava', 'C'), (7, 'T4', 'lê', 'A'), (8, 'T4', 'lê', 'E'), (9, 'T2', 'lê', 'E'),
 (10, 'T5', 'grava', 'F'), (11, 'T3', 'lê', 'F');`,
        show: ['SELECT passo, tx, op, item FROM esc'],
        sol: `WITH RECURSIVE setas AS (
  SELECT DISTINCT a.tx AS de, b.tx AS para
  FROM esc a JOIN esc b
    ON a.item = b.item AND a.tx <> b.tx AND a.passo < b.passo
  WHERE a.op = 'grava' OR b.op = 'grava'
),
caminhos (origem, atual) AS (
  SELECT de, para FROM setas
  UNION
  SELECT c.origem, s.para FROM caminhos c JOIN setas s ON s.de = c.atual
)
SELECT DISTINCT origem AS tx FROM caminhos WHERE origem = atual;`,
        hint: 'Parta de cada seta (origem, destino) e vá estendendo o caminho pelas setas seguintes. Uma transação está num ciclo se algum caminho que sai dela volta para ela. Use UNION, não UNION ALL, para a recursão parar.',
        exp: 'T1 → T2 (A), T2 → T3 (B) e T3 → T1 (C) fecham um ciclo de três, T4 só recebe uma seta de T2 (as duas leituras de E não conflitam), e T5 só manda uma para T3: nenhum caminho volta para eles. Procurar só pares em sentidos opostos não acharia nada. O UNION descarta caminhos (origem, atual) repetidos, e é isso que faz a recursão terminar mesmo com ciclo.' },
      { t: 'mc', q: 'No InnoDB, por que uma chave primária UUID aleatória (16 bytes) costuma custar mais do que um inteiro sequencial?',
        opts: ['Cada índice secundário copia a chave, e as inserções se espalham', 'O InnoDB não aceita índices secundários em tabelas com chave UUID', 'Com UUID, a tabela vira um heap e perde o índice clusterizado', 'Chaves de texto longas obrigam o InnoDB a guardar cada linha duas vezes'], a: 0,
        exp: 'A chave primária é copiada em cada entrada de índice secundário, então uma chave maior deixa todos eles maiores. E, como a tabela é ordenada pela chave, valores aleatórios caem em qualquer folha: a documentação do InnoDB diz que, com inserções fora de ordem, as páginas ficam entre metade e 15/16 cheias, contra 15/16 nas sequenciais.' },
      { t: 'query', q: 'Limpeza: a foto mais antiga ainda aberta é a do instante **110**, e as próximas só podem ser mais novas. Usando a regra de visibilidade da lição anterior, liste `conta`, `saldo` e `xmin` das versões que o VACUUM já pode remover (nenhuma foto de 110 em diante as enxerga).',
        db: 'banco',
        setup: `CREATE TABLE versoes (conta INTEGER, saldo REAL, xmin INTEGER, xmax INTEGER);
INSERT INTO versoes VALUES
 (1, 2500, 100, 104), (1, 2300, 104, 112), (1, 2350, 112, NULL),
 (2, 12000, 100, NULL),
 (3, 340.5, 100, 103), (3, 540.5, 103, 108), (3, 500.5, 108, NULL),
 (4, 0, 101, 107),
 (5, 800, 106, NULL),
 (6, -150, 100, 105), (6, -100, 105, NULL),
 (7, 150000, 100, 110);`,
        show: ['SELECT conta, saldo, xmin, xmax FROM versoes'],
        sol: `SELECT conta, saldo, xmin FROM versoes WHERE xmax <= 110;`,
        alt: [`SELECT conta, saldo, xmin FROM versoes WHERE xmax IS NOT NULL AND xmax <= 110;`,
          `SELECT conta, saldo, xmin FROM versoes WHERE NOT (xmin <= 110 AND (xmax IS NULL OR xmax > 110)) AND xmin <= 110;`],
        hint: 'Uma foto S enxerga a versão se xmin ≤ S e xmax é vazio ou maior que S. Que versões nenhuma foto de 110 em diante enxerga?',
        exp: 'Saem 6 versões: as duas antigas da conta 3, as primeiras das contas 1 e 6 e as contas 4 e 7, apagadas por 107 e por 110. A conta 7 sai porque foi apagada exatamente em 110, e a foto 110 já não a vê. A versão 2300 da conta 1 (xmax 112) fica: a foto 110 ainda a enxerga. É por isso que uma transação antiga aberta impede o VACUUM: a foto dela segura todas as versões substituídas depois.' },
      { t: 'mc', q: 'No PostgreSQL, o `EXPLAIN ANALYZE` de `WHERE cidade = \'Campinas\' AND estado = \'SP\'` mostra `rows=3` estimado e `rows=40000` real. As estatísticas de cada coluna estão em dia. O que resolve?',
        opts: ['CREATE STATISTICS (dependencies) em (cidade, estado) e ANALYZE', 'Um índice novo na coluna cidade, para a busca ficar mais rápida', 'Aumentar o work_mem, para a ordenação caber na memória', 'VACUUM FULL na tabela, para remover as versões mortas das linhas'], a: 0,
        exp: 'Com estatísticas em dia em cada coluna, o erro vem da suposição de independência: a cidade já determina o estado. A estatística de dependências ensina isso ao planejador. Um índice não corrige a estimativa, o work_mem é sobre memória de ordenação e hash, e o VACUUM FULL só compacta a tabela.' },
      { t: 'predict', q: 'Agora os dois UPDATEs estão numa transação só. O que o checkpoint devolve?', db: 'banco',
        code: `PRAGMA journal_mode = WAL;
BEGIN;
UPDATE contas SET saldo = saldo + 10 WHERE id = 1;
UPDATE contas SET saldo = saldo + 10 WHERE id = 2;
COMMIT;
PRAGMA wal_checkpoint;`,
        opts: ['busy 0, log 1, checkpointed 1', 'busy 0, log 2, checkpointed 2', 'busy 0, log 2, checkpointed 1', 'busy 0, log 0, checkpointed 0'], a: 0,
        exp: 'Dentro da transação, a página de contas é alterada duas vezes na memória, mas o COMMIT grava no WAL só a versão final dela: 1 página. Agrupar escritas numa transação também economiza log, e é um dos motivos de cargas em lote serem mais rápidas dentro de um BEGIN ... COMMIT.' },
      { t: 'match', q: 'Ligue cada conceito da unidade à sua definição.', pairs: [
        ['Semijunção', 'Linhas de fora com algum par, cada uma uma vez'],
        ['Fan-out', 'Quantas entradas cabem num nó da árvore'],
        ['Histograma', 'Como os valores de uma coluna se distribuem'],
        ['Checkpoint', 'Grava as páginas e encurta o log a refazer'],
        ['Grafo de precedência', 'Com ciclo, não é serializável por conflito'],
      ], exp: 'Cada um responde a uma pergunta do chefão: equivalência, custo em páginas, estimativa, queda e concorrência.' },
    ] },
  ]
}]);
