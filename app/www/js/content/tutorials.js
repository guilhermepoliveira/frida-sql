// Frida — biblioteca de tutoriais (gerado; textos originais em pt-BR)
window.FR = window.FR || {};
FR.tutorials = (FR.tutorials || []).concat([
  {
    id: "tut-relacional",
    cat: "Fundamentos",
    title: "Como um banco relacional pensa",
    level: 1,
    mins: 9,
    summary: "Tabelas, linhas, chaves e conjuntos: o modelo mental que faz o SQL parecer óbvio.",
    md: `Antes de decorar comandos, vale entender **como um banco relacional enxerga o mundo**. Quem tem esse modelo na cabeça escreve consultas mais simples, erra menos e entende as mensagens de erro de primeira.

### Tudo é tabela

Num banco relacional, os dados moram em **tabelas** (o nome técnico é *relação*). Cada tabela descreve um tipo de coisa: gatos, tutores, pedidos, clientes. Cada **linha** é um exemplar dessa coisa e cada **coluna** é um atributo com nome e tipo.

\`\`\`sql:gatos
SELECT id, nome, raca, peso_kg, tutor_id
FROM gatos
LIMIT 5;
\`\`\`

Repare que o gato não guarda o *nome* do tutor; guarda o \`tutor_id\`, um número que aponta para uma linha da tabela \`tutores\`. Esse é o coração do modelo: **cada fato é guardado uma vez só, num lugar só**, e as tabelas se conectam por chaves.

### Chaves: como uma linha é encontrada

- A **chave primária** (\`PRIMARY KEY\`) identifica cada linha de forma única. Em \`gatos\`, é a coluna \`id\`.
- A **chave estrangeira** (\`REFERENCES\`) é uma coluna que guarda a chave primária de outra tabela. \`gatos.tutor_id\` aponta para \`tutores.id\`.

Por que não guardar o nome do tutor direto no gato? Porque, se o Guilherme e a Giovana mudarem de telefone, você atualiza uma única linha em \`tutores\` em vez de caçar todos os gatos deles. Menos repetição, menos chance de dados contraditórios.

\`\`\`sql:gatos
SELECT g.nome AS gato, t.nome AS tutor, t.cidade
FROM gatos AS g
JOIN tutores AS t ON t.id = g.tutor_id
WHERE t.id = 1;
\`\`\`

> A Frida mora com o Guilherme e a Giovana, junto com a Luna e a Lola. Ela insiste que é a chave primária da casa.

### Pensando em conjuntos, não em laços

Quem vem de programação tende a pensar "para cada gato, faça isso". O SQL pede outro raciocínio: você descreve **o conjunto de linhas que quer** e o banco decide como buscá-lo. Por isso dizemos que o SQL é **declarativo**: você diz *o quê*, não *como*.

Compare as duas formas de pensar:

- Imperativa: "percorra a lista de gatos, some 1 num contador quando a cor for preta".
- Declarativa: "me dê a quantidade de gatos cuja cor é preta".

\`\`\`sql:gatos
SELECT cor, COUNT(*) AS quantidade
FROM gatos
GROUP BY cor
ORDER BY quantidade DESC;
\`\`\`

Você não escreveu laço nenhum. O **otimizador** do banco escolhe se vai ler a tabela inteira, usar um índice, ordenar antes ou depois. É por isso que a mesma consulta pode ficar mais rápida sem mudar uma vírgula, só criando um índice.

### Uma consulta devolve outra tabela

Toda consulta \`SELECT\` devolve **uma tabela** (sem nome, temporária). Essa ideia é poderosa: como o resultado é uma tabela, ele pode servir de entrada para outra consulta. É assim que surgem subconsultas, CTEs e views.

\`\`\`sql:gatos
SELECT cidade, COUNT(*) AS gatos
FROM (
  SELECT g.nome, t.cidade
  FROM gatos g
  JOIN tutores t ON t.id = g.tutor_id
) AS gatos_com_cidade
GROUP BY cidade
ORDER BY gatos DESC;
\`\`\`

### Linhas não têm ordem (e podem se repetir)

No modelo relacional de Codd, uma relação é um **conjunto** de linhas: sem ordem e sem duplicatas. O SQL do dia a dia se afasta um pouco disso: tabelas e resultados são **multiconjuntos** (em inglês, *bags*). Linhas idênticas podem aparecer mais de uma vez, numa tabela sem \`PRIMARY KEY\` nem \`UNIQUE\` e no resultado de um \`SELECT\` que não peça para removê-las. É por isso que o SQL tem \`DISTINCT\` (remove as repetições) e \`UNION ALL\` (junta sem removê-las):

\`\`\`sql:gatos
SELECT cor FROM gatos;            -- uma linha por gato, cores repetidas
SELECT DISTINCT cor FROM gatos;   -- uma linha por cor
\`\`\`

A ordem, essa sim, não existe: as linhas não têm ordem garantida. Se você não escrever \`ORDER BY\`, o banco pode devolver as linhas em qualquer ordem, e essa ordem pode mudar amanhã (por causa de um índice novo, de uma atualização de versão, de paralelismo). Regra de ouro: **se a ordem importa, peça \`ORDER BY\`**.

### Integridade: o banco como guardião

O banco não é só um depósito. Ele pode **recusar dados inválidos** com restrições:

- \`NOT NULL\`: a coluna é obrigatória.
- \`UNIQUE\`: não pode repetir (ex.: e-mail do cliente na \`loja\`).
- \`CHECK\`: uma regra qualquer (ex.: \`preco >= 0\`).
- \`FOREIGN KEY\`: o valor precisa existir na tabela referenciada (no SQLite, só com a verificação ligada; o tutorial de chaves mostra como).

Com essas regras, a qualidade do dado não depende da boa vontade de cada aplicação que escreve no banco.

### SQL é uma família de dialetos

Existe um padrão ISO do SQL, mas cada banco implementa um pedaço dele e acrescenta extensões. PostgreSQL, MySQL, SQL Server, Oracle e SQLite concordam no essencial (\`SELECT\`, \`JOIN\`, \`GROUP BY\`) e divergem em detalhes (como limitar linhas, gerar ids, lidar com datas). Neste app os exemplos rodam em **SQLite**; quando algo muda em outro banco, a gente avisa.

### Resumo

1. Dados vivem em tabelas; cada fato fica num lugar só.
2. Chaves primárias identificam linhas; chaves estrangeiras ligam tabelas.
3. Você descreve o resultado e o otimizador escolhe o caminho.
4. Toda consulta devolve uma tabela, que pode alimentar outra consulta.
5. Sem \`ORDER BY\`, não existe ordem garantida.
6. Resultados SQL podem ter linhas repetidas; \`DISTINCT\` as remove.`,
    quiz: [
      {
        "t": "mc",
        "q": "Por que `gatos` guarda `tutor_id` em vez do nome do tutor?",
        "opts": [
          "Para cada dado do tutor ficar num lugar só",
          "Porque o SQLite não aceita texto em chaves",
          "Para a consulta ficar mais curta",
          "Porque nomes não podem se repetir"
        ],
        "a": 0,
        "exp": "Guardar só a chave evita repetição: se o telefone ou o nome mudar, basta atualizar uma linha em `tutores`."
      },
      {
        "t": "mc",
        "q": "Você roda `SELECT nome FROM gatos;` duas vezes e a ordem muda. Isso é um bug do banco?",
        "opts": [
          "Não: sem ORDER BY a ordem não é garantida",
          "Sim: a ordem deveria ser a de inserção",
          "Sim: a ordem deveria ser alfabética",
          "Só se a tabela tiver índice"
        ],
        "a": 0,
        "exp": "As linhas de uma tabela não têm ordem. A ordem só é garantida quando você escreve `ORDER BY`."
      },
      {
        "t": "mc",
        "q": "Um script de importação tenta gravar na `loja` um produto com `preco = -10`. A tabela tem `CHECK (preco >= 0)`. O que acontece?",
        "opts": [
          "O banco recusa a linha, venha de onde vier o INSERT",
          "A linha entra, porque quem valida preço é a aplicação",
          "O banco grava 0 no lugar de -10",
          "A linha entra, mas some das consultas"
        ],
        "a": 0,
        "exp": "Restrições como `CHECK`, `NOT NULL`, `UNIQUE` e chave estrangeira são verificadas pelo próprio banco em todo `INSERT` e `UPDATE` (no SQLite, a chave estrangeira só com `PRAGMA foreign_keys = ON`). É por isso que a qualidade do dado não depende de cada aplicação ou script lembrar da regra."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "Liste `nome` (do gato) e `cidade` (do tutor) de todos os gatos que têm tutor, em qualquer ordem.",
        "sol": "SELECT g.nome, t.cidade FROM gatos g JOIN tutores t ON t.id = g.tutor_id",
        "hint": "Ligue gatos.tutor_id a tutores.id.",
        "exp": "O `JOIN` combina cada gato com a linha do tutor cujo `id` é igual ao `tutor_id`. Gatos de rua (tutor_id NULL) ficam de fora."
      }
    ]
  },
  {
    id: "tut-ordem-execucao",
    cat: "Fundamentos",
    title: "Ordem lógica de execução de uma consulta",
    level: 2,
    mins: 10,
    summary: "Você escreve SELECT primeiro, mas o banco pensa nele quase por último. Entenda a sequência e pare de brigar com aliases.",
    md: `Uma consulta é escrita numa ordem e **avaliada logicamente em outra**. Esse descompasso explica uma porção de erros clássicos: alias que "não existe", \`WHERE\` que não aceita \`COUNT\`, \`LIMIT\` que corta antes da hora.

### A ordem em que você escreve

\`\`\`sql
SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT ...
\`\`\`

### A ordem em que o banco pensa

1. **FROM** e **JOIN**: monta o conjunto de linhas de origem (combinando tabelas).
2. **WHERE**: descarta linhas que não passam no filtro.
3. **GROUP BY**: junta as linhas restantes em grupos.
4. **HAVING**: descarta grupos.
5. **Funções de janela** (\`OVER\`): calculadas sobre o resultado já agrupado.
6. **SELECT**: calcula as expressões e dá nomes (aliases) às colunas.
7. **DISTINCT**: remove linhas repetidas do resultado.
8. **ORDER BY**: ordena.
9. **LIMIT / OFFSET**: corta o resultado.

Essa é a ordem **lógica**, a que define o significado da consulta. Na prática o otimizador pode reorganizar o trabalho (por exemplo, empurrar um filtro para antes de um JOIN), desde que o resultado seja o mesmo.

> Pense numa esteira: as linhas entram pelo FROM e cada etapa só enxerga o que sobrou da anterior. A Frida faz igual com a ração: primeiro escolhe a tigela, depois separa os pedaços.

### Consequência 1: WHERE não enxerga agregações

O \`WHERE\` acontece **antes** do \`GROUP BY\`, então ele filtra linhas individuais e ainda não existe \`COUNT\` nem \`SUM\`. Para filtrar grupos, use \`HAVING\`.

\`\`\`sql:loja
SELECT cliente_id, COUNT(*) AS pedidos
FROM pedidos
WHERE status <> 'cancelado'      -- filtra linhas
GROUP BY cliente_id
HAVING COUNT(*) >= 5             -- filtra grupos
ORDER BY pedidos DESC;
\`\`\`

Escrever \`WHERE COUNT(*) >= 5\` dá erro em qualquer banco (no SQLite, a mensagem começa com "misuse of aggregate").

### Consequência 2: aliases do SELECT chegam tarde

Pelo padrão, o alias criado no \`SELECT\` só existe dali para a frente, ou seja, no \`ORDER BY\`. Por isso, em PostgreSQL, SQL Server e Oracle, isto falha:

\`\`\`sql
SELECT nome, peso_kg * 1000 AS gramas
FROM gatos
WHERE gramas > 6000;   -- erro: coluna "gramas" não existe
\`\`\`

O SQLite é tolerante e aceita aliases no \`WHERE\`, no \`GROUP BY\` e no \`HAVING\`; o MySQL aceita no \`GROUP BY\` e no \`HAVING\`, mas não no \`WHERE\`; o PostgreSQL aceita no \`GROUP BY\`, mas não no \`WHERE\` nem no \`HAVING\`. Para escrever SQL que funcione em todo lugar, repita a expressão ou use uma subconsulta/CTE:

\`\`\`sql:gatos
WITH pesos AS (
  SELECT nome, peso_kg * 1000 AS gramas FROM gatos
)
SELECT nome, gramas
FROM pesos
WHERE gramas > 6000
ORDER BY gramas DESC;
\`\`\`

No \`ORDER BY\`, todo banco aceita o alias, porque ele vem depois do \`SELECT\`:

\`\`\`sql:gatos
SELECT nome, peso_kg * 1000 AS gramas
FROM gatos
ORDER BY gramas DESC
LIMIT 3;
\`\`\`

### Consequência 3: LIMIT é o último

O \`LIMIT\` corta o resultado **final**, já ordenado. "Os 3 gatos mais pesados" exige \`ORDER BY peso_kg DESC LIMIT 3\`. Sem o \`ORDER BY\`, você recebe "3 gatos quaisquer".

Também por isso, "os 3 mais pesados de cada cor" não sai com \`LIMIT\`: o corte é global. Para isso existem as funções de janela (\`ROW_NUMBER() OVER (PARTITION BY cor ...)\`), que você verá em outro tutorial.

### Consequência 4: DISTINCT age sobre o SELECT inteiro

\`DISTINCT\` remove linhas repetidas **considerando todas as colunas do SELECT**. \`SELECT DISTINCT cor, raca\` devolve combinações únicas de cor e raça, não cores únicas.

\`\`\`sql:gatos
SELECT DISTINCT cor, raca
FROM gatos
WHERE cor = 'preta';
\`\`\`

### Consequência 5: funções de janela não vão no WHERE

As janelas são calculadas depois do \`WHERE\` e do \`HAVING\`. Para filtrar pelo resultado de um \`ROW_NUMBER()\`, calcule numa CTE e filtre fora:

\`\`\`sql:gatos
WITH ranking AS (
  SELECT nome, cor, peso_kg,
         ROW_NUMBER() OVER (PARTITION BY cor ORDER BY peso_kg DESC) AS pos
  FROM gatos
)
SELECT cor, nome, peso_kg
FROM ranking
WHERE pos = 1
ORDER BY peso_kg DESC;
\`\`\`

### Como usar isso no dia a dia

Ao montar uma consulta difícil, escreva na **ordem lógica**: comece pelo \`FROM\` (de onde vêm as linhas?), depois o \`WHERE\` (quais linhas interessam?), o \`GROUP BY\` (em que nível quero o resultado?), o \`HAVING\`, e só no fim o \`SELECT\` e o \`ORDER BY\`. Muita gente trava porque começa pelo \`SELECT\` sem saber ainda qual é a "granularidade" do resultado.

### Resumo

- Ordem lógica: FROM → WHERE → GROUP BY → HAVING → janelas → SELECT → DISTINCT → ORDER BY → LIMIT.
- Filtro de linha no \`WHERE\`; filtro de grupo no \`HAVING\`.
- Alias do \`SELECT\` é garantido só no \`ORDER BY\` (alguns bancos são mais flexíveis, mas não conte com isso).
- \`LIMIT\` sem \`ORDER BY\` é sorteio.`,
    quiz: [
      {
        "t": "mc",
        "q": "Você quer as cores com **mais de 3 gatos castrados**. Onde vai cada condição?",
        "opts": [
          "`castrado = 1` no WHERE e `COUNT(*) > 3` no HAVING",
          "As duas no WHERE",
          "As duas no HAVING, depois do GROUP BY",
          "`COUNT(*) > 3` no WHERE e `castrado = 1` no HAVING"
        ],
        "a": 0,
        "exp": "`castrado = 1` olha cada linha, então vai no `WHERE`, antes de agrupar. `COUNT(*) > 3` só existe depois do `GROUP BY`, então vai no `HAVING`. Pôr o filtro de linha no `HAVING` até roda no SQLite, mas dá resultado errado: o `COUNT(*)` contaria também os não castrados, e o `castrado` testado seria o de uma linha qualquer do grupo. Em outros bancos, dá erro (a coluna não está no `GROUP BY`)."
      },
      {
        "t": "mc",
        "q": "Por que `WHERE COUNT(*) > 2` dá erro?",
        "opts": [
          "O WHERE roda antes de existirem contagens",
          "Porque COUNT só aceita nomes de colunas",
          "Porque falta um alias para o COUNT(*)",
          "Porque o WHERE não aceita números"
        ],
        "a": 0,
        "exp": "Agregações só existem depois do GROUP BY. Filtro sobre grupos vai no HAVING."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "No SQLite, o que acontece aqui?",
        "code": "SELECT nome, peso_kg * 1000 AS gramas\nFROM gatos\nWHERE gramas > 6000;",
        "opts": [
          "Devolve os gatos com mais de 6 kg",
          "Dá erro: a coluna gramas não existe no WHERE",
          "Devolve todos os 25 gatos",
          "Devolve 0 linhas, porque gramas ainda é NULL no WHERE"
        ],
        "a": 0,
        "exp": "Pelo padrão, o alias só nasce no `SELECT`, que vem depois do `WHERE`; PostgreSQL, SQL Server e Oracle dão erro aqui. O SQLite resolve o alias por conta própria e devolve os 5 gatos com mais de 6 kg. Para código portável, repita a expressão ou use uma CTE."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "O veterinário quer o peso médio dos gatos **castrados** de cada cor, só para as cores com **pelo menos 2** gatos castrados. Mostre `cor` e `peso_medio` (2 casas).",
        "sol": "SELECT cor, ROUND(AVG(peso_kg), 2) AS peso_medio FROM gatos WHERE castrado = 1 GROUP BY cor HAVING COUNT(*) >= 2",
        "hint": "Filtro de linha no WHERE, filtro de grupo no HAVING.",
        "exp": "O `WHERE castrado = 1` tira os não castrados antes de agrupar, então tanto a média quanto o `COUNT(*)` do `HAVING` consideram só castrados. Se o filtro ficasse de fora, a contagem incluiria gatos não castrados e cores a mais passariam."
      }
    ]
  },
  {
    id: "tut-null",
    cat: "Fundamentos",
    title: "NULL sem mistério (lógica de três valores)",
    level: 2,
    mins: 11,
    summary: "Por que NULL = NULL não é verdadeiro, como COUNT e AVG tratam ausências e a armadilha do NOT IN.",
    md: `\`NULL\` é a fonte número um de bugs silenciosos em SQL. Ele não é zero, não é texto vazio e não é "falso". \`NULL\` significa **valor desconhecido ou inexistente**. E quando um valor é desconhecido, quase toda conta com ele também vira desconhecida.

### Três valores de verdade

Em SQL, uma condição pode ser **verdadeira** (TRUE), **falsa** (FALSE) ou **desconhecida** (UNKNOWN). Qualquer comparação com \`NULL\` usando \`=\`, \`<>\`, \`<\`, \`>\` resulta em UNKNOWN.

\`\`\`sql:gatos
SELECT NULL = NULL      AS igual,
       NULL <> 1        AS diferente,
       NULL IS NULL     AS eh_nulo,
       1 + NULL         AS soma,
       'Frida' || NULL  AS texto;
\`\`\`

Repare numa sutileza: \`NULL\` é um **valor** que falta; UNKNOWN é um **valor de verdade**, o resultado de uma condição. O padrão SQL separa os dois, mas o SQLite não tem um tipo booleano próprio e **mostra UNKNOWN como NULL** no resultado (acima, \`igual\` e \`diferente\` são UNKNOWN exibidos como NULL; \`soma\` e \`texto\` são NULL de verdade, valores que faltam).

O ponto crucial: o \`WHERE\` só deixa passar linhas cuja condição é **TRUE**. UNKNOWN é descartado, igualzinho a FALSE.

### Como testar NULL de verdade

Use \`IS NULL\` e \`IS NOT NULL\`. Os gatos de rua não têm tutor:

\`\`\`sql:gatos
SELECT id, nome, tutor_id
FROM gatos
WHERE tutor_id IS NULL;
\`\`\`

Se você escrever \`WHERE tutor_id = NULL\`, o resultado é vazio: a comparação é desconhecida para todas as linhas.

O padrão SQL também tem \`IS DISTINCT FROM\`, uma comparação que trata dois NULLs como iguais. O SQLite (3.39+) e o PostgreSQL aceitam; o SQL Server aceita a partir da versão 2022; no MySQL, o operador \`<=>\` faz o papel de \`IS NOT DISTINCT FROM\` (igualdade que considera dois NULLs iguais). No SQLite, \`IS\` e \`IS NOT\` também funcionam entre valores quaisquer.

### Tabelas-verdade que importam

| Expressão | Resultado |
|---|---|
| TRUE AND UNKNOWN | UNKNOWN |
| FALSE AND UNKNOWN | FALSE (basta um lado falso) |
| TRUE OR UNKNOWN | TRUE (basta um lado verdadeiro) |
| FALSE OR UNKNOWN | UNKNOWN |
| NOT UNKNOWN | UNKNOWN |

Não confunda \`NOT UNKNOWN\` (a negação de um valor de verdade desconhecido) com a restrição \`NOT NULL\` de uma coluna nem com o teste \`IS NOT NULL\`: são três coisas diferentes.

A última linha da tabela (\`NOT UNKNOWN\` é UNKNOWN) explica por que \`WHERE NOT (estoque > 10)\` também não devolve o petisco sem estoque informado:

\`\`\`sql:gatos
SELECT nome, estoque
FROM petiscos
WHERE NOT (estoque > 10);
\`\`\`

Para ver o porquê, calcule as duas condições como colunas, para todos os petiscos:

\`\`\`sql:gatos
SELECT nome, estoque,
       estoque > 10       AS mais_de_10,
       NOT (estoque > 10) AS nao_mais_de_10
FROM petiscos;
\`\`\`

O "Petisco Dental" tem \`estoque\` NULL: as duas colunas dão UNKNOWN (exibido como NULL) para ele, então ele não passa nem em \`WHERE estoque > 10\` nem em \`WHERE NOT (estoque > 10)\`. Ele simplesmente some.

### WHERE e CHECK tratam UNKNOWN de jeitos opostos

O \`WHERE\` só **mantém** as linhas em que a condição é TRUE. Já uma restrição \`CHECK\` só **rejeita** a linha quando a condição é FALSE. Resultado: UNKNOWN é descartado pelo WHERE, mas **aceito** pelo CHECK.

\`\`\`sql:gatos
CREATE TABLE pesagens (gato_id INTEGER, peso_kg REAL CHECK (peso_kg > 0));
INSERT INTO pesagens VALUES (1, 4.2), (2, NULL);   -- o NULL passa no CHECK

SELECT gato_id, peso_kg, peso_kg > 0 AS condicao
FROM pesagens;
\`\`\`

As duas linhas entraram: para o peso NULL, \`peso_kg > 0\` é UNKNOWN, e o CHECK só barraria um FALSE (um peso de -1, por exemplo). Mas um \`WHERE peso_kg > 0\` sobre essa tabela devolveria só a linha do gato 1. Se a coluna não pode ficar vazia, declare também \`NOT NULL\`.

### Agregações ignoram NULL

- \`COUNT(*)\` conta **linhas**.
- \`COUNT(coluna)\` conta **valores não nulos**.
- \`SUM\`, \`AVG\`, \`MIN\`, \`MAX\` ignoram NULLs.

\`\`\`sql:gatos
SELECT COUNT(*)        AS linhas,
       COUNT(estoque)  AS com_estoque_informado,
       SUM(estoque)    AS soma,
       AVG(estoque)    AS media
FROM petiscos;
\`\`\`

A média acima divide por 7, não por 8. Se, no seu negócio, "sem informação" deveria contar como zero, diga isso explicitamente com \`COALESCE\`:

\`\`\`sql:gatos
SELECT AVG(COALESCE(estoque, 0)) AS media_tratando_nulo_como_zero
FROM petiscos;
\`\`\`

> Decidir se NULL vale zero é uma regra de negócio, não um detalhe técnico. A Frida, por exemplo, considera tigela sem informação uma tigela vazia.

### COALESCE, NULLIF e IFNULL

- \`COALESCE(a, b, c)\` devolve o primeiro valor não nulo. É padrão e existe em todos os bancos.
- \`NULLIF(a, b)\` devolve NULL se \`a = b\`; caso contrário, devolve \`a\`. Ótimo para evitar divisão por zero: \`x / NULLIF(y, 0)\`.
- \`IFNULL(a, b)\` (SQLite e MySQL), \`ISNULL(a, b)\` (SQL Server) e \`NVL(a, b)\` (Oracle) são versões de dois argumentos específicas de cada banco.

\`\`\`sql:gatos
SELECT nome, COALESCE(telefone, 'sem telefone') AS contato
FROM tutores
ORDER BY nome;
\`\`\`

### A armadilha do NOT IN

\`x NOT IN (lista)\` equivale a \`x <> a AND x <> b AND ...\`. Se a lista tiver um único NULL, uma das comparações vira desconhecida e a condição inteira **nunca** é verdadeira. Veja no banco \`rh\`: quais funcionários não gerenciam ninguém? A coluna \`gerente_id\` tem um NULL (a CEO não tem gerente).

\`\`\`sql:rh
SELECT nome
FROM funcionarios
WHERE id NOT IN (SELECT gerente_id FROM funcionarios);
\`\`\`

O resultado vem vazio, embora a maioria das pessoas não seja gerente de ninguém. Duas correções seguras:

\`\`\`sql:rh
SELECT f.nome
FROM funcionarios f
WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.gerente_id = f.id)
ORDER BY f.nome;
\`\`\`

Ou filtrar os NULLs dentro da subconsulta: \`WHERE id NOT IN (SELECT gerente_id FROM funcionarios WHERE gerente_id IS NOT NULL)\`. Prefira \`NOT EXISTS\`: ele não tem essa armadilha.

### NULL em JOIN, GROUP BY e ORDER BY

- Num \`JOIN ... ON a.x = b.x\`, linhas com NULL na chave **nunca casam** (NULL = NULL é desconhecido).
- No \`GROUP BY\`, todos os NULLs caem **num mesmo grupo**.
- No \`ORDER BY\`, o SQLite, o MySQL e o SQL Server tratam NULL como o menor valor (aparece primeiro em \`ASC\`); PostgreSQL e Oracle o tratam como maior (aparece por último em \`ASC\`). SQLite (3.30+), PostgreSQL e Oracle aceitam \`NULLS FIRST\` / \`NULLS LAST\`.

\`\`\`sql:gatos
SELECT tutor_id, COUNT(*) AS gatos
FROM gatos
GROUP BY tutor_id
ORDER BY tutor_id NULLS LAST;
\`\`\`

### Uma curiosidade do Oracle

No Oracle, uma string vazia \`''\` é tratada como NULL. Em PostgreSQL, SQL Server, MySQL e SQLite, \`''\` é um texto vazio comum, diferente de NULL. Cuidado ao migrar.

### Checklist anti-NULL

1. Testou NULL com \`IS NULL\`, nunca com \`= NULL\`?
2. Sabe se a média deve ignorar NULLs ou tratá-los como zero?
3. Trocou \`NOT IN (subconsulta)\` por \`NOT EXISTS\`?
4. Lembrou que \`COUNT(coluna)\` pula NULLs?`,
    quiz: [
      {
        "t": "predict",
        "db": "gatos",
        "q": "Quantas linhas esta consulta devolve?",
        "code": "SELECT nome FROM gatos WHERE tutor_id = NULL;",
        "opts": [
          "0",
          "2",
          "25",
          "Dá erro"
        ],
        "a": 0,
        "exp": "Comparar com NULL usando = dá desconhecido para toda linha, e o WHERE descarta desconhecido. O certo é `IS NULL` (que traria 2 gatos)."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado?",
        "show": ["SELECT id, nome, estoque FROM petiscos"],
        "code": "SELECT COUNT(*) - COUNT(estoque) FROM petiscos;",
        "opts": [
          "1",
          "0",
          "8",
          "NULL"
        ],
        "a": 0,
        "exp": "COUNT(*) conta 8 linhas; COUNT(estoque) ignora o único estoque NULL e dá 7."
      },
      {
        "t": "mc",
        "q": "Por que `WHERE id NOT IN (SELECT gerente_id FROM funcionarios)` volta vazio?",
        "opts": [
          "A subconsulta traz um NULL, e `id <> NULL` é desconhecido",
          "NOT IN não aceita subconsultas que devolvem muitas linhas",
          "Falta DISTINCT na subconsulta, que repete gerentes",
          "Todo funcionário gerencia alguém, então não sobra ninguém"
        ],
        "a": 0,
        "exp": "`NOT IN` equivale a uma cadeia de `<>` ligada por `AND`. Com um NULL na lista (o `gerente_id` da CEO), essa cadeia nunca é verdadeira, e o `WHERE` descarta todas as linhas. `NOT EXISTS`, ou filtrar `gerente_id IS NOT NULL`, resolve."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "O estoquista quer revisar todos os petiscos que **não** têm mais de 10 unidades, inclusive os que estão com estoque desconhecido. Mostre `nome` e `estoque`.",
        "sol": "SELECT nome, estoque FROM petiscos WHERE estoque <= 10 OR estoque IS NULL",
        "alt": [
          "SELECT nome, estoque FROM petiscos WHERE NOT (estoque > 10) OR estoque IS NULL",
          "SELECT nome, estoque FROM petiscos WHERE COALESCE(estoque, 0) <= 10"
        ],
        "hint": "O petisco com estoque NULL precisa aparecer. NOT (estoque > 10) traz ele?",
        "exp": "`WHERE NOT (estoque > 10)` deixaria de fora o Petisco Dental: para ele a condição é desconhecida, e o `NOT` de desconhecido continua desconhecido. Quando o NULL precisa entrar, peça explicitamente com `OR estoque IS NULL` (ou `COALESCE(estoque, 0) <= 10`, se a regra for tratar desconhecido como zero)."
      }
    ]
  },
  {
    id: "tut-tipos-sqlite",
    cat: "Fundamentos",
    title: "Tipos de dados e afinidade no SQLite",
    level: 2,
    mins: 10,
    summary: "O SQLite é flexível com tipos. Entenda afinidade, STRICT, divisão inteira, datas como texto e o que muda nos outros bancos.",
    md: `Em PostgreSQL, SQL Server, MySQL e Oracle, o tipo de uma coluna é uma regra rígida: se a coluna é \`INTEGER\`, só entra inteiro. O SQLite funciona de outro jeito: **o tipo pertence ao valor, não à coluna**. A coluna tem apenas uma *preferência*, chamada **afinidade**. Entender isso evita surpresas e ajuda a escrever SQL portável.

### As cinco classes de armazenamento

Todo valor no SQLite é de uma destas classes:

| Classe | O que guarda |
|---|---|
| \`NULL\` | ausência de valor |
| \`INTEGER\` | inteiro com sinal, até 8 bytes |
| \`REAL\` | ponto flutuante de 8 bytes |
| \`TEXT\` | texto (UTF-8 ou UTF-16) |
| \`BLOB\` | bytes crus, exatamente como foram gravados |

A função \`typeof()\` revela a classe de cada valor:

\`\`\`sql:gatos
SELECT typeof(42), typeof(4.2), typeof('42'), typeof(NULL), typeof(x'CAFE');
\`\`\`

### Afinidade: a preferência da coluna

Quando você declara \`peso_kg REAL\`, a coluna ganha afinidade \`REAL\`, e o SQLite tenta converter o que entrar para esse tipo. As cinco afinidades são \`TEXT\`, \`NUMERIC\`, \`INTEGER\`, \`REAL\` e \`BLOB\`. Elas são deduzidas do nome que você escreveu, por regras simples:

1. Se o nome contém \`INT\` → afinidade INTEGER (por isso \`BIGINT\` e \`TINYINT\` viram INTEGER).
2. Se contém \`CHAR\`, \`CLOB\` ou \`TEXT\` → TEXT (\`VARCHAR(50)\` vira TEXT; o 50 é ignorado).
3. Se contém \`BLOB\` ou nenhum tipo foi declarado → BLOB.
4. Se contém \`REAL\`, \`FLOA\` ou \`DOUB\` → REAL.
5. Caso contrário → NUMERIC (é o caso de \`DATE\`, \`DECIMAL\`, \`BOOLEAN\`).

Consequência: \`VARCHAR(10)\` não limita o tamanho do texto no SQLite. Se você precisa desse limite, use um \`CHECK (length(coluna) <= 10)\`.

### Comparar texto não é comparar número

Texto é comparado caractere a caractere. Por isso \`'10' < '9'\` é verdadeiro: o caractere \`1\` vem antes do \`9\`.

\`\`\`sql:gatos
SELECT '10' < '9'  AS como_texto,
        10  <  9   AS como_numero,
       CAST('10' AS INTEGER) < CAST('9' AS INTEGER) AS convertido;
\`\`\`

Esse problema aparece quando números foram importados como texto (de um CSV, por exemplo). A ordenação fica "1, 10, 100, 2, 20...". Corrija convertendo com \`CAST\` ou, melhor, gravando com o tipo certo.

### Divisão inteira: a pegadinha clássica

Quando os dois lados de uma divisão são inteiros, o SQLite faz **divisão inteira** e descarta a parte fracionária. PostgreSQL e SQL Server fazem o mesmo. MySQL e Oracle devolvem decimal.

\`\`\`sql:gatos
SELECT 7 / 2      AS inteira,
       7 / 2.0    AS decimal,
       7 * 1.0 / 2 AS truque,
       CAST(7 AS REAL) / 2 AS com_cast;
\`\`\`

Em taxas e percentuais, isso dá zero onde você esperava 0,76. Exemplo: proporção de gatos castrados.

\`\`\`sql:gatos
SELECT SUM(castrado) / COUNT(*)         AS errado,
       ROUND(100.0 * SUM(castrado) / COUNT(*), 1) AS pct_castrados
FROM gatos;
\`\`\`

> Multiplicar por \`100.0\` (com ponto) logo no começo é o jeito mais curto de fugir da divisão inteira. A Frida dividiria a ração por inteiro também: tudo pra ela.

### Booleanos são 0 e 1

O SQLite não tem tipo booleano. \`TRUE\` e \`FALSE\` existem como palavras-chave (desde a versão 3.23), mas valem 1 e 0. A coluna \`gatos.castrado\` usa exatamente isso. Uma vantagem: \`SUM(castrado)\` conta os verdadeiros.

Nos outros bancos: PostgreSQL tem \`BOOLEAN\` de verdade; MySQL aceita \`BOOLEAN\` como apelido de \`TINYINT(1)\`; SQL Server usa \`BIT\`; o Oracle ganhou \`BOOLEAN\` em SQL a partir da versão 23ai (antes, usava-se \`NUMBER(1)\` ou \`CHAR(1)\`).

### Datas são texto, número ou ambos

O SQLite não tem tipo de data. Datas costumam ser guardadas como **texto ISO 8601** (\`'2021-06-14'\`, \`'2025-01-04 12:22:00'\`), e as funções \`date()\`, \`datetime()\`, \`strftime()\` e \`julianday()\` sabem ler esse formato. A grande vantagem do ISO: ordenar o texto ordena as datas corretamente.

\`\`\`sql:gatos
SELECT nome, nascimento, typeof(nascimento) AS classe
FROM gatos
ORDER BY nascimento
LIMIT 3;
\`\`\`

Se alguém gravar \`'14/06/2021'\`, a ordenação e as funções de data quebram. Padronize em ISO.

### Tabelas STRICT

Desde a versão 3.37, você pode criar tabelas \`STRICT\`, que se comportam como os outros bancos: o valor precisa ser do tipo declarado (permitidos: \`INT\`, \`INTEGER\`, \`REAL\`, \`TEXT\`, \`BLOB\`, \`ANY\`).

\`\`\`sql
CREATE TABLE medidas (
  id    INTEGER PRIMARY KEY,
  peso  REAL NOT NULL,
  obs   TEXT
) STRICT;

INSERT INTO medidas (peso) VALUES ('pesado');  -- erro em tabela STRICT
\`\`\`

### Dinheiro e ponto flutuante

\`REAL\` é binário e não representa exatamente valores como 0,1. Para somas de dinheiro, prefira guardar **centavos como INTEGER** ou, nos outros bancos, usar \`DECIMAL\`/\`NUMERIC\` (que o SQLite não implementa como decimal exato). Arredonde na exibição com \`ROUND(valor, 2)\`.

\`\`\`sql:gatos
SELECT 0.1 + 0.2 = 0.3 AS igual, ROUND(0.1 + 0.2, 2) = 0.3 AS arredondado;
\`\`\`

### Resumo

- No SQLite o tipo é do valor; a coluna tem afinidade.
- \`typeof()\` mostra a classe real; \`CAST\` converte.
- Inteiro dividido por inteiro dá inteiro: use \`1.0 *\`.
- Datas em texto ISO ordenam bem e funcionam com as funções de data.
- \`STRICT\` deixa o SQLite rígido como os outros bancos.`,
    quiz: [
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado de `SELECT 9 / 4;` no SQLite?",
        "code": "SELECT 9 / 4;",
        "opts": [
          "2",
          "2.25",
          "2.0",
          "3"
        ],
        "a": 0,
        "exp": "Dois inteiros produzem divisão inteira, que descarta a fração. Use `9 / 4.0` para obter 2.25."
      },
      {
        "t": "mc",
        "q": "No SQLite, você cria `codigo VARCHAR(5)` e insere `'ABCDEFGH'`. O que acontece?",
        "opts": [
          "Grava o texto inteiro: o tamanho é ignorado",
          "Dá erro: o texto passa de 5 caracteres",
          "O texto é cortado para 'ABCDE'",
          "O valor é trocado por NULL"
        ],
        "a": 0,
        "exp": "`VARCHAR(5)` só dá à coluna afinidade TEXT; o SQLite não impõe tamanho. Se a regra importa, use `CHECK (length(codigo) <= 5)`. Em PostgreSQL, MySQL (modo estrito) e SQL Server, o mesmo INSERT daria erro: um bom motivo para validar dados antes de migrar."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Os valores foram importados de um CSV como texto. Qual é o resultado?",
        "code": "SELECT MAX(v) FROM (SELECT '9' AS v UNION ALL SELECT '10');",
        "opts": [
          "9",
          "10",
          "19",
          "Dá erro"
        ],
        "a": 0,
        "exp": "Como texto, a comparação é caractere a caractere: '9' > '1', então '9' é o 'maior'. É o mesmo motivo de uma lista ordenada virar 1, 10, 100, 2... Converta com `CAST(v AS INTEGER)` ou grave com o tipo certo."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "A clínica quer saber, para cada `veterinario`, que percentual das consultas custou **mais de R$ 200**. Mostre `veterinario` e `pct_caras` (1 casa decimal).",
        "sol": "SELECT veterinario, ROUND(100.0 * SUM(CASE WHEN valor > 200 THEN 1 ELSE 0 END) / COUNT(*), 1) FROM consultas GROUP BY veterinario",
        "alt": [
          "SELECT veterinario, ROUND(AVG(valor > 200) * 100, 1) FROM consultas GROUP BY veterinario"
        ],
        "hint": "Conte as caras com SUM(CASE ...) e comece a conta com 100.0.",
        "exp": "A soma do `CASE` conta as consultas caras e `COUNT(*)` conta todas. O `100.0` no começo força a conta decimal; com `100 *` no fim, `SUM(...) / COUNT(*)` seria divisão inteira e daria 0 para todo mundo."
      }
    ]
  },
  {
    id: "tut-chaves",
    cat: "Fundamentos",
    title: "Chaves primárias, estrangeiras e integridade",
    level: 2,
    mins: 10,
    summary: "Como o banco garante que cada linha é única e que nenhuma referência aponta para o vazio.",
    md: `Integridade é o que separa um banco de dados de uma planilha compartilhada. Chaves e restrições fazem o **próprio banco** recusar dados inválidos, não importa qual aplicação, script ou pessoa esteja escrevendo.

### Chave primária: identidade da linha

A chave primária (\`PRIMARY KEY\`) garante duas coisas: o valor é **único** e (na maioria dos bancos) **não nulo**. Ela é o "RG" da linha.

- **Chave substituta** (*surrogate*): um número sem significado, como \`gatos.id\`. É estável e curta.
- **Chave natural**: um dado do mundo real, como CPF ou código de barras. Tem significado, mas pode mudar ou ter exceções.
- **Chave composta**: formada por mais de uma coluna. Em \`itens_pedido\`, a chave é \`(pedido_id, produto_id)\`: o mesmo produto não aparece duas vezes no mesmo pedido.

Substituta ou natural não é uma regra, é uma escolha: muitos sistemas preferem o id sem significado porque nomes, telefones e até documentos mudam ou são corrigidos, mas uma chave natural estável (a sigla de um país, por exemplo) também serve.

Os nomes formais ajudam a conversar sobre isso. Uma **superchave** é qualquer conjunto de colunas que identifica a linha. Uma **chave candidata** é uma superchave mínima: tirando qualquer coluna dela, a unicidade se perde. A **chave primária** é a candidata escolhida; as outras candidatas são **chaves alternativas** e ganham \`UNIQUE\`. E chave é regra do negócio, não coincidência dos dados: os dados podem mostrar que uma candidata falhou (achando uma repetição), mas nunca provar que ela vale para sempre.

\`\`\`sql:loja
SELECT pedido_id, produto_id, quantidade, preco_unit
FROM itens_pedido
WHERE pedido_id = 1;
\`\`\`

No SQLite, uma coluna \`INTEGER PRIMARY KEY\` vira apelido do \`rowid\` interno, e o banco gera o valor sozinho quando você não informa. Outros bancos usam \`GENERATED ... AS IDENTITY\` (PostgreSQL, Oracle 12c+), \`AUTO_INCREMENT\` (MySQL), \`IDENTITY(1,1)\` (SQL Server) ou sequências.

> Detalhe do SQLite: por um defeito histórico, numa tabela comum (sem \`STRICT\` nem \`WITHOUT ROWID\`), chaves primárias que não sejam \`INTEGER PRIMARY KEY\` aceitam NULL, a menos que você declare \`NOT NULL\`. Declare sempre.

### Chave estrangeira: referências que não quebram

Uma chave estrangeira diz: "o valor desta coluna precisa existir naquela outra tabela". \`pedidos.cliente_id REFERENCES clientes(id)\` impede pedidos de clientes inexistentes.

\`\`\`sql:loja
SELECT p.id AS pedido, p.data_pedido, c.nome
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
ORDER BY p.id
LIMIT 5;
\`\`\`

Ela também protege a outra ponta: por padrão, o banco recusa apagar um cliente que tem pedidos (no SQLite, só com a verificação ligada, como você verá logo abaixo). Você pode mudar esse comportamento com ações referenciais:

| Ação | Ao apagar o pai... |
|---|---|
| \`NO ACTION\` | recusa a exclusão (o padrão), verificando no fim do comando |
| \`RESTRICT\` | recusa a exclusão na hora |
| \`CASCADE\` | apaga também os filhos |
| \`SET NULL\` | coloca NULL na coluna dos filhos |
| \`SET DEFAULT\` | coloca o valor padrão |

\`NO ACTION\` e \`RESTRICT\` parecem iguais, mas não são sinônimos: o \`RESTRICT\` recusa imediatamente, enquanto o \`NO ACTION\` só confere no fim do comando (e, numa restrição \`DEFERRABLE\`, pode esperar até o \`COMMIT\`). Na maioria dos casos o efeito é o mesmo; a diferença aparece quando o próprio comando, ou a transação, conserta a referência antes da verificação. (No MySQL/InnoDB, os dois são sinônimos e verificam na hora; o SQL Server só tem \`NO ACTION\`.)

\`\`\`sql
CREATE TABLE itens (
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  ...
);
\`\`\`

Use \`CASCADE\` com parcimônia: um \`DELETE\` inocente pode levar milhares de linhas junto.

### Atenção: no SQLite as FKs vêm desligadas

Por compatibilidade, o SQLite **não verifica chaves estrangeiras** a menos que cada conexão rode \`PRAGMA foreign_keys = ON;\`. Os bancos de exemplo deste app declaram as referências, mas a verificação está desligada:

\`\`\`sql:gatos
PRAGMA foreign_keys;
\`\`\`

Em PostgreSQL, MySQL (InnoDB), SQL Server e Oracle, as FKs são verificadas por padrão. Em aplicações reais com SQLite, ligue o pragma ao abrir a conexão.

### Encontrando órfãos

Quando as FKs não são verificadas (ou os dados vieram de fora), vale procurar **órfãos**: filhos cujo pai não existe. O padrão é um \`LEFT JOIN\` filtrando o lado direito nulo:

\`\`\`sql:loja
SELECT i.pedido_id, i.produto_id
FROM itens_pedido i
LEFT JOIN produtos p ON p.id = i.produto_id
WHERE p.id IS NULL;
\`\`\`

Resultado vazio aqui é ótimo: nenhum item aponta para produto inexistente.

### UNIQUE, NOT NULL, CHECK e DEFAULT

- \`UNIQUE\` permite valores únicos fora da chave primária, como \`clientes.email\`. Em quase todos os bancos, vários NULLs são permitidos numa coluna \`UNIQUE\` (o SQL Server é a exceção: permite um NULL só, a não ser que você use um índice filtrado).
- \`NOT NULL\` torna a coluna obrigatória.
- \`CHECK\` valida uma regra: \`pedidos.status\` só aceita os cinco valores da lista; \`produtos.preco >= 0\`.
- \`DEFAULT\` define o valor quando nada é informado, como \`frete REAL NOT NULL DEFAULT 0\`.

Você pode ver as definições de uma tabela no catálogo do SQLite:

\`\`\`sql:loja
SELECT sql FROM sqlite_schema WHERE name = 'pedidos';
\`\`\`

Nos outros bancos o catálogo é diferente: \`information_schema\` (padrão, existe em PostgreSQL, MySQL e SQL Server), \`pg_catalog\` no PostgreSQL, \`sys.*\` no SQL Server e \`USER_CONSTRAINTS\`/\`ALL_TAB_COLUMNS\` no Oracle.

### Integridade como documentação

Restrições também documentam o modelo. Quem lê \`REFERENCES clientes(id)\` entende na hora como as tabelas se ligam, e ferramentas de diagrama geram o desenho a partir disso. Um banco sem chaves estrangeiras obriga todo mundo a adivinhar.

### Resumo

- PK: única e não nula; escolha uma chave estável (muitas vezes, uma substituta).
- FK: o valor precisa existir no pai; escolha a ação ao apagar.
- No SQLite, ligue \`PRAGMA foreign_keys = ON\`.
- Procure órfãos com \`LEFT JOIN ... WHERE pai.id IS NULL\`.
- \`UNIQUE\`, \`CHECK\`, \`NOT NULL\` e \`DEFAULT\` deixam o banco guardar suas regras.`,
    quiz: [
      {
        "t": "mc",
        "db": "loja",
        "show": ["SELECT pedido_id, produto_id, quantidade, preco_unit FROM itens_pedido WHERE pedido_id = 1"],
        "q": "`itens_pedido` tem chave primária `(pedido_id, produto_id)`. Veja os itens do pedido 1. O que acontece com `INSERT INTO itens_pedido VALUES (1, 37, 5, 36.97)`?",
        "opts": [
          "Erro de restrição: o par (1, 37) já existe",
          "Entra como uma segunda linha do mesmo produto",
          "Substitui a quantidade antiga por 5",
          "Entra, porque produto_id sozinho pode repetir"
        ],
        "a": 0,
        "exp": "A chave composta garante que o **par** não se repete: o mesmo produto não aparece duas vezes no mesmo pedido. Para somar à quantidade existente, seria um `UPDATE` ou um upsert (`ON CONFLICT ... DO UPDATE`). Cada coluna sozinha pode repetir: o produto 37 pode estar em vários pedidos."
      },
      {
        "t": "mc",
        "q": "O que `ON DELETE CASCADE` faz numa chave estrangeira?",
        "opts": [
          "Apaga os filhos quando o pai é apagado",
          "Impede apagar o pai",
          "Coloca NULL nos filhos",
          "Apaga o pai quando o último filho some"
        ],
        "a": 0,
        "exp": "CASCADE propaga a exclusão do pai para as linhas que o referenciam."
      },
      {
        "t": "mc",
        "q": "Num app com SQLite, alguém apaga um cliente que tem pedidos e o `DELETE` funciona sem erro, deixando pedidos órfãos, embora `pedidos.cliente_id` tenha `REFERENCES clientes(id)`. Causa mais provável?",
        "opts": [
          "A conexão não ligou `PRAGMA foreign_keys = ON`",
          "Faltou declarar ON DELETE CASCADE",
          "O SQLite não suporta chaves estrangeiras",
          "O cliente não tinha chave primária"
        ],
        "a": 0,
        "exp": "No SQLite, as chaves estrangeiras são declaradas mas só verificadas quando cada conexão liga o pragma. Sem `CASCADE`, com a verificação ligada, o `DELETE` seria recusado. Os outros bancos verificam por padrão."
      },
      {
        "t": "query",
        "db": "rh",
        "q": "Liste `id` e `nome` dos departamentos que não têm **nenhum projeto** em `projetos`.",
        "sol": "SELECT d.id, d.nome FROM departamentos d LEFT JOIN projetos p ON p.departamento_id = d.id WHERE p.id IS NULL",
        "alt": [
          "SELECT id, nome FROM departamentos d WHERE NOT EXISTS (SELECT 1 FROM projetos p WHERE p.departamento_id = d.id)"
        ],
        "hint": "Parta de departamentos e procure quem ficou sem par em projetos.",
        "exp": "É a mesma técnica de procurar órfãos, só que do lado do pai: o `LEFT JOIN` mantém todos os departamentos, e os sem par ficam com as colunas de `projetos` em NULL. `NOT EXISTS` faz o mesmo e evita a armadilha do `NOT IN` com NULL."
      }
    ]
  },
  {
    id: "tut-joins",
    cat: "Consultas",
    title: "Guia visual de JOINs",
    level: 2,
    mins: 13,
    summary: "INNER, LEFT, RIGHT, FULL, CROSS e self join, com o efeito de cada um nas linhas e a armadilha das linhas duplicadas.",
    md: `O \`JOIN\` combina linhas de duas tabelas segundo uma condição. Todo tipo de JOIN responde à mesma pergunta: **o que fazer com as linhas que não encontram par?** Guarde essa pergunta e o resto fica fácil.

### O cenário

No banco \`gatos\`, 23 gatos têm tutor e 2 são de rua (\`tutor_id\` NULL). Vamos usar esse detalhe para ver a diferença entre os tipos.

\`\`\`sql:gatos
SELECT COUNT(*) AS total, COUNT(tutor_id) AS com_tutor
FROM gatos;
\`\`\`

### O modelo certo: combinações filtradas

Muita gente aprende JOIN com diagramas de Venn (dois círculos que se cruzam). Esse desenho engana: Venn serve para operações de **conjunto** entre tabelas com as mesmas colunas (\`UNION\`, \`INTERSECT\`, \`EXCEPT\`). Um JOIN é outra coisa: ele forma **todas as combinações** de uma linha de A com uma linha de B (o produto cartesiano) e fica só com as combinações em que o \`ON\` é verdadeiro.

Veja isso com 3 gatos e 2 tutores. A coluna \`on_ok\` mostra o valor da condição \`g.tutor_id = t.id\` em cada combinação:

\`\`\`sql:gatos
SELECT g.nome AS gato, g.tutor_id, t.id AS id_tutor, t.nome AS tutor,
       g.tutor_id = t.id AS on_ok
FROM gatos g
CROSS JOIN tutores t
WHERE g.id <= 3 AND t.id <= 2
ORDER BY g.id, t.id;
\`\`\`

São 3 × 2 = 6 combinações. O \`INNER JOIN\` fica com as 2 em que \`on_ok\` é 1 (Frida com Guilherme e Giovana, Tom com Bruno Lima). A Mia não encontrou par nesse recorte: o INNER a descarta, e o LEFT a manteria com NULL no lado do tutor.

Pensar em combinações explica o que o Venn não mostra: uma linha pode aparecer **várias vezes**. Guilherme e Giovana têm 3 gatos, então aparecem em 3 linhas do JOIN. É daí que vem a "explosão de linhas" que você verá no fim deste guia.

### INNER JOIN: só quem tem par

O \`INNER JOIN\` (ou só \`JOIN\`) devolve apenas as combinações em que a condição é verdadeira. Gato sem tutor some; tutor sem gato também.

\`\`\`sql:gatos
SELECT g.nome AS gato, t.nome AS tutor
FROM gatos g
INNER JOIN tutores t ON t.id = g.tutor_id
ORDER BY g.nome;
\`\`\`

Resultado: 23 linhas. O Zeca e o Fumaça, gatos de rua, ficaram de fora.

### LEFT JOIN: todos da esquerda

O \`LEFT JOIN\` faz o mesmo que o INNER e depois devolve também cada linha da esquerda que **não** encontrou nenhum par, completando as colunas da direita com NULL.

\`\`\`sql:gatos
SELECT g.nome AS gato, COALESCE(t.nome, '(de rua)') AS tutor
FROM gatos g
LEFT JOIN tutores t ON t.id = g.tutor_id
ORDER BY t.nome NULLS FIRST, g.nome;
\`\`\`

Agora são 25 linhas. Esse é o JOIN que você mais vai usar em relatórios: "todos os clientes, com ou sem pedido".

### O padrão anti-join

Combinando \`LEFT JOIN\` com \`WHERE direita.chave IS NULL\`, você encontra quem **não** tem par. Quais departamentos não têm ninguém?

\`\`\`sql:rh
SELECT d.nome
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
WHERE f.id IS NULL;
\`\`\`

### A armadilha: filtro no WHERE x filtro no ON

Num \`LEFT JOIN\`, uma condição sobre a tabela da direita muda de sentido conforme o lugar:

- No \`ON\`: decide **quais linhas da direita servem de par**. As da esquerda continuam todas.
- No \`WHERE\`: filtra o resultado final e elimina as linhas com NULL, transformando o LEFT num INNER disfarçado.

\`\`\`sql:loja
SELECT c.nome, COUNT(p.id) AS pedidos_cancelados
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'cancelado'
GROUP BY c.id
ORDER BY c.nome
LIMIT 8;
\`\`\`

Repare que os clientes sem nenhum pedido cancelado aparecem com zero. Se \`p.status = 'cancelado'\` fosse para o \`WHERE\`, eles sumiriam do resultado.

### RIGHT e FULL JOIN

- \`RIGHT JOIN\` é o espelho do LEFT: mantém todas as linhas da direita. Quase sempre dá para reescrever como LEFT trocando a ordem das tabelas, e é o que a maioria das equipes prefere.
- \`FULL [OUTER] JOIN\` devolve os pares e também as linhas **dos dois lados** que ficaram sem par, completando com NULL onde falta.

\`\`\`sql:rh
SELECT d.nome AS departamento, f.nome AS funcionario
FROM funcionarios f
FULL OUTER JOIN departamentos d ON d.id = f.departamento_id
WHERE f.id IS NULL OR d.id IS NULL;
\`\`\`

O SQLite suporta \`RIGHT\` e \`FULL JOIN\` desde a versão 3.39. O **MySQL não tem FULL JOIN**. Lá se simula com o LEFT JOIN inteiro mais **só** as linhas da direita que ficaram sem par, unidos com \`UNION ALL\` (abaixo, o FULL JOIN completo, sem o filtro de sobras do exemplo anterior):

\`\`\`sql:rh
SELECT d.nome AS departamento, f.nome AS funcionario
FROM funcionarios f
LEFT JOIN departamentos d ON d.id = f.departamento_id
UNION ALL
SELECT d.nome, f.nome
FROM departamentos d
LEFT JOIN funcionarios f ON f.departamento_id = d.id
WHERE f.id IS NULL;
\`\`\`

Não use \`UNION\` (sem ALL) para isso. Ele remove **todas** as linhas repetidas, inclusive as que o FULL JOIN devolveria de propósito: dois funcionários com o mesmo nome no mesmo departamento virariam uma linha só. O SQL trabalha com multiconjuntos (linhas podem se repetir), e o \`UNION\` é uma união de conjuntos.

### CROSS JOIN: todas as combinações

O \`CROSS JOIN\` gera o produto cartesiano: cada linha de A com cada linha de B. Útil para montar grades (todos os meses × todas as categorias) antes de um LEFT JOIN com os fatos.

\`\`\`sql:loja
SELECT c.nome AS categoria, s.status
FROM categorias c
CROSS JOIN (SELECT DISTINCT status FROM pedidos) s
ORDER BY c.nome, s.status
LIMIT 10;
\`\`\`

São 8 categorias × 5 status = 40 linhas (o \`LIMIT 10\` mostra só as primeiras). Esquecer a condição de um JOIN produz exatamente isso, sem querer.

### Self join: a tabela com ela mesma

Quando uma tabela referencia a si mesma, você a junta consigo usando dois apelidos. Em \`rh\`, \`gerente_id\` aponta para outro funcionário:

\`\`\`sql:rh
SELECT f.nome AS funcionario, g.nome AS gerente
FROM funcionarios f
LEFT JOIN funcionarios g ON g.id = f.gerente_id
ORDER BY g.nome NULLS FIRST, f.nome;
\`\`\`

### Cuidado: JOIN que multiplica linhas

Um JOIN de um para muitos **repete** a linha do lado "um" para cada par. Se você soma uma coluna desse lado depois do JOIN, a soma infla:

\`\`\`sql:loja
SELECT
  (SELECT ROUND(SUM(frete), 2) FROM pedidos) AS frete_correto,
  (SELECT ROUND(SUM(p.frete), 2)
     FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id) AS frete_inflado;
\`\`\`

O frete foi somado uma vez por item, não por pedido. Para evitar, agregue cada tabela **no próprio nível** antes de juntar (numa CTE ou subconsulta) e só depois faça o JOIN.

> Antes de confiar num total, compare \`COUNT(*)\` antes e depois do JOIN. Se o número cresceu e você não esperava, a Frida já derrubou um vaso por aí.

### Resumo

| JOIN | Mantém |
|---|---|
| \`CROSS\` | todas as combinações (o ponto de partida) |
| \`INNER\` | só as combinações em que o ON é verdadeiro |
| \`LEFT\` | os pares + as linhas da esquerda sem par |
| \`RIGHT\` | os pares + as linhas da direita sem par |
| \`FULL\` | os pares + as linhas sem par dos dois lados |`,
    quiz: [
      {
        "t": "predict",
        "db": "gatos",
        "q": "Quantas linhas esta consulta devolve?",
        "show": ["SELECT COUNT(*) AS gatos, COUNT(tutor_id) AS com_tutor FROM gatos"],
        "code": "SELECT g.nome FROM gatos g LEFT JOIN tutores t ON t.id = g.tutor_id;",
        "opts": [
          "25",
          "23",
          "12",
          "2"
        ],
        "a": 0,
        "exp": "O LEFT JOIN mantém todos os 25 gatos, inclusive os 2 de rua (com colunas de tutor em NULL)."
      },
      {
        "t": "mc",
        "q": "Num LEFT JOIN, você coloca `WHERE p.status = 'cancelado'` (p é a tabela da direita). O que acontece com as linhas sem par?",
        "opts": [
          "Somem: NULL = 'cancelado' não é verdadeiro",
          "Continuam, com as colunas de p em NULL",
          "Viram zero nas colunas de p",
          "O banco dá erro de tipo"
        ],
        "a": 0,
        "exp": "O WHERE roda depois do JOIN e descarta as linhas com NULL. Para manter todos, ponha a condição no ON."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "Veja quantas linhas cada tabela tem. Quantas linhas esta consulta devolve?",
        "show": ["SELECT (SELECT COUNT(*) FROM pedidos) AS pedidos, (SELECT COUNT(*) FROM itens_pedido) AS itens"],
        "code": "SELECT p.id, p.frete\nFROM pedidos p\nJOIN itens_pedido i ON i.pedido_id = p.id;",
        "opts": [
          "293",
          "120",
          "40",
          "413"
        ],
        "a": 0,
        "exp": "O JOIN de um para muitos repete cada pedido uma vez por item: são 293 itens, então 293 linhas. É por isso que `SUM(p.frete)` depois desse JOIN sai inflado. Compare `COUNT(*)` antes e depois de juntar sempre que for somar."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "Liste **todos** os gatos com a quantidade de consultas que cada um fez **em 2025** (0 para quem não fez). Colunas: `nome` e `consultas_2025`.",
        "sol": "SELECT g.nome, COUNT(c.id) FROM gatos g LEFT JOIN consultas c ON c.gato_id = g.id AND c.data >= '2025-01-01' AND c.data < '2026-01-01' GROUP BY g.id, g.nome",
        "alt": [
          "SELECT g.nome, (SELECT COUNT(*) FROM consultas c WHERE c.gato_id = g.id AND c.data BETWEEN '2025-01-01' AND '2025-12-31') FROM gatos g"
        ],
        "hint": "LEFT JOIN com a condição de 2025 no ON, e COUNT de uma coluna da direita.",
        "exp": "O filtro de data é sobre a tabela da direita, então vai no `ON`: ele escolhe quais consultas servem de par, e os gatos sem consulta em 2025 continuam com zero. No `WHERE`, esses gatos sumiriam. E `COUNT(c.id)` conta 0 onde não há par; `COUNT(*)` contaria 1."
      }
    ]
  },
  {
    id: "tut-subconsultas-ctes",
    cat: "Consultas",
    title: "Subconsultas x JOINs x CTEs: quando usar cada um",
    level: 3,
    mins: 12,
    summary: "Três jeitos de combinar consultas. Saiba qual escolher para clareza, correção e desempenho.",
    md: `Muitas perguntas podem ser respondidas de três formas: com **JOIN**, com **subconsulta** ou com **CTE** (\`WITH\`). Elas não são concorrentes; cada uma brilha numa situação.

### Os tipos de subconsulta

1. **Escalar**: devolve um único valor e pode ir onde caberia um número.
2. **De lista**: devolve uma coluna, usada com \`IN\` / \`NOT IN\`.
3. **De tabela** (derivada): vai no \`FROM\` como se fosse uma tabela.
4. **Correlacionada**: referencia a consulta de fora e é (logicamente) avaliada uma vez por linha.

### Subconsulta escalar

Quais gatos pesam mais que a média?

\`\`\`sql:gatos
SELECT nome, peso_kg
FROM gatos
WHERE peso_kg > (SELECT AVG(peso_kg) FROM gatos)
ORDER BY peso_kg DESC;
\`\`\`

Se a subconsulta escalar devolver mais de uma linha, PostgreSQL, MySQL, SQL Server e Oracle dão erro. O SQLite pega silenciosamente a primeira linha, o que pode esconder um bug.

### Subconsulta de lista com IN e EXISTS

Clientes que já pagaram com Pix:

\`\`\`sql:loja
SELECT nome
FROM clientes
WHERE id IN (
  SELECT p.cliente_id
  FROM pedidos p
  JOIN pagamentos pg ON pg.pedido_id = p.id
  WHERE pg.metodo = 'pix'
)
ORDER BY nome
LIMIT 5;
\`\`\`

A mesma pergunta com \`EXISTS\`, que testa se existe pelo menos uma linha:

\`\`\`sql:loja
SELECT c.nome
FROM clientes c
WHERE EXISTS (
  SELECT 1
  FROM pedidos p
  JOIN pagamentos pg ON pg.pedido_id = p.id
  WHERE p.cliente_id = c.id AND pg.metodo = 'pix'
)
ORDER BY c.nome
LIMIT 5;
\`\`\`

Por que não um JOIN direto? Porque um cliente com três pedidos pagos com Pix apareceria **três vezes**. \`IN\` e \`EXISTS\` respondem "sim ou não" por linha e **não duplicam**. Esse tipo de consulta se chama *semi-join*. E, para a negação, prefira \`NOT EXISTS\` a \`NOT IN\` (por causa dos NULLs).

### Subconsulta correlacionada

O funcionário que ganha mais que a média **do próprio departamento**:

\`\`\`sql:rh
SELECT f.nome, f.departamento_id, f.salario
FROM funcionarios f
WHERE f.salario > (
  SELECT AVG(f2.salario)
  FROM funcionarios f2
  WHERE f2.departamento_id = f.departamento_id
)
ORDER BY f.departamento_id, f.salario DESC;
\`\`\`

A subconsulta usa \`f.departamento_id\`, da consulta externa. É expressiva, mas em tabelas enormes pode ser lenta se não houver índice; às vezes uma função de janela resolve melhor (\`AVG(salario) OVER (PARTITION BY departamento_id)\`).

### Tabela derivada e CTE

Quando você precisa **agregar primeiro e juntar depois**, a subconsulta no \`FROM\` resolve. A CTE faz o mesmo com nome e em ordem de leitura:

\`\`\`sql:loja
WITH total_por_pedido AS (
  SELECT pedido_id, SUM(quantidade * preco_unit) AS valor_itens
  FROM itens_pedido
  GROUP BY pedido_id
),
gasto_por_cliente AS (
  SELECT p.cliente_id, ROUND(SUM(t.valor_itens), 2) AS gasto
  FROM pedidos p
  JOIN total_por_pedido t ON t.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY p.cliente_id
)
SELECT c.nome, g.gasto
FROM gasto_por_cliente g
JOIN clientes c ON c.id = g.cliente_id
ORDER BY g.gasto DESC
LIMIT 5;
\`\`\`

Leia de cima para baixo: primeiro o total de cada pedido, depois o gasto de cada cliente, por fim os nomes. Cada passo é testável sozinho (basta trocar o \`SELECT\` final).

> CTE é como deixar a ração separada em potinhos antes de servir. Dá para conferir cada potinho. A Frida confere todos, por segurança.

### Desempenho: mitos e verdades

- Em bancos modernos, um \`IN (subconsulta)\`, um \`EXISTS\` e um JOIN equivalente costumam virar **o mesmo plano**. Escolha pela clareza.
- CTEs: em geral o otimizador incorpora uma CTE simples à consulta, como se fosse uma subconsulta. Mas há bancos (e versões antigas, como o PostgreSQL anterior à 12) que calculam toda CTE à parte, o que pode impedir o uso de índices. Se uma consulta com CTE estiver lenta, olhe o plano; PostgreSQL e SQLite deixam escolher com \`MATERIALIZED\` / \`NOT MATERIALIZED\`.
- Subconsulta correlacionada sem índice na coluna de correlação é a candidata número um a lentidão.

### Guia rápido de escolha

| Situação | Use |
|---|---|
| Precisa de colunas das duas tabelas | JOIN |
| Só quer saber se existe correspondência | EXISTS / IN |
| Quer quem **não** tem correspondência | NOT EXISTS ou LEFT JOIN + IS NULL |
| Comparar com um valor agregado | subconsulta escalar ou janela |
| Várias etapas de transformação | CTEs encadeadas |
| Hierarquias e sequências | CTE recursiva |
| Mesma lógica usada em várias consultas | view |

### Resumo

JOIN traz colunas; EXISTS responde perguntas de sim ou não sem duplicar; CTE organiza raciocínios em etapas. Na dúvida, escreva primeiro da forma mais legível e só otimize depois de olhar o plano de execução.`,
    quiz: [
      {
        "t": "mc",
        "q": "Você quer os clientes que têm pelo menos um pedido, sem repetir clientes. Qual opção é a mais direta?",
        "opts": [
          "WHERE EXISTS (subconsulta correlacionada)",
          "JOIN pedidos sem DISTINCT",
          "CROSS JOIN pedidos",
          "LEFT JOIN pedidos WHERE pedidos.id IS NULL"
        ],
        "a": 0,
        "exp": "EXISTS testa a existência e não multiplica linhas. O JOIN simples repetiria o cliente a cada pedido; o último padrão traz justamente quem não tem pedido."
      },
      {
        "t": "mc",
        "q": "O que caracteriza uma subconsulta correlacionada?",
        "opts": [
          "Ela referencia colunas da consulta externa",
          "Ela fica no FROM, como tabela derivada",
          "Ela usa GROUP BY dentro dos parênteses",
          "Ela devolve uma única linha"
        ],
        "a": 0,
        "exp": "Por usar valores da linha externa, ela é avaliada (logicamente) para cada linha de fora."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "37 clientes já fizeram pedido, e há 120 pedidos. Quantas linhas esta consulta devolve?",
        "code": "SELECT c.id\nFROM clientes c\nWHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);",
        "opts": [
          "37",
          "120",
          "40",
          "3"
        ],
        "a": 0,
        "exp": "`EXISTS` responde sim ou não para cada cliente, então cada um aparece no máximo uma vez: 37. Um `JOIN pedidos` devolveria 120 linhas, uma por pedido. É o *semi-join*: filtrar pela existência sem multiplicar linhas."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "Liste `nome`, `cor` e `peso_kg` dos gatos que pesam mais que a **média da própria cor**.",
        "sol": "SELECT g.nome, g.cor, g.peso_kg FROM gatos g WHERE g.peso_kg > (SELECT AVG(x.peso_kg) FROM gatos x WHERE x.cor = g.cor)",
        "alt": [
          "WITH m AS (SELECT nome, cor, peso_kg, AVG(peso_kg) OVER (PARTITION BY cor) AS media FROM gatos) SELECT nome, cor, peso_kg FROM m WHERE peso_kg > media"
        ],
        "hint": "Dê apelidos diferentes à tabela de fora e à de dentro e ligue as duas pela cor.",
        "exp": "A subconsulta correlacionada usa `g.cor` da linha de fora, então calcula a média da cor de cada gato. Sem apelidos diferentes, `cor = cor` dentro da subconsulta seria sempre verdadeiro e você compararia com a média geral. A janela `AVG(peso_kg) OVER (PARTITION BY cor)` numa CTE é a alternativa."
      }
    ]
  },
  {
    id: "tut-group-by",
    cat: "Consultas",
    title: "Agregações e GROUP BY a fundo",
    level: 2,
    mins: 12,
    summary: "COUNT, SUM, AVG, granularidade, HAVING, agregação condicional e o erro de coluna fora do GROUP BY.",
    md: `Agregar é transformar muitas linhas em poucas: "quantos pedidos por mês", "faturamento por categoria". Dominar o \`GROUP BY\` é dominar a pergunta **"uma linha do resultado representa o quê?"**.

### Funções de agregação

| Função | O que faz |
|---|---|
| \`COUNT(*)\` | conta linhas |
| \`COUNT(col)\` | conta valores não nulos |
| \`COUNT(DISTINCT col)\` | conta valores distintos não nulos |
| \`SUM(col)\` | soma |
| \`AVG(col)\` | média (ignora NULL) |
| \`MIN\` / \`MAX\` | menor e maior |
| \`group_concat\` / \`string_agg\` | junta textos |

Sem \`GROUP BY\`, a tabela inteira vira um grupo só:

\`\`\`sql:loja
SELECT COUNT(*) AS pedidos,
       COUNT(DISTINCT cliente_id) AS clientes,
       ROUND(AVG(frete), 2) AS frete_medio,
       MIN(data_pedido) AS primeiro,
       MAX(data_pedido) AS ultimo
FROM pedidos;
\`\`\`

### GROUP BY define a granularidade

Com \`GROUP BY status\`, cada linha do resultado é **um status**:

\`\`\`sql:loja
SELECT status, COUNT(*) AS pedidos, ROUND(SUM(frete), 2) AS frete_total
FROM pedidos
GROUP BY status
ORDER BY pedidos DESC;
\`\`\`

Agrupar por duas colunas cria um grupo por **combinação**:

\`\`\`sql:loja
SELECT strftime('%Y', data_pedido) AS ano, status, COUNT(*) AS pedidos
FROM pedidos
GROUP BY ano, status
ORDER BY ano, pedidos DESC;
\`\`\`

### A regra de ouro do SELECT agregado

Tudo o que aparece no \`SELECT\` precisa ser **coluna do GROUP BY** ou **estar dentro de uma agregação**. Pense: num grupo de 73 pedidos entregues, qual \`data_pedido\` mostrar? Não há resposta única.

Essa é a regra prática. A regra formal do padrão SQL é: toda coluna fora de agregação precisa ser **funcionalmente dependente** das colunas do GROUP BY, ou seja, determinada por elas. Se você agrupa por \`c.id\`, a chave primária de clientes, cada grupo tem um único \`c.nome\`, e não há ambiguidade.

- PostgreSQL aceita colunas determinadas pela chave primária agrupada (\`GROUP BY c.id\` com \`c.nome\` no SELECT) e recusa as demais com erro.
- MySQL, desde a 5.7.5 (modo \`ONLY_FULL_GROUP_BY\`, ligado por padrão), também detecta dependências funcionais e recusa o resto, a menos que o modo seja desligado.
- SQL Server e Oracle seguem a regra prática: a coluna precisa estar no GROUP BY ou agregada.
- O SQLite **aceita** qualquer coluna e escolhe o valor de uma linha qualquer do grupo. Há uma exceção útil: com um único \`MIN()\` ou \`MAX()\`, as outras colunas vêm da linha que tem o mínimo ou o máximo.

\`\`\`sql:gatos
SELECT cor, nome, MAX(peso_kg) AS peso
FROM gatos
GROUP BY cor
ORDER BY peso DESC;
\`\`\`

Funciona no SQLite, mas não é portável. Em outros bancos, use uma função de janela (\`ROW_NUMBER\`) para pegar "a linha campeã de cada grupo".

### WHERE antes, HAVING depois

- \`WHERE\` filtra **linhas** antes de agrupar.
- \`HAVING\` filtra **grupos** depois de agrupar e pode usar agregações.

Categorias com faturamento acima de R$ 5 mil, contando só pedidos não cancelados:

\`\`\`sql:loja
SELECT c.nome AS categoria,
       ROUND(SUM(i.quantidade * i.preco_unit), 2) AS faturamento
FROM itens_pedido i
JOIN pedidos p    ON p.id = i.pedido_id
JOIN produtos pr  ON pr.id = i.produto_id
JOIN categorias c ON c.id = pr.categoria_id
WHERE p.status <> 'cancelado'
GROUP BY c.nome
HAVING SUM(i.quantidade * i.preco_unit) > 5000
ORDER BY faturamento DESC;
\`\`\`

Sempre que possível, filtre no \`WHERE\`: menos linhas chegam ao agrupamento e a consulta fica mais barata.

### Agregação condicional

Um truque que resolve muita coisa: colocar um \`CASE\` **dentro** da agregação para contar ou somar só parte das linhas, tudo numa única passada.

\`\`\`sql:loja
SELECT strftime('%Y', data_pedido) AS ano,
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pct_cancel
FROM pedidos
GROUP BY ano;
\`\`\`

O padrão SQL tem uma forma mais elegante, \`COUNT(*) FILTER (WHERE status = 'cancelado')\`, aceita por PostgreSQL e SQLite (3.30+). MySQL, SQL Server e Oracle não têm \`FILTER\`; use o \`CASE\`.

> Agregação condicional é o canivete da Frida: um só passeio pela casa e ela já sabe quantos sachês, quantos petiscos e quantos vasos.

### Juntando textos

\`\`\`sql:gatos
SELECT t.nome AS tutor,
       group_concat(g.nome, ', ' ORDER BY g.nome) AS gatos
FROM tutores t
JOIN gatos g ON g.tutor_id = t.id
GROUP BY t.id
ORDER BY t.nome;
\`\`\`

Nos outros bancos: \`STRING_AGG\` (PostgreSQL e SQL Server 2017+), \`GROUP_CONCAT\` (MySQL, com \`SEPARATOR\`), \`LISTAGG\` (Oracle). O SQLite também aceita \`string_agg(x, sep)\` como sinônimo.

### GROUP BY e NULL

Todos os NULLs caem num único grupo. Em \`gatos\`, os dois gatos de rua formam o grupo \`tutor_id = NULL\`. Se isso não fizer sentido no relatório, filtre ou renomeie com \`COALESCE\`.

### Erros comuns

1. \`COUNT(coluna)\` quando queria \`COUNT(*)\` (perde as linhas com NULL).
2. Agregação depois de um JOIN que multiplicou linhas (somas infladas).
3. Média de inteiros esperando decimal: no SQLite \`AVG\` sempre devolve REAL, mas no SQL Server \`AVG\` de uma coluna inteira devolve inteiro (trunca a fração), e no SQLite, no PostgreSQL e no SQL Server \`SUM(inteiro) / COUNT(*)\` é divisão inteira.
4. Filtrar por agregação no \`WHERE\` em vez do \`HAVING\`.`,
    quiz: [
      {
        "t": "mc",
        "q": "Em PostgreSQL, `SELECT status, data_pedido, COUNT(*) FROM pedidos GROUP BY status` dá erro. Por quê?",
        "opts": [
          "data_pedido não está agrupada nem agregada",
          "Falta um HAVING depois do GROUP BY",
          "O COUNT(*) precisa de um alias",
          "status é texto e não pode agrupar"
        ],
        "a": 0,
        "exp": "Cada grupo tem várias datas; o banco não sabe qual mostrar. O SQLite aceitaria pegando uma qualquer, o que não é portável."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Quantas linhas esta consulta devolve?",
        "show": ["SELECT COUNT(DISTINCT tutor_id) AS tutores_diferentes, COUNT(*) - COUNT(tutor_id) AS gatos_sem_tutor FROM gatos"],
        "code": "SELECT tutor_id, COUNT(*) FROM gatos GROUP BY tutor_id;",
        "opts": [
          "13",
          "12",
          "25",
          "11"
        ],
        "a": 0,
        "exp": "São 12 tutores com gatos mais um grupo para os NULLs (os gatos de rua)."
      },
      {
        "t": "fill",
        "q": "Complete a contagem condicional de pedidos cancelados.",
        "code": "SELECT SUM(CASE WHEN status = 'cancelado' THEN 1 ___ 0 END) FROM pedidos;",
        "a": [
          "ELSE"
        ],
        "exp": "Com ELSE 0, cada linha não cancelada soma zero. Sem ELSE, ela viraria NULL: o SUM ignora NULLs, mas, se nenhuma linha fosse cancelada, o resultado seria NULL em vez de 0."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "O atendimento quer revisar os clientes que já cancelaram algum pedido. Para cada cliente com **pelo menos um** pedido cancelado, mostre `cliente_id`, `pedidos` (total de pedidos dele, de qualquer status) e `cancelados`.",
        "sol": "SELECT cliente_id, COUNT(*), SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) FROM pedidos GROUP BY cliente_id HAVING SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) >= 1",
        "alt": [
          "SELECT cliente_id, COUNT(*), SUM(status = 'cancelado') FROM pedidos GROUP BY cliente_id HAVING SUM(status = 'cancelado') > 0"
        ],
        "hint": "Se você filtrar status no WHERE, a coluna pedidos fica errada. Conte os cancelados com SUM(CASE ...).",
        "exp": "O total precisa de todos os pedidos, então o filtro de cancelados não pode ir no `WHERE` (ele zeraria a contagem dos outros status). A agregação condicional conta os cancelados dentro do grupo, e o `HAVING` usa essa mesma conta para escolher os clientes."
      }
    ]
  },
  {
    id: "tut-janelas",
    cat: "Consultas",
    title: "Funções de janela do zero",
    level: 3,
    mins: 15,
    summary: "OVER, PARTITION BY, ROW_NUMBER, RANK, LAG, LEAD, totais acumulados e médias móveis, sem perder as linhas.",
    md: `Funções de janela (*window functions*) fazem cálculos **sobre um conjunto de linhas relacionadas à linha atual**, sem juntar as linhas num grupo. Você mantém o detalhe e ganha o contexto: o salário de cada pessoa **e** a média do departamento, lado a lado.

### A diferença para o GROUP BY

\`\`\`sql:rh
SELECT nome, departamento_id, salario,
       ROUND(AVG(salario) OVER (PARTITION BY departamento_id), 2) AS media_depto
FROM funcionarios
ORDER BY departamento_id, salario DESC;
\`\`\`

Com \`GROUP BY departamento_id\` você teria uma linha por departamento. Com \`OVER (PARTITION BY ...)\`, cada funcionário continua na sua linha e recebe a média do grupo dele.

### Anatomia do OVER

\`\`\`sql
funcao(...) OVER (
  PARTITION BY ...   -- divide em grupos (opcional)
  ORDER BY ...       -- ordena dentro de cada grupo (opcional)
  ROWS BETWEEN ...   -- define o quadro (opcional)
)
\`\`\`

- Sem \`PARTITION BY\`, a janela é o resultado inteiro.
- Sem \`ORDER BY\`, as agregações olham a partição toda.
- **Com** \`ORDER BY\`, o quadro padrão (*frame*) vira "do início da partição até a linha atual" (incluindo empates), e por isso \`SUM(...) OVER (ORDER BY ...)\` vira um total acumulado.

### Numerando: ROW_NUMBER, RANK e DENSE_RANK

\`\`\`sql:rh
SELECT nome, salario,
       ROW_NUMBER() OVER (ORDER BY salario) AS row_num,
       RANK()       OVER (ORDER BY salario) AS rnk,
       DENSE_RANK() OVER (ORDER BY salario) AS dense
FROM funcionarios
ORDER BY salario, nome
LIMIT 6;
\`\`\`

Repare nos dois salários de 2.400 (a dupla de estagiários): \`ROW_NUMBER\` dá 1 e 2, \`RANK\` dá 1 aos dois e salta para 3, e \`DENSE_RANK\` dá 1 aos dois e segue com 2.

- \`ROW_NUMBER\`: 1, 2, 3... sempre únicos (empates desempatados arbitrariamente; acrescente colunas no ORDER BY para ficar determinístico).
- \`RANK\`: empates recebem o mesmo número e pulam os seguintes (1, 2, 2, 4).
- \`DENSE_RANK\`: empates recebem o mesmo número sem pular (1, 2, 2, 3).

### Top-N por grupo

O uso mais pedido em entrevista: os maiores salários de cada departamento. Calcule a posição numa CTE e filtre fora (janelas não podem ir no \`WHERE\`, porque são calculadas depois dele):

\`\`\`sql:rh
WITH ranking AS (
  SELECT d.nome AS depto, f.nome, f.salario,
         ROW_NUMBER() OVER (PARTITION BY f.departamento_id ORDER BY f.salario DESC) AS pos
  FROM funcionarios f
  JOIN departamentos d ON d.id = f.departamento_id
)
SELECT depto, nome, salario
FROM ranking
WHERE pos <= 2
ORDER BY depto, pos;
\`\`\`

> Algumas plataformas, como o Snowflake, aceitam \`QUALIFY\` para filtrar janelas direto. O SQLite, o PostgreSQL e o SQL Server não; use a CTE.

### Olhando para trás e para a frente: LAG e LEAD

\`LAG(col, n)\` traz o valor de \`n\` linhas antes; \`LEAD\`, de \`n\` linhas depois. Perfeito para variações período a período:

\`\`\`sql:loja
WITH mensal AS (
  SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos
  FROM pedidos
  GROUP BY mes
)
SELECT mes, pedidos,
       LAG(pedidos) OVER (ORDER BY mes) AS mes_anterior,
       pedidos - LAG(pedidos) OVER (ORDER BY mes) AS variacao
FROM mensal
ORDER BY mes
LIMIT 8;
\`\`\`

A primeira linha não tem anterior e recebe NULL. Dá para passar um valor padrão: \`LAG(pedidos, 1, 0)\`.

### Total acumulado e média móvel

\`\`\`sql:banco
SELECT data, tipo, valor,
       ROUND(SUM(CASE WHEN tipo IN ('depósito','pix recebido','transferência recebida')
                      THEN valor ELSE -valor END)
               OVER (ORDER BY data, id), 2) AS saldo_movimentado
FROM transacoes
WHERE conta_id = 3
ORDER BY data, id;
\`\`\`

E uma média móvel de 3 meses, com quadro explícito:

\`\`\`sql:loja
WITH mensal AS (
  SELECT strftime('%Y-%m', data_pedido) AS mes, COUNT(*) AS pedidos
  FROM pedidos GROUP BY mes
)
SELECT mes, pedidos,
       ROUND(AVG(pedidos) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS media_3m
FROM mensal
ORDER BY mes;
\`\`\`

### ROWS x RANGE

- \`ROWS\` conta **linhas físicas**: "as 2 anteriores e a atual".
- \`RANGE\` considera **valores**: linhas empatadas no \`ORDER BY\` entram juntas. O quadro padrão com \`ORDER BY\` é \`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`, por isso empates aparecem com o mesmo total acumulado.

Quando quiser acumular linha a linha sem surpresa, escreva \`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` e inclua uma coluna única (como \`id\`) no \`ORDER BY\`.

### Outras funções úteis

- \`FIRST_VALUE(col)\` / \`LAST_VALUE(col)\` / \`NTH_VALUE(col, n)\`: valores de posições do quadro. Atenção: com \`ORDER BY\` e o quadro padrão, \`LAST_VALUE\` para na linha atual (ou no último empate dela); para pegar o último da partição, use \`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\`.
- \`NTILE(n)\`: divide em \`n\` faixas (quartis com \`NTILE(4)\`).
- \`PERCENT_RANK()\` e \`CUME_DIST()\`: posição relativa entre 0 e 1.

\`\`\`sql:gatos
SELECT nome, peso_kg, NTILE(4) OVER (ORDER BY peso_kg) AS quartil
FROM gatos
ORDER BY peso_kg;
\`\`\`

### Janela nomeada

Se várias colunas usam a mesma janela, nomeie com \`WINDOW\`:

\`\`\`sql:rh
SELECT nome, salario,
       MIN(salario) OVER w AS menor_depto,
       MAX(salario) OVER w AS maior_depto
FROM funcionarios
WINDOW w AS (PARTITION BY departamento_id)
ORDER BY departamento_id, salario;
\`\`\`

### Compatibilidade

Todos os bancos atuais têm funções de janela. A exceção que ainda aparece no trabalho são instalações antigas (MySQL 5.x, por exemplo): lá, top-N por grupo e totais acumulados precisam de subconsultas correlacionadas ou self joins. Recursos menos comuns, como o quadro \`GROUPS\` e a cláusula \`EXCLUDE\`, existem no SQLite e no PostgreSQL, mas não em todos; confira a documentação do seu banco antes de usá-los.`,
    quiz: [
      {
        "t": "mc",
        "q": "Notas 10, 9, 9, 8 em ordem decrescente. Que números o RANK() atribui?",
        "opts": [
          "1, 2, 2, 4",
          "1, 2, 2, 3",
          "1, 2, 3, 4",
          "1, 1, 2, 3"
        ],
        "a": 0,
        "exp": "RANK dá o mesmo número a empates e pula as posições ocupadas. DENSE_RANK daria 1, 2, 2, 3."
      },
      {
        "t": "mc",
        "q": "Por que não se pode escrever `WHERE ROW_NUMBER() OVER (...) = 1`?",
        "opts": [
          "Janelas são calculadas depois do WHERE",
          "ROW_NUMBER não aceita ORDER BY",
          "Precisa de GROUP BY antes do WHERE",
          "Só funciona no HAVING, como os agregados"
        ],
        "a": 0,
        "exp": "Na ordem lógica, janelas vêm depois de WHERE, GROUP BY e HAVING. Calcule numa CTE e filtre fora."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Repare no empate em 20. Qual é o resultado da janela?",
        "code": "SELECT x, SUM(x) OVER (ORDER BY x) AS acumulado\nFROM (SELECT 10 AS x UNION ALL SELECT 20 UNION ALL SELECT 20 UNION ALL SELECT 30);",
        "opts": [
          "10, 50, 50, 80",
          "10, 30, 50, 80",
          "10, 20, 20, 30",
          "80, 80, 80, 80"
        ],
        "a": 0,
        "exp": "Com `ORDER BY` e sem quadro explícito, o padrão é `RANGE ... CURRENT ROW`, que inclui todas as linhas empatadas com a atual: os dois 20 recebem 50. Para acumular linha a linha, use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` e um desempate único."
      },
      {
        "t": "query",
        "db": "rh",
        "q": "Para cada funcionário, mostre `nome`, `salario` e `abaixo_do_topo`: quanto ele ganha a menos que o **maior salário do próprio departamento** (0 para quem é o maior).",
        "sol": "SELECT nome, salario, MAX(salario) OVER (PARTITION BY departamento_id) - salario FROM funcionarios",
        "alt": [
          "SELECT f.nome, f.salario, (SELECT MAX(x.salario) FROM funcionarios x WHERE x.departamento_id IS f.departamento_id) - f.salario FROM funcionarios f"
        ],
        "hint": "Uma agregação com OVER (PARTITION BY ...) mantém as linhas.",
        "exp": "`MAX(...) OVER (PARTITION BY departamento_id)` repete o maior salário do departamento em cada linha, sem agrupar, e daí basta subtrair. Com `GROUP BY` você perderia os nomes; com uma subconsulta correlacionada também daria, mas a janela lê a tabela uma vez só."
      }
    ]
  },
  {
    id: "tut-cte-recursiva",
    cat: "Consultas",
    title: "CTEs recursivas na prática",
    level: 4,
    mins: 13,
    summary: "Gere sequências, percorra hierarquias e calcule caminhos com WITH RECURSIVE, sem cair em laço infinito.",
    md: `Uma CTE recursiva é uma consulta que **usa o próprio resultado** para produzir mais linhas, rodada após rodada, até não sobrar nada de novo. É o jeito SQL de resolver hierarquias (organogramas, categorias, comentários em árvore) e de gerar sequências (dias, números).

### A estrutura

\`\`\`sql
WITH RECURSIVE nome(colunas) AS (
  consulta_ancora          -- ponto de partida (roda uma vez)
  UNION ALL
  consulta_recursiva       -- usa "nome" e gera a próxima rodada
)
SELECT ... FROM nome;
\`\`\`

Como o banco executa, logicamente:

1. Roda a **âncora** e coloca as linhas numa fila de trabalho (e no resultado).
2. Pega as linhas da última rodada e roda a **parte recursiva** sobre elas.
3. As linhas novas entram no resultado e viram a próxima rodada.
4. Para quando uma rodada não produz nenhuma linha.

### Gerando uma sequência

O exemplo mais simples: números de 1 a 10.

\`\`\`sql:gatos
WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 10
)
SELECT x FROM n;
\`\`\`

A condição \`WHERE x < 10\` é o **freio**. Sem ela, a recursão nunca termina.

> Toda CTE recursiva precisa de um freio. A Frida também: sem ele, ela sobe na estante, depois na geladeira, depois no armário...

### Um calendário para preencher buracos

Relatórios por dia costumam "pular" os dias sem movimento. Gere o calendário e faça \`LEFT JOIN\` com os fatos:

\`\`\`sql:banco
WITH RECURSIVE dias(dia) AS (
  SELECT date('2026-08-01')
  UNION ALL
  SELECT date(dia, '+1 day') FROM dias WHERE dia < '2026-08-15'
)
SELECT d.dia, COUNT(t.id) AS transacoes, ROUND(COALESCE(SUM(t.valor), 0), 2) AS volume
FROM dias d
LEFT JOIN transacoes t ON date(t.data) = d.dia
GROUP BY d.dia
ORDER BY d.dia;
\`\`\`

Os dias sem transação aparecem com zero, em vez de sumirem do gráfico. No PostgreSQL, o mesmo calendário sai com \`generate_series\`; o SQLite também tem uma função \`generate_series\`, mas como extensão que nem sempre está compilada, então a CTE é o caminho garantido.

### Percorrendo uma hierarquia: o organograma

Em \`rh.funcionarios\`, cada pessoa aponta para o gerente em \`gerente_id\`. Quem está abaixo do CTO, em qualquer nível?

\`\`\`sql:rh
WITH RECURSIVE equipe(id, nome, cargo, nivel) AS (
  SELECT id, nome, cargo, 0
  FROM funcionarios
  WHERE cargo = 'CTO'
  UNION ALL
  SELECT f.id, f.nome, f.cargo, e.nivel + 1
  FROM funcionarios f
  JOIN equipe e ON f.gerente_id = e.id
)
SELECT nivel, nome, cargo
FROM equipe
ORDER BY nivel, nome;
\`\`\`

A âncora é o CTO (nível 0). Cada rodada encontra os subordinados diretos de quem entrou na rodada anterior. O freio aqui é natural: quando uma rodada só traz pessoas que não gerenciam ninguém (como o estagiário Ulisses), a rodada seguinte sai vazia.

### Montando o caminho completo

Concatenar os nomes durante a descida mostra o caminho de cada pessoa até o topo:

\`\`\`sql:rh
WITH RECURSIVE arvore(id, nome, caminho, nivel) AS (
  SELECT id, nome, nome, 0
  FROM funcionarios
  WHERE gerente_id IS NULL
  UNION ALL
  SELECT f.id, f.nome, a.caminho || ' > ' || f.nome, a.nivel + 1
  FROM funcionarios f
  JOIN arvore a ON f.gerente_id = a.id
)
SELECT substr('            ', 1, nivel * 2) || nome AS organograma, caminho
FROM arvore
ORDER BY caminho;
\`\`\`

Ordenar pelo caminho produz a árvore "desenhada", com cada subordinado logo abaixo do chefe.

### Subindo em vez de descer

Para ir de uma pessoa até o topo, inverta a junção: a âncora é a pessoa e a parte recursiva busca o gerente de quem acabou de entrar.

\`\`\`sql:rh
WITH RECURSIVE chefes(id, nome, gerente_id, passo) AS (
  SELECT id, nome, gerente_id, 0 FROM funcionarios WHERE nome = 'Ulisses Neri'
  UNION ALL
  SELECT f.id, f.nome, f.gerente_id, c.passo + 1
  FROM funcionarios f
  JOIN chefes c ON f.id = c.gerente_id
)
SELECT passo, nome FROM chefes ORDER BY passo;
\`\`\`

### Protegendo contra ciclos

Dados reais podem ter ciclos (A gerencia B, que gerencia A), e a recursão roda para sempre. Proteções:

- Um contador de profundidade com limite: \`WHERE nivel < 20\`.
- Guardar o caminho e não revisitar: \`WHERE caminho NOT LIKE '%/' || f.id || '/%'\`.
- Usar \`UNION\` em vez de \`UNION ALL\`: linhas exatamente repetidas são descartadas, o que interrompe o ciclo **só** se a linha não carregar contador de nível nem caminho. Com eles, cada volta no ciclo gera uma linha diferente (o nível ou o caminho mudou), e o UNION não para nada. Além disso, custa mais.
- PostgreSQL 14+ tem a cláusula \`CYCLE\` e o SQL Server tem \`OPTION (MAXRECURSION n)\` (padrão 100).

### Somando por toda a árvore

Qual é a folha salarial da equipe de cada pessoa que responde direto à CEO, incluindo essa pessoa e todos os níveis abaixo dela? Combine a recursão com agregação, guardando a "raiz" de cada linha:

\`\`\`sql:rh
WITH RECURSIVE sub(raiz, id, salario) AS (
  SELECT id, id, salario FROM funcionarios WHERE gerente_id = 1
  UNION ALL
  SELECT s.raiz, f.id, f.salario
  FROM funcionarios f
  JOIN sub s ON f.gerente_id = s.id
)
SELECT g.nome AS diretor, COUNT(*) AS pessoas, SUM(sub.salario) AS folha
FROM sub
JOIN funcionarios g ON g.id = sub.raiz
GROUP BY g.nome
ORDER BY folha DESC;
\`\`\`

### Diferenças entre bancos

- PostgreSQL e MySQL 8+ exigem a palavra \`RECURSIVE\`; no SQLite ela é opcional, mas recomendada.
- SQL Server e Oracle escrevem apenas \`WITH\`, sem \`RECURSIVE\`.
- O Oracle também tem a sintaxe própria \`CONNECT BY PRIOR\`, anterior às CTEs recursivas e ainda muito vista em sistemas antigos.

### Resumo

1. Âncora + \`UNION ALL\` + parte recursiva que referencia a CTE.
2. A recursão para quando uma rodada não traz linhas novas: garanta um freio.
3. Use para sequências, calendários, hierarquias e caminhos.
4. Leve colunas auxiliares (nível, caminho, raiz) para formatar e agregar.`,
    quiz: [
      {
        "t": "mc",
        "q": "O que faz uma CTE recursiva parar?",
        "opts": [
          "Uma rodada que não produz nenhuma linha nova",
          "O LIMIT da consulta final, em todos os casos",
          "O fim da tabela de origem, lida uma vez",
          "Atingir o limite de 100 linhas do SQLite"
        ],
        "a": 0,
        "exp": "A recursão termina quando a parte recursiva não devolve linhas. Por isso é preciso um freio (condição ou dados que se esgotam)."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Quantas linhas este calendário gera? (2026 não é bissexto.)",
        "code": "WITH RECURSIVE d(dia) AS (\n  SELECT '2026-02-25'\n  UNION ALL\n  SELECT date(dia, '+1 day') FROM d WHERE dia < '2026-03-02'\n)\nSELECT COUNT(*) FROM d;",
        "opts": [
          "6",
          "5",
          "7",
          "8"
        ],
        "a": 0,
        "exp": "25, 26, 27 e 28 de fevereiro, 1º e 2 de março: 6 dias. A âncora entra no resultado, e o freio `dia < '2026-03-02'` é testado na linha anterior, por isso o próprio dia 2 ainda é gerado (a partir do dia 1). Gerar o calendário com `date(..., '+1 day')` cuida da virada do mês."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o último valor produzido?",
        "code": "WITH RECURSIVE n(x) AS (SELECT 2 UNION ALL SELECT x * 2 FROM n WHERE x < 50) SELECT MAX(x) FROM n;",
        "opts": [
          "64",
          "32",
          "50",
          "128"
        ],
        "a": 0,
        "exp": "2, 4, 8, 16, 32, 64. Quando x vale 32 a condição ainda é verdadeira e gera 64; com 64 ela falha e a recursão para."
      },
      {
        "t": "query",
        "db": "rh",
        "q": "Liste o `nome` de todas as pessoas que estão abaixo de Paula Viana (id 3) na hierarquia, em qualquer nível, sem incluir a própria Paula.",
        "sol": "WITH RECURSIVE e(id, nome) AS (SELECT id, nome FROM funcionarios WHERE gerente_id = 3 UNION ALL SELECT f.id, f.nome FROM funcionarios f JOIN e ON f.gerente_id = e.id) SELECT nome FROM e",
        "hint": "Âncora: quem tem gerente_id = 3.",
        "exp": "A âncora traz os subordinados diretos; cada rodada busca os subordinados de quem acabou de entrar."
      }
    ]
  },
  {
    id: "tut-datas",
    cat: "Consultas",
    title: "Datas e horas em SQL",
    level: 3,
    mins: 13,
    summary: "date(), strftime(), modificadores, diferenças entre datas e o equivalente em PostgreSQL, MySQL, SQL Server e Oracle.",
    md: `Datas aparecem em quase toda consulta de trabalho: vendas do mês, usuários ativos na semana, tempo até a entrega. E são justamente a área em que os bancos **mais diferem**. Aqui você aprende o jeito do SQLite e a tradução para os outros.

### Como o SQLite guarda datas

O SQLite não tem um tipo de data. Ele entende três representações:

- **Texto ISO 8601**: \`'2025-01-04'\` ou \`'2025-01-04 12:22:00'\` (o mais comum, e o usado nos bancos do app).
- **Número juliano** (REAL): dias desde o meio-dia (em Greenwich) de 24 de novembro de 4714 a.C.
- **Unix epoch** (INTEGER): segundos desde 1970-01-01 UTC.

Com texto ISO, ordenar e comparar texto funciona como ordenar datas, e as funções leem o formato direto.

### As funções principais

| Função | Devolve |
|---|---|
| \`date(x, mod...)\` | \`AAAA-MM-DD\` |
| \`time(x, mod...)\` | \`HH:MM:SS\` |
| \`datetime(x, mod...)\` | \`AAAA-MM-DD HH:MM:SS\` |
| \`julianday(x, mod...)\` | número juliano (REAL) |
| \`unixepoch(x, mod...)\` | segundos Unix (INTEGER) |
| \`strftime(formato, x, mod...)\` | texto formatado |
| \`timediff(a, b)\` | diferença legível (3.43+) |

\`\`\`sql:loja
SELECT data_pedido,
       strftime('%Y', data_pedido) AS ano,
       strftime('%m', data_pedido) AS mes,
       strftime('%w', data_pedido) AS dia_semana,
       date(data_pedido, '+7 days') AS uma_semana_depois
FROM pedidos
ORDER BY data_pedido
LIMIT 5;
\`\`\`

\`%w\` devolve o dia da semana de 0 (domingo) a 6 (sábado). Outros formatos úteis: \`%d\` (dia), \`%H\` (hora), \`%M\` (minuto), \`%j\` (dia do ano), \`%W\` (semana do ano).

### Modificadores: a aritmética do SQLite

Os modificadores são aplicados em sequência, da esquerda para a direita:

\`\`\`sql:loja
SELECT date('2025-02-14', 'start of month')                    AS inicio_mes,
       date('2025-02-14', 'start of month', '+1 month', '-1 day') AS fim_mes,
       date('2025-02-14', 'start of year')                     AS inicio_ano,
       date('2025-02-14', 'weekday 1')                         AS proxima_segunda,
       datetime('2025-02-14 22:30:00', '+3 hours')             AS tres_horas_depois;
\`\`\`

Cuidado com meses de tamanhos diferentes: \`date('2025-03-31', '-1 month')\` dá \`2025-03-03\`, porque "31 de fevereiro" é normalizado para alguns dias depois. Outros bancos, como o PostgreSQL, ajustam para o último dia do mês.

### "Agora" e fuso horário

\`date('now')\` e \`datetime('now')\` devolvem a data atual em **UTC**. Para o horário local do aparelho, acrescente \`'localtime'\`. Em sistemas sérios, a recomendação é **guardar em UTC** e converter só na exibição.

\`\`\`sql
SELECT datetime('now') AS utc, datetime('now', 'localtime') AS local;
\`\`\`

### Diferença entre datas

Subtrair texto não funciona. Converta para número: \`julianday\` dá a diferença em dias (com fração); \`unixepoch\` dá em segundos.

\`\`\`sql:loja
SELECT p.id, p.data_pedido, pg.pago_em,
       ROUND((julianday(pg.pago_em) - julianday(p.data_pedido)) * 24, 1) AS horas_ate_pagar
FROM pedidos p
JOIN pagamentos pg ON pg.pedido_id = p.id
ORDER BY horas_ate_pagar DESC
LIMIT 5;
\`\`\`

Idade aproximada em anos, um cálculo clássico (dividir por 365,25 compensa os anos bissextos):

\`\`\`sql:gatos
SELECT nome, nascimento,
       CAST((julianday('2026-12-27') - julianday(nascimento)) / 365.25 AS INTEGER) AS idade_aprox
FROM gatos
ORDER BY nascimento
LIMIT 5;
\`\`\`

> Usamos uma data fixa no lugar de \`'now'\` para o exemplo dar sempre o mesmo resultado. No trabalho, prefira datas de referência explícitas em relatórios: fica fácil reproduzir.

### Agrupando por período

O truque é transformar a data em um "balde" com \`strftime\`:

\`\`\`sql:streaming
SELECT strftime('%Y-%m', assistido_em) AS mes,
       COUNT(*) AS sessoes,
       SUM(minutos) AS minutos
FROM visualizacoes
GROUP BY mes
ORDER BY mes DESC
LIMIT 6;
\`\`\`

E filtre intervalos com comparação de texto ISO, que aproveita índices:

\`\`\`sql:streaming
SELECT COUNT(*) AS sessoes_em_out_2026
FROM visualizacoes
WHERE assistido_em >= '2026-10-01' AND assistido_em < '2026-11-01';
\`\`\`

Prefira \`>= início AND < início_do_próximo\` a \`BETWEEN '2026-10-01' AND '2026-10-31'\`: com horários, o \`BETWEEN\` perde tudo o que aconteceu depois de \`'2026-10-31'\` exato (por exemplo, \`'2026-10-31 20:00:00'\` é maior que \`'2026-10-31'\`).

### O mesmo nos outros bancos

| Tarefa | PostgreSQL | MySQL | SQL Server | Oracle |
|---|---|---|---|---|
| Agora | \`now()\` | \`NOW()\` | \`SYSDATETIME()\` / \`GETDATE()\` | \`SYSTIMESTAMP\` / \`SYSDATE\` |
| Hoje | \`CURRENT_DATE\` | \`CURDATE()\` | \`CAST(GETDATE() AS date)\` | \`TRUNC(SYSDATE)\` |
| Somar 7 dias | \`d + INTERVAL '7 days'\` | \`DATE_ADD(d, INTERVAL 7 DAY)\` | \`DATEADD(day, 7, d)\` | \`d + 7\` |
| Início do mês | \`date_trunc('month', d)\` | \`DATE_FORMAT(d, '%Y-%m-01')\` | \`DATETRUNC(month, d)\` (2022+) | \`TRUNC(d, 'MM')\` |
| Diferença em dias | \`d2 - d1\` (tipo date) | \`DATEDIFF(d2, d1)\` | \`DATEDIFF(day, d1, d2)\` | \`d2 - d1\` |
| Extrair ano | \`EXTRACT(YEAR FROM d)\` | \`YEAR(d)\` | \`YEAR(d)\` | \`EXTRACT(YEAR FROM d)\` |

Note a ordem invertida dos argumentos de \`DATEDIFF\` entre MySQL e SQL Server: um clássico de migração.

### Resumo

- No SQLite não há tipo DATE; o mais comum (e recomendado) é guardar texto ISO e usar \`date\`, \`datetime\`, \`strftime\`, \`julianday\`.
- Modificadores são aplicados em sequência; meses curtos podem surpreender.
- Diferenças: \`julianday(b) - julianday(a)\`.
- Agrupe com \`strftime('%Y-%m', ...)\`; filtre com intervalos semiabertos.
- Guarde em UTC e converta na exibição.`,
    quiz: [
      {
        "t": "predict",
        "db": "loja",
        "q": "O que esta expressão devolve?",
        "code": "SELECT date('2025-02-14', 'start of month', '+1 month', '-1 day');",
        "opts": [
          "2025-02-28",
          "2025-03-01",
          "2025-02-29",
          "2025-03-13"
        ],
        "a": 0,
        "exp": "Início do mês (01/02), mais um mês (01/03), menos um dia: último dia de fevereiro de 2025."
      },
      {
        "t": "mc",
        "q": "Por que `WHERE assistido_em BETWEEN '2026-10-01' AND '2026-10-31'` perde sessões?",
        "opts": [
          "Sessões do dia 31 com horário ficam de fora",
          "BETWEEN não funciona com datas em texto",
          "BETWEEN exclui os dois extremos do intervalo",
          "Outubro tem só 30 dias no calendário"
        ],
        "a": 0,
        "exp": "Um texto com horário, como '2026-10-31 20:00:00', é maior que '2026-10-31' e fica fora do BETWEEN. Use >= início e < início do mês seguinte."
      },
      {
        "t": "fill",
        "q": "Complete para agrupar por ano e mês no formato AAAA-MM.",
        "code": "SELECT ___('%Y-%m', data_pedido) AS mes, COUNT(*) FROM pedidos GROUP BY mes;",
        "a": [
          "strftime"
        ],
        "exp": "strftime formata a data; '%Y-%m' vira o balde mensal."
      },
      {
        "t": "query",
        "db": "loja",
        "ordered": true,
        "q": "A logística quer saber em que dia da semana entram mais pedidos. Mostre `dia_semana` (o texto de `strftime('%w')`: '0' = domingo ... '6' = sábado) e `pedidos` (quantidade), do dia com mais pedidos para o com menos.",
        "sol": "SELECT strftime('%w', data_pedido) AS dia_semana, COUNT(*) AS pedidos FROM pedidos GROUP BY dia_semana ORDER BY pedidos DESC",
        "hint": "Agrupe pela expressão strftime('%w', data_pedido) e ordene pela contagem, decrescente.",
        "exp": "`%w` transforma cada data num balde de 0 a 6, e o `GROUP BY` conta cada dia. Cuidado ao levar para outro banco: a numeração muda. No PostgreSQL, `EXTRACT(DOW FROM d)` também começa no domingo com 0, mas `ISODOW` vai de 1 (segunda) a 7 (domingo); no MySQL, `DAYOFWEEK` vai de 1 (domingo) a 7; no SQL Server, `DATEPART(weekday, d)` depende da configuração `DATEFIRST`. Para um relatório legível, traduza o número com `CASE`."
      }
    ]
  },
  {
    id: "tut-texto",
    cat: "Consultas",
    title: "Trabalhando com texto (LIKE, GLOB, funções)",
    level: 2,
    mins: 11,
    summary: "Buscas com LIKE e GLOB, maiúsculas e acentos, e as funções de texto que mais aparecem no trabalho.",
    md: `Dados de texto chegam bagunçados: espaços sobrando, maiúsculas inconsistentes, códigos grudados em descrições. Saber buscar e transformar texto em SQL economiza horas de planilha.

### LIKE: curingas simples

O \`LIKE\` compara com um padrão que tem dois curingas:

- \`%\` casa com **qualquer sequência** de caracteres (inclusive nenhuma).
- \`_\` casa com **exatamente um** caractere.

\`\`\`sql:loja
SELECT nome
FROM produtos
WHERE nome LIKE 'Livro%';
\`\`\`

\`\`\`sql:gatos
SELECT nome
FROM gatos
WHERE nome LIKE '_i%';   -- segunda letra é "i"
\`\`\`

No SQLite, \`LIKE\` **não diferencia maiúsculas de minúsculas, mas só para letras ASCII**. \`'abc' LIKE 'ABC'\` é verdadeiro; já \`'ação' LIKE 'AÇÃO'\` é falso, porque \`ç\` e \`Ç\` estão fora do ASCII.

\`\`\`sql:gatos
SELECT 'Frida' LIKE 'frida' AS ascii,
       'Paçoca' LIKE 'PAÇOCA' AS acentuado;
\`\`\`

E se o padrão precisa conter \`%\` ou \`_\` literais? Use \`ESCAPE\`: \`WHERE codigo LIKE '10\\%%' ESCAPE '\\'\` busca textos que começam com "10%".

### GLOB: o primo sensível a maiúsculas

O SQLite também tem \`GLOB\`, com curingas no estilo do terminal: \`*\` (qualquer sequência), \`?\` (um caractere) e \`[...]\` (um conjunto). O \`GLOB\` **diferencia maiúsculas**.

\`\`\`sql:loja
SELECT nome
FROM produtos
WHERE nome GLOB '*[0-9]*';   -- nomes que contêm algum dígito
\`\`\`

\`GLOB\` é exclusivo do SQLite. Nos outros bancos, padrões mais ricos usam expressões regulares: \`~\` e \`~*\` no PostgreSQL, \`REGEXP\` / \`REGEXP_LIKE\` no MySQL e \`REGEXP_LIKE\` no Oracle. O SQL Server não tinha regex nativo por muito tempo, mas aceita classes como \`[0-9]\` dentro do próprio \`LIKE\` (e a versão 2025 trouxe funções \`REGEXP_*\`). O SQLite aceita o operador \`REGEXP\`, mas só se a aplicação registrar a função; no app ela não existe.

### Maiúsculas e minúsculas nos outros bancos

Isso depende da **collation** (regra de comparação de texto):

- **PostgreSQL**: comparações e \`LIKE\` diferenciam maiúsculas; existe \`ILIKE\` para ignorar.
- **MySQL**: a collation padrão (\`utf8mb4_0900_ai_ci\`) ignora maiúsculas e acentos (\`ci\` = *case insensitive*, \`ai\` = *accent insensitive*).
- **SQL Server**: depende da collation (da instância, do banco ou da coluna); a padrão da instalação é insensível a maiúsculas.
- **Oracle**: diferencia por padrão.
- **SQLite**: \`=\` diferencia; \`LIKE\` não (para ASCII). Para \`=\` sem diferenciar, use \`COLLATE NOCASE\`.

\`\`\`sql:gatos
SELECT nome FROM gatos WHERE nome = 'frida' COLLATE NOCASE;
\`\`\`

A forma portável é normalizar os dois lados: \`WHERE lower(nome) = lower('Frida')\`. Mas atenção: no SQLite, \`lower\` e \`upper\` também só convertem ASCII (\`upper('é')\` continua \`é\`).

### Funções que você vai usar toda semana

| Função | Exemplo | Resultado |
|---|---|---|
| \`length(s)\` | \`length('Frida')\` | 5 |
| \`upper(s)\` / \`lower(s)\` | \`upper('sql')\` | SQL |
| \`trim(s)\` / \`ltrim\` / \`rtrim\` | \`trim('  oi  ')\` | oi |
| \`substr(s, início, tamanho)\` | \`substr('Frida', 1, 3)\` | Fri |
| \`instr(s, procura)\` | \`instr('a:b', ':')\` | 2 |
| \`replace(s, de, para)\` | \`replace('a-b', '-', '/')\` | a/b |
| \`printf\` / \`format\` | \`format('%.2f', 3.14159)\` | 3.14 |

Os índices de \`substr\` começam em **1**, não em 0. Isso vale também no PostgreSQL, no MySQL, no SQL Server e no Oracle.

### Exemplo: separando prefixo e nome

Os produtos da categoria Livros têm o formato "Tipo: Título". Vamos separar:

\`\`\`sql:loja
SELECT nome,
       substr(nome, 1, instr(nome, ':') - 1)  AS tipo,
       trim(substr(nome, instr(nome, ':') + 1)) AS titulo
FROM produtos
WHERE instr(nome, ':') > 0;
\`\`\`

### Exemplo: extraindo um número da descrição

Em \`banco.transacoes\`, a descrição termina com \`#número\`. Para isolar o número e convertê-lo:

\`\`\`sql:banco
SELECT descricao,
       CAST(substr(descricao, instr(descricao, '#') + 1) AS INTEGER) AS codigo
FROM transacoes
ORDER BY codigo DESC
LIMIT 5;
\`\`\`

### Concatenação e NULL

Com \`||\`, qualquer NULL contamina o resultado inteiro (\`'a' || NULL\` é NULL). A função \`concat_ws()\` (no SQLite desde a 3.44, e presente também em PostgreSQL, MySQL e SQL Server) **ignora NULLs**. A \`concat()\` também ignora no SQLite, no PostgreSQL e no SQL Server, mas no MySQL devolve NULL se algum argumento for NULL:

\`\`\`sql:gatos
SELECT nome,
       nome || ' - ' || telefone               AS com_pipe,
       concat_ws(' - ', nome, telefone)        AS com_concat_ws
FROM tutores
WHERE telefone IS NULL;
\`\`\`

No MySQL, \`||\` é OU lógico por padrão (a menos que o modo \`PIPES_AS_CONCAT\` esteja ligado); use \`CONCAT()\`. No SQL Server, o tradicional é \`+\` (que também propaga NULL); a versão 2025 passou a aceitar \`||\`.

> Texto sujo é como pelo no sofá: aparece em todo lugar. Antes de comparar, a Frida recomenda \`trim\` e \`lower\` dos dois lados.

### Desempenho

\`LIKE 'abc%'\` (prefixo fixo) pode usar índice em condições específicas. Já \`LIKE '%abc'\` (curinga no começo) **obriga a ler a tabela inteira**, porque o índice está ordenado pelo começo do texto. Para buscas de palavras em textos longos, use busca textual: FTS5 no SQLite, \`tsvector\` no PostgreSQL, \`FULLTEXT\` no MySQL.

### Resumo

- \`LIKE\` com \`%\` e \`_\`; \`GLOB\` com \`*\`, \`?\` e \`[]\` (só SQLite).
- Maiúsculas e acentos dependem do banco e da collation.
- \`substr\`, \`instr\`, \`trim\`, \`replace\` resolvem 90% das limpezas.
- \`||\` propaga NULL; \`concat_ws\` ignora.`,
    quiz: [
      {
        "t": "predict",
        "db": "gatos",
        "q": "No SQLite, qual é o resultado?",
        "code": "SELECT 'Mia' LIKE 'mia', 'Mia' GLOB 'mia';",
        "opts": [
          "1 e 0",
          "1 e 1",
          "0 e 0",
          "0 e 1"
        ],
        "a": 0,
        "exp": "LIKE ignora maiúsculas ASCII; GLOB diferencia."
      },
      {
        "t": "mc",
        "q": "Qual padrão LIKE encontra nomes com exatamente 3 letras?",
        "opts": [
          "'___'",
          "'%%%'",
          "'3%'",
          "'_%_'"
        ],
        "a": 0,
        "exp": "Cada _ casa com exatamente um caractere. '_%_' exige pelo menos 2."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado?",
        "code": "SELECT 'Carla' || ' ' || NULL;",
        "opts": [
          "NULL",
          "Carla",
          "Carla NULL",
          "Dá erro"
        ],
        "a": 0,
        "exp": "Com ||, um NULL torna o resultado inteiro NULL. concat_ws ignoraria o NULL."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "Os livros da loja seguem o formato 'Tipo: Título'. O time de catálogo quer saber quantos produtos há de cada tipo. Mostre `tipo` (o texto antes dos dois-pontos) e `produtos` (quantidade), considerando só os produtos que têm ':' no nome.",
        "sol": "SELECT substr(nome, 1, instr(nome, ':') - 1) AS tipo, COUNT(*) AS produtos FROM produtos WHERE instr(nome, ':') > 0 GROUP BY tipo",
        "alt": [
          "SELECT substr(nome, 1, instr(nome, ':') - 1), COUNT(*) FROM produtos WHERE nome LIKE '%:%' GROUP BY 1"
        ],
        "hint": "instr(nome, ':') dá a posição dos dois-pontos; o tipo é o que vem antes dela. Depois agrupe por essa expressão.",
        "exp": "`substr(nome, 1, instr(nome, ':') - 1)` corta o texto até antes dos dois-pontos, e agrupar pela expressão conta cada tipo. O filtro importa: num nome sem ':' o `instr` dá 0, `substr(nome, 1, -1)` devolve texto vazio, e todos esses produtos virariam um tipo '' no relatório. No PostgreSQL o mesmo corte é `split_part(nome, ':', 1)`; no MySQL, `SUBSTRING_INDEX(nome, ':', 1)`."
      }
    ]
  },
  {
    id: "tut-case-when",
    cat: "Consultas",
    title: "CASE WHEN como canivete suíço",
    level: 2,
    mins: 10,
    summary: "Faixas, rótulos, agregação condicional, ordenação personalizada e divisões seguras com uma única expressão.",
    md: `\`CASE\` é o "se... então... senão" do SQL. Ele é uma **expressão**, não um comando: devolve um valor e pode aparecer em qualquer lugar onde um valor caberia, no \`SELECT\`, no \`WHERE\`, no \`ORDER BY\`, no \`GROUP BY\` e dentro de agregações.

### As duas formas

**CASE pesquisado** (o mais flexível): cada \`WHEN\` tem uma condição completa.

\`\`\`sql:gatos
SELECT nome, peso_kg,
       CASE
         WHEN peso_kg < 3   THEN 'filhote/leve'
         WHEN peso_kg < 5   THEN 'médio'
         WHEN peso_kg < 7   THEN 'grande'
         ELSE 'gigante'
       END AS porte
FROM gatos
ORDER BY peso_kg;
\`\`\`

**CASE simples**: compara uma expressão com valores.

\`\`\`sql:loja
SELECT id, status,
       CASE status
         WHEN 'pendente'  THEN 'aguardando pagamento'
         WHEN 'pago'      THEN 'separando'
         WHEN 'enviado'   THEN 'a caminho'
         WHEN 'entregue'  THEN 'concluído'
         ELSE 'cancelado'
       END AS etapa
FROM pedidos
LIMIT 6;
\`\`\`

### Regras que evitam bugs

1. Os \`WHEN\` são avaliados **em ordem** e o primeiro verdadeiro vence. Por isso a faixa de porte acima funciona sem escrever \`peso_kg >= 3 AND peso_kg < 5\`.
2. Sem \`ELSE\`, o que não casar vira **NULL**.
3. NULL não casa com nada no CASE simples: \`CASE x WHEN NULL THEN ...\` nunca é verdadeiro. Use a forma pesquisada com \`WHEN x IS NULL\`.
4. Todos os ramos devem devolver tipos compatíveis. Em PostgreSQL e SQL Server, misturar texto e número costuma dar erro; o SQLite aceita, mas o resultado fica confuso.

\`\`\`sql:gatos
SELECT nome,
       CASE WHEN tutor_id IS NULL THEN 'de rua' ELSE 'com tutor' END AS situacao
FROM gatos
WHERE id IN (1, 20, 23);
\`\`\`

### Agregação condicional

Colocar o CASE **dentro** de \`SUM\` ou \`COUNT\` transforma linhas em colunas numa única passada. É assim que se monta uma tabela-resumo:

\`\`\`sql:loja
SELECT strftime('%Y', data_pedido) AS ano,
       SUM(CASE WHEN status = 'entregue'  THEN 1 ELSE 0 END) AS entregues,
       SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
       SUM(CASE WHEN status IN ('pendente','pago','enviado') THEN 1 ELSE 0 END) AS em_andamento
FROM pedidos
GROUP BY ano;
\`\`\`

Para contar, \`COUNT(CASE WHEN cond THEN 1 END)\` também funciona: sem \`ELSE\`, as outras linhas viram NULL e o \`COUNT\` as ignora.

### Ordenação personalizada

Ordem alfabética nem sempre faz sentido. Quer os status na ordem do fluxo do pedido?

\`\`\`sql:loja
SELECT status, COUNT(*) AS pedidos
FROM pedidos
GROUP BY status
ORDER BY CASE status
           WHEN 'pendente' THEN 1
           WHEN 'pago'     THEN 2
           WHEN 'enviado'  THEN 3
           WHEN 'entregue' THEN 4
           ELSE 5
         END;
\`\`\`

### Agrupando por faixas

O CASE pode criar a própria chave do agrupamento:

\`\`\`sql:rh
SELECT CASE
         WHEN salario < 8000  THEN '1. até 8 mil'
         WHEN salario < 15000 THEN '2. 8 a 15 mil'
         WHEN salario < 25000 THEN '3. 15 a 25 mil'
         ELSE '4. acima de 25 mil'
       END AS faixa,
       COUNT(*) AS pessoas,
       ROUND(AVG(salario), 2) AS media
FROM funcionarios
GROUP BY faixa
ORDER BY faixa;
\`\`\`

O número no começo do rótulo é um truque simples para a ordem alfabética coincidir com a ordem das faixas.

> Rótulo bonito no relatório e ordem certa no gráfico: o prefixo numérico agrada até a Frida, que é exigente com a ordem em que recebe carinho.

### Divisão segura

Evite divisão por zero transformando o zero em NULL antes de dividir:

\`\`\`sql:banco
SELECT titular, saldo,
       CASE WHEN saldo < 0 THEN 'negativo'
            WHEN saldo = 0 THEN 'zerado'
            ELSE 'positivo' END AS situacao,
       ROUND(100.0 * saldo / NULLIF((SELECT SUM(saldo) FROM contas), 0), 2) AS pct_do_total
FROM contas
ORDER BY saldo;
\`\`\`

\`NULLIF(x, 0)\` é um atalho para \`CASE WHEN x = 0 THEN NULL ELSE x END\`. O SQLite (e o MySQL, num SELECT) devolve NULL ao dividir por zero, mas PostgreSQL, SQL Server e Oracle dão **erro**, então o hábito vale ouro.

### CASE no WHERE (com moderação)

Funciona, mas costuma ficar menos legível que \`AND\`/\`OR\`, e dificulta o uso de índices:

\`\`\`sql:gatos
SELECT nome, cor, peso_kg
FROM gatos
WHERE CASE WHEN cor = 'preta' THEN peso_kg > 4 ELSE peso_kg > 7 END;
\`\`\`

Equivale a \`WHERE (cor = 'preta' AND peso_kg > 4) OR (cor <> 'preta' AND peso_kg > 7)\` (com cuidado extra se \`cor\` puder ser NULL).

### Primos do CASE

- \`COALESCE(a, b)\`: CASE para "o primeiro não nulo".
- \`NULLIF(a, b)\`: CASE para "NULL se forem iguais".
- \`IIF(cond, a, b)\`: atalho do SQL Server e do SQLite (3.32+). No MySQL o equivalente é \`IF(cond, a, b)\`.

### Resumo

CASE devolve um valor; o primeiro WHEN verdadeiro vence; sem ELSE, vem NULL. Use para rótulos, faixas, ordenações sob medida, agregação condicional e para proteger divisões.`,
    quiz: [
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado?",
        "code": "SELECT CASE WHEN 5 > 3 THEN 'a' WHEN 5 > 1 THEN 'b' ELSE 'c' END;",
        "opts": [
          "a",
          "b",
          "c",
          "a e b"
        ],
        "a": 0,
        "exp": "Os WHEN são avaliados em ordem e o primeiro verdadeiro vence."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado?",
        "code": "SELECT CASE NULL WHEN NULL THEN 'igual' ELSE 'diferente' END;",
        "opts": [
          "diferente",
          "igual",
          "NULL",
          "Dá erro"
        ],
        "a": 0,
        "exp": "No CASE simples, a comparação é NULL = NULL, que é desconhecida. Cai no ELSE."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Alguém tentou contar os gatos castrados assim (19 dos 25 gatos são castrados). Qual é o resultado?",
        "code": "SELECT COUNT(CASE WHEN castrado = 1 THEN 1 ELSE 0 END) AS castrados\nFROM gatos;",
        "opts": [
          "25",
          "19",
          "6",
          "0"
        ],
        "a": 0,
        "exp": "`COUNT` conta todo valor que não é NULL, e 0 não é NULL: os 6 não castrados também entram, e o resultado é 25. Para contar com `COUNT`, tire o `ELSE` (as outras linhas viram NULL e são ignoradas); se quiser manter o `ELSE 0`, use `SUM`. É um dos bugs mais comuns em relatórios com agregação condicional."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "Mostre `nome` e uma coluna `porte` com `leve` para gatos abaixo de 4 kg e `pesado` para os demais.",
        "sol": "SELECT nome, CASE WHEN peso_kg < 4 THEN 'leve' ELSE 'pesado' END FROM gatos",
        "alt": [
          "SELECT nome, IIF(peso_kg < 4, 'leve', 'pesado') FROM gatos"
        ],
        "hint": "São duas saídas: abaixo de 4 kg vira 'leve'; todo o resto, 'pesado'. Uma condição no WHEN e o resto no ELSE.",
        "exp": "Uma condição e um ELSE cobrem todos os gatos (nenhum tem peso NULL)."
      }
    ]
  },
  {
    id: "tut-metricas-produto",
    cat: "Análise de dados",
    title: "Métricas de produto (DAU, retenção, conversão) com SQL",
    level: 3,
    mins: 14,
    summary: "Usuários ativos, aderência, retenção mês a mês, conversão e ticket médio: as métricas que todo time de produto pede.",
    md: `Times de produto vivem de poucas perguntas: **quantas pessoas usam? elas voltam? elas pagam?** Neste tutorial você transforma essas perguntas em SQL usando o banco \`streaming\` (usuários assistindo a títulos) e a \`loja\`.

### Antes de tudo: defina "ativo"

Toda métrica de uso depende de uma definição. "Ativo" pode ser abrir o app, assistir a um minuto de vídeo, assistir a um episódio inteiro. Aqui, **um usuário é ativo num período se tem pelo menos uma linha em \`visualizacoes\` nesse período**. Escreva a definição no topo da consulta, em comentário: quem ler depois vai agradecer.

### DAU, WAU e MAU

São contagens de usuários **distintos** ativos por dia, semana e mês. O \`DISTINCT\` é obrigatório: uma pessoa com 5 sessões no dia conta uma vez.

\`\`\`sql:streaming
-- MAU: usuários distintos com ao menos uma visualização no mês
SELECT strftime('%Y-%m', assistido_em) AS mes,
       COUNT(DISTINCT usuario_id) AS mau,
       COUNT(*) AS sessoes,
       ROUND(1.0 * COUNT(*) / COUNT(DISTINCT usuario_id), 2) AS sessoes_por_usuario
FROM visualizacoes
GROUP BY mes
ORDER BY mes DESC
LIMIT 6;
\`\`\`

Para DAU, troque o balde por \`date(assistido_em)\`; para semana, \`strftime('%Y-%W', assistido_em)\`.

> Erro clássico: somar os DAUs do mês e chamar de MAU. Quem usou em 20 dias seria contado 20 vezes. A Frida conta cada visita à geladeira separadamente, mas ela não é métrica de produto.

### Aderência (stickiness)

A razão **DAU médio / MAU** indica com que frequência as pessoas voltam dentro do mês. Um valor de 0,5 significa que, em média, o usuário aparece em metade dos dias.

\`\`\`sql:streaming
WITH diario AS (
  SELECT strftime('%Y-%m', assistido_em) AS mes, date(assistido_em) AS dia,
         COUNT(DISTINCT usuario_id) AS dau
  FROM visualizacoes
  GROUP BY mes, dia
),
mensal AS (
  SELECT strftime('%Y-%m', assistido_em) AS mes, COUNT(DISTINCT usuario_id) AS mau
  FROM visualizacoes
  GROUP BY mes
)
SELECT m.mes, m.mau,
       ROUND(SUM(d.dau) * 1.0 / 30, 2) AS dau_medio,
       ROUND(SUM(d.dau) * 1.0 / 30 / m.mau, 3) AS stickiness
FROM mensal m
JOIN diario d ON d.mes = m.mes
GROUP BY m.mes
ORDER BY m.mes DESC
LIMIT 6;
\`\`\`

Dividimos por 30 para simplificar; num relatório real, divida pelo número de dias do mês (ou gere um calendário com CTE recursiva). Repare que fazemos \`SUM(d.dau) / 30\` e não \`AVG(d.dau)\`: os dias sem nenhum uso não existem na tabela, e o \`AVG\` os ignoraria; dividindo a soma pelo número de dias, eles entram como zero.

### Retenção mês a mês

"Dos ativos em um mês, quantos voltaram no mês seguinte?" O caminho: monte a lista de **(usuário, mês ativo)** sem repetição e junte a tabela com ela mesma, deslocada em um mês.

\`\`\`sql:streaming
WITH ativos AS (
  SELECT DISTINCT usuario_id, strftime('%Y-%m', assistido_em) AS mes
  FROM visualizacoes
)
SELECT a.mes,
       COUNT(*) AS ativos,
       COUNT(b.usuario_id) AS voltaram_mes_seguinte,
       ROUND(100.0 * COUNT(b.usuario_id) / COUNT(*), 1) AS retencao_pct
FROM ativos a
LEFT JOIN ativos b
  ON b.usuario_id = a.usuario_id
 AND b.mes = strftime('%Y-%m', a.mes || '-01', '+1 month')
GROUP BY a.mes
ORDER BY a.mes DESC
LIMIT 12;
\`\`\`

Três detalhes importantes:

1. O \`LEFT JOIN\` mantém quem **não** voltou (é o denominador).
2. \`COUNT(b.usuario_id)\` conta só quem achou par no mês seguinte.
3. O mês seguinte é calculado com o modificador \`'+1 month'\` aplicado ao dia 1, evitando problemas com meses de tamanhos diferentes.

Os meses aparecem do mais recente para o mais antigo. Repare no primeiro, 2026-12: retenção zero. O último mês da série sempre parece péssimo, porque o "mês seguinte" ainda não aconteceu. Corte-o da análise ou marque-o como incompleto.

### Conversão

Conversão é **quem fez a ação ÷ quem poderia ter feito**. A parte difícil é o denominador. Exemplo: dos usuários cadastrados, quantos já deram nota máxima (5) a algum título?

\`\`\`sql:streaming
SELECT COUNT(*) AS usuarios,
       COUNT(DISTINCT a.usuario_id) AS deram_nota_5,
       ROUND(100.0 * COUNT(DISTINCT a.usuario_id) / COUNT(DISTINCT u.id), 1) AS conversao_pct
FROM usuarios u
LEFT JOIN (SELECT DISTINCT usuario_id FROM avaliacoes WHERE nota = 5) a ON a.usuario_id = u.id;
\`\`\`

E a distribuição por plano, útil para ver onde está a receita:

\`\`\`sql:streaming
SELECT plano, COUNT(*) AS usuarios,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct
FROM usuarios
GROUP BY plano
ORDER BY usuarios DESC;
\`\`\`

O \`SUM(COUNT(*)) OVER ()\` é um truque elegante: a janela vazia soma as contagens de todos os grupos, dando o total para o percentual sem subconsulta.

### Ticket médio e receita por cliente

Na \`loja\`, duas métricas de dinheiro muito pedidas: **ticket médio** (receita ÷ pedidos) e **receita por cliente comprador**.

\`\`\`sql:loja
WITH receita AS (
  SELECT p.id, p.cliente_id, SUM(i.quantidade * i.preco_unit) AS valor
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY p.id
)
SELECT COUNT(*) AS pedidos,
       COUNT(DISTINCT cliente_id) AS compradores,
       ROUND(SUM(valor), 2) AS receita,
       ROUND(AVG(valor), 2) AS ticket_medio,
       ROUND(SUM(valor) / COUNT(DISTINCT cliente_id), 2) AS receita_por_comprador
FROM receita;
\`\`\`

Agregamos os itens **por pedido** primeiro. Se calculássemos \`AVG(i.quantidade * i.preco_unit)\` direto sobre os itens, teríamos o valor médio de um item, não de um pedido.

### Checklist de métricas confiáveis

- A definição de "ativo" e do período está escrita?
- Usou \`COUNT(DISTINCT usuario)\` ao contar pessoas?
- O denominador inclui quem não fez a ação (LEFT JOIN)?
- Excluiu cancelamentos, testes e usuários internos?
- O último período está incompleto?
- Os números batem com outra fonte (painel, financeiro)?`,
    quiz: [
      {
        "t": "mc",
        "q": "Por que o MAU não é a soma dos DAUs do mês?",
        "opts": [
          "A mesma pessoa contaria uma vez por dia",
          "O DAU ignora os usuários NULL",
          "O MAU usa AVG dos DAUs em vez de SUM",
          "O DAU conta só usuários novos"
        ],
        "a": 0,
        "exp": "MAU conta usuários distintos no mês inteiro. Somar DAUs conta pessoa-dia, não pessoa."
      },
      {
        "t": "mc",
        "q": "Na retenção mês a mês, por que usar LEFT JOIN entre os ativos de um mês e os do seguinte?",
        "opts": [
          "Para manter no denominador quem não voltou",
          "Para remover usuários duplicados no mês",
          "Para ordenar os meses",
          "Porque INNER JOIN não aceita datas"
        ],
        "a": 0,
        "exp": "Com INNER JOIN, só sobrariam os que voltaram e a retenção daria sempre 100%."
      },
      {
        "t": "fill",
        "q": "Complete para contar usuários únicos ativos.",
        "code": "SELECT COUNT(___ usuario_id) FROM visualizacoes;",
        "a": [
          "DISTINCT"
        ],
        "exp": "Sem DISTINCT você contaria sessões, não pessoas."
      },
      {
        "t": "query",
        "db": "streaming",
        "q": "Mostre `plano` e a quantidade de usuários distintos de cada plano que têm pelo menos uma visualização. (Há uma assinante nova que ainda não assistiu nada.)",
        "setup": "INSERT INTO usuarios (id, nome, pais, plano, criado_em) VALUES (31, 'Vera Lima', 'Brasil', 'premium', '2026-12-30');",
        "sol": "SELECT u.plano, COUNT(DISTINCT u.id) FROM usuarios u JOIN visualizacoes v ON v.usuario_id = u.id GROUP BY u.plano",
        "alt": [
          "SELECT plano, COUNT(*) FROM usuarios u WHERE EXISTS (SELECT 1 FROM visualizacoes v WHERE v.usuario_id = u.id) GROUP BY plano"
        ],
        "hint": "JOIN com visualizações e COUNT(DISTINCT).",
        "exp": "O JOIN repete o usuário a cada sessão; o DISTINCT garante que cada pessoa conte uma vez. E é o JOIN (não o `LEFT JOIN`) que deixa de fora a assinante que nunca assistiu nada."
      }
    ]
  },
  {
    id: "tut-coorte",
    cat: "Análise de dados",
    title: "Análise de coorte",
    level: 4,
    mins: 14,
    summary: "Agrupe clientes pela data de entrada e acompanhe quantos continuam comprando ao longo do tempo.",
    md: `Uma **coorte** é um grupo de pessoas que compartilham um ponto de partida: "clientes que fizeram a primeira compra em janeiro", "usuários que se cadastraram no segundo trimestre". A análise de coorte responde se o produto está **melhorando a capacidade de manter clientes** ao longo do tempo, algo que médias gerais escondem.

### Por que não basta olhar o total?

Imagine que as compras mensais estão subindo. Pode ser ótimo ou péssimo: talvez você esteja trazendo muita gente nova enquanto os antigos somem. A coorte separa os dois efeitos: cada linha é uma safra de clientes e cada coluna mostra quanto dessa safra continua ativa N períodos depois.

### O formato do resultado

| coorte | período 0 | período 1 | período 2 | ... |
|---|---|---|---|---|
| 2025-T1 | 8 | 2 | 1 | ... |
| 2025-T2 | 7 | 2 | 2 | ... |

O período 0 é sempre a coorte inteira (todo mundo está ativo no período em que entrou).

### Passo 1: o ponto de partida de cada cliente

Definimos a entrada como **a primeira compra não cancelada**:

\`\`\`sql:loja
SELECT cliente_id, MIN(data_pedido) AS primeira_compra
FROM pedidos
WHERE status <> 'cancelado'
GROUP BY cliente_id
ORDER BY primeira_compra
LIMIT 5;
\`\`\`

### Passo 2: o "relógio" de cada compra

Para cada compra, calculamos quantos meses se passaram desde a primeira. Um jeito robusto é converter cada data em "número de meses absolutos" (\`ano * 12 + mês\`) e subtrair:

\`\`\`sql:loja
WITH primeira AS (
  SELECT cliente_id, MIN(data_pedido) AS d0
  FROM pedidos WHERE status <> 'cancelado'
  GROUP BY cliente_id
)
SELECT p.cliente_id, pr.d0, p.data_pedido,
       (CAST(strftime('%Y', p.data_pedido) AS INTEGER) * 12 + CAST(strftime('%m', p.data_pedido) AS INTEGER))
     - (CAST(strftime('%Y', pr.d0) AS INTEGER) * 12 + CAST(strftime('%m', pr.d0) AS INTEGER)) AS meses_desde
FROM pedidos p
JOIN primeira pr ON pr.cliente_id = p.cliente_id
WHERE p.status <> 'cancelado'
ORDER BY p.cliente_id, p.data_pedido
LIMIT 8;
\`\`\`

Por que não usar \`julianday\` e dividir por 30? Porque meses têm tamanhos diferentes, e uma compra em 31/01 e outra em 01/02 ficariam a "0 meses" de distância, embora estejam em meses diferentes do calendário.

### Passo 3: montando a matriz

Com poucos dados, meses ficam esparsos; vamos agrupar em **trimestres** (períodos de 3 meses desde a primeira compra) e a coorte pelo trimestre de entrada. A agregação condicional transforma os períodos em colunas:

\`\`\`sql:loja
WITH primeira AS (
  SELECT cliente_id, MIN(data_pedido) AS d0
  FROM pedidos WHERE status <> 'cancelado'
  GROUP BY cliente_id
),
atividade AS (
  SELECT DISTINCT p.cliente_id,
         strftime('%Y', pr.d0) || '-T' || ((CAST(strftime('%m', pr.d0) AS INTEGER) + 2) / 3) AS coorte,
         ((CAST(strftime('%Y', p.data_pedido) AS INTEGER) * 12 + CAST(strftime('%m', p.data_pedido) AS INTEGER))
        - (CAST(strftime('%Y', pr.d0) AS INTEGER) * 12 + CAST(strftime('%m', pr.d0) AS INTEGER))) / 3 AS periodo
  FROM pedidos p
  JOIN primeira pr ON pr.cliente_id = p.cliente_id
  WHERE p.status <> 'cancelado'
)
SELECT coorte,
       COUNT(DISTINCT CASE WHEN periodo = 0 THEN cliente_id END) AS p0,
       COUNT(DISTINCT CASE WHEN periodo = 1 THEN cliente_id END) AS p1,
       COUNT(DISTINCT CASE WHEN periodo = 2 THEN cliente_id END) AS p2,
       COUNT(DISTINCT CASE WHEN periodo = 3 THEN cliente_id END) AS p3
FROM atividade
GROUP BY coorte
ORDER BY coorte;
\`\`\`

Detalhes que valem atenção:

- \`(mês + 2) / 3\` usa a **divisão inteira** a nosso favor: meses 1–3 viram 1, 4–6 viram 2, e assim por diante.
- O \`DISTINCT\` na CTE \`atividade\` garante que duas compras no mesmo período contem uma vez.
- \`COUNT(DISTINCT CASE ... END)\` conta clientes, ignorando os NULLs gerados quando o período não bate.

> Coortes recentes têm "buracos" à direita: elas ainda não viveram três trimestres. Zero ali não é abandono, é futuro. A Frida chama isso de "ainda não derrubei, mas vou".

### Passo 4: de contagem para percentual

A leitura fica mais fácil em percentual da coorte inicial. Basta dividir cada coluna por \`p0\`:

\`\`\`sql:loja
WITH primeira AS (
  SELECT cliente_id, MIN(data_pedido) AS d0
  FROM pedidos WHERE status <> 'cancelado'
  GROUP BY cliente_id
),
atividade AS (
  SELECT DISTINCT p.cliente_id,
         strftime('%Y', pr.d0) AS coorte,
         CAST(strftime('%Y', p.data_pedido) AS INTEGER) - CAST(strftime('%Y', pr.d0) AS INTEGER) AS ano_rel
  FROM pedidos p
  JOIN primeira pr ON pr.cliente_id = p.cliente_id
  WHERE p.status <> 'cancelado'
),
matriz AS (
  SELECT coorte,
         COUNT(DISTINCT CASE WHEN ano_rel = 0 THEN cliente_id END) AS a0,
         COUNT(DISTINCT CASE WHEN ano_rel = 1 THEN cliente_id END) AS a1
  FROM atividade
  GROUP BY coorte
)
SELECT coorte, a0 AS clientes,
       ROUND(100.0 * a1 / a0, 1) AS pct_voltou_ano_seguinte
FROM matriz
ORDER BY coorte;
\`\`\`

Aqui usamos coortes **anuais** e o ano-calendário seguinte, só para mostrar a variação. A coorte de 2026 aparece com 0% porque o ano seguinte dela ainda não aconteceu: é o mesmo "buraco à direita" de antes. Escolha o grão (mês, trimestre, ano) conforme o ritmo do negócio: apps de uso diário olham semanas; lojas de móveis olham anos.

### Variações úteis

- **Coorte de receita**: em vez de contar clientes, some o valor gasto por período. Mostra se as safras antigas gastam mais com o tempo.
- **Retenção acumulada** (*rolling*): "comprou no período N **ou depois**". É menos ruidosa.
- **Coorte por canal**: acrescente a origem do cliente ao agrupamento e compare safras de canais diferentes.

### Nos outros bancos

A lógica é idêntica; mudam as funções de data. PostgreSQL: \`date_trunc('month', d)\` e \`age()\`/\`EXTRACT\`; SQL Server: \`DATEDIFF(month, d0, d)\` (que conta fronteiras de mês, exatamente o que queremos); MySQL: \`TIMESTAMPDIFF(MONTH, d0, d)\` (que conta meses completos, um pouco diferente); Oracle: \`MONTHS_BETWEEN(d, d0)\`.`,
    quiz: [
      {
        "t": "mc",
        "q": "Na matriz trimestral do tutorial, uma cliente fez a primeira compra em 2025-03-20 e voltou a comprar em 2025-04-05. Onde a segunda compra é contada?",
        "opts": [
          "Coorte 2025-T1, período 0",
          "Coorte 2025-T1, período 1",
          "Coorte 2025-T2, período 0",
          "Coorte 2025-T2, período 1"
        ],
        "a": 0,
        "exp": "A coorte vem do trimestre da **primeira** compra (março, T1) e nunca muda para aquela cliente. Já o período conta meses desde a primeira compra, divididos por 3 com divisão inteira: de março para abril é 1 mês, e 1 / 3 = 0. Período 0 são os três primeiros meses de vida da cliente, não o trimestre do calendário; quem pensa no calendário marca período 1."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "Em que trimestre cai o mês 8, segundo a fórmula usada?",
        "code": "SELECT (8 + 2) / 3;",
        "opts": [
          "3",
          "3.33",
          "2",
          "4"
        ],
        "a": 0,
        "exp": "Divisão inteira: 10 / 3 = 3. Agosto está no 3º trimestre."
      },
      {
        "t": "mc",
        "q": "Uma coorte de entrada recente mostra 0 nos períodos 2 e 3. Qual é a leitura correta?",
        "opts": [
          "Esses períodos ainda não aconteceram para ela",
          "Todos os clientes da coorte abandonaram",
          "A consulta tem um erro no JOIN das coortes",
          "Faltou DISTINCT na contagem dos clientes"
        ],
        "a": 0,
        "exp": "Coortes recentes ainda não tiveram tempo de viver os períodos seguintes."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "Mostre `cliente_id` e a data da primeira compra não cancelada (`primeira`) de cada cliente.",
        "sol": "SELECT cliente_id, MIN(data_pedido) FROM pedidos WHERE status <> 'cancelado' GROUP BY cliente_id",
        "hint": "MIN com GROUP BY e filtro no WHERE.",
        "exp": "O WHERE remove cancelamentos antes do agrupamento; MIN pega a data mais antiga de cada cliente."
      }
    ]
  },
  {
    id: "tut-funil",
    cat: "Análise de dados",
    title: "Funil de vendas",
    level: 3,
    mins: 12,
    summary: "Meça cada etapa do caminho do cliente, as taxas de passagem e onde as pessoas desistem.",
    md: `Um **funil** mostra quantas pessoas chegam a cada etapa de um processo: cadastro, primeira compra, pagamento, entrega. A forma lembra um funil porque cada etapa perde gente. Seu trabalho é medir **quanto se perde em cada passagem** e ajudar o time a atacar o maior vazamento.

### Desenhando as etapas

Na \`loja\`, um caminho razoável é:

1. **Cadastrou**: está em \`clientes\`.
2. **Fez pedido**: tem linha em \`pedidos\`.
3. **Pagou**: tem pedido com linha em \`pagamentos\`.
4. **Recebeu**: tem pedido com status \`entregue\`.

Regra de ouro: cada etapa é medida **em pessoas distintas**, e uma pessoa só conta numa etapa se passou pelas anteriores. (Na prática, quem recebeu também pagou e pediu, mas confira: dados reais têm surpresas.)

### Funil em uma consulta

\`\`\`sql:loja
SELECT
  (SELECT COUNT(*) FROM clientes) AS cadastrou,
  (SELECT COUNT(DISTINCT cliente_id) FROM pedidos) AS fez_pedido,
  (SELECT COUNT(DISTINCT p.cliente_id)
     FROM pedidos p JOIN pagamentos pg ON pg.pedido_id = p.id) AS pagou,
  (SELECT COUNT(DISTINCT cliente_id) FROM pedidos WHERE status = 'entregue') AS recebeu;
\`\`\`

Funciona, mas fica difícil calcular taxas. Uma estrutura melhor é **uma linha por cliente com uma flag por etapa**, e depois somar as flags:

\`\`\`sql:loja
WITH etapas AS (
  SELECT c.id,
         1 AS cadastrou,
         MAX(CASE WHEN p.id IS NOT NULL THEN 1 ELSE 0 END) AS fez_pedido,
         MAX(CASE WHEN pg.id IS NOT NULL THEN 1 ELSE 0 END) AS pagou,
         MAX(CASE WHEN p.status = 'entregue' THEN 1 ELSE 0 END) AS recebeu
  FROM clientes c
  LEFT JOIN pedidos p     ON p.cliente_id = c.id
  LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
  GROUP BY c.id
)
SELECT SUM(cadastrou) AS cadastrou, SUM(fez_pedido) AS fez_pedido,
       SUM(pagou) AS pagou, SUM(recebeu) AS recebeu
FROM etapas;
\`\`\`

\`MAX\` dentro do grupo responde "o cliente passou por essa etapa **alguma vez**?". O \`LEFT JOIN\` mantém os clientes que pararam cedo.

### Funil vertical com taxas

Para exibir num gráfico de funil, o formato vertical (uma linha por etapa) é mais prático. Usamos \`UNION ALL\` para "despivotar" as colunas e \`LAG\` para a taxa em relação à etapa anterior:

\`\`\`sql:loja
WITH etapas AS (
  SELECT c.id,
         MAX(CASE WHEN p.id IS NOT NULL THEN 1 ELSE 0 END) AS pedido,
         MAX(CASE WHEN pg.id IS NOT NULL THEN 1 ELSE 0 END) AS pagamento,
         MAX(CASE WHEN p.status = 'entregue' THEN 1 ELSE 0 END) AS entrega
  FROM clientes c
  LEFT JOIN pedidos p     ON p.cliente_id = c.id
  LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
  GROUP BY c.id
),
funil AS (
  SELECT 1 AS ordem, 'cadastro' AS etapa, COUNT(*) AS pessoas FROM etapas
  UNION ALL SELECT 2, 'pedido',    SUM(pedido)    FROM etapas
  UNION ALL SELECT 3, 'pagamento', SUM(pagamento) FROM etapas
  UNION ALL SELECT 4, 'entrega',   SUM(entrega)   FROM etapas
)
SELECT etapa, pessoas,
       ROUND(100.0 * pessoas / FIRST_VALUE(pessoas) OVER (ORDER BY ordem), 1) AS pct_do_topo,
       ROUND(100.0 * pessoas / LAG(pessoas) OVER (ORDER BY ordem), 1) AS pct_da_anterior
FROM funil
ORDER BY ordem;
\`\`\`

- \`pct_do_topo\`: conversão acumulada desde o início.
- \`pct_da_anterior\`: taxa de passagem de cada degrau. **É aqui que se encontra o vazamento.**

No banco de exemplo, o único vazamento está no primeiro degrau: dos 40 cadastrados, 37 fizeram pedido, e esses 37 também pagaram e receberam algum pedido.

> A Frida tem um funil próprio: ouvir o pacote de sachê, correr para a cozinha, miar, receber. A taxa de passagem dela é de 100%, ela insiste.

### Funil de pedidos (estado atual)

Outra visão comum é o funil **dos pedidos** pelo status. Aqui o status é uma etapa única por pedido, então contamos quantos chegaram *pelo menos* até cada etapa:

\`\`\`sql:loja
SELECT
  COUNT(*) AS criados,
  SUM(CASE WHEN status IN ('pago','enviado','entregue') THEN 1 ELSE 0 END) AS pagos_ou_mais,
  SUM(CASE WHEN status IN ('enviado','entregue') THEN 1 ELSE 0 END) AS enviados_ou_mais,
  SUM(CASE WHEN status = 'entregue' THEN 1 ELSE 0 END) AS entregues,
  SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelados
FROM pedidos;
\`\`\`

### Funil com janela de tempo

Funis sérios exigem que a etapa seguinte aconteça **dentro de um prazo** (ex.: pagamento em até 48 horas depois do pedido). Isso evita misturar quem pagou na hora com quem pagou meses depois:

\`\`\`sql:loja
SELECT COUNT(*) AS pedidos_com_pagamento,
       SUM(CASE WHEN julianday(pg.pago_em) - julianday(p.data_pedido) <= 2 THEN 1 ELSE 0 END) AS pagos_em_48h
FROM pedidos p
JOIN pagamentos pg ON pg.pedido_id = p.id;
\`\`\`

Nos dados de exemplo, os 103 pagamentos caíram dentro do prazo (todos no mesmo dia do pedido); em dados reais, é comum essa taxa revelar um atraso.

### Cuidados

1. **Ordem das etapas**: confirme com o time de negócio; ela define a interpretação.
2. **Unidade**: pessoas ou pedidos? Não misture no mesmo funil.
3. **Período**: compare funis de coortes iguais (ex.: clientes cadastrados no mesmo mês).
4. **Duplicação**: JOINs com tabelas de eventos multiplicam linhas; use \`MAX\`/\`COUNT(DISTINCT)\`.
5. **Etapas puladas**: se alguém aparece na etapa 3 sem a 2, há bug de dados ou o processo não é linear.

### Como apresentar o resultado

Um funil bom de ler tem poucas etapas (quatro a seis), nomes que o time de negócio reconhece e as duas taxas lado a lado. Mostre também o número absoluto: uma queda de 50% para 25% parece dramática, mas pode significar duas pessoas em vez de quatro. Quando a amostra é pequena, como nos nossos bancos de exemplo, diga isso no relatório.

Por fim, funil é ponto de partida, não conclusão. Ao achar o degrau que mais perde gente, a próxima pergunta é **quem** são essas pessoas: quebre a etapa por cidade, por método de pagamento ou por mês de cadastro e procure o grupo que destoa. É aí que o SQL vira insight.`,
    quiz: [
      {
        "t": "mc",
        "q": "Por que usar MAX(CASE ...) agrupando por cliente ao montar o funil?",
        "opts": [
          "Marcar se o cliente passou pela etapa",
          "Pegar o maior valor de pedido do cliente",
          "Ordenar as etapas do funil",
          "Tirar os clientes sem pedido"
        ],
        "a": 0,
        "exp": "O MAX de flags 0/1 vira 1 se qualquer linha do cliente atingiu a etapa: marca se ele passou por ela pelo menos uma vez."
      },
      {
        "t": "mc",
        "q": "Qual métrica aponta melhor onde está o maior vazamento?",
        "opts": [
          "A taxa de passagem sobre a etapa anterior",
          "O número absoluto de pessoas no topo",
          "A soma das pessoas em todas as etapas",
          "A média de pedidos por cliente"
        ],
        "a": 0,
        "exp": "A taxa degrau a degrau mostra exatamente em qual passagem mais gente desiste."
      },
      {
        "t": "fill",
        "q": "Complete para comparar com a etapa anterior na ordem do funil.",
        "code": "SELECT etapa, pessoas, ___(pessoas) OVER (ORDER BY ordem) FROM funil;",
        "a": [
          "LAG"
        ],
        "exp": "LAG traz o valor da linha anterior na ordem definida."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "Mostre duas colunas: o número de clientes distintos com algum pedido e o número de clientes distintos com algum pedido entregue.",
        "sol": "SELECT COUNT(DISTINCT cliente_id), COUNT(DISTINCT CASE WHEN status = 'entregue' THEN cliente_id END) FROM pedidos",
        "alt": [
          "SELECT (SELECT COUNT(DISTINCT cliente_id) FROM pedidos), (SELECT COUNT(DISTINCT cliente_id) FROM pedidos WHERE status = 'entregue')"
        ],
        "hint": "COUNT(DISTINCT CASE ...)",
        "exp": "O CASE devolve NULL para pedidos não entregues, e COUNT(DISTINCT) ignora os NULLs."
      }
    ]
  },
  {
    id: "tut-duplicatas",
    cat: "Análise de dados",
    title: "Detectando duplicatas e limpando dados",
    level: 3,
    mins: 13,
    summary: "Encontre registros repetidos (exatos e quase iguais), escolha o sobrevivente e padronize textos.",
    md: `Dados duplicados inflam contagens, distorcem médias e geram e-mails repetidos para o mesmo cliente. Antes de qualquer análise séria, vale perguntar: **o que define que dois registros são a mesma coisa?**

### Defina a chave de negócio

Uma duplicata não é "duas linhas iguais em tudo" (os ids quase sempre diferem). É "duas linhas que representam o mesmo fato". Exemplos:

- Cliente: mesmo e-mail (ou mesmo CPF).
- Visualização: mesmo usuário, mesmo título, mesmo dia (se a regra for "uma por dia").
- Pagamento: mesmo pedido, mesmo valor, mesmo minuto.

### Encontrando grupos repetidos

O padrão é \`GROUP BY\` na chave de negócio com \`HAVING COUNT(*) > 1\`. No \`streaming\`, existe um usuário que aparece duas vezes vendo o mesmo título no mesmo dia:

\`\`\`sql:streaming
SELECT usuario_id, titulo_id, date(assistido_em) AS dia, COUNT(*) AS vezes
FROM visualizacoes
GROUP BY usuario_id, titulo_id, dia
HAVING COUNT(*) > 1;
\`\`\`

Para ver as linhas completas de cada grupo, junte de volta ou use uma janela:

\`\`\`sql:streaming
SELECT *
FROM (
  SELECT v.*,
         COUNT(*) OVER (PARTITION BY usuario_id, titulo_id, date(assistido_em)) AS vezes
  FROM visualizacoes v
)
WHERE vezes > 1
ORDER BY usuario_id, assistido_em;
\`\`\`

Pode ser duplicata (o app registrou duas vezes) ou comportamento real (assistiu de novo à noite). **Investigue antes de apagar**: compare horários e minutos assistidos.

### Escolhendo o sobrevivente com ROW_NUMBER

Quando a regra está clara, numere as linhas de cada grupo e mantenha a de número 1. O critério do \`ORDER BY\` define quem sobrevive (o mais recente, o mais completo, o de menor id):

\`\`\`sql:streaming
WITH numeradas AS (
  SELECT v.*,
         ROW_NUMBER() OVER (
           PARTITION BY usuario_id, titulo_id, date(assistido_em)
           ORDER BY minutos DESC, id
         ) AS rn
  FROM visualizacoes v
)
SELECT COUNT(*) AS antes,
       SUM(CASE WHEN rn = 1 THEN 1 ELSE 0 END) AS depois
FROM numeradas;
\`\`\`

Para apagar de verdade, o padrão é (não rode isto num banco de produção sem backup):

\`\`\`sql
DELETE FROM visualizacoes
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (
             PARTITION BY usuario_id, titulo_id, date(assistido_em)
             ORDER BY minutos DESC, id) AS rn
    FROM visualizacoes
  ) WHERE rn > 1
);
\`\`\`

> Regra da Frida para limpeza: primeiro conte, depois olhe, só então apague. E sempre dentro de uma transação, para poder dar \`ROLLBACK\`.

### Quase duplicatas: o texto sujo

O caso difícil são registros que deveriam ser iguais, mas diferem em detalhes: espaços, maiúsculas, acentos, pontuação. Veja uma lista de contatos bagunçada (montada na hora com \`VALUES\`):

\`\`\`sql:loja
WITH contatos(id, nome, email) AS (
  VALUES (1, 'Ana Souza',    'ana@exemplo.com'),
         (2, 'ana souza ',   'ANA@exemplo.com'),
         (3, 'Ana  Souza',   ' ana@exemplo.com'),
         (4, 'Bruno Lima',   'bruno@exemplo.com'),
         (5, 'Bruno Lima',   NULL)
)
SELECT lower(trim(email)) AS email_normalizado, COUNT(*) AS registros,
       group_concat(id) AS ids
FROM contatos
WHERE email IS NOT NULL
GROUP BY email_normalizado
HAVING COUNT(*) > 1;
\`\`\`

Padronizar antes de comparar resolve a maior parte dos casos. Para nomes, também vale trocar espaços duplos:

\`\`\`sql:loja
WITH contatos(id, nome) AS (
  VALUES (1, 'Ana Souza'), (2, 'ana souza '), (3, 'Ana  Souza')
)
SELECT id, nome,
       lower(trim(replace(replace(nome, '  ', ' '), '  ', ' '))) AS nome_limpo
FROM contatos;
\`\`\`

### Duplicatas nos dados reais da loja

E-mails já são \`UNIQUE\` em \`clientes\`, então duplicatas exatas de e-mail não entram. Mas nomes parecidos podem ser pessoas diferentes ou a mesma pessoa com e-mails diferentes. Veja quantos clientes compartilham o primeiro nome:

\`\`\`sql:loja
SELECT substr(nome, 1, instr(nome, ' ') - 1) AS primeiro_nome,
       COUNT(*) AS clientes,
       group_concat(nome, ' | ') AS nomes
FROM clientes
GROUP BY primeiro_nome
HAVING COUNT(*) > 1;
\`\`\`

Aqui são pessoas diferentes: mesmo primeiro nome não basta. Por isso a chave de negócio precisa de um identificador forte.

### Outras limpezas frequentes

- **Campos obrigatórios vazios**: \`WHERE email IS NULL OR trim(email) = ''\`.
- **Valores fora do domínio**: \`WHERE status NOT IN ('pendente','pago','enviado','entregue','cancelado')\`.
- **Números como texto**: \`WHERE typeof(valor) = 'text'\`.
- **Datas inválidas**: \`WHERE date(coluna) IS NULL AND coluna IS NOT NULL\` (o SQLite devolve NULL para datas que não entende).

\`\`\`sql:loja
SELECT COUNT(*) AS clientes_sem_email
FROM clientes
WHERE email IS NULL OR trim(email) = '';
\`\`\`

### Previna em vez de remediar

- Restrições \`UNIQUE\` na chave de negócio (inclusive compostas).
- Índices únicos sobre expressões normalizadas, como \`CREATE UNIQUE INDEX ux_email ON clientes(lower(email))\`, aceito por SQLite, PostgreSQL e Oracle (no MySQL 8.0.13+ a expressão vai entre parênteses extras; no SQL Server, indexa-se uma coluna computada).
- \`INSERT ... ON CONFLICT DO NOTHING\` (SQLite, PostgreSQL) ou \`INSERT IGNORE\` (MySQL) em cargas repetidas.
- Normalizar texto na entrada (trim, minúsculas para e-mail).`,
    quiz: [
      {
        "t": "mc",
        "q": "Qual padrão encontra grupos repetidos pela chave de negócio?",
        "opts": [
          "GROUP BY chave HAVING COUNT(*) > 1",
          "GROUP BY chave HAVING COUNT(*) = 1",
          "GROUP BY chave WHERE COUNT(*) > 1",
          "SELECT DISTINCT chave ORDER BY chave"
        ],
        "a": 0,
        "exp": "O GROUP BY junta pela chave e o HAVING mostra os grupos com mais de uma linha. Com `= 1` viriam os que não repetem, e o WHERE não aceita agregados (além de vir antes do GROUP BY)."
      },
      {
        "t": "mc",
        "q": "Com ROW_NUMBER() OVER (PARTITION BY chave ORDER BY id), quais linhas são as duplicatas a remover?",
        "opts": [
          "As com rn > 1",
          "As com rn = 1",
          "As com rn NULL",
          "Todas da partição"
        ],
        "a": 0,
        "exp": "A primeira de cada grupo (rn = 1) sobrevive; as demais são cópias."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "Qual é o resultado?",
        "code": "SELECT lower(trim('  ANA@Exemplo.com ')) = 'ana@exemplo.com';",
        "opts": [
          "1",
          "0",
          "NULL",
          "Dá erro"
        ],
        "a": 0,
        "exp": "trim remove os espaços e lower deixa tudo minúsculo; os textos ficam iguais."
      },
      {
        "t": "query",
        "db": "streaming",
        "q": "Mostre `usuario_id`, `titulo_id` e a quantidade de visualizações (3 colunas) para os pares usuário+título com mais de 2 visualizações.",
        "sol": "SELECT usuario_id, titulo_id, COUNT(*) FROM visualizacoes GROUP BY usuario_id, titulo_id HAVING COUNT(*) > 2",
        "hint": "GROUP BY nas duas colunas e HAVING.",
        "exp": "Agrupar pela chave composta e filtrar o grupo com HAVING é o padrão para achar repetições."
      }
    ]
  },
  {
    id: "tut-pivot",
    cat: "Análise de dados",
    title: "Pivotar e despivotar",
    level: 4,
    mins: 12,
    summary: "Transforme linhas em colunas (e o contrário) com agregação condicional e UNION ALL, e conheça o PIVOT de outros bancos.",
    md: `**Pivotar** é transformar valores de uma coluna em várias colunas: em vez de uma linha por (mês, status), uma linha por mês com uma coluna para cada status. **Despivotar** é o inverso: colunas viram linhas. Relatórios e planilhas adoram o formato largo; bancos e ferramentas de BI preferem o formato longo.

### Formato longo x formato largo

Longo (uma linha por combinação):

\`\`\`sql:loja
SELECT strftime('%Y', data_pedido) AS ano, status, COUNT(*) AS pedidos
FROM pedidos
GROUP BY ano, status
ORDER BY ano, status;
\`\`\`

Largo (uma linha por ano, uma coluna por status): é o que vamos construir.

### Pivotar com agregação condicional

O SQLite não tem operador \`PIVOT\`, e não precisa: a agregação condicional resolve, e funciona em **qualquer banco**.

\`\`\`sql:loja
SELECT strftime('%Y', data_pedido) AS ano,
       SUM(CASE WHEN status = 'pendente'  THEN 1 ELSE 0 END) AS pendente,
       SUM(CASE WHEN status = 'pago'      THEN 1 ELSE 0 END) AS pago,
       SUM(CASE WHEN status = 'enviado'   THEN 1 ELSE 0 END) AS enviado,
       SUM(CASE WHEN status = 'entregue'  THEN 1 ELSE 0 END) AS entregue,
       SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) AS cancelado,
       COUNT(*) AS total
FROM pedidos
GROUP BY ano
ORDER BY ano;
\`\`\`

A receita: \`GROUP BY\` na coluna que vira **linha**; um \`CASE\` por valor que vira **coluna**; a agregação define o que vai na célula (contagem, soma, média).

### Pivotando valores, não só contagens

Nota média de cada gênero por plano de assinatura:

\`\`\`sql:streaming
SELECT t.genero,
       ROUND(AVG(CASE WHEN u.plano = 'básico'  THEN a.nota END), 2) AS basico,
       ROUND(AVG(CASE WHEN u.plano = 'padrão'  THEN a.nota END), 2) AS padrao,
       ROUND(AVG(CASE WHEN u.plano = 'premium' THEN a.nota END), 2) AS premium
FROM avaliacoes a
JOIN usuarios u ON u.id = a.usuario_id
JOIN titulos t  ON t.id = a.titulo_id
GROUP BY t.genero
ORDER BY t.genero;
\`\`\`

Note que **não** há \`ELSE 0\` aqui: com \`AVG\`, um zero entraria na média e puxaria o valor para baixo. Sem \`ELSE\`, as linhas de outros planos viram NULL e são ignoradas. Uma célula NULL no resultado significa "nenhuma avaliação daquele plano".

> Para contar, \`ELSE 0\`. Para média, sem \`ELSE\`. A Frida decorou isso do jeito dela: zero sachês na tigela não é a mesma coisa que tigela inexistente.

### Pivô com total por linha e por coluna

Um total geral no rodapé sai com \`UNION ALL\`. Repare no truque da coluna de ordenação, para o total ficar por último:

\`\`\`sql:loja
WITH base AS (
  SELECT strftime('%Y', p.data_pedido) AS ano, pg.metodo, pg.valor
  FROM pagamentos pg
  JOIN pedidos p ON p.id = pg.pedido_id
),
pivo AS (
  SELECT 0 AS ord, ano,
         ROUND(SUM(CASE WHEN metodo = 'pix'    THEN valor ELSE 0 END), 2) AS pix,
         ROUND(SUM(CASE WHEN metodo = 'cartão' THEN valor ELSE 0 END), 2) AS cartao,
         ROUND(SUM(CASE WHEN metodo = 'boleto' THEN valor ELSE 0 END), 2) AS boleto,
         ROUND(SUM(valor), 2) AS total
  FROM base GROUP BY ano
  UNION ALL
  SELECT 1, 'TOTAL',
         ROUND(SUM(CASE WHEN metodo = 'pix'    THEN valor ELSE 0 END), 2),
         ROUND(SUM(CASE WHEN metodo = 'cartão' THEN valor ELSE 0 END), 2),
         ROUND(SUM(CASE WHEN metodo = 'boleto' THEN valor ELSE 0 END), 2),
         ROUND(SUM(valor), 2)
  FROM base
)
SELECT ano, pix, cartao, boleto, total FROM pivo ORDER BY ord, ano;
\`\`\`

PostgreSQL, SQL Server e Oracle oferecem \`GROUP BY ROLLUP(...)\` (o MySQL usa \`GROUP BY ... WITH ROLLUP\` e, desde a 8.4.3, também aceita \`ROLLUP(...)\`), que gera subtotais automaticamente; o SQLite não tem \`ROLLUP\`, daí o \`UNION ALL\`.

### Despivotar com UNION ALL

O caminho inverso: colunas viram linhas. Útil quando você recebe uma planilha larga e precisa analisar no formato longo.

\`\`\`sql:loja
WITH largo(ano, pix, cartao, boleto) AS (
  VALUES ('2025', 100, 250, 40),
         ('2026', 180, 300, 25)
)
SELECT ano, 'pix' AS metodo, pix AS valor FROM largo
UNION ALL
SELECT ano, 'cartão', cartao FROM largo
UNION ALL
SELECT ano, 'boleto', boleto FROM largo
ORDER BY ano, metodo;
\`\`\`

Uma alternativa mais compacta é um \`CROSS JOIN\` com uma lista de rótulos e um \`CASE\` escolhendo a coluna:

\`\`\`sql:loja
WITH largo(ano, pix, cartao, boleto) AS (
  VALUES ('2025', 100, 250, 40), ('2026', 180, 300, 25)
),
metodos(m) AS (VALUES ('pix'), ('cartão'), ('boleto'))
SELECT l.ano, m.m AS metodo,
       CASE m.m WHEN 'pix' THEN l.pix WHEN 'cartão' THEN l.cartao ELSE l.boleto END AS valor
FROM largo l
CROSS JOIN metodos m
ORDER BY l.ano, metodo;
\`\`\`

### PIVOT e UNPIVOT em outros bancos

- **SQL Server** e **Oracle** têm operadores \`PIVOT\` e \`UNPIVOT\`. Exemplo no SQL Server:

\`\`\`sql
SELECT ano, [pix], [cartão], [boleto]
FROM (SELECT YEAR(pago_em) AS ano, metodo, valor FROM pagamentos) AS fonte
PIVOT (SUM(valor) FOR metodo IN ([pix], [cartão], [boleto])) AS p;
\`\`\`

- **PostgreSQL** tem a função \`crosstab\` na extensão \`tablefunc\`, e muita gente prefere \`FILTER\`: \`SUM(valor) FILTER (WHERE metodo = 'pix')\`.
- **MySQL** não tem \`PIVOT\`: use agregação condicional.

Em todos eles, as colunas do pivô precisam ser **conhecidas na hora de escrever a consulta**. Para colunas dinâmicas (um mês novo vira coluna nova), é preciso gerar o SQL dinamicamente na aplicação ou em um procedimento; o mais comum, porém, é devolver o formato longo e deixar a ferramenta de BI pivotar.`,
    quiz: [
      {
        "t": "mc",
        "q": "Ao pivotar uma **média** com CASE, por que não usar ELSE 0?",
        "opts": [
          "Os zeros entrariam na média e a distorceriam",
          "Porque AVG não aceita zero entre os valores",
          "Porque AVG com CASE daria erro de tipo",
          "Porque o resultado ficaria em texto"
        ],
        "a": 0,
        "exp": "Sem ELSE, as linhas de outras categorias viram NULL e AVG as ignora."
      },
      {
        "t": "mc",
        "q": "Qual técnica despivota colunas em linhas em qualquer banco?",
        "opts": [
          "UNION ALL de vários SELECTs, um por coluna",
          "SUM(CASE ...) agrupando por coluna",
          "DISTINCT sobre todas as colunas",
          "ROW_NUMBER() sobre cada coluna"
        ],
        "a": 0,
        "exp": "Cada SELECT transforma uma coluna em linhas com um rótulo; o UNION ALL empilha tudo. O SUM(CASE ...) faz o caminho contrário: pivota linhas em colunas."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Esta é uma célula do pivô em que nenhuma linha casa com a condição (veja os gatos laranja abaixo). Qual é o resultado?",
        "show": ["SELECT nome, cor, castrado FROM gatos WHERE cor = 'laranja'"],
        "code": "SELECT cor,\n       SUM(CASE WHEN castrado = 0 THEN 1 END) AS nao_castrados\nFROM gatos\nWHERE cor = 'laranja'\nGROUP BY cor;",
        "opts": [
          "laranja | NULL",
          "laranja | 0",
          "Nenhuma linha",
          "Dá erro"
        ],
        "a": 0,
        "exp": "Os 4 gatos laranja são castrados, então o `CASE` sem `ELSE` vira NULL nas 4 linhas, e `SUM` de só NULLs é NULL, não 0. No pivô isso aparece como célula vazia e estraga contas como `total - nao_castrados`. Para contagens, use `ELSE 0` (ou `COALESCE(SUM(...), 0)`); para médias, deixe sem `ELSE`, senão os zeros entram na média."
      },
      {
        "t": "query",
        "db": "gatos",
        "q": "Mostre uma linha por `cor` com duas colunas de contagem: castrados e não castrados (3 colunas: cor, castrados, nao_castrados).",
        "sol": "SELECT cor, SUM(CASE WHEN castrado = 1 THEN 1 ELSE 0 END), SUM(CASE WHEN castrado = 0 THEN 1 ELSE 0 END) FROM gatos GROUP BY cor",
        "alt": [
          "SELECT cor, SUM(castrado), SUM(1 - castrado) FROM gatos GROUP BY cor"
        ],
        "hint": "GROUP BY cor e um SUM(CASE ...) por coluna.",
        "exp": "Agregação condicional: cada CASE escolhe as linhas que entram na sua coluna."
      }
    ]
  },
  {
    id: "tut-normalizacao",
    cat: "Modelagem",
    title: "Normalização passo a passo (1FN a 3FN)",
    level: 3,
    mins: 15,
    summary: "De uma planilha bagunçada a um modelo limpo: anomalias, dependências e as três primeiras formas normais.",
    md: `Normalizar é organizar tabelas para que **cada fato seja guardado uma única vez**. O objetivo não é burocracia: é evitar as *anomalias*, situações em que inserir, alterar ou apagar um dado deixa o banco contraditório. Vamos partir de uma planilha de pedidos típica, do jeito que ela costuma chegar.

### A planilha bagunçada

\`\`\`sql:loja
WITH planilha(pedido, data, cliente, cidade_cliente, telefone, produtos, total) AS (
  VALUES
    (101, '2025-03-02', 'Ana Souza',  'São Paulo',      '11 93456-7788', 'Ração Premium 3kg; Arranhador Torre', 389.80),
    (102, '2025-03-05', 'Bruno Lima', 'Rio de Janeiro', '21 97766-2233', 'Caneca Térmica',                       59.90),
    (103, '2025-03-09', 'Ana Souza',  'Sao Paulo',      '11 93456-7788', 'Caixa de Areia; Fonte de Água Pet',    210.00)
)
SELECT * FROM planilha;
\`\`\`

Problemas que você já consegue enxergar:

- A coluna \`produtos\` tem **vários valores numa célula**. Como contar quantas caixas de areia foram vendidas?
- Os dados da Ana aparecem duas vezes, e já **divergiram** ("São Paulo" e "Sao Paulo").
- Para mudar o telefone da Ana, é preciso alterar todas as linhas dela (**anomalia de atualização**).
- Não dá para cadastrar um cliente que ainda não comprou (**anomalia de inserção**).
- Se apagarmos o pedido 102, perdemos tudo o que sabíamos do Bruno (**anomalia de exclusão**).

### Dependência funcional: a ideia central

Dizemos que **B depende funcionalmente de A** (A → B) quando, conhecendo A, você sabe B com certeza. Na planilha:

- \`pedido → data, cliente\` (cada pedido tem uma data e um cliente).
- \`cliente → cidade_cliente, telefone\` (a cidade é do cliente, não do pedido).
- \`(pedido, produto) → quantidade\` (a quantidade é de cada item do pedido; a planilha nem chega a registrá-la, outro sinal de que falta uma tabela de itens).

As formas normais são regras sobre **de quem cada coluna depende**.

### 1ª Forma Normal: valores atômicos

**Regra**: cada célula guarda um único valor, e não há grupos repetidos (\`produto1\`, \`produto2\`, \`produto3\`).

Separar a lista de produtos em linhas é o primeiro passo. Aqui, uma CTE recursiva quebra o texto nos pontos e vírgulas:

\`\`\`sql:loja
WITH planilha(pedido, produtos) AS (
  VALUES (101, 'Ração Premium 3kg; Arranhador Torre'),
         (102, 'Caneca Térmica'),
         (103, 'Caixa de Areia; Fonte de Água Pet')
),
sep(pedido, item, resto) AS (
  SELECT pedido, '', produtos || ';' FROM planilha
  UNION ALL
  SELECT pedido,
         trim(substr(resto, 1, instr(resto, ';') - 1)),
         substr(resto, instr(resto, ';') + 1)
  FROM sep
  WHERE resto <> ''
)
SELECT pedido, item AS produto
FROM sep
WHERE item <> ''
ORDER BY pedido;
\`\`\`

Agora a chave da tabela passa a ser \`(pedido, produto)\`.

### 2ª Forma Normal: nada depende de parte da chave

**Regra**: estar na 1FN e toda coluna que não é chave depender da **chave inteira**, não de um pedaço dela. Só importa quando a chave é composta.

Na linguagem formal: nenhum atributo **não primo** (que não faz parte de *nenhuma* chave candidata) pode depender de parte de uma chave candidata.

Com a chave \`(pedido, produto)\`, a coluna \`data\` depende só de \`pedido\`; o preço do catálogo depende só de \`produto\`. São **dependências parciais**. A solução é separar:

- \`pedidos(pedido, data, cliente)\`
- \`itens_pedido(pedido, produto, quantidade, preco_unit)\`
- \`produtos(produto, nome, preco)\`

Repare: \`itens_pedido\` guarda \`preco_unit\` mesmo existindo \`produtos.preco\`. Não é redundância: é o **preço praticado naquela venda**, um fato diferente do preço atual do catálogo. Saber distinguir isso é parte do trabalho de modelagem.

### 3ª Forma Normal: nada depende de coluna não chave

**Regra**: estar na 2FN e nenhuma coluna não chave depender de **outra coluna não chave** (dependência transitiva).

Em \`pedidos(pedido, data, cliente, cidade_cliente, telefone)\`, temos \`pedido → cliente → cidade_cliente\`. A cidade depende do cliente, não do pedido. Separando:

- \`clientes(id, nome, cidade, telefone)\`
- \`pedidos(id, data, cliente_id)\`

Um resumo muito citado: na 3FN, toda coluna depende **da chave, da chave inteira e de nada além da chave**.

Essa é a versão de bolso. A definição formal diz: para toda dependência X → A (com A fora de X), **X é superchave** ou **A é primo** (faz parte de alguma chave candidata). Essa brecha do "A é primo" é exatamente o que separa a 3FN da BCNF.

> A Frida resume normalização assim: cada coisa no seu potinho. Ração num, água noutro, e o vaso... bom, o vaso no chão.

### O resultado: o banco loja

O banco \`loja\` do app já está normalizado nesse espírito. Veja como a informação volta a se juntar com JOINs:

\`\`\`sql:loja
SELECT p.id AS pedido, p.data_pedido, c.nome AS cliente, c.cidade,
       pr.nome AS produto, i.quantidade, i.preco_unit
FROM pedidos p
JOIN clientes c      ON c.id = p.cliente_id
JOIN itens_pedido i  ON i.pedido_id = p.id
JOIN produtos pr     ON pr.id = i.produto_id
WHERE p.id = 1;
\`\`\`

E o total do pedido deixa de ser uma coluna digitada (que pode ficar errada) para virar um **cálculo**:

\`\`\`sql:loja
SELECT pedido_id, ROUND(SUM(quantidade * preco_unit), 2) AS total_itens
FROM itens_pedido
WHERE pedido_id IN (1, 2, 3)
GROUP BY pedido_id;
\`\`\`

### Além da 3FN

**BCNF** (Boyce-Codd): para toda dependência X → A (com A fora de X), X precisa ser superchave, sem a brecha do "A é primo".

O exemplo clássico é \`aulas(aluno, disciplina, professor)\`, com duas regras: cada aluno tem um único professor por disciplina (\`aluno, disciplina → professor\`) e cada professor dá uma só disciplina (\`professor → disciplina\`). As chaves candidatas são (aluno, disciplina) e (aluno, professor), então \`disciplina\` é primo e a tabela está na 3FN. Mas viola a BCNF: \`professor\` determina \`disciplina\` sem ser superchave.

Separar em \`(professor, disciplina)\` e \`(aluno, professor)\` é **sem perda** (juntando, os dados voltam), mas a regra "um professor por disciplina para cada aluno" deixa de ser garantida por uma chave.

**4FN e 5FN** tratam dependências multivaloradas e de junção; aparecem pouco no dia a dia.

Na prática, chegar à 3FN resolve a imensa maioria dos sistemas transacionais.

### Quando desnormalizar

Normalizar otimiza **escritas consistentes**. Para **leitura analítica** (relatórios, BI), às vezes vale juntar tabelas de propósito: um modelo dimensional, uma tabela de resumo, uma coluna de total pré-calculada. Desnormalize **conscientemente**, sabendo qual processo mantém a cópia atualizada. E guarde a versão normalizada como fonte da verdade.

### Checklist para revisar um modelo

1. Alguma célula guarda listas, vírgulas ou JSON que você precisa filtrar? (1FN)
2. Com chave composta, alguma coluna depende só de parte dela? (2FN)
3. Alguma coluna descreve outra coluna em vez da linha? (3FN)
4. Existe algum total digitado que poderia ser calculado?
5. Os nomes de tabelas e colunas dizem claramente o que guardam?`,
    quiz: [
      {
        "t": "mc",
        "q": "Uma coluna `telefones` com \"1111-1111, 2222-2222\" viola qual forma normal?",
        "opts": [
          "1FN",
          "2FN",
          "3FN",
          "Nenhuma"
        ],
        "a": 0,
        "exp": "A 1FN exige valores atômicos: um valor por célula."
      },
      {
        "t": "mc",
        "q": "Na tabela `pedidos(id, data, cliente_id, cidade_cliente)`, qual é o problema?",
        "opts": [
          "Viola a 3FN",
          "Viola a 2FN",
          "Viola a 1FN",
          "Falta uma chave composta"
        ],
        "a": 0,
        "exp": "Dependência transitiva: id → cliente_id → cidade_cliente. A cidade depende do cliente, não do pedido, e deve ficar em `clientes`. Não é 2FN porque a chave tem uma coluna só."
      },
      {
        "t": "mc",
        "q": "Por que `itens_pedido.preco_unit` não é redundância em relação a `produtos.preco`?",
        "opts": [
          "Guarda o preço da venda, que pode mudar depois",
          "É exigido pelo SQLite em toda tabela de itens",
          "A tabela produtos não tem coluna de preço",
          "É parte da chave primária de itens_pedido"
        ],
        "a": 0,
        "exp": "O preço do catálogo muda; o preço da venda é um fato histórico e precisa ser guardado."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "Mostre `pedido_id` e o total dos itens (soma de quantidade × preco_unit) de cada pedido, para todos os pedidos.",
        "sol": "SELECT pedido_id, SUM(quantidade * preco_unit) FROM itens_pedido GROUP BY pedido_id",
        "hint": "GROUP BY pedido_id.",
        "exp": "Num modelo normalizado, o total é derivado dos itens em vez de ser digitado."
      }
    ]
  },
  {
    id: "tut-dimensional",
    cat: "Modelagem",
    title: "Modelagem dimensional (fato e dimensão, esquema estrela)",
    level: 4,
    mins: 14,
    summary: "Como os data warehouses organizam dados para análise: grão, fatos, dimensões, esquema estrela e dimensões que mudam com o tempo.",
    md: `O modelo normalizado é ótimo para registrar operações sem contradição. Para **analisar** milhões de linhas, porém, as equipes de dados costumam usar outro desenho: a **modelagem dimensional**, popularizada por Ralph Kimball. Ela organiza os dados em torno de **fatos** (o que aconteceu, com números) e **dimensões** (o contexto: quem, o quê, quando, onde).

### Fatos e dimensões

- **Tabela fato**: uma linha por evento de negócio, com **métricas** numéricas (quantidade, valor) e chaves para as dimensões. Costuma ser longa e estreita.
- **Tabela dimensão**: descreve o contexto com **atributos** textuais usados para filtrar e agrupar (nome do produto, categoria, cidade, mês). Costuma ser curta e larga.

Na \`loja\`, o fato natural é a **venda de um item**; as dimensões são produto (com categoria), cliente (com cidade e estado), data e status do pedido.

### O grão: a decisão mais importante

O **grão** responde: "uma linha da tabela fato representa exatamente o quê?". Para nós: *um produto dentro de um pedido*. Declarar o grão antes de qualquer coisa evita o erro mais caro do BI: misturar níveis (por exemplo, colocar o frete, que é do pedido, numa tabela de itens, e somá-lo várias vezes).

### Montando a estrela

No esquema **estrela**, a tabela fato fica no centro e cada dimensão se liga a ela por uma chave, como pontas de uma estrela. Vamos simular a estrela com CTEs sobre a \`loja\`:

\`\`\`sql:loja
WITH dim_produto AS (
  SELECT pr.id AS produto_key, pr.nome AS produto, c.nome AS categoria
  FROM produtos pr JOIN categorias c ON c.id = pr.categoria_id
),
dim_cliente AS (
  SELECT id AS cliente_key, nome, cidade, estado FROM clientes
),
fato_vendas AS (
  SELECT i.pedido_id, i.produto_id AS produto_key, p.cliente_id AS cliente_key,
         p.data_pedido AS data_key, p.status,
         i.quantidade, i.quantidade * i.preco_unit AS valor
  FROM itens_pedido i
  JOIN pedidos p ON p.id = i.pedido_id
)
SELECT dp.categoria, dc.estado,
       SUM(f.quantidade) AS unidades,
       ROUND(SUM(f.valor), 2) AS receita
FROM fato_vendas f
JOIN dim_produto dp ON dp.produto_key = f.produto_key
JOIN dim_cliente dc ON dc.cliente_key = f.cliente_key
WHERE f.status <> 'cancelado'
GROUP BY dp.categoria, dc.estado
ORDER BY receita DESC
LIMIT 8;
\`\`\`

Repare no formato das consultas dimensionais: **fato no FROM, dimensões nos JOINs, atributos no GROUP BY, métricas nas agregações**. Toda pergunta segue esse molde, o que facilita a vida das ferramentas de BI.

### A dimensão de data

Quase todo modelo dimensional tem uma \`dim_data\` com uma linha por dia e atributos prontos: ano, trimestre, mês, nome do mês, dia da semana, feriado, fim de semana. Ela evita repetir \`strftime\` em toda consulta e permite filtros como "só dias úteis".

\`\`\`sql:loja
WITH RECURSIVE dias(d) AS (
  SELECT '2025-01-01'
  UNION ALL
  SELECT date(d, '+1 day') FROM dias WHERE d < '2025-01-14'
)
SELECT d AS data_key,
       CAST(strftime('%Y', d) AS INTEGER) AS ano,
       (CAST(strftime('%m', d) AS INTEGER) + 2) / 3 AS trimestre,
       CAST(strftime('%m', d) AS INTEGER) AS mes,
       CASE strftime('%w', d) WHEN '0' THEN 'dom' WHEN '1' THEN 'seg' WHEN '2' THEN 'ter'
            WHEN '3' THEN 'qua' WHEN '4' THEN 'qui' WHEN '5' THEN 'sex' ELSE 'sáb' END AS dia_semana,
       CASE WHEN strftime('%w', d) IN ('0', '6') THEN 1 ELSE 0 END AS fim_de_semana
FROM dias;
\`\`\`

### Tipos de tabela fato

| Tipo | Grão | Exemplo |
|---|---|---|
| Transacional | um evento | cada item vendido |
| Snapshot periódico | um período | saldo de cada conta no fim do mês |
| Snapshot acumulado | um processo | um pedido, com datas de cada etapa |

Exemplo de snapshot periódico no \`banco\`: o movimento líquido de cada conta por mês (um snapshot completo guardaria também o saldo no fim do mês).

\`\`\`sql:banco
SELECT conta_id, strftime('%Y-%m', data) AS mes,
       ROUND(SUM(CASE WHEN tipo IN ('depósito','pix recebido','transferência recebida')
                      THEN valor ELSE -valor END), 2) AS movimento_liquido,
       COUNT(*) AS transacoes
FROM transacoes
GROUP BY conta_id, mes
ORDER BY conta_id, mes
LIMIT 10;
\`\`\`

### Métricas aditivas e não aditivas

- **Aditivas**: podem ser somadas em qualquer dimensão (receita, quantidade).
- **Semiaditivas**: somam em algumas dimensões, mas não no tempo (saldo: somar saldos de contas faz sentido; somar o saldo de janeiro com o de fevereiro, não).
- **Não aditivas**: percentuais e médias. Guarde numerador e denominador e calcule a razão no fim.

> Somar percentuais é como somar o tamanho de dois gatos e achar que deu um gato maior. A Frida não aceita a comparação.

### Estrela x floco de neve

No **floco de neve** (*snowflake*), as dimensões são normalizadas: \`dim_produto\` aponta para uma \`dim_categoria\` separada. Economiza espaço, mas exige mais JOINs. A recomendação clássica é preferir a estrela, com dimensões "achatadas", porque as consultas ficam mais simples e os bancos analíticos lidam bem com a repetição.

### Dimensões que mudam com o tempo (SCD)

O cliente mudou de cidade. As vendas antigas devem aparecer na cidade antiga ou na nova? As estratégias têm nome:

- **Tipo 1**: sobrescreve. A história passa a mostrar a cidade nova. Simples, perde o passado.
- **Tipo 2**: cria uma nova linha na dimensão com \`valido_de\`, \`valido_ate\` e uma nova chave substituta. A venda antiga aponta para a versão antiga. Preserva a história.
- **Tipo 3**: guarda o valor anterior numa coluna extra (\`cidade_anterior\`). Útil para uma única mudança.

O tipo 2 é o mais comum em data warehouses. Por isso dimensões usam **chaves substitutas** próprias, e não o id do sistema de origem.

### Onde isso vive na prática

Data warehouses como BigQuery, Snowflake, Redshift, Azure Synapse e o próprio PostgreSQL hospedam esses modelos. Ferramentas como o dbt ajudam a construir fatos e dimensões com SQL versionado. O vocabulário (grão, fato, dimensão, SCD) é cobrado em entrevistas de engenharia e análise de dados.`,
    quiz: [
      {
        "t": "mc",
        "q": "O que é o grão de uma tabela fato?",
        "opts": [
          "O que exatamente uma linha representa",
          "Quantas colunas a tabela fato tem",
          "A dimensão de data ligada ao fato",
          "O índice principal da tabela fato"
        ],
        "a": 0,
        "exp": "Definir o grão (ex.: um item de um pedido) é o primeiro passo e evita misturar níveis."
      },
      {
        "t": "mc",
        "q": "Saldo bancário no fim do mês é que tipo de métrica?",
        "opts": [
          "Semiaditiva",
          "Aditiva",
          "Não aditiva",
          "Dimensão"
        ],
        "a": 0,
        "exp": "Soma-se entre contas, mas não ao longo do tempo."
      },
      {
        "t": "mc",
        "q": "Qual estratégia de SCD preserva a história criando uma nova linha com datas de validade?",
        "opts": [
          "Tipo 2",
          "Tipo 1",
          "Tipo 3",
          "Tipo 0"
        ],
        "a": 0,
        "exp": "O tipo 2 versiona a dimensão; o tipo 1 sobrescreve; o tipo 3 guarda só o valor anterior."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "No estilo dimensional, mostre o nome da categoria e a quantidade total de unidades vendidas (soma de `quantidade` em itens_pedido), considerando todos os pedidos (2 colunas).",
        "sol": "SELECT c.nome, SUM(i.quantidade) FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id JOIN categorias c ON c.id = p.categoria_id GROUP BY c.nome",
        "hint": "Fato (itens) no FROM, dimensões nos JOINs.",
        "exp": "A métrica vem da tabela fato e o atributo de agrupamento, da dimensão."
      }
    ]
  },
  {
    id: "tut-indices",
    cat: "Desempenho",
    title: "Índices explicados",
    level: 3,
    mins: 14,
    summary: "O que é um índice B-tree, quando ele ajuda, quando atrapalha e como projetar índices compostos e de cobertura.",
    md: `Um índice é uma **estrutura auxiliar e ordenada** que permite achar linhas sem ler a tabela inteira. É a diferença entre procurar um nome folheando o livro todo e ir direto ao índice remissivo. Bem usados, índices transformam consultas de segundos em milissegundos; mal usados, deixam escritas lentas e ocupam espaço à toa.

### Como funciona (B-tree)

A estrutura mais comum é a **árvore B** (B-tree; o SQLite usa B-trees nos índices e a variação B+tree nas tabelas). Ela guarda os valores da coluna **em ordem**, junto com um ponteiro para a linha. Por estar ordenada, permite:

- **Busca por igualdade**: \`WHERE email = 'x'\`.
- **Busca por intervalo**: \`WHERE data BETWEEN a AND b\`, \`WHERE preco > 100\`.
- **Ordenação pronta**: \`ORDER BY\` na mesma ordem do índice dispensa ordenar.
- **Prefixos de texto**: \`LIKE 'abc%'\` (em condições específicas).

Nos bancos servidores (PostgreSQL, MySQL/InnoDB, SQL Server, Oracle), o índice chamado de "B-tree" é, na prática, uma **B+tree**: os valores ficam todos nas folhas, e as folhas são encadeadas em ordem. Achado o começo de um intervalo, o banco só segue a corrente de folhas, e é isso que torna as buscas por intervalo baratas.

Uma busca numa árvore B custa algo proporcional a log(n): em uma tabela de 1 milhão de linhas, umas poucas leituras de página em vez de milhares.

### Vendo o efeito no SQLite

O comando \`EXPLAIN QUERY PLAN\` mostra como o banco pretende executar a consulta. Em \`clientes\`, \`email\` é \`UNIQUE\`, e o SQLite cria um índice automaticamente para garantir isso:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE email = 'alice.alves1@exemplo.com';
\`\`\`

O plano diz \`SEARCH clientes USING INDEX sqlite_autoindex_clientes_1 (email=?)\`: busca direta. Agora filtre por uma coluna sem índice:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade = 'Brasília';
\`\`\`

\`SCAN clientes\` significa ler a tabela inteira. Para 40 linhas não faz diferença; para 40 milhões, faz.

### Criando índices

\`\`\`sql
CREATE INDEX idx_clientes_cidade ON clientes (cidade);
CREATE UNIQUE INDEX ux_produtos_nome ON produtos (nome);
DROP INDEX idx_clientes_cidade;
\`\`\`

Rode o mesmo plano depois de criar o índice em \`cidade\` (no app, o banco volta ao original a cada execução, então pode testar à vontade):

\`\`\`sql:loja
CREATE INDEX idx_clientes_cidade ON clientes (cidade);
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE cidade = 'Brasília';
\`\`\`

Agora o plano mostra \`SEARCH clientes USING INDEX idx_clientes_cidade (cidade=?)\`. Os índices existentes ficam no catálogo:

\`\`\`sql:loja
SELECT name, tbl_name FROM sqlite_schema WHERE type = 'index';
\`\`\`

### Chaves primárias já são índices

No SQLite, uma coluna \`INTEGER PRIMARY KEY\` é o próprio \`rowid\`, a chave de organização da tabela: buscas por ela são as mais rápidas possíveis.

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM pedidos WHERE id = 42;
\`\`\`

Em outros bancos o equivalente é o **índice clusterizado**: no MySQL (InnoDB), a tabela é fisicamente organizada pela chave primária; no SQL Server, pelo índice clusterizado, que por padrão é o da chave primária. No PostgreSQL, as tabelas são *heaps* e todos os índices são secundários.

### Atenção: chaves estrangeiras não ganham índice automático

O SQLite, o PostgreSQL, o SQL Server e o Oracle **não** criam índice para chaves estrangeiras (o MySQL InnoDB cria). E elas são usadas em quase todo JOIN:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT p.id, p.data_pedido
FROM pedidos p
WHERE p.cliente_id = 7;
\`\`\`

\`SCAN p\`: sem índice em \`pedidos.cliente_id\`, buscar os pedidos de um cliente lê a tabela toda. Indexar colunas de FK usadas em JOINs e filtros é uma das melhorias mais comuns.

### Índices compostos e a regra do prefixo

Um índice em \`(cliente_id, data_pedido)\` está ordenado primeiro por cliente e, dentro de cada cliente, por data. Ele serve para:

- \`WHERE cliente_id = 7\`
- \`WHERE cliente_id = 7 AND data_pedido >= '2026-01-01'\`
- \`WHERE cliente_id = 7 ORDER BY data_pedido\`

Mas **não** permite descer direto até as datas num \`WHERE data_pedido >= '2026-01-01'\` sozinho, porque as datas estão espalhadas entre os clientes. É a **regra do prefixo à esquerda**: a busca direta no índice começa pela primeira coluna. Na chave composta de \`itens_pedido (pedido_id, produto_id)\` dá para ver isso:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM itens_pedido WHERE produto_id = 3;
\`\`\`

O plano é \`SCAN\`: \`produto_id\` é a segunda coluna do índice. Já com \`pedido_id\`:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM itens_pedido WHERE pedido_id = 3;
\`\`\`

A regra do prefixo é a regra principal, mas não a história toda. Há dois jeitos de um índice ainda ajudar quando o filtro é só na segunda coluna:

**Varredura completa do índice.** Se o índice tem todas as colunas de que a consulta precisa (ele *cobre* a consulta), ler o índice inteiro costuma ser mais barato que ler a tabela. Veja o SQLite fazer isso:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT pedido_id FROM itens_pedido WHERE produto_id = 3;
\`\`\`

O plano diz \`SCAN itens_pedido USING COVERING INDEX\`: ainda é uma varredura (lê tudo), só que de uma estrutura menor.

**Skip scan.** Quando a primeira coluna tem **poucos valores distintos**, o otimizador pode fazer uma busca direta para cada valor dela, "pulando" de grupo em grupo. Oracle (desde o 9i), MySQL (8.0.13+, se a consulta só usar colunas do índice), PostgreSQL (18+) e o próprio SQLite (quando o \`ANALYZE\` mostrou poucos valores distintos) sabem fazer isso. Com muitos valores distintos na primeira coluna, não compensa.

Regra prática para ordenar colunas num índice composto: **igualdades primeiro, depois intervalos ou ordenação**.

> Índice composto é como a estante da Frida: organizada por cômodo e, dentro do cômodo, por altura. Achar "a prateleira mais alta da sala" é fácil; "todas as prateleiras altas da casa" dá trabalho.

### Índice de cobertura

Se o índice contém **todas as colunas que a consulta usa**, o banco nem precisa visitar a tabela. O plano mostra \`COVERING INDEX\`:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT email FROM clientes ORDER BY email;
\`\`\`

O SQL Server permite acrescentar colunas só para cobertura com \`INCLUDE (...)\`; o PostgreSQL também, desde a versão 11.

### O que impede o uso do índice

- **Funções na coluna**: \`WHERE lower(email) = 'x'\` não usa o índice em \`email\`. Solução: índice de expressão (\`CREATE INDEX ... ON clientes (lower(email))\`, aceito por SQLite, PostgreSQL e Oracle, e pelo MySQL 8.0.13+ com parênteses extras) ou normalizar o dado na gravação.
- **Curinga no começo**: \`LIKE '%gato'\`.
- **Conversões implícitas** de tipo entre a coluna e o valor.
- **Filtro pouco seletivo**: a *seletividade* de um filtro é a fração das linhas que passa nele. Um filtro que devolve 0,1% da tabela é muito seletivo; um que devolve metade é pouco seletivo, e aí ler tudo sequencialmente pode ser mais barato, e o otimizador escolhe o \`SCAN\` de propósito.

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM clientes WHERE lower(email) = 'alice.alves1@exemplo.com';
\`\`\`

### Índices parciais

Indexe só as linhas que importam. Se as consultas quase sempre buscam pedidos pendentes:

\`\`\`sql
CREATE INDEX idx_pedidos_pendentes ON pedidos (data_pedido) WHERE status = 'pendente';
\`\`\`

SQLite e PostgreSQL suportam índices parciais; o SQL Server tem os *filtered indexes*.

### O custo dos índices

Cada índice precisa ser atualizado em todo \`INSERT\`, \`UPDATE\` (das colunas indexadas) e \`DELETE\`. Tabelas com muitas escritas e dez índices ficam lentas para gravar. Ocupam disco e memória também. Por isso:

1. Crie índices a partir de **consultas reais** e lentas, não por palpite.
2. Confira o plano antes e depois.
3. Remova índices que ninguém usa (PostgreSQL mostra isso em \`pg_stat_user_indexes\`; SQL Server em \`sys.dm_db_index_usage_stats\`).
4. No SQLite, rode \`ANALYZE\` para o otimizador conhecer a distribuição dos dados.`,
    quiz: [
      {
        "t": "mc",
        "q": "Um índice em (cliente_id, data_pedido) ajuda qual filtro?",
        "opts": [
          "WHERE cliente_id = 7 AND data_pedido >= '2026-01-01'",
          "WHERE data_pedido >= '2026-01-01' AND frete > 10",
          "WHERE status = 'pago'",
          "WHERE frete > 10 AND status = 'pago'"
        ],
        "a": 0,
        "exp": "Pela regra do prefixo à esquerda, a busca direta no índice começa pela primeira coluna (cliente_id), e a data refina dentro de cada cliente. Só pela data, no máximo o banco varreria o índice ou tentaria um skip scan, que não compensa com muitos clientes distintos."
      },
      {
        "t": "mc",
        "q": "O que significa `SCAN clientes` no EXPLAIN QUERY PLAN?",
        "opts": [
          "Leitura da tabela inteira",
          "Busca por índice",
          "Uso de índice de cobertura",
          "Erro de sintaxe"
        ],
        "a": 0,
        "exp": "SCAN percorre todas as linhas; SEARCH usa um índice ou a chave para ir direto."
      },
      {
        "t": "mc",
        "q": "Por que `WHERE lower(email) = 'x'` não usa um índice em `email`?",
        "opts": [
          "O índice guarda email, não lower(email)",
          "lower não existe no SQLite",
          "Índices só servem para números",
          "Porque email é UNIQUE e não aceita função"
        ],
        "a": 0,
        "exp": "A função transforma a coluna; o índice só ajuda se for criado sobre a mesma expressão."
      },
      {
        "t": "fill",
        "q": "Complete o comando que mostra o plano de execução no SQLite.",
        "code": "___ SELECT * FROM pedidos WHERE id = 1;",
        "a": [
          "EXPLAIN QUERY PLAN"
        ],
        "exp": "EXPLAIN QUERY PLAN mostra a estratégia em alto nível (SCAN, SEARCH, índices usados)."
      }
    ]
  },
  {
    id: "tut-planos",
    cat: "Desempenho",
    title: "Lendo planos de execução",
    level: 4,
    mins: 13,
    summary: "Interprete EXPLAIN QUERY PLAN no SQLite e saiba onde olhar em PostgreSQL, MySQL, SQL Server e Oracle.",
    md: `Quando uma consulta está lenta, adivinhar o motivo é perda de tempo. O **plano de execução** mostra o que o banco realmente decidiu fazer: quais tabelas lê inteiras, quais índices usa, em que ordem junta as tabelas, onde precisa ordenar. Ler planos é uma habilidade que separa quem "escreve SQL" de quem "resolve problemas de SQL".

### Como o banco escolhe um plano

O **otimizador** gera várias estratégias possíveis para a mesma consulta e estima o custo de cada uma com base em estatísticas (quantas linhas, quantos valores distintos, se há índice). Ele escolhe a mais barata **estimada**. Por isso estatísticas desatualizadas levam a planos ruins, e por isso o plano pode mudar quando a tabela cresce.

### EXPLAIN QUERY PLAN no SQLite

O SQLite mostra uma árvore resumida. Cada linha tem um \`detail\` com palavras-chave:

| Palavra | Significado |
|---|---|
| \`SCAN t\` | lê a tabela inteira |
| \`SCAN t USING COVERING INDEX i\` | lê o índice inteiro, sem tocar a tabela |
| \`SEARCH t USING INDEX i (col=?)\` | busca pelo índice |
| \`SEARCH t USING INTEGER PRIMARY KEY (rowid=?)\` | busca pela chave |
| \`USE TEMP B-TREE FOR ORDER BY\` | precisou ordenar à parte |
| \`USE TEMP B-TREE FOR GROUP BY\` | precisou ordenar para agrupar |
| \`CORRELATED SCALAR SUBQUERY\` | subconsulta reexecutada por linha |
| \`MATERIALIZE\` / \`CO-ROUTINE\` | subconsulta ou CTE calculada à parte |
| \`AUTOMATIC INDEX\` | índice temporário criado só para esta consulta |
| \`BLOOM FILTER\` | filtro rápido que evita buscas sem chance de par |

### Exemplo 1: um JOIN simples

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT c.nome, p.id, p.data_pedido
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
WHERE c.estado = 'SP';
\`\`\`

Leitura: o SQLite lê \`pedidos\` inteira (\`SCAN p\`) e, para cada pedido, busca o cliente pela chave primária (\`SEARCH c USING INTEGER PRIMARY KEY\`). A ordem das linhas no plano é a ordem dos laços: a primeira tabela é o laço externo. Repare que o banco escolheu começar por \`pedidos\`, mesmo com o filtro em \`clientes\`: como não há índice em \`pedidos.cliente_id\`, começar por clientes exigiria ler \`pedidos\` inteira para cada cliente de SP.

### Exemplo 2: ordenação sem índice

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT id, data_pedido FROM pedidos ORDER BY data_pedido DESC LIMIT 5;
\`\`\`

\`USE TEMP B-TREE FOR ORDER BY\`: o banco lê tudo e ordena numa estrutura temporária. Com um índice em \`data_pedido\`, ele leria o índice já na ordem e pararia nos 5 primeiros. Ordenações temporárias em tabelas grandes consomem memória e disco: são um bom sinal de onde criar índice.

### Exemplo 3: subconsulta correlacionada

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT c.nome,
       (SELECT COUNT(*) FROM pedidos p WHERE p.cliente_id = c.id) AS pedidos
FROM clientes c;
\`\`\`

\`CORRELATED SCALAR SUBQUERY\` com um \`SCAN p\` dentro: para **cada** cliente, a tabela de pedidos é lida inteira. Com 40 clientes, não faz diferença; com 1 milhão de clientes e 50 milhões de pedidos, é um desastre. Duas saídas: indexar \`pedidos.cliente_id\` ou reescrever com agregação e JOIN:

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT c.nome, COALESCE(t.n, 0) AS pedidos
FROM clientes c
LEFT JOIN (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) t
  ON t.cliente_id = c.id;
\`\`\`

Agora os pedidos são lidos **uma vez** e agrupados (\`MATERIALIZE t\`). Para juntar o resultado aos clientes, o SQLite chega a criar um índice temporário sobre ele (\`AUTOMATIC COVERING INDEX\`) e um \`BLOOM FILTER\`, um filtro rápido que descarta de cara as buscas que não teriam par. Quando o otimizador cria índices automáticos com frequência numa consulta, é um sinal de que um índice permanente ajudaria.

> Plano bom não é o que tem menos linhas, é o que lê menos dados. A Frida aplica o mesmo princípio: por que andar a casa toda se o sachê está na cozinha?

### Exemplo 4: IN com subconsulta

\`\`\`sql:loja
EXPLAIN QUERY PLAN
SELECT * FROM pedidos
WHERE id IN (SELECT pedido_id FROM pagamentos WHERE metodo = 'pix');
\`\`\`

\`LIST SUBQUERY\`: a subconsulta é calculada uma vez, vira uma lista, e cada id é buscado pela chave. Eficiente.

### O EXPLAIN de verdade

\`EXPLAIN\` (sem \`QUERY PLAN\`) no SQLite mostra os **opcodes** da máquina virtual interna, útil para quem estuda o motor, mas pouco prático no dia a dia. Fique com o \`EXPLAIN QUERY PLAN\`.

### Nos outros bancos

**PostgreSQL**: \`EXPLAIN\` mostra o plano estimado; \`EXPLAIN ANALYZE\` executa de verdade e mostra tempos e linhas reais; acrescente \`BUFFERS\` para ver leituras de página (no PostgreSQL 18+, o \`EXPLAIN ANALYZE\` já as mostra sozinho).

\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM pedidos WHERE cliente_id = 7;
-- saída ilustrativa:
-- Seq Scan on pedidos  (cost=0.00..2.50 rows=3 width=40) (actual time=... rows=4 loops=1)
--   Filter: (cliente_id = 7)
\`\`\`

Nós comuns: \`Seq Scan\`, \`Index Scan\`, \`Index Only Scan\`, \`Bitmap Heap Scan\`, \`Nested Loop\`, \`Hash Join\`, \`Merge Join\`, \`Sort\`, \`HashAggregate\`. O ponto de ouro: compare \`rows\` estimado com \`rows\` real. Diferenças grandes indicam estatísticas ruins (rode \`ANALYZE\`).

**MySQL**: \`EXPLAIN\` devolve uma tabela com a coluna \`type\` (\`ALL\` = varredura completa, \`index\`, \`range\`, \`ref\`, \`eq_ref\`, \`const\`, do pior para o melhor), \`key\` (índice usado) e \`rows\` (estimativa). Desde a 8.0.18, \`EXPLAIN ANALYZE\` mostra tempos reais.

**SQL Server**: planos gráficos no SSMS (estimado com Ctrl+L, real com Ctrl+M) ou \`SET SHOWPLAN_XML ON\`. Procure \`Table Scan\`/\`Clustered Index Scan\` onde esperava \`Index Seek\`, operadores \`Key Lookup\` em excesso e avisos (triângulos amarelos) de conversão implícita.

**Oracle**: \`EXPLAIN PLAN FOR <consulta>;\` seguido de \`SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);\`. Operações como \`TABLE ACCESS FULL\`, \`INDEX RANGE SCAN\`, \`HASH JOIN\` e \`NESTED LOOPS\`.

### Roteiro para investigar uma consulta lenta

1. Meça: quanto tempo leva e quantas linhas devolve?
2. Olhe o plano: onde há varredura completa de tabela grande?
3. Os filtros e JOINs têm índice nas colunas certas, na ordem certa?
4. Há ordenação ou agrupamento temporário que um índice evitaria?
5. Há subconsulta reexecutada por linha?
6. As estimativas batem com a realidade? Atualize estatísticas.
7. Mude **uma coisa por vez** e meça de novo.`,
    quiz: [
      {
        "t": "mc",
        "q": "Num plano do SQLite aparece `USE TEMP B-TREE FOR ORDER BY`. O que isso indica?",
        "opts": [
          "Ordenação extra: nenhum índice dá a ordem",
          "Que a consulta usa índice de cobertura",
          "Que houve erro ao ordenar",
          "Que a tabela é temporária"
        ],
        "a": 0,
        "exp": "O banco precisou montar uma estrutura temporária para ordenar. Um índice na coluna do ORDER BY pode evitar isso."
      },
      {
        "t": "mc",
        "q": "No PostgreSQL, qual comando executa a consulta e mostra linhas e tempos reais?",
        "opts": [
          "EXPLAIN ANALYZE",
          "EXPLAIN",
          "EXPLAIN VERBOSE",
          "SHOW PLAN"
        ],
        "a": 0,
        "exp": "EXPLAIN mostra só a estimativa (com VERBOSE, mais detalhada, mas ainda sem executar); EXPLAIN ANALYZE executa e mede."
      },
      {
        "t": "mc",
        "q": "No MySQL, qual valor da coluna `type` do EXPLAIN indica varredura completa da tabela?",
        "opts": [
          "ALL",
          "const",
          "ref",
          "eq_ref"
        ],
        "a": 0,
        "exp": "ALL é a leitura de todas as linhas; const e eq_ref estão entre os melhores casos."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "Qual tipo de acesso o SQLite usa aqui?",
        "code": "EXPLAIN QUERY PLAN SELECT * FROM pedidos WHERE id = 10;",
        "opts": [
          "SEARCH pela chave primária",
          "SCAN da tabela inteira",
          "SEARCH por índice de cobertura",
          "SEARCH por índice automático"
        ],
        "a": 0,
        "exp": "id é INTEGER PRIMARY KEY (o rowid); a busca vai direto à linha."
      }
    ]
  },
  {
    id: "tut-transacoes",
    cat: "Desempenho",
    title: "Transações, isolamento e concorrência",
    level: 5,
    mins: 14,
    summary: "ACID, BEGIN/COMMIT/ROLLBACK, savepoints, níveis de isolamento, anomalias de concorrência e como o SQLite trava o banco.",
    md: `Uma **transação** agrupa vários comandos numa unidade indivisível: ou tudo acontece, ou nada acontece. Ela é o que impede uma transferência bancária de tirar o dinheiro de uma conta sem colocá-lo na outra quando o servidor cai no meio do caminho.

### ACID

As garantias de uma transação têm um acrônimo famoso:

- **Atomicidade**: tudo ou nada.
- **Consistência**: a transação leva o banco de um estado válido a outro estado válido (restrições respeitadas).
- **Isolamento**: transações simultâneas não enxergam o trabalho pela metade umas das outras (em graus que veremos adiante).
- **Durabilidade**: depois do \`COMMIT\`, o dado sobrevive a quedas de energia.

### Os comandos

\`\`\`sql
BEGIN;                       -- ou BEGIN TRANSACTION / START TRANSACTION (MySQL)
UPDATE contas SET saldo = saldo - 500 WHERE id = 2;
UPDATE contas SET saldo = saldo + 500 WHERE id = 3;
COMMIT;                      -- confirma tudo
-- ou ROLLBACK;              -- desfaz tudo
\`\`\`

Sem \`BEGIN\` explícito, a maioria dos bancos trabalha em **autocommit**: cada comando é uma transação à parte. O Oracle é diferente: um comando DML abre uma transação implicitamente e ela fica aberta até \`COMMIT\` ou \`ROLLBACK\`.

Antes de mexer no dinheiro, uma boa prática é verificar a regra de negócio com uma consulta. Veja as contas envolvidas:

\`\`\`sql:banco
SELECT id, titular, saldo FROM contas WHERE id IN (2, 3);
\`\`\`

E simule o resultado da transferência sem alterar nada, calculando os saldos que ficariam:

\`\`\`sql:banco
SELECT id, titular, saldo AS antes,
       saldo + CASE id WHEN 2 THEN -500 WHEN 3 THEN 500 END AS depois
FROM contas
WHERE id IN (2, 3);
\`\`\`

> A Frida também faz transações: ou ela derruba o vaso **e** sai correndo, ou não derruba. Meio vaso, nunca.

### Savepoints: desfazer só um pedaço

Dentro de uma transação, \`SAVEPOINT\` cria um ponto de retorno:

\`\`\`sql:banco
BEGIN;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao)
VALUES (2, 'pix enviado', 500, '2026-12-20 10:00:00', 'aluguel');
SAVEPOINT antes_da_taxa;
INSERT INTO transacoes (conta_id, tipo, valor, data, descricao)
VALUES (2, 'pagamento', 2, '2026-12-20 10:00:00', 'taxa');
ROLLBACK TO antes_da_taxa;   -- desfaz só a taxa
COMMIT;                      -- o Pix fica

SELECT tipo, valor, descricao
FROM transacoes
WHERE data = '2026-12-20 10:00:00';
\`\`\`

O SELECT final mostra só o Pix do aluguel: a taxa foi desfeita pelo \`ROLLBACK TO\`.

No SQL Server a sintaxe é \`SAVE TRANSACTION nome\` e \`ROLLBACK TRANSACTION nome\`.

### Anomalias de concorrência

Quando duas transações rodam ao mesmo tempo, sem isolamento suficiente, aparecem fenômenos com nome:

- **Leitura suja** (*dirty read*): ler um dado que outra transação alterou, mas ainda não confirmou (e que pode ser desfeito).
- **Leitura não repetível**: ler a mesma linha duas vezes e obter valores diferentes, porque alguém confirmou uma alteração no meio.
- **Leitura fantasma** (*phantom*): repetir uma consulta com \`WHERE\` e ver aparecerem linhas novas inseridas por outra transação.
- **Atualização perdida** (*lost update*): duas transações leem o saldo 100, cada uma soma 10 e grava 110. Uma das somas sumiu.
- **Desvio de escrita** (*write skew*): duas transações leem o mesmo conjunto, cada uma altera uma linha diferente com base no que leu, e juntas violam uma regra ("pelo menos um médico de plantão").

### Níveis de isolamento do padrão SQL

O padrão define quatro níveis pelos fenômenos que cada um proíbe:

| Nível | Leitura suja | Não repetível | Fantasma |
|---|---|---|---|
| READ UNCOMMITTED | pode | pode | pode |
| READ COMMITTED | não | pode | pode |
| REPEATABLE READ | não | não | pode |
| SERIALIZABLE | não | não | não |

Essa tabela é **incompleta**. Um estudo clássico (Berenson e outros, 1995) mostrou que proibir esses três fenômenos não basta para que o resultado seja *serializável*, isto é, equivalente a rodar as transações uma depois da outra em **alguma** ordem. Faltam a atualização perdida e o desvio de escrita, e falta um nível que quase todo banco moderno usa:

| Nível | Leitura suja | Não repetível | Fantasma | Atualização perdida | Desvio de escrita |
|---|---|---|---|---|---|
| READ COMMITTED | não | pode | pode | pode | pode |
| Snapshot (SI) | não | não | não | não | **pode** |
| Serializável de verdade | não | não | não | não | não |

No **isolamento de snapshot** (SI), cada transação lê uma foto do banco tirada no início dela, e, se duas transações alteram a **mesma** linha, a segunda a confirmar é abortada. Duas transações que alteram linhas **diferentes** não conflitam, e é por isso que o SI deixa passar o desvio de escrita do médico de plantão.

### Cada banco implementa do seu jeito

- **PostgreSQL**: padrão READ COMMITTED. Nunca permite leitura suja (READ UNCOMMITTED se comporta como READ COMMITTED). Seu REPEATABLE READ é *snapshot*: evita fantasmas e aborta a transação quando detecta uma atualização concorrente da mesma linha, mas permite o desvio de escrita. O SERIALIZABLE usa o SSI (*serializable snapshot isolation*): detecta os padrões perigosos e aborta uma das transações, que a aplicação deve repetir. Esse sim é serializável.
- **MySQL (InnoDB)**: padrão REPEATABLE READ. O SELECT comum lê o *snapshot*, mas UPDATE, DELETE e \`SELECT ... FOR UPDATE\` leem a versão **atual** da linha e costumam usar travas de intervalo (*next-key locks*; numa busca exata por índice único, travam só a linha). Por isso o fluxo "ler no app → calcular → gravar o valor" sofre **atualização perdida** mesmo em REPEATABLE READ, se você não usar \`FOR UPDATE\`. O SERIALIZABLE do InnoDB transforma os SELECTs comuns em leituras com trava compartilhada (quando o autocommit está desligado).
- **SQL Server**: padrão READ COMMITTED com travas; com a opção \`READ_COMMITTED_SNAPSHOT\` passa a usar versões de linha (é o padrão no Azure SQL Database). O nível SNAPSHOT é isolamento de snapshot (permite desvio de escrita); o SERIALIZABLE usa travas de intervalo de chave e é serializável.
- **Oracle**: padrão READ COMMITTED baseado em versões. O nível que ele chama de SERIALIZABLE é, na verdade, isolamento de *snapshot*: evita leitura suja, não repetível e fantasma, mas **permite o desvio de escrita**.
- **SQLite**: as transações são **serializáveis**, porque só um escritor atua por vez no banco inteiro.

> Moral da Frida: o nome do nível não garante o comportamento. Leia a documentação do seu banco antes de confiar no "SERIALIZABLE".

Para evitar o desvio de escrita onde o nível não ajuda, trave as linhas lidas com \`SELECT ... FOR UPDATE\`, *materialize* o conflito (todas as transações gravam numa mesma linha "árbitro", como a do plantão do dia) ou use um SERIALIZABLE de verdade e repita a transação quando ela for abortada.

\`\`\`sql
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
-- SQL Server: vale para a sessão dali em diante; MySQL: vale para a próxima transação;
-- PostgreSQL: logo depois do BEGIN (ou BEGIN ISOLATION LEVEL SERIALIZABLE)
\`\`\`

### Como o SQLite lida com concorrência

O SQLite é um banco **embutido**, num único arquivo. Ele permite muitos leitores, mas **um escritor por vez** no arquivo inteiro:

- \`BEGIN DEFERRED\` (padrão): só trava quando precisa.
- \`BEGIN IMMEDIATE\`: reserva o direito de escrita já no início; evita que duas transações leiam e depois briguem para escrever.
- \`BEGIN EXCLUSIVE\`: no modo tradicional, bloqueia até leitores.
- No modo **WAL** (\`PRAGMA journal_mode = WAL\`), leitores não bloqueiam o escritor e vice-versa. É o modo recomendado para apps.

Se outro processo segura a trava, você recebe \`SQLITE_BUSY\` ("database is locked"). Configure \`PRAGMA busy_timeout\` para esperar em vez de falhar na hora.

### Evitando a atualização perdida

1. **Atualize com expressão**, não com valor calculado na aplicação: \`UPDATE contas SET saldo = saldo - 500 WHERE id = 2\` em vez de ler 12000 e gravar 11500.
2. **Trave o que vai alterar**: \`SELECT ... FOR UPDATE\` (PostgreSQL, MySQL, Oracle) ou a dica \`WITH (UPDLOCK)\` no SQL Server.
3. **Controle otimista**: uma coluna \`versao\`; o \`UPDATE ... WHERE id = 2 AND versao = 7\` só funciona se ninguém mudou antes. Se zero linhas forem afetadas, releia e tente de novo.

### Boas práticas

- Transações **curtas**: nunca espere ação do usuário com uma transação aberta.
- Acesse tabelas **na mesma ordem** em todo o código para evitar *deadlocks* (duas transações esperando uma pela outra). Quando acontece, o banco escolhe uma vítima e a desfaz; a aplicação deve tentar de novo.
- Em cargas grandes no SQLite, agrupe milhares de \`INSERT\` numa transação: fica dezenas de vezes mais rápido do que um commit por linha.
- Teste o caminho de erro: o \`ROLLBACK\` acontece mesmo quando algo falha?`,
    quiz: [
      {
        "t": "mc",
        "q": "Qual propriedade ACID garante que, após o COMMIT, o dado sobrevive a uma queda de energia?",
        "opts": [
          "Durabilidade",
          "Atomicidade",
          "Isolamento",
          "Consistência"
        ],
        "a": 0,
        "exp": "Durabilidade é a garantia de persistência após a confirmação."
      },
      {
        "t": "mc",
        "q": "Você repete a mesma consulta na transação e aparecem linhas novas inseridas por outra transação. Qual é a anomalia?",
        "opts": [
          "Leitura fantasma",
          "Leitura suja",
          "Atualização perdida",
          "Deadlock"
        ],
        "a": 0,
        "exp": "Fantasmas são linhas novas que passam a satisfazer o WHERE entre duas leituras."
      },
      {
        "t": "mc",
        "q": "Qual é o nível de isolamento padrão do PostgreSQL?",
        "opts": [
          "READ COMMITTED",
          "REPEATABLE READ",
          "SERIALIZABLE",
          "READ UNCOMMITTED"
        ],
        "a": 0,
        "exp": "PostgreSQL, SQL Server e Oracle usam READ COMMITTED por padrão; o MySQL InnoDB usa REPEATABLE READ."
      },
      {
        "t": "mc",
        "q": "Duas sessões leem ao mesmo tempo o saldo 1000 da conta 1. A aplicação calcula o novo valor e cada uma grava o seu: `UPDATE contas SET saldo = 800 WHERE id = 1` (saque de 200) e `UPDATE contas SET saldo = 700 WHERE id = 1` (saque de 300). O que acontece e como evitar?",
        "opts": [
          "Um saque se perde (fica 800 ou 700); use `SET saldo = saldo - 200`",
          "O saldo termina em 500, porque o banco aplica os dois UPDATEs em sequência",
          "O segundo UPDATE sempre falha com deadlock",
          "Só acontece em READ UNCOMMITTED; em READ COMMITTED o saldo fica certo"
        ],
        "a": 0,
        "exp": "É a atualização perdida: cada sessão grava um valor calculado sobre uma leitura antiga, e quem grava por último apaga o efeito da outra. Em READ COMMITTED, o padrão de PostgreSQL, SQL Server e Oracle, isso acontece sem erro nenhum, e no REPEATABLE READ padrão do MySQL também. `SET saldo = saldo - 200` usa o valor atual no momento da gravação; travar a linha antes de ler (`SELECT ... FOR UPDATE`) ou o controle otimista com uma coluna `versao` também resolvem."
      },
      {
        "t": "mc",
        "q": "Regra: pelo menos um médico de plantão. Ana e Bruno estão de plantão; cada um, numa transação, confere que o outro continua de plantão e se tira da escala. Os dois confirmam no Oracle em SERIALIZABLE. O que acontece?",
        "opts": [
          "Os dois confirmam e ninguém fica de plantão (desvio de escrita)",
          "O Oracle aborta a segunda transação, porque SERIALIZABLE sempre equivale a rodar em série",
          "As duas transações entram em deadlock",
          "A segunda transação lê o dado não confirmado da primeira"
        ],
        "a": 0,
        "exp": "O SERIALIZABLE do Oracle é isolamento de snapshot. Cada transação alterou uma linha diferente, então o snapshot não vê conflito. Para impedir, use `SELECT ... FOR UPDATE` nas linhas lidas, uma linha árbitro que todos atualizam, ou um SERIALIZABLE de verdade, como o do PostgreSQL (SSI)."
      }
    ]
  },
  {
    id: "tut-comparativo-bancos",
    cat: "Bancos do mercado",
    title: "PostgreSQL x MySQL x SQL Server x Oracle x SQLite",
    level: 3,
    mins: 15,
    summary: "Onde cada banco brilha e uma tabela de diferenças de sintaxe: limitar linhas, autoincremento, concatenação, upsert, agregação de texto, datas, booleanos e maiúsculas.",
    md: `Quem trabalha com dados raramente usa um banco só. A empresa pode ter o sistema principal em PostgreSQL, um legado em Oracle, o ERP em SQL Server e um app móvel com SQLite. O núcleo do SQL é o mesmo em todos, mas os detalhes mudam o suficiente para quebrar uma consulta. Este guia junta as diferenças que mais aparecem no dia a dia.

### Um retrato de cada um

- **PostgreSQL**: código aberto, muito fiel ao padrão SQL, extensível (tipos próprios, extensões como PostGIS para mapas e pgvector para vetores). Tipos ricos: \`jsonb\`, arrays, intervalos. Escolha frequente para sistemas novos.
- **MySQL**: código aberto (mantido pela Oracle; o MariaDB é um derivado da comunidade), muito popular na web, simples de operar. Desde a versão 8.0 tem CTEs e funções de janela.
- **SQL Server**: da Microsoft, forte no mundo corporativo, integrado a ferramentas como SSMS, Power BI e Azure. O dialeto se chama **T-SQL**.
- **Oracle Database**: veterano do mercado corporativo, presente em bancos, telecom e governo; dialeto com PL/SQL para procedimentos. As versões recentes se chamam 23ai e 26ai.
- **SQLite**: uma biblioteca, não um servidor. O banco é um arquivo. Está em celulares, navegadores, carros e no próprio app Frida. Ideal para apps e uso local; não foi feito para muitos escritores simultâneos.

### Tabela de diferenças de sintaxe

| Tarefa | PostgreSQL | MySQL | SQL Server | Oracle | SQLite |
|---|---|---|---|---|---|
| Limitar linhas | \`LIMIT 10\` ou \`FETCH FIRST 10 ROWS ONLY\` | \`LIMIT 10\` | \`TOP (10)\` ou \`OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY\` | \`FETCH FIRST 10 ROWS ONLY\` (12c+) | \`LIMIT 10\` |
| Pular linhas | \`OFFSET 20\` | \`LIMIT 20, 10\` ou \`OFFSET\` | \`OFFSET 20 ROWS\` | \`OFFSET 20 ROWS\` | \`OFFSET 20\` |
| Autoincremento | \`GENERATED ALWAYS AS IDENTITY\` (ou \`SERIAL\`) | \`AUTO_INCREMENT\` | \`IDENTITY(1,1)\` | \`GENERATED AS IDENTITY\` (12c+) ou sequência | \`INTEGER PRIMARY KEY\` |
| Concatenar | barras duplas, \`concat()\` | \`CONCAT(a, b)\` | \`a + b\`, \`CONCAT()\`; barras duplas a partir da versão 2025 | barras duplas | barras duplas, \`concat()\` |
| Upsert | \`ON CONFLICT ... DO UPDATE\`; \`MERGE\` (15+) | \`ON DUPLICATE KEY UPDATE\` | \`MERGE\` | \`MERGE\` | \`ON CONFLICT ... DO UPDATE\` |
| Juntar textos | \`string_agg(x, ',')\` | \`GROUP_CONCAT(x SEPARATOR ',')\` | \`STRING_AGG(x, ',')\` (2017+) | \`LISTAGG(x, ',') WITHIN GROUP (ORDER BY x)\` | \`group_concat(x, ',')\` |
| Data e hora atual | \`now()\` | \`NOW()\` | \`SYSDATETIME()\`, \`GETDATE()\` | \`SYSTIMESTAMP\`, \`SYSDATE\` | \`datetime('now')\` (UTC) |
| Booleano | \`BOOLEAN\` | \`BOOLEAN\` = \`TINYINT(1)\` | \`BIT\` | \`BOOLEAN\` (23ai+) | inteiros 0 e 1 |
| Comparar texto | diferencia maiúsculas | collation padrão ignora maiúsculas e acentos | depende da collation (padrão comum ignora) | diferencia maiúsculas | \`=\` diferencia; \`LIKE\` ignora (ASCII) |
| Nome sem aspas | vira minúsculo | conforme o sistema de arquivos (tabelas) | como escrito | vira MAIÚSCULO | como escrito, sem diferenciar |

Na tabela, "barras duplas" é o operador \`||\` (\`a || b\`). Algumas notas que não cabem nela:

- No MySQL, \`||\` é o **OU lógico**, a menos que o modo \`PIPES_AS_CONCAT\` esteja ligado.
- No SQL Server, \`+\` com um NULL dá NULL; \`CONCAT()\` trata NULL como texto vazio.
- No Oracle, \`''\` é NULL, então \`'a' || NULL\` dá \`'a'\` (nos outros bancos que usam \`||\` para concatenar, dá NULL).
- No SQL Server, \`TOP\` sem \`ORDER BY\` devolve linhas quaisquer, e \`OFFSET ... FETCH\` só é aceito junto com \`ORDER BY\`.
- Para aspas em nomes: aspas duplas no padrão (PostgreSQL, Oracle, SQLite), crases no MySQL e colchetes no SQL Server (que também aceita aspas duplas com a configuração padrão \`QUOTED_IDENTIFIER ON\`).

### Vendo os equivalentes no SQLite

Os 5 produtos mais caros, a concatenação e a agregação de texto, do jeito SQLite:

\`\`\`sql:loja
SELECT nome || ' (R$ ' || printf('%.2f', preco) || ')' AS vitrine
FROM produtos
ORDER BY preco DESC
LIMIT 5;
\`\`\`

\`\`\`sql:loja
SELECT c.nome AS categoria,
       group_concat(p.nome, ', ' ORDER BY p.nome) AS produtos
FROM categorias c
JOIN produtos p ON p.categoria_id = c.id
GROUP BY c.nome
ORDER BY c.nome
LIMIT 3;
\`\`\`

Paginação com \`LIMIT\` e \`OFFSET\` (página 2, com 5 itens por página):

\`\`\`sql:loja
SELECT id, nome, preco
FROM produtos
ORDER BY id
LIMIT 5 OFFSET 5;
\`\`\`

### Upsert lado a lado

Inserir um produto ou, se o id já existir, atualizar o preço:

\`\`\`sql
-- SQLite e PostgreSQL
INSERT INTO produtos (id, nome, categoria_id, preco)
VALUES (1, 'Livro: SQL na Prática', 1, 39.90)
ON CONFLICT (id) DO UPDATE SET preco = excluded.preco;

-- MySQL 8.0.19+
INSERT INTO produtos (id, nome, categoria_id, preco)
VALUES (1, 'Livro: SQL na Prática', 1, 39.90) AS novo
ON DUPLICATE KEY UPDATE preco = novo.preco;

-- SQL Server e Oracle
MERGE INTO produtos AS alvo
USING (SELECT 1 AS id, 39.90 AS preco) AS fonte
ON (alvo.id = fonte.id)
WHEN MATCHED THEN UPDATE SET preco = fonte.preco
WHEN NOT MATCHED THEN INSERT (id, nome, categoria_id, preco)
                      VALUES (fonte.id, 'Livro: SQL na Prática', 1, fonte.preco);
\`\`\`

No Oracle, a fonte usa \`FROM dual\` (opcional desde o 23ai) e a palavra \`AS\` não é aceita para apelidos de tabela; o SQL Server exige \`;\` no fim do \`MERGE\`. No MySQL, a forma antiga com \`VALUES(preco)\` dentro do \`UPDATE\` ainda funciona, mas está marcada como obsoleta.

Com várias sessões ao mesmo tempo, as formas não são equivalentes. O \`ON CONFLICT\` e o \`ON DUPLICATE KEY UPDATE\` são atômicos: o banco resolve o conflito na própria chave. Já o \`MERGE\` decide "existe ou não" antes de gravar: no SQL Server, sem a dica \`WITH (HOLDLOCK)\` no alvo, duas sessões podem decidir juntas que a linha não existe e uma delas bate na chave; no PostgreSQL, o MERGE também pode dar violação de unicidade sob concorrência. E o "SELECT para ver se existe, depois INSERT" feito na aplicação tem a mesma corrida.

> Upsert é como a Frida no sofá: se o lugar está vago, ela deita; se já tem alguém, ela "atualiza" o ocupante.

### RETURNING e OUTPUT

Para receber as linhas afetadas por um \`INSERT\`/\`UPDATE\`/\`DELETE\`: \`RETURNING\` no PostgreSQL e no SQLite (3.35+); \`OUTPUT inserted.*\` no SQL Server; no Oracle, a cláusula \`RETURNING ... INTO\`, que devolve os valores para variáveis. O MySQL não tem.

### Recursos que mudam a escolha

- **FULL OUTER JOIN**: ausente no MySQL.
- **Funções de janela e CTEs recursivas**: todos os cinco nas versões atuais (MySQL a partir da 8.0; no SQLite, CTEs desde a 3.8.3 e janelas desde a 3.25).
- **JSON**: \`jsonb\` com índices no PostgreSQL; tipo \`JSON\` no MySQL; funções \`JSON_VALUE\`/\`OPENJSON\` e tipo \`json\` nativo (2025+) no SQL Server; tipo \`JSON\` nativo no Oracle 21c+; funções \`json_*\` e operadores \`->\`/\`->>\` no SQLite.
- **Procedimentos**: PL/pgSQL (PostgreSQL), T-SQL (SQL Server), PL/SQL (Oracle), stored procedures no MySQL; o SQLite não tem procedimentos armazenados.
- **Tipos de dados**: o SQLite é flexível (afinidade); os demais são estritos.

### Como estudar vários dialetos

1. Aprenda bem o **SQL padrão**: SELECT, JOIN, GROUP BY, janelas, CTEs. Isso é 90% do trabalho em qualquer banco.
2. Para cada banco novo, faça uma "cola" com a tabela acima: limitar, datas, concatenação, upsert.
3. Quando migrar uma consulta, desconfie de datas, NULL em texto, divisão inteira e maiúsculas.
4. Consulte a documentação oficial da **versão** que a empresa usa: recursos mudam bastante entre versões.

O modo **Simulador de Bancos** do app treina justamente esses detalhes, com o prompt de cada banco.`,
    quiz: [
      {
        "t": "mc",
        "q": "Como limitar a 10 linhas no SQL Server?",
        "opts": [
          "SELECT TOP (10) ...",
          "... LIMIT 10",
          "... ROWNUM 10",
          "SELECT FIRST 10 ..."
        ],
        "a": 0,
        "exp": "SQL Server usa TOP (ou OFFSET ... FETCH com ORDER BY). LIMIT é de PostgreSQL, MySQL e SQLite."
      },
      {
        "t": "mc",
        "q": "No MySQL com configuração padrão, o que `SELECT 'a' || 'b'` faz?",
        "opts": [
          "Trata || como OU lógico",
          "Concatena e devolve ab",
          "Dá erro de sintaxe sempre",
          "Devolve NULL"
        ],
        "a": 0,
        "exp": "No MySQL, || é OR por padrão (a menos que PIPES_AS_CONCAT esteja ligado). Para concatenar, use CONCAT()."
      },
      {
        "t": "mc",
        "q": "Um relatório com `WHERE cidade = 'são paulo'` sempre funcionou no MySQL. Depois da migração para o PostgreSQL, passou a devolver zero linhas (as cidades estão gravadas como 'São Paulo'). Por quê?",
        "opts": [
          "O MySQL ignora maiúsculas e acentos; o PostgreSQL, não",
          "O PostgreSQL não aceita acentos em textos",
          "O MySQL converte o texto em número antes de comparar",
          "O PostgreSQL exige aspas duplas em textos"
        ],
        "a": 0,
        "exp": "No MySQL, a collation padrão (`utf8mb4_0900_ai_ci`) trata 'são paulo' e 'São Paulo' como iguais; o PostgreSQL compara maiúsculas e minúsculas como letras diferentes. Corrija o filtro ou normalize os dois lados (`lower(cidade) = 'são paulo'`, ou `ILIKE` no PostgreSQL). Aspas duplas, aliás, servem para nomes de colunas no padrão, não para textos. Diferenças assim não dão erro: só mudam o resultado, por isso compare contagens numa migração."
      },
      {
        "t": "query",
        "db": "loja",
        "ordered": true,
        "q": "Paginação: mostre `id` e `nome` dos produtos da página 3, com 5 produtos por página, ordenados por `id`.",
        "sol": "SELECT id, nome FROM produtos ORDER BY id LIMIT 5 OFFSET 10",
        "alt": [
          "SELECT id, nome FROM produtos ORDER BY id LIMIT 10, 5"
        ],
        "hint": "Página 3 pula 10 linhas.",
        "exp": "OFFSET = (página - 1) × tamanho = 10. O SQLite também aceita a forma LIMIT 10, 5 (pulo, quantidade)."
      }
    ]
  },
  {
    id: "tut-nosql-sql",
    cat: "Bancos do mercado",
    title: "NoSQL x SQL: quando cada um faz sentido",
    level: 3,
    mins: 12,
    summary: "Documentos, chave-valor, colunas largas e grafos comparados ao modelo relacional, com JSON dentro do próprio SQL.",
    md: `"NoSQL" é um nome guarda-chuva para bancos que não seguem o modelo relacional de tabelas com esquema fixo. Eles surgiram para resolver problemas específicos: escala horizontal gigantesca, dados sem estrutura fixa, latência baixíssima. Não são substitutos universais do SQL, e o SQL também não é a resposta para tudo. Saber quando usar cada um é uma pergunta comum em entrevistas de engenharia.

### As famílias de NoSQL

| Família | Modelo | Exemplos | Bom para |
|---|---|---|---|
| Documento | objetos JSON/BSON | MongoDB, Couchbase, Firestore | catálogos, perfis, conteúdo com campos variáveis |
| Chave-valor | uma chave → um valor | Redis, DynamoDB, Memcached | cache, sessões, contadores, filas simples |
| Colunar largo | linhas com colunas dinâmicas, particionadas | Cassandra, HBase, ScyllaDB | séries temporais e escrita massiva distribuída |
| Grafo | nós e arestas | Neo4j, Amazon Neptune | redes sociais, recomendações, fraudes |

E vale um aviso de vocabulário: **bancos analíticos colunares** (BigQuery, Snowflake, ClickHouse, Redshift) armazenam por coluna, mas falam SQL. Não confunda "colunar" com "NoSQL".

### O que o modelo relacional entrega

- **Esquema**: o banco garante tipos, obrigatoriedade e relações.
- **JOINs**: perguntas novas sem remodelar os dados.
- **Transações ACID** envolvendo várias tabelas.
- **Uma linguagem padrão** que equipes de análise e de engenharia, além das ferramentas de BI, dominam.

### O que os NoSQL costumam trocar

Para escalar horizontalmente (distribuir dados em muitas máquinas), muitos sistemas NoSQL abrem mão de algo: JOINs, transações entre registros, consistência imediata. O **teorema CAP** resume a tensão: numa partição de rede, um sistema distribuído precisa escolher entre **consistência** e **disponibilidade**. Muitos bancos oferecem consistência **eventual**: a escrita se espalha pelas réplicas em algum momento, e leituras logo depois podem ver o valor antigo.

Isso mudou bastante: MongoDB tem transações multidocumento desde a versão 4.0; DynamoDB tem transações; e bancos SQL distribuídos (CockroachDB, Google Spanner, YugabyteDB) oferecem SQL com escala horizontal.

### Modelagem orientada a consultas

No relacional, você modela **os dados** e depois escreve qualquer consulta. Em bancos como Cassandra e DynamoDB, você modela **as consultas**: a tabela é desenhada para responder a um padrão de acesso específico, muitas vezes duplicando dados de propósito. Mudar a pergunta pode exigir uma tabela nova.

### Documentos dentro do SQL

O limite entre os mundos ficou borrado: os bancos relacionais aceitam JSON. No SQLite, por exemplo, você pode guardar um documento numa coluna de texto e consultar seus campos:

\`\`\`sql:gatos
WITH fichas(id, doc) AS (
  VALUES
    (1, '{"nome":"Frida","cor":"preta","brinquedos":["bolinha","varinha"]}'),
    (2, '{"nome":"Tom","cor":"cinza","vacinas":{"raiva":"2025-04-01"}}'),
    (3, '{"nome":"Mia","brinquedos":["ratinho"]}')
)
SELECT id,
       doc ->> '$.nome' AS nome,
       json_extract(doc, '$.vacinas.raiva') AS vacina_raiva,
       json_array_length(doc, '$.brinquedos') AS qtd_brinquedos
FROM fichas;
\`\`\`

Campos ausentes viram NULL, como num banco de documentos. E dá para "abrir" um array em linhas com \`json_each\`:

\`\`\`sql:gatos
WITH fichas(id, doc) AS (
  VALUES (1, '{"nome":"Frida","brinquedos":["bolinha","varinha"]}'),
         (3, '{"nome":"Mia","brinquedos":["ratinho"]}')
)
SELECT f.doc ->> '$.nome' AS gato, b.value AS brinquedo
FROM fichas f, json_each(f.doc, '$.brinquedos') AS b;
\`\`\`

O caminho inverso também existe: montar JSON a partir de tabelas, útil para APIs:

\`\`\`sql:gatos
SELECT json_object('tutor', t.nome,
                   'gatos', json_group_array(g.nome)) AS documento
FROM tutores t
JOIN gatos g ON g.tutor_id = t.id
GROUP BY t.id
LIMIT 3;
\`\`\`

O PostgreSQL vai além com o tipo \`jsonb\`, operadores como \`@>\` e índices GIN sobre documentos. Na prática, muitas equipes usam um banco relacional com algumas colunas JSON para os atributos variáveis, ganhando o melhor dos dois mundos.

> JSON numa coluna é como a caixa de papelão da Frida: cabe qualquer coisa, mas, se tudo for para a caixa, ninguém acha mais nada. Use para o que é realmente variável.

### Guia de decisão

Prefira **SQL relacional** quando:

- os dados têm relações claras (clientes, pedidos, produtos);
- você precisa de transações que envolvem várias entidades (dinheiro, estoque);
- as perguntas de negócio mudam com frequência e exigem JOINs e agregações;
- a equipe e as ferramentas de BI falam SQL.

Considere **NoSQL** quando:

- o volume de escrita ou leitura exige distribuir em muitas máquinas com latência previsível;
- o formato dos dados varia muito entre registros e muda o tempo todo;
- o padrão de acesso é simples e conhecido (buscar por chave);
- o problema é naturalmente um grafo ou um cache.

### Arquiteturas mistas são a regra

Um sistema típico combina vários: PostgreSQL como fonte da verdade, Redis como cache, Elasticsearch para busca textual, um data warehouse com SQL para análise. Essa ideia tem nome: **persistência poliglota**. E, mesmo com NoSQL na operação, a análise quase sempre volta para o SQL no final.`,
    quiz: [
      {
        "t": "mc",
        "q": "Qual família de NoSQL é mais indicada para cache de sessões?",
        "opts": [
          "Chave-valor (ex.: Redis)",
          "Grafo (ex.: Neo4j)",
          "Colunar largo (ex.: Cassandra)",
          "Data warehouse"
        ],
        "a": 0,
        "exp": "Sessões são buscadas por uma chave e precisam de latência mínima: o cenário clássico de chave-valor."
      },
      {
        "t": "mc",
        "q": "O que significa consistência eventual?",
        "opts": [
          "As réplicas convergem com o tempo",
          "Toda leitura sempre vê a última escrita",
          "Os dados são apagados periodicamente",
          "As transações são serializáveis"
        ],
        "a": 0,
        "exp": "Uma escrita chega às réplicas aos poucos: logo depois dela, uma leitura pode ver o valor antigo, mas todas convergem. É a troca típica de sistemas distribuídos para ganhar disponibilidade e latência."
      },
      {
        "t": "predict",
        "db": "gatos",
        "q": "Qual é o resultado?",
        "code": "SELECT json_extract('{\"nome\":\"Frida\",\"idade\":5}', '$.idade');",
        "opts": [
          "5",
          "{\"idade\":5}",
          "idade",
          "NULL"
        ],
        "a": 0,
        "exp": "json_extract segue o caminho $.idade e devolve o valor 5."
      },
      {
        "t": "fill",
        "q": "Complete para transformar cada elemento do array em uma linha.",
        "code": "SELECT value FROM ___('[\"bolinha\",\"varinha\"]');",
        "a": [
          "json_each"
        ],
        "exp": "json_each é uma função de tabela: devolve uma linha por elemento."
      }
    ]
  },
  {
    id: "tut-roteiro-carreira",
    cat: "Carreira",
    title: "Roteiro de estudos para trabalhar com SQL",
    level: 1,
    mins: 11,
    summary: "O que estudar, em que ordem e com que profundidade para análise de dados, engenharia de dados, desenvolvimento back-end e administração de bancos (DBA).",
    md: `SQL é uma das habilidades técnicas mais pedidas em vagas de tecnologia e de negócios, mas **cada função usa SQL de um jeito**. Quem trabalha com análise passa o dia escrevendo consultas de agregação; quem é DBA passa o dia olhando planos de execução, backups e permissões. Este roteiro mostra o núcleo comum e o que aprofundar em cada caminho.

### O núcleo comum (todas as funções)

1. **Consultas básicas**: \`SELECT\`, \`WHERE\`, \`ORDER BY\`, \`LIMIT\`, operadores, \`IN\`, \`BETWEEN\`, \`LIKE\`.
2. **NULL**: \`IS NULL\`, \`COALESCE\`, efeito nas agregações e no \`NOT IN\`.
3. **Agregação**: \`GROUP BY\`, \`HAVING\`, \`COUNT(DISTINCT)\`, agregação condicional.
4. **JOINs**: inner, left, anti-join, self join e a armadilha da multiplicação de linhas.
5. **Subconsultas e CTEs**: \`EXISTS\`, CTEs encadeadas.
6. **Funções de janela**: \`ROW_NUMBER\`, \`RANK\`, \`LAG\`, totais acumulados.
7. **Modificação de dados**: \`INSERT\`, \`UPDATE\`, \`DELETE\`, transações.
8. **Modelagem básica**: chaves, normalização até a 3FN.

Se você domina esses oito itens e consegue explicar a **ordem lógica de execução**, já está à frente de muita gente que diz "sei SQL".

> Teste rápido de nível: escreva, sem consultar nada, "os 2 maiores salários de cada departamento". Se saiu, você passou do básico. A Frida resolveu com \`ROW_NUMBER\` e foi tirar um cochilo.

Tentou? Compare com uma solução possível:

\`\`\`sql:rh
WITH ranking AS (
  SELECT departamento_id, nome, salario,
         ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS pos
  FROM funcionarios
)
SELECT departamento_id, nome, salario
FROM ranking
WHERE pos <= 2
ORDER BY departamento_id, pos;
\`\`\`

### Análise de dados / BI

O foco é **transformar perguntas de negócio em números confiáveis**.

- Aprofunde: janelas, CTEs, datas (agrupamento por período, comparações ano contra ano), agregação condicional, pivôs.
- Métricas: retenção, coorte, funil, ticket médio, churn. Saber **definir** a métrica é tão importante quanto calculá-la.
- Modelagem dimensional: fatos, dimensões, grão. É o formato dos dados que você vai consultar.
- Ferramentas: uma de BI (Power BI, Looker, Tableau, Metabase), planilhas avançadas e, cada vez mais, Python ou R para o que o SQL não faz bem.
- Habilidade escondida: **conferir resultados** (bater com outra fonte, investigar números estranhos) e comunicar com clareza.

Exemplo do tipo de consulta que você vai escrever toda semana:

\`\`\`sql:loja
SELECT strftime('%Y-%m', p.data_pedido) AS mes,
       COUNT(DISTINCT p.cliente_id) AS compradores,
       ROUND(SUM(i.quantidade * i.preco_unit), 2) AS receita
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
  AND p.data_pedido >= '2026-07-01'
GROUP BY mes
ORDER BY mes;
\`\`\`

### Engenharia de dados

O foco é **construir e manter os caminhos por onde os dados passam**.

- Aprofunde: modelagem dimensional e SCDs, \`MERGE\`/upsert, cargas incrementais, deduplicação, particionamento, idempotência (rodar duas vezes sem duplicar).
- Desempenho em volume: planos de execução, formatos colunares, distribuição de dados.
- Ferramentas: um data warehouse (BigQuery, Snowflake, Redshift, Databricks SQL), orquestração (Airflow), transformação versionada (dbt), Python, Git e testes de dados.
- Conceitos: ETL x ELT, *data lake*, qualidade de dados, linhagem.

### Desenvolvimento back-end

O foco é **a aplicação conversar com o banco de forma correta, segura e rápida**.

- Aprofunde: modelagem normalizada, restrições, índices, transações e níveis de isolamento, concorrência (atualização perdida, *deadlocks*).
- Segurança: consultas parametrizadas e permissões mínimas.
- ORMs (Hibernate, Entity Framework, Prisma, SQLAlchemy, Django ORM): saiba ler o SQL que eles geram e detectar o problema **N+1** (uma consulta por item de uma lista).
- Migrações de esquema versionadas (Flyway, Liquibase, Alembic) e paginação eficiente.

Paginação eficiente, aliás, é um bom exemplo: em vez de \`OFFSET 100000\` (que obriga o banco a ler e descartar cem mil linhas), use a paginação por chave, pedindo "os próximos depois do último id que já mostrei":

\`\`\`sql:loja
SELECT id, data_pedido, status
FROM pedidos
WHERE id > 40          -- último id da página anterior
ORDER BY id
LIMIT 10;
\`\`\`

### DBA e engenharia de confiabilidade de bancos

O foco é **manter o banco disponível, rápido, íntegro e seguro**.

- Aprofunde: planos de execução, estatísticas, índices, travas e bloqueios, configuração de memória.
- Operação: backup e restauração (e **testar** a restauração!), replicação, alta disponibilidade, monitoramento, atualizações de versão.
- Segurança: usuários, papéis, auditoria, criptografia.
- Aprofunde-se em **um** banco (PostgreSQL, SQL Server ou Oracle são os mais comuns em vagas) e conheça os outros. Certificações oficiais pesam mais aqui do que em outras funções.

Uma tarefa típica de DBA é conhecer o próprio catálogo: quais tabelas e índices existem e como foram definidos. No SQLite, tudo está em \`sqlite_schema\`:

\`\`\`sql:loja
SELECT type, name, tbl_name
FROM sqlite_schema
WHERE name NOT LIKE 'sqlite_%' OR type = 'index'
ORDER BY type, name;
\`\`\`

Nos outros bancos, o equivalente são as views \`information_schema\`, \`pg_catalog\` (PostgreSQL), \`sys.*\` (SQL Server) e \`DBA_*\`/\`USER_*\` (Oracle).

### Um plano de estudos de 12 semanas

| Semanas | Foco | Prática |
|---|---|---|
| 1–2 | Núcleo: SELECT, WHERE, ORDER BY, NULL | Trilha do app, unidades iniciais |
| 3–4 | Agregação e JOINs | Lições diárias + desafios de JOIN |
| 5–6 | Subconsultas, CTEs, janelas | Tutoriais de janelas e CTEs recursivas |
| 7–8 | Modelagem e modificação de dados | Desenhe o banco de um projeto seu |
| 9–10 | Trilha da sua função (análise, engenharia, back-end ou DBA) | Um projeto de portfólio |
| 11–12 | Desempenho, segurança e entrevistas | Modo Entrevista e Contra o Tempo |

### Projeto de portfólio

Nada convence mais que um projeto real: pegue um conjunto de dados público (dados abertos de governo, por exemplo), modele em tabelas, carregue num PostgreSQL ou SQLite, escreva de 10 a 15 consultas que respondam a perguntas interessantes e explique os resultados num README. Mostre que você sabe **perguntar**, não só consultar.`,
    quiz: [
      {
        "t": "mc",
        "q": "O problema N+1, comum em ORMs, é:",
        "opts": [
          "Uma consulta extra para cada item da lista",
          "Um índice duplicado na mesma coluna",
          "Uma tabela com N+1 colunas",
          "Uma transação que nunca termina"
        ],
        "a": 0,
        "exp": "Buscar 100 pedidos e depois fazer 100 consultas para os clientes gera 101 viagens ao banco. Um JOIN ou carregamento em lote resolve."
      },
      {
        "t": "mc",
        "q": "Qual tarefa é mais típica de engenharia de dados?",
        "opts": [
          "Construir cargas incrementais idempotentes com MERGE",
          "Definir a retenção de um produto para a diretoria",
          "Testar a restauração de backup do banco de produção",
          "Escrever a tela de login"
        ],
        "a": 0,
        "exp": "Pipelines de carga são o centro da engenharia de dados; métricas são de análise; restauração é de DBA."
      },
      {
        "t": "query",
        "db": "rh",
        "q": "Teste de nível: mostre `departamento_id`, `nome` e `salario` das 2 pessoas com maior salário de cada departamento.",
        "sol": "SELECT departamento_id, nome, salario FROM (SELECT departamento_id, nome, salario, ROW_NUMBER() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS rn FROM funcionarios) WHERE rn <= 2",
        "alt": [
          "WITH r AS (SELECT departamento_id, nome, salario, RANK() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS rk FROM funcionarios) SELECT departamento_id, nome, salario FROM r WHERE rk <= 2"
        ],
        "hint": "ROW_NUMBER particionado por departamento, filtrado fora.",
        "exp": "A janela numera dentro de cada departamento; o filtro precisa ficar numa consulta externa."
      }
    ]
  },
  {
    id: "tut-entrevistas",
    cat: "Carreira",
    title: "Como se sair bem em entrevistas de SQL",
    level: 4,
    mins: 14,
    summary: "Estratégia, perguntas típicas resolvidas e como pensar em voz alta diante de quem avalia.",
    md: `Entrevistas de SQL avaliam duas coisas ao mesmo tempo: **se você chega à resposta certa** e **como você raciocina** até ela. Muita gente sabe resolver o problema, mas se perde no nervosismo, começa a digitar sem entender a pergunta ou não testa o resultado. A boa notícia: existe método.

### Os formatos mais comuns

- **Ao vivo**: um editor compartilhado e alguém observando. Pensar em voz alta conta muito.
- **Teste online cronometrado**: várias questões, corretor automático. Precisão e casos de borda.
- **Conceitual**: perguntas como "diferença entre WHERE e HAVING", "o que é um índice", "explique os tipos de JOIN".
- **Estudo de caso**: um esquema de negócio e uma pergunta aberta ("como você mediria a retenção?").

### O método em seis passos

1. **Repita a pergunta com suas palavras** e confirme o que é esperado: "uma linha por cliente, com o total gasto, só pedidos não cancelados, certo?".
2. **Explore o esquema**: quais tabelas, chaves e relações? Qual é o grão de cada tabela?
3. **Pergunte sobre casos de borda**: empates? NULLs? Clientes sem pedido entram com zero? Pedidos cancelados contam?
4. **Planeje em voz alta** antes de digitar: "vou agregar os itens por pedido numa CTE, juntar com pedidos e agrupar por cliente".
5. **Escreva em etapas**, testando cada CTE separadamente.
6. **Valide**: o número de linhas faz sentido? Os totais batem com uma conta simples? E se houver empate?

> Fazer perguntas não é sinal de fraqueza; é o que profissionais fazem. Até a Frida pergunta (miando) antes de pular na mesa.

### Pergunta 1: o segundo maior salário

Clássica. A versão ingênua (\`ORDER BY salario DESC LIMIT 1 OFFSET 1\`) quebra quando há empate no topo; a robusta usa \`DENSE_RANK\`:

\`\`\`sql:rh
WITH r AS (
  SELECT nome, salario, DENSE_RANK() OVER (ORDER BY salario DESC) AS pos
  FROM funcionarios
)
SELECT nome, salario FROM r WHERE pos = 2;
\`\`\`

Alternativa sem janela, também correta (mas devolve só o valor, sem o nome): \`SELECT MAX(salario) FROM funcionarios WHERE salario < (SELECT MAX(salario) FROM funcionarios)\`. Mencione as duas e explique por que ambas resistem a empates no topo, ao contrário do \`LIMIT 1 OFFSET 1\`.

### Pergunta 2: top-N por grupo

"Os 2 produtos mais vendidos (em unidades) de cada categoria":

\`\`\`sql:loja
WITH vendas AS (
  SELECT pr.categoria_id, pr.nome, SUM(i.quantidade) AS unidades
  FROM itens_pedido i
  JOIN produtos pr ON pr.id = i.produto_id
  GROUP BY pr.id
),
r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY unidades DESC, nome) AS pos
  FROM vendas
)
SELECT c.nome AS categoria, r.nome AS produto, r.unidades
FROM r
JOIN categorias c ON c.id = r.categoria_id
WHERE r.pos <= 2
ORDER BY c.nome, r.pos;
\`\`\`

Explique a quem está entrevistando por que escolheu \`ROW_NUMBER\` (exatamente 2 por grupo) em vez de \`RANK\` (incluiria empatados).

### Pergunta 3: quem nunca fez X

"Clientes que nunca compraram" testa anti-join e NULL:

\`\`\`sql:loja
SELECT c.id, c.nome
FROM clientes c
WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);
\`\`\`

Bônus de maturidade: comentar que \`NOT IN\` falharia se a subconsulta tivesse NULL.

### Pergunta 4: variação período a período

"Receita mensal e a variação percentual em relação ao mês anterior":

\`\`\`sql:loja
WITH mensal AS (
  SELECT strftime('%Y-%m', p.data_pedido) AS mes,
         SUM(i.quantidade * i.preco_unit) AS receita
  FROM pedidos p
  JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.status <> 'cancelado'
  GROUP BY mes
)
SELECT mes, ROUND(receita, 2) AS receita,
       ROUND(100.0 * (receita - LAG(receita) OVER (ORDER BY mes))
             / LAG(receita) OVER (ORDER BY mes), 1) AS variacao_pct
FROM mensal
ORDER BY mes
LIMIT 6;
\`\`\`

### Pergunta 5: sequências consecutivas

"Usuários que assistiram a algo em 3 dias seguidos" é de nível avançado. O truque das **ilhas**: data menos o número da linha é constante dentro de uma sequência de dias consecutivos.

\`\`\`sql:streaming
WITH dias AS (
  SELECT DISTINCT usuario_id, date(assistido_em) AS dia
  FROM visualizacoes
),
grupos AS (
  SELECT usuario_id, dia,
         julianday(dia) - ROW_NUMBER() OVER (PARTITION BY usuario_id ORDER BY dia) AS ilha
  FROM dias
)
SELECT usuario_id, MIN(dia) AS inicio, MAX(dia) AS fim, COUNT(*) AS dias_seguidos
FROM grupos
GROUP BY usuario_id, ilha
HAVING COUNT(*) >= 2
ORDER BY dias_seguidos DESC, usuario_id;
\`\`\`

Usamos \`>= 2\` porque o banco de exemplo tem poucos dados; o raciocínio é o mesmo para 3. Saber esse padrão ("gaps and islands") impressiona.

### Perguntas conceituais que sempre aparecem

- WHERE x HAVING; INNER x LEFT JOIN; UNION x UNION ALL.
- COUNT(*) x COUNT(coluna); o que é NULL.
- ROW_NUMBER x RANK x DENSE_RANK.
- Chave primária x chave estrangeira; o que é normalização.
- O que é um índice e quando ele não ajuda.
- O que é uma transação e o que significa ACID.
- DELETE x TRUNCATE x DROP.

Treine respostas de 30 segundos, com um exemplo cada.

### Erros que custam a vaga

1. Começar a digitar sem entender o grão do resultado.
2. JOIN que duplica linhas e soma errado, sem perceber.
3. Ignorar NULLs e empates.
4. \`SELECT *\` e colunas sem apelido em consultas com várias tabelas.
5. Não testar: entregar sem rodar ou sem olhar o resultado.
6. Ficar em silêncio por minutos. Se travar, diga em que está pensando.

### Depois da resposta

Quando terminar, ofereça melhorias: "em produção eu criaria um índice em \`pedidos(cliente_id)\`", "se a tabela fosse enorme, eu filtraria antes de juntar". Isso mostra visão além do exercício. O modo **Entrevista** do app traz desafios nesse formato, com dicas progressivas.`,
    quiz: [
      {
        "t": "mc",
        "q": "Na entrevista, você responde 'total gasto por cliente' com `FROM clientes c JOIN pedidos p ... GROUP BY c.id`. O entrevistador pergunta: 'e quem nunca comprou?'. O que acontece com esses clientes, e qual é o ajuste?",
        "opts": [
          "Somem; parta de clientes com LEFT JOIN e COALESCE(SUM(...), 0)",
          "Aparecem com total 0, porque SUM de nada é 0",
          "Aparecem com total NULL; basta trocar SUM por COUNT",
          "A consulta dá erro, porque o GROUP BY não encontra pedidos"
        ],
        "a": 0,
        "exp": "O `INNER JOIN` descarta quem não tem par antes de agrupar, então esses clientes nem chegam ao `GROUP BY`. Com `LEFT JOIN` eles ficam, mas o `SUM` de um grupo só com NULL dá NULL; o `COALESCE` transforma em 0. Perguntar 'quem não tem par entra no resultado?' é o passo 3 do método: casos de borda antes de escrever."
      },
      {
        "t": "mc",
        "q": "Para o \"segundo maior salário\" com empates no primeiro lugar, qual função dá a resposta robusta?",
        "opts": [
          "DENSE_RANK",
          "ROW_NUMBER",
          "NTILE",
          "LAG"
        ],
        "a": 0,
        "exp": "DENSE_RANK atribui 1 a todos os empatados no topo e 2 ao valor seguinte. ROW_NUMBER poderia devolver um dos empatados."
      },
      {
        "t": "mc",
        "q": "No padrão \"ilhas\" de dias consecutivos, o que fica constante dentro de uma sequência?",
        "opts": [
          "A data menos o número da linha",
          "A data mais o número da linha",
          "O número da linha",
          "A diferença entre MIN e MAX"
        ],
        "a": 0,
        "exp": "Dias e números de linha crescem juntos de 1 em 1; a diferença só muda quando há um buraco."
      },
      {
        "t": "query",
        "db": "rh",
        "q": "A continuação típica da Pergunta 1: mostre o **segundo maior salário distinto de cada departamento**. Colunas: `departamento_id` e `segundo_maior`. Departamentos que não têm um segundo valor distinto ficam de fora. Nesta questão há empates de salário de propósito.",
        "setup": "UPDATE funcionarios SET salario = 19000 WHERE id = 20; UPDATE funcionarios SET salario = 15500 WHERE id = 14;",
        "sol": "SELECT departamento_id, salario FROM (SELECT DISTINCT departamento_id, salario, DENSE_RANK() OVER (PARTITION BY departamento_id ORDER BY salario DESC) AS r FROM funcionarios) WHERE r = 2",
        "alt": [
          "SELECT f.departamento_id, MAX(f.salario) FROM funcionarios f WHERE f.salario < (SELECT MAX(x.salario) FROM funcionarios x WHERE x.departamento_id = f.departamento_id) GROUP BY f.departamento_id"
        ],
        "hint": "DENSE_RANK particionado por departamento, do maior para o menor salário; filtre a posição 2 numa consulta externa.",
        "exp": "`DENSE_RANK` dá a posição 1 a todos os empatados no topo e 2 ao valor seguinte, então funciona com empates: no departamento 5, duas pessoas dividem o topo com 19.000 e o segundo valor distinto é 7.800; com `RANK`, esse valor ficaria na posição 3 e o departamento sumiria. No departamento 3, duas pessoas ganham 15.500, e é o `DISTINCT` que evita a linha repetida. O `PARTITION BY` reinicia a contagem em cada departamento. A Diretoria, com uma pessoa só, não tem posição 2 e sai do resultado, como pede o enunciado. A versão correlacionada ('o maior entre os menores que o máximo do próprio departamento') dá o mesmo resultado."
      }
    ]
  },
  {
    id: "tut-estilo",
    cat: "Carreira",
    title: "Boas práticas de estilo e revisão de SQL",
    level: 2,
    mins: 11,
    summary: "Formatação, nomes, CTEs legíveis, armadilhas a evitar e um checklist para revisar consultas de colegas.",
    md: `SQL é lido muito mais vezes do que é escrito. A consulta que você fez hoje vai ser aberta daqui a seis meses por alguém (talvez você) tentando entender por que o número do relatório mudou. Estilo consistente não é vaidade: é **manutenção**, **revisão mais rápida** e **menos bugs**.

### Antes e depois

Esta consulta funciona, mas é difícil de ler:

\`\`\`sql:loja
select c.nome,count(*),sum(i.quantidade*i.preco_unit) from clientes c,pedidos p,itens_pedido i where c.id=p.cliente_id and i.pedido_id=p.id and p.status!='cancelado' group by c.nome order by 3 desc limit 5;
\`\`\`

A mesma lógica, organizada:

\`\`\`sql:loja
SELECT
    c.nome                                    AS cliente,
    COUNT(DISTINCT p.id)                      AS pedidos,
    ROUND(SUM(i.quantidade * i.preco_unit), 2) AS receita
FROM clientes AS c
JOIN pedidos AS p
    ON p.cliente_id = c.id
JOIN itens_pedido AS i
    ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY c.id, c.nome
ORDER BY receita DESC
LIMIT 5;
\`\`\`

Repare que, além da forma, a versão nova **corrigiu dois bugs**: \`count(*)\` contava itens, não pedidos, e agrupar só por \`c.nome\` juntaria clientes homônimos. Código legível revela erros.

### Regras de formatação

- **Uma cláusula por linha** (\`SELECT\`, \`FROM\`, \`JOIN\`, \`WHERE\`...), colunas e condições recuadas.
- **Palavras-chave em maiúsculas** e nomes em minúsculas, ou tudo minúsculo: escolha um padrão e mantenha.
- **JOIN explícito** com \`ON\`, nunca vírgulas no \`FROM\` com a condição perdida no \`WHERE\`. Esquecer uma condição na vírgula vira produto cartesiano silencioso.
- **Vírgulas**: no fim ou no começo da linha, tanto faz, desde que a equipe combine. Vírgula no começo facilita comentar colunas.
- Use \`<>\` (padrão) em vez de \`!=\` (aceito por quase todos, mas não padrão).

### Nomes que explicam

- Apelidos curtos e óbvios (\`c\` para clientes, \`p\` para pedidos) em consultas pequenas; nomes completos em consultas longas.
- **Toda coluna calculada ganha alias** descritivo: \`receita\`, não \`sum(...)\`.
- Em consultas com mais de uma tabela, **qualifique todas as colunas** (\`p.status\`, não \`status\`). Evita ambiguidade quando alguém acrescentar uma coluna com o mesmo nome em outra tabela.
- CTEs com nomes de substantivos que digam o conteúdo: \`pedidos_validos\`, \`receita_por_mes\`, e não \`t1\`, \`t2\`, \`aux\`.

### CTEs como capítulos

Uma consulta complexa vira uma sequência de passos com nome. Cada passo é testável sozinho:

\`\`\`sql:loja
WITH pedidos_validos AS (
    SELECT id, cliente_id, data_pedido
    FROM pedidos
    WHERE status <> 'cancelado'
),
receita_por_pedido AS (
    SELECT pedido_id, SUM(quantidade * preco_unit) AS receita
    FROM itens_pedido
    GROUP BY pedido_id
)
SELECT
    strftime('%Y', pv.data_pedido) AS ano,
    COUNT(*)                        AS pedidos,
    ROUND(AVG(r.receita), 2)        AS ticket_medio
FROM pedidos_validos AS pv
JOIN receita_por_pedido AS r
    ON r.pedido_id = pv.id
GROUP BY ano
ORDER BY ano;
\`\`\`

> Uma boa CTE é como a caminha da Frida: tem nome, tem lugar e todo mundo sabe o que acontece ali.

### Hábitos que evitam bugs

1. **Evite \`SELECT *\`** em código que vai para produção ou relatórios: uma coluna nova na tabela muda o resultado e pode quebrar quem consome o resultado.
2. **Evite \`ORDER BY 3\`** (posição da coluna): reordenar o SELECT muda a ordenação sem aviso.
3. **Explícito com NULL**: escreva \`COALESCE\` quando a regra for "sem valor conta como zero", e comente.
4. **Datas com intervalos semiabertos**: \`>= início AND < fim\`.
5. **Multiplique por \`1.0\`** antes de dividir inteiros.
6. **Comente o porquê**, não o quê: \`-- cancelados não geram receita\` vale mais que \`-- filtra status\`.
7. **Não use \`DISTINCT\` para "consertar" duplicatas** sem entender de onde elas vêm: geralmente é um JOIN no grão errado.

\`\`\`sql:loja
-- Receita de 2026 por estado.
-- Regra: pedidos cancelados não geram receita; frete não entra.
SELECT
    c.estado,
    ROUND(SUM(i.quantidade * i.preco_unit), 2) AS receita
FROM pedidos AS p
JOIN clientes AS c
    ON c.id = p.cliente_id
JOIN itens_pedido AS i
    ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
  AND p.data_pedido >= '2026-01-01'
  AND p.data_pedido <  '2027-01-01'
GROUP BY c.estado
ORDER BY receita DESC;
\`\`\`

### Checklist de revisão (code review)

Ao revisar o SQL de alguém, passe por estas perguntas:

- **Grão**: o que cada linha do resultado representa? Está documentado?
- **JOINs**: algum pode multiplicar linhas? O tipo (INNER/LEFT) está certo para a pergunta?
- **Filtros**: condições de LEFT JOIN estão no \`ON\` ou no \`WHERE\`, conforme a intenção?
- **NULL**: comparações, \`NOT IN\`, médias e contagens tratam NULL do jeito esperado?
- **Datas**: fuso horário, limites do intervalo, último período incompleto.
- **Desempenho**: filtros sobre colunas indexadas, sem funções na coluna; nada de subconsulta correlacionada em tabela gigante.
- **Segurança**: valores vindos de usuário entram como parâmetros, nunca concatenados.
- **Resultado**: bate com uma conta independente?

### Ferramentas

Formatadores e *linters* automatizam boa parte do estilo: SQLFluff (com regras configuráveis por dialeto), os formatadores embutidos em DBeaver e DataGrip e as extensões do VS Code. Em projetos com dbt, o SQLFluff costuma rodar na integração contínua, recusando código fora do padrão. Combine as regras com a equipe uma vez e deixe a ferramenta cobrar.`,
    quiz: [
      {
        "t": "mc",
        "q": "Por que evitar `ORDER BY 3`?",
        "opts": [
          "Se as colunas mudarem, a ordenação muda",
          "É mais lento que ordenar pelo nome",
          "Não funciona no SQLite nem no PostgreSQL",
          "Ordena como texto, não como número"
        ],
        "a": 0,
        "exp": "A posição é frágil: se alguém mudar a ordem das colunas do SELECT, a ordenação muda sem aviso. O alias ou a expressão deixam a intenção clara."
      },
      {
        "t": "mc",
        "q": "Qual é o risco de escrever `FROM a, b WHERE ...` em vez de JOIN explícito?",
        "opts": [
          "Gerar produto cartesiano sem perceber",
          "Dar erro de sintaxe no SQLite",
          "Ignorar as linhas com NULL",
          "Impedir o uso de índices sempre"
        ],
        "a": 0,
        "exp": "Se a condição for esquecida, cada linha de `a` combina com cada linha de `b`. Com JOIN ... ON, a condição fica junto da tabela; com vírgulas, ela se perde no WHERE."
      },
      {
        "t": "mc",
        "q": "Uma consulta usa DISTINCT para tirar linhas repetidas que surgiram depois de um JOIN. Qual é a melhor reação na revisão?",
        "opts": [
          "Investigar por que o JOIN multiplica as linhas",
          "Aprovar: o DISTINCT já resolve o problema",
          "Trocar por GROUP BY de todas as colunas",
          "Adicionar um LIMIT para cortar as linhas repetidas"
        ],
        "a": 0,
        "exp": "DISTINCT esconde o sintoma; a causa costuma ser juntar tabelas em níveis diferentes, o que também infla somas."
      },
      {
        "t": "query",
        "db": "loja",
        "q": "Mostre `nome` do cliente e a quantidade de pedidos distintos dele (2 colunas), contando só pedidos não cancelados. Clientes sem nenhum pedido não cancelado ficam de fora.",
        "sol": "SELECT c.nome, COUNT(DISTINCT p.id) FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado' GROUP BY c.id, c.nome",
        "alt": [
          "SELECT c.nome, COUNT(*) FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status <> 'cancelado' GROUP BY c.id, c.nome"
        ],
        "hint": "Agrupe por c.id e c.nome.",
        "exp": "Agrupar também pelo id evita juntar dois clientes homônimos no mesmo grupo."
      }
    ]
  },
  {
    id: "tut-seguranca",
    cat: "Carreira",
    title: "Segurança: SQL injection e permissões",
    level: 3,
    mins: 12,
    summary: "Como a injeção de SQL acontece, por que consultas parametrizadas resolvem e como aplicar o princípio do menor privilégio.",
    md: `**SQL injection** é uma das falhas de segurança mais antigas e ainda das mais exploradas. Ela acontece quando a aplicação **monta o texto da consulta juntando pedaços digitados pelo usuário**. O usuário, em vez de um dado, envia um pedaço de SQL, e o banco executa.

### Como a injeção acontece

Imagine um login que monta a consulta assim (pseudocódigo):

\`\`\`sql
-- texto montado pela aplicação:
-- "SELECT * FROM clientes WHERE email = '" + emailDigitado + "'"
\`\`\`

Com um e-mail normal, tudo bem. Mas se alguém digitar \`' OR '1'='1\`, a consulta final vira:

\`\`\`sql:loja
SELECT id, nome, email
FROM clientes
WHERE email = '' OR '1'='1'
LIMIT 5;
\`\`\`

A condição \`'1'='1'\` é sempre verdadeira, então **todos os clientes** aparecem. O "e-mail" fechou a aspa e acrescentou lógica própria. Variações piores encerram o comando com \`;\` e emendam outro, leem tabelas que não deveriam (com \`UNION SELECT\`) ou comentam o resto da consulta com \`--\`.

Exemplo de um ataque com \`UNION\`, que tenta grudar dados de outra tabela no resultado:

\`\`\`sql:loja
SELECT nome, email
FROM clientes
WHERE email = 'ninguem@x.com'
UNION ALL
SELECT name, sql FROM sqlite_schema WHERE type = 'table';
\`\`\`

Com isso, o atacante descobre a estrutura do banco e segue explorando.

> Concatenar texto do usuário na consulta é deixar a porta aberta e um sachê no corredor. Não precisa nem ser a Frida para entrar.

### A solução: consultas parametrizadas

A defesa principal é **nunca colocar valores do usuário dentro do texto SQL**. Use *parâmetros* (também chamados de *prepared statements* ou *bind variables*): a consulta vai com marcadores e os valores vão separados. O banco compila a estrutura antes e trata o valor **sempre como dado**, nunca como código.

Os marcadores mudam conforme a biblioteca:

| Ambiente | Marcador |
|---|---|
| SQLite (C, Python sqlite3, Android) | \`?\` ou \`:nome\` |
| PostgreSQL (libpq, node-postgres) | \`$1\`, \`$2\` |
| JDBC (Java) | \`?\` |
| .NET / SQL Server | \`@nome\` |
| Oracle | \`:nome\` |
| Python (psycopg, mysqlclient) | \`%s\` |

Em Python com SQLite, por exemplo: \`cur.execute("SELECT * FROM clientes WHERE email = ?", (email,))\`. O e-mail malicioso seria comparado literalmente, como texto, e não encontraria ninguém.

ORMs (Hibernate, Entity Framework, SQLAlchemy, Prisma) parametrizam por padrão, **desde que você use a API deles**. A brecha volta quando alguém monta SQL "cru" com interpolação de strings dentro do ORM.

### O que não dá para parametrizar

Parâmetros substituem **valores**, não nomes de tabelas, colunas ou palavras-chave. Se o usuário escolhe a coluna de ordenação, valide contra uma **lista de valores permitidos** (*allowlist*):

\`\`\`sql
-- a aplicação aceita só estas opções e mapeia para SQL fixo:
-- "preco"  -> ORDER BY preco
-- "nome"   -> ORDER BY nome
-- qualquer outra coisa -> erro
\`\`\`

Escapar aspas manualmente (trocar \`'\` por \`''\`) é frágil e não deve ser a defesa principal.

### Defesa em camadas

1. **Parâmetros** em toda consulta com dados externos.
2. **Validação** de entrada (tipo, tamanho, formato), que ajuda, mas não substitui os parâmetros.
3. **Menor privilégio**: o usuário do banco da aplicação só tem as permissões de que ela precisa.
4. **Mensagens de erro genéricas** para o usuário final; detalhes só no log.
5. **Monitoramento e auditoria** de consultas anômalas.

### Permissões: o princípio do menor privilégio

Se a aplicação se conecta ao banco como administrador, uma injeção vira desastre total. Se ela se conecta com um usuário que só lê e grava as tabelas necessárias, o estrago é limitado.

Os bancos servidores (PostgreSQL, MySQL, SQL Server, Oracle) têm usuários, **papéis** (*roles*) e os comandos \`GRANT\` e \`REVOKE\`:

\`\`\`sql
-- PostgreSQL
CREATE ROLE app_loja LOGIN PASSWORD '...';
GRANT SELECT, INSERT, UPDATE ON pedidos, itens_pedido TO app_loja;
GRANT SELECT ON produtos, categorias TO app_loja;
REVOKE DELETE ON pedidos FROM app_loja;   -- tira o DELETE, caso alguém o tenha dado antes

-- um papel só de leitura para analistas
CREATE ROLE analistas;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO analistas;
GRANT analistas TO maria;
\`\`\`

Boas práticas:

- Contas separadas para aplicação, analistas, cargas e administração.
- Permissões dadas a **papéis**, e pessoas recebem papéis (fica fácil tirar acesso quando alguém sai).
- **Views** para expor só algumas colunas ou linhas: analistas veem \`clientes_publico\` sem e-mail e telefone.
- **Segurança em nível de linha** (*row-level security*): PostgreSQL e SQL Server permitem políticas como "cada pessoa de vendas só vê os próprios clientes"; no Oracle, o recurso equivalente é o VPD.

Uma view que esconde dados pessoais pode ser algo assim (aqui como consulta, para rodar no app):

\`\`\`sql:loja
SELECT id,
       substr(nome, 1, instr(nome, ' ')) || '***' AS nome_mascarado,
       cidade, estado
FROM clientes
LIMIT 5;
\`\`\`

### E o SQLite?

O SQLite não tem usuários nem \`GRANT\`: quem acessa o arquivo acessa tudo. A segurança fica por conta do sistema operacional (permissões do arquivo), da criptografia do arquivo (extensões como SQLCipher) e, claro, de consultas parametrizadas na aplicação. No Android, o banco do app fica numa pasta privada do aplicativo.

### Dados sensíveis

- Senhas **nunca** em texto puro: guarde um *hash* lento e com sal (bcrypt, scrypt, Argon2), feito pela aplicação.
- Mascare ou remova dados pessoais em ambientes de teste.
- No Brasil, a **LGPD** exige finalidade, minimização e segurança no tratamento de dados pessoais: o banco é peça central dessa conformidade.`,
    quiz: [
      {
        "t": "mc",
        "q": "Qual é a defesa principal contra SQL injection?",
        "opts": [
          "Consultas parametrizadas",
          "Escapar aspas manualmente",
          "Esconder mensagens de erro",
          "Usar letras maiúsculas no SQL"
        ],
        "a": 0,
        "exp": "Com parâmetros, o valor nunca é interpretado como código. As outras medidas ajudam, mas não substituem."
      },
      {
        "t": "predict",
        "db": "loja",
        "q": "Quantas linhas esta consulta injetada devolve?",
        "show": ["SELECT COUNT(*) AS clientes FROM clientes"],
        "code": "SELECT id FROM clientes WHERE email = 'x' OR '1'='1';",
        "opts": [
          "40",
          "0",
          "1",
          "3"
        ],
        "a": 0,
        "exp": "'1'='1' é sempre verdadeiro, então todas as 40 linhas passam no filtro."
      },
      {
        "t": "mc",
        "q": "O usuário escolhe por qual coluna ordenar a lista. Como tratar isso com segurança?",
        "opts": [
          "Validar contra uma lista fixa de colunas permitidas",
          "Passar o nome da coluna como parâmetro ?",
          "Concatenar o texto depois de remover espaços",
          "Usar LIKE"
        ],
        "a": 0,
        "exp": "Parâmetros substituem valores, não identificadores. Para nomes de coluna, só uma lista de opções fixas é segura."
      },
      {
        "t": "fill",
        "q": "Complete o comando que dá permissão de leitura na tabela produtos ao papel analistas.",
        "code": "___ SELECT ON produtos TO analistas;",
        "a": [
          "GRANT"
        ],
        "exp": "GRANT concede privilégios; REVOKE os retira."
      }
    ]
  },
]);
