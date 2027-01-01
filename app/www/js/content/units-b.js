// Frida — trilha principal, unidades 9 a 16 (CTEs até Rumo ao trabalho).
window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u09', n: 9, title: 'CTEs: consultas em etapas',
  desc: 'WITH, CTEs encadeadas e recursivas para hierarquias, sequências e calendários.',
  color: 'lavender', mood: 'desconfiada',
  lessons: [
    // ───────────────────────── u09l1 ─────────────────────────
    { id: 'u09l1', title: 'WITH: dando nome a uma consulta', db: 'loja', items: [
      { t: 'card', title: 'O que é uma CTE', md: `Uma **CTE** (*Common Table Expression*) é uma consulta com nome, declarada com \`WITH\` antes do \`SELECT\` principal. Dentro da instrução, você usa esse nome como se fosse uma tabela.

\`\`\`sql:loja
WITH pagos AS (
  SELECT id, cliente_id, frete
  FROM pedidos
  WHERE status = 'pago'
)
SELECT cliente_id, frete
FROM pagos
ORDER BY frete DESC;
\`\`\`

A CTE \`pagos\` existe **só durante essa instrução**. Ela não é salva no banco e some quando a consulta termina.

> Pense na CTE como um potinho com etiqueta: você separa a ração antes e depois serve. A Frida aprova a organização.` },
      { t: 'card', title: 'Por que usar', md: `Uma CTE faz a mesma coisa que uma subconsulta no \`FROM\`, mas lê de cima para baixo, como uma receita:

1. Primeiro você define as etapas, cada uma com um nome que explica o que ela é.
2. Depois escreve a consulta final usando esses nomes.

Vantagens práticas:

- **Legibilidade**: \`WITH clientes_ativos AS (...)\` diz o que é, sem o leitor decifrar parênteses aninhados.
- **Reuso**: a mesma CTE pode ser citada várias vezes na consulta principal.
- **Depuração**: dá para testar cada etapa sozinha trocando o \`SELECT\` final por \`SELECT * FROM etapa\`.

CTEs funcionam em SQLite, PostgreSQL, MySQL 8+, SQL Server e Oracle.` },
      { t: 'mc', q: 'Você roda os dois comandos abaixo, um depois do outro. O que acontece?', code: `WITH caros AS (SELECT * FROM produtos WHERE preco > 300)
SELECT COUNT(*) FROM caros;

SELECT nome FROM caros;`,
        opts: ['O primeiro funciona; o segundo dá erro: `caros` já não existe', 'Os dois funcionam: a CTE fica salva até fechar o app', 'Os dois dão erro: uma CTE não pode usar SELECT *', 'O segundo funciona e lista os nomes, porque a CTE virou uma view'], a: 0,
        exp: 'A CTE vale só para a instrução em que foi declarada; depois do `;` ela some. Para reaproveitar em outras consultas, crie uma VIEW (unidade 16) ou repita o WITH.' },
      { t: 'query', q: 'Usando uma CTE chamada `ativos` com os produtos de `ativo = 1`, liste `nome` e `preco` dos produtos ativos com preço abaixo de 60.',
        db: 'loja', starter: `WITH ativos AS (

)
SELECT `,
        sol: `WITH ativos AS (SELECT nome, preco FROM produtos WHERE ativo = 1)
SELECT nome, preco FROM ativos WHERE preco < 60;`,
        exp: 'A CTE filtra os ativos e a consulta principal aplica o filtro de preço: saem 8 produtos. Sem o filtro de ativos, o Halter 2kg e a Agenda 2027, que estão inativos, entrariam por engano. O resultado é o mesmo de um WHERE com as duas condições, mas cada etapa fica com seu nome.' },
      { t: 'order', q: 'Monte uma consulta com CTE que lista os nomes dos produtos caros.',
        tokens: ['WITH', 'caros AS', '(SELECT * FROM produtos WHERE preco > 300)', 'SELECT nome', 'FROM caros'],
        extra: ['GROUP BY caros', 'AS WITH'],
        exp: 'A ordem é: WITH, nome da CTE, AS, o corpo entre parênteses e, por fim, a consulta principal que usa o nome.' },
      { t: 'predict', q: 'Qual o resultado?', db: 'loja', code: `WITH t AS (
  SELECT 3 AS x
  UNION ALL
  SELECT 4
)
SELECT SUM(x) * COUNT(*) FROM t;`,
        opts: ['14', '7', '12', 'Erro: a tabela t não existe'], a: 0,
        exp: 'A CTE `t` tem duas linhas (3 e 4). SUM(x) = 7 e COUNT(*) = 2, então 7 × 2 = 14.' },
      { t: 'query', q: 'Crie uma CTE `gastos` com `cliente_id` e o total gasto (soma de `quantidade * preco_unit` dos itens de pedidos que **não** estão cancelados). Depois liste `nome` do cliente e o total arredondado a 2 casas, só de quem gastou mais de 4000, do maior total para o menor.',
        db: 'loja', ordered: true,
        sol: `WITH gastos AS (
  SELECT p.cliente_id, SUM(i.quantidade * i.preco_unit) AS total
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY p.cliente_id
)
SELECT c.nome, ROUND(g.total, 2) AS total
FROM gastos g
JOIN clientes c ON c.id = g.cliente_id
WHERE g.total > 4000
ORDER BY g.total DESC;`,
        hints: ['Dentro da CTE vai uma consulta comum de total por cliente (pedidos com itens, sem os cancelados). Fora dela, trate `gastos` como uma tabela.', 'Na consulta de fora, junte `gastos` com `clientes` para trocar o `cliente_id` pelo nome.'],
        exp: 'A CTE resolve a agregação por cliente; a consulta principal só junta o nome e filtra. Filtrar `total > 4000` fora da CTE dispensa o HAVING.' },
      { t: 'query', q: 'O time de vendas quer premiar quem mais gastou. Com uma CTE `gastos` (cliente e total gasto em pedidos não cancelados), liste `nome` e `total` (2 casas) do cliente ou dos clientes com o **maior** total. Use a CTE duas vezes: uma para achar o máximo e outra para filtrar, assim um empate no topo não fica de fora. (Neste exercício, o banco ganhou o pedido 121, um pedido grande do cliente Gael Pereira.)',
        db: 'loja',
        setup: `INSERT INTO pedidos (id, cliente_id, data_pedido, status, frete) VALUES (121, 12, '2026-12-28', 'pago', 0);
INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unit) VALUES (121, 10, 4, 899), (121, 7, 2, 459.9), (121, 6, 2, 361.66);`,
        sol: `WITH gastos AS (
  SELECT p.cliente_id, SUM(i.quantidade * i.preco_unit) AS total
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY p.cliente_id
)
SELECT c.nome, ROUND(g.total, 2) AS total
FROM gastos g
JOIN clientes c ON c.id = g.cliente_id
WHERE g.total = (SELECT MAX(total) FROM gastos);`,
        hints: ['Uma CTE pode ser lida mais de uma vez na mesma consulta: no FROM e também dentro de uma subconsulta no WHERE.', 'Filtre com `WHERE g.total = (SELECT MAX(total) FROM gastos)`.'],
        exp: 'Com o pedido 121, Gael Pereira empata com Theo Rodrigues no topo: os dois somam 5239.12. Com `ORDER BY total DESC LIMIT 1`, um deles sumiria do prêmio. Citar a CTE duas vezes evita repetir a agregação inteira.' },
      { t: 'query', q: 'Use uma CTE `media` com uma única coluna, `valor`, igual ao preço médio de todos os produtos. Liste `nome` e `preco` dos produtos com preço acima dessa média, do mais caro para o mais barato.',
        db: 'loja', ordered: true,
        sol: `WITH media AS (SELECT AVG(preco) AS valor FROM produtos)
SELECT p.nome, p.preco
FROM produtos p, media m
WHERE p.preco > m.valor
ORDER BY p.preco DESC;`,
        alt: [`WITH media AS (SELECT AVG(preco) AS valor FROM produtos)
SELECT nome, preco FROM produtos WHERE preco > (SELECT valor FROM media) ORDER BY preco DESC;`],
        exp: 'A CTE tem uma linha só, então juntá-la com produtos (vírgula ou CROSS JOIN) não multiplica linhas. Também vale usar `(SELECT valor FROM media)` no WHERE.' },
      { t: 'mc', q: 'Uma CTE não recursiva e uma subconsulta no FROM com o mesmo conteúdo, em geral…',
        opts: ['Dão o mesmo resultado; muda a legibilidade', 'Dão resultados diferentes: a CTE roda antes', 'A CTE é sempre mais rápida, porque fica em cache', 'A subconsulta no FROM não aceita GROUP BY'], a: 0,
        exp: 'Logicamente são equivalentes. A velocidade depende do otimizador de cada banco, não da forma escrita.' },
    ] },

    // ───────────────────────── u09l2 ─────────────────────────
    { id: 'u09l2', title: 'Várias CTEs encadeadas', db: 'loja', items: [
      { t: 'card', title: 'Uma etapa usa a outra', md: `Você pode declarar várias CTEs com **um único** \`WITH\`, separadas por vírgula. Cada CTE pode usar as que vieram antes dela.

\`\`\`sql:loja
WITH receita AS (
  SELECT pedido_id, SUM(quantidade * preco_unit) AS valor
  FROM itens_pedido
  GROUP BY pedido_id
),
por_status AS (
  SELECT p.status, SUM(r.valor) AS total
  FROM pedidos p
  JOIN receita r ON r.pedido_id = p.id
  GROUP BY p.status
)
SELECT status, ROUND(total, 2) AS total
FROM por_status
ORDER BY total DESC;
\`\`\`

Leia como uma esteira: \`receita\` calcula o valor de cada pedido, \`por_status\` soma por status e o SELECT final só formata.` },
      { t: 'card', title: 'CTE e desempenho', md: `Escrever em etapas não obriga o banco a executar em etapas.

- **PostgreSQL**: uma CTE simples citada **uma vez** é incorporada à consulta principal, como uma subconsulta. Dá para forçar com \`AS MATERIALIZED\` (calcular uma vez e guardar) ou \`AS NOT MATERIALIZED\`. Em versões antigas, toda CTE era calculada à parte, e muita gente ainda escreve pensando nisso.
- **SQLite**: também aceita \`MATERIALIZED\` (que ele sempre respeita) e \`NOT MATERIALIZED\` (só uma dica: ele ainda pode materializar).
- **SQL Server**: trata a CTE como uma subconsulta expandida; se ela for citada duas vezes, pode ser calculada duas vezes.

> Escreva para quem vai ler. Otimize depois, olhando o plano de execução.` },
      { t: 'mc', q: 'Qual destas é a sintaxe correta para duas CTEs?',
        opts: ['WITH a AS (...), b AS (...) SELECT ...', 'WITH a AS (...) WITH b AS (...) SELECT ...', 'WITH a AS (...); b AS (...) SELECT ...', 'WITH a, b AS (...) SELECT ...'], a: 0,
        exp: 'Um `WITH` só, com as CTEs separadas por vírgula. Um segundo WITH logo depois é erro de sintaxe, e o `;` encerraria a instrução.' },
      { t: 'predict', q: 'Qual valor sai?', db: 'loja', code: `WITH a AS (SELECT 10 AS v),
     b AS (SELECT v * 2 AS v FROM a),
     c AS (SELECT v + 1 AS v FROM b)
SELECT v FROM c;`,
        opts: ['21', '12', '22', '11'], a: 0,
        exp: '`a` dá 10, `b` dobra para 20 e `c` soma 1, chegando a 21. Cada CTE lê a anterior.' },
      { t: 'query', q: 'Com duas CTEs: `receita_cat` (nome da categoria e receita = soma de `quantidade * preco_unit` dos itens de pedidos não cancelados) e `media` (média dessas receitas). Liste `categoria` e `receita` (2 casas) das categorias com receita **acima da média**, da maior para a menor.',
        db: 'loja', ordered: true,
        sol: `WITH receita_cat AS (
  SELECT c.nome AS categoria, SUM(i.quantidade * i.preco_unit) AS receita
  FROM itens_pedido i
  JOIN pedidos pe ON pe.id = i.pedido_id
  JOIN produtos p ON p.id = i.produto_id
  JOIN categorias c ON c.id = p.categoria_id
  WHERE pe.status <> 'cancelado'
  GROUP BY c.nome
),
media AS (SELECT AVG(receita) AS m FROM receita_cat)
SELECT categoria, ROUND(receita, 2) AS receita
FROM receita_cat
WHERE receita > (SELECT m FROM media)
ORDER BY receita DESC;`,
        hint: 'A segunda CTE lê a primeira: SELECT AVG(receita) FROM receita_cat.',
        exp: 'Só Eletrônicos e Pet ficam acima da média, porque Eletrônicos puxa a média para cima. A segunda CTE reaproveita a primeira em vez de repetir os JOINs.' },
      { t: 'query', q: 'Com uma CTE `primeira` (cada `cliente_id` e a data do seu primeiro pedido), conte quantos clientes fizeram a primeira compra em cada ano. Colunas: `ano` (texto, ex.: \'2025\') e `novos`, ordenado por ano.',
        db: 'loja', ordered: true,
        sol: `WITH primeira AS (
  SELECT cliente_id, MIN(data_pedido) AS dia
  FROM pedidos
  GROUP BY cliente_id
)
SELECT strftime('%Y', dia) AS ano, COUNT(*) AS novos
FROM primeira
GROUP BY ano
ORDER BY ano;`,
        alt: [`WITH primeira AS (SELECT cliente_id, MIN(data_pedido) AS dia FROM pedidos GROUP BY cliente_id)
SELECT substr(dia, 1, 4) AS ano, COUNT(*) FROM primeira GROUP BY 1 ORDER BY 1;`],
        exp: 'Primeiro se acha a data de estreia de cada cliente; só depois se agrupa por ano. Agrupar direto `pedidos` por ano contaria clientes que voltaram a comprar.' },
      { t: 'predict', q: 'O pedido 1 tem 2 itens e um único pagamento de 621.67. Quanto esta consulta devolve?', db: 'loja', code: `SELECT ROUND(SUM(g.valor), 2) AS pago
FROM itens_pedido i
JOIN pagamentos g ON g.pedido_id = i.pedido_id
WHERE i.pedido_id = 1;`,
        opts: ['1243.34', '621.67', '310.84', '2'], a: 0,
        exp: 'O JOIN repete o pagamento uma vez para cada item: 2 linhas com 621.67, somando o dobro. Quando duas tabelas filhas (itens e pagamentos) entram no mesmo JOIN, agregue cada uma na sua CTE e só depois junte.' },
      { t: 'query', q: 'Com uma CTE `compradores` (ids distintos de clientes que têm pelo menos um pedido), liste `estado` e `qtd` de compradores por estado, do maior para o menor; em caso de empate, estado em ordem alfabética.',
        db: 'loja', ordered: true,
        sol: `WITH compradores AS (SELECT DISTINCT cliente_id FROM pedidos)
SELECT c.estado, COUNT(*) AS qtd
FROM compradores x
JOIN clientes c ON c.id = x.cliente_id
GROUP BY c.estado
ORDER BY qtd DESC, c.estado;`,
        exp: 'O DISTINCT na CTE garante uma linha por cliente; sem ele, quem fez vários pedidos seria contado várias vezes.' },
      { t: 'query', q: 'O financeiro quer, por método de pagamento, quanto entrou e quantas unidades esses pedidos tinham. Use uma CTE `qtd` com o total de unidades (`SUM(quantidade)`) por pedido e junte-a a `pagamentos`. Colunas: `metodo`, `pedidos` (quantidade de pagamentos), `valor_pago` (2 casas) e `unidades`, do maior valor pago para o menor.',
        db: 'loja', ordered: true,
        sol: `WITH qtd AS (
  SELECT pedido_id, SUM(quantidade) AS unidades
  FROM itens_pedido
  GROUP BY pedido_id
)
SELECT g.metodo, COUNT(*) AS pedidos, ROUND(SUM(g.valor), 2) AS valor_pago, SUM(q.unidades) AS unidades
FROM pagamentos g
JOIN qtd q ON q.pedido_id = g.pedido_id
GROUP BY g.metodo
ORDER BY valor_pago DESC;`,
        hint: 'Se você juntar pagamentos direto com itens_pedido, cada pagamento se repete uma vez por item. Reduza os itens a uma linha por pedido antes.',
        exp: 'Cartão lidera com 38763.12 em 47 pagamentos. Juntando pagamentos direto com itens, o cartão apareceria com 118104.7, três vezes mais: cada pagamento seria somado uma vez por item. Agregar na CTE deixa as duas tabelas no mesmo grão (uma linha por pedido).' },
    ] },

    // ───────────────────────── u09l3 ─────────────────────────
    { id: 'u09l3', title: 'CTE recursiva: hierarquias', db: 'rh', items: [
      { t: 'card', title: 'Anatomia da recursão', md: `Na tabela \`funcionarios\`, cada pessoa aponta para o chefe em \`gerente_id\`. Para achar **toda** a equipe abaixo de alguém, use uma CTE recursiva:

\`\`\`sql:rh
WITH RECURSIVE equipe(id, nome, nivel) AS (
  SELECT id, nome, 1 FROM funcionarios WHERE gerente_id = 2
  UNION ALL
  SELECT f.id, f.nome, e.nivel + 1
  FROM funcionarios f
  JOIN equipe e ON f.gerente_id = e.id
)
SELECT * FROM equipe;
\`\`\`

Os nomes entre parênteses depois de \`equipe\` batizam as colunas da CTE, na ordem em que o SELECT as devolve.

1. **Âncora** (antes do \`UNION ALL\`): roda uma vez e acha os subordinados diretos do Rafael (id 2).
2. **Passo recursivo**: junta \`funcionarios\` com as linhas da rodada anterior.
3. O banco repete o passo até ele não devolver nenhuma linha nova.` },
      { t: 'card', title: 'Cada banco com seu jeito', md: `| Banco | Como escreve |
|---|---|
| PostgreSQL, MySQL 8+ | \`WITH RECURSIVE\` (obrigatório) |
| SQLite | \`WITH RECURSIVE\` (a palavra é opcional, mas deixa claro) |
| SQL Server | só \`WITH\`, sem \`RECURSIVE\` |
| Oracle | só \`WITH\` (ou o antigo \`CONNECT BY\`) |

Regras da CTE recursiva no padrão SQL: a âncora vem primeiro, depois \`UNION ALL\` (ou \`UNION\`), e o passo recursivo cita a própria CTE **uma vez**, sem agregação.

> Igual à Frida descendo a escada: um degrau por rodada, até não ter mais degrau.` },
      { t: 'order', q: 'Monte a CTE que sobe a cadeia de chefes do funcionário 9.',
        tokens: ['WITH RECURSIVE chefes(id) AS (', 'SELECT gerente_id FROM funcionarios WHERE id = 9', 'UNION ALL', 'SELECT f.gerente_id FROM funcionarios f JOIN chefes c ON f.id = c.id', ')', 'SELECT * FROM chefes'],
        extra: ['SELECT f.id FROM funcionarios f JOIN chefes c ON f.gerente_id = c.id'],
        exp: 'Âncora (o chefe direto), UNION ALL, passo recursivo (o chefe do chefe) e o SELECT final. Repare que a última linha da CTE será NULL, que é o "chefe" da CEO. O bloco com `f.gerente_id = c.id` faria o contrário: desceria para os subordinados.' },
      { t: 'query', q: 'Liste todos os subordinados, diretos e indiretos, de **Paula Viana** (id 3). Colunas: `nome` e `nivel` (1 = subordinado direto, 2 = subordinado de subordinado…), ordenado por nivel e depois por nome.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE equipe(id, nivel) AS (
  SELECT id, 1 FROM funcionarios WHERE gerente_id = 3
  UNION ALL
  SELECT f.id, e.nivel + 1
  FROM funcionarios f JOIN equipe e ON f.gerente_id = e.id
)
SELECT f.nome, e.nivel
FROM equipe e JOIN funcionarios f ON f.id = e.id
ORDER BY e.nivel, f.nome;`,
        hints: ['A âncora são os subordinados diretos da Paula, com nível 1. O passo procura quem tem como gerente alguém que já está na lista e soma 1 ao nível.', 'Âncora: `WHERE gerente_id = 3`. Passo: `JOIN equipe e ON f.gerente_id = e.id`.'],
        exp: 'A âncora acha Giulia, Hugo e Ingrid; o passo acha Jonas (equipe da Giulia) e Telma (equipe do Hugo). Depois a recursão não encontra mais ninguém e para.' },
      { t: 'query', q: 'Mostre a cadeia de comando **acima** de Ulisses Neri (id 25), do chefe imediato até a CEO. Colunas: `nome` e `cargo`, na ordem da subida.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE acima(id, passo) AS (
  SELECT gerente_id, 1 FROM funcionarios WHERE id = 25
  UNION ALL
  SELECT f.gerente_id, a.passo + 1
  FROM funcionarios f JOIN acima a ON f.id = a.id
  WHERE f.gerente_id IS NOT NULL
)
SELECT f.nome, f.cargo
FROM acima a JOIN funcionarios f ON f.id = a.id
ORDER BY a.passo;`,
        hint: 'Guarde um contador (passo) para ordenar a subida. Pare quando gerente_id for NULL.',
        exp: 'A recursão vai de filho para pai: Bianca, Lucas, Rafael e Marina. O contador `passo` mantém a ordem, já que sem ORDER BY o banco não garante ordem nenhuma.' },
      { t: 'mc', q: 'O que faz uma CTE recursiva parar?',
        opts: ['O passo recursivo não devolver nenhuma linha nova', 'O banco atingir o limite padrão de 10 rodadas', 'A âncora devolver NULL na primeira rodada', 'Um ORDER BY na consulta final'], a: 0,
        exp: 'A cada rodada o passo recebe só as linhas da rodada anterior. Quando ele devolve zero linhas, a recursão termina. Se ele nunca ficar vazio, ela não termina.' },
      { t: 'query', q: 'Monte o organograma por níveis a partir da CEO (nível 0). Colunas: `nivel` e `qtd` (quantas pessoas há nesse nível), ordenado por nivel.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE org(id, nivel) AS (
  SELECT id, 0 FROM funcionarios WHERE gerente_id IS NULL
  UNION ALL
  SELECT f.id, o.nivel + 1 FROM funcionarios f JOIN org o ON f.gerente_id = o.id
)
SELECT nivel, COUNT(*) AS qtd FROM org GROUP BY nivel ORDER BY nivel;`,
        exp: 'A âncora pega quem não tem gerente (a CEO). A agregação vai na consulta final, porque o passo recursivo não pode ter GROUP BY.' },
      { t: 'predict', q: 'O que sai desta consulta?', db: 'rh', show: [`SELECT id, nome, gerente_id FROM funcionarios WHERE id IN (1, 2, 7, 9)`], code: `WITH RECURSIVE cad(id, caminho) AS (
  SELECT id, nome FROM funcionarios WHERE id = 1
  UNION ALL
  SELECT f.id, c.caminho || ' > ' || f.nome
  FROM funcionarios f JOIN cad c ON f.gerente_id = c.id
)
SELECT caminho FROM cad WHERE id = 9;`,
        opts: ['Marina Duarte > Rafael Torres > Lucas Prado > Caio Barros', 'Caio Barros > Lucas Prado > Rafael Torres > Marina Duarte', 'Marina Duarte > Caio Barros', 'Caio Barros'], a: 0,
        exp: 'O caminho começa na CEO e cada rodada acrescenta o nome do subordinado no fim. Caio (9) responde a Lucas (7), que responde a Rafael (2), que responde a Marina (1).' },
      { t: 'fill', q: 'No PostgreSQL esta consulta dá erro sem a palavra que falta. Complete.', code: `WITH ___ subs(id) AS (
  SELECT id FROM funcionarios WHERE gerente_id = 2
  UNION ALL
  SELECT f.id FROM funcionarios f JOIN subs s ON f.gerente_id = s.id
)
SELECT COUNT(*) FROM subs;`, a: ['RECURSIVE'],
        exp: 'PostgreSQL e MySQL exigem `WITH RECURSIVE` quando a CTE cita a si mesma. O SQLite aceita sem, e o SQL Server não aceita a palavra.' },
      { t: 'query', q: 'Calcule a folha de pagamento da área do **Rafael Torres** (id 2): a soma dos salários dele e de todos abaixo dele, direta ou indiretamente. Uma coluna: `total`.',
        db: 'rh',
        sol: `WITH RECURSIVE area(id) AS (
  SELECT 2
  UNION ALL
  SELECT f.id FROM funcionarios f JOIN area a ON f.gerente_id = a.id
)
SELECT SUM(f.salario) AS total
FROM area a JOIN funcionarios f ON f.id = a.id;`,
        exp: 'Colocar o próprio Rafael na âncora (`SELECT 2`) já o inclui na soma. O total dá 105000.' },
      { t: 'mc', q: 'Esta CTE deveria listar a equipe abaixo do Rafael (id 2), mas devolve o próprio Rafael, a CEO e até um NULL. Qual é o erro?', code: `WITH RECURSIVE equipe(id) AS (
  SELECT id FROM funcionarios WHERE gerente_id = 2
  UNION ALL
  SELECT f.gerente_id
  FROM funcionarios f JOIN equipe e ON f.id = e.id
)
SELECT * FROM equipe;`,
        opts: ['O passo sobe: deveria trazer `f.id` com `ON f.gerente_id = e.id`', 'O JOIN deveria ser LEFT JOIN, para não perder quem não tem chefe', 'A âncora deveria ser `WHERE id = 2`, e não `gerente_id = 2`', 'UNION ALL deveria ser UNION, para não repetir linhas'], a: 0,
        exp: 'Com `ON f.id = e.id` e `SELECT f.gerente_id`, cada rodada pega o chefe de quem já está na lista, ou seja, sobe: Lucas e Fábio levam ao Rafael, o Rafael leva à Marina e a Marina leva ao NULL. Para descer, procure quem tem como gerente alguém da lista (`f.gerente_id = e.id`) e traga `f.id`. Trocar por UNION só esconderia as repetições, sem corrigir a direção.' },
    ] },

    // ───────────────────────── u09l4 ─────────────────────────
    { id: 'u09l4', title: 'Sequências, calendários e limites', db: 'loja', items: [
      { t: 'card', title: 'Gerando números', md: `A recursão não precisa de tabela nenhuma. Dá para gerar uma sequência do zero:

\`\`\`sql:loja
WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 5
)
SELECT x FROM n;
\`\`\`

O \`WHERE x < 5\` no passo recursivo é a **condição de parada**: quando x chega a 5, o passo não gera mais nada.

Outros bancos têm atalhos: \`generate_series(1, 5)\` no PostgreSQL e \`GENERATE_SERIES\` nas versões recentes do SQL Server. No SQLite ela vem como extensão, que não está disponível aqui, por isso a CTE recursiva é o jeito garantido.` },
      { t: 'card', title: 'Calendário sem buracos', md: `Relatórios por dia costumam "pular" dias sem vendas. A solução: gerar um calendário e fazer \`LEFT JOIN\`.

\`\`\`sql:loja
WITH RECURSIVE cal(dia) AS (
  SELECT '2026-12-08'
  UNION ALL
  SELECT date(dia, '+1 day') FROM cal WHERE dia < '2026-12-14'
)
SELECT c.dia, COUNT(p.id) AS pedidos
FROM cal c
LEFT JOIN pedidos p ON p.data_pedido = c.dia
GROUP BY c.dia;
\`\`\`

\`COUNT(p.id)\` dá 0 nos dias sem pedido, porque conta só valores não nulos. Com \`COUNT(*)\` esses dias apareceriam com 1.` },
      { t: 'card', title: 'Limites de recursão', md: `Se o passo nunca fica vazio, a recursão é infinita:

- **SQLite e PostgreSQL**: sem limite padrão; roda até você cancelar. No SQLite, um \`LIMIT\` dentro da CTE recursiva sempre a interrompe; na consulta final, costuma interromper (se ela não ordenar nem agrupar), sem garantia.
- **SQL Server**: para em 100 níveis; mude com \`OPTION (MAXRECURSION n)\` (0 = sem limite).
- **MySQL 8**: para em 1000 (\`cte_max_recursion_depth\`).

Em grafos com ciclos (A → B → A), \`UNION\` no lugar de \`UNION ALL\` descarta linhas repetidas e ajuda a parar, **desde que** a linha não carregue contador nem caminho: aí ela nunca se repete, e é preciso limitar o nível ou checar o caminho. O PostgreSQL tem ainda a cláusula \`CYCLE\`.

> A Frida também entra em loop: comer, dormir, derrubar vaso. Ela para quando a ração acaba.` },
      { t: 'query', q: 'Gere os números de 1 a 10 com seus quadrados. Colunas: `x` e `quadrado`, ordenado por x.',
        db: 'loja', ordered: true,
        sol: `WITH RECURSIVE n(x) AS (
  SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 10
)
SELECT x, x * x AS quadrado FROM n ORDER BY x;`,
        exp: 'A condição `x < 10` no passo faz a última linha gerada ser 10. O quadrado é calculado na consulta final.' },
      { t: 'fill', q: 'Complete o passo que avança o calendário um dia por rodada.', code: `WITH RECURSIVE cal(dia) AS (
  SELECT '2026-12-01'
  UNION ALL
  SELECT date(dia, ___) FROM cal WHERE dia < '2026-12-31'
)
SELECT COUNT(*) FROM cal;`, a: ["'+1 day'", "'+1 days'", "'1 day'", "'1 days'", "'+24 hours'"],
        exp: "No SQLite, `date(d, '+1 day')` soma um dia (aceita também '+1 days', e o sinal de + é opcional). Use aspas simples: o modificador é um texto. No PostgreSQL seria `dia + INTERVAL '1 day'` e no SQL Server `DATEADD(day, 1, dia)`." },
      { t: 'query', q: 'Monte o calendário de 2026-12-01 a 2026-12-14 com a quantidade de pedidos de cada dia, mostrando 0 nos dias sem pedido. Colunas: `dia` e `pedidos`, ordenado por dia.',
        db: 'loja', ordered: true,
        sol: `WITH RECURSIVE cal(dia) AS (
  SELECT '2026-12-01'
  UNION ALL
  SELECT date(dia, '+1 day') FROM cal WHERE dia < '2026-12-14'
)
SELECT c.dia, COUNT(p.id) AS pedidos
FROM cal c LEFT JOIN pedidos p ON p.data_pedido = c.dia
GROUP BY c.dia
ORDER BY c.dia;`,
        hint: 'LEFT JOIN do calendário com pedidos e COUNT(p.id), não COUNT(*).',
        exp: 'São 14 linhas, quase todas com 0. Sem o calendário, a consulta mostraria só os dias com pedido, e um gráfico feito com ela ficaria enganoso.' },
      { t: 'mc', q: 'Onde a condição de parada precisa estar para a recursão terminar?',
        opts: ['No WHERE do passo recursivo', 'No WHERE da consulta final', 'No ORDER BY da âncora', 'Em qualquer lugar, tanto faz'], a: 0,
        exp: 'Um WHERE na consulta final só filtra o que já foi gerado; a geração continuaria para sempre. (No SQLite, um LIMIT numa consulta final simples costuma interromper a geração, mas isso não é garantido.)' },
      { t: 'predict', q: 'Qual o resultado?', db: 'loja', code: `WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x * 2 FROM n WHERE x < 100
)
SELECT MAX(x) FROM n;`,
        opts: ['128', '64', '100', '256'], a: 0,
        exp: 'A condição olha o valor da rodada anterior: 64 < 100, então ainda gera 128. Com 128 a condição falha e a recursão para. Por isso o máximo passa de 100.' },
      { t: 'query', q: 'Gere os 10 primeiros números de Fibonacci (0, 1, 1, 2, 3…). Colunas: `n` (posição, de 1 a 10) e `fib`, ordenado por n.',
        db: 'loja', ordered: true,
        sol: `WITH RECURSIVE f(n, a, b) AS (
  SELECT 1, 0, 1
  UNION ALL
  SELECT n + 1, b, a + b FROM f WHERE n < 10
)
SELECT n, a AS fib FROM f ORDER BY n;`,
        hint: 'Carregue dois valores por linha: o atual (a) e o próximo (b). O passo vira (b, a + b).',
        exp: 'A CTE pode ter várias colunas de "estado". Cada rodada desloca o par (a, b) para (b, a+b), e o 10º termo é 34.' },
      { t: 'mc', q: 'Um relatório no SQL Server percorre uma árvore de categorias com 150 níveis e sempre falha com erro ao passar do nível 100. O que resolve?',
        opts: ['Acrescentar `OPTION (MAXRECURSION 200)` no fim da consulta', 'Trocar UNION ALL por UNION', 'Colocar uma condição de parada `WHERE nivel < 100` no passo', 'Nada: o SQL Server não aceita mais de 100 níveis'], a: 0,
        exp: 'O SQL Server aborta a recursão em 100 níveis por padrão, como proteção contra laços infinitos, e `MAXRECURSION n` muda esse limite (0 tira o limite; use com cuidado). Trocar para UNION não muda a profundidade, e parar em 100 evitaria o erro cortando justamente os níveis que o relatório precisa.' },
      { t: 'mc', q: 'Em uma rede com ciclos (A conhece B, B conhece A), qual troca ajuda a recursão a terminar?',
        opts: ['Usar UNION em vez de UNION ALL', 'Usar UNION ALL em vez de UNION', 'Tirar a âncora', 'Colocar ORDER BY no passo'], a: 0,
        exp: 'Com UNION, linhas idênticas a outras já produzidas são descartadas, então o passo acaba ficando vazio. Isso só vale se a linha tiver apenas o nó: com um contador ou um caminho, as linhas nunca se repetem e é preciso outra proteção (limite de nível ou checar o caminho).' },
    ] },

    // ───────────────────────── u09l5 ─────────────────────────
    { id: 'u09l5', title: 'Chefão: CTEs', db: 'rh', items: [
      { t: 'card', title: 'Hora do chefão', md: `Revisão da unidade:

- \`WITH nome AS (...)\` dá nome a uma etapa; várias etapas são separadas por vírgula.
- A CTE recursiva tem **âncora**, \`UNION ALL\` e **passo**; para quando o passo fica vazio.
- Hierarquias, sequências e calendários são os usos clássicos.

Dica para os desafios: para somar "a área inteira" de cada pessoa, carregue na recursão uma coluna \`raiz\` que nunca muda.

> A Frida está de olho. Cada consulta errada é um vaso a menos na estante.` },
      { t: 'query', q: 'Para cada pessoa que responde direto à CEO, calcule o custo salarial total da área dela (o salário dela + de todos abaixo, direta ou indiretamente). Colunas: `nome` e `custo`, do maior custo para o menor.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE area(raiz, id) AS (
  SELECT id, id FROM funcionarios WHERE gerente_id = 1
  UNION ALL
  SELECT a.raiz, f.id FROM funcionarios f JOIN area a ON f.gerente_id = a.id
)
SELECT r.nome, SUM(f.salario) AS custo
FROM area a
JOIN funcionarios r ON r.id = a.raiz
JOIN funcionarios f ON f.id = a.id
GROUP BY a.raiz, r.nome
ORDER BY custo DESC;`,
        hint: 'Na âncora, raiz = id. No passo, repasse a.raiz sem mudar.',
        exp: 'A coluna `raiz` "carimba" cada descendente com o diretor de origem. Depois é só agrupar por ela. A área do Rafael lidera com 105000.' },
      { t: 'query', q: 'Usando CTEs, liste os departamentos cuja média salarial é maior que a média geral da empresa. Colunas: `departamento` (nome) e `media` (2 casas), da maior média para a menor.',
        db: 'rh', ordered: true,
        sol: `WITH geral AS (SELECT AVG(salario) AS m FROM funcionarios),
por_depto AS (
  SELECT d.nome AS departamento, AVG(f.salario) AS media
  FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id
  GROUP BY d.id, d.nome
)
SELECT departamento, ROUND(media, 2) AS media
FROM por_depto
WHERE media > (SELECT m FROM geral)
ORDER BY media DESC;`,
        exp: 'A média geral é 14592. Só a Diretoria (42000) e a Engenharia (15000) passam dela.' },
      { t: 'query', q: 'Liste quem tem **pelo menos 3 pessoas** abaixo de si na hierarquia (direta ou indiretamente). Colunas: `nome` e `abaixo` (quantidade), do maior para o menor; empates por nome.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE pares(chefe, id) AS (
  SELECT gerente_id, id FROM funcionarios WHERE gerente_id IS NOT NULL
  UNION ALL
  SELECT p.chefe, f.id FROM funcionarios f JOIN pares p ON f.gerente_id = p.id
)
SELECT c.nome, COUNT(*) AS abaixo
FROM pares p JOIN funcionarios c ON c.id = p.chefe
GROUP BY p.chefe, c.nome
HAVING COUNT(*) >= 3
ORDER BY abaixo DESC, c.nome;`,
        hint: 'Gere todos os pares (chefe, subordinado): a âncora são as relações diretas e o passo desce um nível mantendo o chefe.',
        exp: 'Essa tabela de pares é chamada de "fecho transitivo". Marina tem 24 pessoas abaixo; Lucas e Sérgio empatam com 4 e são ordenados pelo nome.' },
      { t: 'predict', q: 'Quantas linhas esta CTE gera?', db: 'rh', code: `WITH RECURSIVE n(x) AS (
  SELECT 0
  UNION ALL
  SELECT x + 3 FROM n WHERE x + 3 <= 10
)
SELECT COUNT(*) FROM n;`,
        opts: ['4', '3', '5', '10'], a: 0,
        exp: 'Os valores são 0, 3, 6 e 9. O próximo seria 12, que não passa em `x + 3 <= 10`. Total: 4 linhas.' },
      { t: 'query', q: 'Some as horas alocadas em projetos pela área do Lucas Prado (id 7, incluindo ele). Colunas: `projeto` (nome) e `horas`, da maior para a menor; empates por nome do projeto.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE area(id) AS (
  SELECT 7 UNION ALL SELECT f.id FROM funcionarios f JOIN area a ON f.gerente_id = a.id
)
SELECT p.nome AS projeto, SUM(al.horas) AS horas
FROM area a
JOIN alocacoes al ON al.funcionario_id = a.id
JOIN projetos p ON p.id = al.projeto_id
GROUP BY p.id, p.nome
ORDER BY horas DESC, p.nome;`,
        exp: 'A CTE recursiva define "quem é da área": o Lucas, a equipe direta dele (Bianca, Caio e Débora) e o Ulisses, que responde à Bianca. O resto é um JOIN com agregação comum. Esquecer o próprio Lucas na âncora perderia as 230 horas dele.' },
      { t: 'order', q: 'Ordene as partes de uma CTE recursiva com um filtro de parada.',
        tokens: ['WITH RECURSIVE n(x) AS (', 'SELECT 1', 'UNION ALL', 'SELECT x + 1 FROM n', 'WHERE x < 7', ')', 'SELECT x FROM n'],
        exp: 'A condição de parada fica no passo recursivo, logo depois do `FROM n`.' },
      { t: 'mc', q: 'Esta CTE dá erro em muitos bancos. Por quê?', code: `WITH RECURSIVE t(n) AS (
  SELECT n + 1 FROM t WHERE n < 5
  UNION ALL
  SELECT 1
)
SELECT * FROM t;`,
        opts: ['O passo recursivo veio antes da âncora', 'Falta GROUP BY', 'UNION ALL não pode ser usado em CTE', 'A coluna n precisa se chamar x'], a: 0,
        exp: 'A âncora (que não cita a CTE) deve vir primeiro, para dar o ponto de partida. O SQLite, por exemplo, recusa a consulta dizendo que há referência circular.' },
      { t: 'fill', q: 'Complete para que a consulta final pare depois de 20 linhas mesmo sem condição no passo (vale no SQLite).', code: `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n)
SELECT x FROM n ___ 20;`, a: ['LIMIT'],
        exp: 'No SQLite, um LIMIT numa consulta externa simples como esta interrompe a geração da CTE; com ORDER BY ou GROUP BY por fora, o banco precisaria gerar tudo antes. O PostgreSQL costuma fazer o mesmo, mas a documentação dele desaconselha o truque, porque outros bancos podem não parar: prefira sempre a condição no passo.' },
      { t: 'query', q: 'Gere todas as segundas-feiras de dezembro de 2026. Coluna: `dia` (texto AAAA-MM-DD), da primeira à última.',
        db: 'rh', ordered: true,
        sol: `WITH RECURSIVE cal(dia) AS (
  SELECT '2026-12-01'
  UNION ALL
  SELECT date(dia, '+1 day') FROM cal WHERE dia < '2026-12-31'
)
SELECT dia FROM cal WHERE strftime('%w', dia) = '1' ORDER BY dia;`,
        hint: "strftime('%w', d) devolve o dia da semana como texto: '0' é domingo, '1' é segunda.",
        exp: "O calendário gera os 31 dias e o filtro da consulta final fica com as segundas: 7, 14, 21 e 28. Note que `%w` devolve texto, então compare com '1'." },
      { t: 'mc', q: 'Você tem uma consulta de 80 linhas com quatro subconsultas aninhadas. Qual o melhor primeiro passo para deixá-la sustentável?',
        opts: ['Reescrever cada subconsulta como uma CTE com nome descritivo', 'Criar antes, à mão, uma tabela permanente para cada subconsulta', 'Juntar as quatro numa única subconsulta, ainda mais aninhada', 'Acrescentar DISTINCT em todos os SELECT para evitar repetições'], a: 0,
        exp: 'CTEs bem nomeadas transformam a consulta em passos legíveis e testáveis um a um, sem mudar o resultado. Tabelas criadas à mão ficam desatualizadas e precisam ser recriadas a cada uso, e DISTINCT espalhado só esconde problemas de JOIN.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u10', n: 10, title: 'Funções de janela',
  desc: 'OVER, PARTITION BY, rankings, top-N por grupo, LAG/LEAD, somas acumuladas e médias móveis.',
  color: 'mint', mood: 'cacadora',
  lessons: [
    // ───────────────────────── u10l1 ─────────────────────────
    { id: 'u10l1', title: 'OVER: agregar sem agrupar', db: 'rh', items: [
      { t: 'card', title: 'A janela', md: `Com \`GROUP BY\`, várias linhas viram uma. Com uma **função de janela**, cada linha continua no resultado e ganha uma coluna calculada sobre um conjunto de linhas: a *janela*.

\`\`\`sql:rh
SELECT nome, salario,
       MAX(salario) OVER () AS maior_salario
FROM funcionarios;
\`\`\`

\`OVER ()\` vazio quer dizer "a janela é o resultado inteiro". As 25 pessoas aparecem, cada uma ao lado do maior salário da empresa.

As agregações comuns (\`SUM\`, \`AVG\`, \`COUNT\`, \`MIN\`, \`MAX\`) viram funções de janela quando ganham \`OVER\` (só não aceitam \`DISTINCT\` dentro).

> A Frida observa a casa toda pela janela sem sair do sofá. Esse é o espírito.` },
      { t: 'card', title: 'PARTITION BY e % do total', md: `\`PARTITION BY\` divide a janela em grupos, como um GROUP BY que não junta as linhas:

\`\`\`sql:rh
SELECT nome, departamento_id, salario,
       SUM(salario) OVER (PARTITION BY departamento_id) AS folha_depto,
       ROUND(100.0 * salario / SUM(salario) OVER (), 1) AS pct_empresa
FROM funcionarios;
\`\`\`

\`folha_depto\` soma só o departamento da pessoa; \`pct_empresa\` é a fatia de cada pessoa na folha da empresa inteira. Com \`PARTITION BY\` no denominador, a fatia passaria a ser dentro do departamento. O \`100.0\` evita a divisão inteira, que acontece no SQLite, no PostgreSQL e no SQL Server quando os dois lados são inteiros. Aqui \`salario\` já é REAL, mas o hábito protege quando a coluna é INTEGER.` },
      { t: 'mc', q: 'A tabela `funcionarios` tem 25 linhas. Quantas linhas tem `SELECT nome, AVG(salario) OVER () FROM funcionarios`?',
        opts: ['25', '1', 'Depende do número de departamentos', 'Dá erro, falta GROUP BY'], a: 0,
        exp: 'Função de janela não reduz linhas: cada uma das 25 aparece com a média ao lado. Com GROUP BY ou um AVG sem OVER, haveria uma linha só.' },
      { t: 'query', q: 'Liste `nome`, `salario` e `media_geral` (média de salário de toda a empresa, 2 casas) para cada funcionário.',
        db: 'rh',
        sol: `SELECT nome, salario, ROUND(AVG(salario) OVER (), 2) AS media_geral FROM funcionarios;`,
        exp: '`OVER ()` faz a média sobre todas as linhas e repete o valor (14592) em cada uma.' },
      { t: 'fill', q: 'Complete para calcular a média dentro de cada departamento.', code: `SELECT nome, AVG(salario) OVER (___ BY departamento_id) AS media_depto
FROM funcionarios;`, a: ['PARTITION'],
        exp: '`PARTITION BY` define os grupos da janela. Cuidado para não escrever GROUP BY dentro do OVER: isso é erro de sintaxe.' },
      { t: 'query', q: 'Liste `nome`, `departamento_id`, `salario` e `media_depto` (média salarial do departamento da pessoa, 2 casas).',
        db: 'rh',
        sol: `SELECT nome, departamento_id, salario,
       ROUND(AVG(salario) OVER (PARTITION BY departamento_id), 2) AS media_depto
FROM funcionarios;`,
        exp: 'Cada pessoa vê a média só do seu grupo. Fazer isso com GROUP BY exigiria uma subconsulta e um JOIN de volta.' },
      { t: 'predict', q: 'Qual valor aparece na coluna `n` da primeira linha?', db: 'rh', show: [`SELECT id, nome, departamento_id FROM funcionarios WHERE departamento_id = 4`], code: `SELECT nome, COUNT(*) OVER (PARTITION BY departamento_id) AS n
FROM funcionarios
WHERE departamento_id = 4
LIMIT 1;`,
        opts: ['5', '1', '25', '4'], a: 0,
        exp: 'O WHERE roda antes da janela e deixa só o departamento 4, que tem 5 pessoas, e a janela conta as 5 linhas da partição. O LIMIT só corta o resultado depois que a janela foi calculada, por isso a linha que sobra mostra 5, e não 1.' },
      { t: 'query', q: 'Mostre a participação de cada pessoa na folha do próprio departamento. Colunas: `nome`, `departamento_id` e `pct` (100 × salário ÷ soma dos salários do departamento, arredondado a 1 casa).',
        db: 'rh',
        sol: `SELECT nome, departamento_id,
       ROUND(100.0 * salario / SUM(salario) OVER (PARTITION BY departamento_id), 1) AS pct
FROM funcionarios;`,
        exp: 'A soma da partição fica no denominador. Na Diretoria, a única pessoa tem 100%.' },
      { t: 'mc', q: 'Por que `WHERE AVG(salario) OVER (PARTITION BY departamento_id) < salario` dá erro?',
        opts: ['Porque as funções de janela só são calculadas depois do WHERE', 'Porque falta um GROUP BY departamento_id para formar as partições', 'Porque uma função com OVER só pode aparecer no ORDER BY', 'Porque o WHERE só aceita comparações entre colunas da tabela'], a: 0,
        exp: 'Na ordem lógica, as janelas rodam depois de WHERE, GROUP BY e HAVING. Para filtrar por elas, calcule numa CTE ou subconsulta e filtre por fora.' },
      { t: 'query', q: 'Liste quem ganha **acima da média do próprio departamento**. Colunas: `nome` e `salario`, do maior salário para o menor.',
        db: 'rh', ordered: true,
        sol: `WITH x AS (
  SELECT nome, salario, AVG(salario) OVER (PARTITION BY departamento_id) AS media
  FROM funcionarios
)
SELECT nome, salario FROM x WHERE salario > media ORDER BY salario DESC;`,
        hint: 'Calcule a média com janela dentro de uma CTE e filtre na consulta de fora.',
        exp: 'A CTE calcula a média por departamento em cada linha; o WHERE de fora já pode compará-la. Esse é o padrão "janela + filtro".' },
      { t: 'order', q: 'Ordene as etapas na ordem lógica em que o banco processa uma consulta com janela.',
        tokens: ['FROM / JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT (com as funções de janela)', 'ORDER BY'],
        exp: 'As janelas são calculadas junto com o SELECT, e veem as linhas que sobraram depois de WHERE, GROUP BY e HAVING. Por isso dá para usar janela em cima de um resultado já agrupado, e por isso ela não pode ir no WHERE.' },
    ] },

    // ───────────────────────── u10l2 ─────────────────────────
    { id: 'u10l2', title: 'Rankings e top-N por grupo', db: 'rh', items: [
      { t: 'card', title: 'Três jeitos de numerar', md: `Com \`ORDER BY\` dentro do \`OVER\`, dá para numerar linhas:

| salario | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| 100 | 1 | 1 | 1 |
| 90 | 2 | 2 | 2 |
| 90 | 3 | 2 | 2 |
| 80 | 4 | 4 | 3 |

- \`ROW_NUMBER()\`: 1, 2, 3… sem repetir. Nos empates, a ordem é arbitrária.
- \`RANK()\`: empates ganham a mesma posição e o próximo **pula** números.
- \`DENSE_RANK()\`: empates ganham a mesma posição e **não pula**.

\`\`\`sql:rh
SELECT nome, salario,
       RANK() OVER (ORDER BY salario) AS r
FROM funcionarios
ORDER BY r
LIMIT 4;
\`\`\`` },
      { t: 'card', title: 'O padrão top-N por grupo', md: `"Os 2 títulos mais longos de cada tipo" é o tipo de pergunta mais comum em entrevistas e no trabalho:

\`\`\`sql:streaming
WITH r AS (
  SELECT titulo, tipo, duracao_min,
         ROW_NUMBER() OVER (PARTITION BY tipo ORDER BY duracao_min DESC) AS rn
  FROM titulos
)
SELECT tipo, titulo, duracao_min FROM r WHERE rn <= 2;
\`\`\`

1. Numere dentro de cada grupo (\`PARTITION BY\`), na ordem que define "melhor".
2. Filtre \`rn <= N\` numa consulta de fora.

Alguns bancos (Snowflake, BigQuery, DuckDB, Teradata) têm \`QUALIFY rn <= 2\` para filtrar sem a CTE. SQLite, PostgreSQL, MySQL e SQL Server não têm.` },
      { t: 'match', q: 'Ligue cada expressão ao que ela devolve.', pairs: [
        ['ROW_NUMBER()', 'Números diferentes, ordem arbitrária no empate'],
        ['RANK()', 'Mesma posição e pula as seguintes (1, 2, 2, 4)'],
        ['DENSE_RANK()', 'Mesma posição sem pular (1, 2, 2, 3)'],
        ['COUNT(*) OVER ()', 'O total de linhas, repetido em todas'],
      ], exp: 'Escolha pela regra de negócio: "medalhas" costumam usar RANK; "faixas de preço" combinam com DENSE_RANK; "um por grupo" pede ROW_NUMBER.' },
      { t: 'predict', q: 'Qual o `RANK` do valor 10? (O `VALUES` monta uma tabela com uma linha para cada par de parênteses.)', db: 'rh', code: `WITH t(v) AS (VALUES (30), (20), (20), (10))
SELECT v, RANK() OVER (ORDER BY v DESC) AS r FROM t;`,
        opts: ['4', '3', '2', '1'], a: 0,
        exp: 'O 30 é 1º, os dois 20 empatam em 2º e o RANK pula o 3º. O 10 fica em 4º.' },
      { t: 'predict', q: 'E com `DENSE_RANK`, qual a posição do 10?', db: 'rh', code: `WITH t(v) AS (VALUES (30), (20), (20), (10))
SELECT v, DENSE_RANK() OVER (ORDER BY v DESC) AS r FROM t;`,
        opts: ['3', '4', '2', '1'], a: 0,
        exp: 'DENSE_RANK não deixa buracos: 1, 2, 2, 3.' },
      { t: 'query', q: 'Monte as faixas salariais a partir do menor salário: liste `nome`, `salario` e `posicao` (DENSE_RANK por salário, **menor** salário = 1), ordenado por posicao e depois por nome.',
        db: 'rh', ordered: true,
        sol: `SELECT nome, salario, DENSE_RANK() OVER (ORDER BY salario) AS posicao
FROM funcionarios
ORDER BY posicao, nome;`,
        exp: 'Telma e Ulisses empatam com 2400 e dividem a posição 1; o salário seguinte fica na posição 2. Com RANK ele ficaria na 3, porque o RANK pula a posição dos empatados. O ORDER BY final é separado do ORDER BY da janela; um não garante o outro.' },
      { t: 'query', q: 'Mostre a pessoa mais bem paga de cada departamento. Colunas: `departamento` (nome do departamento), `nome` e `salario`.',
        db: 'rh',
        sol: `WITH r AS (
  SELECT departamento_id, nome, salario,
         ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS rn
  FROM funcionarios
)
SELECT d.nome AS departamento, r.nome, r.salario
FROM r JOIN departamentos d ON d.id = r.departamento_id
WHERE r.rn = 1;`,
        hints: ['Numere as pessoas dentro de cada departamento, do maior salário para o menor, numa CTE. Depois fique só com o número 1.', '`ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC)`, e fora da CTE `WHERE rn = 1`.'],
        exp: 'São 6 linhas: o departamento Pesquisa não tem ninguém, então não aparece. Se houvesse empate no topo e você quisesse todos, usaria RANK em vez de ROW_NUMBER.' },
      { t: 'query', q: 'Liste os **2 produtos mais caros de cada categoria**. Colunas: `categoria` (nome), `produto` (nome) e `preco`.',
        db: 'loja',
        sol: `WITH r AS (
  SELECT categoria_id, nome, preco,
         ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rn
  FROM produtos
)
SELECT c.nome AS categoria, r.nome AS produto, r.preco
FROM r JOIN categorias c ON c.id = r.categoria_id
WHERE r.rn <= 2;`,
        exp: 'São 16 linhas, duas por categoria. `LIMIT 2` não resolveria: ele corta o resultado inteiro, não cada grupo.' },
      { t: 'fill', q: 'Complete o filtro para ficar com os 3 produtos mais caros de cada categoria.', db: 'loja', code: `WITH r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rn
  FROM produtos
)
SELECT * FROM r WHERE rn ___ 3;`, a: ['<=', 'BETWEEN 1 AND'],
        exp: '`rn <= 3` pega as posições 1, 2 e 3 de cada partição.' },
      { t: 'query', q: 'Para cada cliente com pedidos, mostre o **pedido mais recente**. Colunas: `cliente_id`, `pedido_id` e `data_pedido`. Se houver dois pedidos no mesmo dia, fique com o de maior id.',
        db: 'loja',
        setup: `INSERT INTO pedidos (id, cliente_id, data_pedido, status) VALUES (121, 26, '2026-12-11', 'pendente');`,
        sol: `WITH r AS (
  SELECT cliente_id, id AS pedido_id, data_pedido,
         ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido DESC, id DESC) AS rn
  FROM pedidos
)
SELECT cliente_id, pedido_id, data_pedido FROM r WHERE rn = 1;`,
        exp: 'Uma linha por cliente (37). O cliente 26 tem dois pedidos em 2026-12-11, e o `id DESC` como desempate fica com o 121. Esse desempate deixa o resultado determinístico, que é um hábito importante com ROW_NUMBER.' },
      { t: 'order', q: 'Monte o padrão top-1 por grupo.',
        tokens: ['WITH r AS (', 'SELECT *, ROW_NUMBER() OVER', '(PARTITION BY grupo ORDER BY valor DESC) AS rn', 'FROM t )', 'SELECT * FROM r', 'WHERE rn = 1'],
        extra: ['GROUP BY rn', 'HAVING rn = 1'],
        exp: 'Primeiro numerar dentro de cada grupo; depois, por fora, filtrar a posição 1. HAVING não resolve porque a janela é calculada depois dele.' },
    ] },

    // ───────────────────────── u10l3 ─────────────────────────
    { id: 'u10l3', title: 'LAG, LEAD, FIRST_VALUE e LAST_VALUE', db: 'rh', items: [
      { t: 'card', title: 'Olhando para o vizinho', md: `\`LAG(col)\` traz o valor da linha **anterior** e \`LEAD(col)\` o da **próxima**, segundo o \`ORDER BY\` da janela.

\`\`\`sql:rh
SELECT data, salario,
       LAG(salario) OVER (ORDER BY data) AS anterior,
       ROUND(salario - LAG(salario) OVER (ORDER BY data), 2) AS aumento
FROM historico_salarios
WHERE funcionario_id = 12;
\`\`\`

Forma completa: \`LAG(col, n, padrao)\`. O \`n\` diz quantas linhas voltar (padrão 1) e \`padrao\` é o valor usado quando essa linha não existe (nas primeiras \`n\` linhas), no lugar do NULL.

> A Frida também faz LAG: sempre lembra a que horas foi a refeição anterior.` },
      { t: 'query', q: 'Para o funcionário 9, calcule o reajuste percentual de cada registro. Colunas: `data`, `salario` e `reajuste_pct` (100 × (salário − anterior) ÷ anterior, 1 casa; NULL no primeiro registro), ordenado por data.',
        db: 'rh', ordered: true,
        sol: `SELECT data, salario,
       ROUND(100.0 * (salario - LAG(salario) OVER (ORDER BY data)) / LAG(salario) OVER (ORDER BY data), 1) AS reajuste_pct
FROM historico_salarios
WHERE funcionario_id = 9
ORDER BY data;`,
        exp: 'Os três reajustes foram de 8,0% cada. Repetir a expressão da janela é normal; para não repetir, calcule o LAG numa CTE e faça a conta por fora.' },
      { t: 'predict', q: 'O que aparece em `ant` na primeira linha?', db: 'rh', code: `WITH t(x) AS (VALUES (5), (8), (12))
SELECT x, LAG(x, 1, 0) OVER (ORDER BY x) AS ant FROM t;`,
        opts: ['0', 'NULL', '5', '8'], a: 0,
        exp: 'O terceiro argumento é o valor padrão quando não existe linha anterior. Sem ele, seria NULL.' },
      { t: 'query', q: 'Liste as consultas do gato 18 (Oliver). Colunas: `data` e `dias_desde_anterior` (dias desde a consulta anterior dele, como inteiro; NULL na primeira), ordenado por data.',
        db: 'gatos', ordered: true,
        sol: `SELECT data,
       CAST(julianday(data) - julianday(LAG(data) OVER (ORDER BY data)) AS INTEGER) AS dias_desde_anterior
FROM consultas
WHERE gato_id = 18
ORDER BY data;`,
        hints: ['LAG traz a data da consulta anterior para a linha atual. Para subtrair datas, converta as duas em número de dias com julianday.', '`julianday(data) - julianday(LAG(data) OVER (ORDER BY data))`, convertido para inteiro com CAST.'],
        exp: 'No SQLite, subtrair `julianday` dá a diferença em dias. No PostgreSQL você subtrairia datas direto; no SQL Server usaria DATEDIFF(day, a, b).' },
      { t: 'fill', q: 'Complete para trazer a data da **próxima** consulta de cada gato.', db: 'gatos', code: `SELECT gato_id, data,
       ___(data) OVER (PARTITION BY gato_id ORDER BY data) AS proxima
FROM consultas;`, a: ['LEAD'],
        exp: 'LEAD olha para a frente na ordem da janela; LAG olha para trás. Com PARTITION BY, a busca não atravessa de um gato para outro.' },
      { t: 'query', q: 'Calcule a receita mensal de 2025 (soma de `quantidade * preco_unit` de pedidos não cancelados) e compare com o mês anterior. Colunas: `mes` (AAAA-MM), `receita` e `mes_anterior` (receita do mês anterior), as duas com 2 casas, ordenado por mês.',
        db: 'loja', ordered: true,
        sol: `WITH r AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado' AND p.data_pedido BETWEEN '2025-01-01' AND '2025-12-31'
  GROUP BY mes
)
SELECT mes, ROUND(receita, 2) AS receita, ROUND(LAG(receita) OVER (ORDER BY mes), 2) AS mes_anterior
FROM r ORDER BY mes;`,
        hint: 'Agregue por mês numa CTE e aplique LAG em cima do resultado agrupado.',
        exp: 'Janela em cima de agregação é muito comum. Aqui funciona porque todo mês de 2025 teve pedido; se faltasse um, o LAG pularia o buraco (o calendário da unidade anterior resolve isso).' },
      { t: 'card', title: 'Primeiro e último da janela', md: `\`FIRST_VALUE(col)\` e \`LAST_VALUE(col)\` pegam o valor da primeira e da última linha da janela.

Atenção à pegadinha: o trecho da partição que a função enxerga em cada linha se chama **frame**. Com \`ORDER BY\` no \`OVER\`, o frame padrão vai **do início até a linha atual** (incluindo as linhas empatadas com ela). Então \`LAST_VALUE\` devolve… a própria linha (ou o último empate com ela). Para enxergar a partição inteira:

\`\`\`sql:rh
SELECT nome, departamento_id, salario,
       LAST_VALUE(nome) OVER (
         PARTITION BY departamento_id ORDER BY salario DESC
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS menor_salario
FROM funcionarios;
\`\`\`` },
      { t: 'query', q: 'Ao lado de cada funcionário, mostre o nome de quem ganha mais no departamento dele. Colunas: `nome`, `departamento_id` e `mais_bem_pago`.',
        db: 'rh',
        sol: `SELECT nome, departamento_id,
       FIRST_VALUE(nome) OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS mais_bem_pago
FROM funcionarios;`,
        exp: 'FIRST_VALUE com ORDER BY salario DESC pega o topo da partição. Aqui o frame padrão serve, porque a primeira linha está sempre dentro dele.' },
      { t: 'mc', q: '`LAST_VALUE(nome) OVER (PARTITION BY departamento_id ORDER BY salario DESC)` está devolvendo o nome da própria linha. Por quê?',
        opts: ['O frame padrão vai só até a linha atual; falta estendê-lo com UNBOUNDED FOLLOWING', 'O ORDER BY salario DESC inverte a janela, e LAST_VALUE passa a agir como FIRST_VALUE', 'Falta um GROUP BY departamento_id para o LAST_VALUE enxergar o grupo', 'É um bug do SQLite; no PostgreSQL a mesma expressão já traz o menor salário'], a: 0,
        exp: 'Com ORDER BY, o frame padrão é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. A "última linha" desse frame é a atual (ou o último empate com ela). Esse comportamento segue o padrão e é igual no PostgreSQL, SQL Server e Oracle.' },
      { t: 'card', title: 'N-ésimo valor e posição relativa', md: `\`NTH_VALUE(col, n)\` traz o valor da n-ésima linha do frame. A pegadinha é a mesma do LAST_VALUE: com o frame padrão, as linhas que vêm antes da n-ésima recebem NULL.

Para saber **onde** uma linha fica dentro da ordem:

- \`PERCENT_RANK()\` = (rank − 1) ÷ (linhas da partição − 1). Vai de 0 (primeira) a 1 (última).
- \`CUME_DIST()\` = linhas que vêm até ela na ordem, empates incluídos, ÷ linhas da partição. É a fração que fica "até ela".

Quando várias funções usam a mesma janela, dê um nome a ela com \`WINDOW\` (SQLite, PostgreSQL, MySQL 8, SQL Server 2022, Oracle 21c):

\`\`\`sql:rh
SELECT nome, salario,
       RANK() OVER w AS posicao,
       ROUND(CUME_DIST() OVER w, 2) AS ate_aqui
FROM funcionarios
WHERE departamento_id = 4
WINDOW w AS (ORDER BY salario);
\`\`\`` },
      { t: 'predict', q: 'Nas duas linhas com x = 20, quais são `pr` e `cd`?', db: 'rh', code: `WITH t(x) AS (VALUES (10), (20), (20), (40))
SELECT x,
       PERCENT_RANK() OVER (ORDER BY x) AS pr,
       CUME_DIST() OVER (ORDER BY x) AS cd
FROM t;`,
        opts: ['pr ≈ 0,33 e cd = 0,75', 'pr = 0,25 e cd = 0,5', 'pr ≈ 0,33 e cd = 0,5', 'pr = 0,5 e cd = 0,75'], a: 0,
        exp: 'Os dois 20 empatam com rank 2, então PERCENT_RANK = (2 − 1) ÷ (4 − 1) ≈ 0,33. Três das quatro linhas têm x ≤ 20, então CUME_DIST = 3 ÷ 4 = 0,75. O empate conta inteiro no CUME_DIST: por isso não sai 0,5.' },
      { t: 'query', q: 'Para cada funcionário, mostre `nome`, `departamento_id`, `salario` e `posicao_pct`: o PERCENT_RANK do salário dentro do departamento (do menor para o maior salário), multiplicado por 100 e arredondado sem casas (0 = menor salário do departamento, 100 = maior).',
        db: 'rh',
        sol: `SELECT nome, departamento_id, salario,
       ROUND(100 * PERCENT_RANK() OVER (PARTITION BY departamento_id ORDER BY salario)) AS posicao_pct
FROM funcionarios;`,
        alt: [`SELECT nome, departamento_id, salario, ROUND(100.0 * PERCENT_RANK() OVER w, 0) FROM funcionarios WINDOW w AS (PARTITION BY departamento_id ORDER BY salario);`],
        hints: ['PERCENT_RANK vai de 0 a 1 dentro de cada partição. Aqui a partição é o departamento e a ordem é o salário.', '`ROUND(100 * PERCENT_RANK() OVER (PARTITION BY departamento_id ORDER BY salario))`.'],
        exp: 'Num departamento de 7 pessoas, cada posição vale 1 ÷ 6 (≈ 17 pontos). A Marina, sozinha no departamento 1, fica com 0: numa partição de uma linha só, o PERCENT_RANK é 0 por definição.' },
    ] },

    // ───────────────────────── u10l4 ─────────────────────────
    { id: 'u10l4', title: 'Somas acumuladas, médias móveis e NTILE', db: 'banco', items: [
      { t: 'card', title: 'Soma acumulada', md: `\`SUM(...) OVER (ORDER BY ...)\` soma da primeira linha até a atual: é o saldo de um extrato.

\`\`\`sql:banco
SELECT id, data, tipo, valor,
       ROUND(SUM(CASE WHEN tipo IN ('depósito', 'pix recebido', 'transferência recebida')
                      THEN valor ELSE -valor END)
               OVER (ORDER BY data), 2) AS acumulado
FROM transacoes
WHERE conta_id = 1;
\`\`\`

Detalhe importante: sem frame explícito **e com ORDER BY** no OVER, o padrão é \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`. Com \`RANGE\`, linhas **empatadas** no ORDER BY entram juntas: se houver duas transações no mesmo instante, as duas mostram o mesmo acumulado. Sem ORDER BY no OVER, o frame é a partição inteira (por isso \`SUM(...) OVER ()\` dá o total geral).` },
      { t: 'card', title: 'Frames: ROWS BETWEEN', md: `O *frame* escolhe quais linhas da partição entram no cálculo de cada linha:

- \`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\`: a atual e as 2 anteriores (média móvel de 3).
- \`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`: do começo até a atual, contando linha a linha.
- \`ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING\`: vizinhança centrada.

\`NTILE(n)\` divide as linhas ordenadas em *n* grupos de tamanho parecido (quartis com 4, decis com 10). Se a divisão não for exata, os primeiros grupos ficam com uma linha a mais.

> Média móvel suaviza picos. A fome da Frida não tem média móvel: é pico o tempo todo.` },
      { t: 'query', q: 'Monte o extrato da conta 3. Colunas: `id`, `data`, `movimento` (valor positivo para depósito, pix recebido e transferência recebida; negativo para o resto) e `acumulado` (soma acumulada dos movimentos em ordem de data), ordenado por data.',
        db: 'banco', ordered: true,
        sol: `WITH m AS (
  SELECT id, data,
         CASE WHEN tipo IN ('depósito', 'pix recebido', 'transferência recebida') THEN valor ELSE -valor END AS movimento
  FROM transacoes WHERE conta_id = 3
)
SELECT id, data, movimento, SUM(movimento) OVER (ORDER BY data) AS acumulado
FROM m ORDER BY data;`,
        hint: 'Um CASE dá o sinal; SUM(...) OVER (ORDER BY data) acumula.',
        exp: 'O acumulado sobe e desce conforme entram e saem valores. Calcular o sinal numa CTE deixa a janela simples de ler.' },
      { t: 'fill', q: 'Complete o frame da média móvel de 3 meses (o mês atual e os 2 anteriores).', code: `AVG(receita) OVER (ORDER BY mes ROWS BETWEEN 2 ___ AND CURRENT ROW)`, a: ['PRECEDING'],
        exp: '`PRECEDING` olha para trás e `FOLLOWING` para a frente. `CURRENT ROW` fecha o frame na linha atual.' },
      { t: 'query', q: 'Calcule a receita mensal de 2025 da loja (itens de pedidos não cancelados) e a média móvel de 3 meses. Colunas: `mes`, `receita` (2 casas) e `media_movel` (média do mês e dos 2 anteriores, contando linha a linha, 1 casa), ordenado por mês.',
        db: 'loja', ordered: true,
        sol: `WITH r AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado' AND p.data_pedido LIKE '2025-%'
  GROUP BY mes
)
SELECT mes, ROUND(receita, 2) AS receita,
       ROUND(AVG(receita) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS media_movel
FROM r ORDER BY mes;`,
        hints: ['Primeiro a receita de cada mês numa CTE; a média móvel vem por cima desse resultado agrupado.', 'Na janela, depois do `ORDER BY mes`, defina o frame contando linhas: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.'],
        exp: 'Nos dois primeiros meses a média usa menos de 3 valores (só os que existem). O pico de outubro aparece "espalhado" nas médias de outubro a dezembro.' },
      { t: 'predict', q: 'Qual valor de `s` aparece nas duas linhas com d = 2?', db: 'banco', code: `WITH t(d, v) AS (VALUES (1, 10), (2, 10), (2, 5), (3, 1))
SELECT d, v, SUM(v) OVER (ORDER BY d) AS s FROM t;`,
        opts: ['25 nas duas', '20 em uma e 25 na outra', '15 nas duas', '10 nas duas'], a: 0,
        exp: 'Sem frame explícito vale RANGE: as linhas empatadas em d = 2 entram juntas, então as duas veem 10 + 10 + 5 = 25. Com ROWS, uma veria 20 e a outra 25 (em ordem arbitrária).' },
      { t: 'mc', q: '`NTILE(3)` aplicado a 10 linhas forma grupos de que tamanhos?',
        opts: ['4, 3 e 3', '3, 3 e 4', '3, 3 e 3 (sobra uma linha sem grupo)', '5, 5 e 0'], a: 0,
        exp: 'As linhas que sobram da divisão vão para os primeiros grupos. 10 = 3 + 3 + 3 com resto 1, que fica no grupo 1.' },
      { t: 'query', q: 'Conte os pedidos por mês de 2026 e o total acumulado no ano. Colunas: `mes` (AAAA-MM), `pedidos` e `acumulado`, ordenado por mês.',
        db: 'loja', ordered: true,
        sol: `SELECT strftime('%Y-%m', data_pedido) AS mes,
       COUNT(*) AS pedidos,
       SUM(COUNT(*)) OVER (ORDER BY strftime('%Y-%m', data_pedido)) AS acumulado
FROM pedidos
WHERE data_pedido LIKE '2026-%'
GROUP BY mes
ORDER BY mes;`,
        alt: [`WITH m AS (SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos FROM pedidos WHERE data_pedido LIKE '2026-%' GROUP BY mes)
SELECT mes, pedidos, SUM(pedidos) OVER (ORDER BY mes) FROM m ORDER BY mes;`],
        exp: '`SUM(COUNT(*)) OVER (...)` parece estranho, mas é válido: o COUNT é do GROUP BY e o SUM é da janela, que roda depois. A versão com CTE faz o mesmo e costuma ser mais legível.' },
      { t: 'card', title: 'ROWS, GROUPS e RANGE', md: `O frame mede a vizinhança de três jeitos:

- \`ROWS\` conta **linhas**: \`ROWS 2 PRECEDING\` é a linha atual e as duas anteriores.
- \`GROUPS\` conta **grupos de empates** do ORDER BY: \`GROUPS 1 PRECEDING\` é o grupo atual e o anterior, com todas as suas linhas.
- \`RANGE\` mede a **distância entre valores**: com \`ORDER BY julianday(data)\`, \`RANGE BETWEEN 7 PRECEDING AND CURRENT ROW\` pega os últimos 7 dias, mesmo com dias faltando. O ORDER BY precisa de uma só expressão, numérica no SQLite (PostgreSQL e MySQL aceitam datas com \`INTERVAL\`).

\`EXCLUDE CURRENT ROW\` tira a própria linha do frame. GROUPS e EXCLUDE existem no SQLite, no PostgreSQL e no Oracle 21c, mas não no MySQL; o SQL Server nem aceita deslocamento no RANGE.

> Média "dos últimos 7 dias" feita com ROWS só acerta se houver uma linha por dia.` },
      { t: 'predict', q: 'Quais valores aparecem em `g`, na ordem em que as linhas saem?', db: 'banco', code: `WITH t(d, v) AS (VALUES (1, 10), (2, 10), (2, 5), (3, 1))
SELECT d, v,
       SUM(v) OVER (ORDER BY d GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW) AS g
FROM t
ORDER BY d, v DESC;`,
        opts: ['10, 25, 25, 16', '10, 20, 15, 6', '10, 25, 25, 26', '10, 15, 15, 6'], a: 0,
        exp: 'GROUPS conta grupos de empates: d = 1, d = 2 (duas linhas) e d = 3. Nas linhas com d = 2, o frame é o grupo de d = 1 mais o próprio grupo: 10 + 10 + 5 = 25. Em d = 3, entram os grupos d = 2 e d = 3: 15 + 1 = 16. Com ROWS 1 PRECEDING, cada linha veria só ela e a linha anterior, e as duas linhas de d = 2 dependeriam de qual delas o banco pôs primeiro no empate.' },
      { t: 'query', q: 'Para cada transação da conta 6, some os valores movimentados de 7 dias (7 × 24 horas) antes dela até o instante dela, incluindo a própria. Colunas: `id`, `data`, `valor` e `soma_7d` (2 casas), ordenado por data. Use `RANGE` sobre `julianday(data)`.',
        db: 'banco', ordered: true,
        sol: `SELECT id, data, valor,
       ROUND(SUM(valor) OVER (ORDER BY julianday(data) RANGE BETWEEN 7 PRECEDING AND CURRENT ROW), 2) AS soma_7d
FROM transacoes
WHERE conta_id = 6
ORDER BY data;`,
        alt: [`SELECT t.id, t.data, t.valor, ROUND((SELECT SUM(x.valor) FROM transacoes x WHERE x.conta_id = 6 AND julianday(x.data) BETWEEN julianday(t.data) - 7 AND julianday(t.data)), 2) FROM transacoes t WHERE t.conta_id = 6 ORDER BY t.data;`],
        hint: '`julianday(data)` transforma a data num número de dias; aí `7 PRECEDING` no RANGE quer dizer 7 dias.',
        exp: 'A transação 60 (3 de novembro, 17h48) soma só ela mesma: a anterior (27 de outubro, 9h30) ficou 7,35 dias antes e está fora do frame. Com ROWS 1 PRECEDING, ela entraria só por ser a linha anterior. Com `ORDER BY data` (texto), não há distância numérica para medir, e a soma sai errada.' },
      { t: 'match', q: 'Ligue o frame ao que ele cobre.', pairs: [
        ['ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'A linha atual e as duas anteriores'],
        ['ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'Do início da partição até a linha atual'],
        ['ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING', 'A anterior, a atual e a próxima'],
        ['ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING', 'A partição inteira'],
        ['GROUPS BETWEEN 1 PRECEDING AND CURRENT ROW', 'O grupo de empates atual e o grupo anterior'],
      ], exp: 'O frame só existe dentro da partição: ele nunca atravessa para outro grupo do PARTITION BY. ROWS conta linhas; GROUPS conta grupos de valores empatados.' },
    ] },

    // ───────────────────────── u10l5 ─────────────────────────
    { id: 'u10l5', title: 'Chefão: janelas', db: 'streaming', items: [
      { t: 'card', title: 'Hora do chefão', md: `Checklist antes de cada desafio:

1. **Qual é a janela?** Tudo (\`OVER ()\`), por grupo (\`PARTITION BY\`), ordenada (\`ORDER BY\`)?
2. **Precisa de frame?** Média móvel, LAST_VALUE e acumulados com empate pedem \`ROWS BETWEEN\`.
3. **Vai filtrar pelo resultado da janela?** Então CTE por fora.
4. **Empates** importam? Escolha entre ROW_NUMBER, RANK e DENSE_RANK e dê um desempate.

> A Frida caça em silêncio, mas escolhe a presa com critério. Seja como ela.` },
      { t: 'query', q: 'Para cada gênero, mostre o título com a **maior nota média**. Colunas: `genero`, `titulo` e `media` (2 casas).',
        db: 'streaming',
        sol: `WITH m AS (
  SELECT t.genero, t.titulo, AVG(a.nota) AS media
  FROM titulos t JOIN avaliacoes a ON a.titulo_id = t.id
  GROUP BY t.id, t.genero, t.titulo
),
r AS (SELECT *, RANK() OVER (PARTITION BY genero ORDER BY media DESC) AS pos FROM m)
SELECT genero, titulo, ROUND(media, 2) AS media FROM r WHERE pos = 1;`,
        hint: 'Primeiro a média por título (GROUP BY), depois o ranking por gênero, depois o filtro.',
        exp: 'Três etapas: agregar, ranquear, filtrar. São 10 gêneros e cada um tem um vencedor. RANK manteria os dois em caso de empate, o que costuma ser o mais justo num "melhor do gênero".' },
      { t: 'query', q: 'Em cada país, quem foi o usuário que mais assistiu (soma de `minutos`)? Colunas: `pais`, `nome` e `minutos`.',
        db: 'streaming',
        sol: `WITH s AS (
  SELECT u.pais, u.nome, SUM(v.minutos) AS minutos
  FROM visualizacoes v JOIN usuarios u ON u.id = v.usuario_id
  GROUP BY u.id, u.pais, u.nome
),
r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY pais ORDER BY minutos DESC) AS rn FROM s)
SELECT pais, nome, minutos FROM r WHERE rn = 1;`,
        exp: 'Cinco países, cinco campeões; no Brasil é a Manuela, com 1067 minutos.' },
      { t: 'query', q: 'Mostre quantos usuários há em cada plano e a porcentagem sobre o total. Colunas: `plano`, `usuarios` e `pct` (1 casa), do plano com mais usuários para o com menos.',
        db: 'streaming', ordered: true,
        sol: `SELECT plano, COUNT(*) AS usuarios,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct
FROM usuarios
GROUP BY plano
ORDER BY usuarios DESC;`,
        alt: [`SELECT plano, COUNT(*), ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM usuarios), 1) FROM usuarios GROUP BY plano ORDER BY 2 DESC;`],
        exp: '`SUM(COUNT(*)) OVER ()` soma as contagens de todos os grupos: o total de usuários (30). Premium tem 46,7%.' },
      { t: 'query', q: 'Minutos assistidos por mês em 2026 e a variação em relação ao mês anterior. Colunas: `mes` (AAAA-MM), `minutos` e `variacao` (minutos − minutos do mês anterior; NULL no primeiro mês), ordenado por mês.',
        db: 'streaming', ordered: true,
        sol: `WITH m AS (
  SELECT strftime('%Y-%m', assistido_em) AS mes, SUM(minutos) AS minutos
  FROM visualizacoes
  WHERE assistido_em LIKE '2026-%'
  GROUP BY mes
)
SELECT mes, minutos, minutos - LAG(minutos) OVER (ORDER BY mes) AS variacao
FROM m ORDER BY mes;`,
        exp: 'O LAG roda em cima da CTE já agregada. O primeiro mês fica com variação NULL porque não tem anterior.' },
      { t: 'predict', q: 'Quais valores aparecem em `rn` e `rk` para as linhas com nota 4?', db: 'streaming', code: `WITH t(nome, nota) AS (VALUES ('A', 5), ('B', 4), ('C', 4), ('D', 3))
SELECT nome, nota,
       ROW_NUMBER() OVER (ORDER BY nota DESC, nome) AS rn,
       RANK() OVER (ORDER BY nota DESC) AS rk
FROM t;`,
        opts: ['rn = 2 e 3; rk = 2 e 2', 'rn = 2 e 2; rk = 2 e 3', 'rn = 2 e 3; rk = 2 e 3', 'rn = 1 e 2; rk = 1 e 1'], a: 0,
        exp: 'ROW_NUMBER nunca repete (o desempate por nome põe B antes de C). RANK dá a mesma posição aos empatados.' },
      { t: 'query', q: 'Liste as avaliações com nota 1 e, ao lado de cada uma, a média de **todas** as notas que aquele usuário já deu. Colunas: `usuario_id`, `titulo_id` e `media_usuario` (média de todas as notas daquele usuário, 2 casas).',
        db: 'streaming',
        sol: `WITH x AS (
  SELECT usuario_id, titulo_id, nota, AVG(nota) OVER (PARTITION BY usuario_id) AS media_usuario
  FROM avaliacoes
)
SELECT usuario_id, titulo_id, ROUND(media_usuario, 2) AS media_usuario FROM x WHERE nota = 1;`,
        hint: 'Se você filtrar nota = 1 antes da janela, a média vai considerar só as notas 1. Calcule primeiro, filtre depois.',
        exp: 'Essa é a pegadinha da ordem lógica: o WHERE roda antes da janela. Para a média usar todas as notas, a janela precisa estar numa CTE e o filtro do lado de fora.' },
      { t: 'mc', q: 'Você quer "os 3 títulos mais vistos de cada gênero, incluindo empates no 3º lugar". Qual função usar?',
        opts: ['RANK com filtro <= 3', 'ROW_NUMBER com filtro <= 3', 'DENSE_RANK com filtro <= 3', 'NTILE(3) com filtro = 1'], a: 0,
        exp: 'ROW_NUMBER cortaria um dos empatados de forma arbitrária. RANK mantém todos os empatados na 3ª posição e para ali. DENSE_RANK não pula posições: com um empate no 1º lugar, o "3º" dele já seria o 4º título, e entrariam títulos demais.' },
      { t: 'fill', q: 'Complete para que a média móvel use a linha atual, a anterior e a próxima.', code: `AVG(minutos) OVER (ORDER BY mes ROWS BETWEEN 1 PRECEDING AND 1 ___)`, a: ['FOLLOWING'],
        exp: '`1 FOLLOWING` inclui a próxima linha. Na última linha não há próxima, e a média usa só as que existem.' },
      { t: 'order', q: 'Ordene as partes de um OVER completo.',
        tokens: ['OVER (', 'PARTITION BY usuario_id', 'ORDER BY assistido_em', 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', ')'],
        extra: ['GROUP BY usuario_id'],
        exp: 'A ordem dentro do OVER é sempre: PARTITION BY, ORDER BY e o frame.' },
      { t: 'query', q: 'Para cada usuário, numere suas visualizações em ordem cronológica e mostre só a **primeira** de cada um. Colunas: `usuario_id`, `titulo_id` e `assistido_em`.',
        db: 'streaming',
        sol: `WITH r AS (
  SELECT usuario_id, titulo_id, assistido_em,
         ROW_NUMBER() OVER (PARTITION BY usuario_id ORDER BY assistido_em, id) AS rn
  FROM visualizacoes
)
SELECT usuario_id, titulo_id, assistido_em FROM r WHERE rn = 1;`,
        exp: 'É o "primeiro contato" de cada usuário, base de análises de coorte e de onboarding. O `id` como desempate garante uma linha por pessoa.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u11', n: 11, title: 'Modificando dados',
  desc: 'INSERT, UPDATE, DELETE, UPSERT e RETURNING sem derrubar nenhum vaso.',
  color: 'orange', mood: 'faminta',
  lessons: [
    // ───────────────────────── u11l1 ─────────────────────────
    { id: 'u11l1', title: 'INSERT: colocando linhas', db: 'gatos', items: [
      { t: 'card', title: 'Uma linha nova', md: `\`INSERT INTO\` acrescenta linhas. Liste as colunas e, na mesma ordem, os valores:

\`\`\`sql:gatos
INSERT INTO petiscos (id, nome, sabor, preco, estoque)
VALUES (9, 'Sachê Cordeiro', 'cordeiro', 5.20, 40);

SELECT * FROM petiscos WHERE id = 9;
\`\`\`

Colunas que você **não** lista recebem o \`DEFAULT\` delas, ou NULL se não houver valor padrão. Em \`gatos\`, \`castrado\` tem \`DEFAULT 0\`.

Numa coluna \`INTEGER PRIMARY KEY\` do SQLite, se você não informar o id, o banco escolhe um (normalmente o maior atual + 1).

> Nos exercícios desta unidade, cada tentativa começa com o banco intacto. Pode errar sem medo: a Frida arruma a bagunça.` },
      { t: 'card', title: 'Várias linhas e INSERT ... SELECT', md: `Várias linhas num comando só, separadas por vírgula:

\`\`\`sql
INSERT INTO tutores (nome, cidade) VALUES
  ('Rita Alves', 'Natal'),
  ('Otto Klein', 'Joinville');
\`\`\`

E dá para inserir o **resultado de uma consulta** (sem \`VALUES\`):

\`\`\`sql
INSERT INTO arquivo_consultas (gato_id, data, valor)
SELECT gato_id, data, valor FROM consultas WHERE data < '2025-01-01';
\`\`\`

O \`SELECT\` precisa devolver o mesmo número de colunas da lista, na mesma ordem. Os nomes não precisam bater; a posição sim.` },
      { t: 'mc', q: 'Por que é arriscado escrever `INSERT INTO gatos VALUES (...)` sem a lista de colunas?',
        opts: ['Se a tabela mudar de colunas, o comando quebra ou grava nos lugares errados', 'O SQLite recusa INSERT sem lista de colunas em tabelas com chave primária', 'Os valores são gravados em ordem alfabética das colunas, não na ordem da tabela', 'Colunas com DEFAULT ignoram o valor informado e ficam com o padrão'], a: 0,
        exp: 'Sem a lista, os valores seguem a ordem física das colunas. Funciona hoje, mas é frágil. Em código de produção, liste sempre as colunas.' },
      { t: 'query', q: 'Cadastre uma gatinha nova: nome `Pantera`, raça `SRD`, cor `preta`, nascida em `2026-05-01`, `peso_kg` 1.9, do tutor 1 (Guilherme e Giovana), `castrado` 0. Deixe o banco escolher o id.',
        db: 'gatos',
        sol: `INSERT INTO gatos (nome, raca, cor, nascimento, peso_kg, tutor_id, castrado)
VALUES ('Pantera', 'SRD', 'preta', '2026-05-01', 1.9, 1, 0);`,
        check: `SELECT nome, raca, cor, nascimento, peso_kg, tutor_id, castrado FROM gatos WHERE id > 25;`,
        exp: 'Como `id` é INTEGER PRIMARY KEY e não foi informado, o SQLite atribui 26. A conferência olha todos os gatos com id acima de 25: deve haver exatamente um, com esses dados.' },
      { t: 'fill', q: 'Complete o comando.', code: `INSERT ___ petiscos (nome, sabor, preco) VALUES ('Snack Camarão', 'camarão', 8.5);`, a: ['INTO'],
        exp: 'A forma padrão é `INSERT INTO tabela (colunas) VALUES (...)`. O MySQL e o SQL Server aceitam omitir o INTO, mas o SQLite e o PostgreSQL dão erro de sintaxe sem ele.' },
      { t: 'query', q: 'Insira **dois** petiscos num único comando: id 9, `Sachê Peru`, sabor `peru`, preço 4.8, estoque 60; e id 10, `Bolinha de Catnip`, sabor `erva`, preço 11, estoque 25.',
        db: 'gatos',
        sol: `INSERT INTO petiscos (id, nome, sabor, preco, estoque) VALUES
  (9, 'Sachê Peru', 'peru', 4.8, 60),
  (10, 'Bolinha de Catnip', 'erva', 11, 25);`,
        check: `SELECT id, nome, sabor, preco, estoque FROM petiscos ORDER BY id;`,
        exp: 'Uma lista de linhas entre parênteses, separadas por vírgula. Além de mais curto, um INSERT de várias linhas é atômico: ou entram as duas, ou nenhuma.' },
      { t: 'predict', q: 'O que este código mostra?', db: 'gatos', code: `-- trecho da estrutura de gatos:
--   nome     TEXT NOT NULL
--   tutor_id INTEGER REFERENCES tutores(id)
--   castrado INTEGER NOT NULL DEFAULT 0
INSERT INTO gatos (nome) VALUES ('Fantasma');
SELECT castrado, tutor_id FROM gatos WHERE nome = 'Fantasma';`,
        opts: ['castrado = 0 e tutor_id = NULL', 'castrado = NULL e tutor_id = NULL', 'Erro: faltam colunas', 'castrado = 1 e tutor_id = 0'], a: 0,
        exp: '`castrado` tem `DEFAULT 0`; `tutor_id` não tem valor padrão, então fica NULL. Só `nome` era obrigatória (NOT NULL).' },
      { t: 'query', q: 'A tabela `gatos_pretos (id, nome, tutor_id)` já existe e está vazia. Copie para ela todos os gatos de cor `preta`, com os mesmos `id`, `nome` e `tutor_id`, usando INSERT ... SELECT.',
        db: 'gatos', setup: `CREATE TABLE gatos_pretos (id INTEGER PRIMARY KEY, nome TEXT, tutor_id INTEGER);`,
        sol: `INSERT INTO gatos_pretos (id, nome, tutor_id)
SELECT id, nome, tutor_id FROM gatos WHERE cor = 'preta';`,
        check: `SELECT id, nome, tutor_id FROM gatos_pretos ORDER BY id;`,
        exp: 'Sem `VALUES`: o SELECT inteiro vira a fonte. Entram Frida, Luna, Salem e Lola.' },
      { t: 'order', q: 'Monte o INSERT de duas linhas.',
        tokens: ['INSERT INTO', 'tutores (nome, cidade)', 'VALUES', "('Rita Alves', 'Natal'),", "('Otto Klein', 'Joinville')"],
        extra: ['SET', 'WHERE'],
        exp: 'Tabela e colunas, `VALUES` e as linhas entre parênteses, separadas por vírgula. INSERT não usa SET nem WHERE.' },
      { t: 'mc', q: 'O que acontece com este INSERT?', code: `-- trecho da estrutura de gatos:
--   nome     TEXT NOT NULL
--   raca     TEXT
--   cor      TEXT
--   castrado INTEGER NOT NULL DEFAULT 0
INSERT INTO gatos (raca, cor) VALUES ('SRD', 'branca');`,
        opts: ['Erro: NOT NULL constraint failed: gatos.nome', 'Insere com nome vazio', 'Insere com nome NULL', 'Insere e preenche nome com "sem nome"'], a: 0,
        exp: '`nome` é NOT NULL e não tem DEFAULT. Como a coluna ficou de fora, receberia NULL, e o banco recusa a linha inteira.' },
      { t: 'query', q: 'Registre uma consulta para a Frida (gato 1): data `2026-12-27`, motivo `check-up`, valor 160, veterinário `Dra. Paula`. Deixe o id automático.',
        db: 'gatos',
        sol: `INSERT INTO consultas (gato_id, data, motivo, valor, veterinario)
VALUES (1, '2026-12-27', 'check-up', 160, 'Dra. Paula');`,
        check: `SELECT gato_id, data, motivo, valor, veterinario FROM consultas WHERE id > 60;`,
        exp: 'A consulta nova ganha o id 61. Datas no SQLite são texto no formato AAAA-MM-DD; esse formato ordena e compara corretamente.' },
    ] },

    // ───────────────────────── u11l2 ─────────────────────────
    { id: 'u11l2', title: 'UPDATE: mudando o que existe', db: 'loja', items: [
      { t: 'card', title: 'SET e WHERE', md: `\`UPDATE\` muda valores de linhas que já existem:

\`\`\`sql:loja
UPDATE produtos
SET preco = 39.90, estoque = estoque + 10
WHERE id = 1;

SELECT id, nome, preco, estoque FROM produtos WHERE id = 1;
\`\`\`

- \`SET\` lista as colunas e os novos valores (pode usar o valor antigo, como \`estoque + 10\`).
- \`WHERE\` decide **quais** linhas mudam.

No padrão SQL, todas as expressões do SET usam os valores **de antes** da mudança.` },
      { t: 'card', title: 'O UPDATE sem WHERE', md: `Sem \`WHERE\`, o UPDATE muda **todas** as linhas da tabela. Não existe "desfazer" depois do COMMIT.

Hábitos de quem trabalha com dados de verdade:

1. Escreva primeiro um \`SELECT\` com o mesmo \`WHERE\` e confira as linhas.
2. Rode a alteração dentro de uma transação (\`BEGIN\` … \`COMMIT\`, unidade 15) e confira antes de confirmar.
3. No MySQL, o modo \`sql_safe_updates\` recusa UPDATE e DELETE que não filtram por uma coluna de chave no WHERE (nem têm LIMIT).

> "Já tava assim quando eu cheguei." Funciona para a Frida e o vaso. Não funciona numa auditoria.` },
      { t: 'query', q: 'Aplique um reajuste de 20% nos produtos da categoria 4 (Pet), arredondando o novo preço para 2 casas.',
        db: 'loja',
        sol: `UPDATE produtos SET preco = ROUND(preco * 1.20, 2) WHERE categoria_id = 4;`,
        check: `SELECT id, preco, preco * 100 AS centavos FROM produtos ORDER BY id;`,
        exp: 'A conferência olha **todos** os produtos: os da categoria 4 sobem 20% e os outros precisam ficar iguais. Esquecer o WHERE reajustaria a loja inteira. Ela também confere os centavos: sem o ROUND, 126.03 viraria 151.236, um preço com três casas.' },
      { t: 'query', q: 'Reponha o estoque: coloque `estoque = 50` em todos os produtos **ativos** que estão com estoque 0.',
        db: 'loja',
        sol: `UPDATE produtos SET estoque = 50 WHERE estoque = 0 AND ativo = 1;`,
        check: `SELECT id, estoque FROM produtos ORDER BY id;`,
        exp: 'Seis produtos ativos estavam zerados. O Halter 2kg (id 27) também tem estoque 0, mas está inativo e deve continuar com 0.' },
      { t: 'predict', q: 'No SQLite, `changes()` informa quantas linhas o último comando alterou. Quanto ela devolve aqui?', db: 'loja', show: [`SELECT categoria_id, COUNT(*) AS produtos FROM produtos GROUP BY categoria_id`], code: `UPDATE produtos SET estoque = estoque + 1 WHERE categoria_id = 8;
SELECT changes();`,
        opts: ['4', '1', '40', '0'], a: 0,
        exp: '`changes()` (SQLite) diz quantas linhas o último comando alterou. A categoria 8 (Papelaria) tem 4 produtos. Em outros bancos: `ROW_COUNT()` no MySQL, `@@ROWCOUNT` no SQL Server.' },
      { t: 'mc', q: 'O que faz `UPDATE produtos SET preco = 0;`?',
        opts: ['Zera o preço de todos os produtos', 'Dá erro porque falta WHERE', 'Zera só o primeiro produto', 'Não faz nada sem WHERE'], a: 0,
        exp: 'WHERE é opcional: sem ele, a condição vale para todas as linhas. Por isso o "SELECT antes" é um hábito que vale ouro.' },
      { t: 'fill', q: 'Complete para marcar o pedido 115 como enviado.', code: `UPDATE pedidos ___ status = 'enviado' WHERE id = 115;`, a: ['SET'],
        exp: 'A estrutura é sempre UPDATE tabela SET coluna = valor WHERE condição.' },
      { t: 'query', q: 'A Agenda 2027 (produto 39) volta a ser vendida: deixe-a ativa (`ativo = 1`) e com preço 19.90, num único UPDATE.',
        db: 'loja',
        sol: `UPDATE produtos SET ativo = 1, preco = 19.90 WHERE id = 39;`,
        check: `SELECT id, preco, ativo FROM produtos ORDER BY id;`,
        exp: 'Várias colunas no mesmo SET, separadas por vírgula. Dois UPDATEs também chegariam ao resultado, mas fariam duas passadas na tabela.' },
      { t: 'query', q: 'A cliente 7 (Daniela Lima) informou o e-mail: `daniela.lima7@exemplo.com`. Atualize o cadastro dela.',
        db: 'loja',
        sol: `UPDATE clientes SET email = 'daniela.lima7@exemplo.com' WHERE id = 7;`,
        check: `SELECT id, email FROM clientes ORDER BY id;`,
        exp: 'Filtrar pela chave primária garante que só uma linha muda. Filtrar pelo nome seria arriscado: nomes se repetem.' },
      { t: 'predict', q: 'Este UPDATE troca o conteúdo de `nome` e `sabor` de lugar. O que sai no SQLite?', db: 'gatos', show: [`SELECT id, nome, sabor FROM petiscos WHERE id = 4`], code: `UPDATE petiscos SET nome = sabor, sabor = nome WHERE id = 4;
SELECT nome, sabor FROM petiscos WHERE id = 4;`,
        opts: ['peixe e Crocante de Peixe', 'peixe e peixe', 'Crocante de Peixe e Crocante de Peixe', 'Crocante de Peixe e peixe'], a: 0,
        exp: 'No SQLite, como no padrão SQL, todas as expressões do SET usam os valores de antes do UPDATE: `sabor = nome` lê o nome antigo, mesmo vindo depois de `nome = sabor`. Por isso a troca funciona num comando só, sem coluna auxiliar. Se o SET lesse o valor já alterado, as duas colunas terminariam com "peixe".' },
      { t: 'mc', q: 'Em uma tabela com a = 1 e b = 2, roda-se `UPDATE t SET a = b, b = a;`. No SQLite e no PostgreSQL o resultado é a = 2 e b = 1. E no MySQL?',
        opts: ['a = 2 e b = 2, porque o MySQL avalia as atribuições da esquerda para a direita', 'a = 2 e b = 1, porque o MySQL também usa os valores antigos em todo o SET', 'Erro de sintaxe: o MySQL não aceita atribuições que dependem uma da outra', 'a = 1 e b = 1, porque o MySQL avalia as atribuições da direita para a esquerda'], a: 0,
        exp: 'No padrão SQL, todo o SET usa os valores antigos, o que permite trocar valores. No UPDATE de uma tabela, o MySQL usa o valor já atualizado de `a` ao calcular `b`. Detalhes assim mudam de banco para banco.' },
    ] },

    // ───────────────────────── u11l3 ─────────────────────────
    { id: 'u11l3', title: 'Subconsultas no UPDATE e DELETE', db: 'loja', items: [
      { t: 'card', title: 'UPDATE usando outras tabelas', md: `O filtro ou o novo valor podem vir de outra tabela.

**Subconsulta no WHERE:**

\`\`\`sql
UPDATE produtos SET ativo = 0
WHERE estoque = 0
  AND categoria_id IN (SELECT id FROM categorias WHERE nome = 'Papelaria');
\`\`\`

**Subconsulta correlacionada no SET** (roda uma vez por linha):

\`\`\`sql
UPDATE produtos
SET estoque = (SELECT COUNT(*) FROM itens_pedido i WHERE i.produto_id = produtos.id);
\`\`\`

**UPDATE com FROM** (SQLite e PostgreSQL): a outra tabela entra no FROM, e a ligação entre as duas vai no WHERE:

\`\`\`sql
UPDATE itens_pedido SET preco_unit = p.preco
FROM produtos p
WHERE p.id = itens_pedido.produto_id AND itens_pedido.pedido_id = 120;
\`\`\`

O MySQL usa \`UPDATE a JOIN b ON ... SET ...\` e o SQL Server, \`UPDATE a SET ... FROM a JOIN b ON ...\`.` },
      { t: 'card', title: 'DELETE', md: `\`DELETE FROM tabela WHERE condição\` apaga linhas. Sem WHERE, apaga **todas** (a tabela continua existindo, vazia).

\`\`\`sql:loja
DELETE FROM pagamentos WHERE pedido_id = 1;
SELECT COUNT(*) AS restantes_do_pedido_1 FROM pagamentos WHERE pedido_id = 1;
\`\`\`

- \`TRUNCATE TABLE t\` (PostgreSQL, MySQL, SQL Server, Oracle) esvazia a tabela muito rápido, sem filtro. No MySQL e no Oracle ele é DDL: confirma sozinho (COMMIT implícito) e não pode ser desfeito. No PostgreSQL e no SQL Server, dentro de uma transação, um ROLLBACK o desfaz. O SQLite não tem TRUNCATE; um \`DELETE\` sem WHERE já é otimizado.
- \`DROP TABLE t\` apaga a tabela inteira, estrutura incluída.
- Com chaves estrangeiras ativas, apagar um "pai" que tem "filhos" pode dar erro ou apagar em cascata (unidade 12).` },
      { t: 'query', q: 'Cancele (`status = \'cancelado\'`) os pedidos **pendentes** de clientes do estado `AM`, usando uma subconsulta em `clientes`.',
        db: 'loja',
        sol: `UPDATE pedidos SET status = 'cancelado'
WHERE status = 'pendente'
  AND cliente_id IN (SELECT id FROM clientes WHERE estado = 'AM');`,
        check: `SELECT id, status FROM pedidos ORDER BY id;`,
        exp: 'Três pedidos pendentes (44, 102 e 106) são de clientes do AM. O pedido 34, que já está pago, não muda.' },
      { t: 'query', q: 'A coluna `total_pedidos` foi acrescentada em `clientes` (vale 0 para todos). Preencha-a com a quantidade de pedidos de cada cliente, usando uma subconsulta correlacionada.',
        db: 'loja', setup: `ALTER TABLE clientes ADD COLUMN total_pedidos INTEGER DEFAULT 0;`,
        sol: `UPDATE clientes
SET total_pedidos = (SELECT COUNT(*) FROM pedidos p WHERE p.cliente_id = clientes.id);`,
        check: `SELECT id, total_pedidos FROM clientes ORDER BY id;`,
        hint: 'Dentro da subconsulta, `clientes.id` é o id da linha que está sendo atualizada.',
        exp: 'Aqui o UPDATE **sem** WHERE está certo de propósito: todas as linhas devem ser recalculadas. Clientes sem pedido recebem 0, porque COUNT(*) de nada é 0.' },
      { t: 'query', q: 'Apague os itens (`itens_pedido`) de todos os pedidos cancelados.',
        db: 'loja',
        sol: `DELETE FROM itens_pedido
WHERE pedido_id IN (SELECT id FROM pedidos WHERE status = 'cancelado');`,
        check: `SELECT COUNT(*), SUM(quantidade) FROM itens_pedido;`,
        exp: 'Saem 31 itens. O DELETE aceita subconsultas no WHERE do mesmo jeito que o SELECT.' },
      { t: 'query', q: 'Remova os clientes que **nunca** fizeram pedido.',
        db: 'loja',
        sol: `DELETE FROM clientes WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = clientes.id);`,
        alt: [`DELETE FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos);`],
        check: `SELECT id FROM clientes ORDER BY id;`,
        exp: 'Saem os clientes 12, 28 e 29. Aqui `NOT IN` também funciona, porque `pedidos.cliente_id` é NOT NULL; mas NOT EXISTS é o hábito seguro: se a subconsulta tivesse algum NULL, o NOT IN não apagaria nada, sem dar erro.' },
      { t: 'predict', q: 'Quantos pagamentos restam?', db: 'loja', show: [`SELECT metodo, COUNT(*) AS pagamentos FROM pagamentos GROUP BY metodo`], code: `DELETE FROM pagamentos WHERE metodo = 'boleto';
SELECT COUNT(*) FROM pagamentos;`,
        opts: ['85', '103', '18', '0'], a: 0,
        exp: 'Havia 103 pagamentos, 18 deles por boleto. Restam 85.' },
      { t: 'mc', q: 'O DELETE abaixo não apagou nada, embora existam clientes sem indicação. Qual a causa mais provável?', code: `CREATE TABLE indicacoes (
  id           INTEGER PRIMARY KEY,
  cliente_id   INTEGER,   -- cliente que foi indicado
  indicado_por INTEGER
);

DELETE FROM clientes
WHERE id NOT IN (SELECT cliente_id FROM indicacoes);`,
        opts: ['A subconsulta devolve algum NULL, e NOT IN com NULL nunca dá verdadeiro', 'DELETE não aceita subconsultas no WHERE, só valores fixos', 'Falta COMMIT: no SQLite, o DELETE só vale depois dele, mesmo em autocommit', 'NOT IN só funciona quando a subconsulta devolve texto, não números'], a: 0,
        exp: '`x NOT IN (1, NULL)` vira "x <> 1 AND x <> NULL", e a segunda parte é desconhecida. Use NOT EXISTS ou filtre `WHERE cliente_id IS NOT NULL` na subconsulta.' },
      { t: 'query', q: 'Usando `UPDATE ... FROM`, zere o `frete` dos pedidos ainda não entregues (status `pendente`, `pago` ou `enviado`) de clientes da cidade de `Florianópolis`.',
        db: 'loja',
        sol: `UPDATE pedidos SET frete = 0
FROM clientes c
WHERE c.id = pedidos.cliente_id
  AND c.cidade = 'Florianópolis'
  AND pedidos.status IN ('pendente', 'pago', 'enviado');`,
        alt: [`UPDATE pedidos SET frete = 0 WHERE status IN ('pendente','pago','enviado') AND cliente_id IN (SELECT id FROM clientes WHERE cidade = 'Florianópolis');`],
        check: `SELECT id, frete FROM pedidos ORDER BY id;`,
        exp: 'No `UPDATE ... FROM`, a condição de junção vai no WHERE. A versão com `IN (subconsulta)` dá o mesmo resultado e funciona em qualquer banco.' },
      { t: 'predict', q: 'Alguém escreveu o UPDATE ... FROM do exercício anterior **sem** a condição de junção. Quantos pedidos ele altera?', db: 'loja', show: [`SELECT status, COUNT(*) AS pedidos FROM pedidos GROUP BY status`, `SELECT id, nome, cidade FROM clientes WHERE cidade = 'Florianópolis'`], code: `UPDATE pedidos SET frete = 0
FROM clientes c
WHERE c.cidade = 'Florianópolis'
  AND pedidos.status IN ('pendente', 'pago', 'enviado');
SELECT changes();`,
        opts: ['35', '5', '0', 'Dá erro: falta a condição de junção'], a: 0,
        exp: 'Sem `c.id = pedidos.cliente_id`, cada pedido é combinado com os clientes de Florianópolis, e como existe pelo menos um, **todos** os 35 pedidos pendentes, pagos ou enviados têm o frete zerado, não só os 5 certos. O banco não reclama. Antes de um UPDATE com junção, rode o mesmo FROM e WHERE num SELECT e confira quantas linhas saem.' },
      { t: 'mc', q: 'Qual comando apaga a tabela inteira, incluindo sua estrutura?',
        opts: ['DROP TABLE', 'DELETE FROM sem WHERE', 'TRUNCATE TABLE', 'UPDATE ... SET NULL'], a: 0,
        exp: 'DELETE e TRUNCATE esvaziam, mas a tabela continua existindo. DROP remove a definição da tabela, os índices e os dados.' },
    ] },

    // ───────────────────────── u11l4 ─────────────────────────
    { id: 'u11l4', title: 'UPSERT e RETURNING', db: 'gatos', items: [
      { t: 'card', title: 'Insere ou atualiza', md: `"Se o id já existe, atualize; senão, insira" é o **UPSERT**. No SQLite e no PostgreSQL:

\`\`\`sql:gatos
INSERT INTO petiscos (id, nome, sabor, preco, estoque)
VALUES (7, 'Sachê Fígado', 'fígado', 4.20, 25)
ON CONFLICT (id) DO UPDATE SET estoque = petiscos.estoque + excluded.estoque;

SELECT id, nome, estoque FROM petiscos WHERE id = 7;
\`\`\`

- \`ON CONFLICT (coluna)\` precisa apontar para uma chave primária ou coluna UNIQUE.
- \`excluded\` é a linha que **tentou** entrar; \`petiscos.estoque\` é o valor que já estava lá.
- \`DO NOTHING\` simplesmente ignora a linha em conflito.` },
      { t: 'card', title: 'UPSERT em outros bancos', md: `| Banco | Sintaxe |
|---|---|
| SQLite, PostgreSQL | \`INSERT ... ON CONFLICT (id) DO UPDATE SET ...\` |
| MySQL | \`INSERT ... AS novo ON DUPLICATE KEY UPDATE estoque = estoque + novo.estoque\` (código antigo usa \`VALUES(estoque)\`) |
| SQL Server, Oracle (e PostgreSQL recente) | \`MERGE INTO alvo USING origem ON (...) WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...\` |

Cuidado com \`INSERT OR REPLACE\` (SQLite) e \`REPLACE INTO\` (MySQL): eles **apagam** a linha antiga e inserem outra. Colunas que você não informou voltam ao valor padrão ou a NULL.

Com acessos simultâneos, \`ON CONFLICT\` e \`ON DUPLICATE KEY\` decidem entre inserir e atualizar de forma atômica. Já "fazer um SELECT e, se não achar, um INSERT" tem condição de corrida: duas sessões podem não achar e inserir juntas. O MERGE também exige cuidado: no SQL Server, use \`MERGE ... WITH (HOLDLOCK)\`; no PostgreSQL, um MERGE simultâneo pode falhar com erro de chave duplicada.` },
      { t: 'card', title: 'RETURNING', md: `\`RETURNING\` devolve as linhas afetadas, sem precisar de um SELECT depois:

\`\`\`sql:gatos
UPDATE petiscos SET estoque = estoque - 5
WHERE sabor = 'atum'
RETURNING id, nome, estoque;
\`\`\`

Funciona em INSERT, UPDATE e DELETE no SQLite e no PostgreSQL. No SQL Server, o equivalente é \`OUTPUT inserted.*\` / \`deleted.*\`; o Oracle tem \`RETURNING ... INTO\` em PL/SQL. O MySQL não tem.

É útil para pegar o id gerado num INSERT ou registrar o que um DELETE apagou, sem uma segunda consulta.

> É como a Frida devolver o brinquedo depois de brincar: você vê na hora o estado em que ele ficou.` },
      { t: 'query', q: 'Chegaram 30 unidades do petisco 3 (Bifinho de Salmão, sabor `salmão`, preço 7.9). Faça um UPSERT na tabela `petiscos` que **some** 30 ao estoque atual se o id 3 já existir.',
        db: 'gatos',
        sol: `INSERT INTO petiscos (id, nome, sabor, preco, estoque)
VALUES (3, 'Bifinho de Salmão', 'salmão', 7.9, 30)
ON CONFLICT (id) DO UPDATE SET estoque = petiscos.estoque + excluded.estoque;`,
        hints: ['Escreva o INSERT normal e, depois dele, diga o que fazer se o id já existir: `ON CONFLICT (id) DO UPDATE SET ...`.', 'No DO UPDATE, `petiscos.estoque` é o valor que já está na tabela e `excluded.estoque` é o que você tentou inserir (30).'],
        check: `SELECT id, nome, preco, estoque FROM petiscos ORDER BY id;`,
        exp: 'O id 3 existe, então cai no DO UPDATE: 45 + 30 = 75. Com `SET estoque = excluded.estoque` o estoque viraria 30, perdendo o que já havia.' },
      { t: 'query', q: 'Tente inserir os petiscos (1, `Sachê Atum`, `atum`, 4.5, 50) e (11, `Peixinho Seco`, `peixe`, 9, 40) num só comando, **ignorando** os que já existem.',
        db: 'gatos',
        sol: `INSERT INTO petiscos (id, nome, sabor, preco, estoque) VALUES
  (1, 'Sachê Atum', 'atum', 4.5, 50),
  (11, 'Peixinho Seco', 'peixe', 9, 40)
ON CONFLICT (id) DO NOTHING;`,
        alt: [`INSERT OR IGNORE INTO petiscos (id, nome, sabor, preco, estoque) VALUES (1, 'Sachê Atum', 'atum', 4.5, 50), (11, 'Peixinho Seco', 'peixe', 9, 40);`],
        check: `SELECT id, nome, estoque FROM petiscos ORDER BY id;`,
        exp: 'O id 1 já existe e é ignorado (o estoque dele continua 120); o 11 entra. `INSERT OR IGNORE` é o atalho do SQLite, mas ignora também outras violações, como NOT NULL e CHECK.' },
      { t: 'fill', q: 'Complete com a palavra que representa a linha que tentou entrar.', code: `INSERT INTO petiscos (id, nome, preco) VALUES (2, 'Sachê Frango', 4.5)
ON CONFLICT (id) DO UPDATE SET preco = ___.preco;`, a: ['excluded'],
        exp: '`excluded` guarda os valores propostos pelo INSERT (a documentação do PostgreSQL escreve `EXCLUDED`, mas maiúsculas não fazem diferença). Sem prefixo, `preco` se refere ao valor atual da tabela.' },
      { t: 'predict', q: 'O que sai depois do REPLACE?', db: 'gatos', show: [`SELECT id, nome, sabor, preco, estoque FROM petiscos WHERE id = 1`], code: `-- em petiscos, nenhuma coluna tem DEFAULT
INSERT OR REPLACE INTO petiscos (id, nome) VALUES (1, 'Sachê Atum');
SELECT preco, estoque FROM petiscos WHERE id = 1;`,
        opts: ['preco = NULL e estoque = NULL', 'preco = 4.5 e estoque = 120', 'Erro de chave primária', 'preco = 0 e estoque = 0'], a: 0,
        exp: 'O REPLACE apaga a linha antiga e insere uma nova só com id e nome. As outras colunas não têm valor padrão e ficam NULL. Por isso UPSERT com DO UPDATE costuma ser a escolha certa.' },
      { t: 'query', q: 'Aumente em 1 o preço dos petiscos de sabor `frango` e use RETURNING para ver `id` e o novo `preco`.',
        db: 'gatos',
        sol: `UPDATE petiscos SET preco = preco + 1 WHERE sabor = 'frango' RETURNING id, preco;`,
        check: `SELECT id, preco FROM petiscos ORDER BY id;`,
        exp: 'Os petiscos 2 e 8 são de frango e passam a custar 5 e 10.9. O RETURNING mostra isso na hora; a conferência olha a tabela inteira para garantir que só eles mudaram.' },
      { t: 'match', q: 'Ligue cada necessidade ao comando que a atende (SQLite e PostgreSQL).', pairs: [
        ['Importar uma lista e pular os ids que já existem', 'ON CONFLICT (id) DO NOTHING'],
        ['Somar ao estoque quando o petisco já existe', 'ON CONFLICT (id) DO UPDATE SET estoque = petiscos.estoque + excluded.estoque'],
        ['Ver na hora os valores que o comando gravou', 'RETURNING'],
        ['Trocar a linha inteira, perdendo as colunas não informadas', 'INSERT OR REPLACE'],
      ], exp: 'Comece pela regra de negócio: ignorar, acumular ou sobrescrever. Cuidado com o REPLACE: ele parece um UPSERT, mas apaga a linha antiga, e as colunas que você não mandou voltam ao padrão ou a NULL.' },
      { t: 'mc', q: '`INSERT ... ON CONFLICT (email) DO NOTHING` deu erro dizendo que nenhuma restrição combina com o ON CONFLICT. Por quê?',
        opts: ['A coluna email não é UNIQUE nem chave primária', 'O ON CONFLICT só aceita a chave primária id', 'Falta o RETURNING no fim do comando', 'DO NOTHING só existe no PostgreSQL'], a: 0,
        exp: 'O banco só sabe que há conflito se existir uma restrição de unicidade para aquela coluna. O alvo do ON CONFLICT precisa casar com uma PRIMARY KEY ou UNIQUE.' },
      { t: 'query', q: 'Na loja, `categorias.nome` é UNIQUE. Insira as categorias `Pet` e `Jardim` num só comando, sem dar erro pela que já existe.',
        db: 'loja',
        sol: `INSERT INTO categorias (nome) VALUES ('Pet'), ('Jardim') ON CONFLICT (nome) DO NOTHING;`,
        alt: [`INSERT OR IGNORE INTO categorias (nome) VALUES ('Pet'), ('Jardim');`, `INSERT INTO categorias (nome) VALUES ('Pet'), ('Jardim') ON CONFLICT DO NOTHING;`],
        check: `SELECT id, nome FROM categorias ORDER BY id;`,
        exp: 'O conflito é na coluna UNIQUE `nome`, não na chave primária. "Pet" é ignorada e "Jardim" entra com id 9.' },
    ] },

    // ───────────────────────── u11l5 ─────────────────────────
    { id: 'u11l5', title: 'Chefão: modificando dados', db: 'loja', items: [
      { t: 'card', title: 'Hora do chefão', md: `Antes de cada comando que altera dados, pergunte:

1. **Quais linhas?** Teste o WHERE com um SELECT.
2. **Quais valores?** O SET usa valores antigos ou novos?
3. **E os NULLs?** \`= NULL\` nunca é verdadeiro; use \`IS NULL\`.
4. **E as outras tabelas?** Itens, pagamentos e filhos ficam órfãos?

> A Frida está faminta e impaciente. Cada UPDATE certo é um sachê.` },
      { t: 'query', q: 'A tabela `resumo_status (status, pedidos, receita)` já existe, vazia. Preencha com INSERT ... SELECT: para cada status, o número de pedidos e a receita (soma de `quantidade * preco_unit`, 2 casas).',
        db: 'loja', setup: `CREATE TABLE resumo_status (status TEXT PRIMARY KEY, pedidos INTEGER, receita REAL);`,
        sol: `INSERT INTO resumo_status (status, pedidos, receita)
SELECT p.status, COUNT(DISTINCT p.id), ROUND(SUM(i.quantidade * i.preco_unit), 2)
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
GROUP BY p.status;`,
        check: `SELECT status, pedidos, receita FROM resumo_status ORDER BY status;`,
        hint: 'Depois do JOIN com itens, cada pedido aparece várias vezes. Conte com COUNT(DISTINCT p.id).',
        exp: 'O JOIN com itens multiplica as linhas de cada pedido, então `COUNT(*)` contaria itens. `COUNT(DISTINCT p.id)` conta pedidos.' },
      { t: 'query', q: 'Recalcule o frete dos pedidos **pendentes**: 0 para clientes de `SP`, 9.90 para clientes de `RJ` ou `MG` e 19.90 para os demais estados. Use um único UPDATE com CASE. (Neste exercício, o pedido 109, de cliente de MG, também está pendente.)',
        db: 'loja',
        setup: `UPDATE pedidos SET status = 'pendente' WHERE id = 109;`,
        sol: `UPDATE pedidos
SET frete = CASE WHEN c.estado = 'SP' THEN 0
                 WHEN c.estado IN ('RJ', 'MG') THEN 9.90
                 ELSE 19.90
            END
FROM clientes c
WHERE c.id = pedidos.cliente_id AND pedidos.status = 'pendente';`,
        alt: [`UPDATE pedidos SET frete = CASE (SELECT estado FROM clientes c WHERE c.id = pedidos.cliente_id) WHEN 'SP' THEN 0 WHEN 'RJ' THEN 9.90 WHEN 'MG' THEN 9.90 ELSE 19.90 END WHERE status = 'pendente';`],
        hint: 'Cada pedido precisa do estado do seu cliente. Traga-o com `UPDATE ... FROM clientes` (ou com uma subconsulta correlacionada) e decida o frete com CASE. Não esqueça de limitar aos pendentes.',
        check: `SELECT id, frete FROM pedidos ORDER BY id;`,
        exp: 'O CASE escolhe o valor linha a linha. O WHERE limita aos pendentes; sem ele, pedidos já entregues teriam o frete reescrito.' },
      { t: 'query', q: 'Os pedidos cancelados foram estornados. Apague da tabela `pagamentos` os pagamentos que pertencem a pedidos cancelados.',
        db: 'loja',
        sol: `DELETE FROM pagamentos WHERE pedido_id IN (SELECT id FROM pedidos WHERE status = 'cancelado');`,
        alt: [`DELETE FROM pagamentos WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.id = pagamentos.pedido_id AND p.status = 'cancelado');`],
        check: `SELECT id FROM pagamentos ORDER BY id;`,
        exp: 'Cinco pagamentos eram de pedidos cancelados. A conferência compara os ids que sobraram.' },
      { t: 'predict', q: 'Quantas linhas este UPDATE altera?', db: 'loja', code: `UPDATE clientes SET email = 'sem-email@exemplo.com' WHERE email = NULL;
SELECT changes();`,
        opts: ['0', '3', '40', 'Dá erro'], a: 0,
        exp: '`email = NULL` é sempre desconhecido, nunca verdadeiro, então nenhuma linha muda (e não aparece erro nenhum). O certo é `WHERE email IS NULL`, que pegaria os 3 clientes sem e-mail.' },
      { t: 'query', q: 'Agora do jeito certo: preencha o e-mail dos clientes que **não têm** e-mail com `sem-email-<id>@exemplo.com` (por exemplo, `sem-email-7@exemplo.com` para o cliente 7). O id no meio é necessário porque `email` é UNIQUE.',
        db: 'loja',
        sol: `UPDATE clientes SET email = 'sem-email-' || id || '@exemplo.com' WHERE email IS NULL;`,
        check: `SELECT id, email FROM clientes ORDER BY id;`,
        exp: 'Com `IS NULL` o filtro funciona. E como `email` é UNIQUE, gravar o mesmo texto em três linhas daria erro de restrição; concatenar o id resolve.' },
      { t: 'query', q: 'Atualize o estoque com uma "nota de entrada": produto 1 recebeu 20 unidades, produto 9 recebeu 15 e o produto 41 é novo (`Mochila Gato`, categoria 3, preço 149.9, 10 unidades). Faça um único INSERT com UPSERT que some as quantidades quando o produto já existe e não mexa em mais nada dos produtos existentes. Para os produtos 1 e 9, informe também `nome`, `categoria_id` e `preco` atuais: o SQLite confere o NOT NULL antes de descobrir o conflito.',
        show: [`SELECT id, nome, categoria_id, preco, estoque FROM produtos WHERE id IN (1, 9)`],
        db: 'loja',
        sol: `INSERT INTO produtos (id, nome, categoria_id, preco, estoque) VALUES
  (1, 'Livro: SQL na Prática', 1, 35.75, 20),
  (9, 'Carregador USB-C', 2, 234.53, 15),
  (41, 'Mochila Gato', 3, 149.9, 10)
ON CONFLICT (id) DO UPDATE SET estoque = produtos.estoque + excluded.estoque;`,
        hint: 'Um INSERT com as três linhas e, no fim, `ON CONFLICT (id) DO UPDATE` que mexe só no estoque: o que já existe (`produtos.estoque`) mais o que chegou (`excluded.estoque`).',
        check: `SELECT id, nome, categoria_id, preco, estoque, ativo FROM produtos ORDER BY id;`,
        exp: 'O produto 1 tinha 60 e passa a 80, e o 9 estava zerado e passa a 15; o 41 entra com `ativo` = 1 pelo DEFAULT. O DO UPDATE só mexe no estoque, então nome e preço existentes ficam como estavam.' },
      { t: 'mc', q: 'Qual a sequência mais segura para um DELETE importante em produção?',
        opts: ['SELECT com o mesmo WHERE, BEGIN, DELETE, conferir, COMMIT', 'BEGIN, DELETE, COMMIT e depois SELECT para ver o que sobrou', 'Backup, DROP TABLE e recriar a tabela só com os dados certos', 'DELETE sem WHERE, depois reinserir as linhas que devem ficar'], a: 0,
        exp: 'Conferir antes e confirmar só depois de verificar dentro da transação permite desistir com ROLLBACK se algo sair diferente do esperado.' },
      { t: 'order', q: 'Monte o UPSERT.',
        tokens: ['INSERT INTO petiscos (id, nome, estoque)', "VALUES (6, 'Erva-de-gato', 5)", 'ON CONFLICT (id)', 'DO UPDATE SET', 'estoque = petiscos.estoque + excluded.estoque'],
        extra: ['WHEN MATCHED THEN'],
        exp: 'INSERT normal, depois ON CONFLICT com o alvo e a ação. `WHEN MATCHED THEN` é do MERGE, não do ON CONFLICT. `excluded` é a linha proposta.' },
      { t: 'query', q: 'Exclua os pedidos com status `cancelado` e use RETURNING para listar `id` e `cliente_id` dos pedidos apagados. (Os itens e pagamentos não importam aqui.)',
        db: 'loja',
        sol: `DELETE FROM pedidos WHERE status = 'cancelado' RETURNING id, cliente_id;`,
        check: `SELECT status, COUNT(*) FROM pedidos GROUP BY status ORDER BY status;`,
        exp: 'Saem os 12 pedidos cancelados. O RETURNING também funciona com DELETE e é útil para registrar o que foi apagado. Num banco com chaves estrangeiras ativas, os itens e pagamentos desses pedidos bloqueariam ou acompanhariam a exclusão.' },
      { t: 'fill', q: 'Complete para que o comando só atualize clientes sem cidade cadastrada.', code: `UPDATE clientes SET cidade = 'Desconhecida' WHERE cidade ___;`, a: ['IS NULL', 'ISNULL'],
        exp: 'NULL não se compara com `=`. Use `IS NULL` (ou `IS NOT NULL`). O SQLite também aceita a forma colada `ISNULL`, mas `IS NULL` funciona em todos os bancos.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u12', n: 12, title: 'Criando tabelas',
  desc: 'CREATE TABLE, tipos, restrições, chaves estrangeiras, ALTER TABLE e colunas geradas.',
  color: 'pink', mood: 'inocente',
  lessons: [
    // ───────────────────────── u12l1 ─────────────────────────
    { id: 'u12l1', title: 'CREATE TABLE e tipos', db: 'gatos', items: [
      { t: 'card', title: 'Sua primeira tabela', md: `Até aqui você consultou e alterou tabelas prontas. Agora vai criá-las; na unidade 13, vai aprender a decidir *quais* tabelas criar.

\`CREATE TABLE\` define o nome da tabela e, para cada coluna, o nome, o tipo e as regras:

\`\`\`sql:gatos
CREATE TABLE arranhadores (
  id        INTEGER PRIMARY KEY,
  modelo    TEXT NOT NULL,
  altura_cm REAL
);
INSERT INTO arranhadores (modelo, altura_cm) VALUES ('Torre Sisal', 90);
SELECT * FROM arranhadores;
\`\`\`

Use \`CREATE TABLE IF NOT EXISTS\` para não dar erro quando a tabela já existe.

> A Frida também tem uma tabela favorita: a da cozinha, de onde ela derruba as coisas.` },
      { t: 'card', title: 'Tipos no SQLite: afinidade', md: `O SQLite guarda cada **valor** em uma de cinco classes: NULL, INTEGER, REAL, TEXT ou BLOB. O tipo declarado da coluna só dá uma **afinidade**, uma preferência de conversão:

| Declarado contém | Afinidade |
|---|---|
| \`INT\` | INTEGER |
| \`CHAR\`, \`CLOB\` ou \`TEXT\` | TEXT |
| \`BLOB\` (ou nenhum tipo) | BLOB |
| \`REAL\`, \`FLOA\` ou \`DOUB\` | REAL |
| qualquer outra coisa | NUMERIC |

As regras são testadas nessa ordem. Então \`VARCHAR(3)\` vira TEXT e **não** limita o tamanho. \`'42'\` numa coluna INTEGER vira o número 42. No PostgreSQL, no SQL Server e no MySQL (em modo estrito, o padrão atual), os tipos são rígidos e \`VARCHAR(3)\` recusa textos maiores.` },
      { t: 'card', title: 'Tabelas STRICT', md: `O SQLite aceita \`STRICT\` no fim do CREATE TABLE. Aí os tipos passam a valer de verdade:

\`\`\`sql:gatos
CREATE TABLE vermifugos (
  gato_id INTEGER NOT NULL,
  produto TEXT NOT NULL,
  dose_ml REAL
) STRICT;
INSERT INTO vermifugos VALUES (1, 'Vermicat', 1.5);
SELECT * FROM vermifugos;
\`\`\`

Numa tabela STRICT:

- cada coluna precisa de um tipo, e só valem \`INT\`, \`INTEGER\`, \`REAL\`, \`TEXT\`, \`BLOB\` e \`ANY\`;
- um valor que não pode ser convertido sem perda (como \`'abc'\` num INTEGER) gera erro;
- as colunas da PRIMARY KEY passam a ser NOT NULL automaticamente.` },
      { t: 'query', q: 'Crie a tabela `brinquedos` com: `id` INTEGER PRIMARY KEY, `nome` TEXT obrigatório (NOT NULL) e `preco` REAL.',
        db: 'gatos',
        sol: `CREATE TABLE brinquedos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  preco REAL
);`,
        check: `INSERT OR IGNORE INTO brinquedos (nome, preco) VALUES (NULL, 1), ('Ratinho', 5.5);
SELECT p.name, upper(p.type), p.pk, (SELECT COUNT(*) FROM brinquedos) FROM pragma_table_info('brinquedos') p ORDER BY p.cid;`,
        exp: 'A conferência lê as colunas com `pragma_table_info` e tenta inserir um brinquedo sem nome: com NOT NULL ele é recusado e só o Ratinho entra.' },
      { t: 'predict', q: 'O que este código mostra?', db: 'gatos', code: `CREATE TABLE t (n INTEGER, s VARCHAR(3));
INSERT INTO t VALUES ('42', 'abcdef');
SELECT typeof(n), s FROM t;`,
        opts: ["integer e 'abcdef'", "text e 'abc'", "integer e 'abc'", 'Erro: texto grande demais'], a: 0,
        exp: "A afinidade INTEGER converte '42' em número. VARCHAR(3) só dá afinidade TEXT e não corta nada. Em PostgreSQL ou SQL Server, o INSERT falharia." },
      { t: 'match', q: 'Ligue o tipo declarado à afinidade que o SQLite dá.', pairs: [
        ['VARCHAR(100)', 'TEXT'],
        ['BIGINT', 'INTEGER'],
        ['DOUBLE PRECISION', 'REAL'],
        ['DECIMAL(10,2)', 'NUMERIC'],
        ['(sem tipo)', 'BLOB'],
      ], exp: 'São as cinco regras na ordem: INT, depois CHAR/CLOB/TEXT, depois BLOB ou vazio, depois REAL/FLOA/DOUB e, se nada casar, NUMERIC.' },
      { t: 'predict', q: 'Um CEP foi gravado numa coluna declarada como `STRING`. O que sai?', db: 'gatos', code: `CREATE TABLE enderecos (cep STRING);
INSERT INTO enderecos VALUES ('01310100');
SELECT cep, typeof(cep) FROM enderecos;`,
        opts: ['1310100 e integer', '01310100 e text', '01310100 e string', 'Erro: tipo STRING não existe'], a: 0,
        exp: '`STRING` não casa com nenhuma regra, então vira NUMERIC, que converte texto com cara de número. O zero da frente some! Use TEXT para CEP, telefone e documentos.' },
      { t: 'query', q: 'Crie a tabela `pesagens` como **STRICT**, com `gato_id` INTEGER NOT NULL, `data` TEXT NOT NULL e `peso_kg` REAL NOT NULL.',
        db: 'gatos',
        sol: `CREATE TABLE pesagens (
  gato_id INTEGER NOT NULL,
  data TEXT NOT NULL,
  peso_kg REAL NOT NULL
) STRICT;`,
        check: `SELECT (SELECT strict FROM pragma_table_list WHERE name = 'pesagens'), p.name, upper(p.type), p."notnull" FROM pragma_table_info('pesagens') p ORDER BY p.cid;`,
        exp: 'O `STRICT` vai depois do parêntese que fecha a lista de colunas. A coluna `strict` de `pragma_table_list` vale 1 para tabelas estritas.' },
      { t: 'query', q: 'Crie a tabela `fornecedores` com `id` INTEGER PRIMARY KEY, `nome` TEXT NOT NULL e `cnpj` (14 dígitos, que podem começar com zero) declarado de um jeito que **nunca** perca o zero da frente.',
        db: 'gatos',
        sol: `CREATE TABLE fornecedores (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  cnpj TEXT
);`,
        check: `INSERT INTO fornecedores (nome, cnpj) VALUES ('Pet Atacado', '01234567000189');
SELECT nome, cnpj, typeof(cnpj) FROM fornecedores;`,
        exp: 'Com afinidade TEXT, o CNPJ é guardado exatamente como digitado. Declarado como INTEGER, NUMERIC ou STRING, ele viraria o número 1234567000189. Documentos, CEPs e telefones são texto, mesmo que só tenham dígitos.' },
      { t: 'mc', q: 'Qual destes CREATE TABLE dá erro?', code: `-- A
CREATE TABLE a (x INTEGER, y TEXT) STRICT;
-- B
CREATE TABLE b (x INTEGER, y VARCHAR(20)) STRICT;
-- C
CREATE TABLE c (x INTEGER, y VARCHAR(20));`,
        opts: ['B', 'A', 'C', 'Nenhum'], a: 0,
        exp: 'Em tabela STRICT só valem INT, INTEGER, REAL, TEXT, BLOB e ANY. VARCHAR é aceito apenas em tabelas comuns (a C).' },
      { t: 'mc', q: 'Para guardar valores em dinheiro com precisão, qual tipo costuma ser recomendado em PostgreSQL, MySQL e SQL Server?',
        opts: ['DECIMAL(12,2)', 'FLOAT', 'REAL', 'VARCHAR(12)'], a: 0,
        exp: 'NUMERIC/DECIMAL com casas fixas, como DECIMAL(12,2), guarda o valor exato. FLOAT e REAL são binários e não representam exatamente valores como 0,10. No SQLite, que não tem um tipo decimal exato embutido, o comum é guardar centavos em INTEGER.' },
    ] },

    // ───────────────────────── u12l2 ─────────────────────────
    { id: 'u12l2', title: 'Chaves e restrições', db: 'gatos', items: [
      { t: 'card', title: 'PRIMARY KEY e rowid', md: `A **chave primária** identifica cada linha: não repete e não deve ser NULL.

No SQLite, toda tabela comum tem um \`rowid\` escondido. Uma coluna \`INTEGER PRIMARY KEY\` (exatamente com esse tipo; \`INT PRIMARY KEY\` não vale) vira um apelido do rowid. Ao inserir sem id, o banco em geral usa o maior rowid + 1.

Com \`INTEGER PRIMARY KEY AUTOINCREMENT\`, o SQLite **nunca reaproveita** ids, nem os de linhas apagadas. Ele guarda o último usado em \`sqlite_sequence\`. A documentação recomenda só usar AUTOINCREMENT quando isso for necessário, porque ele custa um pouco mais.

Em outros bancos: \`SERIAL\` / \`GENERATED ... AS IDENTITY\` (PostgreSQL), \`AUTO_INCREMENT\` (MySQL), \`IDENTITY(1,1)\` (SQL Server), \`GENERATED AS IDENTITY\` (Oracle).` },
      { t: 'card', title: 'NOT NULL, DEFAULT, UNIQUE e CHECK', md: `\`\`\`sql:gatos
CREATE TABLE areias (
  id         INTEGER PRIMARY KEY,
  marca      TEXT NOT NULL UNIQUE,
  preco_kg   REAL NOT NULL CHECK (preco_kg > 0),
  disponivel INTEGER NOT NULL DEFAULT 1
);
INSERT INTO areias (marca, preco_kg) VALUES ('Grão Fino', 12.9);
SELECT * FROM areias;
\`\`\`

- \`NOT NULL\`: o valor é obrigatório.
- \`DEFAULT\`: valor usado quando a coluna fica de fora do INSERT.
- \`UNIQUE\`: não pode se repetir (mas NULLs podem, na maioria dos bancos).
- \`CHECK (...)\`: a linha só é recusada se a condição der **falso**.

Lembra da lógica de três valores (unidade 3)? O WHERE só fica com o que dá verdadeiro, mas o CHECK só recusa o que dá falso: \`NULL > 0\` dá UNKNOWN e **passa**. Para proibir NULL, use NOT NULL. E o CHECK só enxerga a própria linha: regras que olham outras linhas (como "no máximo 20 consultas por dia") ficam fora do alcance dele.

Restrições com nome ficam mais fáceis de ler nos erros: \`CONSTRAINT preco_positivo CHECK (preco_kg > 0)\`.` },
      { t: 'query', q: 'Crie `planos_saude` com: `id` INTEGER PRIMARY KEY; `nome` TEXT obrigatório e sem repetição; `mensalidade` REAL obrigatória e maior que zero; `ativo` INTEGER obrigatório com padrão 1.',
        db: 'gatos',
        sol: `CREATE TABLE planos_saude (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  mensalidade REAL NOT NULL CHECK (mensalidade > 0),
  ativo INTEGER NOT NULL DEFAULT 1
);`,
        check: `INSERT OR IGNORE INTO planos_saude (nome, mensalidade) VALUES ('Básico', 49.9), ('Básico', 59.9), ('Premium', -10), ('Grátis', 0), (NULL, 30), ('Plus', NULL), ('Gold', 99);
SELECT nome, mensalidade, ativo FROM planos_saude ORDER BY nome;`,
        exp: 'A conferência tenta inserir sete planos; só dois respeitam todas as regras (Básico e Gold), e os dois ficam com `ativo` = 1 pelo DEFAULT. Cada linha recusada testa uma restrição: nome repetido, mensalidade negativa, mensalidade zero (por isso é `> 0`, e não `>= 0`), nome nulo e mensalidade nula.' },
      { t: 'predict', q: 'Qual id o Ratinho B recebe?', db: 'gatos', code: `CREATE TABLE t (id INTEGER PRIMARY KEY, x TEXT);
INSERT INTO t VALUES (10, 'Ratinho A');
INSERT INTO t (x) VALUES ('Ratinho B');
SELECT id FROM t WHERE x = 'Ratinho B';`,
        opts: ['11', '1', '2', 'NULL'], a: 0,
        exp: 'Sem id informado, o SQLite usa o maior rowid atual + 1. Como o maior é 10, vem o 11.' },
      { t: 'predict', q: 'As duas tabelas recebem 3 linhas, perdem a de id 3 e recebem mais uma. Quais os maiores ids?', db: 'gatos', code: `CREATE TABLE a (id INTEGER PRIMARY KEY, x);
CREATE TABLE b (id INTEGER PRIMARY KEY AUTOINCREMENT, x);
INSERT INTO a (x) VALUES (1), (2), (3);
INSERT INTO b (x) VALUES (1), (2), (3);
DELETE FROM a WHERE id = 3;
DELETE FROM b WHERE id = 3;
INSERT INTO a (x) VALUES (9);
INSERT INTO b (x) VALUES (9);
SELECT (SELECT MAX(id) FROM a) AS max_a, (SELECT MAX(id) FROM b) AS max_b;`,
        opts: ['max_a = 3 e max_b = 4', 'max_a = 4 e max_b = 4', 'max_a = 3 e max_b = 3', 'max_a = 4 e max_b = 3'], a: 0,
        exp: 'Sem AUTOINCREMENT, o id 3 ficou livre e foi reaproveitado. Com AUTOINCREMENT, o SQLite lembra que já usou o 3 e entrega o 4.' },
      { t: 'mc', q: 'No SQLite, uma coluna declarada `codigo TEXT PRIMARY KEY` (tabela comum, sem NOT NULL) aceita NULL?',
        opts: ['Sim, por compatibilidade com versões antigas; declare NOT NULL ou use STRICT', 'Não: PRIMARY KEY implica NOT NULL em qualquer banco, inclusive no SQLite', 'Aceita só um NULL, como um índice UNIQUE do SQL Server', 'Dá erro ao criar: chave primária de texto exige NOT NULL explícito'], a: 0,
        exp: 'É uma peculiaridade documentada do SQLite: fora de INTEGER PRIMARY KEY, tabelas WITHOUT ROWID e STRICT, a chave primária aceita NULLs. O padrão SQL e os outros bancos proíbem.' },
      { t: 'mc', q: 'Uma coluna `email UNIQUE` recebe dois clientes com e-mail NULL. O que acontece no SQLite e no PostgreSQL?',
        opts: ['Os dois entram: um NULL não é igual a outro', 'O segundo é recusado: já existe um NULL', 'Os dois são recusados: UNIQUE exige valor', 'O banco grava texto vazio no lugar do NULL'], a: 0,
        exp: 'NULL é "desconhecido", então dois NULLs não contam como repetição. O SQL Server é a exceção: uma restrição UNIQUE aceita só um NULL. Versões recentes do PostgreSQL têm `UNIQUE NULLS NOT DISTINCT` para proibir a repetição de NULLs.' },
      { t: 'mc', q: 'Qual destas regras um `CHECK` **não** consegue garantir sozinho?',
        opts: ['Cada tutor tem no máximo 3 gatos', 'O peso do gato é maior que zero', 'A saída da hospedagem não é antes da entrada', 'O status do pedido é pendente, pago ou cancelado'], a: 0,
        exp: 'O CHECK avalia uma linha por vez, só com as colunas dela. Contar os gatos de um tutor exige olhar outras linhas. O padrão SQL prevê `CREATE ASSERTION` para regras assim, mas nenhum dos bancos grandes implementa; na prática, usa-se um trigger (unidade 16) ou a aplicação, com cuidado com acessos simultâneos.' },
      { t: 'fill', q: 'Complete para que o estoque comece em zero quando não for informado.', code: `CREATE TABLE racoes (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  estoque INTEGER NOT NULL ___ 0
);`, a: ['DEFAULT'],
        exp: 'DEFAULT define o valor usado quando a coluna não aparece no INSERT. Junto com NOT NULL, garante que nunca haverá estoque nulo.' },
      { t: 'query', q: 'Crie a tabela `hospedagem` (hotelzinho de gatos) com: `gato_id` INTEGER NOT NULL; `entrada` TEXT NOT NULL; `saida` TEXT (pode ser NULL); `diaria` REAL NOT NULL com padrão 80. A chave primária é o par (`gato_id`, `entrada`), e a saída, quando informada, não pode ser antes da entrada.',
        db: 'gatos',
        sol: `CREATE TABLE hospedagem (
  gato_id INTEGER NOT NULL,
  entrada TEXT NOT NULL,
  saida TEXT,
  diaria REAL NOT NULL DEFAULT 80,
  PRIMARY KEY (gato_id, entrada),
  CHECK (saida IS NULL OR saida >= entrada)
);`,
        alt: [`CREATE TABLE hospedagem (gato_id INTEGER NOT NULL, entrada TEXT NOT NULL, saida TEXT CHECK (saida >= entrada), diaria REAL NOT NULL DEFAULT 80, PRIMARY KEY (gato_id, entrada));`],
        check: `INSERT OR IGNORE INTO hospedagem (gato_id, entrada, saida) VALUES (1, '2026-12-20', '2026-12-27'), (1, '2026-12-20', '2026-12-30'), (2, '2026-12-22', '2026-12-21'), (3, '2026-12-23', NULL), (5, '2026-12-26', '2026-12-26'), (NULL, '2026-12-24', NULL);
INSERT OR IGNORE INTO hospedagem (gato_id, entrada, saida, diaria) VALUES (4, '2026-12-24', '2026-12-26', 95);
SELECT gato_id, entrada, saida, diaria FROM hospedagem ORDER BY gato_id, entrada;`,
        hint: 'Chave composta e CHECK que envolve duas colunas vão no fim, como restrições de tabela.',
        exp: 'Restrições de tabela vêm depois das colunas. Use `>=`, não `>`: sair no mesmo dia da entrada é permitido. E `CHECK (saida >= entrada)` já aceita saída NULL, porque um CHECK que dá NULL não é violado.' },
      { t: 'query', q: 'Crie `veterinarios` com `id` INTEGER PRIMARY KEY **AUTOINCREMENT**, `nome` TEXT NOT NULL e `crmv` TEXT NOT NULL e sem repetição.',
        db: 'gatos',
        sol: `CREATE TABLE veterinarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  crmv TEXT NOT NULL UNIQUE
);`,
        check: `INSERT INTO veterinarios (nome, crmv) VALUES ('Dra. Paula', 'SP-101'), ('Dr. Renato', 'SP-102'), ('Dra. Simone', 'SP-103');
DELETE FROM veterinarios WHERE id = 3;
INSERT INTO veterinarios (nome, crmv) VALUES ('Dr. Tiago', 'SP-104');
INSERT OR IGNORE INTO veterinarios (nome, crmv) VALUES ('Dra. Clone', 'SP-101');
SELECT id, nome, crmv FROM veterinarios ORDER BY id;`,
        exp: 'A conferência apaga o id 3 e insere de novo: com AUTOINCREMENT o Dr. Tiago recebe o 4, não o 3. O CRMV repetido é recusado pelo UNIQUE.' },
      { t: 'order', q: 'Monte a definição da coluna `preco`: nome, tipo e as restrições na ordem mais usada (NOT NULL, DEFAULT, CHECK).',
        tokens: ['preco', 'REAL', 'NOT NULL', 'DEFAULT 0', 'CHECK (preco >= 0)'],
        extra: ['WHERE', 'PRIMARY'],
        exp: 'Primeiro o nome, depois o tipo e, por fim, as restrições. O banco aceita as restrições em qualquer ordem; NOT NULL, DEFAULT e CHECK é só o costume, por isso o enunciado fixou essa ordem.' },
    ] },

    // ───────────────────────── u12l3 ─────────────────────────
    { id: 'u12l3', title: 'Chaves estrangeiras', db: 'gatos', items: [
      { t: 'card', title: 'REFERENCES', md: `Uma **chave estrangeira** garante que um valor exista em outra tabela: toda consulta veterinária precisa ser de um gato que existe.

\`\`\`sql
CREATE TABLE banhos (
  id      INTEGER PRIMARY KEY,
  gato_id INTEGER NOT NULL REFERENCES gatos(id) ON DELETE CASCADE,
  data    TEXT NOT NULL,
  valor   REAL
);
\`\`\`

O que fazer quando o "pai" é apagado (\`ON DELETE\`):

- \`NO ACTION\` (o padrão) e \`RESTRICT\`: recusam apagar enquanto houver filhos. A diferença: NO ACTION verifica no fim do comando (ou no COMMIT, se a chave estiver adiada); RESTRICT verifica na hora e nunca é adiado (no MySQL, os dois são iguais);
- \`CASCADE\`: apaga os filhos junto;
- \`SET NULL\`: deixa o filho órfão com NULL;
- \`SET DEFAULT\`: coloca o valor padrão.

Também existe \`ON UPDATE\`, para quando a chave do pai muda.` },
      { t: 'card', title: 'O detalhe do SQLite', md: `No SQLite, as chaves estrangeiras vêm **desligadas** por padrão, por compatibilidade. É preciso ligá-las em cada conexão:

\`\`\`sql
PRAGMA foreign_keys = ON;
\`\`\`

Sem isso, o \`REFERENCES\` é aceito no CREATE TABLE, mas **não é verificado**. O PRAGMA não tem efeito dentro de uma transação aberta.

No PostgreSQL, SQL Server, Oracle e MySQL com InnoDB, as chaves estrangeiras são verificadas por padrão.

Outro detalhe: o SQLite, o PostgreSQL, o SQL Server e o Oracle **não** criam índice automático na coluna filha (\`gato_id\`). Crie um, senão cada DELETE no pai varre a tabela filha. O MySQL/InnoDB cria sozinho.

> Gato sem tutor é gato de rua. Consulta sem gato é dado órfão.` },
      { t: 'query', q: 'Crie a tabela `vacinas` com `id` INTEGER PRIMARY KEY, `gato_id` INTEGER NOT NULL que referencia `gatos(id)` com **ON DELETE CASCADE**, `nome` TEXT NOT NULL e `data` TEXT NOT NULL.',
        db: 'gatos',
        sol: `CREATE TABLE vacinas (
  id INTEGER PRIMARY KEY,
  gato_id INTEGER NOT NULL REFERENCES gatos(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  data TEXT NOT NULL
);`,
        hint: 'A chave estrangeira pode ir na própria coluna, depois do tipo (e do NOT NULL, se houver): a palavra REFERENCES, a tabela pai com a coluna entre parênteses e, se houver, a ação ON DELETE. No esqueleto, `gatos(…)` é essa tabela pai.',
        alt: [`CREATE TABLE vacinas (id INTEGER PRIMARY KEY, gato_id INTEGER NOT NULL, nome TEXT NOT NULL, data TEXT NOT NULL, FOREIGN KEY (gato_id) REFERENCES gatos(id) ON DELETE CASCADE);`],
        check: `SELECT f."table", f."from", COALESCE(f."to", 'id'), f.on_delete, (SELECT group_concat(name, ',') FROM pragma_table_info('vacinas')) FROM pragma_foreign_key_list('vacinas') f;`,
        exp: 'A conferência lê a chave estrangeira com `pragma_foreign_key_list`. Dá para declarar na própria coluna ou no fim, com `FOREIGN KEY (gato_id) REFERENCES gatos(id)`.' },
      { t: 'predict', q: 'Neste banco o PRAGMA não foi ligado. O que acontece?', db: 'gatos', code: `-- consultas.gato_id REFERENCES gatos(id), e não existe gato com id 999
INSERT INTO consultas (gato_id, data, motivo, valor) VALUES (999, '2026-12-01', 'teste', 10);
SELECT COUNT(*) FROM consultas WHERE gato_id = 999;`,
        opts: ['Mostra 1: o INSERT foi aceito', 'Erro: FOREIGN KEY constraint failed', 'Mostra 0: o INSERT foi ignorado', 'Mostra NULL: o gato 999 não existe'], a: 0,
        exp: 'Com `foreign_keys` desligado, o REFERENCES é só decorativo e o SQLite aceita o órfão. É uma armadilha clássica de quem vem de outros bancos.' },
      { t: 'query', q: 'As tabelas `abrigos` e `moradores` já existem, e `moradores.abrigo_id` tem ON DELETE CASCADE. Ligue as chaves estrangeiras e apague o abrigo 2, de modo que os moradores dele saiam junto.',
        show: [`abrigos`, `moradores`],
        db: 'gatos',
        setup: `CREATE TABLE abrigos (id INTEGER PRIMARY KEY, nome TEXT);
CREATE TABLE moradores (id INTEGER PRIMARY KEY, nome TEXT, abrigo_id INTEGER REFERENCES abrigos(id) ON DELETE CASCADE);
INSERT INTO abrigos VALUES (1, 'Lar Felino'), (2, 'Sete Vidas');
INSERT INTO moradores VALUES (1, 'Bigode', 1), (2, 'Pituca', 2), (3, 'Nego', 2), (4, 'Mimi', 1);`,
        sol: `PRAGMA foreign_keys = ON;
DELETE FROM abrigos WHERE id = 2;`,
        check: `SELECT 'abrigo', id, nome, NULL FROM abrigos
UNION ALL
SELECT 'morador', id, nome, abrigo_id FROM moradores
ORDER BY 1, 2;`,
        hint: 'O CASCADE só funciona se as chaves estrangeiras estiverem ligadas nesta conexão.',
        exp: 'Com o PRAGMA ligado, apagar o abrigo 2 leva Pituca e Nego junto. Sem ele, os dois ficariam apontando para um abrigo que não existe mais.' },
      { t: 'query', q: 'A tabela `salas` já existe. Crie `agenda` com `id` INTEGER PRIMARY KEY, `gato_id` INTEGER NOT NULL e `sala_id` INTEGER que referencia `salas(id)` de modo que, se a sala for apagada, o agendamento continue existindo sem sala.',
        db: 'gatos',
        setup: `CREATE TABLE salas (id INTEGER PRIMARY KEY, nome TEXT);
INSERT INTO salas VALUES (1, 'Azul'), (2, 'Verde');`,
        sol: `CREATE TABLE agenda (
  id INTEGER PRIMARY KEY,
  gato_id INTEGER NOT NULL,
  sala_id INTEGER REFERENCES salas(id) ON DELETE SET NULL
);`,
        hint: 'A chave estrangeira pode ir na própria coluna, depois do tipo (e do NOT NULL, se houver): a palavra REFERENCES, a tabela pai com a coluna entre parênteses e, se houver, a ação ON DELETE. No esqueleto, `salas(…)` é essa tabela pai.',
        check: `PRAGMA foreign_keys = ON;
INSERT INTO agenda (id, gato_id, sala_id) VALUES (1, 1, 1), (2, 3, 2), (3, 5, 2);
DELETE FROM salas WHERE id = 2;
SELECT id, gato_id, sala_id FROM agenda ORDER BY id;`,
        exp: 'A conferência liga as chaves, cria três agendamentos e apaga a sala Verde. Com SET NULL, os agendamentos 2 e 3 ficam sem sala. Com CASCADE eles sumiriam, e sem ação o DELETE seria recusado.' },
      { t: 'fill', q: 'Complete para ativar a verificação de chaves estrangeiras no SQLite.', code: `PRAGMA foreign_keys = ___;`, a: ['ON', '1', 'true', 'yes'],
        exp: 'Vale para a conexão atual e precisa ser feito fora de transação. Muitos apps executam isso logo ao abrir o banco.' },
      { t: 'match', q: 'Ligue cada ação ao que acontece com os filhos quando o pai é apagado.', pairs: [
        ['ON DELETE CASCADE', 'Os filhos são apagados'],
        ['ON DELETE SET NULL', 'A chave dos filhos vira NULL'],
        ['ON DELETE RESTRICT', 'O DELETE do pai é recusado'],
        ['ON DELETE SET DEFAULT', 'A chave dos filhos recebe o DEFAULT'],
      ], exp: 'Escolha pela regra de negócio. Itens de um pedido combinam com CASCADE; pedidos de um cliente costumam pedir RESTRICT, para não perder histórico.' },
      { t: 'mc', q: 'Com `PRAGMA foreign_keys = ON`, o que acontece ao rodar `DELETE FROM gatos WHERE id = 1;` neste banco?', code: `-- consultas.gato_id REFERENCES gatos(id)   (sem ON DELETE)
-- a Frida (id 1) tem consultas registradas`,
        opts: ['Erro: FOREIGN KEY constraint failed', 'A Frida e as consultas dela são apagadas', 'A Frida é apagada e as consultas ficam com gato_id NULL', 'Nada acontece, sem erro'], a: 0,
        exp: 'Sem ON DELETE, vale NO ACTION: o banco não deixa apagar um pai que ainda tem filhos. Ainda bem: a Frida fica.' },
      { t: 'mc', q: 'Por que é recomendado criar um índice em `consultas(gato_id)`?',
        opts: ['Para JOINs e DELETEs no pai não varrerem consultas', 'Porque sem índice a chave estrangeira não é verificada', 'Porque o SQLite exige índice em toda chave estrangeira', 'Para impedir duas consultas do mesmo gato'], a: 0,
        exp: 'Ao apagar ou alterar um gato, o banco procura filhos em `consultas`. Sem índice, isso é uma varredura completa. Um índice comum basta; ele não deve ser UNIQUE, porque um gato tem várias consultas.' },
      { t: 'card', title: 'Chaves adiáveis', md: `Às vezes duas tabelas apontam uma para a outra: cada lar tem um voluntário responsável, e cada voluntário pertence a um lar. Com as duas colunas NOT NULL, o primeiro INSERT sempre falha, porque o outro lado ainda não existe.

A saída é **adiar** a verificação da chave estrangeira para o COMMIT:

\`\`\`sql
responsavel_id INTEGER NOT NULL
  REFERENCES voluntarios(id) DEFERRABLE INITIALLY DEFERRED
\`\`\`

Com a chave adiada, ela pode ficar quebrada no meio da transação; só precisa estar certa no COMMIT. Atenção: sem BEGIN, cada comando é uma transação sozinha, e a verificação acontece no fim dele.

O SQLite aceita DEFERRABLE só em chaves estrangeiras; o PostgreSQL também em UNIQUE e PRIMARY KEY; o Oracle em qualquer restrição. SQL Server e MySQL não têm restrições adiáveis.` },
      { t: 'query', q: 'As tabelas `lares` e `voluntarios` apontam uma para a outra (veja as definições). As chaves estrangeiras já estão ligadas. Cadastre o lar 1 (`Sete Vidas`, responsável 10) e a voluntária 10 (`Rita`, do lar 1) de modo que as duas chaves sejam aceitas.',
        show: [`SELECT name AS tabela, sql AS definicao FROM sqlite_master WHERE name IN ('lares', 'voluntarios')`],
        db: 'gatos',
        setup: `PRAGMA foreign_keys = ON;
CREATE TABLE lares (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, responsavel_id INTEGER NOT NULL REFERENCES voluntarios(id) DEFERRABLE INITIALLY DEFERRED);
CREATE TABLE voluntarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, lar_id INTEGER NOT NULL REFERENCES lares(id) DEFERRABLE INITIALLY DEFERRED);`,
        sol: `BEGIN;
INSERT INTO lares (id, nome, responsavel_id) VALUES (1, 'Sete Vidas', 10);
INSERT INTO voluntarios (id, nome, lar_id) VALUES (10, 'Rita', 1);
COMMIT;`,
        check: `BEGIN;
SELECT l.id, l.nome, l.responsavel_id, v.id, v.nome, v.lar_id, (SELECT foreign_keys FROM pragma_foreign_keys) AS chaves_ligadas FROM lares l JOIN voluntarios v ON v.lar_id = l.id;`,
        hint: 'Sozinho, cada INSERT é uma transação, e a verificação adiada acontece no fim dele. Junte os dois entre BEGIN e COMMIT (sem desligar as chaves).',
        exp: 'Entre o BEGIN e o COMMIT, o lar aponta por um instante para uma voluntária que ainda não existe; no COMMIT, as duas chaves já batem. Sem a transação, o primeiro INSERT é confirmado sozinho e falha com "FOREIGN KEY constraint failed". A conferência começa com BEGIN para garantir que a sua transação foi encerrada, e confere que as chaves continuam ligadas: desligá-las com o PRAGMA também deixaria os INSERTs passarem, mas sem verificar nada.' },
    ] },

    // ───────────────────────── u12l4 ─────────────────────────
    { id: 'u12l4', title: 'ALTER TABLE, DROP e colunas geradas', db: 'gatos', items: [
      { t: 'card', title: 'Mudando uma tabela que existe', md: `O SQLite tem um ALTER TABLE enxuto:

- \`ALTER TABLE t RENAME TO novo_nome\`
- \`ALTER TABLE t RENAME COLUMN a TO b\`
- \`ALTER TABLE t ADD COLUMN c TEXT\` (não pode ser PRIMARY KEY nem UNIQUE; NOT NULL exige um DEFAULT não nulo)
- \`ALTER TABLE t DROP COLUMN c\` (não vale para colunas de chave, UNIQUE, indexadas ou usadas em chave estrangeira, entre outros casos)

Para **mudar o tipo** de uma coluna, o SQLite não tem comando: cria-se uma tabela nova, copiam-se os dados, apaga-se a antiga e renomeia-se a nova. Outros bancos têm \`ALTER COLUMN ... TYPE\` (PostgreSQL), \`MODIFY\` (MySQL, Oracle) e \`ALTER COLUMN\` (SQL Server).

\`DROP TABLE IF EXISTS t\` apaga a tabela sem erro se ela não existir.` },
      { t: 'card', title: 'Colunas geradas', md: `Uma **coluna gerada** é calculada a partir de outras da mesma linha:

\`\`\`sql:gatos
ALTER TABLE petiscos ADD COLUMN preco_caixa REAL
  GENERATED ALWAYS AS (ROUND(preco * 12, 2)) VIRTUAL;
SELECT nome, preco, preco_caixa FROM petiscos LIMIT 3;
\`\`\`

- \`VIRTUAL\` (padrão no SQLite): calculada na leitura, não ocupa espaço.
- \`STORED\`: calculada na escrita e gravada; pode ser mais rápida de ler.
- Você nunca insere nem atualiza uma coluna gerada diretamente.
- No SQLite, ALTER TABLE só adiciona colunas geradas **VIRTUAL**; STORED só no CREATE TABLE.

Existem também no PostgreSQL, no MySQL, no SQL Server (*computed columns*, \`PERSISTED\`) e no Oracle (*virtual columns*).` },
      { t: 'query', q: 'Acrescente à tabela `gatos` a coluna `microchip` do tipo TEXT.',
        db: 'gatos',
        sol: `ALTER TABLE gatos ADD COLUMN microchip TEXT;`,
        check: `SELECT name, upper(type) FROM pragma_table_info('gatos') ORDER BY cid;`,
        exp: 'A coluna nova entra no fim da tabela, com NULL em todas as linhas que já existiam.' },
      { t: 'query', q: 'Na tabela `tutores`, renomeie a coluna `telefone` para `celular`.',
        db: 'gatos',
        sol: `ALTER TABLE tutores RENAME COLUMN telefone TO celular;`,
        check: `SELECT name FROM pragma_table_info('tutores') ORDER BY cid;`,
        exp: 'RENAME COLUMN também atualiza referências à coluna em índices, triggers e views. Os dados ficam intactos.' },
      { t: 'query', q: 'Acrescente a `gatos` a coluna gerada `peso_g` (REAL), igual a `peso_kg * 1000`, do tipo VIRTUAL.',
        db: 'gatos',
        sol: `ALTER TABLE gatos ADD COLUMN peso_g REAL GENERATED ALWAYS AS (peso_kg * 1000) VIRTUAL;`,
        alt: [`ALTER TABLE gatos ADD COLUMN peso_g REAL AS (peso_kg * 1000);`],
        check: `SELECT id, peso_g FROM gatos ORDER BY id;`,
        exp: '`AS (expr)` é a forma curta de `GENERATED ALWAYS AS (expr)`, e VIRTUAL é o padrão. Tentar STORED aqui daria o erro "cannot add a STORED column".' },
      { t: 'mc', q: 'Por que `ALTER TABLE gatos ADD COLUMN chip TEXT NOT NULL;` falha no SQLite?',
        opts: ['As linhas atuais ficariam NULL; falta um DEFAULT não nulo', 'No SQLite, ADD COLUMN não aceita nenhuma restrição', 'chip é palavra reservada e precisaria estar entre aspas', 'No SQLite só dá para adicionar colunas sem tipo declarado'], a: 0,
        exp: 'O erro é "Cannot add a NOT NULL column with default value NULL". Com `DEFAULT \'\'` (ou outro valor) o comando funciona.' },
      { t: 'predict', q: 'O que sai?', db: 'gatos', code: `ALTER TABLE petiscos ADD COLUMN vegano INTEGER NOT NULL DEFAULT 0;
SELECT SUM(vegano), COUNT(*) FROM petiscos;`,
        opts: ['0 e 8', 'NULL e 8', '8 e 8', 'Erro'], a: 0,
        exp: 'As 8 linhas existentes recebem o DEFAULT 0 na coluna nova. Com DEFAULT não nulo, o NOT NULL é aceito no ALTER.' },
      { t: 'query', q: 'Um script de limpeza roda em vários bancos e precisa apagar a tabela `rascunho`. Em alguns ela existe; em outros, como neste, alguém já a apagou. Escreva o DROP de um jeito que funcione nos dois casos, sem dar erro.',
        db: 'gatos',
        sol: `DROP TABLE IF EXISTS rascunho;`,
        hint: 'O DROP TABLE tem um modificador que faz o comando simplesmente não fazer nada quando a tabela não existe. Ele vem logo depois de DROP TABLE.',
        check: `SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;`,
        exp: 'Aqui um `DROP TABLE rascunho` daria "no such table". Com `IF EXISTS`, o comando apaga a tabela se ela existir e não faz nada se ela não existir: dá para rodar o script de novo sem erro, o que é bom em migrações.' },
      { t: 'query', q: 'Renomeie a tabela `consumo` para `consumo_petiscos`.',
        db: 'gatos',
        sol: `ALTER TABLE consumo RENAME TO consumo_petiscos;`,
        check: `SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;`,
        exp: 'RENAME TO troca o nome e mantém dados, índices e restrições. Lembre-se de atualizar as consultas do app que usavam o nome antigo.' },
      { t: 'mc', q: 'No SQLite, você precisa mudar `preco` de TEXT para REAL numa tabela com dados. Qual o caminho?',
        opts: ['Recriar a tabela com o tipo novo e copiar os dados para ela', 'ALTER TABLE t ALTER COLUMN preco TYPE REAL, como no PostgreSQL', 'ALTER TABLE t MODIFY preco REAL, como no MySQL', 'Não tem jeito: é preciso apagar a tabela e perder os dados'], a: 0,
        exp: 'O SQLite não altera o tipo de coluna. A documentação descreve esse procedimento de recriar a tabela, de preferência dentro de uma transação e com as chaves estrangeiras desligadas.' },
      { t: 'query', q: 'Agora faça de verdade. A tabela `precos_fornecedor (id, petisco, preco)` foi criada com `preco` TEXT, e os relatórios ordenam errado ("9.9" aparece depois de "15"). Troque o tipo sem perder dados: crie `precos_novo` com `id` INTEGER PRIMARY KEY, `petisco` TEXT NOT NULL e `preco` REAL NOT NULL, copie os dados convertendo o preço, apague a tabela antiga e renomeie a nova para `precos_fornecedor`.',
        show: [`precos_fornecedor`],
        db: 'gatos',
        setup: `CREATE TABLE precos_fornecedor (id INTEGER PRIMARY KEY, petisco TEXT NOT NULL, preco TEXT);
INSERT INTO precos_fornecedor VALUES (1, 'Sachê Atum', '4.5'), (2, 'Crocante de Peixe', '12.5'), (3, 'Petisco Dental', '9.9'), (4, 'Erva-de-gato', '15');`,
        sol: `CREATE TABLE precos_novo (
  id INTEGER PRIMARY KEY,
  petisco TEXT NOT NULL,
  preco REAL NOT NULL
);
INSERT INTO precos_novo (id, petisco, preco)
SELECT id, petisco, CAST(preco AS REAL) FROM precos_fornecedor;
DROP TABLE precos_fornecedor;
ALTER TABLE precos_novo RENAME TO precos_fornecedor;`,
        check: `SELECT id, petisco, preco, typeof(preco), (SELECT upper(type) FROM pragma_table_info('precos_fornecedor') WHERE name = 'preco'), (SELECT COUNT(*) FROM sqlite_master WHERE name = 'precos_novo') FROM precos_fornecedor ORDER BY preco;`,
        hint: 'Na cópia, converta o texto em número com `CAST(preco AS REAL)` dentro do INSERT ... SELECT. Separe os quatro comandos com ponto e vírgula.',
        exp: 'Como texto, a comparação é letra a letra: "12.5" e "15" começam com "1" e vêm antes de "4.5" e "9.9". Como REAL, a ordem fica 4.5, 9.9, 12.5 e 15. O CAST deixa a conversão explícita. Em produção, esses quatro passos vão dentro de uma transação (unidade 15), para que uma falha no meio não deixe o banco sem a tabela.' },
    ] },

    // ───────────────────────── u12l5 ─────────────────────────
    { id: 'u12l5', title: 'Chefão: criando tabelas', db: 'gatos', items: [
      { t: 'card', title: 'Hora do chefão', md: `Você vai desenhar tabelas inteiras. As conferências vão **testar o comportamento**: tentar inserir dados ruins, apagar pais e ver o que acontece.

Lembre-se:

- restrições de várias colunas (chave composta, CHECK com duas colunas) vão no fim;
- \`ON DELETE CASCADE\` só age com \`PRAGMA foreign_keys = ON\`;
- STRICT só aceita INT, INTEGER, REAL, TEXT, BLOB e ANY;
- coluna gerada STORED só no CREATE TABLE.

> A Frida está inocente, fingindo que não vai testar seus limites. Ela vai.` },
      { t: 'query', q: 'Crie duas tabelas. `cursos`: `id` INTEGER PRIMARY KEY; `titulo` TEXT obrigatório e único; `nivel` TEXT obrigatório, só podendo ser `básico`, `intermediário` ou `avançado`. `matriculas`: `curso_id` INTEGER NOT NULL que referencia `cursos(id)` e é apagado junto com o curso; `aluno` TEXT NOT NULL; `status` TEXT NOT NULL com padrão `ativa`; chave primária (`curso_id`, `aluno`).',
        db: 'gatos',
        hint: 'Nas duas tabelas, as regras de coluna vêm depois do tipo. A chave estrangeira de matriculas usa REFERENCES com a tabela pai (no esqueleto, `cursos(…)`), e a chave composta vai no fim, como restrição de tabela.',
        sol: `CREATE TABLE cursos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL UNIQUE,
  nivel TEXT NOT NULL CHECK (nivel IN ('básico', 'intermediário', 'avançado'))
);
CREATE TABLE matriculas (
  curso_id INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  aluno TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ativa',
  PRIMARY KEY (curso_id, aluno)
);`,
        check: `PRAGMA foreign_keys = ON;
INSERT OR IGNORE INTO cursos (id, titulo, nivel) VALUES (1, 'SQL do Zero', 'básico'), (2, 'Janelas', 'avançado'), (3, 'SQL do Zero', 'intermediário'), (4, 'Índices', 'expert'), (5, NULL, 'básico');
INSERT OR IGNORE INTO matriculas (curso_id, aluno) VALUES (1, 'Ana'), (1, 'Ana'), (2, 'Ana'), (2, 'Bruno');
DELETE FROM cursos WHERE id = 2;
SELECT c.id, c.titulo, c.nivel, m.aluno, m.status FROM cursos c LEFT JOIN matriculas m ON m.curso_id = c.id ORDER BY c.id, m.aluno;`,
        exp: 'A conferência recusa título repetido, nível inválido e título nulo; recusa matrícula duplicada; e, ao apagar o curso 2, as matrículas dele somem em cascata. Sobra só o curso 1 com a Ana.' },
      { t: 'query', q: 'Crie a tabela **STRICT** `itens_carrinho` com `produto` TEXT NOT NULL, `qtd` INTEGER NOT NULL maior que zero, `preco` REAL NOT NULL e `total` REAL gerada e **gravada** (STORED) como `qtd * preco`.',
        db: 'gatos',
        sol: `CREATE TABLE itens_carrinho (
  produto TEXT NOT NULL,
  qtd INTEGER NOT NULL CHECK (qtd > 0),
  preco REAL NOT NULL,
  total REAL GENERATED ALWAYS AS (qtd * preco) STORED
) STRICT;`,
        check: `INSERT OR IGNORE INTO itens_carrinho (produto, qtd, preco) VALUES ('Ração', 2, 45.5), ('Areia', 0, 30), ('Bola', 3, 5);
SELECT produto, qtd, preco, total,
  (SELECT strict FROM pragma_table_list WHERE name = 'itens_carrinho'),
  (SELECT hidden FROM pragma_table_xinfo('itens_carrinho') WHERE name = 'total')
FROM itens_carrinho ORDER BY produto;`,
        exp: 'A conferência verifica o STRICT, o CHECK (a Areia com qtd 0 é recusada) e se `total` é uma coluna gerada STORED (em `pragma_table_xinfo`, hidden = 3 para STORED e 2 para VIRTUAL).' },
      { t: 'predict', q: 'Derrete-cérebro: o que este código mostra?', db: 'gatos', code: `CREATE TABLE t (x FLOATING POINT, y REAL);
INSERT INTO t VALUES (3.0, 3.0);
SELECT typeof(x), typeof(y) FROM t;`,
        opts: ['integer e real', 'real e real', 'integer e integer', 'Erro: tipo FLOATING POINT não existe'], a: 0,
        exp: '"FLOATING POINT" contém "INT" (dentro de "POINT"), e a regra do INT é testada primeiro: afinidade INTEGER. Por isso 3.0 vira o inteiro 3 em x, enquanto a coluna REAL guarda 3.0 como real.' },
      { t: 'mc', q: 'Qual restrição impede dois clientes com o mesmo CPF?',
        opts: ['UNIQUE', 'CHECK', 'DEFAULT', 'NOT NULL'], a: 0,
        exp: 'UNIQUE garante que o valor não se repete. NOT NULL só obriga a preencher; CHECK valida uma condição na própria linha.' },
      { t: 'order', q: 'Monte o CREATE TABLE de `fotos`, com as colunas na ordem id, gato_id e url, e a chave estrangeira no fim.',
        tokens: ['CREATE TABLE fotos (', 'id INTEGER PRIMARY KEY,', 'gato_id INTEGER NOT NULL,', 'url TEXT NOT NULL,', 'FOREIGN KEY (gato_id) REFERENCES gatos(id)', ');'],
        extra: ['WHERE gato_id > 0'],
        exp: 'As colunas vêm primeiro; restrições de tabela, como FOREIGN KEY (...) REFERENCES, ficam no fim da lista. Não há vírgula depois do último item.' },
      { t: 'query', q: 'Em `petiscos`, acrescente a coluna `ativo` INTEGER NOT NULL com padrão 1 e, em seguida, marque como inativos (`ativo = 0`) os petiscos sem estoque (estoque 0 ou NULL).',
        db: 'gatos',
        sol: `ALTER TABLE petiscos ADD COLUMN ativo INTEGER NOT NULL DEFAULT 1;
UPDATE petiscos SET ativo = 0 WHERE estoque = 0 OR estoque IS NULL;`,
        alt: [`ALTER TABLE petiscos ADD COLUMN ativo INTEGER NOT NULL DEFAULT 1;
UPDATE petiscos SET ativo = 0 WHERE COALESCE(estoque, 0) = 0;`],
        check: `SELECT id, ativo FROM petiscos ORDER BY id;`,
        exp: 'O Patê Carne (estoque 0) e o Petisco Dental (estoque NULL) ficam inativos. Esquecer o `IS NULL` deixaria o Dental ativo, porque `NULL = 0` não é verdadeiro.' },
      { t: 'match', q: 'Ligue a restrição ao problema que ela evita.', pairs: [
        ['NOT NULL', 'Cadastro sem nome'],
        ['UNIQUE', 'Dois usuários com o mesmo e-mail'],
        ['CHECK (preco >= 0)', 'Produto com preço negativo'],
        ['FOREIGN KEY', 'Pedido de um cliente que não existe'],
        ['PRIMARY KEY', 'Duas linhas impossíveis de distinguir'],
      ], exp: 'Restrições levam as regras de negócio para dentro do banco, que as aplica para qualquer app que escreva nele.' },
      { t: 'fill', q: 'Complete para criar a tabela só se ela ainda não existir.', code: `CREATE TABLE ___ racoes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);`, a: ['IF NOT EXISTS'],
        exp: '`IF NOT EXISTS` evita erro em scripts que rodam várias vezes. Mas cuidado: se a tabela já existe com outra estrutura, ela não é alterada.' },
      { t: 'mc', q: 'Qual a vantagem de uma coluna gerada em vez de calcular `qtd * preco` em toda consulta?',
        opts: ['A regra fica num lugar só, igual para todos os apps', 'Ela deixa a tabela STRICT e recusa tipos errados', 'Ela dispensa a chave primária, porque já identifica a linha', 'Ela permite corrigir o valor à mão quando a conta sai errada'], a: 0,
        exp: 'A fórmula fica definida no banco: não há risco de um relatório calcular diferente do outro. E uma coluna gerada pode ser indexada.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u13', n: 13, title: 'Modelagem e normalização',
  desc: 'Entidades, relacionamentos, chaves, anomalias, formas normais e quando desnormalizar.',
  color: 'mustard', mood: 'derretida',
  lessons: [
    // ───────────────────────── u13l1 ─────────────────────────
    { id: 'u13l1', title: 'Entidades, relacionamentos e chaves', db: 'loja', items: [
      { t: 'card', title: 'Do mundo real para tabelas', md: `Modelar é decidir **o que** guardar e **como** as coisas se ligam.

- **Entidade**: algo sobre o que guardamos dados (cliente, pedido, produto). Vira tabela.
- **Atributo**: uma característica da entidade (nome, preço). Vira coluna.
- **Relacionamento**: como as entidades se ligam. Vira chave estrangeira ou tabela associativa.

Na loja: um **cliente** faz muitos **pedidos** (1:N); um **pedido** tem muitos **produtos** e um produto aparece em muitos pedidos (N:N, resolvido por \`itens_pedido\`); uma **categoria** tem muitos produtos (1:N).

> A Frida é uma entidade com atributos fortíssimos: cor = preta, humor = variável.` },
      { t: 'card', title: 'Cardinalidade vira estrutura', md: `| Relacionamento | Como implementar |
|---|---|
| 1:N | chave estrangeira no lado **N** (\`pedidos.cliente_id\`) |
| N:N | tabela associativa com duas chaves estrangeiras (\`itens_pedido\`) |
| 1:1 | chave estrangeira com \`UNIQUE\` (ou mesma chave primária nas duas tabelas) |

Diagrama ER "em palavras": *"Um cliente faz **zero ou muitos** pedidos; cada pedido pertence a **exatamente um** cliente."* O "exatamente um" vira \`cliente_id NOT NULL\`; se fosse "zero ou um", a coluna aceitaria NULL.

A tabela associativa pode ter **atributos do relacionamento**: \`quantidade\` e \`preco_unit\` não são do pedido nem do produto, são do "produto dentro daquele pedido".` },
      { t: 'card', title: 'Tipos de chave', md: `- **Superchave**: um conjunto de colunas cuja combinação nunca se repete, ou seja, que identifica a linha. \`(id, nome)\` identifica um cliente, mas tem coluna sobrando.
- **Chave candidata**: uma superchave **mínima**: tirando qualquer coluna, deixa de identificar. Pode haver várias (se todo cliente tiver e-mail, \`id\` e \`email\`).
- **Chave primária**: a candidata escolhida. As outras são **chaves alternativas** e recebem \`UNIQUE\`.

Chave é regra do negócio: os dados podem mostrar que uma coluna **não** é chave (quando ela se repete), mas nunca provam que é.

Primária **natural** (CPF, ISBN, sigla do estado) ou **substituta** (um \`id\` sem significado, gerado pelo banco)? Como chaves naturais mudam, faltam ou são grandes, o comum é a substituta como PRIMARY KEY **e** \`UNIQUE\` na natural.` },
      { t: 'match', q: 'Ligue cada situação ao tipo de relacionamento.', pairs: [
        ['Cada pedido é de um cliente; um cliente tem vários pedidos', '1:N'],
        ['Alunos fazem vários cursos; cursos têm vários alunos', 'N:N'],
        ['Cada funcionário tem um único crachá, e cada crachá é de uma só pessoa', '1:1'],
      ], exp: 'Pergunte nos dois sentidos: "um A tem quantos B?" e "um B tem quantos A?". Se os dois forem "muitos", é N:N.' },
      { t: 'mc', q: 'Num relacionamento 1:N entre `departamentos` e `funcionarios`, onde fica a chave estrangeira?',
        opts: ['Em funcionarios (departamento_id)', 'Em departamentos (funcionario_id)', 'Nas duas tabelas', 'Numa tabela associativa obrigatória'], a: 0,
        exp: 'O lado N recebe a chave. Com `funcionario_id` em departamentos, só caberia um funcionário por departamento, ou seria preciso guardar uma lista na coluna, o que viola a 1FN.' },
      { t: 'query', q: 'Use a tabela associativa `itens_pedido`: para os produtos da categoria 1 (Livros), liste `nome` e `pedidos` (em quantos pedidos diferentes o produto aparece), do maior para o menor; empates por nome.',
        db: 'loja', ordered: true,
        sol: `SELECT p.nome, COUNT(DISTINCT i.pedido_id) AS pedidos
FROM produtos p
JOIN itens_pedido i ON i.produto_id = p.id
WHERE p.categoria_id = 1
GROUP BY p.id, p.nome
ORDER BY pedidos DESC, p.nome;`,
        exp: 'A tabela associativa é a ponte do N:N. O Livro: Python Básico aparece em 11 pedidos; dois livros empatam com 7 e são desempatados pelo nome.' },
      { t: 'mc', q: 'Por que `preco_unit` fica em `itens_pedido` e não só em `produtos`?',
        opts: ['Porque é o preço praticado naquela venda; o preço do produto pode mudar depois', 'Para que as consultas de pedidos não precisem mais de JOIN com produtos', 'Porque a chave primária de itens_pedido precisa incluir o preço', 'Para economizar espaço, já que produtos é uma tabela grande'], a: 0,
        exp: 'É um atributo do relacionamento, congelado no momento da venda. Se o pedido lesse `produtos.preco`, um reajuste mudaria o valor de pedidos antigos. O JOIN continua necessário para o nome do produto, e o preço não faz parte da chave (pedido_id, produto_id).' },
      { t: 'query', q: 'O e-mail poderia ser chave candidata de `clientes`? Teste nos dados: mostre `linhas` (total de clientes), `com_email` (quantos têm e-mail preenchido) e `emails_distintos` (quantos e-mails diferentes existem).',
        db: 'loja',
        sol: `SELECT COUNT(*) AS linhas, COUNT(email) AS com_email, COUNT(DISTINCT email) AS emails_distintos FROM clientes;`,
        hint: '`COUNT(*)` conta linhas, `COUNT(email)` ignora os NULL e `COUNT(DISTINCT email)` conta valores diferentes.',
        exp: 'São 40 clientes, 37 com e-mail e 37 e-mails distintos: nenhum se repete, o que é compatível com o e-mail ser chave. Mas 3 clientes não têm e-mail, e uma chave candidata não pode ter NULL. Por isso aqui ele é só `UNIQUE`; viraria chave alternativa se a regra exigisse e-mail de todo cliente.' },
      { t: 'fill', q: 'Complete a chave primária da tabela associativa.', code: `CREATE TABLE itens_pedido (
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  produto_id INTEGER NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL,
  PRIMARY KEY (pedido_id, ___)
);`, a: ['produto_id'],
        exp: 'A chave composta impede o mesmo produto duas vezes no mesmo pedido (aumenta-se a quantidade em vez disso).' },
      { t: 'query', q: 'Liste todos os departamentos com a quantidade de funcionários, **incluindo** os que não têm ninguém. Colunas: `departamento` e `funcionarios`, do maior para o menor; empates por nome.',
        db: 'rh', ordered: true,
        sol: `SELECT d.nome AS departamento, COUNT(f.id) AS funcionarios
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
GROUP BY d.id, d.nome
ORDER BY funcionarios DESC, d.nome;`,
        exp: 'A cardinalidade mínima do lado N é zero: um departamento pode existir sem funcionários. O LEFT JOIN com COUNT(f.id) mostra a Pesquisa com 0.' },
      { t: 'mc', q: 'A coluna `codigo_interno` de uma tabela nunca se repetiu em 5 anos de dados. Ela é chave candidata?',
        opts: ['Só se uma regra do negócio garantir que nunca se repete', 'Sim: 5 anos sem repetição provam que ela é única', 'Não: chave candidata precisa ser numérica e sequencial', 'Sim, desde que exista um índice nela para acelerar a busca'], a: 0,
        exp: 'Uma chave vale para todos os dados possíveis, não só para os de hoje. Cinco anos sem repetição são compatíveis com a regra, mas não a provam: o próximo cadastro pode repetir. Quem decide é o negócio; e então a regra vira `UNIQUE` ou PRIMARY KEY, para o banco garantir.' },
      { t: 'mc', q: 'Por que é arriscado usar o CPF como chave primária da tabela de clientes?',
        opts: ['CPF pode mudar ou faltar, e a troca se espalharia pelas tabelas', 'CPF é texto, e o SQLite não aceita texto como chave primária', 'Colunas de CPF não podem ser indexadas por causa dos pontos e do traço', 'Chave primária precisa ser numérica para o JOIN funcionar'], a: 0,
        exp: 'Trocar uma chave primária obriga a atualizar todas as tabelas que a referenciam. Com id substituto + `cpf UNIQUE`, a correção acontece numa linha só.' },
    ] },

    // ───────────────────────── u13l2 ─────────────────────────
    { id: 'u13l2', title: 'Anomalias e primeira forma normal', db: 'loja', items: [
      { t: 'card', title: 'A planilha que virou tabela', md: `Imagine uma tabela única \`vendas_planilha\` com pedido, data, cliente, cidade do cliente, produto, categoria, preço e quantidade, tudo junto. Ela causa três **anomalias**:

- **Atualização**: a cliente mudou de cidade. A cidade aparece em 30 linhas; se você atualizar 29, o banco passa a ter duas verdades.
- **Inserção**: você não consegue cadastrar um produto novo antes da primeira venda, porque toda linha é uma venda.
- **Exclusão**: ao apagar a única venda de um produto, você perde também o nome e a categoria dele.

A **normalização** separa os assuntos em tabelas para que cada fato fique guardado **uma vez só**.` },
      { t: 'card', title: '1FN: um valor por célula', md: `Uma tabela está na **primeira forma normal (1FN)** quando:

1. cada célula guarda **um valor atômico** (nada de \`'11 9888-1020, 11 3333-4444'\`);
2. não há **grupos repetitivos** de colunas (\`telefone1\`, \`telefone2\`, \`telefone3\`);
3. cada linha pode ser identificada por uma chave.

A correção é mover o grupo repetitivo para uma tabela filha:

\`\`\`sql
CREATE TABLE telefones (
  tutor_id INTEGER NOT NULL REFERENCES tutores(id),
  numero   TEXT NOT NULL,
  PRIMARY KEY (tutor_id, numero)
);
\`\`\`

> "Atômico" depende do uso: se você nunca separa o endereço em partes, guardá-lo inteiro pode ser aceitável.` },
      { t: 'match', q: 'Ligue cada problema ao tipo de anomalia.', pairs: [
        ['Mudar a cidade do cliente exige alterar dezenas de linhas', 'Anomalia de atualização'],
        ['Não dá para cadastrar um produto sem uma venda', 'Anomalia de inserção'],
        ['Apagar a última venda apaga o único registro do produto', 'Anomalia de exclusão'],
      ], exp: 'As três vêm do mesmo defeito: fatos diferentes (cliente, produto, venda) misturados na mesma linha.' },
      { t: 'query', q: 'A tabela `vendas_planilha` já está no banco. Encontre os clientes que aparecem com **mais de uma** cidade. Colunas: `cliente` e `cidades` (quantidade de cidades distintas).',
        show: [`SELECT pedido_id, cliente, cidade_cliente FROM vendas_planilha`],
        db: 'loja',
        setup: `CREATE TABLE vendas_planilha (pedido_id INTEGER, data TEXT, cliente TEXT, cidade_cliente TEXT, produto TEXT, categoria TEXT, preco REAL, qtd INTEGER);
INSERT INTO vendas_planilha VALUES
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Ração Premium', 'Pet', 91.9, 2),
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Arranhador', 'Pet', 126.0, 1),
(2, '2026-11-05', 'Bruno Lima', 'Rio de Janeiro', 'Caneca Térmica', 'Casa', 50.8, 3),
(3, '2026-11-09', 'Ana Souza', 'Sao Paulo', 'Caneca Térmica', 'Casa', 50.8, 1),
(4, '2026-11-12', 'Carla Mendes', 'Belo Horizonte', 'Ração Premium', 'Pet', 89.9, 1),
(5, '2026-11-20', 'Bruno Lima', 'Niterói', 'Fone Bluetooth', 'Eletrônicos', 368.7, 1),
(6, '2026-11-28', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 2),
(7, '2026-12-03', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 1);`,
        sol: `SELECT cliente, COUNT(DISTINCT cidade_cliente) AS cidades
FROM vendas_planilha
GROUP BY cliente
HAVING COUNT(DISTINCT cidade_cliente) > 1;`,
        exp: 'Ana aparece como "São Paulo" e "Sao Paulo" (erro de digitação); Bruno, como Rio e Niterói (mudou-se, e só parte das linhas foi atualizada?). Numa tabela de clientes separada, a cidade existiria uma vez só.' },
      { t: 'query', q: 'Na mesma `vendas_planilha`, ache os produtos registrados com **mais de uma categoria**. Colunas: `produto` e `categorias` (as categorias distintas separadas só por vírgula, sem espaço, em ordem alfabética). Para juntar os textos, use a agregação `group_concat(coluna)`, que une os valores do grupo num texto separado por vírgula.',
        show: [`SELECT pedido_id, produto, categoria FROM vendas_planilha`],
        db: 'loja',
        setup: `CREATE TABLE vendas_planilha (pedido_id INTEGER, data TEXT, cliente TEXT, cidade_cliente TEXT, produto TEXT, categoria TEXT, preco REAL, qtd INTEGER);
INSERT INTO vendas_planilha VALUES
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Ração Premium', 'Pet', 91.9, 2),
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Arranhador', 'Pet', 126.0, 1),
(2, '2026-11-05', 'Bruno Lima', 'Rio de Janeiro', 'Caneca Térmica', 'Casa', 50.8, 3),
(3, '2026-11-09', 'Ana Souza', 'Sao Paulo', 'Caneca Térmica', 'Casa', 50.8, 1),
(4, '2026-11-12', 'Carla Mendes', 'Belo Horizonte', 'Ração Premium', 'Pet', 89.9, 1),
(5, '2026-11-20', 'Bruno Lima', 'Niterói', 'Fone Bluetooth', 'Eletrônicos', 368.7, 1),
(6, '2026-11-28', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 2),
(7, '2026-12-03', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 1);`,
        sol: `SELECT produto, group_concat(DISTINCT categoria ORDER BY categoria) AS categorias
FROM vendas_planilha
GROUP BY produto
HAVING COUNT(DISTINCT categoria) > 1;`,
        alt: [`SELECT produto, group_concat(categoria, ',') AS categorias
FROM (SELECT DISTINCT produto, categoria FROM vendas_planilha ORDER BY produto, categoria)
GROUP BY produto
HAVING COUNT(*) > 1;`],
        hints: ['Agrupe por produto e fique só com os grupos que têm mais de uma categoria distinta (isso é trabalho do HAVING).', 'No SQLite, group_concat aceita DISTINCT e ORDER BY dentro dos parênteses: `group_concat(DISTINCT categoria ORDER BY categoria)`.'],
        exp: 'O Arranhador aparece como Pet (uma linha) e como Casa (duas): é a anomalia de atualização em ação. `group_concat(DISTINCT categoria ORDER BY categoria)` tira as repetições e garante a ordem (o separador padrão é a vírgula). No PostgreSQL, o equivalente é `string_agg(DISTINCT categoria, \',\' ORDER BY categoria)`.' },
      { t: 'mc', q: 'Qual destas tabelas viola a 1FN?',
        opts: ['tutores(id, nome, telefones), com dois números numa célula', 'tutores(id, nome, cidade), com uma cidade por tutor', 'telefones(tutor_id, numero), com um número por linha', 'gatos(id, nome, tutor_id), com o tutor de cada gato'], a: 0,
        exp: 'Uma célula com uma lista não é atômica: para buscar um telefone você teria que usar LIKE, e não há como garantir formato nem unicidade.' },
      { t: 'query', q: 'A tabela `contatos (tutor, telefones)` guarda os telefones numa lista separada por vírgula. Mostre quantos telefones cada tutor tem. Colunas: `tutor` e `qtd` (0 quando o texto está vazio).',
        show: [`contatos`],
        db: 'gatos',
        setup: `CREATE TABLE contatos (tutor TEXT, telefones TEXT);
INSERT INTO contatos VALUES ('Alice', '11 98877-1020, 11 3333-4444'), ('Bruno', '21 97766-2233'), ('Carla', ''), ('Diego', '11 91234-5678, 11 95555-0000, 11 2222-1111');`,
        sol: `SELECT tutor,
       CASE WHEN telefones = '' THEN 0
            ELSE length(telefones) - length(replace(telefones, ',', '')) + 1 END AS qtd
FROM contatos;`,
        hint: 'Conte as vírgulas: comprimento original menos o comprimento sem vírgulas, mais 1.',
        exp: 'O truque funciona, mas veja o trabalho que dá uma simples contagem. Com uma tabela `telefones` na 1FN, seria só `COUNT(*) ... GROUP BY tutor`.' },
      { t: 'predict', q: 'A tabela tem um grupo repetitivo. O que esta consulta devolve?', db: 'gatos', code: `CREATE TABLE fones (tutor TEXT, tel1 TEXT, tel2 TEXT, tel3 TEXT);
INSERT INTO fones VALUES ('Alice', '1111', '2222', NULL), ('Bia', '3333', NULL, NULL), ('Caio', '4444', '5555', '6666');
SELECT COUNT(tel1) + COUNT(tel2) + COUNT(tel3) FROM fones;`,
        opts: ['6', '9', '3', '4'], a: 0,
        exp: 'COUNT(coluna) ignora NULLs: 3 + 2 + 1 = 6. E se alguém tiver um quarto telefone? Seria preciso alterar a tabela. É por isso que grupos repetitivos violam a 1FN.' },
      { t: 'mc', q: 'Uma clínica apaga a única consulta de um gato e, junto, perde o nome e a raça dele, que só existiam ali. Qual anomalia é essa?',
        opts: ['Exclusão', 'Inserção', 'Atualização', 'Nenhuma, é o esperado'], a: 0,
        exp: 'Fatos sobre o gato estavam presos a fatos sobre a consulta. Com uma tabela `gatos` separada, apagar a consulta não apagaria o gato.' },
      { t: 'query', q: 'Corrija a 1FN da tabela `fones (tutor, tel1, tel2, tel3)`, aquela do grupo repetitivo. A tabela `telefones (tutor, numero)` já existe, vazia. Preencha-a com uma linha por telefone, sem os NULLs, usando INSERT ... SELECT com UNION ALL.',
        show: [`fones`],
        db: 'gatos',
        setup: `CREATE TABLE fones (tutor TEXT, tel1 TEXT, tel2 TEXT, tel3 TEXT);
INSERT INTO fones VALUES ('Alice', '1111', '2222', NULL), ('Bia', '3333', NULL, NULL), ('Caio', '4444', '5555', '6666');
CREATE TABLE telefones (tutor TEXT NOT NULL, numero TEXT NOT NULL, PRIMARY KEY (tutor, numero));`,
        sol: `INSERT INTO telefones (tutor, numero)
SELECT tutor, tel1 FROM fones WHERE tel1 IS NOT NULL
UNION ALL
SELECT tutor, tel2 FROM fones WHERE tel2 IS NOT NULL
UNION ALL
SELECT tutor, tel3 FROM fones WHERE tel3 IS NOT NULL;`,
        check: `SELECT tutor, numero FROM telefones ORDER BY tutor, numero;`,
        hint: 'Um SELECT para cada coluna do grupo (tel1, tel2, tel3), todos devolvendo tutor e o telefone, unidos com UNION ALL. Filtre os NULLs em cada um.',
        exp: 'Seis linhas, uma por telefone. "Desempilhar" colunas em linhas é o caminho de volta para a 1FN: um quarto telefone vira só mais uma linha, sem ALTER TABLE, e contar telefones vira `COUNT(*) ... GROUP BY tutor`. Sem o filtro de NULL, o NOT NULL de `numero` recusaria o INSERT inteiro.' },
    ] },

    // ───────────────────────── u13l3 ─────────────────────────
    { id: 'u13l3', title: '2FN, 3FN e BCNF', db: 'loja', items: [
      { t: 'card', title: 'Dependência funcional e 2FN', md: `Dizemos que **X → Y** ("X determina Y") quando, sabendo X, existe um único Y. Ex.: \`produto_id → nome_produto\`.

O **fecho** X⁺ é tudo o que X determina, aplicando as dependências em cadeia. Se X⁺ tem todas as colunas, X é superchave; se, além disso, é mínimo, é chave candidata. Uma coluna que pertence a **alguma** chave candidata é **prima**; as outras são **não primas**.

**2FN**: está na 1FN e nenhuma coluna não prima depende de **parte** de uma chave candidata.

\`\`\`
itens(pedido_id, produto_id, quantidade, nome_produto)
chave: (pedido_id, produto_id)
produto_id → nome_produto   ← depende só de parte da chave!
\`\`\`

Solução: \`nome_produto\` vai para \`produtos\`. Se todas as chaves candidatas têm uma coluna só, não existe "parte da chave": estando na 1FN, a tabela já está na 2FN.` },
      { t: 'mc', q: 'Na tabela `R(A, B, C, D)` valem as dependências `A → B` e `B → C`, e nenhuma outra. Qual é a chave candidata?',
        opts: ['(A, D)', 'A', '(A, B)', '(B, D)'], a: 0,
        exp: 'O fecho de A é {A, B, C}: A determina B, e B determina C. Falta D, que nada determina, então D precisa estar em toda chave; A também, porque nada o determina. {A, D}⁺ tem as quatro colunas e é mínima. (B, D) não alcança A, e (A, B) não alcança D.' },
      { t: 'query', q: 'A tabela `itens_planilha (pedido_id, produto_id, produto_nome, categoria, qtd)` viola a 2FN. Crie `produtos_n (produto_id INTEGER PRIMARY KEY, produto_nome TEXT, categoria TEXT)` e preencha-a com cada produto uma única vez, a partir de `itens_planilha`.',
        show: [`SELECT pedido_id, produto_id, produto_nome, categoria FROM itens_planilha`],
        db: 'loja',
        setup: `CREATE TABLE itens_planilha (pedido_id INTEGER, produto_id INTEGER, produto_nome TEXT, categoria TEXT, qtd INTEGER, PRIMARY KEY (pedido_id, produto_id));
INSERT INTO itens_planilha VALUES
(1, 10, 'Ração Premium', 'Pet', 2), (1, 20, 'Arranhador', 'Pet', 1), (2, 30, 'Caneca Térmica', 'Casa', 3),
(3, 30, 'Caneca Térmica', 'Casa', 1), (3, 10, 'Ração Premium', 'Pet', 1), (4, 40, 'Fone Bluetooth', 'Eletrônicos', 1);`,
        sol: `CREATE TABLE produtos_n (produto_id INTEGER PRIMARY KEY, produto_nome TEXT, categoria TEXT);
INSERT INTO produtos_n (produto_id, produto_nome, categoria)
SELECT DISTINCT produto_id, produto_nome, categoria FROM itens_planilha;`,
        hint: 'Dois comandos: o CREATE TABLE do enunciado e um INSERT ... SELECT a partir de `itens_planilha` (a tabela nova ainda não existe em "Ver tabelas"). Cada produto aparece em vários itens: o que tira as repetições?',
        check: `SELECT produto_id, produto_nome, categoria FROM produtos_n ORDER BY produto_id;`,
        exp: 'O DISTINCT colapsa as repetições: 4 produtos. Depois da decomposição, `itens_planilha` ficaria só com (pedido_id, produto_id, qtd).' },
      { t: 'query', q: 'Teste uma dependência funcional na loja: `cidade → estado` vale nos dados? Para cada cidade, mostre `cidade` e `estados` (quantos estados distintos aparecem com ela).',
        db: 'loja',
        sol: `SELECT cidade, COUNT(DISTINCT estado) AS estados FROM clientes GROUP BY cidade;`,
        exp: 'Todas as cidades têm 1 estado, então nestes dados `cidade → estado` vale. Na vida real nem sempre: existem cidades com o mesmo nome em estados diferentes. Dependência funcional é regra do negócio, não coincidência dos dados.' },
      { t: 'card', title: '3FN e BCNF', md: `**3FN** (definição formal): para toda dependência X → A, com A fora de X, **X é superchave** ou **A é prima**. Na prática, ela proíbe a dependência transitiva: uma coluna não prima que depende de colunas que não formam uma chave.

\`\`\`
funcionarios(id, nome, departamento_id, nome_departamento)
id → departamento_id → nome_departamento   ← transitiva
\`\`\`

**BCNF** (Boyce-Codd): para toda dependência X → A, **X é superchave**, sem exceção. Em \`aulas(aluno, disciplina, professor)\`, cada aluno tem um só professor por disciplina (\`aluno, disciplina → professor\`) e cada professor dá uma só disciplina (\`professor → disciplina\`). As chaves candidatas são (aluno, disciplina) e (aluno, professor). Como \`disciplina\` é prima, vale a 3FN; como \`professor\` não é superchave, a BCNF é violada.

> Resumo clássico: cada coluna depende **da chave, da chave inteira e de nada além da chave**. A Frida resume: cada coisa no seu potinho.` },
      { t: 'match', q: 'Ligue cada problema à forma normal que ele viola.', pairs: [
        ['Célula com "SP, RJ, MG"', '1FN'],
        ['Em (pedido_id, produto_id), nome_produto depende só de produto_id', '2FN'],
        ['cep → cidade, numa tabela de clientes com chave id', '3FN'],
        ['professor → disciplina, mas professor não é superchave', 'BCNF'],
      ], exp: 'Cada problema vai para a primeira forma normal que ele quebra. Elas se acumulam: 1FN, depois 2FN, depois 3FN, depois BCNF.' },
      { t: 'mc', q: '`livros(isbn, titulo, editora_id, cidade_editora)` tem como chave só o `isbn`. Qual forma normal ela viola?',
        opts: ['3FN: `cidade_editora` depende da chave via `editora_id`', '2FN: `cidade_editora` depende só de parte da chave composta', '1FN: a cidade deveria estar dividida em várias colunas', 'Nenhuma: `isbn → cidade_editora` vale, e o isbn é a chave'], a: 0,
        exp: 'Com chave de uma coluna só, não existe "parte da chave", então a 2FN não tem como ser violada. O problema é a cidade depender da editora, que não é chave: dependência transitiva, 3FN. `isbn → cidade_editora` vale, sim, mas indiretamente, e é isso que a 3FN proíbe.' },
      { t: 'query', q: 'Hora de consertar uma 3FN. A tabela `func_planilha (id, nome, departamento_id, nome_departamento)` repete o nome do departamento em cada funcionário. Crie `deptos_n (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)`, preencha-a com cada departamento uma vez a partir de `func_planilha` e depois remova a coluna `nome_departamento` de `func_planilha`.',
        show: [`SELECT id, departamento_id, nome_departamento FROM func_planilha LIMIT 6`],
        db: 'rh',
        setup: `CREATE TABLE func_planilha (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, departamento_id INTEGER, nome_departamento TEXT);
INSERT INTO func_planilha SELECT f.id, f.nome, f.departamento_id, d.nome FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id;`,
        sol: `CREATE TABLE deptos_n (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
INSERT INTO deptos_n (id, nome)
SELECT DISTINCT departamento_id, nome_departamento FROM func_planilha;
ALTER TABLE func_planilha DROP COLUMN nome_departamento;`,
        check: `SELECT 'depto', id, nome FROM deptos_n
UNION ALL
SELECT 'coluna', cid, name FROM pragma_table_info('func_planilha')
ORDER BY 1, 2;`,
        hint: 'Cada departamento aparece em várias linhas de `func_planilha`: o que evita repetir na cópia? Para tirar a coluna, o SQLite tem `ALTER TABLE ... DROP COLUMN`.',
        exp: 'Saem 6 departamentos (a Pesquisa não tem ninguém na planilha e nem aparece: mais um motivo para departamentos terem tabela própria). O nome passa a morar num lugar só, e um JOIN por `departamento_id` o traz de volta quando precisar. Se o mesmo id aparecesse com dois nomes, o DISTINCT geraria duas linhas e a chave primária recusaria o INSERT, revelando a inconsistência.' },
      { t: 'card', title: 'Decompor sem perder', md: `Normalizar é **decompor**: trocar uma tabela por pedaços dela. Duas propriedades importam:

- **Sem perda**: juntar os pedaços devolve exatamente a tabela original. Basta que as colunas em comum determinem um dos pedaços inteiro (teorema de Heath). Juntar por uma coluna que não determina nada pode criar **tuplas espúrias**: linhas que nunca existiram.
- **Preservação de dependências**: cada dependência continua garantida por uma chave, dentro de uma tabela só. Na 3FN, sempre dá para ter as duas coisas; a BCNF às vezes obriga a abrir mão desta.

**4FN**: trata das **dependências multivaloradas**. Em \`curso_prof_livro(curso, professor, livro)\`, se professores e livros de cada curso são independentes (\`curso ↠ professor\` e \`curso ↠ livro\`), a tabela repete todas as combinações. A saída: \`(curso, professor)\` e \`(curso, livro)\`.` },
      { t: 'predict', q: 'A tabela `v` (3 pedidos) foi decomposta em `a(pedido, cidade)` e `b(cliente, cidade)`. Quantas linhas a junção dos dois pedaços devolve?', db: 'loja', code: `WITH v(pedido, cliente, cidade) AS (
  VALUES (1, 'Ana', 'Recife'), (2, 'Bia', 'Recife'), (3, 'Caio', 'Natal')
),
a AS (SELECT DISTINCT pedido, cidade FROM v),
b AS (SELECT DISTINCT cliente, cidade FROM v)
SELECT COUNT(*) FROM a JOIN b ON a.cidade = b.cidade;`,
        opts: ['5', '3', '4', '6'], a: 0,
        exp: 'Em Recife há 2 pedidos e 2 clientes, e a junção combina todos com todos (4 linhas); Natal dá mais 1, total 5. Duas são espúrias, como "pedido 1 da Bia". A coluna em comum, cidade, não determina nenhum dos pedaços, então a decomposição perde informação: não dá mais para saber quem fez cada pedido.' },
      { t: 'mc', q: 'Em `aluno_idioma_esporte(aluno, idioma, esporte)`, cada aluno fala vários idiomas e pratica vários esportes, sem relação entre uma coisa e outra. Por isso, para cada aluno, a tabela guarda todas as combinações de idioma e esporte. Qual o diagnóstico?',
        opts: ['Dependências multivaloradas independentes: viola a 4FN', 'Dependência transitiva: viola a 3FN', 'Dependência parcial da chave: viola a 2FN', 'Nenhum: a chave tem as três colunas e não há dependência funcional'], a: 0,
        exp: 'aluno ↠ idioma e aluno ↠ esporte são independentes entre si. Não há dependência funcional (um aluno tem vários idiomas), então a tabela está até na BCNF. O problema é multivalorado: um idioma novo obriga a inserir uma linha para cada esporte. A 4FN separa em (aluno, idioma) e (aluno, esporte).' },
      { t: 'mc', q: 'A tabela `aulas(aluno, disciplina, professor)` foi decomposta em `(professor, disciplina)` e `(aluno, professor)` para chegar à BCNF. O que acontece?',
        opts: ['É sem perda, mas deixa de preservar (aluno, disciplina) → professor', 'Perde dados: a junção pelo professor cria tuplas espúrias', 'A nova tabela (aluno, professor) volta a violar a 3FN e a BCNF', 'Preserva todas as dependências, então a BCNF é sempre melhor'], a: 0,
        exp: 'A coluna em comum, professor, determina a disciplina, ou seja, o pedaço (professor, disciplina) inteiro: pelo teorema de Heath, a junção é sem perda. Mas `aluno, disciplina → professor` usa colunas das duas tabelas, e nenhuma chave a garante: o banco aceitaria o mesmo aluno com dois professores da mesma disciplina. Ficar na 3FN com a tabela original também é uma escolha legítima.' },
    ] },

    // ───────────────────────── u13l4 ─────────────────────────
    { id: 'u13l4', title: 'Desnormalizar e esquema estrela', db: 'loja', items: [
      { t: 'card', title: 'Quando quebrar a regra', md: `Normalizar é o padrão para sistemas **transacionais** (OLTP): muitas escritas pequenas, consistência acima de tudo.

Desnormalizar, ou seja, guardar dados redundantes **de propósito**, faz sentido quando a leitura domina:

- relatórios pesados que juntam muitas tabelas toda hora;
- totais pré-calculados (ex.: \`pedidos.valor_total\`);
- *views materializadas* (PostgreSQL, Oracle; no SQL Server, *indexed views*) ou tabelas de resumo atualizadas por uma tarefa agendada.

O preço: alguém precisa manter a cópia em dia (trigger, tarefa agendada, aplicação). Se falhar, os números divergem.

> Desnormalizar é como deixar um potinho de ração em cada cômodo: mais rápido para a Frida, mais trabalho para quem enche.` },
      { t: 'card', title: 'Esquema estrela', md: `Em *data warehouses* (OLAP), o modelo clássico é o **esquema estrela**:

- **Tabela fato**: os eventos medidos, com números somáveis (\`quantidade\`, \`valor\`) e chaves para as dimensões. Cada linha tem um **grão** definido, ex.: "um item vendido".
- **Tabelas dimensão**: o contexto descritivo (data, cliente, produto, loja), largas e desnormalizadas.

No **floco de neve** (*snowflake*), as dimensões são normalizadas em subtabelas.

No SQLite, \`CREATE TABLE nome AS SELECT ...\` cria e preenche uma tabela a partir de uma consulta. Atenção: ela copia nomes e afinidades, mas **não** copia chaves primárias, UNIQUE, CHECK, NOT NULL, DEFAULT nem chaves estrangeiras.` },
      { t: 'match', q: 'Ligue o termo à definição.', pairs: [
        ['Tabela fato', 'Eventos com medidas numéricas e chaves para dimensões'],
        ['Tabela dimensão', 'Contexto descritivo: quem, o quê, quando, onde'],
        ['Grão', 'O que uma linha da fato representa'],
        ['Snowflake', 'Estrela com dimensões normalizadas'],
      ], exp: 'Definir o grão é o primeiro passo de um modelo dimensional: "uma linha por item vendido" é diferente de "uma linha por pedido".' },
      { t: 'query', q: 'Crie com `CREATE TABLE ... AS SELECT` a tabela `fato_vendas`, com grão "um item vendido" de pedidos **não cancelados**. Colunas, nesta ordem e com estes nomes: `pedido_id`, `data` (data do pedido), `cliente_id`, `produto_id`, `categoria_id`, `quantidade` e `valor` (quantidade × preco_unit).',
        db: 'loja',
        sol: `CREATE TABLE fato_vendas AS
SELECT i.pedido_id, p.data_pedido AS data, p.cliente_id, i.produto_id, pr.categoria_id,
       i.quantidade, i.quantidade * i.preco_unit AS valor
FROM itens_pedido i
JOIN pedidos p ON p.id = i.pedido_id
JOIN produtos pr ON pr.id = i.produto_id
WHERE p.status <> 'cancelado';`,
        check: `SELECT COUNT(*), SUM(quantidade), ROUND(SUM(valor), 2), (SELECT group_concat(name, ',') FROM pragma_table_info('fato_vendas')) FROM fato_vendas;`,
        exp: 'A fato já traz `categoria_id` e `data` prontos, poupando JOINs nos relatórios: uma desnormalização consciente. São 262 linhas.' },
      { t: 'query', q: 'Crie a dimensão `dim_tempo` com uma linha por data distinta de `pedidos`. Colunas: `data`, `ano`, `mes` e `trimestre` (1 a 4), as três últimas como números inteiros.',
        db: 'loja',
        sol: `CREATE TABLE dim_tempo AS
SELECT DISTINCT data_pedido AS data,
       CAST(strftime('%Y', data_pedido) AS INTEGER) AS ano,
       CAST(strftime('%m', data_pedido) AS INTEGER) AS mes,
       (CAST(strftime('%m', data_pedido) AS INTEGER) + 2) / 3 AS trimestre
FROM pedidos;`,
        check: `SELECT ano, trimestre, MIN(mes), MAX(mes), COUNT(*), MIN(data), MAX(data) FROM dim_tempo GROUP BY 1, 2 ORDER BY 1, 2;`,
        hint: 'Trimestre = (mês + 2) / 3 com divisão inteira.',
        exp: 'Aqui a divisão inteira ajuda: meses 1–3 dão 1, 4–6 dão 2 e assim por diante. O CAST importa: `strftime` devolve texto (\'2026\', \'03\'), e a conferência espera números. Dimensões de tempo costumam ter ainda dia da semana, feriado e semana do ano.' },
      { t: 'query', q: 'A `fato_vendas` já existe no banco. Usando-a com a dimensão `categorias`, mostre a receita por `ano` (texto AAAA) e `categoria`, com `receita` em 2 casas, ordenado por ano e depois por receita decrescente.',
        db: 'loja',
        setup: `CREATE TABLE fato_vendas AS
SELECT i.pedido_id, p.data_pedido AS data, p.cliente_id, i.produto_id, pr.categoria_id, i.quantidade, i.quantidade * i.preco_unit AS valor
FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id
WHERE p.status <> 'cancelado';`,
        ordered: true,
        sol: `SELECT strftime('%Y', f.data) AS ano, c.nome AS categoria, ROUND(SUM(f.valor), 2) AS receita
FROM fato_vendas f JOIN categorias c ON c.id = f.categoria_id
GROUP BY ano, c.nome
ORDER BY ano, SUM(f.valor) DESC;`,
        exp: 'Consulta típica de estrela: fato no centro, um JOIN por dimensão e agregação. Com o modelo normalizado seriam quatro tabelas no JOIN.' },
      { t: 'mc', q: 'Uma tabela fato de vendas tem grão "uma linha por pedido". O que **não** dá para responder com ela?',
        opts: ['Quantas unidades de cada produto foram vendidas', 'Quantos pedidos houve em cada mês do ano', 'Qual o valor médio de um pedido por mês', 'Quantos pedidos cada cliente fez no ano'], a: 0,
        exp: 'Com uma linha por pedido, o detalhe por produto foi agregado e perdido. Escolha o grão mais fino que as perguntas exigem.' },
      { t: 'query', q: 'Pegadinha do grão: a `fato_vendas` (uma linha por item vendido) já existe. O comercial pede o **ticket médio por pedido**. Uma coluna: `ticket_medio`, com 2 casas.',
        db: 'loja',
        setup: `CREATE TABLE fato_vendas AS
SELECT i.pedido_id, p.data_pedido AS data, p.cliente_id, i.produto_id, pr.categoria_id, i.quantidade, i.quantidade * i.preco_unit AS valor
FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id
WHERE p.status <> 'cancelado';`,
        sol: `SELECT ROUND(AVG(total), 2) AS ticket_medio
FROM (
  SELECT pedido_id, SUM(valor) AS total
  FROM fato_vendas
  GROUP BY pedido_id
);`,
        hint: 'Primeiro some os itens de cada pedido (GROUP BY pedido_id); só depois tire a média desses totais.',
        exp: 'O ticket médio é 779.79. Um `AVG(valor)` direto na fato daria 321.44: a média por **item**, porque cada linha é um item. Antes de agregar, pergunte "o que é uma linha desta tabela?" e leve os dados ao grão da pergunta.' },
      { t: 'mc', q: 'Qual a principal diferença entre OLTP e OLAP?',
        opts: ['OLTP: muitas transações pequenas; OLAP: consultas analíticas sobre muitos dados', 'OLTP roda só em bancos pequenos como o SQLite; OLAP, só em bancos grandes como o PostgreSQL', 'OLAP não usa SQL; só sistemas OLTP têm consultas e tabelas relacionais', 'OLTP dispensa chaves primárias para gravar mais rápido que o OLAP'], a: 0,
        exp: 'Um sistema de vendas é OLTP; o data warehouse que gera os relatórios é OLAP. Por isso um é normalizado e o outro, muitas vezes, em estrela.' },
      { t: 'predict', q: 'A cópia feita com CREATE TABLE ... AS SELECT manteve a chave primária?', db: 'loja', code: `CREATE TABLE copia AS SELECT * FROM produtos;
SELECT pk FROM pragma_table_info('copia') WHERE name = 'id';`,
        opts: ['0: a chave primária não foi copiada', '1: a chave primária foi copiada', 'NULL', 'Erro'], a: 0,
        exp: 'CTAS (CREATE TABLE ... AS SELECT) copia só nomes e afinidades das colunas. Para manter restrições, crie a tabela com CREATE TABLE completo e preencha com INSERT ... SELECT.' },
      { t: 'fill', q: 'Complete para criar a tabela a partir de uma consulta.', code: `CREATE TABLE resumo_mensal ___
SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos FROM pedidos GROUP BY mes;`, a: ['AS'],
        exp: '`CREATE TABLE ... AS SELECT` existe no SQLite, PostgreSQL, MySQL e Oracle. O SQL Server usa `SELECT ... INTO nova_tabela FROM ...`.' },
    ] },

    // ───────────────────────── u13l5 ─────────────────────────
    { id: 'u13l5', title: 'Chefão: modelagem', db: 'gatos', items: [
      { t: 'card', title: 'Hora do chefão', md: `A clínica da Frida quer um sistema novo. Requisitos, em palavras:

1. Um **gato** pode tomar várias **vacinas**, e cada tipo de vacina é aplicado em vários gatos.
2. Para cada aplicação, guardam-se a **data** e o **lote**.
3. O nome de cada tipo de vacina não pode se repetir.
4. Um gato pode tomar a mesma vacina de novo, em outra data.

Pense: quais entidades? qual relacionamento? onde ficam data e lote? qual é a chave?

> A Frida está derretida no sofá, mas confia que você vai modelar direitinho.` },
      { t: 'mc', q: 'Pelos requisitos, qual é o relacionamento entre gatos e tipos de vacina?',
        opts: ['N:N, com uma tabela associativa de aplicações', '1:N, com tipo_vacina_id em gatos', '1:1', 'N:N, com uma lista de vacinas numa coluna de gatos'], a: 0,
        exp: 'Um gato tem várias vacinas e uma vacina vai em vários gatos. Data e lote são atributos de cada aplicação, então ficam na tabela associativa.' },
      { t: 'query', q: 'Crie as tabelas. `tipos_vacina`: `id` INTEGER PRIMARY KEY, `nome` TEXT NOT NULL UNIQUE. `aplicacoes`: `gato_id` INTEGER NOT NULL (referencia `gatos(id)`), `tipo_id` INTEGER NOT NULL (referencia `tipos_vacina(id)`), `data` TEXT NOT NULL, `lote` TEXT NOT NULL, com chave primária (`gato_id`, `tipo_id`, `data`).',
        db: 'gatos',
        hint: 'Crie primeiro tipos_vacina, que será referenciada. Em aplicacoes, cada chave estrangeira usa REFERENCES com a tabela pai (no esqueleto, `gatos(…)` e `tipos_vacina(…)`), e a chave composta vai no fim, como restrição de tabela.',
        sol: `CREATE TABLE tipos_vacina (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
CREATE TABLE aplicacoes (
  gato_id INTEGER NOT NULL REFERENCES gatos(id),
  tipo_id INTEGER NOT NULL REFERENCES tipos_vacina(id),
  data TEXT NOT NULL,
  lote TEXT NOT NULL,
  PRIMARY KEY (gato_id, tipo_id, data)
);`,
        check: `PRAGMA foreign_keys = ON;
INSERT OR IGNORE INTO tipos_vacina (id, nome) VALUES (1, 'V4'), (2, 'Antirrábica'), (3, 'V4');
INSERT OR IGNORE INTO aplicacoes VALUES (1, 1, '2025-03-01', 'L100'), (1, 1, '2026-03-01', 'L230'), (1, 1, '2026-03-01', 'L231'), (4, 2, '2026-05-10', 'R7');
SELECT a.gato_id, t.nome, a.data, a.lote, (SELECT COUNT(*) FROM pragma_foreign_key_list('aplicacoes')), (SELECT COUNT(*) FROM tipos_vacina) FROM aplicacoes a JOIN tipos_vacina t ON t.id = a.tipo_id ORDER BY a.gato_id, a.data;`,
        exp: 'A data na chave primária permite repetir a vacina em outro dia (requisito 4) e recusa a duplicata do mesmo dia. A conferência também confere que há duas chaves estrangeiras e que o UNIQUE recusou o segundo "V4" (sobram 2 tipos).' },
      { t: 'query', q: 'Derrete-cérebro de 1FN: a tabela `contatos (tutor, telefones)` tem listas separadas por vírgula e espaço. Transforme em uma linha por telefone, com uma CTE recursiva. Colunas: `tutor` e `telefone` (sem espaços nas pontas). Tutores sem telefone não aparecem.',
        show: [`contatos`],
        db: 'gatos',
        setup: `CREATE TABLE contatos (tutor TEXT, telefones TEXT);
INSERT INTO contatos VALUES ('Alice', '11 98877-1020, 11 3333-4444'), ('Bruno', '21 97766-2233'), ('Carla', ''), ('Diego', '11 91234-5678, 11 95555-0000, 11 2222-1111');`,
        sol: `WITH RECURSIVE partes(tutor, telefone, resto) AS (
  SELECT tutor, NULL, telefones || ',' FROM contatos
  UNION ALL
  SELECT tutor,
         trim(substr(resto, 1, instr(resto, ',') - 1)),
         substr(resto, instr(resto, ',') + 1)
  FROM partes
  WHERE resto <> ''
)
SELECT tutor, telefone FROM partes WHERE telefone <> '';`,
        hint: 'Carregue o "resto" da string. A cada rodada, corte até a primeira vírgula (instr) e guarde o que sobra (substr).',
        exp: 'Acrescentar uma vírgula no fim faz todo pedaço terminar em vírgula. A âncora tem telefone NULL e a Carla gera um pedaço vazio; o filtro final descarta os dois. Resultado: 6 linhas, já na 1FN.' },
      { t: 'match', q: 'Ligue cada tabela ao defeito que ela tem.', pairs: [
        ['clientes(id, nome, tel1, tel2, tel3)', 'Grupo repetitivo: viola a 1FN'],
        ['itens(pedido_id, produto_id, qtd, preco_atual_produto), chave (pedido_id, produto_id)', 'Dependência parcial: viola a 2FN'],
        ['clientes(id, nome, cep, cidade)', 'Dependência transitiva (cep → cidade): viola a 3FN'],
        ['clientes(id, nome, cidade_id)', 'Nenhum: está normalizada'],
      ], exp: 'Note a diferença entre `preco_atual_produto` (fato do produto, viola a 2FN) e `preco_unit` (preço praticado na venda, que pertence ao item).' },
      { t: 'mc', q: 'O time de BI reclama que o painel de vendas demora porque junta 7 tabelas a cada clique. Qual a solução mais adequada?',
        opts: ['Criar para o painel uma tabela de resumo, atualizada periodicamente', 'Desnormalizar o banco transacional inteiro, juntando tudo numa tabela só', 'Apagar as chaves estrangeiras para os JOINs ficarem mais rápidos', 'Proibir JOIN no painel e buscar cada tabela separadamente no app'], a: 0,
        exp: 'Desnormalizar onde se lê (o painel), mantendo o sistema transacional normalizado. É o raciocínio por trás de data warehouses e views materializadas.' },
      { t: 'query', q: 'A `vendas_planilha` já está no banco. Normalize os clientes: crie `clientes_n (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE)` e insira cada cliente uma vez, deixando o id automático e inserindo em ordem alfabética de nome.',
        show: [`SELECT pedido_id, cliente, cidade_cliente FROM vendas_planilha`],
        db: 'loja',
        setup: `CREATE TABLE vendas_planilha (pedido_id INTEGER, data TEXT, cliente TEXT, cidade_cliente TEXT, produto TEXT, categoria TEXT, preco REAL, qtd INTEGER);
INSERT INTO vendas_planilha VALUES
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Ração Premium', 'Pet', 91.9, 2),
(1, '2026-11-02', 'Ana Souza', 'São Paulo', 'Arranhador', 'Pet', 126.0, 1),
(2, '2026-11-05', 'Bruno Lima', 'Rio de Janeiro', 'Caneca Térmica', 'Casa', 50.8, 3),
(3, '2026-11-09', 'Ana Souza', 'Sao Paulo', 'Caneca Térmica', 'Casa', 50.8, 1),
(4, '2026-11-12', 'Carla Mendes', 'Belo Horizonte', 'Ração Premium', 'Pet', 89.9, 1),
(5, '2026-11-20', 'Bruno Lima', 'Niterói', 'Fone Bluetooth', 'Eletrônicos', 368.7, 1),
(6, '2026-11-28', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 2),
(7, '2026-12-03', 'Carla Mendes', 'Belo Horizonte', 'Arranhador', 'Casa', 126.0, 1);`,
        sol: `CREATE TABLE clientes_n (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
INSERT INTO clientes_n (nome)
SELECT DISTINCT cliente FROM vendas_planilha ORDER BY cliente;`,
        hint: 'Crie a tabela e depois use INSERT ... SELECT a partir de `vendas_planilha`, informando só a coluna nome (o id se preenche sozinho). Tire as repetições e ordene no próprio SELECT.',
        check: `SELECT id, nome FROM clientes_n ORDER BY id;`,
        exp: 'Três clientes, ids 1 a 3. A cidade ficou de fora de propósito: antes de levá-la, alguém precisa decidir qual das versões conflitantes é a verdadeira. Normalizar também revela problemas de qualidade.' },
      { t: 'order', q: 'Ordene as etapas de um projeto de modelagem.',
        tokens: ['Levantar requisitos', 'Identificar entidades e relacionamentos', 'Definir atributos e chaves', 'Validar com as formas normais', 'Escrever o CREATE TABLE'],
        exp: 'Do conceito para o físico: entender o negócio, desenhar as entidades e como elas se ligam, detalhar colunas e chaves, validar com as formas normais e só então gerar o SQL.' },
      { t: 'mc', q: 'Numa tabela `paises`, a chave natural `sigla` (\'BR\', \'PT\') é estável, curta e única. Qual a melhor escolha de chave primária?',
        opts: ['Usar a própria sigla pode ser uma boa escolha', 'Usar um id numérico mesmo assim, porque chave natural nunca é recomendada', 'Usar o nome completo do país, que é mais fácil de ler', 'Usar o par (sigla, nome) como chave composta, por segurança'], a: 0,
        exp: 'Não existe regra absoluta. Uma chave natural curta, estável e padronizada como a sigla funciona bem e evita JOINs só para mostrar a sigla. O nome muda de grafia e é longo, e a chave composta só repetiria a sigla sem ganhar nada.' },
      { t: 'query', q: 'Usando as tabelas `aplicacoes` e `tipos_vacina`, já preenchidas, liste para cada gato a **data da última** aplicação de cada vacina. Colunas: `gato`, `vacina` e `ultima`.',
        show: [`SELECT gato_id, tipo_id, data, lote FROM aplicacoes`, `tipos_vacina`],
        db: 'gatos',
        setup: `CREATE TABLE tipos_vacina (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
CREATE TABLE aplicacoes (gato_id INTEGER NOT NULL REFERENCES gatos(id), tipo_id INTEGER NOT NULL REFERENCES tipos_vacina(id), data TEXT NOT NULL, lote TEXT NOT NULL, PRIMARY KEY (gato_id, tipo_id, data));
INSERT INTO tipos_vacina VALUES (1, 'V4'), (2, 'Antirrábica');
INSERT INTO aplicacoes VALUES (1, 1, '2025-03-01', 'L100'), (1, 1, '2026-03-01', 'L230'), (1, 2, '2026-03-01', 'R1'), (4, 1, '2026-04-02', 'L231'), (4, 2, '2025-05-10', 'R7'), (4, 2, '2026-05-10', 'R9');`,
        sol: `SELECT g.nome AS gato, t.nome AS vacina, MAX(a.data) AS ultima
FROM aplicacoes a
JOIN gatos g ON g.id = a.gato_id
JOIN tipos_vacina t ON t.id = a.tipo_id
GROUP BY g.id, g.nome, t.id, t.nome;`,
        exp: 'Com o modelo normalizado, a pergunta vira um JOIN com MAX. Frida e Luna têm as duas vacinas; repare que a data na chave permite o histórico de doses.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u14', n: 14, title: 'Índices e desempenho',
  desc: 'Como um índice funciona, índices compostos, planos de execução, consultas sargable e o custo de cada escolha.',
  color: 'red', mood: 'cacadora',
  lessons: [
    // ───────────────────────── u14l1 ─────────────────────────
    { id: 'u14l1', title: 'Como um índice funciona', db: 'loja', items: [
      { t: 'card', title: 'O índice do livro', md: `Num livro de 600 páginas, você acha "transação" pelo **índice remissivo**: em ordem alfabética, ele aponta as páginas. Um índice de banco também guarda os valores de uma coluna **ordenados**, cada um com o endereço da linha (no SQLite, o rowid).

A estrutura é a **B-tree**, uma árvore larga e balanceada: com milhões de linhas, a busca desce poucos níveis (os passos crescem com o **logaritmo** do tamanho). Na maioria dos bancos, é a variante **B+tree**: as entradas ficam nas folhas, ligadas em sequência, o que barateia buscas por intervalo.

O índice brilha com filtros **seletivos**. **Seletividade** é a fração das linhas que passam no filtro: \`id = 5\` pega 1 em 1 milhão (muito seletivo); \`ativo = 1\` pode pegar 90% (pouco seletivo).

> Sem índice, a Frida abriria todos os armários atrás do sachê.` },
      { t: 'card', title: 'CREATE INDEX e o plano', md: `\`\`\`sql:loja
CREATE INDEX idx_pedidos_status ON pedidos(status);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE status = 'pago';
\`\`\`

\`EXPLAIN QUERY PLAN\` mostra a estratégia do SQLite sem rodar a consulta:

- \`SCAN pedidos\`: lê a tabela inteira;
- \`SEARCH pedidos USING INDEX idx_pedidos_status (status=?)\`: desce pelo índice;
- \`SEARCH ... USING INTEGER PRIMARY KEY (rowid=?)\`: busca direta pela chave.

Em outros bancos: \`EXPLAIN\` / \`EXPLAIN ANALYZE\` (PostgreSQL, MySQL), plano de execução gráfico ou \`SET SHOWPLAN_ALL ON\` (SQL Server), \`EXPLAIN PLAN FOR\` (Oracle).` },
      { t: 'mc', q: 'Na analogia do livro, o que equivale a um SCAN?',
        opts: ['Ler o livro inteiro, página por página', 'Consultar o índice remissivo no fim do livro', 'Ir direto ao capítulo pelo sumário', 'Abrir numa página ao acaso e seguir dali'], a: 0,
        exp: 'SCAN percorre todas as linhas. Em tabelas pequenas isso é barato; em tabelas grandes, é o sinal de que talvez falte um índice.' },
      { t: 'predict', q: 'Sem nenhum índice em `cidade`, qual o plano?', db: 'loja', code: `EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade = 'Recife';`,
        opts: ['SCAN clientes', 'SEARCH clientes USING INDEX (cidade=?)', 'SEARCH clientes USING INTEGER PRIMARY KEY', 'USE TEMP B-TREE FOR ORDER BY'], a: 0,
        exp: 'Sem índice na coluna filtrada, o único jeito é olhar linha por linha.' },
      { t: 'query', q: 'Crie o índice `idx_clientes_cidade` na tabela `clientes`, coluna `cidade`.',
        db: 'loja',
        sol: `CREATE INDEX idx_clientes_cidade ON clientes(cidade);`,
        check: `SELECT m.tbl_name, i.seqno, i.name FROM sqlite_master m, pragma_index_info('idx_clientes_cidade') i WHERE m.type = 'index' AND m.name = 'idx_clientes_cidade';`,
        exp: 'Um padrão comum de nome é `idx_tabela_coluna`, que diz de cara onde o índice está. A conferência lê a definição em `sqlite_master` e `pragma_index_info`.' },
      { t: 'predict', q: 'Com o índice criado, qual o plano?', db: 'loja', code: `CREATE INDEX idx_clientes_cidade ON clientes(cidade);
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade = 'Recife';`,
        opts: ['SEARCH clientes USING INDEX idx_clientes_cidade (cidade=?)', 'SCAN clientes', 'SCAN clientes USING INDEX idx_clientes_cidade', 'SEARCH clientes USING INTEGER PRIMARY KEY (rowid=?)'], a: 0,
        exp: 'O banco desce pelo índice até "Recife" e, para cada entrada, busca a linha completa pelo rowid.' },
      { t: 'predict', q: 'E buscando pela chave primária?', db: 'loja', code: `EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE id = 5;`,
        opts: ['SEARCH clientes USING INTEGER PRIMARY KEY (rowid=?)', 'SCAN clientes', 'SEARCH clientes USING INDEX sqlite_autoindex_clientes_1', 'Precisa de CREATE INDEX primeiro'], a: 0,
        exp: '`id INTEGER PRIMARY KEY` é o próprio rowid, a ordem física da tabela no SQLite. Buscar por ele não precisa de índice extra.' },
      { t: 'fill', q: 'Complete para ver o plano sem executar a consulta.', code: `EXPLAIN QUERY ___
SELECT * FROM pedidos WHERE status = 'pago';`, a: ['PLAN'],
        exp: 'No SQLite, `EXPLAIN` sozinho mostra o bytecode da máquina virtual, bem mais difícil de ler. `EXPLAIN QUERY PLAN` dá o resumo.' },
      { t: 'mc', q: 'Uma tabela passa de 1 mil para 1 milhão de linhas (1000 vezes mais). Aproximadamente, o que acontece com o número de passos de uma busca por índice B-tree?',
        opts: ['Cresce pouco: acompanha o logaritmo do tamanho', 'Fica 1000 vezes maior, como a tabela', 'Fica uns 30 vezes maior (a raiz de 1000)', 'Não muda: busca por índice tem custo fixo'], a: 0,
        exp: 'Em uma árvore binária, 1 mil itens pedem cerca de 10 comparações e 1 milhão, cerca de 20. Uma B-tree real tem nós com centenas de chaves e fica ainda mais rasa: 3 ou 4 níveis bastam para milhões de linhas.' },
      { t: 'query', q: 'A ficha do gato abre devagar. A consulta é `SELECT data, motivo FROM consultas WHERE gato_id = ?`, e o `EXPLAIN QUERY PLAN` dela mostra `SCAN consultas`. Crie o índice (o nome fica à sua escolha) que troca esse SCAN por um SEARCH.',
        db: 'gatos',
        sol: `CREATE INDEX idx_consultas_gato ON consultas(gato_id);`,
        check: `SELECT COUNT(*) > 0 FROM sqlite_master m, pragma_index_info(m.name) i WHERE m.type = 'index' AND m.tbl_name = 'consultas' AND i.seqno = 0 AND i.name = 'gato_id';`,
        hint: 'O plano aponta onde dói: a coluna do WHERE. Rode o EXPLAIN QUERY PLAN antes e depois de criar o índice para ver a diferença.',
        exp: 'O filtro é por `gato_id`, então é nele que o índice vai. Depois de criá-lo, o plano vira `SEARCH consultas USING INDEX ... (gato_id=?)`. Um índice composto que comece por `gato_id`, como `(gato_id, data)`, também resolve. Um índice em `data` ou `motivo` não ajudaria: o banco só desce pelo índice quando a coluna dele está no filtro.' },
      { t: 'query', q: 'A coluna `produtos.categoria_id` é chave estrangeira e é usada em quase todo JOIN com `categorias`. Crie o índice `idx_produtos_categoria` para ela.',
        db: 'loja',
        sol: `CREATE INDEX idx_produtos_categoria ON produtos(categoria_id);`,
        check: `SELECT m.tbl_name, i.seqno, i.name FROM sqlite_master m, pragma_index_info('idx_produtos_categoria') i WHERE m.type = 'index' AND m.name = 'idx_produtos_categoria';`,
        exp: 'Indexar chaves estrangeiras é um dos hábitos mais rentáveis: acelera JOINs, filtros por categoria e as verificações quando uma categoria é apagada.' },
      { t: 'match', q: 'Ligue cada linha de plano ao que ela significa.', pairs: [
        ['SCAN t', 'Lê a tabela inteira'],
        ['SEARCH t USING INDEX i (col=?)', 'Usa o índice para achar as linhas'],
        ['USING COVERING INDEX i', 'O índice tem todas as colunas; nem precisa ler a tabela'],
        ['USE TEMP B-TREE FOR ORDER BY', 'Monta uma estrutura temporária para ordenar'],
      ], exp: 'Esses quatro cobrem a maior parte dos planos simples no SQLite.' },
    ] },

    // ───────────────────────── u14l2 ─────────────────────────
    { id: 'u14l2', title: 'Índices compostos, únicos e parciais', db: 'loja', items: [
      { t: 'card', title: 'Ordem das colunas importa', md: `Um índice em \`(cliente_id, data_pedido)\` é ordenado por cliente e, dentro de cada cliente, por data, como uma lista telefônica por sobrenome e depois por nome.

Ele serve para:

- \`WHERE cliente_id = 3\`
- \`WHERE cliente_id = 3 AND data_pedido >= '2026-01-01'\`
- \`WHERE cliente_id = 3 ORDER BY data_pedido\` (sem ordenação extra)

Mas, com \`WHERE data_pedido >= '2026-01-01'\` sozinho, ele **não deixa descer direto** às datas: sem o sobrenome, a lista não ajuda a achar todos os "Pedros". É a **regra do prefixo à esquerda**. Exceções: alguns otimizadores fazem *skip scan* (pulam de cliente em cliente) quando a primeira coluna tem poucos valores distintos; e um índice com todas as colunas da consulta pode ser lido inteiro no lugar da tabela.

Regra prática: colunas de **igualdade** primeiro, a de **intervalo** (\`>\`, \`<\`, \`BETWEEN\`) por último.` },
      { t: 'card', title: 'Índices especiais', md: `- **Único**: \`CREATE UNIQUE INDEX idx_usuarios_login ON usuarios(login);\` além de acelerar, recusa repetições. Restrições UNIQUE e PRIMARY KEY criam um índice assim automaticamente (a exceção, no SQLite, é o \`INTEGER PRIMARY KEY\`, que já é o próprio rowid).
- **Parcial** (SQLite, PostgreSQL): indexa só parte das linhas. \`CREATE INDEX idx_produtos_ativos ON produtos(preco) WHERE ativo = 1;\` Fica menor e serve às consultas com aquele filtro.
- **De expressão**: \`CREATE INDEX idx_cidade_lower ON clientes(lower(cidade));\` permite busca rápida por \`WHERE lower(cidade) = ...\`. A consulta precisa usar **a mesma expressão**.

O MySQL não tem índice parcial; o SQL Server chama de *filtered index*. Índice de expressão existe no PostgreSQL, Oracle (*function-based*) e MySQL 8 (*functional key parts*).` },
      { t: 'predict', q: 'Com o índice em `(cliente_id, data_pedido)`, qual o plano para filtrar **só** pela data?', db: 'loja', code: `CREATE INDEX ix ON pedidos(cliente_id, data_pedido);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE data_pedido >= '2026-01-01';`,
        opts: ['SCAN pedidos', 'SEARCH pedidos USING INDEX ix (data_pedido>?)', 'SEARCH pedidos USING INDEX ix (cliente_id=?)', 'SEARCH pedidos USING INTEGER PRIMARY KEY'], a: 0,
        exp: 'A data é a segunda coluna do índice. Sem um filtro na primeira (cliente_id), o índice não consegue localizar as datas e o banco varre a tabela. O *skip scan* (Oracle, MySQL 8.0.13+, PostgreSQL 18 e o próprio SQLite, depois de um ANALYZE) só compensa quando a primeira coluna tem poucos valores distintos; aqui há 37 clientes em 120 pedidos.' },
      { t: 'predict', q: 'E filtrando pelas duas colunas?', db: 'loja', code: `CREATE INDEX ix ON pedidos(cliente_id, data_pedido);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE cliente_id = 3 AND data_pedido >= '2026-01-01';`,
        opts: ['SEARCH pedidos USING INDEX ix (cliente_id=? AND data_pedido>?)', 'SEARCH pedidos USING INDEX ix (cliente_id=?)', 'SCAN pedidos', 'SEARCH pedidos USING INDEX ix (data_pedido>?)'], a: 0,
        exp: 'Igualdade na primeira coluna e intervalo na segunda: o caso ideal. O banco vai direto ao trecho do cliente 3 a partir de 2026.' },
      { t: 'query', q: 'Crie o índice composto `idx_pedidos_cliente_data` em `pedidos`, com `cliente_id` primeiro e `data_pedido` depois.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_cliente_data ON pedidos(cliente_id, data_pedido);`,
        check: `SELECT seqno, name FROM pragma_index_info('idx_pedidos_cliente_data') ORDER BY seqno;`,
        exp: 'A conferência olha a posição de cada coluna (seqno). Trocar a ordem criaria outro índice, útil para outras consultas.' },
      { t: 'mc', q: 'A consulta mais frequente é `WHERE status = \'pago\' AND data_pedido >= ?`. Qual índice é melhor?',
        opts: ['(status, data_pedido)', '(data_pedido, status)', 'Dois índices separados, um em cada coluna', '(frete, status)'], a: 0,
        exp: 'Igualdade antes, intervalo depois. Com (data_pedido, status), o banco percorreria todo o intervalo de datas filtrando o status no caminho.' },
      { t: 'query', q: 'Crie o índice **único** `idx_produtos_nome` em `produtos(nome)`.',
        db: 'loja',
        sol: `CREATE UNIQUE INDEX idx_produtos_nome ON produtos(nome);`,
        check: `INSERT OR IGNORE INTO produtos (nome, categoria_id, preco) VALUES ('Fone Bluetooth', 2, 10);
SELECT (SELECT "unique" FROM pragma_index_list('produtos') WHERE name = 'idx_produtos_nome'), (SELECT name FROM pragma_index_info('idx_produtos_nome')), COUNT(*) FROM produtos;`,
        exp: 'A conferência tenta inserir um segundo "Fone Bluetooth": o índice único o recusa, e a tabela continua com 40 produtos. Antes de criar, os dados já precisam estar sem repetição, senão o CREATE falha.' },
      { t: 'query', q: 'Crie o índice **parcial** `idx_pedidos_pendentes` em `pedidos(data_pedido)`, só para as linhas com `status = \'pendente\'`.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_pendentes ON pedidos(data_pedido) WHERE status = 'pendente';`,
        check: `SELECT (SELECT partial FROM pragma_index_list('pedidos') WHERE name = 'idx_pedidos_pendentes'), (SELECT name FROM pragma_index_info('idx_pedidos_pendentes')), (SELECT COUNT(*) FROM pedidos INDEXED BY idx_pedidos_pendentes WHERE status = 'pendente');`,
        exp: 'O índice guarda só os 10 pedidos pendentes. A conferência força uma consulta de pendentes a usar o índice (`INDEXED BY`): se a condição do índice fosse outra, o SQLite recusaria. Uma tela de "pedidos a processar" que filtra por pendente e ordena por data fica rápida com um índice minúsculo.' },
      { t: 'query', q: 'As buscas por e-mail são feitas com `WHERE lower(email) = ...`. Crie o índice de expressão `idx_clientes_email_lower` em `clientes` sobre `lower(email)`.',
        db: 'loja',
        sol: `CREATE INDEX idx_clientes_email_lower ON clientes(lower(email));`,
        check: `EXPLAIN QUERY PLAN SELECT id FROM clientes WHERE lower(email) = 'alice.alves1@exemplo.com';`,
        exp: 'A conferência pede o plano de uma busca por `lower(email)`: com o índice certo, ele vira `SEARCH clientes USING COVERING INDEX idx_clientes_email_lower (<expr>=?)` (cobre a consulta, que só pede o id). Um índice em `upper(email)` ou só em `email` deixaria essa busca em SCAN, porque a consulta precisa usar a mesma expressão do índice.' },
      { t: 'query', q: 'A tela "pedidos enviados" roda `SELECT id, data_pedido FROM pedidos WHERE status = \'enviado\' ORDER BY data_pedido`, e o plano mostra `SCAN pedidos` e `USE TEMP B-TREE FOR ORDER BY`. Crie **um** índice (nome à sua escolha) que elimine as duas coisas.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_status_data ON pedidos(status, data_pedido);`,
        check: `SELECT COUNT(*) > 0 FROM sqlite_master m WHERE m.type = 'index' AND m.tbl_name = 'pedidos' AND (SELECT name FROM pragma_index_info(m.name) WHERE seqno = 0) = 'status' AND (SELECT name FROM pragma_index_info(m.name) WHERE seqno = 1) = 'data_pedido';`,
        hint: 'O WHERE compara status com igualdade e o ORDER BY usa data_pedido. Num índice composto, qual das duas vem primeiro?',
        exp: 'Com `(status, data_pedido)`, o banco desce direto aos pedidos enviados e já os encontra em ordem de data: o plano vira `SEARCH pedidos USING COVERING INDEX ... (status=?)` e a ordenação extra some (o id vem junto, porque todo índice guarda o rowid). Com `(data_pedido, status)`, o banco teria de percorrer o índice inteiro; com só `(status)`, a ordenação temporária continuaria.' },
      { t: 'mc', q: 'Com um índice em `pedidos(data_pedido)`, o plano de `SELECT * FROM pedidos ORDER BY data_pedido` mostra `SCAN pedidos USING INDEX ...` sem `USE TEMP B-TREE`. O que isso quer dizer?',
        opts: ['O banco lê na ordem do índice e não ordena depois', 'O índice foi ignorado e a tabela lida inteira', 'O banco ordenou na memória, sem tabela temporária', 'Os dados foram reordenados no disco pelo índice'], a: 0,
        exp: 'Ler na ordem do índice entrega as linhas já ordenadas. Sem o índice, o plano teria `USE TEMP B-TREE FOR ORDER BY`, uma ordenação extra.' },
    ] },

    // ───────────────────────── u14l3 ─────────────────────────
    { id: 'u14l3', title: 'Consultas sargable', db: 'loja', items: [
      { t: 'card', title: 'Deixe a coluna "pelada"', md: `Uma condição é **sargable** (de *Search ARGument ABLE*) quando o banco consegue usá-la para descer pelo índice. A regra de ouro: **a coluna indexada fica sozinha** de um lado da comparação.

| Não sargable | Sargable |
|---|---|
| \`strftime('%Y', data_pedido) = '2026'\` | \`data_pedido >= '2026-01-01' AND data_pedido < '2027-01-01'\` |
| \`preco * 2 > 500\` | \`preco > 250\` |
| \`upper(cidade) = 'RECIFE'\` | \`cidade = 'Recife'\` (ou um índice de expressão) |

O índice está ordenado pelo valor **da coluna**, não pelo resultado da função. Envolver a coluna numa função obriga o banco a calcular a função linha por linha.` },
      { t: 'card', title: 'LIKE e o índice', md: `- \`LIKE 'Rec%'\` (prefixo) **pode** usar índice: é um intervalo entre 'Rec' e 'Red'.
- \`LIKE '%cife'\` e \`LIKE '%eci%'\` **não podem**: não há por onde começar na ordem alfabética.

Detalhe do SQLite: \`LIKE\` não diferencia maiúsculas por padrão, então só usa um índice criado com \`COLLATE NOCASE\`. Já \`GLOB 'Rec*'\` diferencia maiúsculas e usa o índice comum.

No PostgreSQL, o prefixo exige um índice com \`text_pattern_ops\` (ou collation C); para \`'%texto%'\` existe a extensão \`pg_trgm\`. Para busca em texto livre, os bancos têm recursos de *full-text search* (no SQLite, FTS5).

> A Frida também prefere caçar do começo: rastreia a mosca pelo ponto de partida, não pelo fim.` },
      { t: 'mc', q: 'Com um índice em `data_pedido`, qual condição é sargable?',
        opts: ["data_pedido >= '2026-03-01' AND data_pedido < '2026-04-01'", "strftime('%m', data_pedido) = '03'", "substr(data_pedido, 1, 7) = '2026-03'", "date(data_pedido) >= '2026-03-01' AND date(data_pedido) < '2026-04-01'"], a: 0,
        exp: 'Só o intervalo direto em `data_pedido` deixa a coluna sozinha. As outras aplicam uma função a cada linha antes de comparar.' },
      { t: 'predict', q: 'Há um índice em `data_pedido`. Qual o plano?', db: 'loja', code: `CREATE INDEX ix ON pedidos(data_pedido);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE strftime('%Y', data_pedido) = '2026';`,
        opts: ['SCAN pedidos', 'SEARCH pedidos USING INDEX ix (data_pedido=?)', 'SEARCH pedidos USING INDEX ix (data_pedido>? AND data_pedido<?)', 'SEARCH pedidos USING INTEGER PRIMARY KEY'], a: 0,
        exp: 'O índice existe, mas a função na coluna o torna inútil para essa condição. O SQLite não "inverte" o strftime para um intervalo.' },
      { t: 'query', q: 'Liste `id` e `data_pedido` dos pedidos de 2026 **sem aplicar função** à coluna `data_pedido` (use um intervalo), ordenado por data e depois por id.',
        db: 'loja', ordered: true,
        setup: `INSERT INTO pedidos (id, cliente_id, data_pedido, status) VALUES (121, 5, '2026-01-01', 'entregue'), (122, 5, '2027-01-01', 'pendente');`,
        sol: `SELECT id, data_pedido FROM pedidos
WHERE data_pedido >= '2026-01-01' AND data_pedido < '2027-01-01'
ORDER BY data_pedido, id;`,
        alt: [`SELECT id, data_pedido FROM pedidos WHERE data_pedido BETWEEN '2026-01-01' AND '2026-12-31' ORDER BY data_pedido, id;`],
        exp: 'O intervalo "maior ou igual ao início e menor que o início do próximo ano" é o padrão mais seguro: funciona também com colunas de data e hora, em que `BETWEEN ... \'2026-12-31\'` perderia o último dia depois da meia-noite.' },
      { t: 'query', q: 'Liste `nome` e `preco` dos produtos cujo preço, com 10% de aumento, passaria de 330. Escreva a condição **sem conta na coluna** `preco`.',
        db: 'loja',
        sol: `SELECT nome, preco FROM produtos WHERE preco > 300;`,
        exp: '`preco * 1.1 > 330` equivale a `preco > 300`. Passar a conta para o lado do valor deixa a coluna livre para o índice. (Com dinheiro em ponto flutuante, conferir a conta é ainda mais importante.)' },
      { t: 'predict', q: 'Pegadinha do SQLite: há um índice **comum** em `cidade`. Qual o plano?', db: 'loja', code: `CREATE INDEX ix ON clientes(cidade);
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade LIKE 'Rec%';`,
        opts: ['SCAN clientes', 'SEARCH clientes USING INDEX ix (cidade>? AND cidade<?)', 'SEARCH clientes USING INDEX ix (cidade=?)', 'SEARCH clientes USING COVERING INDEX ix'], a: 0,
        exp: 'O LIKE do SQLite ignora maiúsculas, mas o índice comum é sensível a elas (collation BINARY). Como não combinam, o banco varre a tabela. Com `COLLATE NOCASE` no índice, ou usando GLOB, viraria SEARCH.' },
      { t: 'predict', q: 'E com GLOB, que diferencia maiúsculas?', db: 'loja', code: `CREATE INDEX ix ON clientes(cidade);
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade GLOB 'Rec*';`,
        opts: ['SEARCH clientes USING INDEX ix (cidade>? AND cidade<?)', 'SCAN clientes', 'SEARCH clientes USING INTEGER PRIMARY KEY', 'SEARCH clientes USING INDEX ix (cidade=?)'], a: 0,
        exp: 'GLOB usa a mesma collation do índice, então o prefixo vira um intervalo. No GLOB, o curinga é `*` (e `?` para um caractere), não `%`.' },
      { t: 'query', q: 'Esta consulta não usa o índice de `cidade`: `SELECT id, nome FROM clientes WHERE upper(cidade) = \'RECIFE\'`. Sabendo que as cidades estão gravadas com a grafia correta (\'Recife\'), reescreva de forma sargable. Colunas: `id` e `nome`.',
        db: 'loja',
        sol: `SELECT id, nome FROM clientes WHERE cidade = 'Recife';`,
        exp: 'Com a coluna sozinha, um índice em `cidade` pode ser usado. Se a grafia não fosse confiável, a saída seria padronizar os dados na gravação ou criar um índice de expressão (ou com COLLATE NOCASE).' },
      { t: 'mc', q: 'Uma tela busca produtos com `WHERE nome LIKE \'%gato%\'`. O que fazer para acelerar em uma tabela grande?',
        opts: ['Usar busca textual: FTS5 no SQLite, pg_trgm no PostgreSQL', 'Criar um índice B-tree comum em nome, que serve para qualquer LIKE', 'Trocar LIKE por = para o banco usar o índice da coluna', 'Acrescentar ORDER BY nome para o banco percorrer em ordem'], a: 0,
        exp: 'Com curinga no começo, um B-tree comum não ajuda. Ferramentas de texto indexam palavras ou trigramas em vez do valor inteiro.' },
      { t: 'match', q: 'Ligue cada condição (há índice em `email` e em `preco`) ao resultado.', pairs: [
        ["email = 'ana@x.com'", 'Sargable: igualdade com a coluna sozinha'],
        ["lower(email) = 'ana@x.com'", 'Não sargable: função na coluna (sem índice de expressão)'],
        ['preco BETWEEN 100 AND 200', 'Sargable: intervalo com a coluna sozinha'],
        ['preco + 10 > 200', 'Não sargable: conta na coluna (reescreva como preco > 190)'],
      ], exp: 'Pergunta-teste: "a coluna está sozinha de um lado?" Se sim, o índice pode ser usado.' },
      { t: 'fill', q: 'Complete o intervalo para pegar todo o mês de março de 2026 de forma sargable.', code: `SELECT * FROM pedidos
WHERE data_pedido >= '2026-03-01' AND data_pedido ___ '2026-04-01';`, a: ['<'],
        exp: 'Estritamente menor que o primeiro dia do mês seguinte. Com `<=` você incluiria pedidos de 1º de abril.' },
    ] },

    // ───────────────────────── u14l4 ─────────────────────────
    { id: 'u14l4', title: 'O custo dos índices e boas práticas', db: 'loja', items: [
      { t: 'card', title: 'Índice não é de graça', md: `Cada índice é uma B-tree a mais para manter:

- todo INSERT e DELETE atualiza **todos** os índices da tabela; um UPDATE atualiza os que contêm as colunas alteradas;
- índices ocupam espaço em disco e em memória;
- índices redundantes (ex.: \`(cliente_id)\` quando já existe \`(cliente_id, data_pedido)\`) só custam.

Bons candidatos: colunas em \`WHERE\`, \`JOIN\` (especialmente chaves estrangeiras) e \`ORDER BY\` de consultas frequentes, com boa **seletividade** (filtros que devolvem uma fração pequena das linhas).` },
      { t: 'card', title: 'SELECT * e o problema N+1', md: `**\`SELECT *\`**: traz colunas que você não usa (mais dados trafegando), impede o *covering index* (quando o índice tem tudo e a tabela nem é lida) e quebra código quando a tabela muda. Em produção, liste as colunas.

**N+1**: o app busca uma lista (1 consulta) e depois, para cada item, faz mais uma consulta (N consultas):

\`\`\`
SELECT id, cliente_id FROM pedidos WHERE status = 'pendente';   -- 1
SELECT nome FROM clientes WHERE id = 23;                        -- +1
SELECT nome FROM clientes WHERE id = 7;                         -- +1 ...
\`\`\`

Com 1000 pedidos são 1001 idas ao banco. Um **JOIN** (ou \`WHERE id IN (...)\`) resolve em uma só. Ferramentas de ORM costumam causar isso sem você perceber.` },
      { t: 'predict', q: 'Há um índice em `(cliente_id, status)`. Qual o plano?', db: 'loja', code: `CREATE INDEX ix ON pedidos(cliente_id, status);
EXPLAIN QUERY PLAN
SELECT status FROM pedidos WHERE cliente_id = 3;`,
        opts: ['SEARCH pedidos USING COVERING INDEX ix (cliente_id=?)', 'SEARCH pedidos USING INDEX ix (cliente_id=?)', 'SEARCH pedidos USING COVERING INDEX ix (status=?)', 'SEARCH pedidos USING INTEGER PRIMARY KEY'], a: 0,
        exp: 'O índice tem cliente_id e status: tudo de que a consulta precisa. É um *covering index*, e a tabela nem é lida. Com `SELECT *`, seria preciso voltar à tabela.' },
      { t: 'mc', q: 'O que caracteriza o problema N+1?',
        opts: ['Uma consulta para a lista e mais uma para cada item', 'Uma consulta que junta N tabelas com JOIN', 'Um índice composto com N+1 colunas', 'Uma tabela em que cada linha aparece N+1 vezes'], a: 0,
        exp: 'O custo está nas idas e voltas ao banco: cada consulta tem latência de rede e de preparo. Juntar tudo em uma consulta quase sempre compensa.' },
      { t: 'query', q: 'Elimine o N+1: em **uma** consulta, liste `id` do pedido, `data_pedido` e `nome` do cliente, para os pedidos pendentes, ordenado por data e depois por id.',
        db: 'loja', ordered: true,
        sol: `SELECT p.id, p.data_pedido, c.nome
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
WHERE p.status = 'pendente'
ORDER BY p.data_pedido, p.id;`,
        exp: 'Uma ida ao banco em vez de 11. O banco faz a junção com o índice da chave primária de clientes, muito mais rápido do que o app pedindo nome por nome.' },
      { t: 'mc', q: 'Em qual situação um índice novo provavelmente **não** compensa?',
        opts: ['Tabela de log com muitos INSERTs e quase nenhuma leitura', 'Coluna de chave estrangeira usada em JOINs o tempo todo', 'Coluna e-mail usada no login', 'Coluna data usada em relatórios diários'], a: 0,
        exp: 'Índices aceleram leitura e encarecem escrita. Numa tabela quase só de escrita, o custo de manter o índice não se paga.' },
      { t: 'mc', q: 'Uma tabela tem a chave primária (rowid) e 4 índices. Um INSERT de uma linha atualiza quantas B-trees?',
        opts: ['5', '1', '4', '2'], a: 0,
        exp: 'A tabela em si (no SQLite, uma B-tree pelo rowid) mais os 4 índices. Índices parciais só são atualizados se a linha satisfaz o WHERE deles.' },
      { t: 'query', q: 'O banco tem os índices `idx_a` em `pedidos(cliente_id)` e `idx_b` em `pedidos(cliente_id, data_pedido)`. Um deles é redundante. Apague-o.',
        db: 'loja',
        setup: `CREATE INDEX idx_a ON pedidos(cliente_id);
CREATE INDEX idx_b ON pedidos(cliente_id, data_pedido);`,
        sol: `DROP INDEX idx_a;`,
        alt: [`DROP INDEX IF EXISTS idx_a;`],
        check: `SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'pedidos' ORDER BY name;`,
        exp: '`idx_b` começa com cliente_id, então já atende tudo o que `idx_a` atendia. Manter os dois só dobra o custo de escrita.' },
      { t: 'card', title: 'Como o otimizador escolhe', md: `O otimizador compara planos e fica com o de menor **custo estimado**. Para isso, estima quantas linhas cada passo devolve (a **cardinalidade**) usando **estatísticas**: total de linhas, valores distintos, histogramas.

- Se o filtro devolve boa parte da tabela, ler tudo em sequência sai mais barato do que ir ao índice e voltar à tabela linha por linha. Aí o índice é ignorado, e com razão.
- Estatísticas velhas geram estimativas erradas ("3 linhas" que são 40 mil) e planos ruins.

Atualize com \`ANALYZE\` (SQLite, PostgreSQL), \`ANALYZE TABLE\` (MySQL) ou \`UPDATE STATISTICS\` (SQL Server). No SQLite, \`PRAGMA optimize\` faz isso quando precisa; o resultado fica em \`sqlite_stat1\`:

\`\`\`sql:loja
ANALYZE;
SELECT tbl, idx, stat FROM sqlite_stat1 WHERE tbl = 'itens_pedido';
\`\`\`

\`293 3 1\`: 293 linhas, cerca de 3 por pedido e 1 por par (pedido, produto).` },
      { t: 'query', q: 'Calcule a seletividade de cada status em `pedidos`. Colunas: `status`, `pedidos` (quantidade) e `seletividade` (fração do total de pedidos, 3 casas), do status mais seletivo (menor fração) para o menos.',
        db: 'loja', ordered: true,
        sol: `SELECT status, COUNT(*) AS pedidos,
       ROUND(COUNT(*) * 1.0 / (SELECT COUNT(*) FROM pedidos), 3) AS seletividade
FROM pedidos
GROUP BY status
ORDER BY seletividade;`,
        alt: [`SELECT status, COUNT(*), ROUND(1.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 3) AS s FROM pedidos GROUP BY status ORDER BY s;`],
        hint: 'Divida o COUNT(*) de cada grupo pelo total de pedidos. Cuidado com a divisão inteira.',
        exp: 'Pago (0,075) e pendente (0,083) são os mais seletivos: para eles, um índice em status ajuda. Entregue (0,608) é o contrário: para esse valor, o otimizador tende a varrer a tabela. Sem o `* 1.0`, a divisão entre inteiros daria 0 em todas as linhas.' },
      { t: 'mc', q: 'Numa loja grande, `pedidos` tem índice em `status`, e 60% dos pedidos estão `entregue`. Em `SELECT * FROM pedidos WHERE status = \'entregue\'`, o que o otimizador provavelmente faz?',
        opts: ['Varre a tabela: usar o índice para 60% das linhas sairia mais caro', 'Usa o índice: ele existe na coluna do WHERE e sempre é mais rápido', 'Recusa a consulta até alguém criar um índice parcial', 'Cria um índice temporário em status antes de responder'], a: 0,
        exp: 'Índice compensa com filtros seletivos. Para 60% das linhas, seriam milhões de saltos do índice para a tabela, contra uma leitura sequencial. Por isso "o banco ignorou meu índice" às vezes é a decisão certa, tomada com base nas estatísticas.' },
      { t: 'match', q: 'Ligue a prática ao benefício.', pairs: [
        ['Listar só as colunas necessárias', 'Menos dados trafegando e chance de covering index'],
        ['Indexar chaves estrangeiras', 'JOINs e DELETEs no pai mais rápidos'],
        ['Rodar ANALYZE', 'Estatísticas atualizadas para o otimizador'],
        ['Trocar N consultas por um JOIN', 'Menos idas e voltas ao banco'],
      ], exp: 'Desempenho é quase sempre sobre fazer menos trabalho: ler menos linhas, menos colunas e menos vezes.' },
    ] },

    // ───────────────────────── u14l5 ─────────────────────────
    { id: 'u14l5', title: 'Chefão: desempenho', db: 'loja', items: [
      { t: 'card', title: 'Hora do chefão', md: `Roteiro de investigação de lentidão:

1. **Meça**: quanto tempo leva, quantas vezes roda?
2. **Veja o plano**: \`EXPLAIN QUERY PLAN\`.
3. **Procure SCAN** em tabelas grandes e \`TEMP B-TREE\` desnecessário.
4. **Ataque a causa**: condição não sargable? falta índice? ordem errada no composto? N+1?
5. **Meça de novo**: confirme que melhorou e que as escritas não pioraram demais.

> A Frida caça com paciência: observa, mede a distância, ajusta a postura e só então pula.` },
      { t: 'query', q: 'A consulta mais lenta do painel é `SELECT id FROM pedidos WHERE status = ? AND data_pedido >= ?`. Crie o melhor índice para ela, chamado `idx_pedidos_status_data`.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_status_data ON pedidos(status, data_pedido);`,
        check: `SELECT seqno, name FROM pragma_index_info('idx_pedidos_status_data') ORDER BY seqno;`,
        exp: 'Igualdade (status) primeiro, intervalo (data) depois. Como o rowid (id) já está em todo índice do SQLite, ele vira até covering index para essa consulta.' },
      { t: 'predict', q: 'Há índices separados em `cliente_id` e em `frete`. Como o SQLite resolve o OR?', db: 'loja', code: `CREATE INDEX a ON pedidos(cliente_id);
CREATE INDEX b ON pedidos(frete);
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE cliente_id = 3 OR frete = 0;`,
        opts: ['MULTI-INDEX OR: busca em cada índice e junta tudo', 'SCAN pedidos: com OR, o banco sempre lê tudo', 'SEARCH só pelo índice a, filtrando frete depois', 'Erro: uma consulta não pode usar dois índices com OR'], a: 0,
        exp: 'Com as duas colunas indexadas, o SQLite faz uma busca por índice para cada lado do OR e une os rowids. Se só uma tivesse índice, voltaria ao SCAN.' },
      { t: 'query', q: 'Os relatórios filtram por ano com `strftime(\'%Y\', data_pedido) = ?` e ninguém quer reescrever as consultas. Crie o índice de expressão `idx_pedidos_ano` sobre exatamente essa expressão.',
        db: 'loja',
        sol: `CREATE INDEX idx_pedidos_ano ON pedidos(strftime('%Y', data_pedido));`,
        check: `EXPLAIN QUERY PLAN SELECT id FROM pedidos WHERE strftime('%Y', data_pedido) = '2026';`,
        exp: 'A conferência pede o plano de um filtro por ano: com o índice certo, ele vira `SEARCH pedidos USING COVERING INDEX idx_pedidos_ano (<expr>=?)` (só o id é pedido). Funções de data podem ir em índices desde que não usem \'now\', \'localtime\' nem \'utc\' (o resultado tem de ser sempre o mesmo; senão o SQLite recusa com "non-deterministic use"). Mesmo assim, reescrever com intervalo costuma ser melhor: o índice comum em data_pedido serve a muito mais consultas.' },
      { t: 'mc', q: 'O plano de uma consulta com JOIN mostra `SCAN pedidos` seguido de `SEARCH clientes USING INTEGER PRIMARY KEY`. O que está acontecendo?',
        opts: ['Para cada pedido, busca o cliente pela chave primária', 'O banco lê a tabela clientes inteira para cada pedido', 'O JOIN foi ignorado e só a tabela pedidos foi lida', 'O banco criou um índice temporário em pedidos'], a: 0,
        exp: 'É um *nested loop*: a tabela de fora é varrida e a de dentro é acessada por chave. Se a consulta filtrasse clientes, um índice em `pedidos(cliente_id)` permitiria inverter a ordem.' },
      { t: 'card', title: 'Como o banco junta tabelas', md: `Para um JOIN, há três algoritmos clássicos:

- **Laço aninhado** (*nested loop*): para cada linha de fora, busca as de dentro. Ótimo quando a tabela de dentro tem índice na coluna de junção.
- **Hash join**: monta uma tabela hash com a entrada menor e passa a maior por ela. Bom para igualdades entre tabelas grandes sem índice útil.
- **Merge join**: percorre as duas entradas já ordenadas pela chave, intercalando-as.

PostgreSQL, SQL Server e Oracle têm os três; o MySQL, hash join desde o 8.0.18. O SQLite só faz laço aninhado, mas pode criar um índice temporário para a tabela de dentro.

No InnoDB e no SQL Server (índice clusterizado), a tabela **é** a B-tree da chave primária; no PostgreSQL, é um *heap* sem ordem, e todos os índices apontam para ele.` },
      { t: 'predict', q: 'Sem índice em `pedidos(cliente_id)`, o plano desta consulta é `SCAN p` seguido de `SEARCH c USING INTEGER PRIMARY KEY`. Com o índice criado, qual fica o plano?', db: 'loja', code: `CREATE INDEX ix ON pedidos(cliente_id);
EXPLAIN QUERY PLAN
SELECT c.nome, p.id
FROM clientes c JOIN pedidos p ON p.cliente_id = c.id
WHERE c.estado = 'PE';`,
        opts: ['SCAN c, depois SEARCH p USING COVERING INDEX ix (cliente_id=?)', 'SCAN p, depois SEARCH c USING INTEGER PRIMARY KEY (rowid=?)', 'SCAN c, depois SCAN p', 'SEARCH c USING INDEX ix, depois SCAN p'], a: 0,
        exp: 'O otimizador inverteu o laço: agora varre clientes (onde está o filtro por estado) e, para cada cliente, desce pelo índice até os pedidos dele. O índice guarda cliente_id e o rowid, que é o id do pedido, então cobre a consulta. Sem o índice, a tabela de dentro precisava ser clientes, a única com acesso direto pela chave.' },
      { t: 'query', q: 'A busca de login usa `WHERE lower(email) = lower(?)`, e não há índice de expressão. Sabendo que os e-mails já são gravados em minúsculas, reescreva para buscar o cliente com e-mail `fernanda.silva11@exemplo.com` de forma sargable. Colunas: `id` e `nome`.',
        db: 'loja',
        sol: `SELECT id, nome FROM clientes WHERE email = 'fernanda.silva11@exemplo.com';`,
        exp: 'Se a aplicação garante e-mails minúsculos na gravação, a comparação direta usa o índice único de `email`. Outra saída é o índice de expressão em `lower(email)`.' },
      { t: 'order', q: 'Ordene o roteiro de investigação de uma consulta lenta.',
        tokens: ['Medir o tempo atual', 'Rodar EXPLAIN QUERY PLAN', 'Encontrar SCAN ou ordenação extra', 'Criar índice ou reescrever a consulta', 'Medir de novo'],
        exp: 'Sem medir antes e depois, não dá para saber se a mudança ajudou. E sem olhar o plano, criar índices é chute.' },
      { t: 'predict', q: 'Há um índice em `(status, data_pedido)`. Qual o plano?', db: 'loja', code: `CREATE INDEX ix ON pedidos(status, data_pedido);
EXPLAIN QUERY PLAN
SELECT id FROM pedidos WHERE status = 'pago' AND data_pedido >= '2026-01-01';`,
        opts: ['SEARCH pedidos USING COVERING INDEX ix (status=? AND data_pedido>?)', 'SEARCH pedidos USING INDEX ix (status=? AND data_pedido>?)', 'SCAN pedidos', 'SEARCH pedidos USING INDEX ix (data_pedido>?)'], a: 0,
        exp: 'As duas colunas são usadas na busca, e como só `id` (o rowid) é pedido, o índice cobre tudo.' },
      { t: 'query', q: 'Sem N+1: para cada cliente que tem pedido, mostre `nome`, `pedidos` (quantidade) e `ultimo` (data do pedido mais recente), em uma única consulta, do cliente com mais pedidos para o com menos; empates por nome.',
        db: 'loja', ordered: true,
        sol: `SELECT c.nome, COUNT(*) AS pedidos, MAX(p.data_pedido) AS ultimo
FROM clientes c JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nome
ORDER BY pedidos DESC, c.nome;`,
        exp: 'Uma consulta agregada substitui 1 + 2N consultas (uma para contar e outra para a data, por cliente).' },
      { t: 'fill', q: 'Complete para apagar um índice só se ele existir.', code: `DROP INDEX ___ idx_antigo;`, a: ['IF EXISTS'],
        exp: 'Como em DROP TABLE, `IF EXISTS` evita erro em scripts de migração que podem rodar mais de uma vez.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u15', n: 15, title: 'Transações e concorrência',
  desc: 'BEGIN, COMMIT e ROLLBACK, ACID, savepoints, níveis de isolamento, locks, deadlocks e MVCC.',
  color: 'lavender', mood: 'ofendida',
  lessons: [
    // ───────────────────────── u15l1 ─────────────────────────
    { id: 'u15l1', title: 'BEGIN, COMMIT e ROLLBACK', db: 'banco', items: [
      { t: 'card', title: 'Tudo ou nada', md: `Uma **transação** agrupa comandos que precisam acontecer juntos. O exemplo clássico é a transferência: tirar de uma conta **e** pôr na outra.

\`\`\`sql:banco
BEGIN;
UPDATE contas SET saldo = saldo - 200 WHERE id = 1;
UPDATE contas SET saldo = saldo + 200 WHERE id = 3;
COMMIT;

SELECT id, titular, saldo FROM contas WHERE id IN (1, 3);
\`\`\`

- \`BEGIN\` abre a transação.
- \`COMMIT\` confirma: as mudanças passam a valer para todos.
- \`ROLLBACK\` desiste: tudo desde o BEGIN é desfeito.

Se o app cair entre os dois UPDATEs, nenhum dos dois fica valendo. Sem transação, o dinheiro poderia sumir.` },
      { t: 'card', title: 'Autocommit e diferenças', md: `Sem \`BEGIN\`, a maioria dos bancos está em **autocommit**: cada comando é uma transação sozinha, confirmada ao terminar.

| Banco | Abrir transação |
|---|---|
| SQLite, PostgreSQL | \`BEGIN\` (ou \`BEGIN TRANSACTION\`) |
| MySQL | \`START TRANSACTION\` (ou \`BEGIN\`) |
| SQL Server | \`BEGIN TRAN\` / \`BEGIN TRANSACTION\` |
| Oracle | começa sozinha no primeiro comando; você só dá COMMIT ou ROLLBACK |

Cuidado com DDL: no MySQL e no Oracle, um \`CREATE\` ou \`ALTER\` faz **COMMIT implícito** de tudo o que estava pendente. No PostgreSQL, no SQLite e no SQL Server, DDL participa da transação e pode ser desfeito.

Nos exercícios desta unidade, a conferência abre uma transação nova logo depois do seu código. Se você esquecer o COMMIT, ela avisa com o erro *cannot start a transaction within a transaction*.

> A Frida está ofendida: alguém deu ROLLBACK no petisco dela.` },
      { t: 'query', q: 'Transfira 500 da conta 2 (Bruno) para a conta 1 (Ana) dentro de uma transação.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo - 500 WHERE id = 2;
UPDATE contas SET saldo = saldo + 500 WHERE id = 1;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        exp: 'Bruno fica com 11500 e Ana com 3000; a soma de todos os saldos não muda. A conferência olha todas as contas para garantir que nenhuma outra foi alterada.' },
      { t: 'predict', q: 'Qual saldo aparece?', db: 'banco', show: [`SELECT id, titular, saldo FROM contas WHERE id = 7`], code: `BEGIN;
UPDATE contas SET saldo = 0 WHERE id = 7;
ROLLBACK;
SELECT saldo FROM contas WHERE id = 7;`,
        opts: ['150000', '0', 'NULL', 'Erro: transação cancelada'], a: 0,
        exp: 'O ROLLBACK desfaz tudo desde o BEGIN, então o saldo da Gabriela volta a 150000.' },
      { t: 'order', q: 'Monte a transferência de 100 da conta 3 para a conta 4, com o débito antes do crédito.',
        tokens: ['BEGIN;', 'UPDATE contas SET saldo = saldo - 100 WHERE id = 3;', 'UPDATE contas SET saldo = saldo + 100 WHERE id = 4;', 'COMMIT;'],
        extra: ['ROLLBACK;', 'SAVEPOINT;'],
        exp: 'Abrir, debitar, creditar e confirmar. Um ROLLBACK no fim desfaria tudo.' },
      { t: 'fill', q: 'Complete para confirmar a transação.', code: `BEGIN;
UPDATE contas SET saldo = saldo + 50 WHERE id = 8;
___;`, a: ['COMMIT', 'END', 'COMMIT TRANSACTION', 'END TRANSACTION'],
        exp: 'No SQLite, `END` é sinônimo de `COMMIT`. Em geral, use COMMIT, que existe em todos os bancos.' },
      { t: 'query', q: 'Faça a transferência completa de 250 da conta 5 (Elisa) para a conta 3 (Carla): atualize os dois saldos e registre em `transacoes` uma `transferência enviada` (conta 5) e uma `transferência recebida` (conta 3), as duas com valor 250, data `2026-12-27 10:00:00` e descrição `transferência #900`. Tudo numa transação.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo - 250 WHERE id = 5;
UPDATE contas SET saldo = saldo + 250 WHERE id = 3;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES
  (5, 'transferência enviada', 250, '2026-12-27 10:00:00', 'transferência #900'),
  (3, 'transferência recebida', 250, '2026-12-27 10:00:00', 'transferência #900');
COMMIT;`,
        check: `BEGIN;
SELECT c.id, c.saldo, t.tipo, t.valor, t.data, t.descricao FROM contas c LEFT JOIN transacoes t ON t.conta_id = c.id AND t.id > 90 ORDER BY c.id, t.tipo;`,
        exp: 'Saldo e extrato precisam andar juntos. Se só o UPDATE fosse confirmado, o extrato da Carla não explicaria o dinheiro novo.' },
      { t: 'mc', q: 'A luz acaba entre o primeiro e o segundo UPDATE de uma transferência, antes do COMMIT. O que o banco mostra quando volta?',
        opts: ['Os dois saldos como estavam antes do BEGIN', 'Só o débito aplicado; o crédito se perde', 'Os dois aplicados: o banco completa a transação', 'As duas contas travadas até alguém dar COMMIT'], a: 0,
        exp: 'Atomicidade: sem COMMIT, nada vale. O banco usa um diário (journal ou WAL) para desfazer ou descartar, na recuperação, o que ficou pela metade.' },
      { t: 'mc', q: 'O que significa estar em modo autocommit?',
        opts: ['Cada comando é confirmado sozinho, assim que termina', 'O banco só confirma quando a conexão fecha', 'O banco agrupa os comandos e confirma a cada minuto', 'Só SELECTs são permitidos, sem gravar nada'], a: 0,
        exp: 'É o padrão da maioria dos clientes e drivers. Para agrupar comandos, você abre uma transação explícita com BEGIN.' },
      { t: 'mc', q: 'No MySQL, você abre uma transação, faz dois UPDATEs e um `CREATE TABLE`, e depois dá ROLLBACK. O que acontece com os UPDATEs?',
        opts: ['Ficam confirmados: o CREATE TABLE fez COMMIT implícito', 'São desfeitos: o ROLLBACK desfaz também o CREATE TABLE', 'O ROLLBACK dá erro e a transação fica aberta', 'Só o primeiro UPDATE é desfeito; o segundo fica'], a: 0,
        exp: 'No MySQL e no Oracle, DDL encerra a transação com um COMMIT implícito. No PostgreSQL e no SQLite, o ROLLBACK desfaria tudo, até o CREATE TABLE.' },
      { t: 'query', q: 'O Heitor (conta 8) está com saldo 500 e pediu dois saques de 500, um logo depois do outro. Numa transação, escreva os dois débitos (dois UPDATEs iguais) com a condição no próprio UPDATE, de modo que cada débito só aconteça se o saldo for de pelo menos 500. Confirme no fim.',
        db: 'banco',
        setup: `UPDATE contas SET saldo = 500 WHERE id = 8;`,
        sol: `BEGIN;
UPDATE contas SET saldo = saldo - 500 WHERE id = 8 AND saldo >= 500;
UPDATE contas SET saldo = saldo - 500 WHERE id = 8 AND saldo >= 500;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        exp: 'O primeiro saque passa, porque "pelo menos 500" inclui o 500 exato (com `saldo > 500`, ele seria recusado à toa), e zera a conta. No segundo, `saldo >= 500` já é falso e o UPDATE altera 0 linhas, então a conta não fica negativa. Sem a condição, o Heitor terminaria com −500. Num sistema real, o app confere quantas linhas o débito alterou (0 = saldo insuficiente) e avisa o cliente ou dá ROLLBACK.' },
    ] },

    // ───────────────────────── u15l2 ─────────────────────────
    { id: 'u15l2', title: 'ACID e SAVEPOINT', db: 'banco', items: [
      { t: 'card', title: 'As quatro garantias', md: `**ACID** resume o que um banco transacional promete:

- **Atomicidade**: a transferência acontece inteira ou não acontece.
- **Consistência**: a transação leva o banco de um estado válido a outro. Regras como \`CHECK (valor > 0)\` e chaves estrangeiras nunca ficam violadas depois do COMMIT.
- **Isolamento**: duas transferências ao mesmo tempo não enxergam as mudanças pela metade uma da outra (há níveis diferentes, assunto da próxima lição).
- **Durabilidade**: depois do COMMIT, a transferência sobrevive a uma queda de energia. O banco grava em disco (journal, WAL, redo log) antes de confirmar.

> A Frida exige ACID na tigela: comida inteira, sempre válida, só dela e que não some.` },
      { t: 'card', title: 'SAVEPOINT', md: `Um **savepoint** é um ponto de retorno dentro da transação:

\`\`\`sql:banco
BEGIN;
UPDATE contas SET saldo = saldo + 300 WHERE id = 8;  -- depósito
SAVEPOINT antes_multa;
UPDATE contas SET saldo = saldo - 20 WHERE id = 8;   -- multa indevida
ROLLBACK TO antes_multa;                             -- desfaz só a multa
COMMIT;
SELECT saldo FROM contas WHERE id = 8;
\`\`\`

- \`ROLLBACK TO nome\` desfaz o que veio depois do savepoint; a transação continua aberta.
- \`RELEASE nome\` descarta o savepoint, mantendo as mudanças.

PostgreSQL, MySQL e Oracle usam a mesma ideia. No SQL Server: \`SAVE TRANSACTION nome\` e \`ROLLBACK TRANSACTION nome\`.` },
      { t: 'match', q: 'Ligue cada letra do ACID ao exemplo do banco.', pairs: [
        ['Atomicidade', 'Débito e crédito acontecem juntos ou nenhum acontece'],
        ['Consistência', 'Nenhuma transação consegue gravar um lançamento com valor negativo (o CHECK recusa)'],
        ['Isolamento', 'Um relatório não vê uma transferência pela metade'],
        ['Durabilidade', 'Após o COMMIT, a queda do servidor não desfaz a transferência'],
      ], exp: 'As quatro se apoiam: o diário de escrita garante A e D; restrições garantem C; locks ou MVCC garantem I.' },
      { t: 'query', q: 'Numa transação: deposite 100 na conta 3, crie o savepoint `antes_tarifa`, cobre uma tarifa de 50 da mesma conta, volte ao savepoint (a tarifa era indevida) e confirme.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo + 100 WHERE id = 3;
SAVEPOINT antes_tarifa;
UPDATE contas SET saldo = saldo - 50 WHERE id = 3;
ROLLBACK TO antes_tarifa;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        exp: 'Só o depósito fica: 340.5 + 100 = 440.5. O ROLLBACK TO não encerra a transação; o COMMIT final confirma o que restou.' },
      { t: 'predict', q: 'Com que saldo a conta 1 termina?', db: 'banco', show: [`SELECT id, titular, saldo FROM contas WHERE id = 1`], code: `BEGIN;
UPDATE contas SET saldo = saldo + 1000 WHERE id = 1;
SAVEPOINT s1;
UPDATE contas SET saldo = saldo + 200 WHERE id = 1;
SAVEPOINT s2;
UPDATE contas SET saldo = saldo + 30 WHERE id = 1;
ROLLBACK TO s1;
UPDATE contas SET saldo = saldo + 5 WHERE id = 1;
COMMIT;
SELECT saldo FROM contas WHERE id = 1;`,
        opts: ['3505', '3735', '3700', '2505'], a: 0,
        exp: 'Voltar a s1 desfaz o +200 e o +30 (s2 vem depois de s1 e também some). Ficam 2500 + 1000 + 5 = 3505.' },
      { t: 'mc', q: 'No PostgreSQL, um comando dentro da transação falha (ex.: viola um CHECK). O que acontece?',
        opts: ['A transação fica abortada até um ROLLBACK', 'Só aquele comando é ignorado e a transação segue normal', 'O PostgreSQL faz COMMIT do que deu certo', 'O PostgreSQL desfaz o comando e o repete sozinho'], a: 0,
        exp: 'No PostgreSQL, depois de um erro todo comando responde "current transaction is aborted" até um ROLLBACK (ou um ROLLBACK TO para um savepoint). No SQLite, por padrão só o comando com erro é desfeito e a transação continua; o app decide se dá ROLLBACK.' },
      { t: 'fill', q: 'Complete (SQLite) para desfazer tudo depois do savepoint `etapa2`, mantendo a transação aberta.', code: `___ etapa2;`, a: ['ROLLBACK TO', 'ROLLBACK TO SAVEPOINT', 'ROLLBACK TRANSACTION TO SAVEPOINT', 'ROLLBACK TRANSACTION TO'],
        exp: 'Só `ROLLBACK` (sem TO) desfaria a transação inteira. `RELEASE etapa2` faria o oposto: manteria as mudanças e esqueceria o ponto.' },
      { t: 'mc', q: 'Um script abre a transação, debita 200 da conta 2, **esquece** o crédito na conta de destino e dá COMMIT. O banco recusa o COMMIT por violar a Consistência do ACID?',
        opts: ['Não: o banco só confere as regras declaradas, como CHECK e chaves', 'Sim: a Consistência garante que a soma dos saldos nunca muda', 'Sim: o COMMIT confere se cada débito tem um crédito correspondente', 'Não, porque a Consistência só vale no nível SERIALIZABLE'], a: 0,
        exp: 'A transação garante que os comandos que você escreveu valham juntos ou nenhum; ela não adivinha os que você esqueceu. Para o banco proteger uma regra, ela precisa estar declarada, como `CHECK (saldo >= 0)`. Regras como "débito e crédito se anulam" ficam no código e nos testes.' },
      { t: 'query', q: 'Numa transação: deposite 1000 na conta 4 (saldo e registro em `transacoes`, tipo `depósito`, data `2026-12-27 09:00:00`, descrição `depósito #901`). Crie o savepoint `saque`, debite 2000 da conta 4 (um saque grande demais), volte ao savepoint e confirme.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo + 1000 WHERE id = 4;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES (4, 'depósito', 1000, '2026-12-27 09:00:00', 'depósito #901');
SAVEPOINT saque;
UPDATE contas SET saldo = saldo - 2000 WHERE id = 4;
ROLLBACK TO saque;
COMMIT;`,
        check: `BEGIN;
SELECT (SELECT saldo FROM contas WHERE id = 4), COUNT(*), SUM(valor) FROM transacoes WHERE conta_id = 4;`,
        exp: 'O saldo do Diego vai a 1000 e o extrato ganha um depósito. O saque, desfeito pelo savepoint, não deixa rastro.' },
      { t: 'order', q: 'Ordene o fluxo com savepoint: o passo arriscado vai ser desfeito, mas o passo 1 precisa ficar.',
        tokens: ['BEGIN;', 'passo 1', 'SAVEPOINT s;', 'passo arriscado', 'ROLLBACK TO s;', 'COMMIT;'],
        exp: 'O savepoint fica logo antes do trecho arriscado. Voltar a ele preserva o passo 1.' },
      { t: 'query', q: 'Lote de depósitos na conta 2 (Bruno), numa transação: (1) deposite 100 (saldo e registro em `transacoes`, tipo `depósito`, data `2026-12-27 11:00:00`, descrição `depósito #904`); (2) crie o savepoint `segundo`; (3) deposite 2500 do mesmo jeito, com descrição `depósito #905`; (4) o valor certo era 250: volte ao savepoint, refaça o depósito #905 com 250 e confirme.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo + 100 WHERE id = 2;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES (2, 'depósito', 100, '2026-12-27 11:00:00', 'depósito #904');
SAVEPOINT segundo;
UPDATE contas SET saldo = saldo + 2500 WHERE id = 2;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES (2, 'depósito', 2500, '2026-12-27 11:00:00', 'depósito #905');
ROLLBACK TO segundo;
UPDATE contas SET saldo = saldo + 250 WHERE id = 2;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES (2, 'depósito', 250, '2026-12-27 11:00:00', 'depósito #905');
COMMIT;`,
        check: `BEGIN;
SELECT (SELECT saldo FROM contas WHERE id = 2), tipo, valor, data, descricao FROM transacoes WHERE id > 90 ORDER BY descricao;`,
        hint: 'Depois de ROLLBACK TO segundo, o depósito de 2500 some do saldo e do extrato, mas o de 100 continua. Aí é só repetir o UPDATE e o INSERT com 250.',
        exp: 'O Bruno termina com 12350, e o extrato tem dois depósitos, de 100 e de 250. O savepoint permitiu desfazer só o passo errado (saldo e extrato juntos), sem perder o depósito de 100 nem abandonar a transação.' },
    ] },

    // ───────────────────────── u15l3 ─────────────────────────
    { id: 'u15l3', title: 'Isolamento e anomalias', db: 'banco', items: [
      { t: 'card', title: 'O que dá errado quando duas transações se cruzam', md: `Quando T1 e T2 rodam juntas, o banco intercala os passos delas. Esse **escalonamento** é **serializável** se dá o mesmo resultado de *alguma* ordem em série (T1 e depois T2, ou o contrário). Senão, surgem anomalias:

- **Leitura suja**: T2 lê uma alteração de T1 ainda **não confirmada**; T1 desfaz, e T2 usou um valor que nunca existiu.
- **Leitura não repetível**: T1 lê 1000; T2 altera e confirma; T1 relê, **na mesma transação**, e vê 800.
- **Leitura fantasma**: T1 conta 5 transações de hoje; T2 insere uma; T1 reconta e vê 6.
- **Atualização perdida**: T1 e T2 leem 1000 e cada uma grava 900 (1000 − 100). Deveria dar 800.
- **Desvio de escrita** (*write skew*): T1 e T2 leem o mesmo conjunto e gravam linhas **diferentes**; juntas, quebram uma regra que cada uma conferiu sozinha.` },
      { t: 'match', q: 'Ligue cada anomalia à descrição.', pairs: [
        ['Leitura suja', 'Ler um dado alterado e ainda não confirmado'],
        ['Leitura não repetível', 'O mesmo SELECT de uma linha dá valores diferentes na mesma transação'],
        ['Leitura fantasma', 'Uma consulta por intervalo ganha linhas novas na mesma transação'],
        ['Atualização perdida', 'Duas transações gravam por cima uma da outra'],
        ['Desvio de escrita', 'Cada uma grava uma linha diferente, e juntas quebram uma regra'],
      ], exp: 'Não repetível é sobre uma linha que **mudou**; fantasma é sobre linhas que **apareceram** (ou sumiram) num conjunto.' },
      { t: 'card', title: 'Níveis de isolamento', md: `| Nível | Leitura suja | Não repetível | Fantasma |
|---|---|---|---|
| READ UNCOMMITTED | pode | pode | pode |
| READ COMMITTED | não | pode | pode |
| REPEATABLE READ | não | não | pode |
| SERIALIZABLE | não | não | não |
| Snapshot (fora do padrão) | não | não | não |

No **snapshot**, cada transação lê uma foto do instante em que começou: ele evita os três fenômenos, mas permite o **desvio de escrita**, então não é serializável.

Nomes em cada banco (o padrão de fábrica vem primeiro):

- **PostgreSQL**: READ COMMITTED; REPEATABLE READ é snapshot; SERIALIZABLE é serializável de verdade.
- **Oracle**: READ COMMITTED; o nível chamado SERIALIZABLE é snapshot.
- **SQL Server**: READ COMMITTED com travas (no Azure SQL, com versões); SNAPSHOT é snapshot; SERIALIZABLE usa travas.
- **MySQL/InnoDB**: REPEATABLE READ: o SELECT lê uma foto, mas UPDATE e DELETE leem a versão atual.
- **SQLite**: um escritor por vez; na prática, serializável.

\`\`\`sql
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
\`\`\`` },
      { t: 'mc', q: 'Qual nível evita leitura suja, mas ainda permite leitura não repetível?',
        opts: ['READ COMMITTED', 'READ UNCOMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], a: 0,
        exp: 'Em READ COMMITTED, cada comando vê só o que já foi confirmado, mas dois comandos da mesma transação podem ver confirmações diferentes.' },
      { t: 'mc', q: 'Num SGBD com isolamento de snapshot, as contas A (saldo 300) e B (saldo 200) são de um casal, e a regra é "a soma das duas nunca fica negativa". T1 e T2 seguem a linha do tempo da tabela. Qual a soma das duas contas no fim?',
        show: [`SELECT column1 AS tempo, column2 AS T1, column3 AS T2 FROM (VALUES (1, 'BEGIN; lê as contas A e B: soma 500', ''), (2, '', 'BEGIN; lê as contas A e B: soma 500'), (3, 'confere: 500 − 400 ≥ 0; saca 400 da conta A', ''), (4, '', 'confere: 500 − 400 ≥ 0; saca 400 da conta B'), (5, 'COMMIT', ''), (6, '', 'COMMIT'))`],
        opts: ['−300: as duas confirmam e a regra é quebrada', '100: o banco aborta T2, porque as duas leram as mesmas contas', '100: T2 espera o COMMIT de T1 e relê a soma antes de sacar', 'Nenhuma: as duas terminam em deadlock'], a: 0,
        exp: 'É o desvio de escrita. No snapshot, só há conflito quando as duas gravam a **mesma** linha. T1 gravou a conta A e T2 a conta B; nenhuma enxerga o saque da outra, e as duas confirmam: 300 − 400 + 200 − 400 = −300. Em qualquer ordem em série, a segunda veria soma 100 e recusaria o saque.' },
      { t: 'mc', q: 'Duas transações leem as mesmas contas, cada uma grava uma conta diferente e, juntas, quebram a regra "a soma nunca fica negativa". No PostgreSQL, qual nível de isolamento impede isso?',
        opts: ['SERIALIZABLE', 'REPEATABLE READ', 'READ COMMITTED', 'Nenhum nível: só travando no app'], a: 0,
        exp: 'O REPEATABLE READ do PostgreSQL é snapshot e permite o desvio de escrita. O SERIALIZABLE detecta a dependência perigosa e aborta uma das duas com erro de serialização; o app repete, e na segunda vez enxerga o saque da outra. No Oracle, onde o SERIALIZABLE é snapshot, seria preciso travar as duas contas com SELECT ... FOR UPDATE.' },
      { t: 'query', q: 'O fechamento de dezembro de 2026 precisa de dois números do **mesmo instante**: `qtd` (quantas transações houve no mês) e `total` (soma dos valores, 2 casas). Em vez de dois SELECTs separados, que em READ COMMITTED podem enxergar momentos diferentes, calcule os dois numa única consulta, filtrando o mês com um intervalo de datas.',
        db: 'banco',
        sol: `SELECT COUNT(*) AS qtd, ROUND(SUM(valor), 2) AS total
FROM transacoes
WHERE data >= '2026-12-01' AND data < '2027-01-01';`,
        exp: 'São 17 transações, somando 10716.79. No PostgreSQL e no Oracle, que usam READ COMMITTED por padrão, cada comando lê uma foto consistente, então os dois números saem do mesmo instante. Entre dois comandos, outra transação pode confirmar um lançamento, e a contagem deixa de bater com a soma. Para vários SELECTs na mesma foto, use REPEATABLE READ ou SERIALIZABLE. Já no SQL Server, o READ COMMITTED padrão usa travas e não garante foto nem dentro de um único comando: uma varredura longa pode contar duas vezes, ou pular, uma linha que outra transação mudou de lugar.' },
      { t: 'card', title: 'Evitando a atualização perdida e o desvio de escrita', md: `1. **Atualização relativa**, num comando só: \`UPDATE contas SET saldo = saldo - 80 WHERE id = 5\`. O banco lê e grava atomicamente.
2. **Bloqueio pessimista**: \`SELECT ... FOR UPDATE\` (PostgreSQL, MySQL, Oracle; \`WITH (UPDLOCK)\` no SQL Server) trava as linhas até o fim da transação. Contra o desvio de escrita, trave **todas** as linhas que a regra lê. No SQLite, \`BEGIN IMMEDIATE\` já reserva a escrita.
3. **Bloqueio otimista**: uma coluna \`versao\`. Grave com \`WHERE id = 5 AND versao = 7\` e incremente a versão; se 0 linhas mudarem, alguém chegou antes, e o app tenta de novo.
4. **Materializar o conflito**: faça as duas gravarem a mesma linha (o limite do casal numa linha própria, por exemplo), e o banco enxerga o choque.
5. **SERIALIZABLE** de verdade, repetindo a transação abortada.

> Duas pessoas servindo ração sem combinar: a Frida adoraria a atualização perdida.` },
      { t: 'query', q: 'Bloqueio otimista: a coluna `versao` foi acrescentada a `contas` (todas valem 1). Dois atendentes leram a conta 2 com versão 1 e cada um quer debitar 100. Escreva os dois UPDATEs, um de cada atendente: cada um debita 100 **somente se** a versão ainda for 1 e incrementa a versão no mesmo comando.',
        db: 'banco', setup: `ALTER TABLE contas ADD COLUMN versao INTEGER NOT NULL DEFAULT 1;`,
        sol: `UPDATE contas SET saldo = saldo - 100, versao = versao + 1 WHERE id = 2 AND versao = 1;
UPDATE contas SET saldo = saldo - 100, versao = versao + 1 WHERE id = 2 AND versao = 1;`,
        check: `SELECT id, saldo, versao FROM contas ORDER BY id;`,
        exp: 'Só o primeiro débito acontece: o Bruno fica com 11900 e a versão vai a 2. O segundo procura a versão 1, altera 0 linhas e o app desse atendente sabe que precisa reler a conta. Sem a condição de versão, os dois débitos passariam sem ninguém perceber o conflito; sem o incremento, a versão continuaria 1 e o segundo também passaria.' },
      { t: 'predict', q: 'Os dois atendentes leram a conta 2 com versão 1, mas o código deles **esqueceu de incrementar** a versão. Quantas linhas o **segundo** UPDATE altera?', db: 'banco', code: `ALTER TABLE contas ADD COLUMN versao INTEGER NOT NULL DEFAULT 1;
UPDATE contas SET saldo = saldo - 100 WHERE id = 2 AND versao = 1;
UPDATE contas SET saldo = saldo - 100 WHERE id = 2 AND versao = 1;
SELECT changes();`,
        opts: ['1', '0', '2', 'Dá erro de concorrência'], a: 0,
        exp: 'Sem `versao = versao + 1`, a versão continua 1 e o segundo UPDATE também encontra a linha: altera 1 linha e debita de novo, sem avisar ninguém do conflito. A versão só protege se toda gravação a incrementar.' },
      { t: 'query', q: 'As contas 1 e 2 têm um limite compartilhado: a soma dos dois saldos nunca pode ficar negativa. Chegam dois saques de 9000: primeiro um da conta 1, depois um da conta 2. Escreva cada saque, nessa ordem, como **um único UPDATE** que só debita se a soma atual das duas contas for de pelo menos 9000.',
        show: [`SELECT id, titular, saldo FROM contas WHERE id IN (1, 2)`],
        db: 'banco',
        setup: `UPDATE contas SET saldo = -3000 WHERE id = 1;`,
        sol: `UPDATE contas SET saldo = saldo - 9000
WHERE id = 1 AND (SELECT SUM(saldo) FROM contas WHERE id IN (1, 2)) >= 9000;
UPDATE contas SET saldo = saldo - 9000
WHERE id = 2 AND (SELECT SUM(saldo) FROM contas WHERE id IN (1, 2)) >= 9000;`,
        check: `SELECT id, saldo FROM contas ORDER BY id;`,
        hint: 'A condição sobre a soma vai no WHERE de cada UPDATE, numa subconsulta.',
        exp: 'O primeiro saque passa, porque a soma é exatamente 9000 (−3000 + 12000) e "pelo menos" inclui o próprio 9000 (com `>`, ele seria recusado). A conta 1 vai a −12000 e a soma a 0; o segundo encontra soma 0 e altera 0 linhas, mesmo com 12000 na conta 2. Conferir e gravar no mesmo comando fecha a brecha no SQLite, que tem um escritor por vez. No PostgreSQL e no Oracle, dois desses UPDATEs simultâneos ainda podem passar em READ COMMITTED, porque cada um grava uma conta diferente: lá, trave as duas contas com FOR UPDATE ou use SERIALIZABLE.' },
      { t: 'fill', q: 'O fechamento contábil precisa de um resultado equivalente a rodar as transações uma depois da outra. Complete (PostgreSQL / SQL Server).', code: `SET TRANSACTION ISOLATION LEVEL ___;`, a: ['SERIALIZABLE'],
        exp: 'No PostgreSQL e no SQL Server, SERIALIZABLE garante resultado equivalente a alguma ordem em série. No PostgreSQL, ele pode abortar uma transação com erro de serialização, e o app deve repetir. Atenção: no Oracle, o nível com esse nome é snapshot e ainda permite o desvio de escrita.' },
    ] },

    // ───────────────────────── u15l4 ─────────────────────────
    { id: 'u15l4', title: 'Locks, deadlocks e MVCC', db: 'banco', items: [
      { t: 'card', title: 'Locks e o 2PL', md: `Bancos isolam transações com **locks**: **compartilhado** (de leitura; vários ao mesmo tempo) e **exclusivo** (de escrita; um por vez).

O clássico é o **bloqueio em duas fases** (2PL): a transação só pega locks até soltar o primeiro; dali em diante, só solta. No **2PL estrito**, os de escrita ficam até o COMMIT. Se todas seguem o 2PL (travando também intervalos, contra fantasmas), o escalonamento é serializável.

Mas nem todo banco trava para ler. No PostgreSQL, no Oracle, no InnoDB e no SQL Server com RCSI, um SELECT comum (no nível de fábrica) lê uma versão (veja MVCC) e **não trava as linhas** que lê; no padrão do SQL Server e no SERIALIZABLE do InnoDB, trava. Escritas travam linhas em todos (no REPEATABLE READ, o InnoDB trava também o intervalo entre elas: *next-key lock*).

O SQLite trava o **banco inteiro** para escrita: muitos leem, **um escreve por vez**.` },
      { t: 'card', title: 'Deadlock', md: `Um **deadlock** é uma espera circular: T1 trava a conta 1 e quer a 2; T2 trava a 2 e quer a 1. Bancos com locks de linha detectam o ciclo e **abortam uma** delas (a "vítima"; no Oracle, só o comando que esperava), que deve ser repetida.

Como prevenir:

- trave sempre **na mesma ordem** (ex.: menor id primeiro);
- mantenha transações **curtas**, sem esperar o usuário;
- tenha **repetição** no app para erros de deadlock e de serialização.

No SQLite, o parecido é duas transações \`BEGIN\` comuns lerem e depois tentarem escrever: uma recebe \`SQLITE_BUSY\`. \`BEGIN IMMEDIATE\` reserva a escrita no início; \`PRAGMA busy_timeout = 5000\` espera até 5 s antes de desistir; no modo WAL, leitores não esperam o escritor.

> A Frida e o cachorro do vizinho, cada um num brinquedo e de olho no do outro: deadlock clássico.` },
      { t: 'card', title: 'MVCC', md: `**MVCC** (*Multi-Version Concurrency Control*) guarda várias versões de cada linha. Cada transação lê uma **foto** (snapshot) consistente, e:

- leitores não bloqueiam escritores, e escritores não bloqueiam leitores;
- só escritas na **mesma linha** competem. No snapshot, quando duas transações gravam a mesma linha, a que chega depois espera e, se a primeira confirmar, é abortada.

É por isso que o snapshot deixa passar o desvio de escrita: quem grava linhas **diferentes** não entra em conflito.

Usam MVCC: PostgreSQL, Oracle, MySQL/InnoDB e SQL Server (com \`READ_COMMITTED_SNAPSHOT\` ou \`SNAPSHOT\`). No PostgreSQL, as versões antigas viram "tuplas mortas", e o **VACUUM** (normalmente automático) as remove. O SQLite em modo WAL tem uma ideia parecida: cada leitor enxerga o banco como estava quando começou a ler.` },
      { t: 'mc', q: 'Qual prática evita deadlocks em transferências entre contas?',
        opts: ['Atualizar sempre a conta de menor id primeiro', 'Atualizar primeiro a conta de origem, sempre', 'Usar READ UNCOMMITTED para ninguém esperar lock', 'Fazer cada UPDATE em autocommit, sem transação'], a: 0,
        exp: 'Se todas as transações pegam os locks na mesma ordem, o ciclo não se forma. "Origem primeiro" não basta: A→B e B→A pegariam os locks em ordens opostas.' },
      { t: 'query', q: 'Transfira 120 da conta 7 para a conta 2 seguindo a regra contra deadlocks: dentro da transação, atualize **primeiro a conta de menor id**.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo + 120 WHERE id = 2;
UPDATE contas SET saldo = saldo - 120 WHERE id = 7;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        exp: 'O crédito na conta 2 vem antes do débito na 7 só por causa da ordem dos ids. O resultado final é o mesmo (a conferência só enxerga os saldos); a diferença aparece quando muitas transferências rodam ao mesmo tempo.' },
      { t: 'mc', q: 'No SQLite, por que usar `BEGIN IMMEDIATE` numa transação que vai escrever?',
        opts: ['Pega o lock de escrita já no começo da transação', 'Faz a transação rodar mais rápido em qualquer caso', 'Desliga o journal enquanto a transação dura', 'Permite dois escritores ao mesmo tempo no arquivo'], a: 0,
        exp: 'Com BEGIN comum, duas transações podem ler e só brigar pelo lock na hora de escrever, e aí uma recebe SQLITE_BUSY no meio do trabalho. IMMEDIATE resolve isso logo no começo.' },
      { t: 'query', q: 'Usando `BEGIN IMMEDIATE`, registre um pagamento de 89.90 da conta 1: debite o saldo e insira em `transacoes` (tipo `pagamento`, data `2026-12-27 12:00:00`, descrição `pagamento #902`). Confirme no fim.',
        db: 'banco',
        sol: `BEGIN IMMEDIATE;
UPDATE contas SET saldo = saldo - 89.90 WHERE id = 1;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES (1, 'pagamento', 89.90, '2026-12-27 12:00:00', 'pagamento #902');
COMMIT;`,
        check: `BEGIN;
SELECT (SELECT saldo FROM contas WHERE id = 1), conta_id, tipo, valor, data, descricao FROM transacoes WHERE id > 90;`,
        exp: 'A Ana fica com 2410.10 e o extrato registra o pagamento. Em um app com várias conexões, o IMMEDIATE garante a vez de escrever antes de começar.' },
      { t: 'query', q: 'Duas transferências chegam juntas: 30 da conta 6 para a 3 e 45 da conta 3 para a 6. Se cada uma travasse primeiro a conta de origem, as duas poderiam ficar se esperando. Escreva as duas transações, uma depois da outra, cada uma com `BEGIN IMMEDIATE` e atualizando **primeiro a conta de menor id**.',
        db: 'banco',
        sol: `BEGIN IMMEDIATE;
UPDATE contas SET saldo = saldo + 30 WHERE id = 3;
UPDATE contas SET saldo = saldo - 30 WHERE id = 6;
COMMIT;
BEGIN IMMEDIATE;
UPDATE contas SET saldo = saldo - 45 WHERE id = 3;
UPDATE contas SET saldo = saldo + 45 WHERE id = 6;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        hint: 'Nas duas transações, a conta 3 vem antes da 6, seja ela a origem ou o destino.',
        exp: 'A Carla termina com 325.5 e o Felipe com -135. Com a mesma ordem nas duas, quem chega depois espera o primeiro terminar, em vez de cada uma segurar uma conta e esperar a outra para sempre. A conferência vê o saldo final; a ordem dos UPDATEs é o hábito que protege quando as duas rodam ao mesmo tempo.' },
      { t: 'mc', q: 'No PostgreSQL, T1 e T2 estão em REPEATABLE READ (snapshot). Cada uma calculou o novo saldo no app e grava a **mesma** conta, como na linha do tempo. O que acontece com T2 no tempo 6?',
        show: [`SELECT column1 AS tempo, column2 AS T1, column3 AS T2 FROM (VALUES (1, 'BEGIN; lê o saldo: 1000', ''), (2, '', 'BEGIN; lê o saldo: 1000'), (3, 'UPDATE ... SET saldo = 900', ''), (4, '', 'UPDATE ... SET saldo = 800 (fica esperando T1)'), (5, 'COMMIT', ''), (6, '', '?'))`],
        opts: ['T2 recebe erro de serialização; o saldo fica 900', 'T2 grava por cima e o saldo final fica 800', 'T2 relê o saldo confirmado (900) e grava 700', 'As duas são abortadas por deadlock; o saldo fica 1000'], a: 0,
        exp: 'No snapshot, quem tenta gravar uma linha que outra transação alterou e confirmou depois da sua foto é abortado ("could not serialize access due to concurrent update"). Assim a atualização perdida não acontece: repetida, T2 lê 900. Em READ COMMITTED, T2 gravaria 800 por cima e o débito de T1 sumiria; no REPEATABLE READ do MySQL também, porque lá o UPDATE lê a versão atual em vez de abortar.' },
      { t: 'mc', q: 'Num banco com MVCC, um relatório longo está lendo a tabela `contas`. Uma transferência quer atualizar uma conta. O que acontece?',
        opts: ['A transferência grava; o relatório segue vendo a versão antiga', 'A transferência espera o relatório terminar, porque ele trava a tabela', 'O relatório é cancelado para que a transferência possa gravar', 'Os dois recebem erro de conflito e precisam ser repetidos'], a: 0,
        exp: 'É a grande vantagem do MVCC: leitura e escrita não se bloqueiam. O custo é guardar versões antigas até ninguém mais precisar delas.' },
      { t: 'mc', q: 'Seu app SQLite recebe às vezes o erro `SQLITE_BUSY` (database is locked). Qual a primeira medida?',
        opts: ['Usar busy_timeout, WAL e transações de escrita curtas', 'Trocar todas as transações por autocommit', 'Apagar o arquivo de journal quando o erro aparecer', 'Rodar VACUUM antes de cada consulta de escrita'], a: 0,
        exp: 'BUSY quer dizer "outro está escrevendo". Esperar um pouco (busy_timeout), deixar leitores e escritor conviverem (WAL) e encurtar as transações resolvem a maioria dos casos.' },
      { t: 'match', q: 'Ligue o sintoma que aparece em produção ao que fazer.', pairs: [
        ['"Deadlock detected": sua transação foi a vítima', 'Repetir a transação e travar as linhas sempre na mesma ordem'],
        ['PostgreSQL em SERIALIZABLE: "could not serialize access"', 'Repetir a transação inteira: é um conflito esperado nesse nível'],
        ['PostgreSQL: tabela inchando e o VACUUM sem conseguir limpar', 'Procurar uma transação antiga que ficou aberta'],
        ['SQL Server: relatórios esperando atrás de escritas longas', 'Ligar o READ_COMMITTED_SNAPSHOT (MVCC) ou encurtar as escritas'],
      ], exp: 'Nenhum desses erros é "bug do banco": é o controle de concorrência funcionando. O app precisa estar pronto para esperar, repetir ou fechar transações esquecidas.' },
    ] },

    // ───────────────────────── u15l5 ─────────────────────────
    { id: 'u15l5', title: 'Chefão: transações', db: 'banco', items: [
      { t: 'card', title: 'Hora do chefão', md: `Antes de escrever um script transacional:

1. O que precisa acontecer **junto**? (saldo + extrato, débito + crédito)
2. A **ordem** importa? (cálculos que usam valores antigos; locks em ordem de id)
3. Algum passo pode precisar ser **desfeito sozinho**? (savepoint)
4. A transação está **curta**?

> A Frida está ofendida porque o último script ficou pela metade. Não repita o erro.` },
      { t: 'query', q: 'Transferência completa de 750 da conta 5 (Elisa) para a conta 8 (Heitor), com os dois lançamentos em `transacoes` (`transferência enviada` na 5 e `transferência recebida` na 8, data `2026-12-27 15:30:00`, descrição `transferência #903`), numa transação e atualizando os saldos em ordem crescente de id.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo - 750 WHERE id = 5;
UPDATE contas SET saldo = saldo + 750 WHERE id = 8;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao) VALUES
  (5, 'transferência enviada', 750, '2026-12-27 15:30:00', 'transferência #903'),
  (8, 'transferência recebida', 750, '2026-12-27 15:30:00', 'transferência #903');
COMMIT;`,
        check: `BEGIN;
SELECT c.id, c.saldo, t.tipo, t.valor, t.data, t.descricao FROM contas c LEFT JOIN transacoes t ON t.conta_id = c.id AND t.id > 90 ORDER BY c.id, t.tipo;`,
        exp: 'Ordem crescente de id: primeiro a conta 5, depois a 8. A soma dos saldos do banco continua a mesma, que é uma boa verificação de consistência.' },
      { t: 'query', q: 'Derrete-cérebro: credite **juros de 0,5%** nas contas `poupança`, numa transação. Para cada uma, registre em `transacoes` um `depósito` com o valor dos juros (2 casas), data `2026-12-31 23:59:00`, descrição `juros dezembro`, e atualize o saldo. Cuidado com a ordem: os juros são sobre o saldo **de antes**.',
        db: 'banco',
        sol: `BEGIN;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao)
SELECT id, 'depósito', ROUND(saldo * 0.005, 2), '2026-12-31 23:59:00', 'juros dezembro'
FROM contas WHERE tipo = 'poupança';
UPDATE contas SET saldo = ROUND(saldo * 1.005, 2) WHERE tipo = 'poupança';
COMMIT;`,
        check: `BEGIN;
SELECT c.id, c.saldo, t.tipo, t.valor, t.data, t.descricao FROM contas c LEFT JOIN transacoes t ON t.conta_id = c.id AND t.id > 90 ORDER BY c.id;`,
        hint: 'Faça o INSERT ... SELECT primeiro, enquanto o saldo ainda é o antigo; depois o UPDATE.',
        exp: 'Se o UPDATE viesse antes, o INSERT calcularia os juros sobre o saldo já corrigido (na conta do Bruno, 60,30 em vez de 60; na da Elisa, 291,45 em vez de 290). A transação não muda a ordem dos comandos: quem escreve o script é que precisa pensar nela.' },
      { t: 'query', q: 'Lote com savepoints: numa transação, (1) deposite 500 na conta 6; savepoint `a`; (2) debite 1000 da conta 6; volte ao savepoint `a`, porque o débito deixaria a conta muito negativa; (3) debite 200 da conta 6; confirme.',
        db: 'banco',
        sol: `BEGIN;
UPDATE contas SET saldo = saldo + 500 WHERE id = 6;
SAVEPOINT a;
UPDATE contas SET saldo = saldo - 1000 WHERE id = 6;
ROLLBACK TO a;
UPDATE contas SET saldo = saldo - 200 WHERE id = 6;
COMMIT;`,
        check: `BEGIN;
SELECT id, saldo FROM contas ORDER BY id;`,
        exp: '-150 + 500 - 200 = 150. O passo (2) some com o ROLLBACK TO, mas o (1) e o (3) ficam.' },
      { t: 'mc', q: 'O relatório de fechamento faz vários SELECTs e precisa que todos vejam o banco no mesmo instante, mesmo com transferências acontecendo. Qual escolha atende, sem bloquear as transferências num banco com MVCC?',
        opts: ['Uma só transação em REPEATABLE READ', 'Cada SELECT em autocommit, em sequência', 'Uma só transação em READ UNCOMMITTED', 'Uma só transação em READ COMMITTED'], a: 0,
        exp: 'Com snapshot (REPEATABLE READ, ou também SERIALIZABLE), todos os SELECTs da transação leem a mesma foto. Em READ COMMITTED ou em autocommit, cada SELECT poderia ver um momento diferente, e READ UNCOMMITTED ainda veria dados não confirmados.' },
      { t: 'match', q: 'Ligue a anomalia ao nível mínimo (padrão SQL) que a evita.', pairs: [
        ['Leitura suja', 'READ COMMITTED'],
        ['Leitura não repetível', 'REPEATABLE READ'],
        ['Leitura fantasma', 'SERIALIZABLE'],
      ], exp: 'Cada nível acrescenta uma proteção. Mas evitar esses três fenômenos não basta para ser serializável: o snapshot evita os três e ainda permite o desvio de escrita. Na prática, implementações como a do PostgreSQL protegem mais do que o mínimo exigido.' },
      { t: 'mc', q: 'O app faz: lê o saldo (1000), calcula 1000 - 100 no código e grava `SET saldo = 900`. Dois caixas fazem isso ao mesmo tempo. Qual a correção mais simples?',
        opts: ['Gravar com UPDATE relativo: SET saldo = saldo - 100', 'Aumentar o timeout da conexão', 'Ler o saldo de novo logo antes de gravar 900', 'Criar um índice na coluna saldo'], a: 0,
        exp: 'O UPDATE relativo lê e grava de forma atômica dentro do banco, e os dois débitos acontecem. Reler antes de gravar só encurta a janela: os dois caixas ainda podem ler 1000. Para regras mais complexas, use FOR UPDATE ou versão otimista.' },
      { t: 'order', q: 'Ordene a transferência à prova de deadlock de 50 da conta 8 para a conta 4.',
        tokens: ['BEGIN;', 'UPDATE contas SET saldo = saldo + 50 WHERE id = 4;', 'UPDATE contas SET saldo = saldo - 50 WHERE id = 8;', 'COMMIT;'],
        exp: 'O id 4 é menor que o 8, então ele é travado primeiro, mesmo sendo a conta de destino.' },
      { t: 'predict', q: 'O que sai?', db: 'banco', code: `BEGIN;
INSERT INTO contas (id, titular, tipo, saldo) VALUES (9, 'Iara Lopes', 'corrente', 100);
SAVEPOINT x;
UPDATE contas SET saldo = saldo * 10 WHERE id = 9;
RELEASE x;
ROLLBACK;
SELECT COUNT(*) FROM contas WHERE id = 9;`,
        opts: ['0', '1', '1000', 'Erro: savepoint x não existe'], a: 0,
        exp: 'RELEASE só descarta o ponto de retorno; as mudanças continuam pendentes. O ROLLBACK final desfaz tudo, inclusive o INSERT da Iara.' },
      { t: 'fill', q: 'Complete para desistir da transação inteira.', code: `BEGIN;
DELETE FROM transacoes;   -- opa!
___;`, a: ['ROLLBACK', 'ROLLBACK TRANSACTION'],
        exp: 'Foi para isso que a transação foi aberta: o DELETE sem WHERE pode ser desfeito enquanto não houver COMMIT.' },
      { t: 'mc', q: 'No **2PL estrito**, nenhuma transação pega um lock novo depois de soltar algum, e os locks de escrita só são soltos no COMMIT. Se todas seguem essa regra (com locks também sobre intervalos), o que fica garantido?',
        opts: ['Que o resultado equivale a rodar as transações em série', 'Que nunca acontece deadlock, pois ninguém pega lock depois de soltar', 'Que leitores nunca esperam escritores, como no MVCC', 'Que cada transação termina mais rápido, porque espera menos'], a: 0,
        exp: 'Como ninguém solta um lock e depois pega outro, duas transações em conflito ficam sempre na mesma ordem relativa, e o escalonamento é serializável (para fantasmas, os locks precisam cobrir intervalos). O preço são esperas e deadlocks, que o 2PL não evita; e, nele, leitores esperam escritores, o oposto do MVCC.' },
      { t: 'mc', q: 'Por que transações longas (ex.: uma transação aberta enquanto o usuário preenche um formulário) são um problema?',
        opts: ['Seguram locks ou versões antigas por muito tempo e travam os outros', 'Não há problema: transações longas são até mais seguras', 'O banco faz COMMIT sozinho a cada minuto, então nada fica preso', 'Só atrapalham no SQLite; nos outros bancos não fazem diferença'], a: 0,
        exp: 'Locks mantidos por minutos causam filas e deadlocks; no PostgreSQL, uma transação antiga impede o VACUUM de limpar versões. Busque os dados, deixe o usuário pensar e só abra a transação na hora de gravar.' },
    ] },
  ]
}]);

window.FR = window.FR || {};
FR.units = (FR.units || []).concat([{
  id: 'u16', n: 16, title: 'Rumo ao trabalho',
  desc: 'Views, triggers, segurança, JSON, boas práticas, armadilhas de produção e a rotina de quem trabalha com dados.',
  color: 'mint', mood: 'inocente',
  lessons: [
    // ───────────────────────── u16l1 ─────────────────────────
    { id: 'u16l1', title: 'Views e triggers', db: 'loja', items: [
      { t: 'card', title: 'VIEW: uma consulta com nome permanente', md: `Uma **view** guarda a *consulta*, não os dados. Toda vez que você lê a view, a consulta roda de novo.

\`\`\`sql:loja
CREATE VIEW vw_itens_produto AS
SELECT i.pedido_id, pr.nome AS produto, i.quantidade, i.preco_unit
FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id;

SELECT * FROM vw_itens_produto WHERE pedido_id = 1;
\`\`\`

Para que servem: esconder JOINs repetidos, dar uma interface estável para relatórios e limitar o que cada usuário vê (só algumas colunas).

No SQLite, views são somente leitura (a não ser com triggers INSTEAD OF). **Views materializadas**, que guardam o resultado e são atualizadas com \`REFRESH\`, existem no PostgreSQL e no Oracle (o SQL Server tem as *indexed views*), mas não no SQLite.` },
      { t: 'card', title: 'TRIGGER: reagir a mudanças', md: `Um **trigger** roda automaticamente quando algo acontece numa tabela:

\`\`\`sql
CREATE TRIGGER trg_devolve_estoque
AFTER DELETE ON itens_pedido
FOR EACH ROW
BEGIN
  UPDATE produtos SET estoque = estoque + OLD.quantidade
  WHERE id = OLD.produto_id;
END;
\`\`\`

Quando um item de pedido é apagado, a quantidade dele volta ao estoque do produto.

- Momento: \`BEFORE\`, \`AFTER\` ou \`INSTEAD OF\` (em views).
- Evento: \`INSERT\`, \`UPDATE\` (ou \`UPDATE OF coluna\`), \`DELETE\`. Uma condição opcional vai em \`WHEN\`.
- \`NEW\` é a linha nova; \`OLD\`, a antiga. Num BEFORE, \`SELECT RAISE(ABORT, 'mensagem')\` cancela o comando.

Em outros bancos: o MySQL é parecido; no PostgreSQL o trigger chama uma *função*; no SQL Server ele roda uma vez por comando, com as tabelas \`inserted\` e \`deleted\`.

> Triggers são práticos, mas escondem lógica. Documente bem, senão alguém vai jurar que "já tava assim quando chegou".` },
      { t: 'query', q: 'Crie a view `vw_pedidos_cliente` com as colunas `pedido_id`, `data_pedido`, `status`, `cliente` (nome do cliente) e `estado`, juntando `pedidos` e `clientes`.',
        db: 'loja',
        sol: `CREATE VIEW vw_pedidos_cliente AS
SELECT p.id AS pedido_id, p.data_pedido, p.status, c.nome AS cliente, c.estado
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id;`,
        check: `SELECT pedido_id, data_pedido, status, cliente, estado FROM vw_pedidos_cliente ORDER BY pedido_id;`,
        exp: 'A conferência lê a view pelos nomes das colunas, então os apelidos (`AS pedido_id`, `AS cliente`) importam. Quem usa a view nem precisa saber que existe um JOIN.' },
      { t: 'query', q: 'A view `vw_receita_mensal (mes, receita)` já existe. Usando-a, liste os meses com receita acima de 5000. Colunas: `mes` e `receita` (2 casas), ordenado por mês.',
        show: [`SELECT mes, receita FROM vw_receita_mensal LIMIT 3`],
        db: 'loja',
        setup: `CREATE VIEW vw_receita_mensal AS
SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY mes;`,
        ordered: true,
        sol: `SELECT mes, ROUND(receita, 2) AS receita FROM vw_receita_mensal WHERE receita > 5000 ORDER BY mes;`,
        exp: 'Uma view se consulta como uma tabela, com WHERE, JOIN e ORDER BY. A lógica de "receita" fica num lugar só, igual para todos os relatórios.' },
      { t: 'mc', q: 'Você cria uma view e depois insere pedidos novos na tabela. O que a view mostra?',
        opts: ['Os pedidos novos também: a consulta roda a cada leitura', 'Só os pedidos que existiam quando ela foi criada', 'Nada de novo até alguém rodar REFRESH na view', 'Um erro: a view ficou desatualizada e precisa ser recriada'], a: 0,
        exp: 'View comum é só uma consulta guardada. O comportamento de "foto" é das views materializadas, que precisam de REFRESH.' },
      { t: 'query', q: 'A tabela `log_precos (produto_id, preco_antigo, preco_novo)` já existe. Crie o trigger `trg_log_preco` que, **depois** de um UPDATE do `preco` em `produtos`, grava uma linha no log, **só quando o preço realmente mudar**.',
        db: 'loja',
        setup: `CREATE TABLE log_precos (produto_id INTEGER, preco_antigo REAL, preco_novo REAL);`,
        sol: `CREATE TRIGGER trg_log_preco
AFTER UPDATE OF preco ON produtos
FOR EACH ROW
WHEN OLD.preco <> NEW.preco
BEGIN
  INSERT INTO log_precos (produto_id, preco_antigo, preco_novo) VALUES (OLD.id, OLD.preco, NEW.preco);
END;`,
        check: `UPDATE produtos SET preco = preco + 1 WHERE categoria_id = 8;
UPDATE produtos SET estoque = 0 WHERE id = 1;
UPDATE produtos SET preco = preco WHERE id = 2;
SELECT produto_id, preco_antigo, preco_novo FROM log_precos ORDER BY produto_id;`,
        hints: ['O trigger dispara depois de um UPDATE que tenha a coluna preco no SET. A condição "só quando mudar" compara o valor antigo com o novo.', 'Use `AFTER UPDATE OF preco ON produtos` e a cláusula `WHEN OLD.preco <> NEW.preco` antes do BEGIN.'],
        exp: 'A conferência reajusta a Papelaria (4 linhas no log), mexe só no estoque de um produto e "atualiza" outro com o mesmo preço; esses dois não podem aparecer no log.' },
      { t: 'predict', q: 'Qual é o estoque final do produto 1?', db: 'loja', show: [`SELECT id, nome, estoque FROM produtos WHERE id = 1`], code: `CREATE TRIGGER trg_baixa AFTER INSERT ON itens_pedido
BEGIN
  UPDATE produtos SET estoque = estoque - NEW.quantidade WHERE id = NEW.produto_id;
END;
INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unit) VALUES (120, 1, 4, 35.75);
SELECT estoque FROM produtos WHERE id = 1;`,
        opts: ['56', '60', '64', '4'], a: 0,
        exp: 'O produto 1 tinha 60 unidades. O trigger roda a cada item inserido e subtrai a quantidade: 60 - 4 = 56. No SQLite, FOR EACH ROW é o padrão (e o único modo).' },
      { t: 'fill', q: 'Complete para usar a quantidade da linha que acabou de ser inserida.', code: `CREATE TRIGGER trg_baixa AFTER INSERT ON itens_pedido
BEGIN
  UPDATE produtos SET estoque = estoque - ___.quantidade WHERE id = NEW.produto_id;
END;`, a: ['NEW'],
        exp: 'Num trigger de INSERT só existe NEW; num de DELETE, só OLD; num de UPDATE, os dois.' },
      { t: 'query', q: 'Crie o trigger `trg_baixa_estoque`: depois de cada INSERT em `itens_pedido`, ele subtrai a `quantidade` do `estoque` do produto correspondente.',
        db: 'loja',
        sol: `CREATE TRIGGER trg_baixa_estoque
AFTER INSERT ON itens_pedido
FOR EACH ROW
BEGIN
  UPDATE produtos SET estoque = estoque - NEW.quantidade WHERE id = NEW.produto_id;
END;`,
        hints: ['O trigger é disparado por `itens_pedido` (AFTER INSERT ON itens_pedido), mas o comando entre BEGIN e END atualiza `produtos`.', 'Dentro do trigger, `NEW.quantidade` e `NEW.produto_id` são os valores da linha que acabou de entrar em itens_pedido.'],
        check: `INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unit) VALUES (120, 1, 2, 35.75), (120, 6, 1, 368.71);
SELECT id, estoque FROM produtos WHERE id IN (1, 6) ORDER BY id;`,
        exp: 'O INSERT da conferência tem duas linhas, e o trigger roda uma vez para cada: o produto 1 vai de 60 a 58 e o 6, de 60 a 59.' },
      { t: 'mc', q: 'Qual é o uso mais adequado de um trigger BEFORE INSERT com `RAISE(ABORT, ...)`?',
        opts: ['Recusar dados por uma regra que depende de outra tabela', 'Acelerar SELECTs, porque o trigger deixa o resultado pré-calculado', 'Criar índices automaticamente quando a tabela cresce', 'Recusar qualquer INSERT feito fora de uma transação'], a: 0,
        exp: 'CHECK só olha a própria linha. Uma regra como "não vender produto inativo" precisa consultar outra tabela, e um trigger BEFORE pode fazer isso e abortar o comando.' },
      { t: 'order', q: 'Monte o esqueleto de um trigger no SQLite.',
        tokens: ['CREATE TRIGGER trg_exemplo', 'AFTER DELETE ON pedidos', 'FOR EACH ROW', 'BEGIN', 'INSERT INTO log VALUES (OLD.id);', 'END;'],
        extra: ['NEW.id', 'RETURNING'],
        exp: 'Nome, momento e evento, FOR EACH ROW (opcional no SQLite), e o corpo entre BEGIN e END. Num DELETE, a linha apagada é OLD.' },
    ] },

    // ───────────────────────── u16l2 ─────────────────────────
    { id: 'u16l2', title: 'Segurança: permissões e SQL injection', db: 'loja', items: [
      { t: 'card', title: 'Quem pode o quê', md: `Bancos cliente-servidor (PostgreSQL, MySQL, SQL Server, Oracle) têm usuários e **papéis** (*roles*):

\`\`\`sql
CREATE ROLE analista;
GRANT SELECT ON pedidos, clientes TO analista;
GRANT analista TO maria;
REVOKE SELECT ON clientes FROM analista;
\`\`\`

Princípio do **menor privilégio**: cada usuário ou aplicação recebe só o que precisa. O app de relatórios não precisa de DELETE; o analista não precisa de DROP.

Para esconder colunas sensíveis, dê acesso a uma **view** sem elas, e não à tabela. O PostgreSQL tem ainda *row-level security* (políticas por linha).

O **SQLite não tem usuários nem GRANT**: quem abre o arquivo tem acesso total. A proteção é a permissão do arquivo e o próprio app.` },
      { t: 'card', title: 'SQL injection', md: `O erro: montar o SQL **colando** o que o usuário digitou.

\`\`\`
sql = "SELECT * FROM clientes WHERE email = '" + entrada + "'"
\`\`\`

Se alguém digitar \`' OR '1'='1\`, a consulta vira:

\`\`\`sql
SELECT * FROM clientes WHERE email = '' OR '1'='1'
\`\`\`

e devolve **todos** os clientes. Com \`'; DROP TABLE clientes; --\` pode ser pior.

A defesa é a **consulta parametrizada**: o SQL vai com marcadores (\`?\`, \`$1\`, \`:email\`, conforme o driver) e os valores seguem separados, sem nunca virar código.

Nomes de tabela e coluna (ex.: o campo do ORDER BY) não podem ser parâmetros: valide-os contra uma **lista de permitidos**.

> A Frida não aceita petisco de estranho. Seu banco também não deveria aceitar SQL de estranho.` },
      { t: 'predict', q: 'A tabela `clientes` tem 40 linhas. Um app montou o SQL colando a entrada `\' OR \'1\'=\'1`. Quantas linhas a consulta conta?', db: 'loja', code: `SELECT COUNT(*) FROM clientes WHERE email = '' OR '1'='1';`,
        opts: ['40', '0', '1', 'Erro de sintaxe'], a: 0,
        exp: "`'1'='1'` é sempre verdadeiro, e o OR faz a condição valer para todas as linhas: os 40 clientes vazam." },
      { t: 'mc', q: 'Qual é a defesa correta contra SQL injection?',
        opts: ['Consultas parametrizadas, com os valores enviados separados do SQL', 'Trocar aspas simples por aspas duplas na entrada do usuário', 'Esconder as mensagens de erro para o atacante não aprender nada', 'Remover espaços e a palavra OR do texto digitado'], a: 0,
        exp: 'Escapar à mão é frágil e esquecido com facilidade. Com parâmetros, o valor nunca vira parte do código SQL.' },
      { t: 'predict', q: 'Outra injeção, agora com comentário. A tabela `produtos` tem 40 linhas, 38 delas ativas. Quantas linhas a consulta conta?', db: 'loja', code: `SELECT COUNT(*) FROM produtos WHERE id = 1 OR 1=1 -- AND ativo = 1;`,
        opts: ['40', '1', '38', 'Erro'], a: 0,
        exp: 'O `--` transforma o resto da linha em comentário, então o filtro `AND ativo = 1` some, e o `OR 1=1` libera tudo. Até os produtos inativos aparecem.' },
      { t: 'fill', q: 'Complete o comando (PostgreSQL).', code: `GRANT SELECT ___ clientes TO analista;`, a: ['ON'],
        exp: 'GRANT privilégio ON objeto TO papel. O inverso é REVOKE privilégio ON objeto FROM papel.' },
      { t: 'query', q: 'Crie a view `vw_clientes_publico` com `id`, `nome`, `cidade` e `estado` dos clientes, **sem o e-mail**, para ser compartilhada com o time de marketing.',
        db: 'loja',
        sol: `CREATE VIEW vw_clientes_publico AS SELECT id, nome, cidade, estado FROM clientes;`,
        check: `SELECT * FROM vw_clientes_publico ORDER BY id;`,
        exp: 'Num banco com permissões, você daria `GRANT SELECT ON vw_clientes_publico` ao marketing e nenhum acesso à tabela `clientes`. A conferência usa `SELECT *`, então colunas a mais (como o e-mail) fazem a resposta ser recusada.' },
      { t: 'query', q: 'O time de São Paulo só pode ver pedidos de clientes de SP. Crie a view `vw_pedidos_sp` com `id`, `data_pedido` e `status` dos pedidos cujos clientes são do estado `SP`.',
        db: 'loja',
        sol: `CREATE VIEW vw_pedidos_sp AS
SELECT p.id, p.data_pedido, p.status
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
WHERE c.estado = 'SP';`,
        alt: [`CREATE VIEW vw_pedidos_sp AS SELECT id, data_pedido, status FROM pedidos WHERE cliente_id IN (SELECT id FROM clientes WHERE estado = 'SP');`],
        check: `SELECT * FROM vw_pedidos_sp ORDER BY id;`,
        exp: 'Uma view que filtra linhas é a forma mais simples de restringir o que um grupo enxerga. No PostgreSQL, *row-level security* faz isso direto na tabela, com políticas por usuário.' },
      { t: 'query', q: 'O suporte precisa confirmar o e-mail do cliente por telefone, mas sem ver o endereço inteiro (LGPD). Crie a view `vw_clientes_suporte` com `id`, `nome` e `email_mascarado`: as 3 primeiras letras do e-mail, depois `***` e depois tudo a partir do `@` (ex.: `ali***@exemplo.com`). Quem não tem e-mail fica com NULL.',
        db: 'loja',
        sol: `CREATE VIEW vw_clientes_suporte AS
SELECT id, nome,
       substr(email, 1, 3) || '***' || substr(email, instr(email, '@')) AS email_mascarado
FROM clientes;`,
        check: `SELECT * FROM vw_clientes_suporte ORDER BY id;`,
        hint: "instr(email, '@') diz em que posição está o @, e substr(email, essa posição) devolve dali até o fim. Junte as partes com ||.",
        exp: 'Com `GRANT SELECT` só nessa view, o suporte trabalha sem nunca ver o e-mail completo. Os 3 clientes sem e-mail já saem com NULL, porque qualquer `||` com NULL dá NULL; aqui isso é exatamente o que se quer.' },
      { t: 'mc', q: 'O usuário escolhe por qual coluna ordenar a lista. Como montar o ORDER BY com segurança?',
        opts: ['Aceitar só colunas de uma lista permitida e então montar o SQL', 'Passar o nome da coluna como parâmetro ?, igual a um valor', 'Colar o texto do usuário entre aspas duplas no ORDER BY', 'Usar ORDER BY RANDOM() para não depender da escolha'], a: 0,
        exp: 'Parâmetros substituem valores, não identificadores. Para nomes de coluna, a saída é uma lista de permitidos (ex.: só "nome", "cidade" ou "data_cadastro").' },
      { t: 'mc', q: 'Por que o app web não deve se conectar ao banco com o usuário administrador?',
        opts: ['Uma falha, como injeção, daria ao atacante poder total', 'Conexões de administrador são mais lentas para SELECT', 'Administradores não podem fazer INSERT nem UPDATE', 'Não há problema, desde que a senha seja forte'], a: 0,
        exp: 'Menor privilégio limita o estrago. Um usuário que só pode fazer SELECT, INSERT e UPDATE em algumas tabelas não consegue executar um DROP TABLE.' },
      { t: 'fill', q: 'Complete a consulta parametrizada (marcador posicional usado por SQLite, MySQL e JDBC).', code: `SELECT id, nome FROM clientes WHERE email = ___;`, a: ['?', '?1'],
        exp: 'Cada driver tem seu estilo: `?` (SQLite, MySQL, JDBC), `$1` (PostgreSQL nativo), `:email` (nomeado no SQLite, Oracle e muitas bibliotecas), `@email` (SQL Server).' },
    ] },

    // ───────────────────────── u16l3 ─────────────────────────
    { id: 'u16l3', title: 'JSON no banco', db: 'gatos', items: [
      { t: 'card', title: 'Lendo JSON', md: `Muitos sistemas guardam JSON numa coluna de texto (eventos, configurações, respostas de APIs). O SQLite o lê com funções próprias:

\`\`\`sql:gatos
SELECT json_extract('{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}', '$.peso') AS peso,
       '{"tipo": "pesagem"}' ->> '$.tipo' AS tipo,
       '{"tags": ["rotina", "casa"]}' -> '$.tags[0]' AS primeira_tag_json;
\`\`\`

- O caminho começa em \`$\`; \`.campo\` entra num objeto e \`[0]\` num array. A forma curta \`dados ->> 'tipo'\` equivale a \`dados ->> '$.tipo'\`.
- \`->>\` devolve um valor SQL (texto, número); \`->\` devolve **JSON** (o texto vem com aspas).
- \`json_valid(texto)\` diz se o texto é JSON válido.

Em outros bancos, cuidado:

- **PostgreSQL** (\`json\`/\`jsonb\`): \`->\` e \`->>\` recebem só a **chave** ou a posição (\`dados -> 'tags' ->> 0\`); \`'$.tipo'\` seria lido como o nome de uma chave e daria NULL. Caminhos usam \`#>>\` (\`dados #>> '{tags,0}'\`). E lá o \`->>\` devolve **sempre texto**.
- **MySQL**: \`->\` e \`->>\` com caminhos \`$\`, como no SQLite.
- **SQL Server e Oracle**: \`JSON_VALUE\` e \`JSON_QUERY\`.` },
      { t: 'card', title: 'Expandindo e montando JSON', md: `\`json_each\` é uma *função de tabela*: transforma um array (ou objeto) em linhas.

\`\`\`sql:gatos
SELECT value AS tag
FROM json_each('["rotina", "casa", "vet"]');
\`\`\`

Usada com uma tabela, ela vai no FROM, ao lado dela, e recebe a coluna e o caminho do array: \`FROM pedidos_app p, json_each(p.payload, '$.itens') j\`. Cada elemento sai na coluna \`value\`.

Para **montar** JSON:

- \`json_object('nome', nome, 'cor', cor)\` cria um objeto;
- \`json_group_array(x)\` agrega valores num array (no SQLite, aceita \`ORDER BY\` dentro: \`json_group_array(nome ORDER BY nascimento)\`);
- \`json_set(doc, '$.campo', valor)\` altera ou acrescenta um campo.

> JSON é ótimo para dados flexíveis. Mas se você filtra e junta por um campo o tempo todo, ele merece virar coluna.` },
      { t: 'query', q: 'A tabela `eventos (id, gato_id, dados)` guarda JSON. Liste `id`, `tipo` (campo `tipo`) e `peso` (campo `peso`) de todos os eventos.',
        show: [`SELECT id, gato_id, dados FROM eventos`],
        db: 'gatos',
        setup: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, gato_id INTEGER, dados TEXT);
INSERT INTO eventos VALUES
(1, 1, '{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}'),
(2, 1, '{"tipo": "travessura", "objeto": "vaso", "tags": ["sala", "vaso", "de novo"]}'),
(3, 4, '{"tipo": "pesagem", "peso": 3.8, "tags": ["rotina"]}'),
(4, 25, '{"tipo": "vacina", "vacina": "V4", "tags": ["vet", "rotina"]}'),
(5, 1, '{"tipo": "pesagem", "peso": 4.4, "tags": []}');`,
        sol: `SELECT id, json_extract(dados, '$.tipo') AS tipo, json_extract(dados, '$.peso') AS peso FROM eventos;`,
        alt: [`SELECT id, dados ->> '$.tipo', dados ->> '$.peso' FROM eventos;`],
        exp: 'Eventos sem o campo `peso` devolvem NULL, sem erro. `json_extract` e `->>` dão o mesmo resultado para valores simples.' },
      { t: 'predict', q: 'Qual a diferença entre as duas colunas?', db: 'gatos', code: `SELECT '{"nome": "Frida"}' -> '$.nome' AS a,
       '{"nome": "Frida"}' ->> '$.nome' AS b;`,
        opts: ['a = "Frida" e b = Frida', 'As duas são Frida, sem aspas', 'a = Frida e b = "Frida"', 'As duas são "Frida", com aspas'], a: 0,
        exp: '`->` devolve a representação JSON do valor (um texto JSON com aspas); `->>` devolve o valor SQL. Para comparar com um texto, use `->>`.' },
      { t: 'query', q: 'Usando `json_each`, liste uma linha por tag de cada evento. Colunas: `id` do evento e `tag`.',
        show: [`SELECT id, dados FROM eventos`],
        db: 'gatos',
        setup: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, gato_id INTEGER, dados TEXT);
INSERT INTO eventos VALUES
(1, 1, '{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}'),
(2, 1, '{"tipo": "travessura", "objeto": "vaso", "tags": ["sala", "vaso", "de novo"]}'),
(3, 4, '{"tipo": "pesagem", "peso": 3.8, "tags": ["rotina"]}'),
(4, 25, '{"tipo": "vacina", "vacina": "V4", "tags": ["vet", "rotina"]}'),
(5, 1, '{"tipo": "pesagem", "peso": 4.4, "tags": []}');`,
        sol: `SELECT e.id, t.value AS tag FROM eventos e, json_each(e.dados, '$.tags') t;`,
        alt: [`SELECT e.id, t.value FROM eventos e JOIN json_each(e.dados, '$.tags') t;`],
        hint: 'json_each(e.dados, \'$.tags\') vai no FROM, ao lado da tabela, e devolve uma coluna value.',
        exp: 'São 8 linhas. O evento 5 tem array vazio e não gera nenhuma, como num INNER JOIN. Isso é o JSON sendo trazido para a 1FN na hora da consulta.' },
      { t: 'query', q: 'Conte quantas vezes cada tag aparece. Colunas: `tag` e `vezes`, da mais frequente para a menos; empates por tag.',
        show: [`SELECT id, dados FROM eventos`],
        db: 'gatos',
        setup: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, gato_id INTEGER, dados TEXT);
INSERT INTO eventos VALUES
(1, 1, '{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}'),
(2, 1, '{"tipo": "travessura", "objeto": "vaso", "tags": ["sala", "vaso", "de novo"]}'),
(3, 4, '{"tipo": "pesagem", "peso": 3.8, "tags": ["rotina"]}'),
(4, 25, '{"tipo": "vacina", "vacina": "V4", "tags": ["vet", "rotina"]}'),
(5, 1, '{"tipo": "pesagem", "peso": 4.4, "tags": []}');`,
        ordered: true,
        sol: `SELECT t.value AS tag, COUNT(*) AS vezes
FROM eventos e, json_each(e.dados, '$.tags') t
GROUP BY t.value
ORDER BY vezes DESC, tag;`,
        exp: 'Depois de expandido com json_each, o JSON vira linhas comuns e aceita GROUP BY. "rotina" aparece 3 vezes.' },
      { t: 'query', q: 'Gere um JSON por gato preto, no formato `{"nome": ..., "peso": ...}`, usando `json_object`. Uma coluna: `doc`.',
        db: 'gatos',
        sol: `SELECT json_object('nome', nome, 'peso', peso_kg) AS doc FROM gatos WHERE cor = 'preta';`,
        exp: 'APIs adoram JSON; montá-lo no banco evita um laço no código. A ordem das chaves segue a ordem dos argumentos.' },
      { t: 'query', q: 'Para o tutor 1 (Guilherme e Giovana), monte um array JSON com os nomes dos gatos deles em ordem alfabética. Colunas: `tutor_id` e `gatos`.',
        db: 'gatos',
        sol: `SELECT tutor_id, json_group_array(nome ORDER BY nome) AS gatos FROM gatos WHERE tutor_id = 1 GROUP BY tutor_id;`,
        alt: [`SELECT 1, json_group_array(nome) FROM (SELECT nome FROM gatos WHERE tutor_id = 1 ORDER BY nome);`],
        exp: 'O resultado é `["Frida","Lola","Luna"]`. Sem o ORDER BY dentro do agregado, a ordem dos elementos não seria garantida.' },
      { t: 'fill', q: 'Complete para obter o valor do campo como texto SQL (sem aspas de JSON).',
        setup: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, gato_id INTEGER, dados TEXT);
INSERT INTO eventos VALUES
(1, 1, '{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}'),
(2, 1, '{"tipo": "travessura", "objeto": "vaso", "tags": ["sala", "vaso", "de novo"]}'),
(3, 4, '{"tipo": "pesagem", "peso": 3.8, "tags": ["rotina"]}'),
(4, 25, '{"tipo": "vacina", "vacina": "V4", "tags": ["vet", "rotina"]}'),
(5, 1, '{"tipo": "pesagem", "peso": 4.4, "tags": []}');`,
        code: `SELECT dados ___ '$.tipo' FROM eventos;`, a: ['->>'],
        exp: 'Mnemônico: a seta com duas pontas "tira" o valor do JSON. A de uma ponta só continua devolvendo JSON.' },
      { t: 'query', q: 'Marque os eventos de pesagem como verificados: acrescente ao JSON deles o campo `verificado` com valor 1, usando `json_set`.',
        show: [`SELECT id, dados FROM eventos`],
        db: 'gatos',
        setup: `CREATE TABLE eventos (id INTEGER PRIMARY KEY, gato_id INTEGER, dados TEXT);
INSERT INTO eventos VALUES
(1, 1, '{"tipo": "pesagem", "peso": 4.3, "tags": ["rotina", "casa"]}'),
(2, 1, '{"tipo": "travessura", "objeto": "vaso", "tags": ["sala", "vaso", "de novo"]}'),
(3, 4, '{"tipo": "pesagem", "peso": 3.8, "tags": ["rotina"]}'),
(4, 25, '{"tipo": "vacina", "vacina": "V4", "tags": ["vet", "rotina"]}'),
(5, 1, '{"tipo": "pesagem", "peso": 4.4, "tags": []}');`,
        sol: `UPDATE eventos SET dados = json_set(dados, '$.verificado', 1) WHERE dados ->> '$.tipo' = 'pesagem';`,
        alt: [`UPDATE eventos SET dados = json_set(dados, '$.verificado', 1) WHERE json_extract(dados, '$.tipo') = 'pesagem';`],
        check: `SELECT id, dados ->> '$.verificado', dados ->> '$.peso' FROM eventos ORDER BY id;`,
        exp: 'json_set devolve o documento alterado; o UPDATE grava de volta. Os eventos 1, 3 e 5 ganham `verificado: 1`; os outros continuam sem o campo (NULL).' },
      { t: 'mc', q: 'Quando é melhor transformar um campo do JSON em coluna de verdade?',
        opts: ['Quando todo registro o tem e ele vive em filtros e JOINs', 'Nunca: JSON é sempre mais flexível que coluna', 'Quando o campo aparece em só 1% dos registros', 'Quando o JSON inteiro tem poucos campos e é pequeno'], a: 0,
        exp: 'Colunas têm tipo, restrições e índices simples. Uma saída intermediária é a coluna gerada: `tipo TEXT AS (dados ->> \'$.tipo\')`, que pode ser indexada.' },
    ] },

    // ───────────────────────── u16l4 ─────────────────────────
    { id: 'u16l4', title: 'Boas práticas e armadilhas de produção', db: 'loja', items: [
      { t: 'card', title: 'SQL que os colegas agradecem', md: `\`\`\`sql
-- Receita por estado em 2026 (pedidos não cancelados)
WITH itens_2026 AS (
  SELECT p.cliente_id, i.quantidade * i.preco_unit AS valor
  FROM pedidos AS p
  JOIN itens_pedido AS i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
    AND p.data_pedido >= '2026-01-01'
)
SELECT c.estado, ROUND(SUM(x.valor), 2) AS receita
FROM itens_2026 AS x
JOIN clientes AS c ON c.id = x.cliente_id
GROUP BY c.estado
ORDER BY receita DESC;
\`\`\`

- palavras-chave em maiúsculas e uma cláusula por linha;
- apelidos que significam algo, e \`JOIN ... ON\` explícito (nada de vírgula com WHERE);
- colunas listadas em vez de \`SELECT *\`; nomes em \`snake_case\`;
- um comentário dizendo **o que** a consulta responde;
- CTEs para etapas, em vez de subconsultas aninhadas.` },
      { t: 'card', title: 'As armadilhas que mais derrubam', md: `- **NULL**: \`= NULL\` nunca é verdadeiro; \`NOT IN\` com NULL não devolve nada; \`'a' || NULL\` dá NULL (exceto no Oracle, onde \`''\` é NULL e o \`||\` trata NULL como texto vazio); \`AVG\` ignora NULLs.
- **Dinheiro em ponto flutuante**: \`0.1 + 0.2\` não é exatamente \`0.3\`. Use DECIMAL/NUMERIC ou centavos em INTEGER.
- **Fuso horário**: guarde em UTC e converta na exibição. No SQLite, \`datetime('now')\` é UTC; \`'localtime'\` converte. No PostgreSQL, prefira \`timestamptz\`.
- **Divisão inteira**: \`7 / 2\` dá 3 em SQLite, PostgreSQL e SQL Server.
- **UPDATE/DELETE sem WHERE**: SELECT antes, transação, backup.
- **Ordem não garantida**: sem ORDER BY, nenhuma ordem é prometida.

> A Frida derruba vasos. Você não precisa derrubar a produção.` },
      { t: 'card', title: 'Lendo um esquema desconhecido', md: `Primeiro dia num projeto novo? Antes de escrever consultas:

1. **Liste as tabelas** e quantas linhas cada uma tem.
2. **Veja as colunas e tipos** de cada uma.
3. **Ache as chaves**: primárias, estrangeiras e UNIQUE revelam como as tabelas se ligam.
4. **Olhe amostras** (\`LIMIT 5\`) e procure NULLs e valores estranhos.

| Banco | Tabelas | Colunas |
|---|---|---|
| SQLite | \`SELECT name FROM sqlite_master WHERE type = 'table'\` | \`PRAGMA table_info(t)\` |
| PostgreSQL | \`\\dt\` | \`\\d t\` ou \`information_schema.columns\` |
| MySQL | \`SHOW TABLES\` | \`DESCRIBE t\` |
| SQL Server | \`INFORMATION_SCHEMA.TABLES\` | \`sp_help 't'\` |
| Oracle | \`USER_TABLES\` | \`DESC t\` (no SQL*Plus) |` },
      { t: 'predict', q: 'O que sai?', db: 'loja', code: `SELECT 0.1 + 0.2 = 0.3 AS igual;`,
        opts: ['0', '1', 'NULL', 'Erro'], a: 0,
        exp: 'Em ponto flutuante binário, 0.1 + 0.2 vale 0.30000000000000004. Comparar dinheiro com `=` em REAL é pedir problema.' },
      { t: 'predict', q: 'E este?', db: 'loja', code: `SELECT 'Cliente: ' || NULL AS rotulo;`,
        opts: ['NULL', "'Cliente: '", "'Cliente: NULL'", 'Erro'], a: 0,
        exp: 'Concatenar com `||` e NULL dá NULL no SQLite e no PostgreSQL (e com `+` no SQL Server). Use COALESCE(col, \'\'). No MySQL, CONCAT com NULL também dá NULL. O Oracle é a exceção: lá o `||` trata NULL como texto vazio e devolve \'Cliente: \'.' },
      { t: 'query', q: 'Explore o esquema da loja: liste cada tabela e o número de colunas dela. Colunas: `tabela` e `colunas`, em ordem alfabética de tabela.',
        db: 'loja', ordered: true,
        sol: `SELECT m.name AS tabela, COUNT(*) AS colunas
FROM sqlite_master m, pragma_table_info(m.name) c
WHERE m.type = 'table'
GROUP BY m.name
ORDER BY m.name;`,
        hint: 'pragma_table_info(nome) pode ser usada como tabela no FROM, recebendo o nome de cada tabela de sqlite_master.',
        exp: 'Combinar `sqlite_master` com `pragma_table_info` dá um mini-catálogo. Em PostgreSQL ou MySQL, o equivalente seria consultar `information_schema.columns`.' },
      { t: 'query', q: 'Descubra como as tabelas da loja se ligam: liste todas as chaves estrangeiras. Colunas: `tabela`, `coluna` e `referencia` (no formato `tabela_pai.coluna_pai`), ordenado por tabela e coluna.',
        db: 'loja', ordered: true,
        sol: `SELECT m.name AS tabela, f."from" AS coluna, f."table" || '.' || f."to" AS referencia
FROM sqlite_master m, pragma_foreign_key_list(m.name) f
WHERE m.type = 'table'
ORDER BY tabela, coluna;`,
        hints: ['Junte sqlite_master com pragma_foreign_key_list(m.name) no FROM, como no exercício anterior. As colunas "table", "from" e "to" (entre aspas duplas, porque são palavras reservadas) dão a tabela pai, a coluna filha e a coluna pai.', 'A coluna filha é `f."from"`; a referência junta a tabela pai e a coluna pai com `||`: `f."table" || \'.\' || f."to"`. Filtre `m.type = \'table\'`.'],
        exp: 'Cinco ligações: produtos → categorias, pedidos → clientes, itens_pedido → pedidos e produtos, pagamentos → pedidos. Com isso dá para desenhar o diagrama da loja em dois minutos.' },
      { t: 'predict', q: 'O servidor guarda em UTC, e o cliente está em Brasília (UTC−3, sem horário de verão). O que mostrar?', db: 'loja', code: `SELECT datetime('2026-12-27 15:00:00', '-3 hours') AS horario_local;`,
        opts: ['2026-12-27 12:00:00', '2026-12-27 18:00:00', '2026-12-27 15:00:00', '2026-12-28 00:00:00'], a: 0,
        exp: 'UTC 15h equivale a 12h em Brasília. Guardar tudo em UTC e converter só na exibição evita confusão quando há usuários em vários fusos.' },
      { t: 'query', q: 'Some os pagamentos da loja de forma segura para dinheiro: converta cada `valor` para **centavos inteiros** antes de somar. Uma coluna: `total_centavos`.',
        db: 'loja',
        sol: `SELECT SUM(CAST(ROUND(valor * 100) AS INTEGER)) AS total_centavos FROM pagamentos;`,
        exp: 'Inteiros não acumulam erro de arredondamento. O ROUND antes do CAST é essencial: 0.29 * 100 dá 28.999999999999996, e o CAST sozinho cortaria para 28.' },
      { t: 'query', q: 'Quantos clientes **não** têm e-mail? Uma coluna: `sem_email`.',
        db: 'loja',
        sol: `SELECT COUNT(*) AS sem_email FROM clientes WHERE email IS NULL;`,
        alt: [`SELECT COUNT(*) - COUNT(email) FROM clientes;`, `SELECT SUM(email IS NULL) FROM clientes;`],
        exp: 'São 3. `WHERE email = NULL` daria 0, a armadilha mais clássica. `COUNT(*) - COUNT(email)` também funciona, porque COUNT(coluna) ignora NULLs.' },
      { t: 'match', q: 'Ligue a armadilha à correção.', pairs: [
        ['WHERE email = NULL', 'WHERE email IS NULL'],
        ['Dinheiro em REAL/FLOAT', 'DECIMAL ou centavos em INTEGER'],
        ['Horário local gravado sem fuso', 'Guardar em UTC e converter ao exibir'],
        ['total / quantidade com inteiros', '1.0 * total / quantidade (ou CAST)'],
        ['NOT IN (subconsulta com NULL)', 'NOT EXISTS'],
      ], exp: 'Essas cinco aparecem em quase toda revisão de código SQL. Agora você já sabe evitá-las.' },
    ] },

    // ───────────────────────── u16l5 ─────────────────────────
    { id: 'u16l5', title: 'Chefão final: seu primeiro dia', db: 'loja', items: [
      { t: 'card', title: 'A rotina de quem trabalha com dados', md: `Um dia típico de analista ou engenheiro de dados:

1. **Entender a pergunta**: o que exatamente se quer saber? Qual período? Cancelados contam?
2. **Explorar** o esquema e os dados (catálogo, amostras, contagens).
3. **Validar a qualidade**: NULLs, duplicatas, órfãos, valores impossíveis.
4. **Escrever** a consulta em etapas (CTEs), conferindo cada uma.
5. **Checar a sanidade**: os totais batem com outra fonte? O número faz sentido?
6. **Entregar e automatizar**: view, tarefa agendada, painel; mudanças de esquema viram *migrações* versionadas e revisadas.

> Último chefão. A Frida acordou, esticou as patas e está observando. Mostre que você já pode encarar o trabalho.` },
      { t: 'query', q: 'Relatório de qualidade de dados da loja, numa linha só. Colunas: `clientes_sem_email`, `clientes_sem_pedido`, `produtos_ativos_sem_estoque` e `pedidos_pagos_sem_pagamento` (status `pago`, `enviado` ou `entregue` sem nenhuma linha em `pagamentos`).',
        db: 'loja',
        sol: `SELECT
  (SELECT COUNT(*) FROM clientes WHERE email IS NULL) AS clientes_sem_email,
  (SELECT COUNT(*) FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)) AS clientes_sem_pedido,
  (SELECT COUNT(*) FROM produtos WHERE ativo = 1 AND estoque = 0) AS produtos_ativos_sem_estoque,
  (SELECT COUNT(*) FROM pedidos p WHERE p.status IN ('pago', 'enviado', 'entregue')
     AND NOT EXISTS (SELECT 1 FROM pagamentos g WHERE g.pedido_id = p.id)) AS pedidos_pagos_sem_pagamento;`,
        exp: 'Subconsultas escalares lado a lado montam um painel de saúde: 3, 3, 6 e 0. Rodar algo assim antes de uma análise evita surpresas.' },
      { t: 'query', q: 'KPI mensal de 2026: para cada mês, `mes` (AAAA-MM), `pedidos` (não cancelados), `ticket_medio` (receita ÷ pedidos, 1 casa) e `variacao_pct` (variação % do ticket em relação ao mês anterior, 1 casa; NULL em janeiro), ordenado por mês.',
        db: 'loja', ordered: true,
        sol: `WITH por_pedido AS (
  SELECT p.id, strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS valor
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado' AND p.data_pedido >= '2026-01-01' AND p.data_pedido < '2027-01-01'
  GROUP BY p.id, mes
),
mensal AS (
  SELECT mes, COUNT(*) AS pedidos, SUM(valor) / COUNT(*) AS ticket
  FROM por_pedido GROUP BY mes
)
SELECT mes, pedidos, ROUND(ticket, 1) AS ticket_medio,
       ROUND(100.0 * (ticket - LAG(ticket) OVER (ORDER BY mes)) / LAG(ticket) OVER (ORDER BY mes), 1) AS variacao_pct
FROM mensal
ORDER BY mes;`,
        alt: [`WITH m AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, COUNT(DISTINCT p.id) AS pedidos,
         ROUND(SUM(i.quantidade * i.preco_unit) / COUNT(DISTINCT p.id), 1) AS ticket
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado' AND p.data_pedido LIKE '2026-%'
  GROUP BY mes
)
SELECT mes, pedidos, ticket, ROUND(100.0 * (ticket - LAG(ticket) OVER (ORDER BY mes)) / LAG(ticket) OVER (ORDER BY mes), 1)
FROM m ORDER BY mes;`],
        hint: 'Etapa 1: valor por pedido. Etapa 2: pedidos e ticket por mês. Etapa 3: LAG para comparar com o mês anterior.',
        exp: 'CTEs + agregação + janela: o combo do dia a dia. Calcular o valor por pedido primeiro evita que pedidos com muitos itens pesem mais na contagem.' },
      { t: 'query', q: 'Automatize o relatório: crie a view `vw_top_clientes` com `cliente` (nome) e `total` (soma de `quantidade * preco_unit` de pedidos não cancelados, 2 casas) dos clientes que já compraram.',
        db: 'loja',
        sol: `CREATE VIEW vw_top_clientes AS
SELECT c.nome AS cliente, ROUND(SUM(i.quantidade * i.preco_unit), 2) AS total
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY c.id, c.nome;`,
        check: `SELECT cliente, total FROM vw_top_clientes ORDER BY total DESC, cliente LIMIT 5;`,
        exp: 'A conferência consulta a view como faria o painel: os 5 maiores. Quem vem depois não precisa reescrever os JOINs.' },
      { t: 'query', q: 'Uma API pede os 3 clientes que mais gastaram (pedidos não cancelados) como **um único array JSON** de objetos `{"cliente": ..., "total": ...}` (total com 2 casas), do maior para o menor. Uma coluna: `json`.',
        db: 'loja',
        sol: `WITH t AS (
  SELECT c.nome AS cliente, ROUND(SUM(i.quantidade * i.preco_unit), 2) AS total
  FROM clientes c
  JOIN pedidos p ON p.cliente_id = c.id
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY c.id, c.nome
  ORDER BY total DESC
  LIMIT 3
)
SELECT json_group_array(json_object('cliente', cliente, 'total', total) ORDER BY total DESC) AS json FROM t;`,
        exp: 'Agregue, ordene e limite numa CTE; depois monte os objetos e o array. O ORDER BY dentro do json_group_array garante a ordem dos elementos.' },
      { t: 'mc', q: 'O código do app é `db.run("SELECT * FROM pedidos WHERE cliente_id = " + idDaUrl)`. Qual a correção?',
        opts: ['Passar o id como parâmetro: WHERE cliente_id = ?', 'Colocar o idDaUrl entre aspas simples no SQL', 'Remover espaços e aspas do idDaUrl antes', 'Trocar = por LIKE para comparar como texto'], a: 0,
        exp: 'Com parâmetro, o valor vai separado do SQL e nunca vira código. Aspas não protegem: o atacante fecha a aspa e continua; e limpar a entrada à mão sempre deixa brecha.' },
      { t: 'query', q: 'Migração com segurança: numa transação, acrescente a `clientes` a coluna `segmento` TEXT e preencha com `vip` para quem gastou mais de 4000 (pedidos não cancelados) e `regular` para os demais. Confirme no fim.',
        db: 'loja',
        sol: `BEGIN;
ALTER TABLE clientes ADD COLUMN segmento TEXT;
UPDATE clientes SET segmento = CASE
  WHEN (SELECT SUM(i.quantidade * i.preco_unit)
        FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
        WHERE p.cliente_id = clientes.id AND p.status <> 'cancelado') > 4000 THEN 'vip'
  ELSE 'regular' END;
COMMIT;`,
        check: `BEGIN;
SELECT segmento, COUNT(*) FROM clientes GROUP BY segmento ORDER BY segmento;`,
        exp: 'Seis clientes viram vip. Clientes sem pedido têm soma NULL, e `NULL > 4000` não é verdadeiro, então caem no ELSE, como deveria. No SQLite e no PostgreSQL, até o ALTER seria desfeito por um ROLLBACK.' },
      { t: 'order', q: 'Ordene a rotina de uma análise nova.',
        tokens: ['Entender a pergunta', 'Explorar o esquema', 'Validar a qualidade dos dados', 'Escrever a consulta em etapas', 'Conferir a sanidade dos números', 'Entregar e automatizar'],
        exp: 'Pular as primeiras etapas é o jeito mais rápido de entregar um número errado com muita confiança.' },
      { t: 'predict', q: 'Última pegadinha: qual é a média?', db: 'loja', show: [`SELECT pedido_id, produto_id, quantidade FROM itens_pedido WHERE pedido_id = 1`], code: `SELECT SUM(quantidade) / COUNT(*) AS media FROM itens_pedido WHERE pedido_id = 1;`,
        opts: ['2', '2.5', '2.0', '3'], a: 0,
        exp: 'O pedido 1 tem itens com quantidades 2 e 3: soma 5, contagem 2. Inteiro dividido por inteiro dá 2 no SQLite. Use `AVG(quantidade)` ou `1.0 * SUM(...) / COUNT(*)` para obter 2.5.' },
      { t: 'mc', q: 'O relatório de "vendas de ontem" mostra números diferentes para a equipe de São Paulo e a de Lisboa. Qual a causa mais provável?',
        opts: ['"Ontem" foi calculado em fusos diferentes', 'O banco perdeu dados entre uma consulta e outra', 'Falta um índice em data_pedido, e cada equipe vê um pedaço', 'O GROUP BY muda de resultado conforme o idioma do sistema'], a: 0,
        exp: 'O dia muda em horários diferentes em cada fuso. Combine qual fuso define o "dia" do negócio e converta a partir do UTC armazenado.' },
      { t: 'mc', q: 'Primeiro dia: a gerente pede "o número de clientes ativos" para amanhã. Qual o melhor primeiro passo?',
        opts: ['Perguntar o que conta como "ativo" e para qual período', 'Contar todas as linhas de clientes, que é o número mais seguro', 'Contar os clientes com pedido em qualquer status, porque é o que o banco tem', 'Escrever a consulta mais completa possível e explicar a definição depois'], a: 0,
        exp: '"Ativo" pode ser quem comprou nos últimos 90 dias, quem tem pedido não cancelado ou outra regra. A maioria dos números errados nasce de uma pergunta mal entendida, não de SQL ruim. Combinar a definição antes evita retrabalho e dois relatórios com números diferentes para a mesma palavra. Fim da trilha: a Frida, oficialmente, aprova você. Agora pode fazer carinho.' },
    ] },
  ]
}]);

