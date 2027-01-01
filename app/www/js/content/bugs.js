window.FR = window.FR || {};
FR.bugs = [
  // ───────────── NÍVEL 1 ─────────────
  {
    id: 'bug-01', title: 'A vírgula que sumiu', level: 1, db: 'gatos',
    q: "A consulta deveria listar `nome` e `peso_kg` dos gatos com mais de 5 kg, do mais pesado para o mais leve. Ela roda, mas devolve só uma coluna. Conserte.",
    broken: `SELECT nome peso_kg
FROM gatos
WHERE peso_kg > 5
ORDER BY peso_kg DESC;`,
    sol: `SELECT nome, peso_kg
FROM gatos
WHERE peso_kg > 5
ORDER BY peso_kg DESC;`,
    ordered: true,
    hint: "Sem vírgula, a segunda palavra vira outra coisa para o SQL. O quê?",
    exp: "Sem a vírgula, `nome peso_kg` significa 'a coluna nome com o apelido peso_kg' (o `AS` é opcional). Não dá erro, por isso é um bug traiçoeiro: o resultado tem uma coluna só, com nomes de gatos sob o título errado. E, de quebra, o `ORDER BY peso_kg` passa a ordenar pelo apelido, ou seja, pelos nomes em ordem alfabética inversa."
  },
  {
    id: 'bug-02', title: 'Procurando o nada com =', level: 1, db: 'gatos',
    q: "Deveria listar `nome` e `cor` dos gatos de rua (sem tutor), em ordem de `nome`. Volta vazio.",
    broken: `SELECT nome, cor
FROM gatos
WHERE tutor_id = NULL
ORDER BY nome;`,
    sol: `SELECT nome, cor
FROM gatos
WHERE tutor_id IS NULL
ORDER BY nome;`,
    ordered: true,
    hint: "NULL não é um valor que se compara com `=`.",
    exp: "Qualquer comparação com NULL usando `=` dá UNKNOWN (desconhecido, que o SQLite mostra como NULL), e o `WHERE` só deixa passar o que é verdadeiro. Para testar ausência de valor use `IS NULL` (e `IS NOT NULL` para o contrário)."
  },
  {
    id: 'bug-03', title: 'Maiúscula faz diferença', level: 1, db: 'gatos',
    q: "Deveria listar o `nome` dos gatos de cor preta, em ordem alfabética. A Frida está indignada: ela não aparece.",
    broken: `SELECT nome
FROM gatos
WHERE cor = 'Preta'
ORDER BY nome;`,
    sol: `SELECT nome
FROM gatos
WHERE cor = 'preta'
ORDER BY nome;`,
    alt: [`SELECT nome FROM gatos WHERE lower(cor) = 'preta' ORDER BY nome;`],
    ordered: true,
    hint: "Espie como as cores estão gravadas na tabela.",
    exp: "Com `=`, o SQLite compara texto diferenciando maiúsculas e minúsculas: 'Preta' não é 'preta'. Em MySQL e SQL Server a comparação costuma ignorar a caixa por causa da collation padrão, então o mesmo código pode funcionar lá e falhar aqui. Para não depender disso, use `lower(cor) = 'preta'`."
  },
  {
    id: 'bug-04', title: 'O "diferente" que esqueceu o NULL', level: 1, db: 'rh',
    q: "O RH quer revisar os departamentos que **não** ficam em São Paulo, inclusive o que ainda não tem `local` cadastrado. Colunas `nome` e `local`, em ordem de `nome`. O departamento sem local não aparece.",
    broken: `SELECT nome, local
FROM departamentos
WHERE local <> 'São Paulo'
ORDER BY nome;`,
    sol: `SELECT nome, local
FROM departamentos
WHERE local <> 'São Paulo' OR local IS NULL
ORDER BY nome;`,
    alt: [`SELECT nome, local FROM departamentos WHERE COALESCE(local, '') <> 'São Paulo' ORDER BY nome;`, `SELECT nome, local FROM departamentos WHERE local IS NOT 'São Paulo' ORDER BY nome;`],
    ordered: true,
    hint: "Quanto vale `NULL <> 'São Paulo'`: verdadeiro, falso ou desconhecido? E o que o WHERE faz com o desconhecido?",
    exp: "`NULL <> 'São Paulo'` não é verdadeiro, é desconhecido, e o `WHERE` só deixa passar o que é verdadeiro. Todo filtro de negação (`<>`, `NOT IN`, `NOT LIKE`) deixa de fora, sem aviso, as linhas com NULL. Quando elas devem entrar, diga isso explicitamente com `OR local IS NULL` ou `COALESCE`. O padrão também tem `local IS DISTINCT FROM 'São Paulo'` (PostgreSQL, SQLite e SQL Server 2022); no SQLite, `local IS NOT 'São Paulo'` faz o mesmo."
  },
  {
    id: 'bug-05', title: 'AND e OR brigando', level: 1, db: 'gatos',
    q: "Deveria listar `nome`, `cor` e `peso_kg` dos gatos **pretos ou cinza** que pesam **mais de 4 kg**, em ordem de `nome`. Aparece gato preto magrinho no meio.",
    broken: `SELECT nome, cor, peso_kg
FROM gatos
WHERE cor = 'preta' OR cor = 'cinza' AND peso_kg > 4
ORDER BY nome;`,
    sol: `SELECT nome, cor, peso_kg
FROM gatos
WHERE (cor = 'preta' OR cor = 'cinza') AND peso_kg > 4
ORDER BY nome;`,
    alt: [`SELECT nome, cor, peso_kg FROM gatos WHERE cor IN ('preta', 'cinza') AND peso_kg > 4 ORDER BY nome;`],
    ordered: true,
    hint: "Quem o SQL avalia primeiro: AND ou OR?",
    exp: "`AND` tem precedência sobre `OR`, então o filtro original vira 'preta (de qualquer peso) OU (cinza e mais de 4 kg)'. Parênteses, ou `cor IN ('preta', 'cinza')`, deixam a intenção explícita. Em revisão de código, desconfie de todo `WHERE` que mistura `AND` e `OR` sem parênteses: mesmo quando está certo, o próximo leitor não tem como saber."
  },
  {
    id: 'bug-06', title: 'LIKE sem curinga', level: 1, db: 'loja',
    q: "Deveria listar `nome` e `preco` dos produtos cujo nome **começa com** 'Livro', em ordem de `preco`. Volta vazio. (Cuidado: o catálogo também tem um 'Marcador de Livro', que não começa com 'Livro'.)",
    setup: "INSERT INTO produtos (id, nome, categoria_id, preco, estoque, ativo) VALUES (901, 'Marcador de Livro', 8, 9.9, 40, 1);",
    broken: `SELECT nome, preco
FROM produtos
WHERE nome LIKE 'Livro'
ORDER BY preco;`,
    sol: `SELECT nome, preco
FROM produtos
WHERE nome LIKE 'Livro%'
ORDER BY preco;`,
    ordered: true,
    hint: "Sem `%` ou `_`, o LIKE compara o texto inteiro.",
    exp: "`LIKE 'Livro'` só casa com o texto exatamente 'Livro'. O `%` representa qualquer sequência de caracteres: `'Livro%'` = começa com Livro; `'%Livro%'` seria 'contém Livro' e traria o marcador junto. No SQLite o LIKE ignora maiúsculas e minúsculas para letras ASCII (sem acento), diferente do `=`."
  },
  {
    id: 'bug-07', title: 'O pódio de cabeça para baixo', level: 1, db: 'loja',
    q: "Deveria mostrar `nome` e `preco` dos **3 produtos mais caros**, do mais caro para o mais barato. Veio a lista da promoção.",
    broken: `SELECT nome, preco
FROM produtos
ORDER BY preco
LIMIT 3;`,
    sol: `SELECT nome, preco
FROM produtos
ORDER BY preco DESC
LIMIT 3;`,
    ordered: true,
    hint: "Qual é a direção padrão do ORDER BY?",
    exp: "O padrão do `ORDER BY` é `ASC` (crescente), então o `LIMIT 3` pegou os três mais baratos. Para os mais caros, ordene com `DESC` antes de limitar. Um teste rápido pega esse bug: o primeiro preço do resultado deveria ser igual a `SELECT MAX(preco) FROM produtos`. E, se houver empate no último lugar do pódio, o `LIMIT` corta um dos empatados arbitrariamente; acrescente um desempate (`, nome`) quando o resultado precisar ser estável."
  },

  // ───────────── NÍVEL 2 ─────────────
  {
    id: 'bug-08', title: 'WHERE no lugar do HAVING', level: 2, db: 'loja',
    q: "Deveria listar `estado` e `clientes` (quantidade) dos estados com **mais de 4 clientes**, ordenando por `clientes` decrescente e depois por `estado`. Dá erro.",
    broken: `SELECT estado, COUNT(*) AS clientes
FROM clientes
WHERE COUNT(*) > 4
GROUP BY estado
ORDER BY clientes DESC, estado;`,
    sol: `SELECT estado, COUNT(*) AS clientes
FROM clientes
GROUP BY estado
HAVING COUNT(*) > 4
ORDER BY clientes DESC, estado;`,
    ordered: true,
    hint: "Filtro sobre linhas ou sobre grupos?",
    exp: "O `WHERE` é avaliado antes do agrupamento, quando ainda não existe contagem: por isso o SQLite responde 'misuse of aggregate: COUNT()'. Condições sobre agregações vão no `HAVING`, que roda depois do `GROUP BY`."
  },
  {
    id: 'bug-09', title: 'A coluna que faltou no GROUP BY', level: 2, db: 'loja',
    q: "Deveria contar clientes por **cidade e estado**: colunas `cidade`, `estado`, `clientes`, ordenadas por `estado` e depois `cidade`. Faltam cidades no resultado e ninguém viu erro.",
    broken: `SELECT cidade, estado, COUNT(*) AS clientes
FROM clientes
GROUP BY estado
ORDER BY estado, cidade;`,
    sol: `SELECT cidade, estado, COUNT(*) AS clientes
FROM clientes
GROUP BY estado, cidade
ORDER BY estado, cidade;`,
    ordered: true,
    hint: "Toda coluna do SELECT que não é agregada deveria estar no GROUP BY.",
    exp: "O SQLite (e o MySQL sem `ONLY_FULL_GROUP_BY`) aceita colunas fora do `GROUP BY` e devolve um valor de uma linha qualquer do grupo. PostgreSQL, SQL Server e Oracle dariam erro. Aqui SP tem São Paulo e Campinas, mas só uma delas apareceu, com a contagem do estado inteiro."
  },
  {
    id: 'bug-10', title: 'COUNT que pula gente', level: 2, db: 'loja',
    q: "Deveria mostrar o total de clientes por estado: `estado`, `clientes`, ordenado por `estado`. Em alguns estados o número veio menor do que o cadastro.",
    broken: `SELECT estado, COUNT(email) AS clientes
FROM clientes
GROUP BY estado
ORDER BY estado;`,
    sol: `SELECT estado, COUNT(*) AS clientes
FROM clientes
GROUP BY estado
ORDER BY estado;`,
    ordered: true,
    hint: "O que `COUNT(coluna)` faz com NULL?",
    exp: "`COUNT(coluna)` conta só valores não nulos; três clientes não têm e-mail e sumiram da conta. Para contar linhas use `COUNT(*)`. `COUNT(email)` é a escolha certa quando a pergunta é 'quantos têm e-mail'."
  },
  {
    id: 'bug-11', title: 'Percentual zerado', level: 2, db: 'gatos',
    q: "Deveria mostrar o percentual de castrados entre os gatos **que têm tutor** (`tutor_id` preenchido), numa coluna `pct`, arredondado a 1 casa. O resultado é 0.",
    broken: `SELECT ROUND(SUM(castrado) / COUNT(*) * 100, 1) AS pct
FROM gatos
WHERE tutor_id IS NOT NULL;`,
    sol: `SELECT ROUND(100.0 * SUM(castrado) / COUNT(*), 1) AS pct
FROM gatos
WHERE tutor_id IS NOT NULL;`,
    ordered: false,
    hint: "Inteiro dividido por inteiro dá...?",
    exp: "`SUM(castrado)` e `COUNT(*)` são inteiros, e no SQLite (como no PostgreSQL e no SQL Server) a divisão entre inteiros descarta a parte decimal: 18/23 = 0. Multiplicar por `100.0` primeiro força a conta em ponto flutuante (78,3). Só trocar a ordem para `SUM(castrado) * 100 / COUNT(*)` ainda é divisão inteira e daria 78. MySQL e Oracle devolvem decimal nessa divisão, por isso o bug passa despercebido quando a consulta é levada de um banco para outro."
  },
  {
    id: 'bug-12', title: 'O último dia escapou', level: 2, db: 'loja',
    q: "Deveria listar `id`, `metodo`, `valor` e `pago_em` dos pagamentos feitos em **junho de 2025**, em ordem de `pago_em`. Falta o pagamento do dia 30.",
    broken: `SELECT id, metodo, valor, pago_em
FROM pagamentos
WHERE pago_em BETWEEN '2025-06-01' AND '2025-06-30'
ORDER BY pago_em;`,
    sol: `SELECT id, metodo, valor, pago_em
FROM pagamentos
WHERE pago_em >= '2025-06-01' AND pago_em < '2025-07-01'
ORDER BY pago_em;`,
    alt: [`SELECT id, metodo, valor, pago_em FROM pagamentos WHERE strftime('%Y-%m', pago_em) = '2025-06' ORDER BY pago_em;`],
    ordered: true,
    hint: "`pago_em` tem data **e hora**. '2025-06-30 19:55:00' é menor ou maior que '2025-06-30'?",
    exp: "Como texto, '2025-06-30 19:55:00' é maior que '2025-06-30', então fica fora do `BETWEEN`. O padrão seguro para períodos é o intervalo semiaberto: `>= início AND < dia seguinte ao fim`. O mesmo acontece em qualquer banco com colunas de data e hora."
  },
  {
    id: 'bug-13', title: 'O departamento que sumiu do relatório', level: 2, db: 'rh',
    q: "Deveria listar **todos** os departamentos com a quantidade de funcionários de cada um (0 se não houver): `nome`, `funcionarios`, ordenado por `nome`. O departamento vazio não aparece.",
    broken: `SELECT d.nome, COUNT(f.id) AS funcionarios
FROM departamentos d
JOIN funcionarios f ON f.departamento_id = d.id
GROUP BY d.id, d.nome
ORDER BY d.nome;`,
    sol: `SELECT d.nome, COUNT(f.id) AS funcionarios
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
GROUP BY d.id, d.nome
ORDER BY d.nome;`,
    ordered: true,
    hint: "Qual tipo de JOIN mantém o lado esquerdo mesmo sem par?",
    exp: "O `INNER JOIN` descarta departamentos sem funcionários antes de agrupar. Com `LEFT JOIN`, o departamento fica com colunas de funcionário NULL, e `COUNT(f.id)` dá 0. Sinal de alerta: o relatório tem menos linhas que a tabela `departamentos`. Sempre que a pergunta disser 'todos', parta da tabela que define o 'todos' e junte o resto com `LEFT JOIN`."
  },
  {
    id: 'bug-14', title: 'O fantasma conta como um', level: 2, db: 'rh',
    q: "Deveria listar todos os departamentos com a quantidade de funcionários (0 se não houver): `nome`, `funcionarios`, ordenado por `nome`. O LEFT JOIN já está lá, mas o departamento vazio aparece com 1.",
    broken: `SELECT d.nome, COUNT(*) AS funcionarios
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
GROUP BY d.id, d.nome
ORDER BY d.nome;`,
    sol: `SELECT d.nome, COUNT(f.id) AS funcionarios
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
GROUP BY d.id, d.nome
ORDER BY d.nome;`,
    ordered: true,
    hint: "Depois do LEFT JOIN, o departamento vazio ainda é uma linha.",
    exp: "O `LEFT JOIN` gera uma linha para o departamento sem par, com as colunas de `funcionarios` em NULL. `COUNT(*)` conta essa linha; `COUNT(f.id)` ignora o NULL e dá 0. É a dupla clássica de bugs com LEFT JOIN."
  },
  {
    id: 'bug-15', title: 'Cliente em dobro', level: 2, db: 'loja',
    q: "Deveria listar o `nome` de cada cliente que já comprou algum produto da categoria 'Eletrônicos' (`categoria_id = 2`, pedidos de qualquer status), **sem repetir**, em ordem alfabética. Tem nome aparecendo várias vezes.",
    broken: `SELECT c.nome
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN produtos pr ON pr.id = i.produto_id
WHERE pr.categoria_id = 2
ORDER BY c.nome;`,
    sol: `SELECT DISTINCT c.nome
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN produtos pr ON pr.id = i.produto_id
WHERE pr.categoria_id = 2
ORDER BY c.nome;`,
    alt: [`SELECT c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id WHERE p.cliente_id = c.id AND pr.categoria_id = 2) ORDER BY c.nome;`],
    ordered: true,
    hint: "Cada item eletrônico comprado gera uma linha do cliente.",
    exp: "O join devolve uma linha por item, então quem comprou dois eletrônicos aparece duas vezes. `DISTINCT` resolve; `EXISTS` é ainda melhor, porque responde 'comprou ou não' sem gerar as linhas repetidas. (Aqui não há dois clientes com o mesmo nome; se houvesse, o `DISTINCT` só no nome juntaria os dois.)"
  },

  // ───────────── NÍVEL 3 ─────────────
  {
    id: 'bug-16', title: 'O LEFT JOIN que virou INNER', level: 3, db: 'loja',
    q: "Deveria listar **todos os clientes** com quantos pedidos **cancelados** cada um tem (0 para quem não tem): `nome`, `cancelados`, ordenado por `cancelados` decrescente e depois por `nome`. Só aparecem clientes com cancelamento.",
    broken: `SELECT c.nome, COUNT(p.id) AS cancelados
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'cancelado'
GROUP BY c.id, c.nome
ORDER BY cancelados DESC, c.nome;`,
    sol: `SELECT c.nome, COUNT(p.id) AS cancelados
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'cancelado'
GROUP BY c.id, c.nome
ORDER BY cancelados DESC, c.nome;`,
    ordered: true,
    hint: "Para as linhas sem par, `p.status` é NULL. O que o WHERE faz com elas?",
    exp: "O `WHERE p.status = 'cancelado'` descarta as linhas em que o pedido é NULL, ou seja, justamente quem não tem par: o LEFT JOIN vira INNER na prática. A condição sobre a tabela da direita precisa ir no `ON`."
  },
  {
    id: 'bug-17', title: 'NOT IN e o NULL escondido', level: 3, db: 'rh',
    q: "Deveria listar o `nome` dos funcionários que **não gerenciam ninguém** (ninguém tem `gerente_id` apontando para eles), em ordem alfabética. Volta vazio.",
    broken: `SELECT nome
FROM funcionarios
WHERE id NOT IN (SELECT gerente_id FROM funcionarios)
ORDER BY nome;`,
    sol: `SELECT f.nome
FROM funcionarios f
WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.gerente_id = f.id)
ORDER BY f.nome;`,
    alt: [`SELECT nome FROM funcionarios WHERE id NOT IN (SELECT gerente_id FROM funcionarios WHERE gerente_id IS NOT NULL) ORDER BY nome;`],
    ordered: true,
    hint: "A CEO não tem gerente. O que aparece na subconsulta por causa disso?",
    exp: "A subconsulta contém um NULL (o `gerente_id` da CEO). `x NOT IN (1, 2, NULL)` nunca é verdadeiro: no melhor caso é desconhecido. Então nenhuma linha passa. `NOT EXISTS` não sofre com isso; outra saída é filtrar `gerente_id IS NOT NULL` na subconsulta."
  },
  {
    id: 'bug-18', title: 'Frete multiplicado', level: 3, db: 'loja',
    q: "Deveria mostrar, para cada cliente, `nome`, `pedidos` (quantidade de pedidos), `frete_total` (soma do frete dos pedidos) e `itens` (soma das quantidades compradas), considerando só os pedidos entregues. Ordene por `frete_total` decrescente e depois por `nome`. O frete e a contagem de pedidos vieram inflados.",
    broken: `SELECT c.nome, COUNT(p.id) AS pedidos, SUM(p.frete) AS frete_total, SUM(i.quantidade) AS itens
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status = 'entregue'
GROUP BY c.id, c.nome
ORDER BY frete_total DESC, c.nome;`,
    sol: `WITH it AS (
  SELECT pedido_id, SUM(quantidade) AS qtd FROM itens_pedido GROUP BY pedido_id
)
SELECT c.nome, COUNT(p.id) AS pedidos, ROUND(SUM(p.frete), 2) AS frete_total, SUM(it.qtd) AS itens
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN it ON it.pedido_id = p.id
WHERE p.status = 'entregue'
GROUP BY c.id, c.nome
ORDER BY frete_total DESC, c.nome;`,
    ordered: true,
    hint: "Um pedido com 3 itens vira quantas linhas depois do join?",
    exp: "Depois do join com `itens_pedido`, cada pedido se repete uma vez por item, e o frete (que é do pedido) é somado várias vezes: é o fan-out. Agregue os itens por pedido antes (CTE) e só então junte, para manter uma linha por pedido."
  },
  {
    id: 'bug-19', title: 'Texto não é número', level: 3, db: 'rh',
    q: "Deveria listar `nome` e `data_admissao` de quem foi contratado em **2020**, em ordem de `data_admissao`. Volta vazio, mesmo existindo contratações em 2020.",
    broken: `SELECT nome, data_admissao
FROM funcionarios
WHERE strftime('%Y', data_admissao) = 2020
ORDER BY data_admissao;`,
    sol: `SELECT nome, data_admissao
FROM funcionarios
WHERE strftime('%Y', data_admissao) = '2020'
ORDER BY data_admissao;`,
    alt: [`SELECT nome, data_admissao FROM funcionarios WHERE CAST(strftime('%Y', data_admissao) AS INTEGER) = 2020 ORDER BY data_admissao;`, `SELECT nome, data_admissao FROM funcionarios WHERE data_admissao >= '2020-01-01' AND data_admissao < '2021-01-01' ORDER BY data_admissao;`],
    ordered: true,
    hint: "Qual é o tipo do que `strftime` devolve?",
    exp: "`strftime` devolve **texto** ('2020'), e no SQLite o texto '2020' não é igual ao inteiro 2020 quando nenhum dos lados é uma coluna com afinidade numérica. Compare com '2020', converta com `CAST`, ou (melhor para índices) filtre por intervalo de datas."
  },
  {
    id: 'bug-20', title: 'Janela no WHERE', level: 3, db: 'loja',
    q: "Deveria listar `categoria_id`, `nome` e `preco` do produto mais caro de cada categoria, ordenado por `categoria_id`. Dá erro.",
    broken: `SELECT categoria_id, nome, preco
FROM produtos
WHERE ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) = 1
ORDER BY categoria_id;`,
    sol: `WITH r AS (
  SELECT categoria_id, nome, preco,
         ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rn
  FROM produtos
)
SELECT categoria_id, nome, preco FROM r WHERE rn = 1 ORDER BY categoria_id;`,
    ordered: true,
    hint: "Em que momento da execução as funções de janela são calculadas?",
    exp: "Funções de janela são calculadas depois do `WHERE`, `GROUP BY` e `HAVING`, então não podem ser usadas para filtrar na mesma consulta. Calcule numa CTE ou subconsulta e filtre por fora. (Snowflake, BigQuery e DuckDB têm a cláusula `QUALIFY` para isso; o SQLite não tem.)"
  },
  {
    id: 'bug-21', title: 'Média de médias', level: 3, db: 'streaming',
    q: "O time de conteúdo quer a nota média de cada `genero`, em que **cada avaliação pesa igual** (soma de todas as notas do gênero dividida pela quantidade de avaliações). Colunas `genero` e `media` (2 casas), ordenadas por `genero`. Em alguns gêneros o número não bate com a conta feita na planilha.",
    broken: `WITH por_titulo AS (
  SELECT t.genero, t.id, AVG(a.nota) AS media
  FROM avaliacoes a
  JOIN titulos t ON t.id = a.titulo_id
  GROUP BY t.genero, t.id
)
SELECT genero, ROUND(AVG(media), 2) AS media
FROM por_titulo
GROUP BY genero
ORDER BY genero;`,
    sol: `SELECT t.genero, ROUND(AVG(a.nota), 2) AS media
FROM avaliacoes a
JOIN titulos t ON t.id = a.titulo_id
GROUP BY t.genero
ORDER BY t.genero;`,
    alt: [`WITH por_titulo AS (SELECT t.genero, SUM(a.nota) AS soma, COUNT(*) AS qtd FROM avaliacoes a JOIN titulos t ON t.id = a.titulo_id GROUP BY t.genero, t.id) SELECT genero, ROUND(1.0 * SUM(soma) / SUM(qtd), 2) FROM por_titulo GROUP BY genero ORDER BY genero;`],
    ordered: true,
    hint: "Num gênero com um título de 4 avaliações e outro de 8, quanto pesa cada avaliação na média das médias?",
    exp: "A média das médias dá o mesmo peso a cada **título**, não a cada avaliação: as 4 notas de um documentário valem tanto quanto as 8 do outro. Por isso só bate quando os títulos têm a mesma quantidade de avaliações (ficção científica, com 7 e 7, coincide). Calcule a média direto sobre as linhas de origem ou, se precisar da etapa intermediária, leve `SUM` e `COUNT` e divida só no fim. O mesmo erro aparece ao tirar a média de percentuais ou de tickets médios por loja."
  },
  {
    id: 'bug-22', title: 'Média de contagem', level: 3, db: 'loja',
    q: "Deveria mostrar a **média de pedidos por cliente** (considerando só quem fez pedido), numa coluna `media`, arredondada a 2 casas. Dá erro.",
    broken: `SELECT ROUND(AVG(COUNT(*)), 2) AS media
FROM pedidos
GROUP BY cliente_id;`,
    sol: `SELECT ROUND(AVG(qtd), 2) AS media
FROM (SELECT cliente_id, COUNT(*) AS qtd FROM pedidos GROUP BY cliente_id);`,
    alt: [`SELECT ROUND(1.0 * COUNT(*) / COUNT(DISTINCT cliente_id), 2) FROM pedidos;`],
    ordered: false,
    hint: "Agregação dentro de agregação precisa de dois níveis de consulta.",
    exp: "Não dá para aninhar agregações no mesmo `SELECT` (o SQLite reclama: 'misuse of aggregate function COUNT()'). Calcule as contagens numa subconsulta e tire a média por fora. Alternativa direta: total de pedidos dividido pelo número de clientes distintos, com `1.0 *` para fugir da divisão inteira."
  },
  {
    id: 'bug-23', title: 'Soma que vira NULL', level: 3, db: 'rh',
    q: "Deveria listar **todos** os funcionários com o total de horas alocadas em projetos: `nome`, `horas` (0 para quem não tem alocação). Ordene por `horas` decrescente e depois por `nome`. Quem não tem alocação aparece com NULL em vez de 0.",
    broken: `SELECT f.nome, SUM(a.horas) AS horas
FROM funcionarios f
LEFT JOIN alocacoes a ON a.funcionario_id = f.id
GROUP BY f.id, f.nome
ORDER BY horas DESC, f.nome;`,
    sol: `SELECT f.nome, COALESCE(SUM(a.horas), 0) AS horas
FROM funcionarios f
LEFT JOIN alocacoes a ON a.funcionario_id = f.id
GROUP BY f.id, f.nome
ORDER BY horas DESC, f.nome;`,
    alt: [`SELECT f.nome, TOTAL(a.horas) AS horas FROM funcionarios f LEFT JOIN alocacoes a ON a.funcionario_id = f.id GROUP BY f.id ORDER BY horas DESC, f.nome;`],
    ordered: true,
    hint: "Quanto vale `SUM` de um grupo em que todos os valores são NULL?",
    exp: "`SUM` de um grupo só com NULL dá NULL, não 0. Envolva com `COALESCE(SUM(...), 0)`. O SQLite também tem `TOTAL()`, que devolve 0.0 nesse caso, mas não existe em outros bancos."
  },
  {
    id: 'bug-24', title: 'Conta de data que não é data', level: 3, db: 'loja',
    q: "Deveria listar `id`, `data_pedido` e `status` dos pedidos dos **30 dias anteriores a 2026-12-13**, ou seja, de 2026-11-13 até 2026-12-13 (inclusive), em ordem de `data_pedido`. Veio a tabela inteira.",
    broken: `SELECT id, data_pedido, status
FROM pedidos
WHERE data_pedido >= date('2026-12-13') - 30
ORDER BY data_pedido;`,
    sol: `SELECT id, data_pedido, status
FROM pedidos
WHERE data_pedido >= date('2026-12-13', '-30 days')
  AND data_pedido <= '2026-12-13'
ORDER BY data_pedido;`,
    alt: [`SELECT id, data_pedido, status FROM pedidos WHERE data_pedido BETWEEN '2026-11-13' AND '2026-12-13' ORDER BY data_pedido;`],
    ordered: true,
    hint: "No SQLite, quanto é '2026-12-13' - 30?",
    exp: "O SQLite não tem um tipo DATE (aqui as datas são texto): '2026-12-13' - 30 converte o texto em número (2026) e dá 1996, e qualquer texto é maior que qualquer número na comparação, então tudo passa. Use modificadores: `date('2026-12-13', '-30 days')`. No PostgreSQL seria `DATE '2026-12-13' - INTERVAL '30 days'`."
  },
  {
    id: 'bug-25', title: 'Pares repetidos de colegas de casa', level: 3, db: 'gatos',
    q: "Deveria listar cada par de gatos que moram com o mesmo tutor **uma única vez**: colunas `gato_a`, `gato_b` (com o id de A menor que o de B), ordenado por `gato_a` e `gato_b`. Cada par aparece duas vezes, invertido.",
    broken: `SELECT g1.nome AS gato_a, g2.nome AS gato_b
FROM gatos g1
JOIN gatos g2 ON g2.tutor_id = g1.tutor_id AND g1.id <> g2.id
ORDER BY gato_a, gato_b;`,
    sol: `SELECT g1.nome AS gato_a, g2.nome AS gato_b
FROM gatos g1
JOIN gatos g2 ON g2.tutor_id = g1.tutor_id AND g1.id < g2.id
ORDER BY gato_a, gato_b;`,
    ordered: true,
    hint: "Como garantir que só uma das duas ordens do par apareça?",
    exp: "Com `<>`, o par (Frida, Luna) aparece também como (Luna, Frida). Exigir `g1.id < g2.id` mantém uma ordem só. Os gatos de rua não formam pares porque `NULL = NULL` não é verdadeiro no join."
  },

  // ───────────── NÍVEL 4 ─────────────
  {
    id: 'bug-26', title: 'LAST_VALUE que não é o último', level: 4, db: 'rh',
    q: "Deveria mostrar, para cada funcionário do histórico, o salário **mais recente**: `funcionario_id`, `salario_atual`, uma linha por funcionário, ordenado por `funcionario_id`. Vieram várias linhas por pessoa.",
    broken: `SELECT DISTINCT funcionario_id,
       LAST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data) AS salario_atual
FROM historico_salarios
ORDER BY funcionario_id;`,
    sol: `SELECT DISTINCT funcionario_id,
       LAST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data
                                 ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS salario_atual
FROM historico_salarios
ORDER BY funcionario_id;`,
    alt: [`SELECT DISTINCT funcionario_id, FIRST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data DESC) FROM historico_salarios ORDER BY funcionario_id;`],
    ordered: true,
    hint: "Com ORDER BY na janela, onde termina o quadro padrão?",
    exp: "Com `ORDER BY`, o quadro padrão vai do início da partição até a linha atual, então `LAST_VALUE` devolve o salário da própria linha. Estenda o quadro até `UNBOUNDED FOLLOWING`, ou use `FIRST_VALUE` com a ordem invertida."
  },
  {
    id: 'bug-27', title: 'LAG atravessando gatos', level: 4, db: 'gatos',
    q: "Deveria mostrar, para cada consulta, `gato_id`, `data` e `dias_desde_anterior` (dias desde a consulta anterior **do mesmo gato**; NULL na primeira), ordenado por `gato_id` e `data`. A primeira consulta de cada gato (menos a do primeiro gato) veio com um número, às vezes negativo, em vez de NULL.",
    broken: `SELECT gato_id, data,
       julianday(data) - julianday(LAG(data) OVER (ORDER BY gato_id, data)) AS dias_desde_anterior
FROM consultas
ORDER BY gato_id, data;`,
    sol: `SELECT gato_id, data,
       julianday(data) - julianday(LAG(data) OVER (PARTITION BY gato_id ORDER BY data)) AS dias_desde_anterior
FROM consultas
ORDER BY gato_id, data;`,
    ordered: true,
    hint: "Ordenar por gato não é o mesmo que separar por gato.",
    exp: "Sem `PARTITION BY gato_id`, a primeira consulta de um gato é comparada com a última do gato anterior na ordenação, gerando diferenças sem sentido (até negativas). A partição faz o `LAG` olhar só para o mesmo gato. Regra prática para `LAG`, `LEAD` e `ROW_NUMBER`: o que separa as entidades vai no `PARTITION BY`; o que define a sequência dentro de cada uma vai no `ORDER BY`."
  },
  {
    id: 'bug-28', title: 'Acumulado que empaca nos empates', level: 4, db: 'loja',
    q: "Deveria mostrar o frete acumulado pedido a pedido: `id`, `data_pedido`, `frete` e `acumulado` (soma do frete de todos os pedidos até este, inclusive), em ordem de `data_pedido` e depois `id`. Em dias com dois pedidos, os dois mostram o mesmo acumulado.",
    broken: `SELECT id, data_pedido, frete,
       ROUND(SUM(frete) OVER (ORDER BY data_pedido), 2) AS acumulado
FROM pedidos
ORDER BY data_pedido, id;`,
    sol: `SELECT id, data_pedido, frete,
       ROUND(SUM(frete) OVER (ORDER BY data_pedido, id), 2) AS acumulado
FROM pedidos
ORDER BY data_pedido, id;`,
    alt: [`SELECT id, data_pedido, frete, ROUND(SUM(frete) OVER (ORDER BY data_pedido, id ROWS UNBOUNDED PRECEDING), 2) FROM pedidos ORDER BY data_pedido, id;`],
    ordered: true,
    hint: "O quadro padrão é `RANGE`: o que acontece com linhas empatadas no ORDER BY da janela?",
    exp: "Com ORDER BY na janela e sem quadro explícito, o quadro padrão (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`) inclui todos os 'pares' da linha atual, ou seja, as linhas com o mesmo `data_pedido`. Um desempate único (`id`) ou um quadro `ROWS` faz o acumulado andar linha a linha."
  },
  {
    id: 'bug-29', title: 'A recursão subiu em vez de descer', level: 4, db: 'rh',
    q: "Deveria listar todos os subordinados diretos e indiretos de Paula Viana (id 3): `nome`, `nivel` (1 = direto), ordenado por `nivel` e `nome`. Vieram a própria Paula e a CEO.",
    broken: `WITH RECURSIVE t(id, nome, gerente_id, nivel) AS (
  SELECT id, nome, gerente_id, 1 FROM funcionarios WHERE gerente_id = 3
  UNION ALL
  SELECT f.id, f.nome, f.gerente_id, t.nivel + 1
  FROM funcionarios f
  JOIN t ON f.id = t.gerente_id
)
SELECT nome, nivel FROM t ORDER BY nivel, nome;`,
    sol: `WITH RECURSIVE t(id, nome, nivel) AS (
  SELECT id, nome, 1 FROM funcionarios WHERE gerente_id = 3
  UNION ALL
  SELECT f.id, f.nome, t.nivel + 1
  FROM funcionarios f
  JOIN t ON f.gerente_id = t.id
)
SELECT nome, nivel FROM t ORDER BY nivel, nome;`,
    ordered: true,
    hint: "No passo recursivo, quem é o novo funcionário: o gerente de alguém da árvore, ou alguém cujo gerente está na árvore?",
    exp: "A condição invertida busca o **gerente** de quem já está na árvore, então a recursão sobe a hierarquia (Paula, depois a CEO) em vez de descer. Para descer, o novo funcionário é quem tem `gerente_id` igual a um id já encontrado: `f.gerente_id = t.id`."
  },
  {
    id: 'bug-30', title: 'Subconsulta que não se correlaciona', level: 4, db: 'loja',
    q: "Deveria listar `nome`, `categoria_id` e `preco` dos produtos mais caros que a **média da própria categoria**, ordenados por `categoria_id` e `preco` decrescente. Está comparando com a média geral.",
    broken: `SELECT nome, categoria_id, preco
FROM produtos
WHERE preco > (SELECT AVG(preco) FROM produtos WHERE categoria_id = categoria_id)
ORDER BY categoria_id, preco DESC;`,
    sol: `SELECT p.nome, p.categoria_id, p.preco
FROM produtos p
WHERE p.preco > (SELECT AVG(x.preco) FROM produtos x WHERE x.categoria_id = p.categoria_id)
ORDER BY p.categoria_id, p.preco DESC;`,
    ordered: true,
    hint: "Dentro da subconsulta, a qual tabela `categoria_id` se refere?",
    exp: "Sem apelidos, os dois `categoria_id` da subconsulta são resolvidos para a tabela mais próxima, a de dentro, e `categoria_id = categoria_id` é verdadeiro em toda linha (exceto NULL). A subconsulta vira a média geral. Dê apelidos diferentes e compare com a coluna da consulta externa."
  },
  {
    id: 'bug-31', title: 'Percentual com denominador errado', level: 4, db: 'loja',
    q: "Deveria mostrar, para cada `estado`, a **taxa de cancelamento**: que percentual dos pedidos dos clientes daquele estado foi cancelado. Colunas: `estado`, `pct_cancelado` (1 casa). Inclua todos os estados com pedidos (0 se nenhum cancelado). Ordene por `pct_cancelado` decrescente e depois por `estado`. O resultado parece ser a fatia de cada estado no total de cancelamentos.",
    broken: `SELECT c.estado,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_cancelado
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE p.status = 'cancelado'
GROUP BY c.estado
ORDER BY pct_cancelado DESC, c.estado;`,
    sol: `SELECT c.estado,
       ROUND(100.0 * SUM(CASE WHEN p.status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancelado
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
GROUP BY c.estado
ORDER BY pct_cancelado DESC, c.estado;`,
    ordered: true,
    hint: "A taxa é 'cancelados do estado / pedidos do estado'. O `WHERE` deixou sobrar algum pedido não cancelado para o denominador?",
    exp: "O `WHERE status = 'cancelado'` remove os outros pedidos antes de contar, e os estados sem nenhum cancelamento somem do resultado; além disso, a janela divide pelo total de cancelamentos de todos os estados, não pelos pedidos do próprio estado. Taxas por grupo pedem agregação condicional: cancelados (`SUM(CASE ...)`) sobre todos (`COUNT(*)`) no mesmo grupo."
  },
  {
    id: 'bug-35', title: 'O salário atual que se multiplicou', level: 4, db: 'rh',
    q: "Deveria mostrar o salário mais recente de cada funcionário segundo `historico_salarios`: `funcionario_id`, `data` e `salario`, **uma linha por pessoa**, ordenado por `funcionario_id`. Vieram 625 linhas em vez de 25.",
    broken: `WITH ultima AS (
  SELECT funcionario_id, MAX(data) AS data
  FROM historico_salarios
  GROUP BY funcionario_id
)
SELECT u.funcionario_id, h.data, h.salario
FROM ultima u
JOIN historico_salarios h ON h.data = u.data
ORDER BY u.funcionario_id;`,
    sol: `WITH ultima AS (
  SELECT funcionario_id, MAX(data) AS data
  FROM historico_salarios
  GROUP BY funcionario_id
)
SELECT u.funcionario_id, h.data, h.salario
FROM ultima u
JOIN historico_salarios h ON h.funcionario_id = u.funcionario_id AND h.data = u.data
ORDER BY u.funcionario_id;`,
    alt: [`SELECT funcionario_id, data, salario FROM (SELECT funcionario_id, data, salario, ROW_NUMBER() OVER (PARTITION BY funcionario_id ORDER BY data DESC) AS rn FROM historico_salarios) WHERE rn = 1 ORDER BY funcionario_id;`],
    ordered: true,
    hint: "Na volta para `historico_salarios`, o JOIN compara só a data. Quantas linhas de outras pessoas têm essa mesma data?",
    exp: "O padrão 'agrega e junta de volta' só funciona se o JOIN usar a chave **inteira** do grupo: funcionário **e** data. Juntando só pela data, cada pessoa casa com o reajuste de todo mundo que mudou de salário no mesmo dia (aqui, todos: 25 × 25 = 625). Desconfie sempre que o número de linhas crescer depois de um JOIN. Mesmo com a chave certa, dois registros da mesma pessoa no mesmo dia ainda duplicariam; `ROW_NUMBER() OVER (PARTITION BY funcionario_id ORDER BY data DESC)` garante exatamente uma linha."
  },

  // ───────────── NÍVEL 5 ─────────────
  {
    id: 'bug-32', title: 'Mediana pela metade', level: 5, db: 'rh',
    q: "Deveria calcular a **mediana** dos salários do departamento 3 (Dados), que tem quantidade par de pessoas: coluna `mediana`. O valor veio errado.",
    broken: `WITH o AS (
  SELECT salario,
         ROW_NUMBER() OVER (ORDER BY salario) AS rn,
         COUNT(*) OVER () AS n
  FROM funcionarios
  WHERE departamento_id = 3
)
SELECT salario AS mediana FROM o WHERE rn = (n + 1) / 2;`,
    sol: `WITH o AS (
  SELECT salario,
         ROW_NUMBER() OVER (ORDER BY salario) AS rn,
         COUNT(*) OVER () AS n
  FROM funcionarios
  WHERE departamento_id = 3
)
SELECT AVG(salario) AS mediana FROM o WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`,
    ordered: false,
    hint: "Com 6 valores, quais são as posições do meio?",
    exp: "Com quantidade par não existe um único valor central: a mediana é a média dos dois do meio (posições 3 e 4 quando n = 6). Com divisão inteira, `(n + 1) / 2` e `(n + 2) / 2` dão as duas posições quando n é par e a mesma posição quando é ímpar."
  },
  {
    id: 'bug-33', title: 'Empate cortado no pódio', level: 5, db: 'streaming',
    q: "Deveria mostrar, para cada `genero`, o(s) título(s) com **mais visualizações**, **incluindo empates**: `genero`, `titulo`, `views`, ordenado por `genero` e `titulo`. Num dos gêneros, um título empatado sumiu.",
    broken: `WITH t AS (
  SELECT ti.genero, ti.titulo, COUNT(*) AS views
  FROM visualizacoes v
  JOIN titulos ti ON ti.id = v.titulo_id
  GROUP BY ti.id, ti.genero, ti.titulo
), r AS (
  SELECT genero, titulo, views,
         ROW_NUMBER() OVER (PARTITION BY genero ORDER BY views DESC) AS pos
  FROM t
)
SELECT genero, titulo, views FROM r WHERE pos = 1 ORDER BY genero, titulo;`,
    sol: `WITH t AS (
  SELECT ti.genero, ti.titulo, COUNT(*) AS views
  FROM visualizacoes v
  JOIN titulos ti ON ti.id = v.titulo_id
  GROUP BY ti.id, ti.genero, ti.titulo
), r AS (
  SELECT genero, titulo, views,
         RANK() OVER (PARTITION BY genero ORDER BY views DESC) AS pos
  FROM t
)
SELECT genero, titulo, views FROM r WHERE pos = 1 ORDER BY genero, titulo;`,
    ordered: true,
    hint: "Qual função de ranking dá a mesma posição para valores iguais?",
    exp: "`ROW_NUMBER` sempre numera 1, 2, 3..., desempatando de forma arbitrária: um dos documentários empatados com 19 visualizações ficou de fora. `RANK` (ou `DENSE_RANK`) dá a posição 1 para os dois."
  },
  {
    id: 'bug-34', title: 'Ilhas que quebram no Ano-Novo', level: 5, db: 'streaming',
    q: "Deveria listar as sequências de **meses consecutivos** em que cada usuário assistiu algo, com **6 meses ou mais**: `usuario_id`, `inicio`, `fim` ('AAAA-MM') e `meses`, ordenado por `meses` decrescente, depois `usuario_id` e `inicio`. Sumiram justamente as sequências que atravessam a virada do ano.",
    broken: `WITH m AS (
  SELECT DISTINCT usuario_id, strftime('%Y-%m', assistido_em) AS mes FROM visualizacoes
), g AS (
  SELECT usuario_id, mes,
         CAST(replace(mes, '-', '') AS INTEGER) - ROW_NUMBER() OVER (PARTITION BY usuario_id ORDER BY mes) AS grupo
  FROM m
)
SELECT usuario_id, MIN(mes) AS inicio, MAX(mes) AS fim, COUNT(*) AS meses
FROM g
GROUP BY usuario_id, grupo
HAVING COUNT(*) >= 6
ORDER BY meses DESC, usuario_id, inicio;`,
    sol: `WITH m AS (
  SELECT DISTINCT usuario_id, strftime('%Y-%m', assistido_em) AS mes FROM visualizacoes
), g AS (
  SELECT usuario_id, mes,
         CAST(substr(mes, 1, 4) AS INTEGER) * 12 + CAST(substr(mes, 6, 2) AS INTEGER)
         - ROW_NUMBER() OVER (PARTITION BY usuario_id ORDER BY mes) AS grupo
  FROM m
)
SELECT usuario_id, MIN(mes) AS inicio, MAX(mes) AS fim, COUNT(*) AS meses
FROM g
GROUP BY usuario_id, grupo
HAVING COUNT(*) >= 6
ORDER BY meses DESC, usuario_id, inicio;`,
    ordered: true,
    hint: "Como número, quanto vale a distância entre 202512 e 202601? E entre dezembro e janeiro no calendário?",
    exp: "O truque 'valor − ROW_NUMBER' só funciona se meses vizinhos tiverem valores vizinhos. Em 'AAAAMM', de 202512 para 202601 o salto é 89, então a ilha se parte na virada do ano. Converter para `ano * 12 + mês` deixa todo mês a 1 de distância do seguinte."
  },
  {
    id: 'bug-36', title: 'Top 2 com LIMIT', level: 5, db: 'loja',
    q: "Deveria listar os **2 produtos mais caros de cada categoria**: `categoria_id`, `nome`, `preco`, ordenado por `categoria_id` e `preco` decrescente. Veio uma categoria só.",
    broken: `SELECT categoria_id, nome, preco
FROM produtos
ORDER BY categoria_id, preco DESC
LIMIT 2;`,
    sol: `SELECT categoria_id, nome, preco
FROM (
  SELECT categoria_id, nome, preco,
         ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) AS rn
  FROM produtos
)
WHERE rn <= 2
ORDER BY categoria_id, preco DESC;`,
    alt: [`SELECT p.categoria_id, p.nome, p.preco FROM produtos p WHERE (SELECT COUNT(*) FROM produtos x WHERE x.categoria_id = p.categoria_id AND x.preco > p.preco) < 2 ORDER BY p.categoria_id, p.preco DESC;`],
    ordered: true,
    hint: "O LIMIT vale para o resultado inteiro ou para cada grupo?",
    exp: "`LIMIT` corta o resultado final, não cada categoria. Para top-N por grupo, numere dentro do grupo (`ROW_NUMBER() OVER (PARTITION BY ...)`) e filtre, ou use uma subconsulta correlacionada que conte quantos são mais caros."
  },
  {
    id: 'bug-37', title: 'O débito que sumiu do extrato', level: 5, db: 'banco',
    q: "Deveria mostrar o fluxo líquido de cada conta em **novembro de 2026**: créditos ('depósito', 'pix recebido', 'transferência recebida') somam e **todos os outros tipos** subtraem. Colunas `conta_id`, `titular`, `liquido` (2 casas), só contas com movimento no mês, ordenado por `liquido` decrescente. Contas que fizeram saque ou transferência aparecem com dinheiro sobrando, e uma delas veio sem valor nenhum.",
    broken: `SELECT t.conta_id, c.titular,
       ROUND(SUM(CASE WHEN t.tipo IN ('depósito', 'pix recebido', 'transferência recebida') THEN t.valor
                      WHEN t.tipo IN ('pix enviado', 'pagamento') THEN -t.valor
                 END), 2) AS liquido
FROM transacoes t
JOIN contas c ON c.id = t.conta_id
WHERE t.data >= '2026-11-01' AND t.data < '2026-12-01'
GROUP BY t.conta_id, c.titular
ORDER BY liquido DESC;`,
    sol: `SELECT t.conta_id, c.titular,
       ROUND(SUM(CASE WHEN t.tipo IN ('depósito', 'pix recebido', 'transferência recebida') THEN t.valor
                      ELSE -t.valor
                 END), 2) AS liquido
FROM transacoes t
JOIN contas c ON c.id = t.conta_id
WHERE t.data >= '2026-11-01' AND t.data < '2026-12-01'
GROUP BY t.conta_id, c.titular
ORDER BY liquido DESC;`,
    ordered: true,
    hint: "Para uma linha de 'saque', qual WHEN é verdadeiro? O que um CASE devolve quando nenhum é, e o que o SUM faz com esse valor?",
    exp: "Um `CASE` sem `ELSE` devolve NULL quando nenhum `WHEN` casa, e o `SUM` ignora NULL sem dar erro nem aviso: os saques e as transferências enviadas simplesmente não entraram na conta. A Carla Mendes, cujo único movimento em novembro foi um saque, ficou com `liquido` NULL: um `SUM` em que todos os valores são NULL dá NULL. Quando a regra é 'o resto', escreva `ELSE`. Se preferir listar cada tipo (para não tratar errado um tipo novo que alguém criar), confira o domínio antes com `SELECT DISTINCT tipo` e verifique que `COUNT(*) - COUNT(expressão)` dá 0: assim nenhum valor cai no NULL sem você perceber."

  }
];
