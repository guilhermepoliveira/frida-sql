window.FR = window.FR || {};
FR.interviews = [
  // ───────────── NÍVEL 1 ─────────────
  {
    id: 'int-01', title: 'O segundo maior salário', level: 1, tags: ['subconsulta', 'max'], db: 'rh',
    q: "Clássico de entrevista: retorne o **segundo maior salário distinto** da empresa (tabela `funcionarios`). Uma linha e uma coluna: `segundo_maior`.",
    sol: `SELECT MAX(salario) AS segundo_maior
FROM funcionarios
WHERE salario < (SELECT MAX(salario) FROM funcionarios);`,
    alt: [`SELECT DISTINCT salario FROM funcionarios ORDER BY salario DESC LIMIT 1 OFFSET 1;`],
    ordered: false,
    hints: ["Primeiro descubra o maior salário com uma subconsulta.", "O segundo maior é o maior entre os salários estritamente menores que esse máximo.", "Alternativa: `SELECT DISTINCT salario ... ORDER BY salario DESC LIMIT 1 OFFSET 1`."],
    exp: "Filtrar `salario < (SELECT MAX(salario) ...)` e pegar o `MAX` do que sobra funciona mesmo com empates no topo e devolve NULL se não houver segundo valor. O erro comum é `ORDER BY salario DESC LIMIT 1 OFFSET 1` sem `DISTINCT`: se dois funcionários empatarem no maior salário, você devolve o maior de novo."
  },
  {
    id: 'int-02', title: 'Clientes que nunca compraram', level: 1, tags: ['left join', 'anti-join'], db: 'loja',
    q: "Liste `id` e `nome` dos clientes que **nunca fizeram nenhum pedido**, ordenados por `id`.",
    sol: `SELECT c.id, c.nome
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL
ORDER BY c.id;`,
    alt: [`SELECT id, nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id) ORDER BY id;`],
    ordered: true,
    hints: ["Você precisa de todos os clientes, inclusive os que não aparecem em `pedidos`.", "Um `LEFT JOIN` mantém o cliente e preenche as colunas do pedido com NULL quando não há par.", "Filtre as linhas em que a chave do pedido ficou NULL (ou use `NOT EXISTS`)."],
    exp: "O padrão anti-join (`LEFT JOIN ... WHERE p.id IS NULL` ou `NOT EXISTS`) encontra quem não tem correspondência. A armadilha é `WHERE p.id = NULL`, que nunca é verdadeiro, ou usar `INNER JOIN`, que descarta justamente os clientes que você procura."
  },
  {
    id: 'int-03', title: 'Raio-X dos pedidos por status', level: 1, tags: ['group by', 'count'], db: 'loja',
    q: "Mostre quantos pedidos existem em cada `status`. Colunas: `status`, `total`. Ordene do maior `total` para o menor e, em caso de empate, por `status` em ordem alfabética.",
    sol: `SELECT status, COUNT(*) AS total
FROM pedidos
GROUP BY status
ORDER BY total DESC, status;`,
    ordered: true,
    hints: ["Agrupe por `status`.", "Conte as linhas de cada grupo com `COUNT(*)`.", "Ordene por duas chaves: `total DESC, status`."],
    exp: "`GROUP BY status` com `COUNT(*)` conta as linhas de cada grupo. Sempre coloque um desempate no `ORDER BY` quando a ordem importar: sem ele, linhas com o mesmo total podem vir em qualquer ordem."
  },
  {
    id: 'int-04', title: 'O departamento fantasma', level: 1, tags: ['left join', 'anti-join'], db: 'rh',
    q: "Encontre os departamentos que **não têm nenhum funcionário**. Colunas: `id`, `nome`.",
    sol: `SELECT d.id, d.nome
FROM departamentos d
WHERE NOT EXISTS (SELECT 1 FROM funcionarios f WHERE f.departamento_id = d.id);`,
    alt: [`SELECT d.id, d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE f.id IS NULL;`],
    ordered: false,
    hints: ["Parta de `departamentos`, não de `funcionarios`.", "Use `NOT EXISTS` com uma subconsulta correlacionada, ou `LEFT JOIN` + `IS NULL`."],
    exp: "`NOT EXISTS` para cada departamento procura ao menos um funcionário; se não acha, o departamento entra. Evite `NOT IN (SELECT departamento_id FROM funcionarios)`: se essa coluna tiver algum NULL, o `NOT IN` passa a não devolver nada."
  },
  {
    id: 'int-05', title: 'Cidades com mais clientes', level: 1, tags: ['group by', 'having'], db: 'loja',
    q: "Liste as cidades com **3 ou mais clientes cadastrados**. Colunas: `cidade`, `clientes`. Ordene por `clientes` decrescente e depois por `cidade`.",
    sol: `SELECT cidade, COUNT(*) AS clientes
FROM clientes
GROUP BY cidade
HAVING COUNT(*) >= 3
ORDER BY clientes DESC, cidade;`,
    ordered: true,
    hints: ["Agrupe por `cidade` e conte.", "O filtro é sobre o resultado da contagem: isso é trabalho do `HAVING`, não do `WHERE`."],
    exp: "`WHERE` filtra linhas antes do agrupamento; `HAVING` filtra grupos depois. Escrever `WHERE COUNT(*) >= 3` dá erro, porque o `WHERE` roda antes de existir qualquer contagem."
  },
  {
    id: 'int-06', title: 'Ticket médio por forma de pagamento', level: 1, tags: ['group by', 'avg', 'round'], db: 'loja',
    q: "Para cada `metodo` de pagamento (tabela `pagamentos`), mostre `metodo`, `pagamentos` (quantidade) e `ticket_medio` (média de `valor` arredondada a 2 casas). Ordene por `ticket_medio` decrescente.",
    sol: `SELECT metodo, COUNT(*) AS pagamentos, ROUND(AVG(valor), 2) AS ticket_medio
FROM pagamentos
GROUP BY metodo
ORDER BY ticket_medio DESC;`,
    ordered: true,
    hints: ["Uma linha por método: `GROUP BY metodo`.", "Use `COUNT(*)` e `ROUND(AVG(valor), 2)` na mesma consulta."],
    exp: "Agregações diferentes podem conviver na mesma consulta agrupada. Calcular a média \"na mão\" com `SUM(valor) / COUNT(*)` é armadilha de entrevista: se `valor` tiver NULL, o denominador conta linhas que o `AVG` ignoraria, e, com colunas inteiras, o SQLite, o PostgreSQL e o SQL Server truncam a divisão. Prefira `AVG` (mas lembre-se de que, no SQL Server, `AVG` de coluna inteira também devolve inteiro)."
  },
  {
    id: 'int-07', title: 'Faturamento por veterinário', level: 1, tags: ['group by', 'sum'], db: 'gatos',
    q: "Quanto cada veterinário faturou com consultas? Colunas: `veterinario`, `consultas` (quantidade), `faturamento` (soma de `valor`). Ordene do maior `faturamento` para o menor.",
    sol: `SELECT veterinario, COUNT(*) AS consultas, SUM(valor) AS faturamento
FROM consultas
GROUP BY veterinario
ORDER BY faturamento DESC;`,
    ordered: true,
    hints: ["Agrupe a tabela `consultas` por `veterinario`.", "`SUM(valor)` dá o faturamento; ordene por ele com `DESC`."],
    exp: "Um `GROUP BY` simples com duas agregações. Ordenar pelo apelido (`ORDER BY faturamento`) funciona nos principais bancos, porque o `ORDER BY` é avaliado depois do `SELECT`. Já no `WHERE` o apelido ainda não existe: ele roda antes do `SELECT`."
  },
  {
    id: 'int-08', title: 'Contratações por ano', level: 1, tags: ['datas', 'strftime', 'group by'], db: 'rh',
    q: "Quantas pessoas foram contratadas em cada ano? Colunas: `ano` (texto com 4 dígitos, extraído de `data_admissao`) e `contratados`. Ordene por `ano`.",
    sol: `SELECT strftime('%Y', data_admissao) AS ano, COUNT(*) AS contratados
FROM funcionarios
GROUP BY ano
ORDER BY ano;`,
    alt: [`SELECT substr(data_admissao, 1, 4) AS ano, COUNT(*) FROM funcionarios GROUP BY 1 ORDER BY 1;`],
    ordered: true,
    hints: ["No SQLite, `strftime('%Y', data)` extrai o ano como texto.", "Agrupe por essa expressão e conte."],
    exp: "Agrupar por uma expressão de data é o básico de relatórios por período. Cada banco tem sua função: `EXTRACT(YEAR FROM ...)` no PostgreSQL e no Oracle, `YEAR()` no MySQL e no SQL Server, `strftime` no SQLite."
  },

  // ───────────── NÍVEL 2 ─────────────
  {
    id: 'int-09', title: 'Quase ganhando do chefe', level: 2, tags: ['self join'], db: 'rh',
    q: "A pergunta clássica é 'quem ganha mais que o próprio gerente?'. Nesta empresa ninguém ganha, então vamos medir de perto: liste quem tem **diferença menor que R$ 6.000** para o salário do gerente direto. Colunas: `funcionario`, `gerente`, `diferenca` (salário do gerente − salário do funcionário). Ordene por `diferenca` crescente.",
    sol: `SELECT f.nome AS funcionario, g.nome AS gerente, g.salario - f.salario AS diferenca
FROM funcionarios f
JOIN funcionarios g ON g.id = f.gerente_id
WHERE g.salario - f.salario < 6000
ORDER BY diferenca;`,
    ordered: true,
    hints: ["A tabela precisa aparecer duas vezes: uma como funcionário, outra como gerente.", "Ligue `g.id = f.gerente_id`.", "Para a versão clássica, bastaria trocar o filtro por `f.salario > g.salario`."],
    exp: "O self join dá a cada linha acesso aos dados do gerente. O erro comum é inverter a condição (`f.id = g.gerente_id`), o que compara o gerente com os subordinados e troca os papéis no resultado."
  },
  {
    id: 'int-10', title: 'A primeira compra de cada cliente', level: 2, tags: ['group by', 'min', 'join'], db: 'loja',
    q: "Para cada cliente que já fez pedido, mostre `id`, `nome` e `primeira_compra` (data do primeiro pedido, de qualquer status). Ordene por `primeira_compra` e, em empate, por `id`.",
    sol: `SELECT c.id, c.nome, MIN(p.data_pedido) AS primeira_compra
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id, c.nome
ORDER BY primeira_compra, c.id;`,
    ordered: true,
    hints: ["Junte `clientes` com `pedidos`.", "A data mais antiga de cada grupo é `MIN(data_pedido)`.", "Agrupe por `c.id, c.nome`."],
    exp: "`MIN` por cliente resolve quando você só precisa da data. Se precisasse de outras colunas do primeiro pedido (frete, status), o caminho seria `ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido)`; juntar `MIN(data)` de volta à tabela pode duplicar linhas quando há dois pedidos no mesmo dia."
  },
  {
    id: 'int-11', title: 'Detector de duplicatas: sobrenomes', level: 2, tags: ['duplicados', 'texto', 'having'], db: 'loja',
    q: "Todos os nomes de `clientes` têm o formato 'Nome Sobrenome'. Encontre os **sobrenomes que aparecem 3 vezes ou mais**. Colunas: `sobrenome`, `qtd`. Ordene por `qtd` decrescente e depois por `sobrenome`.",
    sol: `SELECT substr(nome, instr(nome, ' ') + 1) AS sobrenome, COUNT(*) AS qtd
FROM clientes
GROUP BY sobrenome
HAVING COUNT(*) >= 3
ORDER BY qtd DESC, sobrenome;`,
    ordered: true,
    hints: ["`instr(nome, ' ')` dá a posição do espaço.", "`substr(nome, posicao + 1)` pega tudo depois do espaço.", "Agrupe pelo sobrenome e use `HAVING COUNT(*) >= 3`."],
    exp: "Detectar duplicatas é sempre `GROUP BY chave HAVING COUNT(*) > 1` (aqui, `>= 3`). Outros bancos usam `SUBSTRING`/`POSITION` (PostgreSQL) ou `SUBSTRING_INDEX` (MySQL). Agrupar pelo nome completo não acharia nada, porque os nomes completos são diferentes."
  },
  {
    id: 'int-12', title: 'Pivot: status por estado', level: 2, tags: ['pivot', 'case', 'group by'], db: 'loja',
    q: "Monte uma tabela dinâmica com uma linha por `estado` do cliente e uma coluna de contagem por status do pedido. Colunas, nesta ordem: `estado`, `pendente`, `pago`, `enviado`, `entregue`, `cancelado`. Só estados com pedidos. Ordene por `estado`.",
    sol: `SELECT c.estado,
       SUM(CASE WHEN p.status = 'pendente'  THEN 1 ELSE 0 END) AS pendente,
       SUM(CASE WHEN p.status = 'pago'      THEN 1 ELSE 0 END) AS pago,
       SUM(CASE WHEN p.status = 'enviado'   THEN 1 ELSE 0 END) AS enviado,
       SUM(CASE WHEN p.status = 'entregue'  THEN 1 ELSE 0 END) AS entregue,
       SUM(CASE WHEN p.status = 'cancelado' THEN 1 ELSE 0 END) AS cancelado
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
GROUP BY c.estado
ORDER BY c.estado;`,
    ordered: true,
    hints: ["Agrupe por estado; cada coluna é uma agregação condicional.", "`SUM(CASE WHEN status = 'pago' THEN 1 ELSE 0 END)` conta só os pagos.", "No SQLite, `SUM(status = 'pago')` também funciona, porque a comparação vale 0 ou 1."],
    exp: "Agregação condicional é a forma portável de pivotar: funciona em qualquer banco. SQL Server e Oracle têm `PIVOT`, e o PostgreSQL tem `FILTER (WHERE ...)`. Usar `COUNT(CASE WHEN ... THEN 1 ELSE 0 END)` é erro clássico: o `COUNT` conta o 0 também, porque 0 não é NULL."
  },
  {
    id: 'int-13', title: 'Cancelado, mas pago?', level: 2, tags: ['join', 'reconciliação'], db: 'loja',
    q: "O financeiro quer conferir estornos: liste os pedidos com status `cancelado` que têm pagamento registrado. Colunas: `pedido_id`, `cliente` (nome), `metodo`, `valor`. Ordene por `pedido_id`.",
    sol: `SELECT p.id AS pedido_id, c.nome AS cliente, pg.metodo, pg.valor
FROM pedidos p
JOIN pagamentos pg ON pg.pedido_id = p.id
JOIN clientes c ON c.id = p.cliente_id
WHERE p.status = 'cancelado'
ORDER BY p.id;`,
    ordered: true,
    hints: ["Você precisa de três tabelas: `pedidos`, `pagamentos` e `clientes`.", "Um `INNER JOIN` com `pagamentos` já descarta os pedidos sem pagamento.", "Filtre `status = 'cancelado'`."],
    exp: "Aqui o `INNER JOIN` é o filtro: só fica quem tem pagamento. Reconciliação entre duas tabelas que deveriam 'bater' é pergunta frequente para analistas; quem usa `LEFT JOIN` aqui traz também os cancelados sem pagamento, com `metodo` NULL."
  },
  {
    id: 'int-14', title: 'Auditoria: assistiu antes de existir', level: 2, tags: ['qualidade de dados', 'join', 'datas'], db: 'streaming',
    q: "Qualidade de dados: há visualizações registradas **antes** da data de criação da conta (`usuarios.criado_em`). Liste `usuario_id`, `nome` e `ocorrencias` (quantas visualizações estão nessa situação), ordenando por `ocorrencias` decrescente e depois por `usuario_id`.",
    sol: `SELECT u.id AS usuario_id, u.nome, COUNT(*) AS ocorrencias
FROM visualizacoes v
JOIN usuarios u ON u.id = v.usuario_id
WHERE date(v.assistido_em) < u.criado_em
GROUP BY u.id, u.nome
ORDER BY ocorrencias DESC, u.id;`,
    alt: [`SELECT u.id, u.nome, COUNT(*) FROM visualizacoes v JOIN usuarios u ON u.id = v.usuario_id WHERE v.assistido_em < u.criado_em GROUP BY u.id ORDER BY 3 DESC, 1;`],
    ordered: true,
    hints: ["Compare a data da visualização com a data de criação do usuário.", "`assistido_em` tem hora; `date(assistido_em)` deixa só a data para comparar com `criado_em`.", "Agrupe por usuário e conte."],
    exp: "Datas no SQLite são texto no formato ISO, então a comparação funciona como ordem alfabética. Converter com `date()` deixa a intenção clara e evita surpresa quando um lado tem hora e o outro não (por exemplo, com `<=`: '2026-06-17 10:00' é maior que '2026-06-17')."
  },
  {
    id: 'int-15', title: 'Quem tem mais liderados diretos', level: 2, tags: ['self join', 'group by'], db: 'rh',
    q: "Para cada gerente, conte quantos subordinados **diretos** tem. Colunas: `gerente` (nome), `liderados`. Ordene por `liderados` decrescente e depois por `gerente`.",
    sol: `SELECT g.nome AS gerente, COUNT(*) AS liderados
FROM funcionarios f
JOIN funcionarios g ON g.id = f.gerente_id
GROUP BY g.id, g.nome
ORDER BY liderados DESC, gerente;`,
    ordered: true,
    hints: ["Cada funcionário aponta para o gerente em `gerente_id`.", "Junte a tabela com ela mesma e agrupe pelo gerente."],
    exp: "Agrupando pelo lado do gerente no self join, cada subordinado vira uma linha do grupo. Agrupar só por `g.nome` funcionaria aqui, mas incluir `g.id` evita juntar duas pessoas homônimas."
  },
  {
    id: 'int-16', title: 'Gêneros mais bem avaliados', level: 2, tags: ['join', 'having', 'avg'], db: 'streaming',
    q: "Calcule a nota média por `genero`, considerando só gêneros com **pelo menos 10 avaliações**. Colunas: `genero`, `avaliacoes`, `media` (arredondada a 2 casas). Ordene por `media` decrescente.",
    sol: `SELECT t.genero, COUNT(*) AS avaliacoes, ROUND(AVG(a.nota), 2) AS media
FROM avaliacoes a
JOIN titulos t ON t.id = a.titulo_id
GROUP BY t.genero
HAVING COUNT(*) >= 10
ORDER BY media DESC;`,
    ordered: true,
    hints: ["O gênero está em `titulos`; a nota, em `avaliacoes`.", "Filtre os grupos pequenos com `HAVING COUNT(*) >= 10`."],
    exp: "Exigir um número mínimo de avaliações evita que um gênero com uma única nota 5 apareça no topo. Calcular a média das médias por título daria outro número: cada título pesaria igual, independentemente de quantas avaliações recebeu."
  },

  // ───────────── NÍVEL 3 ─────────────
  {
    id: 'int-17', title: 'Top 2 mais caros por categoria', level: 3, tags: ['janela', 'top-n', 'row_number'], db: 'loja',
    q: "Para cada categoria, mostre os **2 produtos mais caros**. Colunas: `categoria` (nome), `produto`, `preco`. Ordene por `categoria` e depois por `preco` decrescente.",
    sol: `WITH r AS (
  SELECT c.nome AS categoria, p.nome AS produto, p.preco,
         ROW_NUMBER() OVER (PARTITION BY p.categoria_id ORDER BY p.preco DESC) AS rn
  FROM produtos p
  JOIN categorias c ON c.id = p.categoria_id
)
SELECT categoria, produto, preco
FROM r
WHERE rn <= 2
ORDER BY categoria, preco DESC;`,
    ordered: true,
    hints: ["Numere os produtos dentro de cada categoria, do mais caro ao mais barato.", "`ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC)`.", "Funções de janela não podem ir no `WHERE` da mesma consulta: calcule numa CTE e filtre fora."],
    exp: "Top-N por grupo é a pergunta de janela mais comum em entrevistas. `ROW_NUMBER` garante exatamente N por grupo; se a regra fosse 'incluir empates', use `RANK` ou `DENSE_RANK`. Tentar `GROUP BY categoria` com `LIMIT 2` não funciona: o `LIMIT` vale para o resultado inteiro, não por grupo."
  },
  {
    id: 'int-18', title: 'O salário mais alto de cada departamento', level: 3, tags: ['janela', 'top-1', 'join'], db: 'rh',
    q: "Mostre quem tem o maior salário em cada departamento (em caso de empate, mostre todos os empatados). Colunas: `departamento` (nome), `nome` (do funcionário), `salario`. Ordene por `departamento`.",
    sol: `WITH r AS (
  SELECT d.nome AS departamento, f.nome, f.salario,
         RANK() OVER (PARTITION BY f.departamento_id ORDER BY f.salario DESC) AS pos
  FROM funcionarios f
  JOIN departamentos d ON d.id = f.departamento_id
)
SELECT departamento, nome, salario FROM r WHERE pos = 1 ORDER BY departamento;`,
    alt: [`SELECT d.nome, f.nome, f.salario FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id WHERE f.salario = (SELECT MAX(salario) FROM funcionarios x WHERE x.departamento_id = f.departamento_id) ORDER BY d.nome;`],
    ordered: true,
    hints: ["Você precisa do nome de quem tem o máximo, não só do valor máximo.", "Use `RANK()` particionado por departamento e fique com a posição 1.", "Ou compare o salário com o `MAX` do próprio departamento numa subconsulta correlacionada."],
    exp: "`SELECT departamento_id, nome, MAX(salario) ... GROUP BY departamento_id` é a armadilha: PostgreSQL, SQL Server e Oracle recusam a consulta, e o MySQL antigo devolve o `nome` de uma linha qualquer do grupo. O SQLite tem uma regra própria que pega o nome da linha do máximo, mas isso não é portável e não lida com empates. Janela ou subconsulta correlacionada são as soluções portáveis."
  },
  {
    id: 'int-19', title: 'Receita acumulada de 2025', level: 3, tags: ['janela', 'running total', 'datas'], db: 'loja',
    q: "Considere receita = soma de `quantidade * preco_unit` dos itens de pedidos **não cancelados**, pelo mês de `data_pedido`. Para cada mês de 2025, mostre `mes` (formato 'AAAA-MM'), `receita` e `acumulado` (soma da receita desde janeiro de 2025 até o mês), ambos arredondados a 2 casas. Ordene por `mes`.",
    sol: `WITH m AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado' AND p.data_pedido >= '2025-01-01' AND p.data_pedido < '2026-01-01'
  GROUP BY mes
)
SELECT mes, ROUND(receita, 2) AS receita,
       ROUND(SUM(receita) OVER (ORDER BY mes), 2) AS acumulado
FROM m
ORDER BY mes;`,
    ordered: true,
    hints: ["Primeiro agregue a receita por mês numa CTE.", "Depois aplique `SUM(receita) OVER (ORDER BY mes)` sobre a CTE.", "Arredonde só no final, para não acumular erro de arredondamento."],
    exp: "Total acumulado é uma soma em janela ordenada: cada linha soma tudo até ela. Somar `SUM(...) OVER` direto na tabela de itens (sem agregar antes) gera um acumulado por item, não por mês. E arredondar antes de acumular pode fazer o total final divergir em centavos."
  },
  {
    id: 'int-20', title: 'Quanto cada departamento pesa na folha', level: 3, tags: ['percentual', 'janela', 'group by'], db: 'rh',
    q: "Mostre a participação de cada departamento na folha salarial total. Colunas: `departamento` (nome), `folha` (soma dos salários), `pct` (percentual da folha total, arredondado a 1 casa). Ordene por `pct` decrescente.",
    sol: `SELECT d.nome AS departamento, SUM(f.salario) AS folha,
       ROUND(100.0 * SUM(f.salario) / SUM(SUM(f.salario)) OVER (), 1) AS pct
FROM funcionarios f
JOIN departamentos d ON d.id = f.departamento_id
GROUP BY d.id, d.nome
ORDER BY pct DESC;`,
    alt: [`SELECT d.nome, SUM(f.salario), ROUND(100.0 * SUM(f.salario) / (SELECT SUM(salario) FROM funcionarios), 1) AS pct FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id GROUP BY d.id ORDER BY pct DESC;`],
    ordered: true,
    hints: ["O denominador é a soma de todos os salários.", "Você pode obtê-lo com uma subconsulta escalar ou com `SUM(SUM(salario)) OVER ()`.", "Multiplique por `100.0` para garantir divisão decimal."],
    exp: "`SUM(SUM(x)) OVER ()` soma os subtotais de todos os grupos sem precisar de subconsulta: a janela roda depois do `GROUP BY`. Em bancos com divisão inteira (PostgreSQL, SQL Server), `100 * inteiro / inteiro` trunca o resultado; o `100.0` evita isso."
  },
  {
    id: 'int-21', title: 'Acima da média da própria equipe', level: 3, tags: ['subconsulta correlacionada', 'avg'], db: 'rh',
    q: "Liste os funcionários que ganham **mais que a média do próprio departamento**. Colunas: `nome`, `departamento` (nome), `salario`, `media_depto` (arredondada a 2 casas). Ordene por `departamento` e depois por `salario` decrescente.",
    sol: `WITH m AS (
  SELECT departamento_id, AVG(salario) AS media FROM funcionarios GROUP BY departamento_id
)
SELECT f.nome, d.nome AS departamento, f.salario, ROUND(m.media, 2) AS media_depto
FROM funcionarios f
JOIN m ON m.departamento_id = f.departamento_id
JOIN departamentos d ON d.id = f.departamento_id
WHERE f.salario > m.media
ORDER BY departamento, f.salario DESC;`,
    ordered: true,
    hints: ["Calcule a média por departamento numa CTE (ou subconsulta correlacionada).", "Junte cada funcionário à média do seu departamento e compare.", "Alternativa: `AVG(salario) OVER (PARTITION BY departamento_id)`."],
    exp: "A comparação é com a média do grupo da própria linha, por isso precisa de correlação (CTE + join, subconsulta correlacionada ou janela). Comparar com `(SELECT AVG(salario) FROM funcionarios)` usa a média da empresa inteira e responde outra pergunta."
  },
  {
    id: 'int-22', title: 'De quanto em quanto tempo o cliente volta', level: 3, tags: ['janela', 'lag', 'datas'], db: 'loja',
    q: "Para clientes com **pelo menos 4 pedidos** (de qualquer status), calcule o intervalo médio em dias entre pedidos consecutivos. Colunas: `cliente_id`, `nome`, `pedidos`, `media_dias` (arredondada a 1 casa). Ordene por `media_dias` crescente e depois por `cliente_id`.",
    sol: `WITH p AS (
  SELECT cliente_id, data_pedido,
         julianday(data_pedido) - julianday(LAG(data_pedido) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)) AS gap
  FROM pedidos
)
SELECT p.cliente_id, c.nome, COUNT(*) AS pedidos, ROUND(AVG(gap), 1) AS media_dias
FROM p
JOIN clientes c ON c.id = p.cliente_id
GROUP BY p.cliente_id, c.nome
HAVING COUNT(*) >= 4
ORDER BY media_dias, p.cliente_id;`,
    ordered: true,
    hints: ["`LAG(data_pedido)` traz a data do pedido anterior do mesmo cliente.", "No SQLite, a diferença em dias é `julianday(a) - julianday(b)`.", "`AVG` ignora o NULL do primeiro pedido de cada cliente, que não tem anterior."],
    exp: "`LAG` com `PARTITION BY cliente_id` compara cada pedido com o anterior do mesmo cliente. Sem o `PARTITION BY`, o primeiro pedido de um cliente seria comparado com o último de outro. Repare que `COUNT(*)` conta os pedidos, enquanto `AVG(gap)` usa só os intervalos (um a menos)."
  },
  {
    id: 'int-23', title: 'Maratona em dias seguidos', level: 3, tags: ['dias consecutivos', 'janela', 'datas'], db: 'streaming',
    q: "Encontre usuários que assistiram algo em **dois dias consecutivos** (datas de calendário). Mostre uma linha para cada par de dias seguidos: `usuario_id`, `nome` e `dia` (o primeiro dos dois dias, 'AAAA-MM-DD'). Ordene por `usuario_id` e `dia`.",
    sol: `WITH d AS (
  SELECT DISTINCT usuario_id, date(assistido_em) AS dia FROM visualizacoes
), s AS (
  SELECT usuario_id, dia, LEAD(dia) OVER (PARTITION BY usuario_id ORDER BY dia) AS prox FROM d
)
SELECT s.usuario_id, u.nome, s.dia
FROM s
JOIN usuarios u ON u.id = s.usuario_id
WHERE prox = date(dia, '+1 day')
ORDER BY s.usuario_id, s.dia;`,
    alt: [`SELECT DISTINCT a.usuario_id, u.nome, date(a.assistido_em) FROM visualizacoes a JOIN visualizacoes b ON b.usuario_id = a.usuario_id AND date(b.assistido_em) = date(a.assistido_em, '+1 day') JOIN usuarios u ON u.id = a.usuario_id ORDER BY 1, 3;`],
    ordered: true,
    hints: ["Reduza a tabela a uma linha por usuário e dia com `DISTINCT` e `date()`.", "`LEAD(dia)` mostra o próximo dia em que o usuário assistiu.", "O par é consecutivo quando `prox = date(dia, '+1 day')`."],
    exp: "Tirar duplicatas por dia antes da janela é essencial: dois episódios no mesmo dia fariam o `LEAD` apontar para o mesmo dia. Comparar `assistido_em` com hora (`+1 day` sobre o timestamp) erra, porque 23h de um dia e 8h do outro não estão separadas por exatamente 24 horas."
  },
  {
    id: 'int-24', title: 'Clientes ecléticos', level: 3, tags: ['count distinct', 'join'], db: 'loja',
    q: "Liste os clientes que compraram produtos de **pelo menos 5 categorias diferentes** (pedidos não cancelados). Colunas: `nome`, `categorias`. Ordene por `categorias` decrescente e depois por `nome`.",
    sol: `SELECT c.nome, COUNT(DISTINCT pr.categoria_id) AS categorias
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN produtos pr ON pr.id = i.produto_id
WHERE p.status <> 'cancelado'
GROUP BY c.id, c.nome
HAVING COUNT(DISTINCT pr.categoria_id) >= 5
ORDER BY categorias DESC, c.nome;`,
    ordered: true,
    hints: ["Você precisa percorrer cliente → pedido → item → produto.", "Conte categorias distintas, não itens: `COUNT(DISTINCT categoria_id)`."],
    exp: "Depois de juntar as quatro tabelas, cada linha é um item comprado; `COUNT(*)` contaria itens. `COUNT(DISTINCT ...)` conta categorias únicas. Esquecer o filtro de cancelados infla a variedade com compras que nunca aconteceram."
  },
  {
    id: 'int-25', title: 'Distância para o topo da categoria', level: 3, tags: ['janela', 'max over'], db: 'loja',
    q: "Para cada produto **ativo** da categoria 'Eletrônicos', mostre `produto`, `preco` e `abaixo_do_topo` (quanto custa a menos que o produto ativo mais caro da categoria, arredondado a 2 casas). Ordene por `preco` decrescente.",
    sol: `SELECT p.nome AS produto, p.preco,
       ROUND(MAX(p.preco) OVER () - p.preco, 2) AS abaixo_do_topo
FROM produtos p
JOIN categorias c ON c.id = p.categoria_id
WHERE c.nome = 'Eletrônicos' AND p.ativo = 1
ORDER BY p.preco DESC;`,
    ordered: true,
    hints: ["Você precisa do máximo do grupo em todas as linhas, sem colapsá-las.", "`MAX(preco) OVER ()` faz isso quando o `WHERE` já deixou só uma categoria."],
    exp: "Funções de agregação com `OVER` mantêm as linhas e repetem o valor agregado em cada uma. Como a janela roda depois do `WHERE`, o máximo considera só os produtos ativos de Eletrônicos; para várias categorias, use `OVER (PARTITION BY categoria_id)`."
  },
  {
    id: 'int-26', title: 'Os três títulos mais assistidos', level: 3, tags: ['janela', 'dense_rank', 'top-n'], db: 'streaming',
    q: "Some os `minutos` assistidos por título e mostre o pódio com **empates** (posições 1 a 3 pela regra do `DENSE_RANK`). Colunas: `posicao`, `titulo`, `minutos`. Ordene por `posicao` e depois por `titulo`.",
    sol: `WITH t AS (
  SELECT ti.titulo, SUM(v.minutos) AS minutos
  FROM visualizacoes v
  JOIN titulos ti ON ti.id = v.titulo_id
  GROUP BY ti.id, ti.titulo
), r AS (
  SELECT DENSE_RANK() OVER (ORDER BY minutos DESC) AS posicao, titulo, minutos FROM t
)
SELECT posicao, titulo, minutos FROM r WHERE posicao <= 3 ORDER BY posicao, titulo;`,
    ordered: true,
    hints: ["Agregue minutos por título numa CTE.", "Aplique `DENSE_RANK() OVER (ORDER BY minutos DESC)`.", "Filtre `posicao <= 3` numa consulta externa."],
    exp: "`ORDER BY minutos DESC LIMIT 3` corta empates de forma arbitrária. `RANK` pula posições depois de um empate (1, 1, 3); `DENSE_RANK` não pula (1, 1, 2). A pergunta define qual regra usar, então pergunte a quem está entrevistando se não estiver claro."
  },

  // ───────────── NÍVEL 4 ─────────────
  {
    id: 'int-27', title: 'Crescimento mês a mês (MoM)', level: 4, tags: ['janela', 'lag', 'crescimento'], db: 'loja',
    q: "Com a mesma regra de receita (itens de pedidos não cancelados, pelo mês de `data_pedido`), mostre os meses de **2026** com `mes`, `receita`, `anterior` (receita do mês imediatamente anterior, inclusive dezembro de 2025 para janeiro) e `crescimento_pct` (variação percentual calculada com os valores sem arredondar, arredondada a 1 casa). Arredonde `receita` e `anterior` a 2 casas. Ordene por `mes`.",
    sol: `WITH m AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY mes
), g AS (
  SELECT mes, receita, LAG(receita) OVER (ORDER BY mes) AS anterior FROM m
)
SELECT mes, ROUND(receita, 2) AS receita, ROUND(anterior, 2) AS anterior,
       ROUND(100.0 * (receita - anterior) / anterior, 1) AS crescimento_pct
FROM g
WHERE mes >= '2026-01'
ORDER BY mes;`,
    ordered: true,
    hints: ["Agregue a receita por mês sobre **todos** os meses.", "Use `LAG(receita) OVER (ORDER BY mes)` antes de filtrar 2026.", "Crescimento = (atual − anterior) / anterior × 100."],
    exp: "A janela roda depois do `WHERE`. Se você filtrar 2026 na mesma consulta do `LAG`, janeiro fica sem anterior (NULL). Por isso calcula-se o `LAG` numa etapa e filtra-se na seguinte. Isso só funciona porque todos os meses têm pedidos; com meses vazios, `LAG` pularia o buraco e seria preciso gerar um calendário."
  },
  {
    id: 'int-28', title: 'A mediana dos salários', level: 4, tags: ['mediana', 'janela'], db: 'rh',
    q: "Calcule a **mediana** dos salários da empresa de um jeito que funcione tanto para quantidade par quanto ímpar de funcionários. Uma linha, uma coluna: `mediana`.",
    sol: `WITH o AS (
  SELECT salario,
         ROW_NUMBER() OVER (ORDER BY salario) AS rn,
         COUNT(*) OVER () AS n
  FROM funcionarios
)
SELECT AVG(salario) AS mediana
FROM o
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`,
    ordered: false,
    hints: ["Numere os salários em ordem crescente e guarde o total `n` em cada linha.", "Com divisão inteira, `(n + 1) / 2` e `(n + 2) / 2` são as duas posições do meio (iguais quando `n` é ímpar).", "A mediana é a média dessas posições."],
    exp: "O SQLite padrão não tem função de mediana (o `median()` que até funciona neste app vem de uma extensão do sql.js, não é portável); PostgreSQL e Oracle têm `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ...)`. O truque das duas posições do meio cobre os dois casos. Responder com `AVG(salario)` é o erro clássico: a média é puxada pelos salários altos da diretoria, a mediana não."
  },
  {
    id: 'int-29', title: 'Toda a árvore abaixo do CTO', level: 4, tags: ['cte recursiva', 'hierarquia'], db: 'rh',
    q: "Liste todos os subordinados, diretos e indiretos, de Rafael Torres (id 2). Colunas: `nome`, `cargo`, `nivel` (1 = reporta direto a ele, 2 = reporta a alguém de nível 1, etc.). Ordene por `nivel` e depois por `nome`.",
    sol: `WITH RECURSIVE arvore(id, nome, cargo, nivel) AS (
  SELECT id, nome, cargo, 1 FROM funcionarios WHERE gerente_id = 2
  UNION ALL
  SELECT f.id, f.nome, f.cargo, a.nivel + 1
  FROM funcionarios f
  JOIN arvore a ON f.gerente_id = a.id
)
SELECT nome, cargo, nivel FROM arvore ORDER BY nivel, nome;`,
    ordered: true,
    hints: ["Hierarquia de profundidade desconhecida pede `WITH RECURSIVE`.", "Âncora: quem tem `gerente_id = 2`, com nível 1.", "Passo recursivo: quem tem como gerente alguém que já está na árvore, com `nivel + 1`."],
    exp: "A CTE recursiva repete o passo até não achar mais ninguém, então cobre qualquer profundidade. Encadear self joins fixos (f1, f2, f3...) só funciona até o nível que você previu. Se os dados puderem ter ciclos (A gerencia B, que gerencia A), ponha um limite de nível no passo recursivo (`WHERE a.nivel < 20`) ou guarde o caminho percorrido; trocar `UNION ALL` por `UNION` não basta aqui, porque a coluna `nivel` deixa cada volta do ciclo diferente da anterior."
  },
  {
    id: 'int-30', title: 'Quem avaliou todas as comédias', level: 4, tags: ['divisão relacional', 'having'], db: 'streaming',
    q: "Divisão relacional: encontre os usuários que avaliaram **todos** os títulos do gênero 'comédia'. Colunas: `usuario_id`, `nome`. Ordene por `usuario_id`.",
    sol: `SELECT u.id AS usuario_id, u.nome
FROM usuarios u
JOIN avaliacoes a ON a.usuario_id = u.id
JOIN titulos t ON t.id = a.titulo_id
WHERE t.genero = 'comédia'
GROUP BY u.id, u.nome
HAVING COUNT(DISTINCT t.id) = (SELECT COUNT(*) FROM titulos WHERE genero = 'comédia')
ORDER BY u.id;`,
    alt: [`SELECT u.id, u.nome FROM usuarios u WHERE NOT EXISTS (SELECT 1 FROM titulos t WHERE t.genero = 'comédia' AND NOT EXISTS (SELECT 1 FROM avaliacoes a WHERE a.usuario_id = u.id AND a.titulo_id = t.id)) ORDER BY u.id;`],
    ordered: true,
    hints: ["Conte quantas comédias cada usuário avaliou.", "Compare essa contagem com o total de comédias existentes, numa subconsulta no `HAVING`.", "Versão alternativa: 'não existe comédia que ele não tenha avaliado' (dois `NOT EXISTS`)."],
    exp: "'Todos' em SQL vira 'a contagem bate com o total' ou 'não existe exceção'. Escrever `WHERE titulo_id IN (7, 9, 18)` devolve quem avaliou **alguma** comédia, e fixar os ids no código quebra assim que entrar uma comédia nova."
  },
  {
    id: 'int-31', title: 'Extrato com saldo corrido', level: 4, tags: ['janela', 'running total', 'case'], db: 'banco',
    q: "Monte o extrato da conta 6 com saldo corrido a partir de zero. Créditos: 'depósito', 'pix recebido', 'transferência recebida'; os outros tipos são débitos. Colunas: `data`, `tipo`, `movimento` (positivo para crédito, negativo para débito) e `saldo` (soma acumulada dos movimentos), ambos arredondados a 2 casas. Ordene por `data`.",
    sol: `WITH m AS (
  SELECT id, data, tipo,
         CASE WHEN tipo IN ('depósito', 'pix recebido', 'transferência recebida') THEN valor ELSE -valor END AS movimento
  FROM transacoes
  WHERE conta_id = 6
)
SELECT data, tipo, ROUND(movimento, 2) AS movimento,
       ROUND(SUM(movimento) OVER (ORDER BY data, id), 2) AS saldo
FROM m
ORDER BY data;`,
    ordered: true,
    hints: ["Transforme `valor` em movimento com sinal usando `CASE`.", "O saldo é `SUM(movimento) OVER (ORDER BY data)`.", "Inclua `id` no `ORDER BY` da janela como desempate, caso haja duas transações no mesmo instante."],
    exp: "Guardar valores sempre positivos e derivar o sinal pelo tipo é comum em sistemas financeiros. Atenção ao quadro padrão da janela: com `ORDER BY` e `RANGE`, linhas empatadas na ordenação somam juntas; incluir um desempate único (ou usar `ROWS UNBOUNDED PRECEDING`) deixa o saldo linha a linha."
  },
  {
    id: 'int-32', title: 'Os maiores aumentos da história', level: 4, tags: ['janela', 'first_value', 'crescimento'], db: 'rh',
    q: "Usando `historico_salarios`, compare o primeiro salário registrado de cada pessoa com o mais recente. Mostre os **5 maiores aumentos percentuais**: `nome`, `inicial`, `atual`, `aumento_pct` (arredondado a 1 casa; arredonde `inicial` e `atual` a 2 casas). Ordene por `aumento_pct` (já arredondado) decrescente e, em empate, por `nome`.",
    sol: `WITH h AS (
  SELECT funcionario_id,
         FIRST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data) AS inicial,
         FIRST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data DESC) AS atual,
         ROW_NUMBER() OVER (PARTITION BY funcionario_id ORDER BY data) AS rn
  FROM historico_salarios
)
SELECT f.nome, ROUND(h.inicial, 2) AS inicial, ROUND(h.atual, 2) AS atual,
       ROUND(100.0 * (h.atual - h.inicial) / h.inicial, 1) AS aumento_pct
FROM h
JOIN funcionarios f ON f.id = h.funcionario_id
WHERE h.rn = 1
ORDER BY aumento_pct DESC, f.nome
LIMIT 5;`,
    ordered: true,
    hints: ["`FIRST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data)` dá o primeiro salário.", "Com `ORDER BY data DESC` na janela, o mesmo `FIRST_VALUE` dá o mais recente.", "Fique com uma linha por pessoa (por exemplo, `ROW_NUMBER() = 1`)."],
    exp: "Pegar o primeiro e o último valor por grupo com `FIRST_VALUE` evita joins com `MIN(data)`/`MAX(data)`. Cuidado com `LAST_VALUE ... ORDER BY data`: o quadro padrão termina na linha atual, então ele devolve o próprio salário da linha, não o último; por isso aqui se usa `FIRST_VALUE` com ordem invertida."
  },
  {
    id: 'int-33', title: 'O quartil de ouro', level: 4, tags: ['janela', 'ntile', 'segmentação'], db: 'loja',
    q: "Divida os clientes que compraram em **4 quartis pelo gasto total** (soma de `quantidade * preco_unit` em pedidos não cancelados) com `NTILE(4)`, onde o quartil 1 é o de maior gasto. Liste só o quartil 1: `nome`, `gasto` (arredondado a 2 casas). Ordene por `gasto` decrescente.",
    sol: `WITH g AS (
  SELECT c.id, c.nome, SUM(i.quantidade * i.preco_unit) AS gasto
  FROM clientes c
  JOIN pedidos p ON p.cliente_id = c.id
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY c.id, c.nome
), q AS (
  SELECT nome, gasto, NTILE(4) OVER (ORDER BY gasto DESC) AS quartil FROM g
)
SELECT nome, ROUND(gasto, 2) AS gasto FROM q WHERE quartil = 1 ORDER BY gasto DESC;`,
    ordered: true,
    hints: ["Calcule o gasto por cliente numa CTE.", "`NTILE(4) OVER (ORDER BY gasto DESC)` distribui os clientes em 4 grupos de tamanho quase igual.", "Filtre `quartil = 1` numa etapa externa."],
    exp: "`NTILE(n)` divide as linhas em n baldes de tamanho quase igual; quando a divisão não é exata, os primeiros baldes ganham uma linha a mais. Ele corta por posição, não por valor: clientes com o mesmo gasto podem cair em quartis diferentes. Para cortes por valor, use `PERCENT_RANK` ou `CUME_DIST`."
  },
  {
    id: 'int-34', title: 'Média móvel de 3 meses', level: 4, tags: ['janela', 'rows between', 'média móvel'], db: 'loja',
    q: "Para cada mês com pedidos, mostre `mes`, `receita` (itens de pedidos não cancelados) e `media_3m`: média da receita do próprio mês e dos **dois meses anteriores** disponíveis. Arredonde as duas a 2 casas. Ordene por `mes`.",
    sol: `WITH m AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes, SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY mes
)
SELECT mes, ROUND(receita, 2) AS receita,
       ROUND(AVG(receita) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS media_3m
FROM m
ORDER BY mes;`,
    ordered: true,
    hints: ["Agregue por mês primeiro.", "Defina o quadro da janela: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`."],
    exp: "O quadro `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` limita a média às 3 últimas linhas; nos dois primeiros meses ela usa só o que existe. Sem o quadro, `AVG(...) OVER (ORDER BY mes)` vira uma média acumulada desde o início, não móvel."
  },
  {
    id: 'int-35', title: 'Títulos acima da média do gênero', level: 4, tags: ['janela', 'avg over', 'comparação'], db: 'streaming',
    q: "Liste os títulos cuja nota média é **maior que a nota média do seu gênero** (média de todas as avaliações do gênero). Colunas: `titulo`, `genero`, `media_titulo`, `media_genero` (ambas arredondadas a 2 casas; compare as médias antes de arredondar). Ordene por `genero` e depois por `titulo`.",
    sol: `WITH a AS (
  SELECT t.id, t.titulo, t.genero, av.nota
  FROM avaliacoes av
  JOIN titulos t ON t.id = av.titulo_id
), m AS (
  SELECT titulo, genero,
         AVG(nota) OVER (PARTITION BY id) AS media_titulo,
         AVG(nota) OVER (PARTITION BY genero) AS media_genero
  FROM a
)
SELECT DISTINCT titulo, genero, ROUND(media_titulo, 2) AS media_titulo, ROUND(media_genero, 2) AS media_genero
FROM m
WHERE media_titulo > media_genero
ORDER BY genero, titulo;`,
    ordered: true,
    hints: ["Você precisa de duas médias em níveis diferentes: por título e por gênero.", "Duas janelas na mesma consulta resolvem: `PARTITION BY id` e `PARTITION BY genero`.", "Compare as médias sem arredondar e use `DISTINCT` para ficar com uma linha por título."],
    exp: "A média do gênero precisa ser a média de **todas as avaliações** do gênero; calcular a média das médias dos títulos dá outro número quando os títulos têm quantidades diferentes de avaliações. Comparar valores já arredondados pode incluir ou excluir títulos no limite."
  },

  // ───────────── NÍVEL 5 ─────────────
  {
    id: 'int-36', title: 'Retenção por coorte', level: 5, tags: ['coorte', 'retenção', 'cte'], db: 'streaming',
    q: "Coorte = mês da **primeira visualização** de cada usuário. Para cada coorte, mostre `coorte` ('AAAA-MM'), `usuarios` (tamanho da coorte), `retidos` (quantos assistiram algo também no mês seguinte ao da coorte) e `taxa_pct` (retidos/usuarios × 100, arredondado a 1 casa). Ordene por `coorte`.",
    sol: `WITH v AS (
  SELECT DISTINCT usuario_id, strftime('%Y-%m', assistido_em) AS mes FROM visualizacoes
), c AS (
  SELECT usuario_id, MIN(mes) AS coorte FROM v GROUP BY usuario_id
)
SELECT c.coorte,
       COUNT(*) AS usuarios,
       COUNT(v.usuario_id) AS retidos,
       ROUND(100.0 * COUNT(v.usuario_id) / COUNT(*), 1) AS taxa_pct
FROM c
LEFT JOIN v ON v.usuario_id = c.usuario_id
          AND v.mes = strftime('%Y-%m', date(c.coorte || '-01', '+1 month'))
GROUP BY c.coorte
ORDER BY c.coorte;`,
    ordered: true,
    hints: ["Reduza as visualizações a pares distintos (usuário, mês).", "A coorte de cada usuário é o `MIN(mes)`.", "Faça `LEFT JOIN` da coorte com o mês seguinte (`date(coorte || '-01', '+1 month')`) e conte quem casou."],
    exp: "O `LEFT JOIN` com a condição do mês seguinte **no ON** mantém todo mundo da coorte e só preenche quem voltou; `COUNT(v.usuario_id)` conta apenas esses. Colocar a condição do mês no `WHERE` transformaria o LEFT em INNER e faria a coorte encolher para só os retidos (taxa sempre 100%)."
  },
  {
    id: 'int-37', title: 'Ilhas de meses consecutivos', level: 5, tags: ['gaps and islands', 'janela'], db: 'streaming',
    q: "Gaps and islands: para cada usuário, agrupe os meses em que assistiu algo em sequências de **meses consecutivos**. Mostre as sequências com **pelo menos 6 meses**: `usuario_id`, `inicio`, `fim` (ambos 'AAAA-MM') e `meses`. Ordene por `meses` decrescente, depois `usuario_id` e `inicio`.",
    sol: `WITH m AS (
  SELECT DISTINCT usuario_id, strftime('%Y-%m', assistido_em) AS mes FROM visualizacoes
), n AS (
  SELECT usuario_id, mes,
         CAST(substr(mes, 1, 4) AS INTEGER) * 12 + CAST(substr(mes, 6, 2) AS INTEGER) AS idx
  FROM m
), g AS (
  SELECT usuario_id, mes, idx - ROW_NUMBER() OVER (PARTITION BY usuario_id ORDER BY idx) AS grupo FROM n
)
SELECT usuario_id, MIN(mes) AS inicio, MAX(mes) AS fim, COUNT(*) AS meses
FROM g
GROUP BY usuario_id, grupo
HAVING COUNT(*) >= 6
ORDER BY meses DESC, usuario_id, inicio;`,
    ordered: true,
    hints: ["Transforme cada mês em um número sequencial: `ano * 12 + mes`.", "Subtraia `ROW_NUMBER()` desse número: dentro de uma sequência sem buracos, a diferença fica constante.", "Agrupe por usuário e por essa diferença; cada grupo é uma ilha."],
    exp: "O truque 'valor − ROW_NUMBER' dá o mesmo número para todos os elementos de uma sequência contínua, e um número novo depois de cada buraco. Subtrair a numeração direto do texto 'AAAA-MM' não funciona: dezembro → janeiro quebraria a sequência. Lembre-se de tirar duplicatas (`DISTINCT`) antes de numerar."
  },
  {
    id: 'int-38', title: 'Comprados juntos', level: 5, tags: ['self join', 'market basket'], db: 'loja',
    q: "Análise de cesta: encontre os **pares de produtos** que aparecem juntos no mesmo pedido em **3 ou mais pedidos**. Colunas: `produto_a`, `produto_b` (nomes, com o id de A menor que o de B) e `pedidos`. Ordene por `pedidos` decrescente, depois por `produto_a` e por `produto_b`.",
    sol: `SELECT pa.nome AS produto_a, pb.nome AS produto_b, COUNT(*) AS pedidos
FROM itens_pedido a
JOIN itens_pedido b ON b.pedido_id = a.pedido_id AND a.produto_id < b.produto_id
JOIN produtos pa ON pa.id = a.produto_id
JOIN produtos pb ON pb.id = b.produto_id
GROUP BY a.produto_id, b.produto_id
HAVING COUNT(*) >= 3
ORDER BY pedidos DESC, produto_a, produto_b;`,
    ordered: true,
    hints: ["Junte `itens_pedido` com ela mesma pelo `pedido_id`.", "Use `a.produto_id < b.produto_id` para não parear um produto com ele mesmo nem contar (A,B) e (B,A).", "Agrupe pelo par e filtre com `HAVING`."],
    exp: "A condição `<` no self join elimina pares repetidos e invertidos. Com `<>`, cada par apareceria duas vezes, e sem condição nenhuma cada produto formaria par consigo mesmo. Em tabelas grandes esse join cresce quadraticamente por pedido, então em produção é comum filtrar antes."
  },
  {
    id: 'int-39', title: 'Recompra em até 90 dias', level: 5, tags: ['janela', 'row_number', 'taxa'], db: 'loja',
    q: "Entre os clientes que fizeram pedido, qual porcentagem fez o **segundo pedido em até 90 dias** depois do primeiro? Considere pedidos de qualquer status. Colunas: `clientes` (total com pelo menos um pedido), `recompraram` e `taxa_pct` (arredondada a 1 casa).",
    sol: `WITH o AS (
  SELECT cliente_id, data_pedido,
         ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido, id) AS rn
  FROM pedidos
), par AS (
  SELECT p1.cliente_id, julianday(p2.data_pedido) - julianday(p1.data_pedido) AS dias
  FROM o p1
  LEFT JOIN o p2 ON p2.cliente_id = p1.cliente_id AND p2.rn = 2
  WHERE p1.rn = 1
)
SELECT COUNT(*) AS clientes,
       SUM(CASE WHEN dias <= 90 THEN 1 ELSE 0 END) AS recompraram,
       ROUND(100.0 * SUM(CASE WHEN dias <= 90 THEN 1 ELSE 0 END) / COUNT(*), 1) AS taxa_pct
FROM par;`,
    ordered: false,
    hints: ["Numere os pedidos de cada cliente por data com `ROW_NUMBER`.", "Junte o pedido 1 com o pedido 2 do mesmo cliente com `LEFT JOIN` (há quem tenha só um pedido).", "Conte quem tem diferença de até 90 dias; NULL (sem segundo pedido) não conta."],
    exp: "O denominador são todos os clientes com pedido; quem nunca voltou fica com `dias` NULL e entra só no total. Usar `INNER JOIN` com o segundo pedido calcula a taxa só entre quem voltou, inflando o número. Compare o segundo pedido com o primeiro, não com 'qualquer pedido anterior'."
  },
  {
    id: 'int-40', title: 'A maior sequência de débitos', level: 5, tags: ['gaps and islands', 'janela', 'banco'], db: 'banco',
    q: "Para cada conta, qual foi a **maior sequência de débitos seguidos** (sem nenhum crédito no meio, em ordem de `data`)? Débitos: 'pix enviado', 'saque', 'pagamento', 'transferência enviada'. Colunas: `conta_id`, `titular`, `maior_sequencia`. Ordene por `conta_id`. Contas sem débito não precisam aparecer.",
    sol: `WITH t AS (
  SELECT conta_id, id, data,
         CASE WHEN tipo IN ('pix enviado', 'saque', 'pagamento', 'transferência enviada') THEN 1 ELSE 0 END AS debito
  FROM transacoes
), g AS (
  SELECT conta_id, debito,
         ROW_NUMBER() OVER (PARTITION BY conta_id ORDER BY data, id)
       - ROW_NUMBER() OVER (PARTITION BY conta_id, debito ORDER BY data, id) AS grupo
  FROM t
), s AS (
  SELECT conta_id, grupo, COUNT(*) AS tam FROM g WHERE debito = 1 GROUP BY conta_id, grupo
)
SELECT s.conta_id, c.titular, MAX(tam) AS maior_sequencia
FROM s
JOIN contas c ON c.id = s.conta_id
GROUP BY s.conta_id, c.titular
ORDER BY s.conta_id;`,
    ordered: true,
    hints: ["Marque cada transação como débito (1) ou crédito (0).", "A diferença entre a numeração geral e a numeração dentro do mesmo tipo é constante dentro de cada sequência.", "Agrupe os débitos por essa diferença, conte, e pegue o máximo por conta."],
    exp: "Duas numerações (`ROW_NUMBER` geral menos `ROW_NUMBER` por tipo) identificam cada bloco contínuo do mesmo tipo: é o 'gaps and islands' por categoria. Contar débitos por conta com `GROUP BY` simples dá o total, não a maior sequência."
  },
  {
    id: 'int-41', title: 'Mediana por departamento', level: 5, tags: ['mediana', 'janela', 'partition'], db: 'rh',
    q: "Calcule a **mediana do salário em cada departamento** (média dos dois do meio quando a quantidade for par). Colunas: `departamento` (nome), `funcionarios`, `mediana`. Ordene por `departamento`.",
    sol: `WITH o AS (
  SELECT departamento_id, salario,
         ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario) AS rn,
         COUNT(*) OVER (PARTITION BY departamento_id) AS n
  FROM funcionarios
)
SELECT d.nome AS departamento, MAX(o.n) AS funcionarios, AVG(o.salario) AS mediana
FROM o
JOIN departamentos d ON d.id = o.departamento_id
WHERE o.rn IN ((o.n + 1) / 2, (o.n + 2) / 2)
GROUP BY d.id, d.nome
ORDER BY departamento;`,
    ordered: true,
    hints: ["É a mediana da empresa, mas com `PARTITION BY departamento_id` nas duas janelas.", "Filtre as posições do meio e faça `AVG` agrupando por departamento.", "`n` é igual em todas as linhas do grupo, então `MAX(n)` recupera o tamanho."],
    exp: "Particionar a numeração e a contagem por departamento faz o truque da mediana valer para cada grupo. Esquecer o `PARTITION BY` em uma das janelas mistura posições de um departamento com o total da empresa e escolhe as linhas erradas."
  },
  {
    id: 'int-42', title: 'Risco de churn', level: 5, tags: ['churn', 'datas', 'subconsulta'], db: 'streaming',
    q: "Considere como 'hoje' a data da visualização mais recente da base. Liste usuários que **não assistem nada há mais de 90 dias**. Colunas: `usuario_id`, `nome`, `ultima_vez` ('AAAA-MM-DD') e `dias_sem_assistir` (inteiro). Ordene por `dias_sem_assistir` decrescente e depois por `usuario_id`.",
    sol: `WITH ref AS (
  SELECT date(MAX(assistido_em)) AS hoje FROM visualizacoes
), u AS (
  SELECT usuario_id, date(MAX(assistido_em)) AS ultima_vez FROM visualizacoes GROUP BY usuario_id
)
SELECT u.usuario_id, us.nome, u.ultima_vez,
       CAST(julianday(ref.hoje) - julianday(u.ultima_vez) AS INTEGER) AS dias_sem_assistir
FROM u
CROSS JOIN ref
JOIN usuarios us ON us.id = u.usuario_id
WHERE julianday(ref.hoje) - julianday(u.ultima_vez) > 90
ORDER BY dias_sem_assistir DESC, u.usuario_id;`,
    ordered: true,
    hints: ["Calcule a data de referência (`MAX(assistido_em)`) numa CTE de uma linha.", "Calcule a última visualização de cada usuário.", "Diferença em dias: `julianday(hoje) - julianday(ultima_vez)`."],
    exp: "Usar a data máxima da própria base como 'hoje' deixa a análise reprodutível; `date('now')` mudaria o resultado a cada dia. Quem nunca assistiu nada não aparece aqui; em uma análise real você faria `LEFT JOIN` a partir de `usuarios` para incluí-los."
  },
  {
    id: 'int-43', title: 'O fundo do poço de cada conta', level: 5, tags: ['janela', 'running total', 'min'], db: 'banco',
    q: "Simule o saldo corrido de cada conta a partir de zero (créditos: 'depósito', 'pix recebido', 'transferência recebida'; o resto é débito), em ordem de `data`. Liste as contas cujo saldo corrido **ficou negativo em algum momento**: `conta_id`, `titular`, `menor_saldo` (arredondado a 2 casas). Ordene por `menor_saldo` crescente.",
    sol: `WITH m AS (
  SELECT conta_id, id, data,
         CASE WHEN tipo IN ('depósito', 'pix recebido', 'transferência recebida') THEN valor ELSE -valor END AS mov
  FROM transacoes
), s AS (
  SELECT conta_id, SUM(mov) OVER (PARTITION BY conta_id ORDER BY data, id) AS saldo FROM m
)
SELECT s.conta_id, c.titular, ROUND(MIN(s.saldo), 2) AS menor_saldo
FROM s
JOIN contas c ON c.id = s.conta_id
GROUP BY s.conta_id, c.titular
HAVING MIN(s.saldo) < 0
ORDER BY menor_saldo;`,
    ordered: true,
    hints: ["Calcule o movimento com sinal e o saldo corrido por conta (`PARTITION BY conta_id`).", "Depois agregue: o menor saldo por conta é `MIN(saldo)`.", "Filtre os grupos com `HAVING MIN(saldo) < 0`."],
    exp: "Janela e agregação não se misturam no mesmo nível: primeiro calcule o saldo corrido (janela), depois agregue o resultado (MIN). Checar só o saldo final esconde contas que ficaram no vermelho no meio do caminho e depois se recuperaram."
  },
  {
    id: 'int-44', title: 'Quanto dura cada projeto', level: 5, tags: ['datas', 'coalesce', 'fan-out'], db: 'rh',
    q: "Para cada projeto, calcule a duração em dias de `inicio` até `fim`; se `fim` for NULL (projeto em andamento), use '2026-12-31' como data de corte. Mostre `projeto`, `departamento` (nome), `dias` (inteiro), `horas_alocadas` (soma das horas em `alocacoes`, 0 se não houver) e `situacao` ('em andamento' ou 'encerrado'). Ordene por `dias` decrescente.",
    sol: `SELECT p.nome AS projeto, d.nome AS departamento,
       CAST(julianday(COALESCE(p.fim, '2026-12-31')) - julianday(p.inicio) AS INTEGER) AS dias,
       COALESCE((SELECT SUM(horas) FROM alocacoes a WHERE a.projeto_id = p.id), 0) AS horas_alocadas,
       CASE WHEN p.fim IS NULL THEN 'em andamento' ELSE 'encerrado' END AS situacao
FROM projetos p
JOIN departamentos d ON d.id = p.departamento_id
ORDER BY dias DESC;`,
    ordered: true,
    hints: ["`COALESCE(fim, '2026-12-31')` substitui o NULL pela data de corte.", "Para as horas, use uma subconsulta escalar (ou junte uma agregação prévia) para não multiplicar linhas.", "`CASE WHEN fim IS NULL` define a situação."],
    exp: "Fazer `JOIN alocacoes` e `GROUP BY projeto` também funcionaria, mas se você somasse algo de outra tabela no mesmo join (por exemplo, salários) a soma seria multiplicada pelo número de alocações. Subconsulta escalar ou agregação antes do join evitam esse fan-out. E `julianday(NULL)` dá NULL: sem o `COALESCE`, os projetos em andamento ficariam sem duração."
  }
];
