window.FR = window.FR || {};
FR.interviews = [
  // ───────────── NÍVEL 1 ─────────────
  {
    id: 'int-01', title: 'O segundo menor salário', level: 1, tags: ['subconsulta', 'min'], db: 'rh',
    q: "Clássico de entrevista, de cabeça para baixo: retorne o **segundo menor salário distinto** da empresa (tabela `funcionarios`). Uma linha e uma coluna: `segundo_menor`.",
    sol: `SELECT MIN(salario) AS segundo_menor
FROM funcionarios
WHERE salario > (SELECT MIN(salario) FROM funcionarios);`,
    alt: [`SELECT DISTINCT salario FROM funcionarios ORDER BY salario LIMIT 1 OFFSET 1;`],
    ordered: false,
    hints: ["Primeiro descubra o menor salário com uma subconsulta.", "O segundo menor é o menor entre os salários estritamente maiores que esse mínimo.", "Alternativa: `SELECT DISTINCT salario ... ORDER BY salario LIMIT 1 OFFSET 1`."],
    exp: "Filtrar `salario > (SELECT MIN(salario) ...)` e pegar o `MIN` do que sobra funciona mesmo com empates e devolve NULL se não houver segundo valor. Nesta empresa duas pessoas ganham 2.400, o piso: por isso `ORDER BY salario LIMIT 1 OFFSET 1` sem `DISTINCT` devolve 2.400 de novo, e não 5.000. É o mesmo cuidado da versão clássica, a do segundo **maior** salário."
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
    id: 'int-03', title: 'Produtos por faixa de preço', level: 1, tags: ['case', 'group by', 'faixas'], db: 'loja',
    q: "O time comercial quer ver como o catálogo **ativo** (`ativo = 1`) se distribui por faixa de preço: 'até R$ 50' (preço até 50, inclusive), 'R$ 50 a 200' (acima de 50 até 200, inclusive) e 'acima de R$ 200'. Colunas: `faixa`, `produtos` (quantidade) e `preco_medio` (2 casas). Ordene da faixa mais barata para a mais cara. Atenção: dois produtos novos custam exatamente R$ 50 e R$ 200.",
    setup: "INSERT INTO produtos (id, nome, categoria_id, preco, estoque, ativo) VALUES (901, 'Kit Arranhador', 4, 50, 12, 1), (902, 'Cadeira de Escritório', 3, 200, 4, 1);",
    sol: `SELECT CASE WHEN preco <= 50  THEN 'até R$ 50'
            WHEN preco <= 200 THEN 'R$ 50 a 200'
            ELSE 'acima de R$ 200'
       END AS faixa,
       COUNT(*) AS produtos,
       ROUND(AVG(preco), 2) AS preco_medio
FROM produtos
WHERE ativo = 1
GROUP BY faixa
ORDER BY MIN(preco);`,
    alt: [`SELECT CASE WHEN preco <= 50 THEN 'até R$ 50' WHEN preco <= 200 THEN 'R$ 50 a 200' ELSE 'acima de R$ 200' END AS faixa, COUNT(*), ROUND(AVG(preco), 2) FROM produtos WHERE ativo = 1 GROUP BY faixa ORDER BY CASE faixa WHEN 'até R$ 50' THEN 1 WHEN 'R$ 50 a 200' THEN 2 ELSE 3 END;`],
    ordered: true,
    hints: ["A faixa não existe como coluna: você precisa criá-la a partir do preço e depois agrupar por ela.", "Um `CASE WHEN preco <= 50 THEN ... WHEN preco <= 200 THEN ... ELSE ... END` dá o rótulo; o primeiro `WHEN` verdadeiro vence, então a segunda condição não precisa repetir `preco > 50`.", "Agrupe pelo rótulo e cuidado com o `ORDER BY faixa`: em ordem alfabética 'R$ 50 a 200' vem antes de 'até R$ 50'. Ordene por `MIN(preco)` do grupo (ou por um `CASE` com 1, 2, 3)."],
    exp: "Criar faixas com `CASE` e agrupar por elas é o jeito padrão de montar histogramas e segmentações. Duas armadilhas: os limites (decida se 50 e 200 ficam na faixa de baixo ou de cima e escreva `<=` ou `<` de acordo; aqui os produtos de R$ 50 e R$ 200 mudam de faixa se você trocar `<=` por `<`) e a ordem de exibição, porque rótulos de texto ordenam alfabeticamente. `ORDER BY MIN(preco)` ordena pelas próprias faixas; outra saída comum é prefixar o rótulo ('1. até R$ 50'). Esquecer o `WHERE ativo = 1` mistura produtos que nem estão à venda."
  },
  {
    id: 'int-04', title: 'Completude do cadastro', level: 1, tags: ['null', 'count', 'qualidade de dados'], db: 'loja',
    q: "O time de CRM vai disparar uma campanha por e-mail e quer saber, por `estado`, quantos clientes ficariam de fora por não ter e-mail. Colunas: `estado`, `clientes` (total), `sem_email` e `pct_sem_email` (percentual com 1 casa). Inclua todos os estados. Ordene por `pct_sem_email` decrescente e depois por `estado`.",
    sol: `SELECT estado,
       COUNT(*) AS clientes,
       COUNT(*) - COUNT(email) AS sem_email,
       ROUND(100.0 * (COUNT(*) - COUNT(email)) / COUNT(*), 1) AS pct_sem_email
FROM clientes
GROUP BY estado
ORDER BY pct_sem_email DESC, estado;`,
    alt: [`SELECT estado, COUNT(*), SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END), ROUND(100.0 * SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct FROM clientes GROUP BY estado ORDER BY pct DESC, estado;`],
    ordered: true,
    hints: ["Você precisa de duas contagens no mesmo grupo: todas as linhas e só as que têm e-mail.", "`COUNT(*)` conta linhas; `COUNT(email)` conta só os valores não nulos. A diferença entre os dois é quem está sem e-mail.", "Para o percentual, comece com `100.0 *` antes de dividir por `COUNT(*)`, senão a divisão entre inteiros dá 0."],
    exp: "Medir completude é tarefa diária de quem cuida de dados, e a resposta sai da diferença entre `COUNT(*)` e `COUNT(coluna)`. Filtrar `WHERE email IS NULL` antes de agrupar faria os estados sem nenhum problema sumirem do relatório, e o denominador do percentual ficaria errado. Duas armadilhas extras: `100 * a / b` com inteiros trunca para 0 (66,7% viraria 66 ou 0, dependendo de onde está o 100), e, se o sistema gravar e-mail vazio ('') em vez de NULL, conte também `trim(email) = ''`."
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
    hints: ["Uma linha por cidade: qual cláusula cria esses grupos?", "O filtro '3 ou mais' é sobre a contagem de cada grupo, e contagens só existem depois do agrupamento: isso é trabalho do `HAVING`, não do `WHERE`.", "`GROUP BY cidade HAVING COUNT(*) >= 3`, ordenando por `clientes DESC, cidade`."],
    exp: "`WHERE` filtra linhas antes do agrupamento; `HAVING` filtra grupos depois. Escrever `WHERE COUNT(*) >= 3` dá erro, porque o `WHERE` roda antes de existir qualquer contagem. Pense também no grão: num cadastro nacional, duas cidades com o mesmo nome em estados diferentes se juntariam num grupo só; agrupar por `cidade, estado` evita isso. Alternativa: contar numa subconsulta e filtrar por fora (`WHERE clientes >= 3`)."
  },
  {
    id: 'int-06', title: 'Ticket médio por forma de pagamento', level: 1, tags: ['group by', 'avg', 'round'], db: 'loja',
    q: "Para cada `metodo` de pagamento (tabela `pagamentos`), mostre `metodo`, `pagamentos` (quantidade) e `ticket_medio` (média de `valor` arredondada a 2 casas). Ordene por `ticket_medio` decrescente.",
    sol: `SELECT metodo, COUNT(*) AS pagamentos, ROUND(AVG(valor), 2) AS ticket_medio
FROM pagamentos
GROUP BY metodo
ORDER BY ticket_medio DESC;`,
    ordered: true,
    hints: ["Comece pela granularidade: uma linha por método de pagamento.", "Agregações diferentes convivem no mesmo `SELECT` agrupado: uma para contar e outra para a média.", "`COUNT(*)` e `ROUND(AVG(valor), 2)` com `GROUP BY metodo`, ordenando pelo apelido `ticket_medio DESC`."],
    exp: "Agregações diferentes podem conviver na mesma consulta agrupada. Calcular a média \"na mão\" com `SUM(valor) / COUNT(*)` é armadilha de entrevista: se `valor` tiver NULL, o denominador conta linhas que o `AVG` ignoraria, e, com colunas inteiras, o SQLite, o PostgreSQL e o SQL Server truncam a divisão. Prefira `AVG` (mas lembre-se de que, no SQL Server, `AVG` de coluna inteira também devolve inteiro)."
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
    hints: ["O ano não é uma coluna pronta: você precisa extraí-lo da data e agrupar por essa expressão.", "No SQLite, `strftime('%Y', data_admissao)` devolve o ano como texto ('2020').", "`SELECT strftime('%Y', data_admissao) AS ano, COUNT(*) ... GROUP BY ano ORDER BY ano`."],
    exp: "Agrupar por uma expressão de data é o básico de relatórios por período. Cada banco tem sua função: `EXTRACT(YEAR FROM ...)` no PostgreSQL e no Oracle, `YEAR()` no MySQL e no SQL Server, `strftime` no SQLite. Um detalhe que aparece em relatório: anos sem nenhuma contratação simplesmente não surgem no resultado; para mostrá-los com 0, gere a lista de anos (CTE recursiva) e faça `LEFT JOIN` a partir dela."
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
    hints: ["Para comparar cada pessoa com o próprio gerente, você precisa das duas linhas lado a lado: a mesma tabela entra duas vezes no FROM.", "Self join: `funcionarios f JOIN funcionarios g ON g.id = f.gerente_id` (g é o gerente de f). A CEO, que não tem gerente, sai sozinha.", "Calcule `g.salario - f.salario`, filtre `< 6000` no `WHERE` (repetindo a expressão: pelo padrão, o apelido ainda não existe ali; o SQLite tolera, mas não conte com isso) e ordene por `diferenca`."],
    exp: "O self join dá a cada linha acesso aos dados do gerente. O erro comum é inverter a condição (`f.id = g.gerente_id`), o que compara o gerente com os subordinados e troca os papéis no resultado. A versão clássica (`f.salario > g.salario`) voltaria vazia nesta empresa: resultado vazio não é prova de consulta errada, confira com um filtro mais largo, como foi feito aqui. Alternativa: subconsulta correlacionada `(SELECT g.salario FROM funcionarios g WHERE g.id = f.gerente_id)`."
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
    hints: ["Uma linha por cliente com a data mais antiga dos pedidos dele: é uma agregação por cliente.", "Junte `clientes` com `pedidos` (o INNER JOIN já deixa de fora quem nunca comprou) e use `MIN(p.data_pedido)`.", "`GROUP BY c.id, c.nome` e `ORDER BY primeira_compra, c.id`."],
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
    hints: ["O sobrenome não é uma coluna: você precisa cortá-lo do nome, a partir do espaço, e depois agrupar por ele.", "`instr(nome, ' ')` dá a posição do espaço; `substr(nome, posicao + 1)` pega tudo o que vem depois.", "`GROUP BY` pelo sobrenome extraído e `HAVING COUNT(*) >= 3`, ordenando por `qtd DESC, sobrenome`."],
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
    hints: ["Você quer os pedidos cancelados **que têm** pagamento: o pagamento precisa existir para a linha aparecer.", "Um `INNER JOIN` com `pagamentos` já funciona como filtro, porque pedidos sem pagamento não têm par. Junte também `clientes` para o nome.", "`... JOIN pagamentos pg ON pg.pedido_id = p.id JOIN clientes c ON c.id = p.cliente_id WHERE p.status = 'cancelado' ORDER BY p.id`."],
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
    hints: ["As duas datas estão em tabelas diferentes: junte `visualizacoes` a `usuarios` pelo `usuario_id` para tê-las na mesma linha.", "`assistido_em` tem hora; `date(assistido_em)` deixa só a data para comparar com `criado_em`.", "Agrupe por usuário e conte."],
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
    hints: ["Cada funcionário aponta para o gerente em `gerente_id`: o gerente é outra linha da mesma tabela.", "Junte a tabela com ela mesma (um apelido para o liderado, outro para o gerente) e agrupe pelo lado do gerente.", "`FROM funcionarios f JOIN funcionarios g ON g.id = f.gerente_id GROUP BY g.id, g.nome`, contando as linhas de cada grupo."],
    exp: "Agrupando pelo lado do gerente no self join, cada subordinado vira uma linha do grupo. Agrupar só por `g.nome` funcionaria aqui, mas incluir `g.id` evita juntar duas pessoas homônimas. Repare que quem não lidera ninguém não aparece; para listar todo mundo com 0, parta de `funcionarios g` com `LEFT JOIN funcionarios f ON f.gerente_id = g.id` e conte `COUNT(f.id)`. Alternativa: `GROUP BY gerente_id` direto em `funcionarios` (com `gerente_id IS NOT NULL`) e juntar o nome depois."
  },
  {
    id: 'int-16', title: 'Gêneros mais bem avaliados', level: 2, tags: ['join', 'having', 'avg'], db: 'streaming',
    q: "Calcule a nota média por `genero`, considerando só gêneros com **pelo menos 12 avaliações**. Colunas: `genero`, `avaliacoes`, `media` (arredondada a 2 casas). Ordene por `media` decrescente.",
    sol: `SELECT t.genero, COUNT(*) AS avaliacoes, ROUND(AVG(a.nota), 2) AS media
FROM avaliacoes a
JOIN titulos t ON t.id = a.titulo_id
GROUP BY t.genero
HAVING COUNT(*) >= 12
ORDER BY media DESC;`,
    ordered: true,
    hints: ["O gênero está em `titulos`; a nota, em `avaliacoes`: comece pelo JOIN.", "Agrupe por gênero e calcule `COUNT(*)` e `AVG(nota)`; o mínimo de avaliações é uma condição sobre o grupo.", "`GROUP BY t.genero HAVING COUNT(*) >= 12 ORDER BY media DESC`."],
    exp: "Exigir um número mínimo de avaliações evita que um gênero com uma única nota 5 apareça no topo. Calcular a média das médias por título daria outro número: cada título pesaria igual, independentemente de quantas avaliações recebeu."
  },
  {
    id: 'int-07', title: 'Compraram livros, mas nunca eletrônicos', level: 2, tags: ['except', 'not exists', 'semi-join'], db: 'loja',
    q: "O marketing quer oferecer eletrônicos a quem já compra livros. Liste `id` e `nome` dos clientes que têm pelo menos um pedido **não cancelado** com produto da categoria 'Livros' e **nenhum** pedido não cancelado com produto da categoria 'Eletrônicos'. Ordene por `nome`.",
    sol: `WITH compras AS (
  SELECT DISTINCT p.cliente_id, c.nome AS categoria
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  JOIN produtos pr ON pr.id = i.produto_id
  JOIN categorias c ON c.id = pr.categoria_id
  WHERE p.status <> 'cancelado'
)
SELECT cl.id, cl.nome
FROM clientes cl
WHERE cl.id IN (SELECT cliente_id FROM compras WHERE categoria = 'Livros'
                EXCEPT
                SELECT cliente_id FROM compras WHERE categoria = 'Eletrônicos')
ORDER BY cl.nome;`,
    alt: [`SELECT cl.id, cl.nome FROM clientes cl WHERE EXISTS (SELECT 1 FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias c ON c.id = pr.categoria_id WHERE p.cliente_id = cl.id AND p.status <> 'cancelado' AND c.nome = 'Livros') AND NOT EXISTS (SELECT 1 FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias c ON c.id = pr.categoria_id WHERE p.cliente_id = cl.id AND p.status <> 'cancelado' AND c.nome = 'Eletrônicos') ORDER BY cl.nome;`],
    ordered: true,
    hints: ["Pense em dois conjuntos de clientes: quem comprou livros e quem comprou eletrônicos. A resposta é a diferença entre eles.", "Monte uma lista (cliente, categoria) dos pedidos válidos e use `EXCEPT`, ou combine `EXISTS` (comprou livros) com `NOT EXISTS` (comprou eletrônicos).", "O filtro `status <> 'cancelado'` vale para os **dois** lados: quem só teve um eletrônico num pedido cancelado nunca recebeu um eletrônico e deve aparecer."],
    exp: "'Fez A, mas nunca B' é diferença de conjuntos: `EXCEPT` (MINUS no Oracle) ou `EXISTS` + `NOT EXISTS`. A tentação é `WHERE categoria = 'Livros' AND categoria <> 'Eletrônicos'` depois do JOIN, mas isso testa item por item e devolve quase todo mundo que comprou livro. A armadilha de negócio é o cancelamento: aplicar o filtro só ao lado dos livros esconde dois clientes que tiveram eletrônico apenas em pedidos cancelados. Prefira `NOT EXISTS` a `NOT IN` quando a subconsulta puder ter NULL."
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
    hints: ["Top-N **por grupo**: numere os produtos dentro de cada categoria, do mais caro para o mais barato, e fique com os números 1 e 2.", "`ROW_NUMBER() OVER (PARTITION BY p.categoria_id ORDER BY p.preco DESC)`: o `PARTITION BY` reinicia a numeração em cada categoria.", "A janela não pode ir no `WHERE` da mesma consulta: calcule `rn` numa CTE e filtre `rn <= 2` por fora, ordenando por `categoria, preco DESC`."],
    exp: "Top-N por grupo é a pergunta de janela mais comum em entrevistas. `ROW_NUMBER` garante exatamente N por grupo; se a regra fosse 'incluir empates', use `RANK` ou `DENSE_RANK`. Tentar `GROUP BY categoria` com `LIMIT 2` não funciona: o `LIMIT` vale para o resultado inteiro, não por grupo."
  },
  {
    id: 'int-18', title: 'O salário mais alto de cada departamento', level: 3, tags: ['janela', 'top-1', 'join'], db: 'rh',
    q: "Mostre quem tem o maior salário em cada departamento (em caso de empate, mostre todos os empatados; nesta versão da base, um departamento tem duas pessoas empatadas no topo). Colunas: `departamento` (nome), `nome` (do funcionário), `salario`. Ordene por `departamento` e, no empate, por `nome`.",
    setup: "UPDATE funcionarios SET salario = 19000 WHERE id = 20;",
    sol: `WITH r AS (
  SELECT d.nome AS departamento, f.nome, f.salario,
         RANK() OVER (PARTITION BY f.departamento_id ORDER BY f.salario DESC) AS pos
  FROM funcionarios f
  JOIN departamentos d ON d.id = f.departamento_id
)
SELECT departamento, nome, salario FROM r WHERE pos = 1 ORDER BY departamento, nome;`,
    alt: [`SELECT d.nome, f.nome, f.salario FROM funcionarios f JOIN departamentos d ON d.id = f.departamento_id WHERE f.salario = (SELECT MAX(salario) FROM funcionarios x WHERE x.departamento_id = f.departamento_id) ORDER BY d.nome, f.nome;`],
    ordered: true,
    hints: ["Você precisa do nome de quem tem o máximo, não só do valor máximo.", "Use `RANK()` particionado por departamento e fique com a posição 1.", "Ou compare o salário com o `MAX` do próprio departamento numa subconsulta correlacionada."],
    exp: "`SELECT departamento_id, nome, MAX(salario) ... GROUP BY departamento_id` é a armadilha: PostgreSQL, SQL Server e Oracle recusam a consulta, e o MySQL antigo devolve o `nome` de uma linha qualquer do grupo. O SQLite tem uma regra própria que pega o nome da linha do máximo, mas isso não é portável e não lida com empates. Janela ou subconsulta correlacionada são as soluções portáveis. Nesta questão a Priscila Fogaça ganha o mesmo que a Tatiane Melo no departamento dela: `RANK` dá 1 às duas, enquanto `ROW_NUMBER` escolheria uma só e deixaria a outra de fora."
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
    exp: "`SUM(SUM(x)) OVER ()` soma os subtotais de todos os grupos sem precisar de subconsulta: a janela roda depois do `GROUP BY`. Em bancos com divisão inteira (SQLite, PostgreSQL, SQL Server), `100 * inteiro / inteiro` trunca o resultado; o `100.0` evita isso."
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
    hints: ["Primeiro calcule, para cada pedido, quantos dias se passaram desde o pedido anterior **do mesmo cliente**; só depois tire a média por cliente.", "`LAG(data_pedido) OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)` traz a data anterior; no SQLite, a diferença em dias é `julianday(a) - julianday(b)`.", "Com esse intervalo numa CTE, agrupe por cliente: `COUNT(*)` conta os pedidos, `AVG(gap)` ignora o NULL do primeiro pedido, e `HAVING COUNT(*) >= 4` filtra."],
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
    hints: ["Você precisa percorrer cliente → pedido → item → produto.", "Conte categorias distintas, não itens: `COUNT(DISTINCT pr.categoria_id)`.", "Filtre `status <> 'cancelado'` no `WHERE`, agrupe por `c.id, c.nome` e use `HAVING COUNT(DISTINCT pr.categoria_id) >= 5`."],
    exp: "Depois de juntar as quatro tabelas, cada linha é um item comprado; `COUNT(*)` contaria itens. `COUNT(DISTINCT ...)` conta categorias únicas. Esquecer o filtro de cancelados infla a variedade com compras que nunca aconteceram. Alternativa que deixa o grão explícito: uma CTE com os pares distintos (cliente, categoria) e, por cima dela, um `COUNT(*)` por cliente."
  },
  {
    id: 'int-25', title: 'Os dias sem venda também contam', level: 3, tags: ['cte recursiva', 'calendário', 'left join'], db: 'loja',
    q: "O painel de operações precisa de uma linha para **cada dia** de 10 a 20 de março de 2025, inclusive os dias sem pedido. Colunas: `dia` ('AAAA-MM-DD'), `pedidos` (quantidade de pedidos com `data_pedido` naquele dia, de qualquer status) e `frete_total` (soma do frete, 0 quando não houver; 2 casas). Ordene por `dia`.",
    sol: `WITH RECURSIVE dias(dia) AS (
  SELECT '2025-03-10'
  UNION ALL
  SELECT date(dia, '+1 day') FROM dias WHERE dia < '2025-03-20'
)
SELECT d.dia,
       COUNT(p.id) AS pedidos,
       ROUND(COALESCE(SUM(p.frete), 0), 2) AS frete_total
FROM dias d
LEFT JOIN pedidos p ON p.data_pedido = d.dia
GROUP BY d.dia
ORDER BY d.dia;`,
    alt: [`WITH RECURSIVE dias(dia) AS (SELECT date('2025-03-10') UNION ALL SELECT date(dia, '+1 day') FROM dias WHERE dia < '2025-03-20') SELECT d.dia, (SELECT COUNT(*) FROM pedidos p WHERE p.data_pedido = d.dia), (SELECT ROUND(TOTAL(frete), 2) FROM pedidos p WHERE p.data_pedido = d.dia) FROM dias d ORDER BY d.dia;`],
    ordered: true,
    hints: ["`GROUP BY data_pedido` só devolve dias que têm pedido. Você precisa primeiro de uma tabela com todos os dias do período.", "Gere os dias com `WITH RECURSIVE`: âncora '2025-03-10' e passo `date(dia, '+1 day')` com o freio `WHERE dia < '2025-03-20'`.", "Parta do calendário e faça `LEFT JOIN pedidos`; conte `COUNT(p.id)` (não `COUNT(*)`) e envolva a soma em `COALESCE(..., 0)`."],
    exp: "Séries temporais sem buracos pedem um calendário: gere as datas (CTE recursiva no SQLite; `generate_series` no PostgreSQL; uma tabela de datas num data warehouse) e faça o `LEFT JOIN` a partir dele. Duas armadilhas: `COUNT(*)` contaria 1 nos dias vazios, porque a linha do calendário existe; e `SUM` de nada é NULL, não 0. Repare também que um dia com pedido de frete grátis (frete 0) é diferente de um dia sem pedido: por isso as duas colunas."
  },
  {
    id: 'int-26', title: 'O pódio do alcance', level: 3, tags: ['janela', 'dense_rank', 'top-n'], db: 'streaming',
    q: "Meça o **alcance** de cada título: quantos usuários **distintos** o assistiram (em `visualizacoes`). Mostre o pódio com **empates** (posições 1 a 3 pela regra do `DENSE_RANK`). Colunas: `posicao`, `titulo`, `usuarios`. Ordene por `posicao` e depois por `titulo`.",
    sol: `WITH t AS (
  SELECT ti.titulo, COUNT(DISTINCT v.usuario_id) AS usuarios
  FROM visualizacoes v
  JOIN titulos ti ON ti.id = v.titulo_id
  GROUP BY ti.id, ti.titulo
), r AS (
  SELECT DENSE_RANK() OVER (ORDER BY usuarios DESC) AS posicao, titulo, usuarios FROM t
)
SELECT posicao, titulo, usuarios FROM r WHERE posicao <= 3 ORDER BY posicao, titulo;`,
    ordered: true,
    hints: ["Conte usuários distintos por título numa CTE: quem assistiu três vezes conta uma vez só.", "Aplique `DENSE_RANK() OVER (ORDER BY usuarios DESC)`.", "Filtre `posicao <= 3` numa consulta externa."],
    exp: "Aqui há empate no 2º e no 3º lugar, então o pódio tem 5 títulos. `ORDER BY usuarios DESC LIMIT 3` corta empates de forma arbitrária; `RANK` pula posições depois de um empate (1, 2, 2, 4, 4) e perderia o 3º lugar; `DENSE_RANK` não pula (1, 2, 2, 3, 3). E `COUNT(*)` contaria visualizações, não pessoas. A pergunta define qual regra usar, então pergunte a quem está entrevistando se não estiver claro."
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
    id: 'int-28', title: 'A mediana de cada departamento', level: 4, tags: ['mediana', 'janela'], db: 'rh',
    q: "Calcule a **mediana** dos salários de cada departamento que tem funcionários. Há departamentos com quantidade par e com quantidade ímpar de pessoas, então a mesma conta precisa funcionar nos dois casos. Colunas: `departamento` (nome), `pessoas` e `mediana`. Ordene por `departamento`.",
    sol: `WITH o AS (
  SELECT departamento_id, salario,
         ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario) AS rn,
         COUNT(*) OVER (PARTITION BY departamento_id) AS n
  FROM funcionarios
)
SELECT d.nome AS departamento, MAX(o.n) AS pessoas, AVG(o.salario) AS mediana
FROM o
JOIN departamentos d ON d.id = o.departamento_id
WHERE o.rn IN ((o.n + 1) / 2, (o.n + 2) / 2)
GROUP BY d.id, d.nome
ORDER BY d.nome;`,
    ordered: true,
    hints: ["Numere os salários de cada departamento em ordem crescente (`PARTITION BY departamento_id`) e guarde o total `n` do departamento em cada linha.", "Com divisão inteira, `(n + 1) / 2` e `(n + 2) / 2` são as duas posições do meio (iguais quando `n` é ímpar).", "Fique só com essas posições e tire a média por departamento: `GROUP BY` departamento com `AVG(salario)`."],
    exp: "Com 7 pessoas (Engenharia) as duas fórmulas dão a posição 4 e a mediana é o salário do meio; com 6 (Dados) dão 3 e 4, e a mediana é a média dos dois. Pegar só a posição `(n + 1) / 2` erra os departamentos pares, e `AVG(salario)` dá a média, que é puxada pelos salários altos. O SQLite padrão não tem função de mediana (o `median()` que funciona neste app vem de uma extensão antiga do sql.js, não é portável); PostgreSQL e Oracle têm `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ...)`."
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
    id: 'int-31', title: 'Projetos rodando ao mesmo tempo', level: 4, tags: ['intervalos', 'self join', 'coalesce'], db: 'rh',
    q: "O PMO quer saber quais pares de projetos disputaram equipe por muito tempo. Considere cada projeto ativo de `inicio` até `fim`, inclusive; se `fim` for NULL, ele está em andamento e vale até '2026-12-31'. Liste os pares que ficaram **mais de 300 dias** ao mesmo tempo em andamento: `projeto_a` e `projeto_b` (nomes, com o id de A menor que o de B) e `dias` (dias em comum, contando o primeiro e o último; ex.: de 01/03 a 03/03 são 3 dias). Ordene por `dias` decrescente, depois `projeto_a` e `projeto_b`.",
    sol: `WITH p AS (
  SELECT id, nome, inicio, COALESCE(fim, '2026-12-31') AS fim
  FROM projetos
), pares AS (
  SELECT a.nome AS projeto_a, b.nome AS projeto_b,
         CAST(julianday(MIN(a.fim, b.fim)) - julianday(MAX(a.inicio, b.inicio)) AS INTEGER) + 1 AS dias
  FROM p a
  JOIN p b ON a.id < b.id
          AND a.inicio <= b.fim
          AND b.inicio <= a.fim
)
SELECT projeto_a, projeto_b, dias
FROM pares
WHERE dias > 300
ORDER BY dias DESC, projeto_a, projeto_b;`,
    alt: [`SELECT a.nome, b.nome, CAST(julianday(MIN(COALESCE(a.fim, '2026-12-31'), COALESCE(b.fim, '2026-12-31'))) - julianday(MAX(a.inicio, b.inicio)) + 1 AS INTEGER) AS dias FROM projetos a JOIN projetos b ON a.id < b.id WHERE dias > 300 ORDER BY dias DESC, a.nome, b.nome;`],
    ordered: true,
    hints: ["Compare cada projeto com cada outro (self join), com `a.id < b.id` para não repetir o par nem parear um projeto consigo mesmo.", "Dois intervalos se sobrepõem quando cada um começa antes de o outro terminar: `a.inicio <= b.fim AND b.inicio <= a.fim`. Trate o NULL antes com `COALESCE(fim, '2026-12-31')`.", "A sobreposição vai do maior início ao menor fim: `julianday(MIN(a.fim, b.fim)) - julianday(MAX(a.inicio, b.inicio)) + 1`. No SQLite, `MIN` e `MAX` com dois argumentos comparam valores da mesma linha."],
    exp: "Sobreposição de intervalos (reservas, plantões, projetos, assinaturas) cai em toda entrevista séria. A condição `a.inicio <= b.fim AND b.inicio <= a.fim` cobre todos os casos (um dentro do outro, cruzando pela esquerda ou pela direita) e é muito mais simples que listar cada um. Armadilhas: o NULL de projeto em andamento faria `julianday(NULL)` virar NULL e o par sumir; esquecer o `+ 1` subconta um dia quando os limites são inclusivos. Fora do SQLite, `MIN(a, b)` de dois valores se escreve `LEAST(a, b)` e `MAX(a, b)` vira `GREATEST(a, b)` (PostgreSQL, MySQL, Oracle e SQL Server 2022; no PostgreSQL, eles ignoram NULL)."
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
    hints: ["Para cada pessoa você precisa de dois valores do histórico: o mais antigo e o mais recente. Uma janela por funcionário entrega os dois em todas as linhas dele.", "`FIRST_VALUE(salario) OVER (PARTITION BY funcionario_id ORDER BY data)` dá o primeiro; com `ORDER BY data DESC`, o mesmo `FIRST_VALUE` dá o mais recente.", "Fique com uma linha por pessoa (`ROW_NUMBER() ... = 1`), calcule `100.0 * (atual - inicial) / inicial` e termine com `ORDER BY aumento_pct DESC, nome LIMIT 5`."],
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
    hints: ["Primeiro reduza os dados a uma linha por mês (receita mensal) numa CTE.", "A média móvel é uma janela ordenada por mês com quadro limitado: só a linha atual e as duas anteriores.", "`AVG(receita) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` sobre a CTE, arredondando no fim."],
    exp: "O quadro `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` limita a média às 3 últimas linhas; nos dois primeiros meses ela usa só o que existe. Sem o quadro, `AVG(...) OVER (ORDER BY mes)` vira uma média acumulada desde o início, não móvel. Atenção: `ROWS` conta **linhas**, não meses do calendário. Se algum mês não tivesse pedidos, ele não teria linha e a janela pegaria um mês mais antigo; aí é preciso gerar um calendário (CTE recursiva) e fazer `LEFT JOIN` antes da janela."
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
    q: "Análise de cesta: encontre os **pares de produtos** que aparecem juntos no mesmo pedido em **3 ou mais pedidos** (pedidos de qualquer status). Colunas: `produto_a`, `produto_b` (nomes, com o id de A menor que o de B) e `pedidos`. Ordene por `pedidos` decrescente, depois por `produto_a` e por `produto_b`.",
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
    q: "Para cada conta, qual foi a **maior sequência de débitos seguidos** (sem nenhum crédito no meio, em ordem de `data`)? Débitos: 'pix enviado', 'saque', 'pagamento', 'transferência enviada'. Colunas: `conta_id`, `titular`, `maior_sequencia`. Uma linha por conta que tem débito, ordenada por `conta_id`.",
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
    exp: "Duas numerações (`ROW_NUMBER` geral menos `ROW_NUMBER` por tipo) identificam cada bloco contínuo do mesmo tipo: é o 'gaps and islands' por categoria. Contar débitos por conta com `GROUP BY` simples dá o total, não a maior sequência. O desempate por `id` nas duas janelas é essencial: com duas transações no mesmo instante, cada numeração poderia ordenar o empate de um jeito e quebrar a sequência. Alternativa: marcar com `LAG` onde o tipo muda e numerar os blocos com uma soma acumulada dessas marcas."
  },
  {
    id: 'int-41', title: 'A folha de 2024, com os salários da época', level: 5, tags: ['histórico', 'as-of', 'row_number'], db: 'rh',
    q: "O financeiro quer comparar a folha de cada departamento em **1º de janeiro de 2024** com a folha atual. Na data, vale o salário **em vigor** de cada pessoa: o registro mais recente de `historico_salarios` com `data` até '2024-01-01' (quem foi contratado depois não entra). A folha atual é a soma de `funcionarios.salario`. Considere que ninguém mudou de departamento. Colunas: `departamento` (nome), `pessoas_2024`, `folha_2024`, `folha_atual` (2 casas) e `crescimento_pct` (1 casa). Só departamentos que já tinham gente em 2024. Ordene por `crescimento_pct` decrescente e depois por `departamento`.",
    sol: `WITH vigente AS (
  SELECT funcionario_id, salario,
         ROW_NUMBER() OVER (PARTITION BY funcionario_id ORDER BY data DESC) AS rn
  FROM historico_salarios
  WHERE data <= '2024-01-01'
), antes AS (
  SELECT f.departamento_id, COUNT(*) AS pessoas, SUM(v.salario) AS folha
  FROM vigente v
  JOIN funcionarios f ON f.id = v.funcionario_id
  WHERE v.rn = 1
  GROUP BY f.departamento_id
), hoje AS (
  SELECT departamento_id, SUM(salario) AS folha
  FROM funcionarios
  GROUP BY departamento_id
)
SELECT d.nome AS departamento,
       a.pessoas AS pessoas_2024,
       ROUND(a.folha, 2) AS folha_2024,
       ROUND(h.folha, 2) AS folha_atual,
       ROUND(100.0 * (h.folha - a.folha) / a.folha, 1) AS crescimento_pct
FROM antes a
JOIN hoje h ON h.departamento_id = a.departamento_id
JOIN departamentos d ON d.id = a.departamento_id
ORDER BY crescimento_pct DESC, departamento;`,
    alt: ["SELECT d.nome, COUNT(*), ROUND(SUM(h.salario), 2), ROUND((SELECT SUM(x.salario) FROM funcionarios x WHERE x.departamento_id = d.id), 2), ROUND(100.0 * ((SELECT SUM(x.salario) FROM funcionarios x WHERE x.departamento_id = d.id) - SUM(h.salario)) / SUM(h.salario), 1) AS pct FROM historico_salarios h JOIN funcionarios f ON f.id = h.funcionario_id JOIN departamentos d ON d.id = f.departamento_id WHERE h.data = (SELECT MAX(h2.data) FROM historico_salarios h2 WHERE h2.funcionario_id = h.funcionario_id AND h2.data <= '2024-01-01') GROUP BY d.id, d.nome ORDER BY pct DESC, d.nome;"],
    ordered: true,
    hints: ["Divida em duas perguntas: qual era o salário de cada pessoa na data (uma linha por pessoa) e quanto cada departamento paga hoje. Calcule as duas folhas separadas e só depois junte.", "Salário em vigor = o último registro com `data <= '2024-01-01'`: filtre a data primeiro e numere com `ROW_NUMBER() OVER (PARTITION BY funcionario_id ORDER BY data DESC)`, ficando com `rn = 1`. Quem não tem registro até a data some sozinho.", "Agregue o salário em vigor por departamento numa CTE, a folha atual em outra, junte as duas pelo departamento e calcule `100.0 * (atual - antiga) / antiga`."],
    exp: "Consultas 'como estava em tal data' (*as-of*) são rotina em finanças e RH, e em data warehouses aparecem como dimensões com histórico (SCD tipo 2). O padrão é: filtrar o que já tinha acontecido até a data e pegar o mais recente por entidade. Três armadilhas: `WHERE data = '2024-01-01'` não acha nenhum registro aqui, porque os reajustes caem em outras datas; somar a folha atual no mesmo join do histórico deixaria de fora quem foi contratado depois de 2024 (é outro grão, por isso duas CTEs); e `MAX(salario)` até a data só coincide com o salário em vigor porque aqui ninguém teve redução. A alternativa correlacionada (`h.data = (SELECT MAX(h2.data) ... WHERE h2.data <= '2024-01-01')`) também funciona, desde que a pessoa não tenha dois registros no mesmo dia."
  },
  {
    id: 'int-42', title: 'Risco de churn', level: 5, tags: ['churn', 'datas', 'subconsulta'], db: 'streaming',
    q: "Considere como 'hoje' a data da visualização mais recente da base. Liste usuários que **não assistem nada há mais de 90 dias**. Compare só as datas, sem a hora. Colunas: `usuario_id`, `nome`, `ultima_vez` ('AAAA-MM-DD', a data da última visualização do usuário) e `dias_sem_assistir` (inteiro: dias de calendário entre `ultima_vez` e 'hoje'). Ordene por `dias_sem_assistir` decrescente e depois por `usuario_id`.",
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
    hints: ["Calcule a data de referência numa CTE de uma linha, já sem a hora: `date(MAX(assistido_em))`.", "Faça o mesmo por usuário (`GROUP BY usuario_id`) para ter a `ultima_vez`, também com `date()`.", "Diferença em dias: `julianday(hoje) - julianday(ultima_vez)`; filtre `> 90` e converta para inteiro com `CAST(... AS INTEGER)`."],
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
    q: "Para cada projeto, calcule a duração em dias de `inicio` até `fim` (a diferença entre as duas datas, sem somar 1); se `fim` for NULL (projeto em andamento), use '2026-12-31' como data de corte. Mostre `projeto`, `departamento` (nome), `dias` (inteiro), `horas_alocadas` (soma das horas em `alocacoes`, 0 se não houver) e `situacao` ('em andamento' ou 'encerrado'). Ordene por `dias` decrescente.",
    sol: `SELECT p.nome AS projeto, d.nome AS departamento,
       CAST(julianday(COALESCE(p.fim, '2026-12-31')) - julianday(p.inicio) AS INTEGER) AS dias,
       COALESCE((SELECT SUM(horas) FROM alocacoes a WHERE a.projeto_id = p.id), 0) AS horas_alocadas,
       CASE WHEN p.fim IS NULL THEN 'em andamento' ELSE 'encerrado' END AS situacao
FROM projetos p
JOIN departamentos d ON d.id = p.departamento_id
ORDER BY dias DESC;`,
    ordered: true,
    hints: ["São duas partes independentes: a duração (que precisa tratar o projeto em andamento) e as horas (que vêm de outra tabela, com várias linhas por projeto).", "`COALESCE(fim, '2026-12-31')` troca o NULL pela data de corte, e `julianday(fim) - julianday(inicio)` dá os dias.", "Para as horas, use uma subconsulta escalar com `COALESCE(SUM(horas), 0)` (ou agregue `alocacoes` por projeto antes do join), e um `CASE WHEN fim IS NULL` para a situação."],
    exp: "Fazer `JOIN alocacoes` e `GROUP BY projeto` também funcionaria, mas se você somasse algo de outra tabela no mesmo join (por exemplo, salários) a soma seria multiplicada pelo número de alocações. Subconsulta escalar ou agregação antes do join evitam esse fan-out. E `julianday(NULL)` dá NULL: sem o `COALESCE`, os projetos em andamento ficariam sem duração."
  }
];
