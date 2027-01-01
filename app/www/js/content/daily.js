window.FR = window.FR || {};
// Lição do Dia: micro-lições práticas (1 card + 5 itens), do básico ao avançado
FR.daily = [
  {
    title: 'Conte nulos sem susto', topic: 'NULL',
    card: { title: 'COUNT(*) x COUNT(coluna)', md: `\`COUNT(*)\` conta **linhas**. \`COUNT(coluna)\` conta só os valores **preenchidos**. A diferença entre os dois é exatamente a quantidade de NULLs.

\`\`\`sql:gatos
SELECT COUNT(*) AS total,
       COUNT(telefone) AS com_telefone,
       COUNT(*) - COUNT(telefone) AS sem_telefone
FROM tutores;
\`\`\`

No SQLite você também pode somar o teste: \`SUM(telefone IS NULL)\`, porque verdadeiro vale 1.

> Quem não deixou telefone não recebe foto da Frida. Ela contou.` },
    items: [
      { t: 'predict', q: 'Abaixo, os 6 primeiros tutores. Quantos estão sem telefone?', db: 'gatos', show: ['SELECT id, nome, telefone FROM tutores WHERE id <= 6'], code: 'SELECT COUNT(*) - COUNT(telefone) FROM tutores WHERE id <= 6;', opts: ['2', '4', '6', '0'], a: 0, exp: '`COUNT(*)` conta as 6 linhas; `COUNT(telefone)`, só os 4 telefones preenchidos. A diferença, 2 (Carla e Felipe), é exatamente a quantidade de NULLs.' },
      { t: 'fill', q: 'Complete para listar os tutores sem telefone.', code: 'SELECT nome FROM tutores WHERE telefone ___ NULL;', a: ['IS'], exp: 'Só `IS NULL` encontra valores ausentes; `= NULL` nunca é verdadeiro.' },
      { t: 'predict', q: 'Abaixo, os 8 primeiros clientes da loja. Quantos estão sem e-mail?', db: 'loja', show: ['SELECT id, nome, email FROM clientes WHERE id <= 8'], code: 'SELECT SUM(email IS NULL) FROM clientes WHERE id <= 8;', opts: ['1', '7', '8', '0'], a: 0, exp: '`email IS NULL` vale 1 ou 0 em cada linha, e a soma conta os verdadeiros: só a Daniela Lima (id 7). No PostgreSQL, que não soma booleanos, use `COUNT(*) FILTER (WHERE email IS NULL)` ou o CASE.' },
      { t: 'mc', q: 'Qual destas expressões **não** conta os NULLs de `telefone`?', opts: ['COUNT(telefone)', 'COUNT(*) - COUNT(telefone)', 'SUM(telefone IS NULL)', 'SUM(CASE WHEN telefone IS NULL THEN 1 ELSE 0 END)'], a: 0, exp: '`COUNT(telefone)` conta justamente os preenchidos. As outras três contam os vazios (a versão com `CASE` funciona em qualquer banco).' },
      { t: 'query', q: 'Mostre, em duas colunas e nesta ordem: quantos gatos **não** têm tutor e quantos têm.', db: 'gatos', sol: 'SELECT COUNT(*) - COUNT(tutor_id), COUNT(tutor_id) FROM gatos;', alt: ['SELECT SUM(tutor_id IS NULL), SUM(tutor_id IS NOT NULL) FROM gatos;'], hint: 'Como no card: `COUNT(tutor_id)` conta só quem tem tutor. Quem não tem é a diferença entre isso e o total de linhas.', exp: 'Resultado: 2 sem tutor e 23 com tutor. Uma linha só responde as duas perguntas: `COUNT(*) - COUNT(tutor_id)` conta os vazios e `COUNT(tutor_id)`, os preenchidos.' }
    ]
  },
  {
    title: 'COALESCE salva relatórios', topic: 'NULL',
    card: { title: 'Troque NULL por algo legível', md: `\`COALESCE(a, b, c, ...)\` devolve o **primeiro valor não nulo** da lista. É perfeito para relatórios: ninguém quer ver "NULL" numa planilha.

\`\`\`sql:rh
SELECT nome, COALESCE(local, 'a definir') AS local
FROM departamentos;
\`\`\`

Outro uso clássico: \`COALESCE(SUM(valor), 0)\`, porque a soma de nenhuma linha é NULL, não zero.

Nomes parecidos em outros bancos: \`IFNULL\` (SQLite, MySQL), \`ISNULL\` (SQL Server), \`NVL\` (Oracle). Todos aceitam só dois argumentos; \`COALESCE\` é padrão e aceita vários.` },
    items: [
      { t: 'predict', q: 'O departamento 7 não tem local. O que sai?', db: 'rh', code: 'SELECT COALESCE(local, \'a definir\') FROM departamentos WHERE id = 7;', opts: ['a definir', 'NULL', 'Pesquisa', '7'], a: 0, exp: 'O local do departamento 7 é NULL, então o COALESCE passa para o próximo argumento e mostra \'a definir\'. A tabela continua com NULL: só a exibição muda.' },
      { t: 'predict', q: 'Qual o resultado?', db: 'gatos', code: 'SELECT COALESCE(NULL, NULL, \'Frida\', \'Luna\');', opts: ['Frida', 'Luna', 'NULL', 'FridaLuna'], a: 0, exp: 'O COALESCE lê da esquerda para a direita e para no primeiro não nulo: \'Frida\'. O \'Luna\' nem é usado.' },
      { t: 'predict', q: 'O Biscoito (gato 17) nunca foi ao veterinário. O que sai?', db: 'gatos', code: 'SELECT COALESCE(SUM(valor), 0) FROM consultas WHERE gato_id = 17;', opts: ['0', 'NULL', '17', '(0 linhas)'], a: 0, exp: 'Sem linhas, `SUM` dá NULL (e não 0). O COALESCE transforma em 0. No SQLite, `TOTAL(valor)` também devolveria 0.0.' },
      { t: 'mc', q: 'Mostre o telefone; sem telefone, o e-mail; sem nenhum dos dois, "sem contato". Qual expressão?', opts: ['COALESCE(telefone, email, \'sem contato\')', 'COALESCE(\'sem contato\', telefone, email)', 'IFNULL(telefone, \'sem contato\')', 'NULLIF(telefone, email)'], a: 0, exp: 'O COALESCE testa na ordem escrita, então a ordem é a prioridade. Com o texto fixo em primeiro, ele nunca é NULL e venceria sempre. O IFNULL aceita só dois argumentos e pularia o e-mail; o NULLIF faz outra coisa (cria NULL quando os dois são iguais).' },
      { t: 'fill', q: 'Mostre "sem telefone" no lugar dos nulos.', code: 'SELECT nome, ___(telefone, \'sem telefone\') FROM tutores;', a: ['COALESCE', 'IFNULL'], exp: '`COALESCE` é o padrão e funciona em todos os bancos; `IFNULL` também serve no SQLite e no MySQL, mas aceita só dois argumentos.' }
    ]
  },
  {
    title: 'Datas no formato ISO', topic: 'Datas',
    card: { title: 'AAAA-MM-DD sempre', md: `O SQLite não tem um tipo de data próprio: datas ficam guardadas como texto, número de dia juliano ou segundos Unix. Guarde no formato **ISO 8601** (\`2021-06-14\` ou \`2021-06-14 18:30:00\`). Vantagens:

- a ordem alfabética coincide com a cronológica;
- \`date()\`, \`strftime()\` e \`julianday()\` entendem;
- é o formato que todo banco aceita.

\`\`\`sql:gatos
SELECT nome, nascimento FROM gatos
WHERE nascimento >= '2024-01-01'
ORDER BY nascimento;
\`\`\`

> Compare sempre com a data **completa**. \`nascimento > '2020'\` parece óbvio, mas no SQLite o '2020' vira número (afinidade da coluna DATE) e o filtro deixa passar tudo.` },
    items: [
      { t: 'mc', q: 'Qual formato ordena certo quando comparado como texto?', opts: ['2021-06-14', '14/06/2021', '06/14/2021', '14-jun-2021'], a: 0, exp: 'Ano, mês e dia, nessa ordem e com zeros à esquerda: o texto já fica em ordem cronológica.' },
      { t: 'predict', q: 'Abaixo, os gatos nascidos de 2023 em diante. Quantos nasceram em 2024 ou depois?', db: 'gatos', show: ['SELECT nome, nascimento FROM gatos WHERE nascimento >= \'2023-01-01\''], code: 'SELECT COUNT(*) FROM gatos WHERE nascimento >= \'2024-01-01\';', opts: ['3', '6', '25', '0'], a: 0, exp: '`>= \'2024-01-01\'` pega tudo desde o primeiro dia de 2024: Pipoca, Biscoito e Lola. Com a data completa, a comparação é texto contra texto e a ordem alfabética coincide com a do calendário.' },
      { t: 'predict', q: 'Abaixo, os gatos nascidos antes de 2018. Qual a data de nascimento mais antiga?', db: 'gatos', show: ['SELECT nome, nascimento FROM gatos WHERE nascimento < \'2018-01-01\''], code: 'SELECT MIN(nascimento) FROM gatos;', opts: ['2015-06-19', '2016-10-31', '2024-09-30', '2017-04-28'], a: 0, exp: 'No formato ISO, MIN e MAX funcionam como em números: a menor data é a mais antiga, a do Garfield (2015). Com datas DD/MM/AAAA, o MIN compararia primeiro o dia e daria um resultado sem sentido.' },
      { t: 'mc', q: 'No SQLite, por que `WHERE nascimento > \'2020\'` devolve todos os gatos?', opts: ['\'2020\' vira número, e todo texto é maior que número', 'Texto com hífen é sempre maior que texto sem hífen', 'O SQLite ignora filtros em colunas de data', 'Todos os gatos nasceram depois de 2020'], a: 0, exp: 'A coluna DATE tem afinidade numérica: o literal \'2020\' parece número e vira o inteiro 2020, e no SQLite todo texto é maior que qualquer número. Com a data completa (\'2020-12-31\'), o literal não parece número e a comparação é de texto contra texto.' },
      { t: 'fill', q: 'Extraia o ano do nascimento (SQLite).', code: 'SELECT nome, ___(\'%Y\', nascimento) FROM gatos;', a: ['strftime'], exp: '`strftime(formato, data)`: %Y ano, %m mês, %d dia, %H hora, %w dia da semana (0 = domingo).' }
    ]
  },
  {
    title: 'LIKE e o curinga _', topic: 'Filtros',
    card: { title: 'Um sublinhado, um caractere', md: `No \`LIKE\`, o \`%\` vale "qualquer coisa, até nada" e o \`_\` vale **exatamente um caractere**. Quatro sublinhados = nomes de quatro letras:

\`\`\`sql:gatos
SELECT nome FROM gatos WHERE nome LIKE '____';
\`\`\`

E \`'_o%'\` = "a segunda letra é o".

No SQLite, LIKE não diferencia maiúsculas de minúsculas (para letras sem acento). No PostgreSQL, diferencia; para ignorar a diferença, existe \`ILIKE\`.

Para procurar um \`_\` ou \`%\` de verdade, use \`ESCAPE\`: \`LIKE '%10\\%%' ESCAPE '\\'\`.` },
    items: [
      { t: 'predict', q: 'Abaixo, os gatos de id 13 a 20. Quantos deles têm nome de exatamente 4 letras?', db: 'gatos', show: ['SELECT id, nome FROM gatos WHERE id BETWEEN 13 AND 20'], code: 'SELECT COUNT(*) FROM gatos WHERE id BETWEEN 13 AND 20 AND nome LIKE \'____\';', opts: ['3', '4', '8', '1'], a: 0, exp: 'Cada `_` exige exatamente um caractere: Thor, Jade e Zeca. Cacau e Kiara têm uma letra a mais; Oliver, Biscoito e Princesa, ainda mais.' },
      { t: 'predict', q: 'Abaixo, seis gatos. Quem tem "o" como segunda letra?', db: 'gatos', show: ['SELECT id, nome FROM gatos WHERE id IN (2, 7, 9, 11, 15, 25)'], code: 'SELECT nome FROM gatos WHERE id IN (2, 7, 9, 11, 15, 25) AND nome LIKE \'_o%\';', opts: ['Tom, Bolinha, Lola', 'Tom, Bolinha, Pipoca, Amora, Thor, Lola', 'Amora, Thor', 'Tom, Lola'], a: 0, exp: 'O `_` ocupa exatamente a 1ª letra, o "o" tem de ser a 2ª e o `%` aceita o resto: Tom, Bolinha e Lola. Pipoca, Amora e Thor também têm "o", mas em outra posição: `\'%o%\'` pegaria os seis, e `\'__o%\'` (o "o" na 3ª letra), só Amora e Thor.' },
      { t: 'mc', q: '`LIKE \'a_\'` casa com qual texto?', opts: ['ab', 'a', 'abc', 'ba'], a: 0, exp: '"a" seguido de exatamente um caractere. "a" sozinho tem um caractere a menos; "abc", um a mais.' },
      { t: 'fill', q: 'Complete para listar os nomes que terminam com a letra "a".', code: 'SELECT nome FROM gatos WHERE nome LIKE ___;', a: ['\'%a\''], exp: 'O `%` no começo aceita qualquer início, e o texto precisa terminar em "a". Lembre das aspas: o padrão do LIKE é um texto.' },
      { t: 'mc', q: 'Como achar petiscos cujo nome contém o texto literal "50%"? (SQLite)', opts: ['LIKE \'%50\\%%\' ESCAPE \'\\\'', 'LIKE \'%50\\%%\'', 'LIKE \'%50%%\' ESCAPE \'\\\'', 'LIKE \'%50_%\''], a: 0, exp: 'O ESCAPE avisa que `\\%` é um sinal de porcentagem comum. Sem a cláusula ESCAPE, o SQLite trata a `\\` como um caractere qualquer; e com ESCAPE mas sem a `\\` antes do `%`, ele continua sendo curinga.' }
    ]
  },
  {
    title: 'Evite SELECT * em produção', topic: 'Boas práticas',
    card: { title: 'Peça só o que vai usar', md: `\`SELECT *\` é ótimo para **explorar** uma tabela. No código de uma aplicação ou relatório, liste as colunas:

- menos dados trafegando e ocupando memória;
- a consulta não muda de comportamento quando alguém adiciona uma coluna;
- o banco pode responder só com um índice (índice de cobertura);
- em JOINs, evita colunas repetidas como dois \`id\` e dois \`nome\`.

\`\`\`sql:gatos
SELECT nome, peso_kg
FROM gatos
WHERE castrado = 1;
\`\`\`

> A Frida também não pede "tudo" no pote: só o sachê de atum.` },
    items: [
      { t: 'mc', q: 'Qual **não** é um motivo para evitar `SELECT *`?', opts: ['O `*` faz a consulta devolver linhas a mais', 'Traz colunas que você não usa', 'Pode quebrar quem consome a consulta quando a tabela muda', 'Impede o uso de índice de cobertura'], a: 0, exp: 'O `*` afeta as **colunas**, não a quantidade de linhas; quem decide as linhas é o WHERE.' },
      { t: 'mc', q: 'Onde `*` é perfeitamente aceitável?', opts: ['Em EXISTS (SELECT * ...) e em exploração rápida', 'Em views publicadas para outros times', 'Em relatórios exportados para clientes', 'Em INSERT INTO ... SELECT * entre tabelas que podem mudar'], a: 0, exp: 'Dentro do EXISTS as colunas nem são lidas: só importa se há linha.' },
      { t: 'mc', q: 'Num JOIN de `gatos` com `tutores`, o que `SELECT *` traz de confuso?', opts: ['Colunas repetidas: dois id e dois nome', 'Só as colunas de gatos, sem as de tutores', 'Um erro de sintaxe por nome repetido', 'Linhas duplicadas, uma por coluna'], a: 0, exp: 'As duas tabelas têm `id` e `nome`. Liste com aliases: `g.nome AS gato, t.nome AS tutor`.' },
      { t: 'order', q: 'Monte a consulta enxuta: nome e peso dos castrados.', tokens: ['SELECT nome, peso_kg', 'FROM gatos', 'WHERE castrado = 1'], extra: ['SELECT *'], exp: 'Só as duas colunas de que o relatório precisa. Se amanhã alguém acrescentar uma coluna em `gatos`, esta consulta continua devolvendo exatamente o mesmo formato.' },
      { t: 'query', q: 'Liste `nome` e `peso_kg` dos gatos castrados com mais de 6 kg, do mais pesado para o mais leve.', db: 'gatos', sol: 'SELECT nome, peso_kg FROM gatos WHERE castrado = 1 AND peso_kg > 6 ORDER BY peso_kg DESC;', ordered: true, exp: 'Thor, Simba, Garfield, Oliver e Bolinha: todos castrados.' }
    ]
  },
  {
    title: 'Intervalo de datas sem perder o último dia', topic: 'Datas',
    card: { title: 'BETWEEN com data e hora engana', md: `Quando a coluna tem **hora**, \`BETWEEN '2026-09-01' AND '2026-09-30'\` perde tudo o que aconteceu no dia 30 depois da meia-noite: o texto \`'2026-09-30 19:18:00'\` é maior que \`'2026-09-30'\`.

O jeito seguro é o intervalo **meio aberto**:

\`\`\`sql:banco
SELECT COUNT(*) FROM transacoes
WHERE data >= '2026-09-01'
  AND data <  '2026-10-01';
\`\`\`

Funciona com e sem hora, em qualquer banco, e aproveita índices na coluna \`data\`.` },
    items: [
      { t: 'predict', q: 'Abaixo, as transações de setembro. Quantas o BETWEEN pega?', db: 'banco', show: ['SELECT id, data, valor FROM transacoes WHERE data >= \'2026-09-01\' AND data < \'2026-10-01\''], code: 'SELECT COUNT(*) FROM transacoes WHERE data BETWEEN \'2026-09-01\' AND \'2026-09-30\';', opts: ['7', '8', '0', '9'], a: 0, exp: 'Uma transação de 30/09 às 19:18 ficou de fora: o texto \'2026-09-30 19:18:00\' é maior que \'2026-09-30\', então não cabe no BETWEEN.' },
      { t: 'predict', q: 'Mesmas 8 transações de setembro. E com o intervalo meio aberto?', db: 'banco', show: ['SELECT id, data, valor FROM transacoes WHERE data >= \'2026-09-01\' AND data < \'2026-10-01\''], code: 'SELECT COUNT(*) FROM transacoes WHERE data >= \'2026-09-01\' AND data < \'2026-10-01\';', opts: ['8', '7', '0', '30'], a: 0, exp: 'Agora o dia 30 inteiro entra: 8 transações. `< \'2026-10-01\'` aceita qualquer horário do dia 30, porque tudo antes da meia-noite do dia 1º é menor.' },
      { t: 'mc', q: 'Por que `\'2026-09-30 19:18:00\' <= \'2026-09-30\'` é falso?', opts: ['Mesmo começo: o texto mais longo é maior', 'O SQLite ignora as horas ao comparar', 'Porque 19:18 passa do fim do dia 30', 'Não é falso: as duas datas são iguais'], a: 0, exp: 'Os 10 primeiros caracteres são iguais; o texto com sobra é considerado maior.' },
      { t: 'fill', q: 'Complete o intervalo meio aberto de setembro.', code: 'WHERE data >= \'2026-09-01\' AND data ___ \'2026-10-01\'', a: ['<'], exp: 'Estritamente menor (`<`) que o primeiro instante do mês seguinte. Com `<=`, uma transação feita à meia-noite de 1º de outubro entraria por engano em setembro.' },
      { t: 'mc', q: '`WHERE date(data) BETWEEN \'2026-09-01\' AND \'2026-09-30\'` também acerta. Qual a desvantagem?', opts: ['A função na coluna impede usar um índice em data', 'Perde as linhas do dia 30 que têm horário', 'Não roda no SQLite: date() não aceita coluna', 'É mais difícil de ler que todas as outras'], a: 0, exp: 'Funções sobre a coluna tornam o filtro "não sargável". O intervalo meio aberto acerta e continua rápido.' }
    ]
  },
  {
    title: 'Média que ignora NULL', topic: 'Agregação',
    card: { title: 'AVG pula os vazios', md: `\`AVG\`, \`SUM\`, \`MIN\` e \`MAX\` **ignoram NULL**. Às vezes é exatamente o que você quer ("média de quem respondeu"), às vezes não ("estoque desconhecido conta como zero").

\`\`\`sql:gatos
SELECT AVG(estoque)              AS media_informados,
       AVG(COALESCE(estoque, 0)) AS media_com_zero
FROM petiscos;
\`\`\`

A primeira divide por 7 (os preenchidos); a segunda, por 8. Decida qual pergunta você está respondendo e deixe isso explícito no nome da coluna.` },
    items: [
      { t: 'predict', q: 'Os 7 estoques preenchidos somam 488; o do Petisco Dental é NULL. Qual a média de estoque (2 casas)?', db: 'gatos', code: 'SELECT ROUND(AVG(estoque), 2) FROM petiscos;', opts: ['69.71', '61', '488', 'NULL'], a: 0, exp: '488 / 7 = 69,71: o Petisco Dental (NULL) não entra.' },
      { t: 'predict', q: 'Mesmos dados: soma 488, em 8 petiscos. E tratando NULL como zero?', db: 'gatos', code: 'SELECT AVG(COALESCE(estoque, 0)) FROM petiscos;', opts: ['61', '69.71', '488', '8'], a: 0, exp: '488 / 8 = 61: o COALESCE troca o NULL por 0 antes do AVG, e o Petisco Dental passa a contar no denominador.' },
      { t: 'predict', q: 'Qual o resultado?', db: 'gatos', code: 'SELECT AVG(x) FROM (SELECT 2 AS x UNION ALL SELECT NULL UNION ALL SELECT 4);', opts: ['3', '2', '6', 'NULL'], a: 0, exp: '(2 + 4) / 2 = 3. O NULL não conta nem no numerador nem no denominador.' },
      { t: 'mc', q: '`SELECT AVG(peso_kg) FROM gatos WHERE cor = \'verde\'` (nenhum gato verde) devolve…', opts: ['Uma linha com NULL', 'Uma linha com 0', 'Nenhuma linha', 'Erro de divisão por zero'], a: 0, exp: 'Agregação sem GROUP BY devolve uma linha mesmo sem dados (só um HAVING poderia descartá-la); sem valores, AVG é NULL.' },
      { t: 'mc', q: 'Para "nota média entre quem avaliou", qual é a escolha certa?', opts: ['AVG(nota)', 'AVG(COALESCE(nota, 0))', 'SUM(nota) / COUNT(*)', 'MAX(nota) / 2'], a: 0, exp: 'Quem não avaliou não deve puxar a média para baixo. Zerar o NULL mudaria a pergunta.' }
    ]
  },
  {
    title: 'Porcentagem sem divisão inteira', topic: 'Funções',
    card: { title: 'Multiplique por 100.0 antes', md: `No SQLite, PostgreSQL e SQL Server, inteiro dividido por inteiro dá **inteiro**: \`12 / 120\` é 0. Para porcentagens, faça a conta entrar no mundo decimal **antes** da divisão:

\`\`\`sql:loja
SELECT ROUND(100.0 * SUM(status = 'cancelado') / COUNT(*), 1)
       AS pct_cancelado
FROM pedidos;
\`\`\`

Alternativa explícita: \`CAST(x AS REAL) / y\`. Depois, arredonde só na apresentação.

> No MySQL e no Oracle, \`/\` dá decimal (no MySQL, a divisão inteira é \`DIV\`). E no SQL Server até o \`AVG\` de uma coluna inteira devolve inteiro. Mais um motivo para não confiar na memória.` },
    items: [
      { t: 'predict', q: 'Qual o resultado? (SQLite)', db: 'loja', code: 'SELECT 12 / 120;', opts: ['0', '0.1', '10', '1'], a: 0, exp: '12 e 120 são inteiros, então a divisão é inteira e a parte decimal (0,1) é descartada: 0. Numa taxa de cancelamento, isso vira "0%" sem nenhum erro.' },
      { t: 'predict', q: 'E assim? (SQLite)', db: 'loja', code: 'SELECT 100 * 7 / 120, ROUND(100.0 * 7 / 120, 2);', opts: ['(5, 5.83)', '(5.83, 5.83)', '(0, 5.83)', '(5, 5)'], a: 0, exp: '700 / 120 com inteiros dá 5. Com 100.0, a conta toda fica decimal.' },
      { t: 'predict', q: '73 dos 120 pedidos foram entregues. Qual o percentual?', db: 'loja', code: 'SELECT ROUND(100.0 * SUM(status = \'entregue\') / COUNT(*), 1) FROM pedidos;', opts: ['60.8', '73', '0', '61'], a: 0, exp: '73 de 120 = 60,8%. `SUM(status = \'entregue\')` conta os entregues (cada comparação vale 1 ou 0) e o `100.0` garante a conta decimal.' },
      { t: 'fill', q: 'Complete para a divisão dar decimal.', code: 'SELECT CAST(SUM(castrado) AS ___) / COUNT(*) FROM gatos;', a: ['REAL', 'FLOAT', 'DOUBLE', 'DOUBLE PRECISION'], exp: 'Convertendo o numerador para REAL, a divisão vira decimal: 19 / 25 = 0,76. Cuidado: no SQLite, `CAST(19 AS NUMERIC)` continua sendo o inteiro 19 e a conta daria 0.' },
      { t: 'mc', q: 'Por que `100.0 * a / b` funciona e `a / b * 100.0` pode falhar?', opts: ['a / b vem primeiro e dá divisão inteira', 'A multiplicação sempre vem por último', 'São idênticos: a ordem não importa', 'Por regra, 100.0 só vale no começo'], a: 0, exp: 'Em `a / b * 100.0`, a divisão inteira acontece primeiro, e os decimais já se perderam.' }
    ]
  },
  {
    title: 'Dinheiro: centavos e arredondamento', topic: 'Funções',
    card: { title: 'Ponto flutuante não é dinheiro', md: `\`REAL\` é ponto flutuante binário: \`0.1 + 0.2\` não é exatamente \`0.3\`. Para valores monetários:

- no PostgreSQL, MySQL, SQL Server e Oracle, use \`NUMERIC(12,2)\`/\`DECIMAL(12,2)\`, que é exato;
- no SQLite, que não tem decimal exato, guarde **centavos em INTEGER**;
- arredonde (\`ROUND(x, 2)\`) no fim da conta, não a cada passo.

\`\`\`sql:loja
SELECT pedido_id,
       ROUND(SUM(quantidade * preco_unit), 2) AS total
FROM itens_pedido
GROUP BY pedido_id
ORDER BY total DESC
LIMIT 3;
\`\`\`` },
    items: [
      { t: 'predict', q: 'Qual o resultado? (SQLite)', db: 'loja', code: 'SELECT 0.1 + 0.2 = 0.3, ROUND(0.1 + 0.2, 2) = 0.3;', opts: ['(0, 1)', '(1, 1)', '(0, 0)', '(1, 0)'], a: 0, exp: 'A soma crua é 0,30000000000000004. Arredondada, fica igual a 0,3.' },
      { t: 'predict', q: 'Quanto custam 3 itens de R$ 19,90 guardados em centavos?', db: 'loja', code: 'SELECT 1990 * 3 / 100.0;', opts: ['59.7', '59', '597', '5.97'], a: 0, exp: 'Em centavos, a conta é exata em inteiros (1990 × 3 = 5970) e só vira reais na saída. O `100.0` evita a divisão inteira, que daria 59.' },
      { t: 'predict', q: 'Abaixo, os itens do pedido 1. Qual o valor dos itens?', db: 'loja', show: ['SELECT produto_id, quantidade, preco_unit FROM itens_pedido WHERE pedido_id = 1'], code: 'SELECT ROUND(SUM(quantidade * preco_unit), 2) FROM itens_pedido WHERE pedido_id = 1;', opts: ['606.77', '621.67', '14.9', '177.61'], a: 0, exp: '3 × 177,61 + 2 × 36,97 = 532,83 + 73,94 = 606,77. Somando o frete de 14,90, dá 621,67, exatamente o valor pago.' },
      { t: 'mc', q: 'No PostgreSQL, qual tipo é o mais indicado para preço?', opts: ['NUMERIC(10,2)', 'REAL', 'DOUBLE PRECISION', 'TEXT'], a: 0, exp: 'NUMERIC é decimal exato. REAL/DOUBLE acumulam erros de arredondamento em somas grandes.' },
      { t: 'predict', q: 'R$ 10,00 em 3 parcelas. Arredondar cada parcela ou só o total?', db: 'loja', code: 'WITH p(v) AS (VALUES (10.0 / 3), (10.0 / 3), (10.0 / 3))\nSELECT ROUND(SUM(ROUND(v, 2)), 2), ROUND(SUM(v), 2) FROM p;', opts: ['(9.99, 10)', '(10, 10)', '(9.99, 9.99)', '(3.33, 10)'], a: 0, exp: 'Arredondando cada parcela, 3,33 × 3 = 9,99: um centavo some. Arredondando só no fim, o total fecha 10. Por isso o ROUND fica na última etapa da conta (e, quando as parcelas precisam fechar, uma delas leva o centavo de diferença).' }
    ]
  },
  {
    title: 'EXISTS diz exatamente o que você quer', topic: 'Subconsultas',
    card: { title: '"Existe pelo menos um?"', md: `Quando a pergunta é "tem ou não tem", \`EXISTS\` é a forma mais clara e segura:

\`\`\`sql:gatos
SELECT nome FROM gatos g
WHERE EXISTS (SELECT 1 FROM consultas c
              WHERE c.gato_id = g.id);
\`\`\`

- não duplica linhas (um JOIN repetiria o gato a cada consulta);
- o banco pode parar na primeira ocorrência;
- \`NOT EXISTS\` não sofre com NULL, ao contrário de \`NOT IN\`.

O que vai no SELECT de dentro não importa: \`SELECT 1\`, \`SELECT *\` ou \`SELECT NULL\` dão o mesmo resultado.` },
    items: [
      { t: 'predict', q: 'Há 60 consultas, e só um dos 25 gatos nunca foi ao veterinário. Quantos gatos o EXISTS conta?', db: 'gatos', code: 'SELECT COUNT(*) FROM gatos g WHERE EXISTS (SELECT 1 FROM consultas c WHERE c.gato_id = g.id);', opts: ['24', '60', '25', '1'], a: 0, exp: '24 gatos distintos: o EXISTS conta cada gato uma vez, tenha ele 1 ou 5 consultas. Um JOIN contaria 60 (uma linha por consulta).' },
      { t: 'predict', q: 'São 25 gatos, e 24 já foram ao veterinário. Quantos nunca foram?', db: 'gatos', code: 'SELECT COUNT(*) FROM gatos g WHERE NOT EXISTS (SELECT 1 FROM consultas c WHERE c.gato_id = g.id);', opts: ['1', '0', '24', '35'], a: 0, exp: 'Só o Biscoito. O NOT EXISTS é verdadeiro quando a subconsulta não encontra nenhuma consulta daquele gato.' },
      { t: 'predict', q: 'Abaixo, as gatas pretas e seus tutores. Com JOIN em vez de EXISTS, quantas linhas saem para "tutores com gato preto"?', db: 'gatos', show: ['SELECT nome, cor, tutor_id FROM gatos WHERE cor = \'preta\''], code: 'SELECT t.nome FROM tutores t JOIN gatos g ON g.tutor_id = t.id WHERE g.cor = \'preta\';', opts: ['4', '2', '3', '1'], a: 0, exp: 'O JOIN repete o tutor uma vez por gato preto: Guilherme e Giovana aparecem 3 vezes (Frida, Luna e Lola) e Isabela, 1. São 4 linhas para 2 tutores. O EXISTS só pergunta "tem?" e devolveria 2.' },
      { t: 'mc', q: 'Trocar `SELECT 1` por `SELECT *` dentro do EXISTS muda o resultado?', opts: ['Não: EXISTS só verifica se há alguma linha', 'Sim: o EXISTS passa a comparar todas as colunas', 'Sim: SELECT * deixa a consulta sempre mais lenta', 'Dá erro: EXISTS exige uma coluna só'], a: 0, exp: 'As colunas da subconsulta são ignoradas. `SELECT 1` é só um costume legível.' },
      { t: 'query', q: 'Liste o `nome` dos tutores que têm pelo menos um gato preto, em ordem alfabética.', db: 'gatos', sol: 'SELECT nome FROM tutores t WHERE EXISTS (SELECT 1 FROM gatos g WHERE g.tutor_id = t.id AND g.cor = \'preta\') ORDER BY nome;', ordered: true, exp: 'Guilherme e Giovana (Frida, Luna e Lola) e Isabela Nunes (Salem) aparecem uma vez cada.' }
    ]
  },
  {
    title: 'Encontre órfãos com LEFT JOIN', topic: 'JOIN',
    card: { title: 'O anti-join', md: `"Quem **não** tem?" é uma das perguntas mais comuns do dia a dia: clientes sem pedido, produtos nunca vendidos, departamentos vazios. Receita:

1. \`LEFT JOIN\` com a tabela relacionada;
2. \`WHERE\` uma coluna **não nula** da direita \`IS NULL\`.

\`\`\`sql:loja
SELECT c.nome
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL;
\`\`\`

Teste sempre uma coluna que nunca é NULL na tabela da direita (a chave primária é a melhor escolha). \`NOT EXISTS\` faz o mesmo e é igualmente bom.` },
    items: [
      { t: 'predict', q: 'Abaixo, seis clientes e quais deles aparecem em pedidos. Quem nunca comprou?', db: 'loja', show: ['SELECT id, nome, email FROM clientes WHERE id IN (7, 12, 23, 28, 29, 35)', 'SELECT DISTINCT cliente_id FROM pedidos WHERE cliente_id IN (7, 12, 23, 28, 29, 35)'], code: 'SELECT c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id\nWHERE c.id IN (7, 12, 23, 28, 29, 35) AND p.id IS NULL;', opts: ['Gael Pereira, Pedro Pereira, Rafaela Carvalho', 'Gael Pereira, Rafaela Carvalho', 'Daniela Lima, Manuela Costa, Alice Araújo', '(0 linhas)'], a: 0, exp: 'Gael, Pedro e Rafaela (12, 28 e 29) não têm nenhuma linha em `pedidos`: no LEFT JOIN, ficam com `p.id` NULL. Daniela, Manuela e Alice compraram; elas só não têm e-mail, outra história.' },
      { t: 'predict', q: '19 dos 25 gatos aparecem em consumo. Quantos nunca comeram petisco?', db: 'gatos', code: 'SELECT COUNT(*) FROM gatos g LEFT JOIN consumo c ON c.gato_id = g.id WHERE c.gato_id IS NULL;', opts: ['6', '19', '0', '50'], a: 0, exp: 'Mesma receita com outras tabelas: 19 gatos aparecem em `consumo`; os 6 que não aparecem ficam com as colunas de `c` em NULL e passam no filtro.' },
      { t: 'mc', q: 'Por que testar `p.id IS NULL` e não `p.status IS NULL`?', opts: ['p.id só é NULL quando não houve par', 'Porque status é texto e id é número', 'Tanto faz: as duas dão o mesmo sempre', 'IS NULL só funciona em chaves'], a: 0, exp: 'p.id nunca é NULL num pedido real, então o NULL ali só aparece quando o LEFT JOIN não achou par. Se a coluna testada puder ser NULL por si só, você confundiria "sem par" com "par com valor vazio".' },
      { t: 'order', q: 'Monte o anti-join: gatos que nunca foram ao veterinário.', tokens: ['SELECT g.nome FROM gatos g', 'LEFT JOIN consultas c', 'ON c.gato_id = g.id', 'WHERE c.id IS NULL'], extra: ['INNER JOIN consultas c', 'WHERE c.id = NULL'], exp: 'O LEFT JOIN mantém todos os gatos, e quem não tem consulta fica com as colunas de `c` em NULL. O teste é `IS NULL` (com `= NULL` nada passaria) numa coluna que nunca é NULL de verdade: a chave `c.id`. Sai só o Biscoito.' },
      { t: 'query', q: 'Liste o `nome` dos departamentos que não têm nenhum funcionário.', db: 'rh', sol: 'SELECT d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE f.id IS NULL;', alt: ['SELECT nome FROM departamentos d WHERE NOT EXISTS (SELECT 1 FROM funcionarios f WHERE f.departamento_id = d.id);'], exp: 'Só o departamento Pesquisa: no LEFT JOIN ele aparece com `f.id` NULL, e o WHERE fica só com ele.' }
    ]
  },
  {
    title: 'NOT IN e o NULL traiçoeiro', topic: 'NULL',
    card: { title: 'Um NULL na lista apaga tudo', md: `\`x NOT IN (a, b, NULL)\` significa \`x <> a AND x <> b AND x <> NULL\`. A última parte é sempre UNKNOWN (desconhecida), então o resultado nunca é TRUE (é FALSE ou UNKNOWN) e **nenhuma linha passa**. O bug é silencioso: a consulta roda e devolve vazio.

\`\`\`sql:rh
SELECT COUNT(*) FROM funcionarios
WHERE id NOT IN (SELECT gerente_id FROM funcionarios);
\`\`\`

O resultado é 0 porque quem é CEO tem \`gerente_id\` NULL. Duas saídas:

- \`NOT EXISTS\` (recomendado);
- filtrar: \`... WHERE gerente_id IS NOT NULL\` dentro da subconsulta.` },
    items: [
      { t: 'predict', q: 'Há 7 departamentos, e só o Pesquisa não tem funcionários; nenhum funcionário tem departamento_id NULL. Quantos o NOT IN conta?', db: 'rh', code: 'SELECT COUNT(*) FROM departamentos WHERE id NOT IN (SELECT departamento_id FROM funcionarios);', opts: ['1', '0', '7', '6'], a: 0, exp: 'Funciona porque nenhum funcionário tem `departamento_id` NULL. Hoje.' },
      { t: 'predict', q: 'E se entrar um NULL na lista?', db: 'rh', code: 'SELECT COUNT(*) FROM departamentos WHERE id NOT IN (SELECT departamento_id FROM funcionarios UNION ALL SELECT NULL);', opts: ['0', '1', '7', 'Erro'], a: 0, exp: 'Um único NULL e o resultado some. Na vida real, basta alguém cadastrar amanhã um funcionário sem departamento.' },
      { t: 'predict', q: 'São 25 funcionários, e 11 deles gerenciam alguém. A versão com NOT EXISTS conta quantos?', db: 'rh', code: 'SELECT COUNT(*) FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM funcionarios x WHERE x.gerente_id = f.id);', opts: ['14', '0', '11', '25'], a: 0, exp: 'NOT EXISTS ignora o NULL de quem é CEO e acha os 14 funcionários que não gerenciam ninguém.' },
      { t: 'fill', q: 'Conserte o NOT IN filtrando os nulos.', code: 'SELECT COUNT(*) FROM funcionarios WHERE id NOT IN (SELECT gerente_id FROM funcionarios WHERE gerente_id IS ___ NULL);', a: ['NOT'], exp: 'Sem NULL na lista, o NOT IN volta a funcionar: 14.' },
      { t: 'mc', q: 'E o `IN` (sem NOT) com NULL na lista?', opts: ['Funciona: os valores da lista passam', 'Também não devolve nenhuma linha', 'Dá erro por causa do NULL', 'Devolve todas as linhas da tabela'], a: 0, exp: '`x IN (a, NULL)` é `x = a OR x = NULL`: se `x = a`, o OR já é verdadeiro.' }
    ]
  },
  {
    title: 'Pivotar com CASE', topic: 'Relatórios',
    card: { title: 'Linhas viram colunas', md: `Relatórios costumam pedir uma coluna por categoria. Sem \`PIVOT\` (que só alguns bancos têm, como SQL Server e Oracle), a técnica portável é **agregação condicional**:

\`\`\`sql:streaming
SELECT pais,
  SUM(CASE WHEN plano = 'básico'  THEN 1 ELSE 0 END) AS basico,
  SUM(CASE WHEN plano = 'padrão'  THEN 1 ELSE 0 END) AS padrao,
  SUM(CASE WHEN plano = 'premium' THEN 1 ELSE 0 END) AS premium
FROM usuarios
GROUP BY pais;
\`\`\`

Cada CASE gera 1 ou 0 por linha; o SUM conta. Troque o 1 por uma coluna para somar valores.` },
    items: [
      { t: 'predict', q: 'Abaixo, os usuários do Chile. Quantos são premium?', db: 'streaming', show: ['SELECT id, nome, plano FROM usuarios WHERE pais = \'Chile\''], code: 'SELECT SUM(CASE WHEN plano = \'premium\' THEN 1 ELSE 0 END) FROM usuarios WHERE pais = \'Chile\';', opts: ['4', '5', '1', '0'], a: 0, exp: 'O CASE vira 1 para cada premium e 0 para os outros; o SUM soma os 1: 4 dos 5 usuários do Chile.' },
      { t: 'predict', q: 'Os 30 usuários vêm de 5 países e têm 3 planos. Quantas linhas tem o relatório do card?', db: 'streaming', code: 'SELECT pais, SUM(CASE WHEN plano = \'premium\' THEN 1 ELSE 0 END) FROM usuarios GROUP BY pais;', opts: ['5', '3', '30', '15'], a: 0, exp: 'Uma linha por país (5). Os planos viraram colunas, não linhas.' },
      { t: 'mc', q: 'Sem o `ELSE 0`, o que muda em `SUM(CASE WHEN ... THEN 1 END)`?', opts: ['Se nada casar, vem NULL em vez de 0', 'Dá erro de sintaxe: o ELSE é obrigatório', 'As linhas que não casam contam como 1', 'Nada muda: o resultado é sempre igual'], a: 0, exp: 'SUM ignora os NULL do CASE, mas, sem nenhum 1, a soma de "nada" é NULL.' },
      { t: 'predict', q: 'Alguém trocou SUM por COUNT, mantendo o ELSE 0. O que sai para o Chile (4 premium de 5)?', db: 'streaming', code: 'SELECT COUNT(CASE WHEN plano = \'premium\' THEN 1 ELSE 0 END) FROM usuarios WHERE pais = \'Chile\';', opts: ['5', '4', '1', '0'], a: 0, exp: 'COUNT conta valores não nulos, e 0 não é NULL: as 5 linhas entram. Com COUNT, tire o ELSE (o que não casa vira NULL e não é contado); com SUM, o ELSE 0 está certo.' },
      { t: 'query', q: 'Para cada `cor`, mostre: cor, quantidade de castrados e quantidade de não castrados (nessa ordem).', db: 'gatos', sol: 'SELECT cor, SUM(CASE WHEN castrado = 1 THEN 1 ELSE 0 END), SUM(CASE WHEN castrado = 0 THEN 1 ELSE 0 END) FROM gatos GROUP BY cor;', alt: ['SELECT cor, SUM(castrado = 1), SUM(castrado = 0) FROM gatos GROUP BY cor;', 'SELECT cor, SUM(castrado), COUNT(*) - SUM(castrado) FROM gatos GROUP BY cor;'], exp: 'Ex.: cinza tem 4 castrados e 1 não castrado (Zeca).' }
    ]
  },
  {
    title: 'Top-N por grupo', topic: 'Janela',
    card: { title: 'O campeão de cada categoria', md: `"O título mais longo de cada gênero", "os 3 produtos mais caros de cada categoria". A receita:

1. numere as linhas **dentro** de cada grupo com \`ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY critério)\`;
2. filtre por esse número do lado de fora, numa CTE ou subconsulta.

\`\`\`sql:streaming
WITH r AS (
  SELECT genero, titulo, duracao_min,
         ROW_NUMBER() OVER (PARTITION BY genero
                            ORDER BY duracao_min DESC) AS rn
  FROM titulos
)
SELECT genero, titulo, duracao_min FROM r WHERE rn = 1;
\`\`\`

Quer manter empates? Troque por \`RANK()\`.` },
    items: [
      { t: 'predict', q: 'Qual o suspense mais longo?', db: 'streaming', show: ['SELECT titulo, genero, duracao_min FROM titulos WHERE genero = \'suspense\''], code: 'SELECT titulo FROM (SELECT titulo, genero, ROW_NUMBER() OVER (PARTITION BY genero ORDER BY duracao_min DESC) AS rn FROM titulos) WHERE rn = 1 AND genero = \'suspense\';', opts: ['Consulta Fatal', 'Índice Secreto', 'Joins Perigosos', 'Rollback'], a: 0, exp: 'Consulta Fatal tem 121 min; Índice Secreto, 110; Joins Perigosos, 45.' },
      { t: 'predict', q: 'São 18 títulos em 10 gêneros. Quantas linhas o "top 1 por gênero" devolve?', db: 'streaming', code: 'SELECT COUNT(*) FROM (SELECT ROW_NUMBER() OVER (PARTITION BY genero ORDER BY duracao_min DESC) AS rn FROM titulos) WHERE rn = 1;', opts: ['10', '18', '1', '3'], a: 0, exp: 'O ROW_NUMBER dá exatamente um 1 por partição, então sai uma linha por gênero: 10. Com RANK, um empate no primeiro lugar traria mais linhas.' },
      { t: 'mc', q: 'Dois produtos empatados no preço mais alto. Qual função devolve **os dois** com `= 1`?', opts: ['RANK()', 'ROW_NUMBER()', 'PERCENT_RANK()', 'COUNT()'], a: 0, exp: 'RANK dá 1 aos dois. ROW_NUMBER escolheria um só, e PERCENT_RANK dá 0 (e não 1) a quem está no topo.' },
      { t: 'fill', q: 'Reinicie a numeração a cada gênero.', code: 'ROW_NUMBER() OVER (___ genero ORDER BY duracao_min DESC)', a: ['PARTITION BY'], exp: 'PARTITION BY define os grupos da janela: a numeração recomeça em 1 a cada gênero. Sem ele, só o título mais longo do catálogo inteiro teria `rn = 1`.' },
      { t: 'query', q: 'Para cada `tipo` (filme e série), mostre `tipo` e `titulo` do título mais longo.', db: 'streaming', sol: 'SELECT tipo, titulo FROM (SELECT tipo, titulo, ROW_NUMBER() OVER (PARTITION BY tipo ORDER BY duracao_min DESC) AS rn FROM titulos) WHERE rn = 1;', alt: ['SELECT tipo, titulo FROM titulos t WHERE duracao_min = (SELECT MAX(duracao_min) FROM titulos x WHERE x.tipo = t.tipo);'], exp: 'Filme: Normal Forma (130 min). Série: Sete Vidas (55 min).' }
    ]
  },
  {
    title: 'Deduplicar com ROW_NUMBER', topic: 'Janela',
    card: { title: 'Fique com uma linha de cada', md: `Importações e eventos repetidos geram duplicatas. Para manter **só a mais recente** de cada chave:

\`\`\`sql:streaming
WITH r AS (
  SELECT id, usuario_id, titulo_id, assistido_em,
         ROW_NUMBER() OVER (
           PARTITION BY usuario_id, titulo_id
           ORDER BY assistido_em DESC, id DESC) AS rn
  FROM visualizacoes
)
SELECT COUNT(*) FROM r WHERE rn = 1;
\`\`\`

\`rn = 1\` é a linha que fica; \`rn > 1\` são as que você apagaria (\`DELETE ... WHERE id IN (SELECT id FROM r WHERE rn > 1)\`). Rode o SELECT antes do DELETE, sempre.` },
    items: [
      { t: 'predict', q: 'Abaixo, as visualizações do usuário 4. Quantos pares (usuário, título) distintos ele tem?', db: 'streaming', show: ['SELECT id, titulo_id, assistido_em FROM visualizacoes WHERE usuario_id = 4'], code: 'SELECT COUNT(*) FROM (SELECT DISTINCT usuario_id, titulo_id FROM visualizacoes WHERE usuario_id = 4);', opts: ['3', '5', '2', '1'], a: 0, exp: 'São 5 visualizações, mas só 3 títulos diferentes: o 15 (três vezes), o 17 e o 12. Na tabela inteira, as 330 visualizações viram 166 pares.' },
      { t: 'predict', q: 'Para o mesmo usuário 4, quantas linhas a deduplicação apagaria?', db: 'streaming', show: ['SELECT id, titulo_id, assistido_em FROM visualizacoes WHERE usuario_id = 4'], code: 'SELECT COUNT(*) FROM (SELECT ROW_NUMBER() OVER (PARTITION BY usuario_id, titulo_id ORDER BY assistido_em DESC, id DESC) AS rn FROM visualizacoes WHERE usuario_id = 4) WHERE rn > 1;', opts: ['2', '3', '5', '0'], a: 0, exp: '5 visualizações − 3 pares = 2 repetições: as duas mais antigas do título 15 recebem rn 2 e 3. Fica a de 21/08, a mais recente.' },
      { t: 'mc', q: 'Por que incluir `id DESC` no ORDER BY da janela?', opts: ['Desempatar linhas com a mesma data', 'Deixar o cálculo da janela mais rápido', 'O ROW_NUMBER exige duas colunas', 'Tirar as datas NULL da janela'], a: 0, exp: 'Sem desempate, duas linhas com a mesma data podem vir em qualquer ordem, e duas execuções poderiam manter linhas diferentes. Com o id, o resultado fica determinístico.' },
      { t: 'mc', q: 'Qual alternativa também acha a visualização mais recente por par?', opts: ['GROUP BY usuario_id, titulo_id com MAX(assistido_em)', 'GROUP BY usuario_id, titulo_id com MIN(assistido_em)', 'GROUP BY usuario_id com MAX(assistido_em)', 'ORDER BY assistido_em DESC LIMIT 1'], a: 0, exp: 'MAX por par (usuário, título) dá a data mais recente de cada um; MIN daria a mais antiga, agrupar só por usuário perderia o título e o LIMIT 1 traria uma linha só para a tabela toda. Para trazer as outras colunas da linha, você ainda precisaria juntar de volta; o ROW_NUMBER entrega a linha inteira.' },
      { t: 'order', q: 'Monte a deduplicação.', tokens: ['WITH r AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY usuario_id, titulo_id ORDER BY assistido_em DESC) AS rn FROM visualizacoes)', 'DELETE FROM visualizacoes', 'WHERE id IN (SELECT id FROM r WHERE rn > 1)'], extra: ['WHERE rn = 1'], exp: 'A CTE numera; o DELETE remove tudo que não é o nº 1. (O SQLite aceita WITH antes de DELETE.)' }
    ]
  },
  {
    title: 'Primeira compra de cada cliente', topic: 'Análise',
    card: { title: 'MIN para a data, ROW_NUMBER para a linha', md: `Se você só precisa da **data**, \`MIN\` resolve:

\`\`\`sql:loja
SELECT cliente_id, MIN(data_pedido) AS primeira
FROM pedidos
GROUP BY cliente_id;
\`\`\`

Se precisa da **linha inteira** do primeiro pedido (status, frete...), use \`ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido, id)\` e filtre \`= 1\`. Pôr \`status\` no SELECT ao lado do MIN, sem agrupá-lo, não é válido no padrão SQL. O SQLite aceita e traz o status da linha do mínimo, mas por um recurso só dele.

Daí saem métricas como "novos clientes por mês".` },
    items: [
      { t: 'predict', q: 'Abaixo, os pedidos do cliente 2. Quando ele comprou pela primeira vez?', db: 'loja', show: ['SELECT id, data_pedido, status FROM pedidos WHERE cliente_id = 2'], code: 'SELECT MIN(data_pedido) FROM pedidos WHERE cliente_id = 2;', opts: ['2025-04-07', '2026-10-09', '2026-04-26', '2026-06-24'], a: 0, exp: 'Em datas ISO, o MIN é a data mais antiga: 2025-04-07. O MAX daria a compra mais recente, 2026-10-09. O status não importa aqui: o pedido mais antigo conta mesmo que outro tenha sido cancelado.' },
      { t: 'predict', q: '37 clientes já compraram: 31 fizeram o primeiro pedido em 2025, e 34 compraram algo em 2026. Quantos fizeram a primeira compra em 2026?', db: 'loja', code: 'SELECT COUNT(*) FROM (SELECT cliente_id FROM pedidos GROUP BY cliente_id HAVING MIN(data_pedido) >= \'2026-01-01\');', opts: ['6', '34', '37', '69'], a: 0, exp: 'O HAVING olha o MIN, a primeira compra de cada cliente: 37 − 31 = 6 clientes novos em 2026. Os 34 que compraram em 2026 incluem quem já comprava antes.' },
      { t: 'mc', q: 'Para trazer **status e frete** do primeiro pedido, o mais robusto é…', opts: ['ROW_NUMBER() por cliente ordenado por data e id, filtrando = 1', 'GROUP BY cliente_id com MIN(data_pedido), status, frete', 'SELECT DISTINCT cliente_id, status', 'ORDER BY data_pedido LIMIT 1'], a: 0, exp: 'No GROUP BY, status e frete não estão agrupados nem agregados: a maioria dos bancos dá erro, e o SQLite traz valores de uma linha que você não escolheu. O ROW_NUMBER (com id como desempate) entrega a linha inteira do primeiro pedido.' },
      { t: 'fill', q: 'Complete a data do primeiro pedido.', code: 'SELECT cliente_id, ___(data_pedido) FROM pedidos GROUP BY cliente_id;', a: ['MIN'], exp: 'Em datas ISO, a menor é a mais antiga, então MIN dá a primeira compra. Para trazer outras colunas da mesma linha, troque por ROW_NUMBER, como no card.' },
      { t: 'query', q: 'Mostre `cliente_id` e a data do primeiro pedido de cada cliente, do cliente que começou a comprar mais cedo para o mais tarde (desempate por cliente_id).', db: 'loja', sol: 'SELECT cliente_id, MIN(data_pedido) AS primeira FROM pedidos GROUP BY cliente_id ORDER BY primeira, cliente_id;', ordered: true, exp: 'O cliente 11 inaugurou a loja em 2025-01-04.' }
    ]
  },
  {
    title: 'Diferença entre datas', topic: 'Datas',
    card: { title: 'julianday faz a conta', md: `No SQLite, \`julianday()\` transforma uma data em um número de dias. Subtraia dois desses números e você tem a diferença em dias (com fração, se houver hora):

\`\`\`sql:gatos
SELECT nome,
       julianday('2026-12-27') - julianday(nascimento) AS dias,
       CAST((julianday('2026-12-27') - julianday(nascimento)) / 365.25 AS INTEGER) AS anos
FROM gatos WHERE id = 1;
\`\`\`

Em outros bancos: \`DATEDIFF(day, a, b)\` no SQL Server, \`DATEDIFF(b, a)\` no MySQL, \`b - a\` (datas) ou \`AGE()\` no PostgreSQL. Para somar dias no SQLite: \`date(d, '+30 days')\`.` },
    items: [
      { t: 'predict', q: 'Qual o resultado da subtração, de 1º a 25 de dezembro?', db: 'gatos', code: 'SELECT julianday(\'2026-12-25\') - julianday(\'2026-12-01\');', opts: ['24', '25', '26', '0'], a: 0, exp: 'É a diferença, não a contagem inclusiva: 24 dias.' },
      { t: 'predict', q: 'A Frida nasceu em 14/06/2021. Quantos anos completos ela tinha em 27/12/2026?', db: 'gatos', code: 'SELECT CAST((julianday(\'2026-12-27\') - julianday(nascimento)) / 365.25 AS INTEGER) FROM gatos WHERE id = 1;', opts: ['5', '6', '4', '2021'], a: 0, exp: 'Ela nasceu em 14/06/2021: 5 anos e meio, e no SQLite o CAST corta a fração. Atenção ao portar: no PostgreSQL e no MySQL o CAST para inteiro arredonda (daria 6), então lá use `FLOOR`.' },
      { t: 'predict', q: 'Que data é 30 dias antes de 27/12/2026?', db: 'gatos', code: 'SELECT date(\'2026-12-27\', \'-30 days\');', opts: ['2026-11-27', '2026-11-28', '2026-11-26', 'NULL'], a: 0, exp: 'Novembro tem 30 dias, então cai no mesmo dia 27.' },
      { t: 'predict', q: 'E quando há hora?', db: 'gatos', code: 'SELECT julianday(\'2026-12-02 12:00\') - julianday(\'2026-12-01\');', opts: ['1.5', '1', '2', '0.5'], a: 0, exp: 'Sem hora, a data vale meia-noite. Do dia 1º à 0h até o dia 2 ao meio-dia passam um dia e meio: 1.5. Para dias inteiros, use `CAST(... AS INTEGER)` ou compare só a parte da data com `date()`.' },
      { t: 'fill', q: 'Complete para obter os dias desde o cadastro.', code: 'SELECT nome, ___(\'2026-12-27\') - julianday(desde) FROM tutores;', a: ['julianday'], exp: 'Os dois lados precisam estar em dias julianos: subtrair a data em texto de um número não dá a diferença de dias.' }
    ]
  },
  {
    title: 'Agrupar por mês', topic: 'Datas',
    card: { title: 'strftime para criar o "balde"', md: `Para séries mensais, transforme a data num rótulo \`AAAA-MM\` e agrupe por ele:

\`\`\`sql:loja
SELECT strftime('%Y-%m', data_pedido) AS mes,
       COUNT(*) AS pedidos
FROM pedidos
GROUP BY mes
ORDER BY mes;
\`\`\`

Equivalentes: \`date_trunc('month', d)\` no PostgreSQL, \`DATE_FORMAT(d, '%Y-%m')\` no MySQL, \`FORMAT(d, 'yyyy-MM')\` no SQL Server, \`TRUNC(d, 'MM')\` no Oracle.

Atenção: meses **sem** nenhum pedido simplesmente não aparecem. Para mostrar zeros, junte com uma tabela (ou CTE recursiva) de calendário.` },
    items: [
      { t: 'predict', q: 'Abaixo, os meses com 8 pedidos ou mais. Qual mês teve mais pedidos?', db: 'loja', show: ['SELECT strftime(\'%Y-%m\', data_pedido) AS mes, COUNT(*) AS pedidos FROM pedidos GROUP BY mes HAVING COUNT(*) >= 8'], code: 'SELECT strftime(\'%Y-%m\', data_pedido) AS mes FROM pedidos GROUP BY mes ORDER BY COUNT(*) DESC LIMIT 1;', opts: ['2026-10', '2026-06', '2025-01', '2026-12'], a: 0, exp: 'Agrupa pelo rótulo AAAA-MM e ordena pela contagem: outubro de 2026 lidera, com 11 pedidos.' },
      { t: 'predict', q: 'Os pedidos vão de jan/2025 a dez/2026, e todo mês teve algum. Quantos meses diferentes aparecem?', db: 'loja', code: 'SELECT COUNT(DISTINCT strftime(\'%Y-%m\', data_pedido)) FROM pedidos;', opts: ['24', '12', '2', '120'], a: 0, exp: 'Os pedidos vão de jan/2025 a dez/2026: 24 meses, todos com pelo menos um pedido.' },
      { t: 'mc', q: 'O relatório mensal de um produto mostra 2026-03 e 2026-05, mas não 2026-04. O que isso significa?', opts: ['Abril não teve pedido desse produto', 'O strftime falhou nas datas de abril', 'Os pedidos de abril foram somados em março', 'O ORDER BY escondeu a linha de abril'], a: 0, exp: 'O GROUP BY só cria grupos para os valores que existem nos dados. Num gráfico, o mês vazio some em vez de aparecer como zero. Para mostrar o zero, junte com um calendário (tabela ou CTE recursiva) usando LEFT JOIN.' },
      { t: 'fill', q: 'Complete para agrupar pelo rótulo de mês.', code: 'SELECT strftime(\'%Y-%m\', data_pedido) AS mes, COUNT(*) FROM pedidos GROUP BY ___;', a: ['mes', 'MES', 'Mes', '1', 'strftime(\'%Y-%m\', data_pedido)', 'STRFTIME(\'%Y-%m\', data_pedido)', 'strftime(\'%Y-%m\',data_pedido)', 'STRFTIME(\'%Y-%m\',data_pedido)', 'substr(data_pedido, 1, 7)', 'SUBSTR(data_pedido, 1, 7)', 'substr(data_pedido,1,7)', 'SUBSTR(data_pedido,1,7)'], case: true, exp: 'Agrupe pelo rótulo AAAA-MM (o apelido `mes`), e não por `data_pedido`, que criaria um grupo por dia. SQLite, PostgreSQL e MySQL aceitam o apelido no GROUP BY; no SQL Server, repita a expressão. Com %Y (ano de 4 dígitos) e %m (mês com zero à esquerda), o rótulo ainda ordena certo como texto.' },
      { t: 'query', q: 'Mostre `mes` (AAAA-MM) e a quantidade de pedidos de cada mês de **2025**, em ordem de mês.', db: 'loja', sol: 'SELECT strftime(\'%Y-%m\', data_pedido) AS mes, COUNT(*) FROM pedidos WHERE data_pedido >= \'2025-01-01\' AND data_pedido < \'2026-01-01\' GROUP BY mes ORDER BY mes;', alt: ['SELECT strftime(\'%Y-%m\', data_pedido) AS mes, COUNT(*) FROM pedidos WHERE strftime(\'%Y\', data_pedido) = \'2025\' GROUP BY mes ORDER BY mes;'], ordered: true, exp: '12 linhas, de 2025-01 a 2025-12. O filtro em intervalo (`>=` e `<`) roda antes do GROUP BY e continua podendo usar índice na data.' }
    ]
  },
  {
    title: 'Taxa de conversão', topic: 'Análise',
    card: { title: 'Numerador, denominador e cuidado', md: `Conversão = quem chegou à etapa final ÷ quem estava na etapa inicial. Exemplo: dos clientes cadastrados, quantos já compraram?

\`\`\`sql:loja
SELECT ROUND(100.0 * COUNT(DISTINCT p.cliente_id)
             / (SELECT COUNT(*) FROM clientes), 1) AS conversao
FROM pedidos p;
\`\`\`

Três cuidados:

- **DISTINCT** no numerador: um cliente com 5 pedidos conta uma vez;
- denominador da população certa (todos os cadastrados, não só quem tem pedido);
- \`100.0\` para escapar da divisão inteira.` },
    items: [
      { t: 'predict', q: 'A loja tem 40 clientes; 37 deles já compraram, somando 120 pedidos. Qual a taxa de conversão (%)?', db: 'loja', code: 'SELECT ROUND(100.0 * COUNT(DISTINCT p.cliente_id) / (SELECT COUNT(*) FROM clientes), 1) FROM pedidos p;', opts: ['92.5', '100', '300', '0'], a: 0, exp: '37 compradores de 40 clientes.' },
      { t: 'predict', q: 'Mesmos dados: 40 clientes, 37 compradores, 120 pedidos. E se esquecer o DISTINCT?', db: 'loja', code: 'SELECT ROUND(100.0 * COUNT(p.cliente_id) / (SELECT COUNT(*) FROM clientes), 1) FROM pedidos p;', opts: ['300', '92.5', '100', '37'], a: 0, exp: '120 pedidos ÷ 40 clientes = 300%. Uma conversão acima de 100% é o sinal clássico de numerador duplicado.' },
      { t: 'mc', q: 'Qual denominador mede "quantos cadastrados viraram compradores"?', opts: ['Todos os clientes cadastrados', 'Só os clientes que têm pedido', 'O número de pedidos', 'Os clientes com e-mail'], a: 0, exp: 'Usar só quem comprou daria sempre 100%.' },
      { t: 'mc', q: 'Percentual de pedidos que já passaram pelo pagamento (pago, enviado ou entregue). Qual expressão?', opts: ['100.0 * SUM(status IN (\'pago\', \'enviado\', \'entregue\')) / COUNT(*)', '100.0 * SUM(status = \'pago\') / COUNT(*)', '100.0 * COUNT(status IN (\'pago\', \'enviado\', \'entregue\')) / COUNT(*)', '100.0 * SUM(status <> \'pendente\') / COUNT(*)'], a: 0, exp: 'Pago, enviado e entregue já passaram pelo pagamento, e o IN conta os três. Contar só \'pago\' esquece dois; `<> \'pendente\'` conta também os cancelados; e `COUNT(status IN ...)` conta todas as linhas, porque falso (0) não é NULL.' },
      { t: 'fill', q: 'Proteja a conta contra a divisão inteira.', code: 'SELECT ___ * COUNT(DISTINCT cliente_id) / (SELECT COUNT(*) FROM clientes) FROM pedidos;', a: ['100.0', '100.00', '100.000', '100.', '100 * 1.0', '1.0 * 100', '1e2', '100e0', 'CAST(100 AS REAL)'], exp: 'O decimal entra antes da divisão: como a conta vai da esquerda para a direita, `100.0 * COUNT(...)` já é decimal quando chega na barra.' }
    ]
  },
  {
    title: 'Retenção mês a mês', topic: 'Análise',
    card: { title: 'Quem voltou no mês seguinte?', md: `Retenção responde: "dos usuários ativos em um mês, quantos continuaram ativos no próximo?". Uma forma direta é a interseção:

\`\`\`sql:streaming
SELECT usuario_id FROM visualizacoes
WHERE strftime('%Y-%m', assistido_em) = '2026-10'
INTERSECT
SELECT usuario_id FROM visualizacoes
WHERE strftime('%Y-%m', assistido_em) = '2026-11';
\`\`\`

A taxa é: retidos ÷ ativos do primeiro mês. Para todos os meses de uma vez, monte uma CTE com os pares \`(usuario_id, mes)\` distintos e faça um self join que ligue cada mês ao seguinte (por exemplo, com \`strftime('%Y-%m', mes || '-01', '+1 month')\`).` },
    items: [
      { t: 'predict', q: 'Abaixo, o usuario_id de cada visualização de outubro/2026. Quantos usuários estavam ativos?', db: 'streaming', show: ['SELECT GROUP_CONCAT(usuario_id, \', \') AS usuarios FROM (SELECT usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-10\' ORDER BY usuario_id)'], code: 'SELECT COUNT(DISTINCT usuario_id) FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-10\';', opts: ['12', '14', '30', '3'], a: 0, exp: 'São 14 visualizações, mas os usuários 14 e 28 assistiram duas vezes. O DISTINCT conta pessoas, não eventos: 12 usuários diferentes.' },
      { t: 'predict', q: 'Abaixo, quem esteve ativo em cada mês. Quantos dos ativos de outubro voltaram em novembro?', db: 'streaming', show: ['SELECT mes, GROUP_CONCAT(usuario_id, \', \') AS usuarios FROM (SELECT DISTINCT strftime(\'%Y-%m\', assistido_em) AS mes, usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) IN (\'2026-10\', \'2026-11\') ORDER BY mes, usuario_id) GROUP BY mes'], code: 'SELECT COUNT(*) FROM (SELECT usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-10\' INTERSECT SELECT usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-11\');', opts: ['3', '10', '12', '22'], a: 0, exp: 'O INTERSECT só mantém quem aparece nos dois meses: os usuários 3, 14 e 30. São 3 dos 12 de outubro.' },
      { t: 'predict', q: '3 dos 12 ativos de outubro voltaram em novembro, mês que teve 10 ativos. Qual a taxa de retenção out → nov (%)?', db: 'streaming', code: 'WITH o AS (SELECT DISTINCT usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-10\'),\n     n AS (SELECT DISTINCT usuario_id FROM visualizacoes WHERE strftime(\'%Y-%m\', assistido_em) = \'2026-11\')\nSELECT ROUND(100.0 * (SELECT COUNT(*) FROM o WHERE usuario_id IN (SELECT usuario_id FROM n))\n       / (SELECT COUNT(*) FROM o), 1);', opts: ['25', '30', '300', '0'], a: 0, exp: '3 retidos ÷ 12 ativos de outubro = 25%. Dividir pelos 10 ativos de novembro daria 30%, a resposta de outra pergunta. As duas CTEs com DISTINCT garantem que cada pessoa conta uma vez.' },
      { t: 'mc', q: 'Por que contar com DISTINCT os ativos do mês?', opts: ['Quem assistiu 5 vezes conta uma vez só', 'Para ordenar os usuários por id', 'Porque o INTERSECT sempre exige DISTINCT', 'Para incluir os usuários NULL'], a: 0, exp: 'Retenção é sobre pessoas, não sobre eventos.' },
      { t: 'mc', q: 'Qual o denominador da retenção out → nov?', opts: ['Ativos em outubro', 'Ativos em novembro', 'Todos os usuários', 'Ativos nos dois meses'], a: 0, exp: 'A pergunta parte de quem estava em outubro.' }
    ]
  },
  {
    title: 'Soma acumulada', topic: 'Janela',
    card: { title: 'Saldo linha a linha', md: `\`SUM(...) OVER (ORDER BY ...)\` transforma a soma em **acumulado**: cada linha soma tudo o que veio antes dela, incluindo ela mesma.

\`\`\`sql:banco
SELECT id, data, valor,
       SUM(valor) OVER (PARTITION BY conta_id
                        ORDER BY data, id
                        ROWS UNBOUNDED PRECEDING) AS acumulado
FROM transacoes
WHERE conta_id = 1;
\`\`\`

- \`PARTITION BY\` reinicia o acumulado a cada conta;
- \`ROWS UNBOUNDED PRECEDING\` evita surpresas com empates (o padrão \`RANGE\` soma juntas as linhas com a mesma data).` },
    items: [
      { t: 'predict', q: 'Abaixo, as três primeiras transações da conta 1. Qual o acumulado na 3ª?', db: 'banco', show: ['SELECT id, data, valor FROM transacoes WHERE id IN (15, 25, 41)'], code: 'SELECT SUM(valor) OVER (ORDER BY id ROWS UNBOUNDED PRECEDING) FROM transacoes WHERE conta_id = 1 ORDER BY id LIMIT 1 OFFSET 2;', opts: ['2733.29', '2602.78', '130.51', '81.07'], a: 0, exp: '81,07 + 49,44 + 2602,78 = 2733,29: cada linha soma tudo o que veio antes, mais ela mesma.' },
      { t: 'mc', q: 'O que acontece se tirar o `ORDER BY` de dentro do OVER?', opts: ['Cada linha recebe o total da partição, não o acumulado', 'Dá erro: SUM com OVER exige ORDER BY', 'O acumulado sai em ordem aleatória, mas com valores certos', 'Nada muda: o ORDER BY de fora define o acumulado'], a: 0, exp: 'Sem ORDER BY, a janela é a partição toda.' },
      { t: 'fill', q: 'Reinicie o acumulado por conta.', code: 'SUM(valor) OVER (___ conta_id ORDER BY data)', a: ['PARTITION BY'], exp: 'PARTITION BY faz o acumulado recomeçar a cada conta; sem ele, a conta 2 continuaria somando em cima das transações da conta 1.' },
      { t: 'mc', q: 'Duas transações com a mesma data e o frame padrão (RANGE). O que acontece?', opts: ['As duas mostram o mesmo acumulado', 'Só a primeira entra no acumulado', 'Dá erro por causa do empate', 'O acumulado das duas vira NULL'], a: 0, exp: 'RANGE trata linhas empatadas no ORDER BY como "pares": as duas já entram no acumulado uma da outra e mostram o mesmo valor. Use ROWS (e um desempate) para avançar linha a linha.' },
      { t: 'query', q: 'Para a conta 2, mostre `id`, `valor` e o acumulado de `valor` (somando na ordem de `id`), com as linhas ordenadas por `id`.', db: 'banco', sol: 'SELECT id, valor, SUM(valor) OVER (ORDER BY id) FROM transacoes WHERE conta_id = 2 ORDER BY id;', ordered: true, exp: 'Como os ids são únicos, RANGE e ROWS dão o mesmo resultado aqui.' }
    ]
  },
  {
    title: 'Comparar com o mês anterior', topic: 'Janela',
    card: { title: 'LAG traz o valor de antes', md: `Para "quanto cresceu em relação ao mês passado", agregue por mês e use \`LAG\` sobre o resultado:

\`\`\`sql:banco
WITH m AS (
  SELECT strftime('%Y-%m', data) AS mes,
         ROUND(SUM(valor), 2) AS total
  FROM transacoes GROUP BY mes
)
SELECT mes, total,
       LAG(total) OVER (ORDER BY mes) AS anterior,
       ROUND(total - LAG(total) OVER (ORDER BY mes), 2) AS variacao
FROM m;
\`\`\`

O primeiro mês não tem anterior: LAG devolve NULL. \`LAG(total, 1, 0)\` usaria 0, e \`LAG(total, 12)\` compararia com o mesmo mês do ano anterior.` },
    items: [
      { t: 'predict', q: 'Abaixo, o total de cada mês. Qual a variação de agosto em relação a julho?', db: 'banco', show: ['SELECT strftime(\'%Y-%m\', data) AS mes, ROUND(SUM(valor), 2) AS total FROM transacoes GROUP BY mes'], code: 'WITH m AS (SELECT strftime(\'%Y-%m\', data) AS mes, SUM(valor) AS total FROM transacoes GROUP BY mes) SELECT ROUND(total - LAG(total) OVER (ORDER BY mes), 2) FROM m WHERE mes <= \'2026-08\' ORDER BY mes DESC LIMIT 1;', opts: ['-3319.29', '3319.29', '12243.55', 'NULL'], a: 0, exp: 'Julho somou 15.562,84 e agosto, 12.243,55: queda de 3.319,29.' },
      { t: 'predict', q: 'O que LAG mostra para o primeiro mês?', db: 'banco', code: 'WITH m AS (SELECT strftime(\'%Y-%m\', data) AS mes, SUM(valor) AS total FROM transacoes GROUP BY mes) SELECT LAG(total) OVER (ORDER BY mes) FROM m ORDER BY mes LIMIT 1;', opts: ['NULL', '0', '15562.84', 'Erro'], a: 0, exp: 'Não há linha anterior.' },
      { t: 'fill', q: 'Use 0 quando não houver mês anterior.', code: 'LAG(total, 1, ___) OVER (ORDER BY mes)', a: ['0', '0.0', '0.00'], exp: 'O 3º argumento do LAG é o valor usado quando não há linha anterior. Cuidado: 0 faz o primeiro mês parecer um crescimento enorme; às vezes NULL é mais honesto.' },
      { t: 'mc', q: 'Por que agregar por mês **antes** de aplicar o LAG?', opts: ['Para o LAG pegar o mês, não a transação', 'Porque o LAG não aceita colunas de data', 'Só por desempenho: o resultado é o mesmo', 'Porque o LAG só funciona com GROUP BY'], a: 0, exp: 'A janela trabalha sobre as linhas que existem naquele ponto da consulta.' },
      { t: 'order', q: 'Monte: mês e total anterior.', tokens: ['SELECT mes, total,', 'LAG(total) OVER (ORDER BY mes)', 'FROM m'], extra: ['GROUP BY mes', 'LEAD(total)'], exp: 'Com a CTE `m` já agregada, basta o LAG ordenado por mês.' }
    ]
  },
  {
    title: 'Paginação estável', topic: 'Boas práticas',
    card: { title: 'Página 2 sem repetir nem pular', md: `\`ORDER BY peso_kg LIMIT 3 OFFSET 3\` parece certo, mas se dois gatos têm o mesmo peso, a ordem entre eles não é garantida: um item pode aparecer em duas páginas e outro em nenhuma. Regra: **sempre termine o ORDER BY com uma coluna única**.

\`\`\`sql:gatos
SELECT id, nome, peso_kg FROM gatos
ORDER BY peso_kg, id
LIMIT 3 OFFSET 3;
\`\`\`

Para listas grandes, prefira **keyset** (pela última chave vista), que não precisa ler e descartar as páginas anteriores:

\`\`\`sql
SELECT id, nome FROM gatos
WHERE id > 20 ORDER BY id LIMIT 3;
\`\`\`` },
    items: [
      { t: 'predict', q: 'Abaixo, os gatos com menos de 3,5 kg. Quem está na página 2 (3 por página)?', db: 'gatos', show: ['SELECT id, nome, peso_kg FROM gatos WHERE peso_kg < 3.5'], code: 'SELECT nome FROM gatos ORDER BY peso_kg, id LIMIT 3 OFFSET 3;', opts: ['Kiara, Nala, Jade', 'Biscoito, Lola, Pipoca', 'Nala, Jade, Amora', 'Kiara, Jade, Nala'], a: 0, exp: 'Página 1: Biscoito, Lola, Pipoca. Página 2: Kiara (3,0), Nala (3,1), Jade (3,3).' },
      { t: 'predict', q: 'Paginação por chave: depois do id 20, os próximos 3:', db: 'gatos', show: ['SELECT id, nome FROM gatos WHERE id >= 19'], code: 'SELECT nome FROM gatos WHERE id > 20 ORDER BY id LIMIT 3;', opts: ['Paçoca, Nina, Fumaça', 'Zeca, Paçoca, Nina', 'Nina, Fumaça, Sushi', 'Sushi, Lola, Fumaça'], a: 0, exp: 'Ids 21, 22 e 23. O `WHERE id > 20` vai direto ao ponto pela chave, sem ler e descartar as 20 primeiras linhas.' },
      { t: 'mc', q: 'Por que `ORDER BY peso_kg` sozinho é arriscado para paginar?', opts: ['Empates podem trocar de posição', 'Porque peso é decimal, não inteiro', 'Porque o LIMIT exige ordenar por id', 'Não é arriscado se houver índice'], a: 0, exp: 'Gatos com o mesmo peso podem vir em ordem diferente a cada execução, e um deles pode pular de página ou aparecer duas vezes. Adicione um desempate único (`, id`).' },
      { t: 'mc', q: 'Vantagem da paginação keyset sobre OFFSET grande:', opts: ['Não lê e descarta as páginas anteriores', 'Permite pular direto para a página 500', 'Funciona mesmo sem ORDER BY', 'Dispensa qualquer índice na tabela'], a: 0, exp: 'A desvantagem: não dá para saltar para uma página arbitrária, só "próxima".' },
      { t: 'fill', q: 'Complete o desempate.', code: 'SELECT nome FROM gatos ORDER BY peso_kg, ___ LIMIT 10 OFFSET 10;', a: ['id', 'rowid', 'gatos.id', 'id ASC', 'gatos.id ASC'], exp: 'A chave primária é única, então não sobra empate no fim do ORDER BY: a ordem fica total e cada gato cai em uma página só.' }
    ]
  },
  {
    title: 'UPSERT: insere ou atualiza', topic: 'Modificação',
    card: { title: 'ON CONFLICT', md: `UPSERT é "tenta inserir; se a chave já existe, atualiza". No SQLite e no PostgreSQL:

\`\`\`sql
INSERT INTO petiscos (id, nome, preco, estoque)
VALUES (2, 'Sachê Frango', 4.0, 999)
ON CONFLICT (id) DO UPDATE
  SET estoque = excluded.estoque;
\`\`\`

- \`excluded\` é a linha que você **tentou** inserir;
- \`DO NOTHING\` ignora o conflito em silêncio;
- precisa existir uma restrição UNIQUE ou PRIMARY KEY (ou um índice único) nas colunas do conflito.

MySQL: \`ON DUPLICATE KEY UPDATE\`. SQL Server e Oracle: \`MERGE\`.` },
    items: [
      { t: 'predict', q: 'Qual o estoque do petisco 2 depois do UPSERT?', db: 'gatos', code: 'INSERT INTO petiscos (id, nome, preco, estoque) VALUES (2, \'Sachê Frango\', 4.0, 999)\nON CONFLICT (id) DO UPDATE SET estoque = excluded.estoque;\nSELECT estoque FROM petiscos WHERE id = 2;', opts: ['999', '200', '1199', 'NULL'], a: 0, exp: '`excluded.estoque` é o valor do VALUES (999), que substitui os 200.' },
      { t: 'predict', q: 'A tabela tem 8 petiscos. E com DO NOTHING?', db: 'gatos', code: 'INSERT INTO petiscos (id, nome, preco, estoque) VALUES (2, \'X\', 1, 1)\nON CONFLICT (id) DO NOTHING;\nSELECT COUNT(*), (SELECT nome FROM petiscos WHERE id = 2) FROM petiscos;', opts: ['(8, Sachê Frango)', '(9, X)', '(8, X)', '(9, Sachê Frango)'], a: 0, exp: 'O conflito foi ignorado: nada inserido, nada alterado.' },
      { t: 'fill', q: 'Some o estoque novo ao antigo.', code: 'ON CONFLICT (id) DO UPDATE SET estoque = petiscos.estoque + ___.estoque;', a: ['excluded'], exp: '`petiscos.estoque` é o valor atual (o SQLite aceita só `estoque`; o PostgreSQL acusaria ambiguidade); `excluded.estoque`, o que veio no INSERT.' },
      { t: 'mc', q: 'Qual é a sintaxe do MySQL?', opts: ['INSERT ... ON DUPLICATE KEY UPDATE ...', 'INSERT ... ON CONFLICT DO UPDATE', 'MERGE INTO ...', 'UPSERT INTO ...'], a: 0, exp: 'No MySQL, o equivalente de `excluded.col` é `VALUES(col)`; nas versões atuais, prefira dar um apelido à linha nova: `INSERT ... VALUES (...) AS novo ON DUPLICATE KEY UPDATE estoque = novo.estoque`.' },
      { t: 'mc', q: 'O que o ON CONFLICT precisa para funcionar?', opts: ['Uma PRIMARY KEY ou UNIQUE nessas colunas', 'Um índice comum, não único, nessas colunas', 'Uma transação aberta antes, com BEGIN', 'Um gatilho (trigger) de INSERT'], a: 0, exp: 'O conflito é detectado pela restrição de unicidade.' }
    ]
  },
  {
    title: 'Transação de transferência', topic: 'Transações',
    card: { title: 'Tudo ou nada', md: `Uma transferência são **dois** UPDATEs. Se o segundo falhar, o dinheiro some. Dentro de uma transação, ou os dois acontecem, ou nenhum:

\`\`\`sql
BEGIN;
UPDATE contas SET saldo = saldo - 100 WHERE id = 1;
UPDATE contas SET saldo = saldo + 100 WHERE id = 2;
COMMIT;   -- ou ROLLBACK, se algo deu errado
\`\`\`

Boas práticas:

- use \`saldo = saldo - 100\` (atômico), não "ler, calcular no app e gravar";
- confira se o saldo é suficiente na mesma transação;
- mantenha a transação curta.

> A soma de todos os saldos não muda numa transferência. Ótimo teste!` },
    items: [
      { t: 'predict', q: 'A conta 99 não existe. O que acontece com a soma de todos os saldos (era 223.580,50)?', db: 'banco', code: 'BEGIN;\nUPDATE contas SET saldo = saldo - 100 WHERE id = 1;\nUPDATE contas SET saldo = saldo + 100 WHERE id = 99;\nCOMMIT;\nSELECT SUM(saldo) FROM contas;', opts: ['223480.5', '223580.5', 'Erro no 2º UPDATE', '223680.5'], a: 0, exp: 'Um UPDATE que não acha nenhuma linha não é erro: ele só altera 0 linhas. A transação seguiu, o COMMIT gravou e R$ 100 sumiram. Confira quantas linhas cada UPDATE atingiu (ou use RETURNING) e dê ROLLBACK se não for 1.' },
      { t: 'predict', q: 'A soma dos saldos era 223.580,50. O que sobra depois do ROLLBACK?', db: 'banco', code: 'BEGIN;\nUPDATE contas SET saldo = 0;\nROLLBACK;\nSELECT SUM(saldo) FROM contas;', opts: ['223580.5', '0', 'NULL', 'Erro: UPDATE sem WHERE'], a: 0, exp: 'O ROLLBACK desfaz o UPDATE inteiro; a soma original volta.' },
      { t: 'mc', q: 'O servidor cai entre os dois UPDATEs de uma transferência. Que propriedade ACID garante que não fique só o débito?', opts: ['Atomicidade', 'Durabilidade', 'Isolamento', 'Consistência de leitura'], a: 0, exp: 'Atômico: indivisível. Ou tudo, ou nada.' },
      { t: 'mc', q: 'Por que `SET saldo = saldo - 100` é melhor que ler o saldo no app e gravar `SET saldo = 2400`?', opts: ['Evita a atualização perdida', 'É mais curto de escrever', 'Usa menos memória no banco', 'Não há diferença nenhuma'], a: 0, exp: 'Se duas operações leem o mesmo saldo no app ao mesmo tempo, a segunda gravação apaga a primeira. Com `saldo - 100`, o cálculo acontece dentro do banco, sobre o valor atual, com a linha travada.' },
      { t: 'query', q: 'Transfira R$ 100 da conta 1 para a conta 2 (dois UPDATEs).', db: 'banco', sol: 'UPDATE contas SET saldo = saldo - 100 WHERE id = 1; UPDATE contas SET saldo = saldo + 100 WHERE id = 2;', check: 'SELECT id, saldo FROM contas WHERE id IN (1, 2) ORDER BY id;', exp: 'A conta 1 fica com 2400 e a 2 com 12100. Num sistema real, envolva os dois em BEGIN/COMMIT.' }
    ]
  },
  {
    title: 'Ler um plano de consulta', topic: 'Desempenho',
    card: { title: 'EXPLAIN QUERY PLAN', md: `Antes de culpar o banco, pergunte a ele **como** pretende executar a consulta:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade = 'Recife';
\`\`\`

Palavras-chave do SQLite:

- \`SCAN tabela\`: lê a tabela inteira;
- \`SEARCH tabela USING INDEX ...\`: vai direto pelo índice;
- \`USING COVERING INDEX\`: nem precisa ler a tabela;
- \`USE TEMP B-TREE FOR ORDER BY\`: precisou ordenar por conta própria.

Em tabelas pequenas, SCAN é normal. Em tabelas grandes, num filtro frequente, é sinal de índice faltando.` },
    items: [
      { t: 'mc', q: 'O plano diz `SCAN clientes`. O que significa?', opts: ['A tabela inteira será percorrida', 'Um índice será usado', 'A consulta falhou', 'O resultado está em cache'], a: 0, exp: 'Sem índice em `cidade`, o banco precisa olhar linha por linha.' },
      { t: 'mc', q: '`EXPLAIN QUERY PLAN SELECT * FROM contas WHERE id = 5` mostra…', opts: ['SEARCH contas USING INTEGER PRIMARY KEY (rowid=?)', 'SCAN contas USING INTEGER PRIMARY KEY (rowid=?)', 'SEARCH contas USING COVERING INDEX (id=?)', 'SCAN contas'], a: 0, exp: '`id` é INTEGER PRIMARY KEY, apelido do rowid: buscar por ele é ir direto à linha (SEARCH), sem percorrer a tabela (SCAN) e sem índice à parte.' },
      { t: 'fill', q: 'Complete o comando do SQLite.', code: 'EXPLAIN QUERY ___ SELECT * FROM pedidos WHERE status = \'pago\';', a: ['PLAN'], exp: '`EXPLAIN` sozinho mostra o bytecode interno, bem menos legível. `EXPLAIN QUERY PLAN` resume as decisões: SCAN, SEARCH e quais índices entram.' },
      { t: 'predict', q: 'Sem índice em cidade, quais linhas este plano mostra?', db: 'loja', code: 'EXPLAIN QUERY PLAN\nSELECT nome FROM clientes WHERE cidade = \'Recife\' ORDER BY nome;', opts: ['SCAN clientes + USE TEMP B-TREE FOR ORDER BY', 'SEARCH clientes USING INDEX (cidade=?)', 'SCAN clientes', 'SEARCH clientes USING INTEGER PRIMARY KEY (rowid=?)'], a: 0, exp: 'Duas linhas no plano: SCAN (lê a tabela toda, porque não há índice em cidade) e USE TEMP B-TREE (ordena por conta própria, porque nada já vem em ordem de nome). Um índice em `(cidade, nome)` eliminaria os dois passos.' },
      { t: 'mc', q: 'Qual o equivalente no PostgreSQL que **executa** e mede tempos reais?', opts: ['EXPLAIN ANALYZE', 'EXPLAIN QUERY PLAN', 'SHOW PLAN', 'DESCRIBE'], a: 0, exp: 'Cuidado: EXPLAIN ANALYZE de um DELETE apaga de verdade. Use dentro de BEGIN ... ROLLBACK.' }
    ]
  },
  {
    title: 'Índice composto: a ordem importa', topic: 'Desempenho',
    card: { title: 'Da esquerda para a direita', md: `Um índice em \`(estado, cidade)\` é como uma lista telefônica ordenada por estado e, dentro dele, por cidade. Ele ajuda quando o filtro usa o **começo** da lista:

- \`WHERE estado = 'PE'\` ✓
- \`WHERE estado = 'PE' AND cidade = 'Recife'\` ✓
- \`WHERE cidade = 'Recife'\` ✗ (não dá para descer direto; em geral precisa varrer)

\`\`\`sql
CREATE INDEX idx_cli_estado_cidade
  ON clientes (estado, cidade);
\`\`\`

Regra prática: colunas de **igualdade** primeiro, a de **intervalo** ou ordenação por último. E não crie índice para tudo: cada um deixa INSERT, UPDATE e DELETE mais lentos.` },
    items: [
      { t: 'mc', q: 'Com índice em `(estado, cidade)`, qual filtro **não** aproveita bem o índice?', opts: ['WHERE cidade = \'Recife\'', 'WHERE estado = \'PE\'', 'WHERE estado = \'PE\' AND cidade = \'Recife\'', 'WHERE estado IN (\'PE\', \'BA\')'], a: 0, exp: 'Sem a primeira coluna, o índice não sabe por onde começar a busca direta. Alguns otimizadores tentam um *skip scan* (uma busca para cada estado), que só compensa quando a primeira coluna tem poucos valores distintos.' },
      { t: 'mc', q: 'Para `WHERE status = ? AND data_pedido >= ?`, qual índice é melhor?', opts: ['(status, data_pedido)', '(data_pedido, status)', '(data_pedido)', '(frete, status)'], a: 0, exp: 'Igualdade primeiro, intervalo depois: o banco vai direto ao status e percorre só o trecho de datas.' },
      { t: 'mc', q: 'Qual o custo de ter muitos índices?', opts: ['Escritas mais lentas e mais espaço', 'Leituras mais lentas em toda consulta', 'Resultados errados nas consultas', 'Nenhum: índice só acelera'], a: 0, exp: 'Cada INSERT/UPDATE/DELETE precisa atualizar todos os índices afetados.' },
      { t: 'fill', q: 'Crie o índice composto para a busca `WHERE status = ? AND data_pedido >= ?`.', code: 'CREATE INDEX idx_ped ON pedidos (status, ___);', a: ['data_pedido'], exp: 'Coluna de igualdade (status) antes da de intervalo (data_pedido): o banco salta para o status e lê só o trecho de datas pedido.' },
      { t: 'mc', q: 'Um índice em `(cliente_id, data_pedido)` também serve para…', opts: ['WHERE cliente_id = 5 ORDER BY data_pedido', 'WHERE data_pedido = \'2026-05-01\'', 'WHERE frete > 10 AND status = \'pago\'', 'Só a busca com as duas colunas juntas'], a: 0, exp: 'Dentro de um mesmo cliente, as entradas do índice já estão ordenadas por data: o banco acha o cliente 5 e lê em ordem, sem ordenação extra.' }
    ]
  },
  {
    title: 'Filtro que usa índice', topic: 'Desempenho',
    card: { title: 'Não esconda a coluna', md: `Um filtro é **sargável** quando o banco consegue procurar direto no índice. A regra de ouro: deixe a coluna "pelada" de um lado da comparação.

| Evite | Prefira |
|---|---|
| \`strftime('%Y', data) = '2026'\` | \`data >= '2026-01-01' AND data < '2027-01-01'\` |
| \`preco * 1.1 > 100\` | \`preco > 100 / 1.1\` |
| \`nome LIKE '%ida'\` | \`nome LIKE 'Fri%'\` (busque pelo começo, quando a pergunta permitir) |
| \`COALESCE(x, 0) = 5\` | \`x = 5\` |

Quando a função é inevitável, alguns bancos (PostgreSQL, Oracle, SQLite, MySQL 8.0.13+) permitem **índice em expressão**: \`CREATE INDEX ix ON clientes (lower(email))\` (no MySQL, com parênteses extras: \`((lower(email)))\`).` },
    items: [
      { t: 'mc', q: 'Qual filtro é sargável para um índice em `data_pedido`?', opts: ['data_pedido >= \'2026-01-01\' AND data_pedido < \'2027-01-01\'', 'strftime(\'%Y\', data_pedido) = \'2026\'', 'date(data_pedido) >= \'2026-01-01\' AND date(data_pedido) < \'2027-01-01\'', 'substr(data_pedido, 1, 4) = \'2026\''], a: 0, exp: 'Só o intervalo direto em `data_pedido` deixa a coluna "pelada": ele vira um trecho contínuo do índice. As outras aplicam função na coluna (mesmo com o intervalo, `date(...)` esconde o valor) e obrigam o banco a calcular linha por linha.' },
      { t: 'mc', q: 'Reescreva `preco * 2 > 100` de forma sargável:', opts: ['preco > 50', 'preco * 2 > 100 (já é)', 'preco / 2 > 100', 'ROUND(preco) > 50'], a: 0, exp: 'Mova a conta para o lado da constante: `preco * 2 > 100` equivale a `preco > 50`, e aí um índice em preco pode ser usado.' },
      { t: 'mc', q: 'Por que `LIKE \'%ida\'` não aproveita um índice em `nome`?', opts: ['O começo do texto é desconhecido', 'LIKE nunca usa índice, em nenhum banco', 'O padrão tem poucas letras fixas', 'O % só funciona no fim do padrão'], a: 0, exp: 'Índices B-tree são ordenados pelo começo do valor. Com o curinga no início, não dá para saltar para um ponto da ordem; `LIKE \'Fri%\'`, com o começo fixo, pode usar.' },
      { t: 'predict', q: 'As duas formas dão o mesmo resultado?', db: 'loja', code: 'SELECT (SELECT COUNT(*) FROM pedidos WHERE strftime(\'%Y\', data_pedido) = \'2026\'), (SELECT COUNT(*) FROM pedidos WHERE data_pedido >= \'2026-01-01\' AND data_pedido < \'2027-01-01\');', opts: ['(69, 69)', '(69, 51)', '(0, 69)', '(51, 69)'], a: 0, exp: 'Mesmo resultado; a diferença está só no desempenho com índice.' },
      { t: 'fill', q: 'Crie um índice de expressão para buscas sem diferenciar maiúsculas.', code: 'CREATE INDEX ix_email ON clientes (___(email));', a: ['lower', 'upper'], exp: 'Aí `WHERE lower(email) = ?` pode usar o índice. A consulta precisa repetir a mesma expressão do índice: com `upper(email)` no índice, a busca também usa `upper`.' }
    ]
  },
  {
    title: 'JOIN que duplica: agregue antes', topic: 'JOIN',
    card: { title: 'Cuidado com o fan-out', md: `Juntar uma tabela "um" (pedidos) com uma "muitos" (itens) repete cada pedido uma vez por item. Se você somar uma coluna do lado "um" depois do JOIN, ela é contada várias vezes:

\`\`\`sql:loja
SELECT ROUND(SUM(p.frete), 2) AS frete_inflado
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id;
\`\`\`

A correção: **agregue o lado "muitos" primeiro** (em subconsulta ou CTE) e só então junte, ou some cada coisa na sua tabela.

\`\`\`sql
WITH it AS (SELECT pedido_id, SUM(quantidade * preco_unit) AS itens
            FROM itens_pedido GROUP BY pedido_id)
SELECT p.id, it.itens + p.frete AS total
FROM pedidos p JOIN it ON it.pedido_id = p.id;
\`\`\`` },
    items: [
      { t: 'predict', q: 'Somando direto em `pedidos`, o frete total é 1402,80. Quanto de frete o JOIN "calcula"?', db: 'loja', code: 'SELECT ROUND(SUM(p.frete), 2) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id;', opts: ['3222.7', '1402.8', '293', '120'], a: 0, exp: 'Cada frete foi somado uma vez por item do pedido, e o total incha para 3222,7. O sintoma clássico do fan-out: um valor maior que o que existe de fato.' },
      { t: 'predict', q: 'Abaixo, o frete do pedido 1 e os itens dele. Quanto de frete o JOIN soma para esse pedido?', db: 'loja', show: ['SELECT id, frete FROM pedidos WHERE id = 1', 'SELECT pedido_id, produto_id, quantidade FROM itens_pedido WHERE pedido_id = 1'], code: 'SELECT SUM(p.frete) FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.id = 1;', opts: ['29.8', '14.9', '44.7', '2'], a: 0, exp: 'O pedido 1 tem 2 itens, então o JOIN gera 2 linhas, cada uma com o frete de 14,90: 29,80. O frete real é 14,90; some o frete na tabela `pedidos`, onde cada pedido aparece uma vez.' },
      { t: 'mc', q: 'Qual sintoma denuncia fan-out?', opts: ['Totais inchados e COUNT(*) alto demais', 'Erro de sintaxe apontado no JOIN', 'Resultado vazio logo depois do JOIN', 'Colunas NULL vindas do lado direito'], a: 0, exp: 'O JOIN repete cada pedido uma vez por item: somas ficam maiores que o esperado e COUNT(*) passa do número de entidades. Compare `COUNT(*)` com `COUNT(DISTINCT p.id)` para confirmar.' },
      { t: 'mc', q: '`COUNT(DISTINCT p.id)` resolve a contagem de pedidos após o JOIN. Resolve a soma do frete com `SUM(DISTINCT p.frete)`?', opts: ['Não: fretes iguais somariam uma vez só', 'Sim, sempre: cada pedido conta uma vez', 'Sim, se houver índice em p.id', 'Dá erro: SUM não aceita DISTINCT'], a: 0, exp: 'SUM(DISTINCT) remove valores repetidos, não pedidos repetidos. É outro bug.' },
      { t: 'query', q: 'Mostre o `id` do pedido 1 e o seu total (soma de quantidade × preco_unit dos itens + frete).', db: 'loja', sol: 'SELECT p.id, (SELECT SUM(quantidade * preco_unit) FROM itens_pedido WHERE pedido_id = p.id) + p.frete FROM pedidos p WHERE p.id = 1;', alt: ['SELECT p.id, SUM(i.quantidade * i.preco_unit) + p.frete FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id WHERE p.id = 1 GROUP BY p.id;'], exp: '606,77 dos itens + 14,90 de frete = 621,67, o mesmo valor do pagamento.' }
    ]
  },
  {
    title: 'Hierarquias com CTE recursiva', topic: 'CTE',
    card: { title: 'Árvores sem saber a profundidade', md: `Organogramas, categorias dentro de categorias, respostas de comentários: a tabela aponta para ela mesma. A CTE recursiva percorre todos os níveis:

\`\`\`sql:rh
WITH RECURSIVE equipe(id, nome, nivel) AS (
  SELECT id, nome, 0 FROM funcionarios WHERE id = 2     -- âncora
  UNION ALL
  SELECT f.id, f.nome, e.nivel + 1                     -- passo
  FROM funcionarios f JOIN equipe e ON f.gerente_id = e.id
)
SELECT * FROM equipe;
\`\`\`

A âncora roda uma vez; o passo roda repetidamente sobre as linhas novas, até não surgir nenhuma. Se os dados puderem ter ciclo, limite o nível (\`WHERE e.nivel < 20\`).` },
    items: [
      { t: 'predict', q: 'Quantas pessoas há na árvore de Rafael Torres, o CTO (id 2), incluindo quem está no topo?', db: 'rh', show: ['SELECT id, nome, gerente_id FROM funcionarios WHERE id IN (1, 2, 7, 8, 9, 10, 11, 25)'], code: 'WITH RECURSIVE e(id) AS (SELECT 2 UNION ALL SELECT f.id FROM funcionarios f JOIN e ON f.gerente_id = e.id) SELECT COUNT(*) FROM e;', opts: ['7', '8', '6', '25'], a: 0, exp: 'Rafael → Lucas e Fábio → Bianca, Caio e Débora (equipe do Lucas) → Ulisses (da Bianca): 7 pessoas. A Marina está acima do Rafael e não entra, porque a recursão só desce a partir da âncora.' },
      { t: 'predict', q: 'Qual o nível mais profundo abaixo de Rafael Torres (CTO)?', db: 'rh', show: ['SELECT id, nome, gerente_id FROM funcionarios WHERE id IN (1, 2, 7, 8, 9, 10, 11, 25)'], code: 'WITH RECURSIVE e(id, nivel) AS (SELECT 2, 0 UNION ALL SELECT f.id, e.nivel + 1 FROM funcionarios f JOIN e ON f.gerente_id = e.id) SELECT MAX(nivel) FROM e;', opts: ['3', '2', '4', '1'], a: 0, exp: 'Rafael (0) → Lucas (1) → Bianca (2) → Ulisses (3).' },
      { t: 'fill', q: 'Complete a palavra que habilita a recursão.', code: 'WITH ___ equipe(id) AS (SELECT 2 UNION ALL SELECT f.id FROM funcionarios f JOIN equipe e ON f.gerente_id = e.id) SELECT * FROM equipe;', a: ['RECURSIVE'], exp: 'Obrigatória no padrão, no PostgreSQL e no MySQL. O SQLite aceita a recursão mesmo sem ela, mas escrevê-la deixa a intenção clara. O SQL Server e o Oracle não usam a palavra.' },
      { t: 'mc', q: 'Qual parte da CTE recursiva roda uma única vez?', opts: ['A âncora (antes do UNION ALL)', 'O passo recursivo (depois do UNION ALL)', 'A condição de parada do passo recursivo', 'Todas rodam uma vez'], a: 0, exp: 'A âncora semeia; o passo cresce a partir das linhas recém-criadas.' },
      { t: 'mc', q: 'Como evitar loop infinito se os dados tiverem ciclo (A gerencia B, B gerencia A)?', opts: ['Limitar o nível no passo recursivo', 'Ordenar a âncora com um ORDER BY', 'Trocar o JOIN por um LEFT JOIN', 'Não há como: o banco trava'], a: 0, exp: 'Com `WHERE e.nivel < 20` no passo, a recursão para mesmo se houver ciclo. Trocar UNION ALL por UNION só ajuda se a linha não carregar nível nem caminho: (A, nível 1) e (A, nível 3) são linhas diferentes, e o laço continua. O PostgreSQL 14+ também tem a cláusula CYCLE.' }
    ]
  },
  {
    title: 'Percentual do total com janela', topic: 'Janela',
    card: { title: 'SUM(SUM(...)) OVER ()', md: `Para "quanto cada método representa do total", calcule o total com uma janela vazia **sobre o resultado já agrupado**:

\`\`\`sql:loja
SELECT metodo,
       ROUND(SUM(valor), 2) AS total,
       ROUND(100.0 * SUM(valor) / SUM(SUM(valor)) OVER (), 1) AS pct
FROM pagamentos
GROUP BY metodo;
\`\`\`

O \`SUM(valor)\` de dentro é o agregado do grupo; o \`SUM(...) OVER ()\` de fora soma esses agregados por todas as linhas. Sem janela, você precisaria de uma subconsulta com o total.` },
    items: [
      { t: 'predict', q: 'Abaixo, o total recebido por método. Qual a fatia do pix (%)?', db: 'loja', show: ['SELECT metodo, ROUND(SUM(valor), 2) AS total FROM pagamentos GROUP BY metodo'], code: 'SELECT pct FROM (SELECT metodo, ROUND(100.0 * SUM(valor) / SUM(SUM(valor)) OVER (), 1) AS pct FROM pagamentos GROUP BY metodo) WHERE metodo = \'pix\';', opts: ['32.8', '48.7', '18.5', '100'], a: 0, exp: 'O total geral é 79.523,96, e o pix tem 26.088,21: 32,8%. Cartão fica com 48,7% e boleto, com 18,5%.' },
      { t: 'predict', q: 'Quanto dá a soma dos percentuais?', db: 'loja', code: 'SELECT ROUND(SUM(p), 1) FROM (SELECT 100.0 * SUM(valor) / SUM(SUM(valor)) OVER () AS p FROM pagamentos GROUP BY metodo);', opts: ['100', '99.9', '3', '79523.96'], a: 0, exp: 'Sem arredondar cada parte antes, a soma fecha 100. Arredondar parcela por parcela pode dar 99,9 ou 100,1.' },
      { t: 'mc', q: 'Por que o WHERE precisa ficar **fora** da consulta com a janela (como no exercício do pix)?', opts: ['O WHERE filtra antes: total só do pix', 'Porque janelas não aceitam um WHERE', 'Só por desempenho: o total é igual', 'Tanto faz onde fica o WHERE'], a: 0, exp: 'Janelas são calculadas depois do WHERE e do GROUP BY: um WHERE na mesma consulta deixaria só o pix, e o "total" seria o dele, dando 100%.' },
      { t: 'fill', q: 'Complete a janela que cobre todo o resultado.', code: 'SUM(SUM(valor)) ___ ()', a: ['OVER'], exp: '`OVER ()` vazio = a janela é o resultado inteiro, já agrupado. Por isso `SUM(SUM(valor)) OVER ()` é o total geral, repetido em cada linha.' },
      { t: 'mc', q: 'Alternativa sem função de janela:', opts: ['Dividir por (SELECT SUM(valor) FROM pagamentos)', 'Dividir por (SELECT COUNT(*) FROM pagamentos)', 'Dividir por SUM(valor) no mesmo SELECT', 'Usar HAVING SUM(valor) > 0'], a: 0, exp: 'A subconsulta escalar calcula o total geral uma vez. Dividir por COUNT(*) daria outra conta, e `SUM(valor)` no mesmo SELECT agrupado é o total do próprio método: todo mundo teria 100%.' }
    ]
  },
  {
    title: 'Texto que parece número', topic: 'Tipos',
    card: { title: '\'10\' vem antes de \'9\'', md: `Quando números estão guardados como texto (códigos importados de planilha, por exemplo), a ordenação é **alfabética**: \`'10' < '9'\`, porque a comparação é feita caractere por caractere.

\`\`\`sql:gatos
WITH v(cod) AS (VALUES ('10'), ('9'), ('100'))
SELECT cod FROM v ORDER BY CAST(cod AS INTEGER);
\`\`\`

Soluções:

- converter na consulta: \`ORDER BY CAST(cod AS INTEGER)\`;
- melhor ainda: corrigir o tipo da coluna na origem.

> A Frida ordena petiscos por quantidade, não por ordem alfabética. Prioridades.` },
    items: [
      { t: 'predict', q: 'Ordenando o texto:', db: 'gatos', code: 'WITH v(cod) AS (VALUES (\'10\'), (\'9\'), (\'100\')) SELECT cod FROM v ORDER BY cod;', opts: ['10, 100, 9', '9, 10, 100', '100, 10, 9', '10, 9, 100'], a: 0, exp: 'Alfabeticamente "1" < "9", e "10" é prefixo de "100".' },
      { t: 'predict', q: 'Com CAST:', db: 'gatos', code: 'WITH v(cod) AS (VALUES (\'10\'), (\'9\'), (\'100\')) SELECT cod FROM v ORDER BY CAST(cod AS INTEGER);', opts: ['9, 10, 100', '10, 100, 9', '100, 10, 9', '9, 100, 10'], a: 0, exp: 'Com CAST, o banco compara os valores como números: 9 < 10 < 100. O texto guardado não muda; só a ordenação.' },
      { t: 'predict', q: 'Qual o maior código?', db: 'gatos', code: 'WITH v(cod) AS (VALUES (\'10\'), (\'9\'), (\'100\')) SELECT MAX(cod) FROM v;', opts: ['9', '100', '10', 'NULL'], a: 0, exp: 'MAX de texto também é alfabético.' },
      { t: 'fill', q: 'Converta para ordenar numericamente.', code: 'SELECT cod FROM v ORDER BY ___(cod AS INTEGER);', a: ['CAST'], exp: '`CAST(valor AS tipo)` é padrão em todos os bancos. Ordenar pela conversão resolve na consulta, mas a coluna continua sendo texto.' },
      { t: 'mc', q: 'Qual a solução mais duradoura?', opts: ['Guardar a coluna com tipo numérico', 'Usar CAST em toda consulta para sempre', 'Completar com zeros à esquerda só nos relatórios', 'Ordenar no aplicativo'], a: 0, exp: 'Tipo certo na origem: ordenação, comparação e índices funcionam sem truques.' }
    ]
  },
  {
    title: 'UPDATE e DELETE sem sustos', topic: 'Modificação',
    card: { title: 'SELECT primeiro, depois altere', md: `Antes de um UPDATE ou DELETE em produção:

1. escreva o **mesmo WHERE** num SELECT e confira as linhas;
2. rode a alteração dentro de uma transação;
3. confira o resultado e só então dê COMMIT.

\`\`\`sql:gatos
SELECT id, nome, estoque FROM petiscos WHERE estoque = 0;
\`\`\`

\`\`\`sql
BEGIN;
UPDATE petiscos SET estoque = 50 WHERE estoque = 0
RETURNING id, nome, estoque;
-- conferiu? COMMIT;  errou? ROLLBACK;
\`\`\`

\`RETURNING\` (SQLite, PostgreSQL; \`OUTPUT\` no SQL Server) mostra exatamente o que mudou.

> "Já tava assim quando eu cheguei" não cola em auditoria.` },
    items: [
      { t: 'order', q: 'Ordene o fluxo seguro do card: a conferência vem antes de abrir a transação.', tokens: ['SELECT ... WHERE estoque = 0;', 'BEGIN;', 'UPDATE ... WHERE estoque = 0;', 'COMMIT;'], extra: ['DROP TABLE petiscos;'], exp: 'Confira, abra a transação, altere, confirme.' },
      { t: 'predict', q: 'Abaixo, o estoque de cada petisco. O que o RETURNING mostra?', db: 'gatos', show: ['SELECT nome, estoque FROM petiscos'], code: 'UPDATE petiscos SET estoque = 50 WHERE estoque = 0 RETURNING nome, estoque;', opts: ['(Patê Carne, 50)', '(Patê Carne, 0)', '(Patê Carne, 50) (Petisco Dental, 50)', '(0 linhas)'], a: 0, exp: 'Só o Patê Carne tinha estoque 0; o Petisco Dental tem NULL e não casa com `= 0`.' },
      { t: 'predict', q: 'Abaixo, o estoque de cada petisco. Um `DELETE ... WHERE estoque < 50` apagaria quantas linhas? Confira antes:', db: 'gatos', show: ['SELECT nome, estoque FROM petiscos'], code: 'SELECT COUNT(*) FROM petiscos WHERE estoque < 50;', opts: ['4', '5', '8', '3'], a: 0, exp: 'Salmão (45), Peixe (30), Patê (0) e Erva (18). O NULL do Petisco Dental fica de fora: confira antes, sempre.' },
      { t: 'predict', q: 'Antes de `UPDATE petiscos SET estoque = 50 WHERE nome = \'patê carne\'`, a conferência (SQLite):', db: 'gatos', show: ['SELECT id, nome FROM petiscos WHERE id = 5'], code: 'SELECT COUNT(*) FROM petiscos WHERE nome = \'patê carne\';', opts: ['0', '1', '8', 'Erro'], a: 0, exp: 'No SQLite, `=` diferencia maiúsculas: o nome guardado é "Patê Carne". O UPDATE rodaria sem erro e não mudaria nada. O SELECT de conferência pega esse tipo de engano antes que alguém ache que o estoque foi reposto.' },
      { t: 'mc', q: 'Você rodou um DELETE sem WHERE dentro de `BEGIN`, sem COMMIT. O que fazer?', opts: ['ROLLBACK', 'COMMIT e restaurar o backup', 'Fechar o programa e torcer', 'Rodar INSERT de memória'], a: 0, exp: 'Enquanto não houver COMMIT, o ROLLBACK desfaz tudo.' }
    ]
  },
  {
    title: 'GROUP BY: o que pode ir no SELECT', topic: 'Agregação',
    card: { title: 'Agrupado ou agregado', md: `Numa consulta com \`GROUP BY\`, cada coluna do SELECT precisa ser **agrupada** (estar no GROUP BY) ou **agregada** (dentro de COUNT, SUM, MAX...). Senão, qual valor mostrar, se o grupo tem várias linhas?

\`\`\`sql:gatos
SELECT cor, COUNT(*) AS qtd, MAX(peso_kg) AS mais_pesado
FROM gatos
GROUP BY cor;
\`\`\`

Essa é a regra de bolso. A formal é mais fina: basta a coluna ser **determinada** pelas do GROUP BY. Agrupando por \`gatos.id\` (a chave primária), o \`nome\` já está determinado, e PostgreSQL e MySQL aceitam; SQL Server e Oracle seguem a regra de bolso. O SQLite aceita qualquer coluna solta e pega o valor de uma linha do grupo, o que parece funcionar até o dia em que mente para você.` },
    items: [
      { t: 'mc', q: 'Qual consulta é válida no padrão SQL?', opts: ['SELECT cor, COUNT(*) FROM gatos GROUP BY cor', 'SELECT cor, nome FROM gatos GROUP BY cor', 'SELECT nome, COUNT(*) FROM gatos GROUP BY cor', 'SELECT *, COUNT(*) FROM gatos GROUP BY cor'], a: 0, exp: 'Nas outras, `nome` (ou `*`) não é agrupado nem agregado.' },
      { t: 'predict', q: 'Qual o peso do gato mais pesado entre os laranja?', db: 'gatos', show: ['SELECT nome, cor, peso_kg FROM gatos WHERE cor = \'laranja\''], code: 'SELECT MAX(peso_kg) FROM gatos WHERE cor = \'laranja\';', opts: ['8.1', '7.9', '4.7', '3.7'], a: 0, exp: 'Simba, com 8,1 kg. Para o **nome** dele, use janela ou subconsulta, não coluna solta.' },
      { t: 'predict', q: 'Abaixo, os gatos de quatro raças. Quantas linhas (grupos) o resultado tem?', db: 'gatos', show: ['SELECT nome, raca, cor FROM gatos WHERE raca IN (\'Persa\', \'Siamês\', \'Maine Coon\', \'Angorá\')'], code: 'SELECT raca, cor, COUNT(*) FROM gatos WHERE raca IN (\'Persa\', \'Siamês\', \'Maine Coon\', \'Angorá\') GROUP BY raca, cor;', opts: ['7', '4', '8', '6'], a: 0, exp: 'Cada combinação distinta de raça e cor vira um grupo: Persa cinza, Persa branca, Siamês creme (Mia e Kiara juntas), Maine Coon laranja, Maine Coon marrom, Angorá branca e Angorá cinza. São 7; não 4 (as raças) nem 8 (os gatos).' },
      { t: 'mc', q: 'O que o SQLite faz com `SELECT cor, nome FROM gatos GROUP BY cor`?', opts: ['Devolve um nome de alguma linha de cada grupo', 'Dá erro: nome não está no GROUP BY', 'Devolve todos os nomes de cada cor', 'Ignora o GROUP BY e lista todas as linhas'], a: 0, exp: 'Funciona, mas o nome é imprevisível. Não use em produção.' },
      { t: 'query', q: 'Para cada `cor`, mostre cor, quantidade de gatos e peso médio arredondado a 2 casas, da cor com mais gatos para a com menos (desempate por cor).', db: 'gatos', sol: 'SELECT cor, COUNT(*) AS qtd, ROUND(AVG(peso_kg), 2) FROM gatos GROUP BY cor ORDER BY qtd DESC, cor;', ordered: true, exp: 'Cinza lidera com 5 gatos.' }
    ]
  }
];
