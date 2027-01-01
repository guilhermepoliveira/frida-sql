// Frida — Simulador de Bancos (FR.dialects)
// Exercícios de sintaxe de PostgreSQL, MySQL, SQL Server, Oracle e SQLite.
// O motor real do app é SQLite: só os itens do SQLite executam consultas.
window.FR = window.FR || {};
FR.dialects = {
  postgres: {
    name: 'PostgreSQL',
    short: 'Postgres',
    prompt: 'frida=#',
    color: '#336791',
    client: 'psql',
    intro: `O **PostgreSQL** nasceu como projeto acadêmico em Berkeley e hoje é mantido por uma comunidade global. Sai uma versão principal por ano, com cerca de cinco anos de correções: recursos novos chegam todo ano, então confira a versão do servidor da empresa (\`SELECT version();\`) antes de usar uma novidade.

### Por que tanta gente escolhe o Postgres

- **Licença livre e permissiva** (PostgreSQL License, parecida com BSD/MIT): dá para usar em produtos comerciais sem pagar nada.
- **Muito fiel ao padrão SQL**, com extras poderosos: \`RETURNING\`, \`ON CONFLICT\`, \`FILTER\`, \`DISTINCT ON\`, \`LATERAL\`, CTEs e funções de janela completas.
- **Tipos ricos**: \`BOOLEAN\` de verdade, \`JSONB\` indexável, arrays, intervalos de datas, \`UUID\`.
- **Extensível**: extensões como PostGIS (mapas), pgvector (busca por similaridade) e TimescaleDB (séries temporais).
- **MVCC**: quem lê não bloqueia quem escreve.

### Onde você vai encontrar

Startups, fintechs, órgãos públicos e times de dados. Todas as grandes nuvens oferecem Postgres gerenciado, e muitos serviços para desenvolvedores são construídos em cima dele.

O cliente de linha de comando é o **psql**. Nele, comandos que começam com barra invertida (\`\\dt\`, \`\\d\`) são do próprio psql; o resto é SQL e termina em \`;\`.

> A Frida gosta do Postgres porque ele não aceita bagunça: tipo errado é erro, e não um "deixa que eu converto".`,
    cheats: `### Cliente psql

| Tarefa | Comando |
|---|---|
| Listar bancos | \`\\l\` |
| Trocar de banco | \`\\c loja\` |
| Listar tabelas | \`\\dt\` |
| Descrever tabela | \`\\d gatos\` |
| Listar papéis (usuários) | \`\\du\` |
| Saída vertical | \`\\x\` |
| Sair | \`\\q\` |

### SQL

| Tarefa | Sintaxe |
|---|---|
| Limitar | \`LIMIT 10 OFFSET 20\` ou \`FETCH FIRST 10 ROWS ONLY\` |
| Autoincremento | \`GENERATED ALWAYS AS IDENTITY\` (ou \`SERIAL\`) |
| Agora / hoje | \`now()\` / \`CURRENT_DATE\` |
| Somar tempo | \`now() + INTERVAL '7 days'\` |
| Nulo vira padrão | \`COALESCE(x, 0)\` |
| Upsert | \`ON CONFLICT (id) DO UPDATE SET qtd = EXCLUDED.qtd\` |
| Devolver linhas alteradas | \`RETURNING *\` |
| Juntar textos | \`string_agg(nome, ', ' ORDER BY nome)\` |
| Conversão | \`valor::numeric\` ou \`CAST(valor AS numeric)\` |
| Plano de execução | \`EXPLAIN ANALYZE\` |
| Linguagem procedural | PL/pgSQL |

- Concatenação: operador de duas barras verticais (propaga NULL) ou \`concat()\` (ignora NULL).
- Nomes sem aspas viram minúsculas; com aspas duplas, respeitam maiúsculas.
- Isolamento padrão: **READ COMMITTED**.`,
    levels: [
      {
        title: 'Nível 1 · Conectando e explorando',
        items: [
          {
            t: 'mc',
            q: 'No psql, qual comando lista todos os bancos de dados do servidor?',
            opts: ['\\l', 'SHOW DATABASES;', '\\dt', 'sp_databases'],
            a: 0,
            exp: '`\\l` (de *list*) mostra os bancos, com dono e codificação. `\\dt` lista tabelas do banco atual, e `SHOW DATABASES` é do MySQL.'
          },
          {
            t: 'fill',
            q: 'Liste as tabelas do banco em que você está conectado.',
            code: 'frida=# ___',
            a: ['\\dt', '\\dt+'], case: true,
            exp: '`\\dt` mostra as tabelas visíveis no *search_path* (normalmente o schema `public`). Comandos de barra não precisam de `;`.'
          },
          {
            t: 'fill',
            q: 'Veja colunas, tipos, índices e restrições da tabela `gatos`.',
            code: 'frida=# ___ gatos',
            a: ['\\d', '\\d+'], case: true,
            exp: '`\\d tabela` descreve a estrutura. A versão `\\d+` acrescenta detalhes como armazenamento e comentários.'
          },
          {
            t: 'mc',
            q: 'Você está no banco `postgres` e quer passar para o banco `loja` sem sair do psql. O que digita?',
            opts: ['\\c loja', 'USE loja;', 'SET DATABASE = loja;', '\\use loja'],
            a: 0,
            exp: 'No PostgreSQL cada conexão pertence a um único banco, então o psql abre uma nova conexão com `\\c` (ou `\\connect`). `USE` é do MySQL e do SQL Server.'
          },
          {
            t: 'match',
            q: 'Ligue cada comando do psql ao que ele faz.',
            pairs: [
              ['\\q', 'sai do psql'],
              ['\\x', 'liga/desliga a exibição expandida (uma coluna por linha)'],
              ['\\timing', 'mostra quanto tempo cada comando levou'],
              ['\\du', 'lista os papéis (usuários e grupos)'],
              ['\\?', 'ajuda dos comandos de barra']
            ],
            exp: 'Tudo que começa com barra invertida é interpretado pelo próprio psql, e não pelo servidor.'
          },
          {
            t: 'mc',
            q: 'Você digitou `SELECT * FROM gatos` e apertou Enter, mas nada aconteceu e o prompt virou `frida-#`. Por quê?',
            opts: [
              'Faltou o `;`: o psql está esperando o resto do comando',
              'A tabela está vazia',
              'O servidor caiu',
              'O psql só executa com o comando \\go'
            ],
            a: 0,
            exp: 'Comandos SQL só são enviados quando aparece o `;`. O `-` no prompt indica que o psql está acumulando linhas. Digite `;` e Enter para executar.'
          },
          {
            t: 'mc',
            q: 'Qual consulta SQL (e não comando do psql) lista as tabelas do schema `public`?',
            opts: [
              'SELECT table_name FROM information_schema.tables WHERE table_schema = \'public\';',
              'SHOW TABLES;',
              'SELECT name FROM sys.tables;',
              'SELECT table_name FROM user_tables;'
            ],
            a: 0,
            exp: 'O `information_schema` faz parte do padrão SQL e existe também no MySQL e no SQL Server. O catálogo nativo do Postgres é o `pg_catalog` (ex.: `pg_tables`). `sys.tables` é do SQL Server e `user_tables` do Oracle.'
          },
          {
            t: 'fill',
            q: 'Complete o comando do terminal que abre o cliente do PostgreSQL conectado ao banco `loja`.',
            code: '$ ___ -h localhost -U ana -d loja',
            a: ['psql'],
            exp: '`psql` é o cliente oficial. `-h` é o servidor, `-U` o usuário e `-d` o banco.'
          },
          {
            t: 'mc',
            q: 'Você criou `CREATE TABLE vendas.pedidos (...)`, mas `\\dt` não mostra a tabela. O que está acontecendo?',
            opts: [
              'Por padrão, \\dt só mostra os schemas do search_path; use \\dt vendas.*',
              'A tabela só aparece depois de um COMMIT manual',
              '\\dt lista apenas views',
              'É preciso reiniciar o psql'
            ],
            a: 0,
            exp: 'A tabela está no schema `vendas`, fora do *search_path* padrão (`public`). O psql está em modo *autocommit*, então o CREATE já foi gravado.'
          },
          {
            t: 'order',
            q: 'Monte a sequência: entrar no psql, ir para o banco `loja`, ver a estrutura de `clientes` e sair.',
            tokens: ['psql -U ana', '\\c loja', '\\d clientes', '\\q'],
            extra: ['USE loja;', 'DESCRIBE clientes;'],
            exp: 'Primeiro o cliente conecta, depois `\\c` troca de banco, `\\d` descreve e `\\q` encerra.'
          }
        ]
      },
      {
        title: 'Nível 2 · Consultas do dia a dia',
        items: [
          {
            t: 'fill',
            q: 'Mostre só os 5 primeiros clientes em ordem alfabética.',
            code: '-- clientes (id, nome, email, cidade)\nSELECT nome FROM clientes ORDER BY nome ___ 5;',
            a: ['LIMIT'],
            exp: '`LIMIT n` é a forma mais usada no Postgres. Sempre combine com `ORDER BY`, senão "os 5 primeiros" podem vir em qualquer ordem.'
          },
          {
            t: 'mc',
            q: 'Qual destas formas, do padrão SQL, **também** funciona no PostgreSQL para pegar 10 linhas?',
            opts: ['FETCH FIRST 10 ROWS ONLY', 'TOP 10', 'WHERE ROWNUM <= 10', 'LIMIT 10 ROWS'],
            a: 0,
            exp: 'O Postgres aceita `LIMIT` e também `FETCH FIRST n ROWS ONLY` (padrão SQL). `TOP` é do SQL Server e `ROWNUM` é do Oracle.'
          },
          {
            t: 'mc',
            q: 'O que o PostgreSQL devolve aqui?',
            code: 'SELECT \'Frida\' || \' \' || NULL;',
            opts: ['NULL', '\'Frida \'', 'Erro de tipo', '\'Frida NULL\''],
            a: 0,
            exp: 'O operador de concatenação com duas barras propaga NULL: qualquer pedaço nulo deixa tudo nulo. Para ignorar nulos, use `concat()` ou `COALESCE`.'
          },
          {
            t: 'mc',
            q: 'E com `concat()`, qual o resultado?',
            code: 'SELECT concat(\'Frida\', NULL, \' a gata\');',
            opts: ['\'Frida a gata\'', 'NULL', '\'FridaNULL a gata\'', 'Erro: concat aceita só 2 argumentos'],
            a: 0,
            exp: '`concat()` trata NULL como texto vazio e aceita quantos argumentos você quiser. (No Oracle, `CONCAT` aceita só dois.)'
          },
          {
            t: 'mc',
            q: 'Você criou a tabela e, na consulta seguinte, recebeu o erro abaixo. Por quê?',
            code: 'CREATE TABLE Clientes (id integer, nome text);\nSELECT * FROM "Clientes";\n-- ERROR:  relation "Clientes" does not exist',
            opts: [
              'Sem aspas o nome foi guardado como clientes (minúsculo); com aspas duplas a busca diferencia maiúsculas',
              'Aspas duplas são para textos, não para nomes',
              'O Postgres não aceita maiúsculas em nomes',
              'Faltou informar o schema'
            ],
            a: 0,
            exp: 'O Postgres converte nomes sem aspas para minúsculas. `"Clientes"` entre aspas é outro nome. Dica: use sempre nomes minúsculos e sem aspas. (O Oracle faz o contrário: converte para MAIÚSCULAS.)'
          },
          {
            t: 'mc',
            q: '`WHERE nome LIKE \'ana%\'` não encontra "Ana Souza". Qual operador do Postgres ignora maiúsculas/minúsculas?',
            opts: ['ILIKE', 'LIKE BINARY', 'COLLATE NOCASE', 'SOUNDS LIKE'],
            a: 0,
            exp: '`ILIKE` é uma extensão do PostgreSQL. No Postgres, `=` e `LIKE` diferenciam maiúsculas. Outra saída portável: `lower(nome) LIKE \'ana%\'`.'
          },
          {
            t: 'fill',
            q: 'No Postgres, `ativo` é uma coluna BOOLEAN. Complete para listar os produtos ativos.',
            code: '-- produtos (id integer, nome text, ativo boolean)\nSELECT nome FROM produtos WHERE ativo = ___;',
            a: ['true', '\'true\'', '\'t\'', '\'yes\'', '\'y\'', '\'on\'', '\'1\''],
            exp: 'O PostgreSQL tem o tipo BOOLEAN com os literais `TRUE` e `FALSE`. Também dá para escrever só `WHERE ativo`.'
          },
          {
            t: 'mc',
            q: 'Quanto o PostgreSQL devolve?',
            code: 'SELECT 7 / 2;',
            opts: ['3', '3.5', '3.5000', '4'],
            a: 0,
            exp: 'Inteiro dividido por inteiro dá inteiro (a parte decimal é descartada). Para 3.5, use `7 / 2.0` ou `7::numeric / 2`.'
          },
          {
            t: 'mc',
            q: '**Traduza para PostgreSQL** esta consulta do SQL Server:',
            code: 'SELECT TOP 3 nome FROM clientes ORDER BY data_cadastro DESC;',
            opts: [
              'SELECT nome FROM clientes ORDER BY data_cadastro DESC LIMIT 3;',
              'SELECT TOP 3 nome FROM clientes ORDER BY data_cadastro DESC;',
              'SELECT nome FROM clientes WHERE ROWNUM <= 3 ORDER BY data_cadastro DESC;',
              'SELECT FIRST 3 nome FROM clientes ORDER BY data_cadastro DESC;'
            ],
            a: 0,
            exp: 'No Postgres o limite vai no fim, com `LIMIT` (ou `FETCH FIRST 3 ROWS ONLY`). `TOP` não existe no Postgres.'
          },
          {
            t: 'match',
            q: 'Ligue cada forma de escrever ao que ela representa no PostgreSQL.',
            pairs: [
              ['"Nome Completo"', 'nome que preserva espaços e maiúsculas'],
              ['NomeCompleto', 'nome sem aspas, convertido para minúsculas'],
              ['\'d\'\'água\'', 'texto com aspa simples escapada (dobrada)'],
              ['\'2025-01-31\'::date', 'texto convertido para data']
            ],
            exp: 'Aspas simples são sempre texto; aspas duplas são sempre nomes, e só elas preservam espaços e maiúsculas (sem aspas, o Postgres converte o nome para minúsculas). O `::` é o atalho de conversão do Postgres.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra a 3ª página de clientes (10 por página), em ordem de nome.',
            tokens: ['SELECT nome', 'FROM clientes', 'ORDER BY nome', 'LIMIT 10 OFFSET 20'],
            extra: ['TOP 10', 'LIMIT 20 OFFSET 10'],
            exp: 'Página 3 pula as 20 primeiras linhas (`OFFSET 20`) e pega as 10 seguintes (`LIMIT 10`). A fórmula é `OFFSET (página − 1) × tamanho`. `LIMIT 20 OFFSET 10` pularia só 10 e traria 20. (O Postgres também aceita o OFFSET antes do LIMIT, mas o costume é o LIMIT primeiro.)'
          }
        ]
      },
      {
        title: 'Nível 3 · Tipos, datas e funções',
        items: [
          {
            t: 'mc',
            q: 'Qual é a forma recomendada (padrão SQL) de criar no PostgreSQL um id que se preenche sozinho?',
            opts: [
              'id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY',
              'id int AUTO_INCREMENT PRIMARY KEY',
              'id int IDENTITY(1,1) PRIMARY KEY',
              'id INTEGER PRIMARY KEY AUTOINCREMENT'
            ],
            a: 0,
            exp: 'Colunas *identity* são o jeito atual e padrão. O antigo `SERIAL` ainda funciona: é um atalho que cria uma sequência (SEQUENCE). Com `ALWAYS`, um INSERT que informa o id dá erro; para importar ids existentes, use `BY DEFAULT`. `AUTO_INCREMENT` é do MySQL, `IDENTITY(1,1)` do SQL Server e `AUTOINCREMENT` do SQLite.'
          },
          {
            t: 'fill',
            q: 'Some 7 dias ao momento atual.',
            code: 'SELECT now() + ___ \'7 days\';',
            a: ['INTERVAL'],
            exp: 'No Postgres, quantidades de tempo são do tipo `interval`: `INTERVAL \'7 days\'`, `INTERVAL \'2 hours\'`, `INTERVAL \'1 month\'`.'
          },
          {
            t: 'mc',
            q: 'O que esta consulta devolve no PostgreSQL?',
            code: 'SELECT CURRENT_DATE - DATE \'2025-01-01\';',
            opts: [
              'Um número inteiro: quantos dias separam as datas',
              'Um interval em meses',
              'Erro: não se subtraem datas',
              'Uma nova data'
            ],
            a: 0,
            exp: 'Data menos data (tipo `date`) dá um inteiro de dias. Já `timestamp` menos `timestamp` dá um `interval`.'
          },
          {
            t: 'fill',
            q: 'Agrupe os pedidos por mês: complete a função que "corta" a data no início do mês.',
            code: 'SELECT ___(\'month\', data_pedido) AS mes, COUNT(*)\nFROM pedidos GROUP BY 1;',
            a: ['date_trunc'],
            exp: '`date_trunc(\'month\', d)` devolve o primeiro instante do mês. Também aceita `year`, `week`, `day`, `hour`...'
          },
          {
            t: 'mc',
            q: 'Que tipo você usa para guardar JSON que será filtrado e indexado com frequência?',
            opts: ['JSONB', 'JSON', 'TEXT', 'VARCHAR2'],
            a: 0,
            exp: '`JSONB` guarda o JSON já decomposto em formato binário, aceita índices GIN e operadores como `@>`. `JSON` guarda o texto como veio (útil só quando a forma original importa).'
          },
          {
            t: 'mc',
            q: 'No PostgreSQL, qual a diferença de desempenho entre `TEXT` e `VARCHAR(n)`?',
            opts: [
              'Nenhuma relevante: são guardados do mesmo jeito; VARCHAR(n) só acrescenta o limite',
              'TEXT é bem mais lento',
              'VARCHAR(n) está obsoleto',
              'TEXT guarda no máximo 255 caracteres'
            ],
            a: 0,
            exp: 'A documentação do Postgres diz que não há diferença de desempenho entre eles. Use `VARCHAR(n)` quando o limite for uma regra de negócio.'
          },
          {
            t: 'fill',
            q: 'Mostre "sem e-mail" quando o e-mail for nulo.',
            code: 'SELECT nome, ___(email, \'sem e-mail\') FROM clientes;',
            a: ['COALESCE'],
            exp: 'O Postgres não tem `IFNULL` (MySQL/SQLite), `ISNULL` (SQL Server) nem `NVL` (Oracle). `COALESCE` é do padrão e funciona em todos.'
          },
          {
            t: 'mc',
            q: 'Como extrair o ano de `data_pedido` no PostgreSQL?',
            opts: [
              'EXTRACT(YEAR FROM data_pedido)',
              'YEAR(data_pedido)',
              'strftime(\'%Y\', data_pedido)',
              'DATEPART(year, data_pedido)'
            ],
            a: 0,
            exp: '`EXTRACT` é do padrão SQL. `YEAR()` é do MySQL/SQL Server, `strftime` do SQLite e `DATEPART` do SQL Server.'
          },
          {
            t: 'match',
            q: 'Ligue cada função do PostgreSQL ao que ela faz.',
            pairs: [
              ['age(nascimento)', 'intervalo entre a data e hoje (anos, meses, dias)'],
              ['to_char(now(), \'DD/MM/YYYY\')', 'formata data como texto'],
              ['length(nome)', 'número de caracteres'],
              ['position(\'a\' in nome)', 'posição de um trecho dentro do texto'],
              ['gen_random_uuid()', 'gera um UUID aleatório']
            ],
            exp: '`age()` devolve um *interval* (ótimo para idade e tempo de casa); `to_char` serve para **exibir**: para filtrar ou comparar datas, use a data em si, não o texto. `gen_random_uuid()` gera ids que não revelam quantas linhas a tabela tem.'
          },
          {
            t: 'mc',
            q: '**Traduza para PostgreSQL** esta expressão do MySQL:',
            code: 'SELECT DATE_ADD(NOW(), INTERVAL 1 MONTH);',
            opts: [
              'SELECT now() + INTERVAL \'1 month\';',
              'SELECT DATEADD(month, 1, now());',
              'SELECT ADD_MONTHS(now(), 1);',
              'SELECT date(\'now\', \'+1 month\');'
            ],
            a: 0,
            exp: 'No Postgres você soma um `interval` diretamente. `DATEADD` é do SQL Server, `ADD_MONTHS` do Oracle e `date(...)` do SQLite.'
          },
          {
            t: 'fill',
            q: 'Escolha o tipo que guarda um instante absoluto, levando o fuso horário em conta.',
            code: 'CREATE TABLE eventos (\n  id bigint GENERATED ALWAYS AS IDENTITY,\n  quando ___ NOT NULL DEFAULT now()\n);',
            a: ['timestamptz', 'timestamp with time zone'],
            exp: '`timestamptz` converte para UTC ao gravar e mostra no fuso da sessão. É a escolha recomendada para registrar "quando algo aconteceu".'
          }
        ]
      },
      {
        title: 'Nível 4 · Escrita e recursos avançados',
        items: [
          {
            t: 'fill',
            q: 'Upsert: insira o estoque do produto 7 ou, se já existir, atualize.',
            code: 'INSERT INTO estoque (produto_id, qtd) VALUES (7, 10)\nON ___ (produto_id) DO UPDATE SET qtd = EXCLUDED.qtd;',
            a: ['CONFLICT'],
            exp: '`INSERT ... ON CONFLICT` precisa que a coluna entre parênteses tenha uma restrição UNIQUE ou PRIMARY KEY; sem ela, o Postgres recusa o comando. `EXCLUDED.qtd` é o valor que tentou entrar.'
          },
          {
            t: 'fill',
            q: 'Agora some a quantidade nova à antiga. Qual o nome da "linha que tentou entrar"?',
            code: 'INSERT INTO estoque (produto_id, qtd) VALUES (7, 10)\nON CONFLICT (produto_id) DO UPDATE SET qtd = estoque.qtd + ___.qtd;',
            a: ['EXCLUDED'],
            exp: '`EXCLUDED` representa os valores propostos pelo INSERT que bateu no conflito. `estoque.qtd` é o valor que já estava gravado.'
          },
          {
            t: 'mc',
            q: 'O que faz `INSERT INTO clientes (email) VALUES (\'ana@exemplo.com\') ON CONFLICT (email) DO NOTHING;` quando o e-mail já existe?',
            opts: [
              'Não insere e não dá erro: a linha é simplesmente ignorada',
              'Substitui a linha antiga',
              'Dá erro de chave duplicada',
              'Insere uma segunda linha com o mesmo e-mail'
            ],
            a: 0,
            exp: '`DO NOTHING` descarta só a linha conflitante. O equivalente no MySQL é `INSERT IGNORE` (que ignora outros erros também) e, no SQLite, `INSERT OR IGNORE`.'
          },
          {
            t: 'fill',
            q: 'Insira uma cliente e receba o id gerado na mesma instrução.',
            code: 'INSERT INTO clientes (nome, email) VALUES (\'Rita\', \'rita@exemplo.com\')\n___ id;',
            a: ['RETURNING'],
            exp: '`RETURNING` devolve colunas das linhas afetadas por INSERT, UPDATE e DELETE (e também MERGE, nas versões recentes). Evita uma segunda consulta, que poderia pegar o id de outra sessão.'
          },
          {
            t: 'mc',
            q: 'No PostgreSQL 18, o saldo da conta 1 era 2500. O que esta instrução devolve?',
            code: 'UPDATE contas SET saldo = saldo - 100 WHERE id = 1\nRETURNING old.saldo AS antes, new.saldo AS depois;',
            opts: [
              'antes = 2500, depois = 2400',
              'antes = 2400, depois = 2400',
              'antes = 2500, depois = 2500',
              'Erro: RETURNING só mostra o valor novo'
            ],
            a: 0,
            exp: 'No RETURNING, `old` é a linha antes da alteração e `new`, depois; sem prefixo, vem o valor novo. Ótimo para auditoria e para conferir na hora o que mudou. É recurso recente (PostgreSQL 18): em versões anteriores, `old` e `new` não existem no RETURNING e o comando dá erro.'
          },
          {
            t: 'fill',
            q: 'Liste, por departamento, os nomes dos funcionários separados por vírgula e em ordem alfabética.',
            code: 'SELECT departamento_id, ___(nome, \', \' ORDER BY nome)\nFROM funcionarios GROUP BY departamento_id;',
            a: ['string_agg'],
            exp: '`string_agg(expr, separador ORDER BY ...)` é o agregador de textos do Postgres. O ORDER BY fica dentro dos parênteses.'
          },
          {
            t: 'mc',
            q: 'Qual palavra o PostgreSQL exige numa CTE que referencia a si mesma?',
            opts: ['WITH RECURSIVE', 'Só WITH', 'CONNECT BY', 'WITH LOOP'],
            a: 0,
            exp: 'Sem `RECURSIVE` o Postgres reclama que a CTE não existe. O MySQL também exige; SQL Server e Oracle usam só `WITH`, e o SQLite aceita os dois jeitos.'
          },
          {
            t: 'order',
            q: 'Monte uma CTE recursiva que gera os números de 1 a 5.',
            tokens: [
              'WITH RECURSIVE',
              'n(x) AS (',
              'SELECT 1',
              'UNION ALL',
              'SELECT x + 1 FROM n WHERE x < 5',
              ')',
              'SELECT x FROM n;'
            ],
            exp: 'A parte âncora (`SELECT 1`) roda uma vez; a parte recursiva repete até o `WHERE` parar de devolver linhas.'
          },
          {
            t: 'mc',
            q: 'Uma tabela de importação traz produtos novos, produtos alterados e produtos marcados como removidos. Qual recurso do PostgreSQL trata os três casos num comando só?',
            opts: [
              'MERGE, com um ramo WHEN para cada caso (UPDATE, INSERT e DELETE)',
              'INSERT ... ON CONFLICT DO UPDATE',
              'INSERT ... RETURNING',
              'UPSERT INTO'
            ],
            a: 0,
            exp: '`MERGE` (padrão SQL) compara origem e alvo e permite `WHEN MATCHED AND removido THEN DELETE`, `WHEN MATCHED THEN UPDATE` e `WHEN NOT MATCHED THEN INSERT`. O `ON CONFLICT` só resolve o conflito de um INSERT e nunca apaga; para upsert simples, continua sendo o mais prático.'
          },
          {
            t: 'match',
            q: 'Ligue cada recurso do PostgreSQL ao que ele faz.',
            pairs: [
              ['COUNT(*) FILTER (WHERE status = \'pago\')', 'agregação condicional'],
              ['DISTINCT ON (cliente_id)', 'primeira linha de cada grupo, conforme o ORDER BY'],
              ['LATERAL', 'subconsulta que enxerga colunas da tabela à esquerda'],
              ['generate_series(1, 10)', 'gera uma sequência de linhas']
            ],
            exp: '`FILTER` é do padrão SQL; `DISTINCT ON` é exclusivo do Postgres.'
          },
          {
            t: 'mc',
            q: '**Traduza para PostgreSQL** este INSERT do SQL Server:',
            code: 'INSERT INTO logs (msg) OUTPUT inserted.id VALUES (\'oi\');',
            opts: [
              'INSERT INTO logs (msg) VALUES (\'oi\') RETURNING id;',
              'INSERT INTO logs (msg) OUTPUT id VALUES (\'oi\');',
              'INSERT INTO logs (msg) VALUES (\'oi\'); SELECT SCOPE_IDENTITY();',
              'INSERT INTO logs (msg) VALUES (\'oi\') RETURNING id INTO :id;'
            ],
            a: 0,
            exp: '`OUTPUT inserted.coluna` do SQL Server equivale ao `RETURNING` do Postgres. `RETURNING id INTO :id`, com variável de ligação, é do Oracle; no Postgres, `RETURNING ... INTO` só existe dentro de um bloco PL/pgSQL, guardando o valor numa variável.'
          }
        ]
      },
      {
        title: 'Nível 5 · Administração e desempenho',
        items: [
          {
            t: 'mc',
            q: 'Qual a diferença entre `EXPLAIN` e `EXPLAIN ANALYZE`?',
            opts: [
              'EXPLAIN só estima o plano; EXPLAIN ANALYZE executa a consulta de verdade e mostra tempos e linhas reais',
              'Nenhuma, são sinônimos',
              'EXPLAIN ANALYZE também cria os índices que faltam',
              'EXPLAIN ANALYZE só funciona em SELECT'
            ],
            a: 0,
            exp: 'Como `EXPLAIN ANALYZE` executa a instrução, cuidado com UPDATE/DELETE: rode dentro de `BEGIN; ... ROLLBACK;`.'
          },
          {
            t: 'fill',
            q: 'Veja o plano real e o uso de cache (buffers) desta consulta.',
            code: '___ (ANALYZE, BUFFERS)\nSELECT * FROM pedidos WHERE cliente_id = 7;',
            a: ['EXPLAIN'],
            exp: 'As opções entre parênteses ligam detalhes extras. `BUFFERS` mostra quantas páginas vieram do cache e quantas foram lidas do disco: muita leitura de disco costuma indicar índice faltando ou tabela inchada. Nas versões mais novas, o ANALYZE já inclui os buffers por padrão.'
          },
          {
            t: 'mc',
            q: 'Qual é o nível de isolamento padrão de uma transação no PostgreSQL?',
            opts: ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE', 'READ UNCOMMITTED'],
            a: 0,
            exp: 'Cada comando enxerga o que já foi confirmado até o momento em que começou. No Postgres, pedir READ UNCOMMITTED dá na prática READ COMMITTED.'
          },
          {
            t: 'mc',
            q: 'Para que serve o `VACUUM` no PostgreSQL?',
            opts: [
              'Recuperar o espaço das versões antigas de linhas que o MVCC deixa para trás após UPDATE e DELETE',
              'Apagar tabelas sem uso',
              'Comprimir o backup',
              'Desfazer transações abertas'
            ],
            a: 0,
            exp: 'No MVCC, UPDATE e DELETE deixam "tuplas mortas". O *autovacuum* limpa isso sozinho; `ANALYZE` (ou `VACUUM ANALYZE`) atualiza as estatísticas do otimizador.'
          },
          {
            t: 'fill',
            q: 'Crie um índice sem bloquear as escritas na tabela durante a criação.',
            code: 'CREATE INDEX ___ idx_pedidos_cliente ON pedidos (cliente_id);',
            a: ['CONCURRENTLY'],
            exp: '`CONCURRENTLY` demora mais, mas deixa INSERT/UPDATE seguirem. Não pode rodar dentro de um bloco de transação.'
          },
          {
            t: 'match',
            q: 'Ligue cada tipo de índice do PostgreSQL ao seu melhor uso.',
            pairs: [
              ['B-tree', 'o padrão: igualdade e faixas (<, >, BETWEEN)'],
              ['GIN', 'JSONB, arrays e busca textual'],
              ['BRIN', 'tabelas enormes em ordem natural (ex.: logs por data)'],
              ['GiST', 'dados geométricos e intervalos (ranges)']
            ],
            exp: 'Se você não disser nada, `CREATE INDEX` cria um B-tree.'
          },
          {
            t: 'order',
            q: 'Monte o roteiro de um usuário só de leitura, do geral para o específico: criar o papel, liberar a conexão ao banco `loja`, o uso do schema e, por fim, a leitura das tabelas.',
            tokens: [
              'CREATE ROLE analista LOGIN PASSWORD \'sua_senha\';',
              'GRANT CONNECT ON DATABASE loja TO analista;',
              'GRANT USAGE ON SCHEMA public TO analista;',
              'GRANT SELECT ON ALL TABLES IN SCHEMA public TO analista;'
            ],
            exp: 'No Postgres, usuários são papéis (*roles*) com `LOGIN`. É preciso poder se conectar ao banco, usar o schema e, por fim, ler as tabelas.'
          },
          {
            t: 'mc',
            q: 'Em `CREATE FUNCTION ... AS $$ ... $$ LANGUAGE plpgsql;`, para que servem os `$$`?',
            opts: [
              'Delimitam o corpo da função como texto, sem precisar escapar aspas simples',
              'Marcam variáveis de ambiente',
              'Indicam parâmetros posicionais',
              'Comentam o código'
            ],
            a: 0,
            exp: 'É o *dollar quoting*: tudo entre `$$` e `$$` é uma string literal. PL/pgSQL é a linguagem procedural nativa do Postgres.'
          },
          {
            t: 'fill',
            q: 'Execute a procedure `reajustar_salarios` com o parâmetro 5.',
            code: '___ reajustar_salarios(5);',
            a: ['CALL'],
            exp: 'Procedures são chamadas com `CALL` e, ao contrário das funções, podem dar COMMIT no meio do processamento (útil em cargas longas). Funções são chamadas dentro de um SELECT, como `SELECT minha_funcao();`.'
          },
          {
            t: 'mc',
            q: 'No PostgreSQL, o que acontece aqui?',
            code: 'BEGIN;\nCREATE TABLE teste (id int);\nROLLBACK;\n\\dt teste',
            opts: [
              'A tabela não existe: no Postgres, DDL é transacional e o ROLLBACK desfaz o CREATE',
              'A tabela existe: CREATE TABLE confirma sozinho',
              'Erro: não se pode criar tabela dentro de uma transação',
              'A tabela existe, mas vazia'
            ],
            a: 0,
            exp: 'O Postgres permite desfazer DDL. No MySQL e no Oracle, um CREATE TABLE faz commit implícito e não volta mais.'
          }
        ]
      }
    ]
  },
  mysql: {
    name: 'MySQL',
    short: 'MySQL',
    prompt: 'mysql>',
    color: '#00758F',
    client: 'mysql',
    intro: `O **MySQL** é um dos bancos mais usados na web e hoje pertence à Oracle. Da mesma base nasceu o **MariaDB**, um *fork* comunitário muito parecido, mas que vem se afastando aos poucos: nem todo SQL que roda em um roda igual no outro.

### O que faz o MySQL ser tão popular

- **Fácil de instalar e operar**, rápido em leituras simples, perfeito para aplicações web.
- **Licença dupla**: a edição Community é GPL (gratuita); há também edições comerciais com suporte.
- **InnoDB** é o motor de armazenamento padrão: transações, chaves estrangeiras e travas por linha.
- Sistemas antigos ainda rodam o **5.7**, que não tem CTEs (\`WITH\`), funções de janela nem \`CHECK\` de verdade, e usa \`latin1\` como conjunto de caracteres padrão. Antes de usar esses recursos, confira com \`SELECT VERSION();\`.

### Onde você vai encontrar

Em boa parte da web: WordPress e outros CMS, lojas virtuais, sistemas em PHP, Python e Node. Todas as grandes nuvens oferecem MySQL gerenciado.

### Peculiaridades que pegam iniciantes

- Por padrão, as duas barras verticais significam **OU lógico**, não concatenação. Use \`CONCAT()\`.
- Nomes especiais vão entre **crases**; aspas duplas, por padrão, são texto.
- A comparação de textos costuma **ignorar maiúsculas e acentos** (por causa da *collation* padrão).

O cliente de linha de comando se chama **mysql**.

> A Frida acha o MySQL simpático, mas desconfia de quem chama um banco de "schema" e um schema de "banco". No MySQL, é tudo a mesma coisa.`,
    cheats: `### Cliente mysql

| Tarefa | Comando |
|---|---|
| Conectar | \`mysql -u ana -p loja\` |
| Listar bancos | \`SHOW DATABASES;\` |
| Usar um banco | \`USE loja;\` |
| Listar tabelas | \`SHOW TABLES;\` |
| Descrever tabela | \`DESCRIBE pedidos;\` |
| DDL completo | \`SHOW CREATE TABLE pedidos;\` |
| Saída vertical | terminar com \`\\G\` |
| Sair | \`exit\` |

### SQL

| Tarefa | Sintaxe |
|---|---|
| Limitar | \`LIMIT 10 OFFSET 20\` ou \`LIMIT 20, 10\` |
| Concatenar | \`CONCAT(a, b)\` (NULL em qualquer argumento dá NULL) |
| Autoincremento | \`id INT AUTO_INCREMENT PRIMARY KEY\` |
| Último id gerado | \`LAST_INSERT_ID()\` |
| Agora / hoje | \`NOW()\` / \`CURDATE()\` |
| Somar tempo | \`DATE_ADD(NOW(), INTERVAL 7 DAY)\` |
| Nulo vira padrão | \`IFNULL(x, 0)\` ou \`COALESCE\` |
| Upsert | \`ON DUPLICATE KEY UPDATE\` |
| Juntar textos | \`GROUP_CONCAT(nome ORDER BY nome SEPARATOR ', ')\` |
| Plano de execução | \`EXPLAIN\` / \`EXPLAIN ANALYZE\` (MySQL 8.0.18+) |
| Procedures | \`DELIMITER //\` ... \`CALL proc();\` |

- Identificadores especiais entre crases.
- Não existe \`RETURNING\` nem \`FULL OUTER JOIN\`.
- Isolamento padrão do InnoDB: **REPEATABLE READ**.`,
    levels: [
      {
        title: 'Nível 1 · Conectando e explorando',
        items: [
          {
            t: 'fill',
            q: 'Liste todos os bancos do servidor.',
            code: 'mysql> ___;',
            a: ['SHOW DATABASES', 'SHOW SCHEMAS'],
            exp: 'No MySQL, *database* e *schema* são sinônimos, então `SHOW SCHEMAS` também funciona.'
          },
          {
            t: 'fill',
            q: 'Passe a trabalhar no banco `loja`.',
            code: 'mysql> ___ loja;',
            a: ['USE'],
            exp: '`USE` define o banco padrão da sessão. Depois disso, `pedidos` significa `loja.pedidos`.'
          },
          {
            t: 'fill',
            q: 'Liste as tabelas do banco atual.',
            code: 'mysql> SHOW ___;',
            a: ['TABLES', 'FULL TABLES'],
            exp: '`SHOW TABLES` lista tabelas e views; `SHOW FULL TABLES` mostra também qual é qual.'
          },
          {
            t: 'mc',
            q: 'Como ver as colunas e os tipos da tabela `clientes` no MySQL?',
            opts: ['DESCRIBE clientes;', '\\d clientes', 'EXEC sp_help \'clientes\';', '.schema clientes'],
            a: 0,
            exp: '`DESCRIBE` (ou `DESC`, ou `SHOW COLUMNS FROM`) mostra campo, tipo, NULL, chave e padrão. `\\d` é do psql, `sp_help` do SQL Server e `.schema` do SQLite.'
          },
          {
            t: 'mc',
            q: 'No comando `mysql -u ana -p loja`, o que faz o `-p`?',
            opts: [
              'Pede a senha de forma interativa',
              'Define a porta',
              'Indica o banco padrão',
              'Ativa o modo protegido'
            ],
            a: 0,
            exp: '`-p` sem valor faz o cliente perguntar a senha sem mostrá-la. A porta é `-P` (maiúsculo), e o último argumento (`loja`) é o banco.'
          },
          {
            t: 'mc',
            q: 'O que acontece se você terminar um comando com `\\G` em vez de `;`?',
            opts: [
              'O resultado aparece na vertical, uma coluna por linha',
              'O comando roda em segundo plano',
              'O resultado é salvo num arquivo',
              'O comando é cancelado'
            ],
            a: 0,
            exp: '`\\G` é ótimo para tabelas com muitas colunas, como em `SHOW CREATE TABLE pedidos\\G`.'
          },
          {
            t: 'mc',
            q: 'No MySQL, qual a diferença entre `CREATE DATABASE loja` e `CREATE SCHEMA loja`?',
            opts: [
              'Nenhuma: são sinônimos',
              'SCHEMA cria um espaço dentro do banco atual',
              'DATABASE exige privilégio de administrador e SCHEMA não',
              'SCHEMA não existe no MySQL'
            ],
            a: 0,
            exp: 'No MySQL um banco *é* um schema. No PostgreSQL e no SQL Server, um banco contém vários schemas, e as palavras têm significados diferentes.'
          },
          {
            t: 'fill',
            q: 'Descubra em qual banco você está.',
            code: 'mysql> SELECT ___();',
            a: ['DATABASE', 'SCHEMA'],
            exp: '`DATABASE()` devolve o banco padrão da sessão (ou NULL se nenhum foi escolhido com `USE`).'
          },
          {
            t: 'match',
            q: 'Ligue cada comando ao que ele mostra ou faz.',
            pairs: [
              ['SHOW CREATE TABLE pedidos', 'o CREATE TABLE completo da tabela'],
              ['SHOW INDEX FROM pedidos', 'os índices da tabela'],
              ['SHOW PROCESSLIST', 'as conexões e consultas rodando agora'],
              ['SOURCE script.sql', 'executa os comandos de um arquivo'],
              ['exit', 'sai do cliente']
            ],
            exp: 'Os comandos `SHOW` são atalhos do MySQL; a mesma informação está no `information_schema`.'
          },
          {
            t: 'order',
            q: 'Monte a sequência: conectar, escolher o banco `loja`, listar tabelas e descrever `pedidos`.',
            tokens: ['mysql -u ana -p', 'USE loja;', 'SHOW TABLES;', 'DESCRIBE pedidos;'],
            extra: ['\\c loja', '\\dt'],
            exp: 'Conectar, escolher o banco, explorar a lista e só então detalhar uma tabela.'
          }
        ]
      },
      {
        title: 'Nível 2 · Consultas do dia a dia',
        items: [
          {
            t: 'fill',
            q: 'Mostre a 3ª página de clientes (10 por página) usando a forma curta "deslocamento, quantidade".',
            code: 'SELECT nome FROM clientes ORDER BY nome LIMIT ___;',
            a: ['20, 10', '20,10', '20 ,10', '20 , 10'],
            exp: 'No MySQL, `LIMIT 20, 10` significa "pule 20, pegue 10", o mesmo que `LIMIT 10 OFFSET 20`. Cuidado: a ordem dos números é invertida em relação ao OFFSET.'
          },
          {
            t: 'mc',
            q: 'O que o MySQL devolve aqui?',
            code: 'SELECT CONCAT(\'Frida\', NULL);',
            opts: ['NULL', '\'Frida\'', '\'FridaNULL\'', 'Erro'],
            a: 0,
            exp: 'No MySQL, `CONCAT()` devolve NULL se **qualquer** argumento for NULL (no PostgreSQL e no SQL Server, `CONCAT` ignora nulos). Para pular nulos, use `CONCAT_WS` ou `IFNULL`.'
          },
          {
            t: 'mc',
            q: 'Com o `sql_mode` padrão, qual o resultado desta linha no MySQL?',
            code: 'SELECT \'a\' || \'b\';',
            opts: ['0, porque as duas barras são o operador OU lógico', '\'ab\'', 'NULL', 'Erro de sintaxe'],
            a: 0,
            exp: 'No MySQL, as duas barras são sinônimo (obsoleto) de `OR`; os textos viram 0 e o resultado é 0. Só concatenam se o `sql_mode` incluir `PIPES_AS_CONCAT`. Use `CONCAT()`.'
          },
          {
            t: 'mc',
            q: 'Sua tabela tem uma coluna chamada `order` (palavra reservada). Como consultá-la no MySQL?',
            opts: [
              'SELECT `order` FROM vendas;',
              'SELECT [order] FROM vendas;',
              'SELECT "order" FROM vendas;',
              'SELECT order FROM vendas;'
            ],
            a: 0,
            exp: 'O MySQL usa crases para identificadores. Aspas duplas, por padrão, criam um **texto** (a menos que o `sql_mode` tenha `ANSI_QUOTES`). Colchetes são do SQL Server.'
          },
          {
            t: 'mc',
            q: 'Com a configuração padrão do MySQL 8, `WHERE nome = \'ana souza\'` encontra "Ana Souza"?',
            opts: [
              'Sim: a collation padrão (utf8mb4_0900_ai_ci) ignora maiúsculas e acentos',
              'Não: o MySQL sempre diferencia maiúsculas',
              'Só se a coluna for TEXT',
              'Só com LIKE'
            ],
            a: 0,
            exp: 'O sufixo `ai_ci` quer dizer *accent insensitive, case insensitive*. Por isso "José" = "jose" também é verdadeiro. Para diferenciar, use uma collation `_bin` ou `_cs`.'
          },
          {
            t: 'mc',
            q: 'O que é `BOOLEAN` no MySQL?',
            opts: [
              'Um sinônimo de TINYINT(1): TRUE vale 1 e FALSE vale 0',
              'Um tipo próprio que só aceita TRUE/FALSE',
              'Um texto "true"/"false"',
              'Não existe'
            ],
            a: 0,
            exp: 'O MySQL aceita a palavra BOOLEAN, mas guarda um inteiro pequeno. `SELECT TRUE;` mostra 1, e nada impede gravar 2.'
          },
          {
            t: 'mc',
            q: 'Quanto o MySQL devolve?',
            code: 'SELECT 7 / 2;',
            opts: ['3.5000', '3', '4', 'Erro'],
            a: 0,
            exp: 'No MySQL, `/` sempre faz divisão decimal, ao contrário de PostgreSQL, SQL Server e SQLite (que dão 3). Para divisão inteira existe o operador `DIV`.'
          },
          {
            t: 'fill',
            q: 'Faça a divisão inteira no MySQL.',
            code: 'SELECT 7 ___ 2;  -- resultado: 3',
            a: ['DIV'],
            exp: '`DIV` descarta a parte decimal. O resto da divisão sai com `%` ou `MOD()`.'
          },
          {
            t: 'mc',
            q: '**Traduza para MySQL** esta consulta do PostgreSQL:',
            code: 'SELECT nome || \' (\' || cidade || \')\' FROM clientes;',
            opts: [
              'SELECT CONCAT(nome, \' (\', cidade, \')\') FROM clientes;',
              'SELECT nome + \' (\' + cidade + \')\' FROM clientes;',
              'SELECT nome & \' (\' & cidade & \')\' FROM clientes;',
              'SELECT STRING_AGG(nome, cidade) FROM clientes;'
            ],
            a: 0,
            exp: 'No MySQL padrão, concatenação se faz com `CONCAT()`. O `+` é do SQL Server (no MySQL ele tentaria somar números).'
          },
          {
            t: 'mc',
            q: '`WHERE estado = "SP"` funciona no MySQL padrão?',
            opts: [
              'Funciona, porque aspas duplas viram texto por padrão; mas o portável é usar aspas simples',
              'Não funciona: aspas duplas sempre são nomes de coluna',
              'Só funciona em colunas CHAR',
              'Dá erro de sintaxe'
            ],
            a: 0,
            exp: 'O MySQL aceita textos entre aspas duplas, mas em PostgreSQL, Oracle e SQL Server isso seria um nome de coluna. Use aspas simples e seu SQL roda em qualquer lugar.'
          },
          {
            t: 'order',
            q: 'Monte a consulta: os 5 primeiros clientes de SP, em ordem alfabética.',
            tokens: ['SELECT nome, cidade', 'FROM clientes', 'WHERE estado = \'SP\'', 'ORDER BY nome', 'LIMIT 5'],
            extra: ['TOP 5'],
            exp: 'A ordem escrita é SELECT, FROM, WHERE, ORDER BY e por fim LIMIT.'
          }
        ]
      },
      {
        title: 'Nível 3 · Tipos, datas e funções',
        items: [
          {
            t: 'fill',
            q: 'Crie um id que se preenche sozinho no MySQL.',
            code: 'CREATE TABLE tags (\n  id INT ___ PRIMARY KEY,\n  nome VARCHAR(50) NOT NULL\n);',
            a: ['AUTO_INCREMENT'],
            exp: '`AUTO_INCREMENT` gera o próximo número automaticamente. A coluna precisa fazer parte de uma chave (normalmente a primária).'
          },
          {
            t: 'mc',
            q: 'Logo depois de um INSERT, como saber o id que o AUTO_INCREMENT gerou na **sua** conexão?',
            opts: [
              'SELECT LAST_INSERT_ID();',
              'SELECT MAX(id) FROM tags;',
              'SELECT SCOPE_IDENTITY();',
              'SELECT currval();'
            ],
            a: 0,
            exp: '`LAST_INSERT_ID()` é por conexão, então não se confunde com INSERTs de outros usuários. `MAX(id)` pode pegar o id de outra sessão.'
          },
          {
            t: 'fill',
            q: 'Some 7 dias à data de hoje.',
            code: 'SELECT DATE_ADD(CURDATE(), ___ 7 DAY);',
            a: ['INTERVAL'],
            exp: 'No MySQL a unidade vem no singular e sem aspas: `INTERVAL 7 DAY`, `INTERVAL 2 HOUR`, `INTERVAL 1 MONTH`.'
          },
          {
            t: 'mc',
            q: 'Quanto o MySQL devolve?',
            code: 'SELECT DATEDIFF(\'2025-03-01\', \'2025-02-01\');',
            opts: ['28', '-28', '1', '29'],
            a: 0,
            exp: 'No MySQL, `DATEDIFF(a, b)` calcula **a − b** em dias, e 2025 não é bissexto. No SQL Server, `DATEDIFF(day, inicio, fim)` tem a ordem invertida e pede a unidade.'
          },
          {
            t: 'fill',
            q: 'Mostre "sem e-mail" quando o e-mail for nulo.',
            code: 'SELECT nome, ___(email, \'sem e-mail\') FROM clientes;',
            a: ['IFNULL', 'COALESCE'],
            exp: '`IFNULL(a, b)` é do MySQL (e do SQLite). `COALESCE` é do padrão e aceita vários argumentos.'
          },
          {
            t: 'mc',
            q: 'Com o conjunto de caracteres `utf8mb4` (o padrão desde o MySQL 8.0), o que estas duas funções devolvem?',
            code: 'SELECT LENGTH(\'ação\'), CHAR_LENGTH(\'ação\');',
            opts: ['6 e 4', '4 e 4', '4 e 6', '6 e 6'],
            a: 0,
            exp: '`LENGTH` conta **bytes** e `CHAR_LENGTH` conta **caracteres**. "ç" e "ã" ocupam 2 bytes cada em UTF-8. Para limites de texto, use `CHAR_LENGTH`.'
          },
          {
            t: 'fill',
            q: 'Formate a data no padrão brasileiro.',
            code: 'SELECT ___(data_pedido, \'%d/%m/%Y\') FROM pedidos;',
            a: ['DATE_FORMAT'],
            exp: '`DATE_FORMAT` usa códigos com `%`: `%d` dia, `%m` mês, `%Y` ano com 4 dígitos, `%H:%i` hora e minuto.'
          },
          {
            t: 'match',
            q: 'Ligue cada tipo do MySQL à sua descrição.',
            pairs: [
              ['TINYINT(1) / BOOLEAN', 'verdadeiro/falso guardado como 0 e 1'],
              ['DATETIME', 'data e hora gravadas como vieram, sem fuso'],
              ['TIMESTAMP', 'data e hora convertidas para UTC (faixa até 2038)'],
              ['ENUM(\'P\',\'M\',\'G\')', 'lista fechada de valores'],
              ['INT UNSIGNED', 'inteiro só com valores ≥ 0']
            ],
            exp: '`TIMESTAMP` acompanha o fuso da sessão, mas vai só até 19/01/2038. Para datas de negócio, `DATETIME` é mais seguro.'
          },
          {
            t: 'mc',
            q: 'No MySQL, qual a diferença entre `NOW()` e `SYSDATE()`?',
            opts: [
              'NOW() devolve o instante em que a instrução começou; SYSDATE() devolve o instante exato em que é avaliada',
              'São idênticas',
              'SYSDATE() devolve só a data',
              'NOW() está em UTC e SYSDATE() no fuso local'
            ],
            a: 0,
            exp: 'Numa instrução demorada, `NOW()` fica constante e `SYSDATE()` muda. (No Oracle, `SYSDATE` é a data e hora atual do servidor.)'
          },
          {
            t: 'mc',
            q: '**Traduza para MySQL** esta expressão do SQL Server:',
            code: 'SELECT DATEADD(day, 30, GETDATE());',
            opts: [
              'SELECT DATE_ADD(NOW(), INTERVAL 30 DAY);',
              'SELECT DATEADD(day, 30, NOW());',
              'SELECT NOW() + INTERVAL \'30 days\';',
              'SELECT SYSDATE + 30;'
            ],
            a: 0,
            exp: 'O MySQL usa `DATE_ADD(data, INTERVAL n UNIDADE)` (ou `data + INTERVAL 30 DAY`). A versão com aspas e plural é do PostgreSQL; `SYSDATE + 30` é Oracle.'
          },
          {
            t: 'mc',
            q: 'Numa coluna JSON, o que faz o operador `->>` nesta consulta?',
            code: 'SELECT dados->>\'$.cidade\' FROM eventos;',
            opts: [
              'Extrai o valor de cidade e tira as aspas do JSON',
              'Compara dois JSONs',
              'Converte a coluna em texto inteiro',
              'Cria um índice no campo'
            ],
            a: 0,
            exp: 'No MySQL, `->` extrai (ainda como JSON) e `->>` extrai e "desaspa". O caminho começa com `$`, como no SQLite. Cuidado ao migrar para o PostgreSQL: lá `->>` recebe o **nome da chave** (`dados ->> \'cidade\'`), não um caminho com `$`, e sempre devolve texto.'
          }
        ]
      },
      {
        title: 'Nível 4 · Escrita e recursos avançados',
        items: [
          {
            t: 'fill',
            q: 'Upsert no MySQL: insira o estoque ou, se a chave já existir, some 10.',
            code: 'INSERT INTO estoque (produto_id, qtd) VALUES (7, 10)\nON ___ KEY UPDATE qtd = qtd + 10;',
            a: ['DUPLICATE'],
            exp: '`ON DUPLICATE KEY UPDATE` dispara quando o INSERT bate em uma PRIMARY KEY ou UNIQUE.'
          },
          {
            t: 'mc',
            q: 'No exemplo, o que é `novo`?',
            code: 'INSERT INTO estoque (produto_id, qtd) VALUES (7, 10) AS novo\nON DUPLICATE KEY UPDATE qtd = estoque.qtd + novo.qtd;',
            opts: [
              'Um apelido para a linha que tentou entrar (a forma recomendada hoje)',
              'Uma tabela temporária',
              'Uma variável de sessão',
              'O nome do índice único'
            ],
            a: 0,
            exp: 'O apelido de linha substitui a função `VALUES(qtd)`, que está obsoleta e pode ser removida numa versão futura. É o equivalente ao `EXCLUDED` do PostgreSQL: `estoque.qtd` é o valor gravado e `novo.qtd`, o que veio no INSERT.'
          },
          {
            t: 'mc',
            q: 'Por que `REPLACE INTO` pode ser perigoso como upsert?',
            opts: [
              'Ele apaga a linha antiga e insere a nova: colunas não informadas voltam ao valor padrão',
              'Ele não funciona com AUTO_INCREMENT',
              'Ele duplica a linha',
              'Ele trava o banco inteiro'
            ],
            a: 0,
            exp: '`REPLACE` é "DELETE + INSERT". Gatilhos de DELETE disparam e chaves estrangeiras com `ON DELETE CASCADE` podem apagar linhas filhas.'
          },
          {
            t: 'mc',
            q: 'O que faz `INSERT IGNORE`?',
            opts: [
              'Transforma erros (como chave duplicada) em avisos e pula as linhas problemáticas',
              'Ignora as colunas NULL',
              'Insere sem verificar o tipo dos dados',
              'Insere sem gravar no log'
            ],
            a: 0,
            exp: 'É prático, mas esconde outros problemas também (como valores convertidos). Confira `SHOW WARNINGS` depois.'
          },
          {
            t: 'mc',
            q: 'Como obter o id gerado por um INSERT no MySQL?',
            opts: [
              'Com LAST_INSERT_ID(), pois o MySQL não tem a cláusula RETURNING',
              'INSERT ... RETURNING id',
              'INSERT ... OUTPUT inserted.id',
              'INSERT ... RETURNING id INTO @id'
            ],
            a: 0,
            exp: 'O MySQL não implementa `RETURNING` (o MariaDB, sim, em INSERT e DELETE). `LAST_INSERT_ID()` é por conexão, então não pega o id de outro usuário; os drivers também expõem o último id gerado.'
          },
          {
            t: 'fill',
            q: 'Junte os nomes dos funcionários de cada departamento, em ordem alfabética.',
            code: 'SELECT departamento_id,\n  ___(nome ORDER BY nome SEPARATOR \', \')\nFROM funcionarios GROUP BY departamento_id;',
            a: ['GROUP_CONCAT'],
            exp: 'No MySQL o separador vem com a palavra `SEPARATOR` (o padrão é vírgula sem espaço).'
          },
          {
            t: 'mc',
            q: 'Um relatório com `GROUP_CONCAT` veio com textos cortados. O que provavelmente aconteceu?',
            opts: [
              'O resultado passou do limite group_concat_max_len (padrão: 1024 bytes)',
              'GROUP_CONCAT só junta 10 valores',
              'O separador era longo demais',
              'Faltou um ORDER BY'
            ],
            a: 0,
            exp: 'O MySQL corta o texto sem erro (só com aviso). Aumente com `SET SESSION group_concat_max_len = 100000;`.'
          },
          {
            t: 'mc',
            q: 'No servidor de produção, sua consulta com `ROW_NUMBER() OVER (...)` dá erro de sintaxe, mas na sua máquina funciona. Qual a causa mais provável?',
            opts: [
              'O servidor roda MySQL 5.7, que não tem funções de janela nem CTEs',
              'No MySQL, ROW_NUMBER exige GROUP BY',
              'Falta ligar o ONLY_FULL_GROUP_BY',
              'O MySQL exige PARTITION BY em toda janela'
            ],
            a: 0,
            exp: 'Funções de janela e `WITH` só existem a partir do MySQL 8. Confira com `SELECT VERSION();` antes de culpar a consulta. Em sistemas 5.7 você vai encontrar subconsultas correlacionadas ou variáveis de sessão (`@linha := @linha + 1`) para simular numeração.'
          },
          {
            t: 'fill',
            q: 'Complete a palavra que o MySQL exige para esta CTE que chama a si mesma.',
            code: 'WITH ___ chefes AS (\n  SELECT id, nome, gerente_id FROM funcionarios WHERE id = 25\n  UNION ALL\n  SELECT f.id, f.nome, f.gerente_id\n  FROM funcionarios f JOIN chefes c ON f.id = c.gerente_id\n)\nSELECT nome FROM chefes;',
            a: ['RECURSIVE'],
            exp: 'No MySQL (e no PostgreSQL), se alguma CTE for recursiva, `WITH RECURSIVE` é obrigatório.'
          },
          {
            t: 'mc',
            q: '**Traduza para MySQL** este INSERT do PostgreSQL:',
            code: 'INSERT INTO clientes (email) VALUES (\'ana@exemplo.com\')\nON CONFLICT (email) DO NOTHING;',
            opts: [
              'INSERT IGNORE INTO clientes (email) VALUES (\'ana@exemplo.com\');',
              'INSERT INTO clientes (email) VALUES (\'ana@exemplo.com\') ON CONFLICT DO NOTHING;',
              'INSERT OR IGNORE INTO clientes (email) VALUES (\'ana@exemplo.com\');',
              'MERGE INTO clientes USING ... ;'
            ],
            a: 0,
            exp: '`INSERT IGNORE` é o mais próximo (lembrando que ele ignora outros erros também). `INSERT OR IGNORE` é do SQLite. O MySQL não tem `MERGE`.'
          },
          {
            t: 'mc',
            q: 'Você precisa de um `FULL OUTER JOIN` no MySQL. O que fazer?',
            opts: [
              'Fazer o LEFT JOIN e juntar, com UNION ALL, só as linhas do RIGHT JOIN que ficaram sem par (chave da tabela da esquerda `IS NULL`)',
              'Juntar um LEFT JOIN e um RIGHT JOIN com UNION (sem ALL), que tira as linhas repetidas',
              'Escrever FULL OUTER JOIN normalmente',
              'Usar CROSS JOIN'
            ],
            a: 0,
            exp: 'O MySQL não implementa FULL OUTER JOIN. O LEFT JOIN já traz os pares e as sobras da esquerda; falta acrescentar só as sobras da direita, com UNION ALL. O `UNION` sem ALL parece funcionar, mas remove também as linhas repetidas legítimas: dois pares idênticos virariam um só.'
          }
        ]
      },
      {
        title: 'Nível 5 · Administração e desempenho',
        items: [
          {
            t: 'mc',
            q: 'Qual é o nível de isolamento padrão do InnoDB?',
            opts: ['REPEATABLE READ', 'READ COMMITTED', 'SERIALIZABLE', 'READ UNCOMMITTED'],
            a: 0,
            exp: 'O MySQL é o "diferentão": PostgreSQL, SQL Server e Oracle começam em READ COMMITTED. No REPEATABLE READ, os SELECTs comuns da transação veem o mesmo retrato dos dados. Já UPDATE, DELETE e `SELECT ... FOR UPDATE` leem a versão atual da linha: ler no app, calcular e gravar o valor ainda sofre atualização perdida se você não usar `FOR UPDATE`.'
          },
          {
            t: 'fill',
            q: 'Rode a consulta de verdade e veja o tempo de cada etapa do plano.',
            code: '___ ANALYZE SELECT * FROM pedidos WHERE cliente_id = 7;',
            a: ['EXPLAIN'],
            exp: '`EXPLAIN ANALYZE` executa a consulta e mostra o plano em árvore com tempos e linhas reais (não existe no 5.7). `EXPLAIN` sozinho só estima. Como ele executa de verdade, cuidado com UPDATE e DELETE.'
          },
          {
            t: 'mc',
            q: 'No resultado clássico do `EXPLAIN`, o que significa `type = ALL`?',
            opts: [
              'Varredura completa: a tabela inteira foi lida',
              'Todos os índices foram usados',
              'A consulta devolveu todas as linhas',
              'O plano está em cache'
            ],
            a: 0,
            exp: '`ALL` é o pior caso. Os melhores são `const`, `eq_ref` e `ref`, que usam índice para achar as linhas.'
          },
          {
            t: 'mc',
            q: 'O que sobra gravado depois disto no MySQL?',
            code: 'START TRANSACTION;\nINSERT INTO logs (msg) VALUES (\'teste\');\nCREATE TABLE x (id INT);\nROLLBACK;',
            opts: [
              'O INSERT e a tabela x: o CREATE TABLE fez commit implícito antes de rodar',
              'Nada: o ROLLBACK desfaz tudo',
              'Só a tabela x',
              'Só o INSERT'
            ],
            a: 0,
            exp: 'No MySQL, comandos DDL (CREATE, ALTER, DROP) confirmam a transação aberta. Por isso o ROLLBACK não encontra mais nada para desfazer.'
          },
          {
            t: 'order',
            q: 'Monte o roteiro: criar um usuário, dar a ele leitura no banco `loja`, conferir as permissões e testar o login.',
            tokens: [
              'CREATE USER \'analista\'@\'%\' IDENTIFIED BY \'sua_senha\';',
              'GRANT SELECT ON loja.* TO \'analista\'@\'%\';',
              'SHOW GRANTS FOR \'analista\'@\'%\';',
              'mysql -u analista -p loja'
            ],
            exp: '`loja.*` cobre todas as tabelas do banco. Com `GRANT` não é preciso `FLUSH PRIVILEGES`.'
          },
          {
            t: 'mc',
            q: 'No MySQL, `\'analista\'@\'localhost\'` e `\'analista\'@\'%\'` são:',
            opts: [
              'Contas diferentes: o usuário é identificado pelo nome e pelo host de origem',
              'A mesma conta escrita de dois jeitos',
              'Um usuário e um grupo',
              'Um erro de sintaxe'
            ],
            a: 0,
            exp: '`%` aceita conexões de qualquer host; `localhost` só da própria máquina. Cada conta tem senha e privilégios próprios.'
          },
          {
            t: 'fill',
            q: 'Troque o delimitador para conseguir escrever a procedure no cliente mysql.',
            code: '___ //\nCREATE PROCEDURE total_cliente(IN cid INT)\nBEGIN\n  SELECT COUNT(*) FROM pedidos WHERE cliente_id = cid;\nEND //\nDELIMITER ;',
            a: ['DELIMITER'],
            exp: 'O corpo da procedure tem `;` dentro. Sem trocar o delimitador, o cliente mandaria o comando pela metade.'
          },
          {
            t: 'fill',
            q: 'Execute a procedure para o cliente 7.',
            code: '___ total_cliente(7);',
            a: ['CALL'],
            exp: 'Procedures do MySQL são chamadas com `CALL`. Funções criadas com `CREATE FUNCTION` são usadas dentro de expressões.'
          },
          {
            t: 'mc',
            q: 'Para que serve `ANALYZE TABLE pedidos;` no MySQL?',
            opts: [
              'Atualiza as estatísticas de distribuição dos índices usadas pelo otimizador',
              'Mostra o plano de execução',
              'Verifica e corrige tabelas corrompidas',
              'Reconstrói a tabela para liberar espaço'
            ],
            a: 0,
            exp: 'Estatísticas desatualizadas levam a planos ruins. Para reconstruir e liberar espaço, o comando é `OPTIMIZE TABLE`.'
          },
          {
            t: 'match',
            q: 'Ligue cada comando de transação do MySQL ao seu efeito.',
            pairs: [
              ['autocommit = 1', 'cada comando é confirmado sozinho (o padrão)'],
              ['START TRANSACTION', 'abre uma transação explícita'],
              ['SELECT ... FOR UPDATE', 'trava as linhas lidas até o fim da transação'],
              ['SET TRANSACTION ISOLATION LEVEL READ COMMITTED', 'muda o isolamento só da próxima transação']
            ],
            exp: 'Para mudar o isolamento da sessão toda, use `SET SESSION TRANSACTION ISOLATION LEVEL ...`.'
          },
          {
            t: 'mc',
            q: 'Existe um índice composto em `(cliente_id, data_pedido)`. Qual filtro aproveita melhor esse índice?',
            opts: [
              'WHERE cliente_id = 7 AND data_pedido >= \'2025-01-01\'',
              'WHERE data_pedido >= \'2025-01-01\'',
              'WHERE YEAR(data_pedido) = 2025',
              'WHERE cliente_id + 0 = 7'
            ],
            a: 0,
            exp: 'Índices compostos funcionam da esquerda para a direita (prefixo mais à esquerda): a busca direta começa por `cliente_id`. Desde o 8.0.13, o MySQL até consegue um *skip scan* só pela segunda coluna (se a consulta usar apenas colunas do índice), mas ele só compensa quando a primeira tem poucos valores distintos, o que não é o caso de clientes. Funções ou contas sobre a coluna também impedem o uso direto do índice.'
          }
        ]
      }
    ]
  },
  sqlserver: {
    name: 'SQL Server',
    short: 'SQL Server',
    prompt: '1>',
    color: '#CC2927',
    client: 'sqlcmd',
    intro: `O **Microsoft SQL Server** existe desde o fim dos anos 1980 e é o banco relacional da Microsoft. O dialeto dele se chama **T-SQL** (Transact-SQL), com variáveis \`@assim\`, blocos \`BEGIN...END\`, \`TRY...CATCH\` e muitas funções próprias.

### Edições e licença

- **Express**: gratuita, com limites de tamanho e de memória.
- **Developer**: gratuita, completa, mas só para desenvolvimento e testes.
- **Standard** e **Enterprise**: pagas, para produção.
- Na nuvem: **Azure SQL Database** e **Azure SQL Managed Instance**.

Roda também em **Linux** e em contêineres. Muitas empresas mantêm versões antigas por anos, e cada versão nova traz funções novas (como \`STRING_AGG\` e \`GREATEST\`): antes de usar uma, confira a versão do servidor com \`SELECT @@VERSION;\`.

### Onde você vai encontrar

Em empresas que usam o ecossistema Microsoft: bancos, varejo, indústria, ERPs, sistemas em .NET e relatórios no Power BI. As ferramentas gráficas mais comuns são o SQL Server Management Studio (SSMS) e o VS Code com a extensão MSSQL. No terminal, o cliente é o **sqlcmd**.

### Peculiaridades

- No sqlcmd, os comandos só são enviados quando você digita **GO**.
- Para limitar linhas, use \`TOP\` ou \`OFFSET ... FETCH\`.
- Texto Unicode usa \`NVARCHAR\` e literais com prefixo \`N'...'\`.
- Não existe tipo booleano: usa-se \`BIT\`.

> A Frida respeita o SQL Server: ele não começa nada antes de alguém dizer "GO". Igualzinho a ela na hora de pular do sofá.`,
    cheats: `### Cliente sqlcmd

| Tarefa | Comando |
|---|---|
| Conectar | \`sqlcmd -S localhost -U ana -d loja\` |
| Executar o lote | \`GO\` |
| Listar bancos | \`SELECT name FROM sys.databases;\` |
| Usar um banco | \`USE loja;\` |
| Listar tabelas | \`SELECT name FROM sys.tables;\` |
| Descrever tabela | \`EXEC sp_help 'dbo.pedidos';\` |
| Banco atual | \`SELECT DB_NAME();\` |
| Sair | \`EXIT\` |

### T-SQL

| Tarefa | Sintaxe |
|---|---|
| Limitar | \`SELECT TOP 10 ...\` ou \`OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY\` |
| Concatenar | \`a + b\` ou \`CONCAT(a, b)\` (CONCAT ignora NULL) |
| Autoincremento | \`id INT IDENTITY(1,1) PRIMARY KEY\` |
| Último id gerado | \`SCOPE_IDENTITY()\` |
| Agora | \`GETDATE()\` / \`SYSDATETIME()\` |
| Somar tempo | \`DATEADD(day, 7, GETDATE())\` |
| Nulo vira padrão | \`ISNULL(x, 0)\` ou \`COALESCE\` |
| Upsert | \`MERGE ... ;\` (o ponto e vírgula é obrigatório) |
| Devolver linhas alteradas | \`OUTPUT inserted.id\` |
| Juntar textos | \`STRING_AGG(nome, ', ') WITHIN GROUP (ORDER BY nome)\` |
| Plano estimado | \`SET SHOWPLAN_XML ON\` |
| Leituras de página | \`SET STATISTICS IO ON\` |

- Nomes especiais: \`[Nome Completo]\` ou \`"Nome Completo"\`.
- CTE recursiva: só \`WITH\` (sem RECURSIVE); limite padrão de 100 níveis.
- Isolamento padrão: **READ COMMITTED** (no Azure SQL Database, com *snapshot* ligado).`,
    levels: [
      {
        title: 'Nível 1 · Conectando e explorando',
        items: [
          {
            t: 'mc',
            q: 'No sqlcmd você digitou `SELECT name FROM sys.databases;` e apertou Enter, mas nada apareceu e o prompt mudou para `2>`. Por quê?',
            opts: [
              'O sqlcmd acumula o lote e só envia ao servidor quando você digita GO',
              'Faltou o ponto e vírgula',
              'Você não tem permissão',
              'O banco está fora do ar'
            ],
            a: 0,
            exp: 'O número no prompt é a linha do lote atual. O `;` termina a instrução, mas quem dispara o envio é o `GO`.'
          },
          {
            t: 'fill',
            q: 'Envie o lote para o servidor.',
            code: '1> SELECT name FROM sys.tables;\n2> ___',
            a: ['GO'],
            exp: 'Depois do `GO`, o sqlcmd mostra o resultado e o prompt volta para `1>`.'
          },
          {
            t: 'mc',
            q: 'O que é exatamente o `GO`?',
            opts: [
              'Um separador de lotes reconhecido pelas ferramentas (sqlcmd, SSMS); não é um comando T-SQL',
              'Um comando T-SQL que confirma a transação',
              'Um sinônimo de COMMIT',
              'Uma palavra para iniciar procedures'
            ],
            a: 0,
            exp: 'O servidor nunca recebe o `GO`. Por isso ele não pode aparecer dentro de uma procedure, e variáveis declaradas antes de um GO deixam de existir depois dele.'
          },
          {
            t: 'fill',
            q: 'Veja as colunas, os tipos e os índices da tabela `clientes`.',
            code: '1> EXEC ___ \'dbo.clientes\';\n2> GO',
            a: ['sp_help'],
            exp: '`sp_help` é uma procedure de sistema que descreve objetos. O SQL Server não tem `DESCRIBE`.'
          },
          {
            t: 'fill',
            q: 'Liste os bancos do servidor pelo catálogo do sistema.',
            code: '1> SELECT name FROM sys.___;\n2> GO',
            a: ['databases'],
            exp: 'As views `sys.*` são o catálogo nativo: `sys.databases`, `sys.tables`, `sys.columns`, `sys.indexes`...'
          },
          {
            t: 'mc',
            q: 'Qual consulta lista colunas e tipos de `clientes` usando o catálogo do **padrão SQL**?',
            opts: [
              'SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = \'clientes\';',
              'DESCRIBE clientes;',
              'SHOW COLUMNS FROM clientes;',
              'SELECT column_name FROM user_tab_columns WHERE table_name = \'CLIENTES\';'
            ],
            a: 0,
            exp: '`INFORMATION_SCHEMA` é do padrão e também existe no PostgreSQL e no MySQL. `DESCRIBE` e `SHOW COLUMNS` são do MySQL; `user_tab_columns`, do Oracle.'
          },
          {
            t: 'fill',
            q: 'Passe a trabalhar no banco `loja`.',
            code: '1> ___ loja;\n2> GO',
            a: ['USE'],
            exp: 'Como no MySQL, `USE` troca o banco da sessão. No PostgreSQL isso não existe (lá é preciso reconectar).'
          },
          {
            t: 'mc',
            q: 'No nome `loja.dbo.clientes`, o que é `dbo`?',
            opts: [
              'O schema padrão (database owner)',
              'O nome do servidor',
              'O usuário conectado',
              'O tipo da tabela'
            ],
            a: 0,
            exp: 'O nome completo é servidor.banco.schema.objeto. Se você não informa o schema, o SQL Server procura no schema padrão do seu usuário, geralmente `dbo`.'
          },
          {
            t: 'mc',
            q: 'No comando `sqlcmd -S localhost -U sa -d loja`, o que é `-S`?',
            opts: ['O servidor (e instância) de destino', 'A senha', 'O schema', 'Modo silencioso'],
            a: 0,
            exp: '`-S` é o servidor, `-U` o login, `-d` o banco inicial. A senha é perguntada se você não usar `-P` (e é melhor não deixá-la no histórico).'
          },
          {
            t: 'match',
            q: 'Ligue cada comando ao que ele mostra.',
            pairs: [
              ['EXEC sp_helpdb', 'informações sobre os bancos'],
              ['EXEC sp_helpindex \'dbo.pedidos\'', 'os índices da tabela'],
              ['SELECT @@VERSION', 'a versão do servidor'],
              ['SELECT DB_NAME()', 'o banco atual'],
              ['EXIT', 'sai do sqlcmd']
            ],
            exp: 'Procedures de sistema começam com `sp_`; funções de sistema antigas começam com `@@`.'
          },
          {
            t: 'order',
            q: 'Monte a sequência no terminal: conectar ao banco `loja`, ver 5 nomes de clientes e sair.',
            tokens: ['sqlcmd -S localhost -U ana -d loja', 'SELECT TOP 5 nome', 'FROM dbo.clientes;', 'GO', 'EXIT'],
            extra: ['\\q', 'LIMIT 5'],
            exp: 'Sem o `GO` o SELECT nunca seria enviado.'
          }
        ]
      },
      {
        title: 'Nível 2 · Consultas do dia a dia',
        items: [
          {
            t: 'fill',
            q: 'Mostre só os 5 primeiros clientes em ordem alfabética.',
            code: '-- dbo.clientes (id, nome, email, cidade)\nSELECT ___ 5 nome FROM clientes ORDER BY nome;',
            a: ['TOP'],
            exp: '`TOP n` vem logo depois do SELECT. Com variável ou expressão, use parênteses: `TOP (@n)`.'
          },
          {
            t: 'fill',
            q: 'Paginação: pule 20 clientes e mostre os 10 seguintes.',
            code: 'SELECT nome FROM clientes ORDER BY nome\nOFFSET 20 ROWS ___ NEXT 10 ROWS ONLY;',
            a: ['FETCH'],
            exp: '`OFFSET ... FETCH` segue o padrão SQL (o Oracle aceita igual) e exige ORDER BY. Para página p com n itens: `OFFSET (p − 1) × n ROWS FETCH NEXT n ROWS ONLY`.'
          },
          {
            t: 'mc',
            q: 'No SQL Server, `OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY` sem `ORDER BY`...',
            opts: [
              'dá erro: OFFSET exige ORDER BY',
              'funciona, em ordem de id',
              'funciona, em ordem aleatória',
              'ignora o OFFSET'
            ],
            a: 0,
            exp: 'O SQL Server obriga o `ORDER BY` para usar OFFSET. Faz sentido: sem ordem definida, "página 3" não significa nada.'
          },
          {
            t: 'mc',
            q: 'Com as configurações padrão, o que o SQL Server devolve?',
            code: 'SELECT \'Frida\' + NULL, CONCAT(\'Frida\', NULL);',
            opts: ['NULL e \'Frida\'', '\'Frida\' e \'Frida\'', 'NULL e NULL', '\'FridaNULL\' e \'Frida\''],
            a: 0,
            exp: 'Com `+`, qualquer NULL contamina o resultado: um cliente sem sobrenome some do relatório de nomes completos. `CONCAT()` trata NULL como texto vazio.'
          },
          {
            t: 'mc',
            q: 'O que acontece aqui?',
            code: 'SELECT \'Pedido \' + 42;',
            opts: [
              'Erro de conversão: o SQL Server tenta transformar o texto em número',
              '\'Pedido 42\'',
              '42',
              'NULL'
            ],
            a: 0,
            exp: 'Pela precedência de tipos, `int` "ganha" de `varchar`, e "Pedido " não vira número. Use `CONCAT(\'Pedido \', 42)` ou converta: `CAST(42 AS varchar(10))`.'
          },
          {
            t: 'mc',
            q: 'Qual destas formas **não** funciona no SQL Server para uma coluna chamada Nome Completo?',
            opts: ['`Nome Completo`', '[Nome Completo]', '"Nome Completo"'],
            a: 0,
            exp: 'O SQL Server aceita colchetes e, com `QUOTED_IDENTIFIER ON` (o padrão), aspas duplas. Crases são do MySQL.'
          },
          {
            t: 'mc',
            q: 'Como filtrar os produtos ativos nesta tabela, em que `ativo` é uma coluna `BIT`?',
            code: 'CREATE TABLE produtos (\n  id INT PRIMARY KEY,\n  nome NVARCHAR(100),\n  ativo BIT  -- 1 = ativo, 0 = inativo\n);',
            opts: ['WHERE ativo = 1', 'WHERE ativo = TRUE', 'WHERE ativo IS TRUE', 'WHERE ativo = \'yes\''],
            a: 0,
            exp: 'O SQL Server não tem tipo booleano nem os literais TRUE/FALSE em T-SQL: `BIT` guarda 0, 1 ou NULL.'
          },
          {
            t: 'mc',
            q: 'Para que serve o `N` em `WHERE cidade = N\'São Paulo\'`?',
            opts: [
              'Marca o texto como Unicode (NVARCHAR), preservando acentos e outros alfabetos',
              'Indica que o valor pode ser NULL',
              'Torna a comparação sem diferenciar maiúsculas',
              'Converte para número'
            ],
            a: 0,
            exp: 'Sem o `N`, o literal é `VARCHAR` e caracteres fora da página de código podem virar "?". Para colunas NVARCHAR, use sempre `N\'...\'`.'
          },
          {
            t: 'mc',
            q: 'Quanto o SQL Server devolve?',
            code: 'SELECT 7 / 2;',
            opts: ['3', '3.5', '3.500000', '4'],
            a: 0,
            exp: 'Inteiro dividido por inteiro dá inteiro. Para obter 3.5, escreva `7 / 2.0` ou `CAST(7 AS decimal(10,2)) / 2`.'
          },
          {
            t: 'mc',
            q: '**Traduza para SQL Server** esta consulta do PostgreSQL:',
            code: 'SELECT nome FROM produtos ORDER BY preco DESC LIMIT 3;',
            opts: [
              'SELECT TOP 3 nome FROM produtos ORDER BY preco DESC;',
              'SELECT nome FROM produtos ORDER BY preco DESC LIMIT 3;',
              'SELECT nome FROM produtos WHERE ROWNUM <= 3 ORDER BY preco DESC;',
              'SELECT nome FROM produtos ORDER BY preco DESC FETCH 3;'
            ],
            a: 0,
            exp: 'O SQL Server não tem `LIMIT`. Use `TOP 3` ou `ORDER BY preco DESC OFFSET 0 ROWS FETCH NEXT 3 ROWS ONLY`.'
          },
          {
            t: 'mc',
            q: 'Com a collation padrão mais comum (`..._CI_AS`), o que acontece nestas comparações?',
            code: 'SELECT CASE WHEN \'Ana\' = \'ana\' THEN \'igual\' ELSE \'diferente\' END,\n       CASE WHEN \'José\' = \'Jose\' THEN \'igual\' ELSE \'diferente\' END;',
            opts: ['igual e diferente', 'igual e igual', 'diferente e diferente', 'diferente e igual'],
            a: 0,
            exp: '`CI` = *case insensitive* (ignora maiúsculas) e `AS` = *accent sensitive* (respeita acentos). Por isso "Ana" = "ana", mas "José" ≠ "Jose". É diferente do MySQL 8, que ignora os dois. Para uma comparação que diferencia maiúsculas, use `COLLATE Latin1_General_CS_AS`.'
          }
        ]
      },
      {
        title: 'Nível 3 · Tipos, datas e funções',
        items: [
          {
            t: 'fill',
            q: 'Crie um id que se preenche sozinho, começando em 1 e de 1 em 1.',
            code: 'CREATE TABLE tags (\n  id INT ___(1,1) PRIMARY KEY,\n  nome NVARCHAR(50) NOT NULL\n);',
            a: ['IDENTITY'],
            exp: '`IDENTITY(semente, incremento)`. Para inserir um valor manual nessa coluna é preciso `SET IDENTITY_INSERT tags ON`.'
          },
          {
            t: 'mc',
            q: 'Depois de um INSERT, por que se prefere `SCOPE_IDENTITY()` a `@@IDENTITY`?',
            opts: [
              'SCOPE_IDENTITY() só considera o seu escopo; @@IDENTITY pode devolver um id gerado por um gatilho',
              '@@IDENTITY está em UTC',
              'SCOPE_IDENTITY() funciona em todas as tabelas ao mesmo tempo',
              'São idênticas'
            ],
            a: 0,
            exp: 'Se um gatilho inserir numa tabela de auditoria, `@@IDENTITY` devolve o id da auditoria. Outra opção moderna é `OUTPUT inserted.id`.'
          },
          {
            t: 'fill',
            q: 'Some 7 dias à data e hora atuais.',
            code: 'SELECT ___(day, 7, GETDATE());',
            a: ['DATEADD'],
            exp: '`DATEADD(unidade, quantidade, data)`. Unidades: `year`, `month`, `day`, `hour`, `minute`...'
          },
          {
            t: 'mc',
            q: 'Quanto o SQL Server devolve?',
            code: 'SELECT DATEDIFF(day, \'2025-02-01\', \'2025-03-01\');',
            opts: ['28', '-28', '1', 'Erro: faltou a unidade'],
            a: 0,
            exp: '`DATEDIFF(unidade, inicio, fim)` calcula fim − início. Atenção: no MySQL a função não tem unidade e a ordem é invertida (`DATEDIFF(fim, inicio)`).'
          },
          {
            t: 'fill',
            q: 'Mostre "sem e-mail" quando o e-mail for nulo.',
            code: 'SELECT nome, ___(email, N\'sem e-mail\') FROM clientes;',
            a: ['ISNULL', 'COALESCE'],
            exp: '`ISNULL(a, b)` é do T-SQL e aceita só dois argumentos. `COALESCE` é do padrão e aceita vários. Cuidado: `ISNULL` usa o tipo do primeiro argumento e pode cortar o texto.'
          },
          {
            t: 'mc',
            q: 'Qual a diferença entre `GETDATE()` e `SYSDATETIME()`?',
            opts: [
              'GETDATE() devolve DATETIME (precisão de ~3 ms); SYSDATETIME() devolve DATETIME2 (até 100 nanossegundos)',
              'GETDATE() devolve só a data',
              'SYSDATETIME() devolve em UTC',
              'Nenhuma'
            ],
            a: 0,
            exp: 'Para código novo, prefira `DATETIME2` e `SYSDATETIME()`. Para UTC existem `GETUTCDATE()` e `SYSUTCDATETIME()`.'
          },
          {
            t: 'mc',
            q: 'Quanto vale `LEN(\'Frida   \')` (com três espaços no fim)?',
            opts: ['5', '8', '3', 'NULL'],
            a: 0,
            exp: '`LEN` ignora espaços à direita. Para contar bytes de verdade, use `DATALENGTH`.'
          },
          {
            t: 'match',
            q: 'Ligue cada tipo do SQL Server à sua descrição.',
            pairs: [
              ['NVARCHAR(100)', 'texto Unicode com limite de tamanho declarado'],
              ['NVARCHAR(MAX)', 'texto Unicode longo, sem limite declarado (até 2 GB)'],
              ['DATETIME2', 'data e hora com alta precisão (preferido em código novo)'],
              ['BIT', 'o "booleano": 0, 1 ou NULL'],
              ['UNIQUEIDENTIFIER', 'GUID (UUID) de 16 bytes']
            ],
            exp: 'Sem o N (VARCHAR), o texto depende da *collation* para representar acentos.'
          },
          {
            t: 'fill',
            q: 'Formate a data no padrão brasileiro.',
            code: 'SELECT ___(data_pedido, \'dd/MM/yyyy\') FROM pedidos;',
            a: ['FORMAT'],
            exp: '`FORMAT` usa os formatos do .NET: `MM` é mês e `mm` é minuto (trocar os dois é um bug clássico). Em grandes volumes ela é lenta; `CONVERT(varchar(10), data_pedido, 103)` é a alternativa clássica.'
          },
          {
            t: 'mc',
            q: '**Traduza para SQL Server** esta consulta do Oracle:',
            code: 'SELECT NVL(telefone, \'-\') FROM tutores;',
            opts: [
              'SELECT ISNULL(telefone, \'-\') FROM tutores;',
              'SELECT IFNULL(telefone, \'-\') FROM tutores;',
              'SELECT NULLIF(telefone, \'-\') FROM tutores;',
              'SELECT NVL2(telefone, \'-\') FROM tutores;'
            ],
            a: 0,
            exp: '`NVL` (Oracle) e `IFNULL` (MySQL/SQLite) viram `ISNULL` no SQL Server; `COALESCE` funciona em todos. `NULLIF` faz o contrário: transforma um valor em NULL.'
          },
          {
            t: 'fill',
            q: 'Pegue o próximo número de uma sequência.',
            code: 'SELECT ___ VALUE FOR dbo.seq_pedidos;',
            a: ['NEXT'],
            exp: 'Além de IDENTITY, o SQL Server tem `CREATE SEQUENCE`, útil quando várias tabelas compartilham a mesma numeração.'
          }
        ]
      },
      {
        title: 'Nível 4 · Escrita e recursos avançados',
        items: [
          {
            t: 'mc',
            q: 'Seu `MERGE` deu o erro "A MERGE statement must be terminated by a semi-colon". O que fazer?',
            opts: [
              'Terminar o MERGE com ponto e vírgula, que é obrigatório',
              'Colocar GO antes do MERGE',
              'Trocar MERGE por UPSERT',
              'Colocar o MERGE dentro de BEGIN...END'
            ],
            a: 0,
            exp: 'Em T-SQL o `;` costuma ser opcional, mas o `MERGE` o exige. Bom hábito: termine todas as instruções com `;`.'
          },
          {
            t: 'order',
            q: 'Monte um MERGE que atualiza o estoque existente e insere o que é novo (nesta ordem: primeiro o ramo que atualiza, depois o que insere).',
            tokens: [
              'MERGE estoque AS alvo',
              'USING novos AS origem',
              'ON alvo.produto_id = origem.produto_id',
              'WHEN MATCHED THEN UPDATE SET qtd = origem.qtd',
              'WHEN NOT MATCHED THEN INSERT (produto_id, qtd) VALUES (origem.produto_id, origem.qtd);'
            ],
            exp: 'Alvo, origem, condição de casamento e o que fazer em cada caso. Também existe `WHEN NOT MATCHED BY SOURCE` (linhas que só existem no alvo). Com várias sessões ao mesmo tempo, use `MERGE estoque WITH (HOLDLOCK) AS alvo`: sem essa trava, duas sessões podem decidir "não existe" juntas e inserir em dobro (ou bater na chave).'
          },
          {
            t: 'fill',
            q: 'Insira uma cliente e receba o id gerado na mesma instrução.',
            code: 'INSERT INTO clientes (nome, email)\n___ inserted.id\nVALUES (N\'Rita\', \'rita@exemplo.com\');',
            a: ['OUTPUT'],
            exp: 'No SQL Server a cláusula `OUTPUT` vem **antes** do VALUES. `inserted` contém os valores novos.'
          },
          {
            t: 'fill',
            q: 'Apague os pedidos cancelados e veja quais ids saíram.',
            code: 'DELETE FROM pedidos\nOUTPUT ___.id\nWHERE status = \'cancelado\';',
            a: ['deleted'],
            exp: 'No DELETE os valores antigos estão em `deleted`. No UPDATE você tem os dois: `deleted.preco` (antes) e `inserted.preco` (depois).'
          },
          {
            t: 'fill',
            q: 'Junte os nomes de cada departamento em ordem alfabética.',
            code: 'SELECT departamento_id,\n  STRING_AGG(nome, \', \') ___ GROUP (ORDER BY nome)\nFROM funcionarios GROUP BY departamento_id;',
            a: ['WITHIN'],
            exp: 'No SQL Server a ordenação vai em `WITHIN GROUP (ORDER BY ...)`, depois dos parênteses, igual ao `LISTAGG` do Oracle.'
          },
          {
            t: 'mc',
            q: 'Num SQL Server 2016, `STRING_AGG` dá erro. Por quê?',
            opts: [
              'STRING_AGG só existe a partir do SQL Server 2017; antes se usava o truque FOR XML PATH',
              'É preciso habilitar com sp_configure',
              'STRING_AGG só funciona com NVARCHAR(MAX)',
              'O nome correto é GROUP_CONCAT'
            ],
            a: 0,
            exp: 'Em bancos antigos você vai ver `STUFF((SELECT \', \' + nome ... FOR XML PATH(\'\')), 1, 2, \'\')`. É feio, mas funcionava.'
          },
          {
            t: 'mc',
            q: 'Como escrever uma CTE recursiva no SQL Server?',
            opts: [
              'Só com WITH (a palavra RECURSIVE dá erro), e a instrução anterior precisa terminar com ;',
              'Com WITH RECURSIVE',
              'Com CONNECT BY',
              'SQL Server não tem CTE recursiva'
            ],
            a: 0,
            exp: 'O SQL Server detecta a recursão sozinho. Se houver outra instrução antes do WITH no mesmo lote, ela precisa terminar com `;` (por isso muita gente escreve `;WITH`).'
          },
          {
            t: 'mc',
            q: 'Sua CTE recursiva falhou ao passar de 100 níveis. Como liberar mais níveis?',
            opts: [
              'Acrescentando OPTION (MAXRECURSION 500) no fim da consulta (0 = sem limite)',
              'SET RECURSION ON',
              'Usando WITH RECURSIVE',
              'Não há como: 100 é fixo'
            ],
            a: 0,
            exp: 'O limite padrão de 100 protege contra laços infinitos. O máximo configurável é 32767, ou 0 para ilimitado.'
          },
          {
            t: 'mc',
            q: 'Você quer os 3 produtos mais caros, **incluindo** empates no 3º lugar. Como escrever no SQL Server?',
            opts: [
              'SELECT TOP 3 WITH TIES nome, preco FROM produtos ORDER BY preco DESC;',
              'SELECT TOP 3 nome, preco FROM produtos ORDER BY preco DESC;',
              'SELECT TOP 3 DISTINCT nome, preco FROM produtos ORDER BY preco DESC;',
              'SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3 WITH TIES;'
            ],
            a: 0,
            exp: '`WITH TIES` traz também as linhas que empatam com a última e exige ORDER BY; o resultado pode ter mais de 3 linhas. Sem ele, o `TOP 3` corta um dos empatados sem critério. (No padrão e no Oracle: `FETCH FIRST 3 ROWS WITH TIES`.)'
          },
          {
            t: 'mc',
            q: 'Qual comando cria a procedure se ela não existir ou a altera se já existir?',
            opts: [
              'CREATE OR ALTER PROCEDURE',
              'CREATE OR REPLACE PROCEDURE',
              'REPLACE PROCEDURE',
              'UPSERT PROCEDURE'
            ],
            a: 0,
            exp: '`CREATE OR ALTER` evita o vai-e-vem de DROP + CREATE em scripts de implantação (e mantém as permissões da procedure). `CREATE OR REPLACE` é a forma do PostgreSQL e do Oracle. Também existe `DROP TABLE IF EXISTS`.'
          },
          {
            t: 'mc',
            q: '**Traduza para SQL Server** este INSERT do PostgreSQL:',
            code: 'INSERT INTO logs (msg) VALUES (\'oi\') RETURNING id;',
            opts: [
              'INSERT INTO logs (msg) OUTPUT inserted.id VALUES (\'oi\');',
              'INSERT INTO logs (msg) VALUES (\'oi\') RETURNING id;',
              'INSERT INTO logs (msg) VALUES (\'oi\') OUTPUT inserted.id;',
              'INSERT INTO logs (msg) VALUES (\'oi\'); SELECT LAST_INSERT_ID();'
            ],
            a: 0,
            exp: 'O `OUTPUT` fica entre a lista de colunas e o VALUES. `LAST_INSERT_ID()` é do MySQL.'
          }
        ]
      },
      {
        title: 'Nível 5 · Administração e desempenho',
        items: [
          {
            t: 'mc',
            q: 'Qual é o nível de isolamento padrão no SQL Server instalado (on-premises)?',
            opts: ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE', 'SNAPSHOT'],
            a: 0,
            exp: 'Por padrão é READ COMMITTED com travas: leitores podem esperar escritores. No Azure SQL Database, o padrão liga `READ_COMMITTED_SNAPSHOT`, em que leituras usam versões e não bloqueiam.'
          },
          {
            t: 'fill',
            q: 'Veja o plano **estimado** em XML, sem executar a consulta.',
            code: 'SET ___ ON;\nGO\nSELECT * FROM pedidos WHERE cliente_id = 7;\nGO',
            a: ['SHOWPLAN_XML'],
            exp: 'Enquanto `SHOWPLAN_XML` estiver ligado, as consultas não rodam: só devolvem o plano. No SSMS, Ctrl+L mostra o estimado e Ctrl+M liga o plano real.'
          },
          {
            t: 'mc',
            q: 'O que `SET STATISTICS IO ON;` mostra depois de cada consulta?',
            opts: [
              'Quantas páginas foram lidas (leituras lógicas e físicas) em cada tabela',
              'O plano em XML',
              'As travas abertas',
              'O uso de CPU do servidor inteiro'
            ],
            a: 0,
            exp: 'Leituras lógicas são ótimas para comparar duas versões de uma consulta. `SET STATISTICS TIME ON` mostra os tempos.'
          },
          {
            t: 'mc',
            q: 'Sobre índices **clustered** no SQL Server, o que é verdade?',
            opts: [
              'Só pode haver um por tabela, porque ele define a ordem em que as linhas são guardadas',
              'Podem existir quantos você quiser',
              'Eles não ocupam espaço',
              'Só servem para colunas de texto'
            ],
            a: 0,
            exp: 'A PRIMARY KEY cria um índice clustered por padrão (se ainda não houver um). Os demais são *nonclustered* e apontam para a chave do clustered.'
          },
          {
            t: 'fill',
            q: 'Crie um índice que "cobre" a consulta, guardando colunas extras no nível folha.',
            code: 'CREATE NONCLUSTERED INDEX ix_pedidos_cliente\nON dbo.pedidos (cliente_id)\n___ (data_pedido, status);',
            a: ['INCLUDE'],
            exp: 'Colunas em `INCLUDE` não fazem parte da chave de busca, mas evitam a ida até a tabela (*key lookup*) quando a consulta só precisa delas.'
          },
          {
            t: 'order',
            q: 'Monte o roteiro nesta ordem: criar o login no servidor, entrar no banco `loja`, criar o usuário do banco e dar leitura no schema `dbo`.',
            tokens: [
              'CREATE LOGIN analista WITH PASSWORD = \'sua_senha\';',
              'USE loja;',
              'CREATE USER analista FOR LOGIN analista;',
              'GRANT SELECT ON SCHEMA::dbo TO analista;'
            ],
            exp: 'No SQL Server, o LOGIN entra no servidor e o USER existe dentro de cada banco. Também dá para usar o papel pronto `db_datareader`.'
          },
          {
            t: 'mc',
            q: 'Qual a diferença entre LOGIN e USER no SQL Server?',
            opts: [
              'LOGIN autentica no servidor; USER é o mapeamento desse login dentro de um banco específico',
              'São a mesma coisa',
              'USER é só para Windows',
              'LOGIN é um papel de administrador'
            ],
            a: 0,
            exp: 'Um login pode ter usuários em vários bancos, cada um com permissões diferentes.'
          },
          {
            t: 'fill',
            q: 'Declare a variável T-SQL usada na consulta.',
            code: 'DECLARE ___ INT = 7;\nSELECT COUNT(*) FROM pedidos WHERE cliente_id = @cid;',
            a: ['@cid'],
            exp: 'Variáveis locais em T-SQL começam com `@` e vivem até o fim do lote (até o próximo GO).'
          },
          {
            t: 'fill',
            q: 'Execute a procedure passando o parâmetro pelo nome.',
            code: '___ dbo.total_cliente @cid = 7;',
            a: ['EXEC', 'EXECUTE'],
            exp: '`EXEC` (ou `EXECUTE`) roda procedures. Passar parâmetros por nome deixa a chamada mais legível.'
          },
          {
            t: 'mc',
            q: 'Para que serve o bloco abaixo?',
            code: 'BEGIN TRY\n  BEGIN TRAN;\n  UPDATE contas SET saldo = saldo - 100 WHERE id = 2;\n  UPDATE contas SET saldo = saldo + 100 WHERE id = 1;\n  COMMIT;\nEND TRY\nBEGIN CATCH\n  IF @@TRANCOUNT > 0 ROLLBACK;\nEND CATCH;',
            opts: [
              'Tratar erros: se algo falhar no TRY, o CATCH desfaz a transação',
              'Testar a velocidade da consulta',
              'Repetir a transferência até dar certo',
              'Criar uma procedure'
            ],
            a: 0,
            exp: '`TRY...CATCH` é o tratamento de erros do T-SQL. Dentro do CATCH, `ERROR_MESSAGE()` diz o que aconteceu e `THROW` repassa o erro.'
          },
          {
            t: 'mc',
            q: 'Uma consulta ficou lenta depois de uma carga enorme de dados. O que `UPDATE STATISTICS dbo.pedidos;` pode resolver?',
            opts: [
              'Atualiza as estatísticas que o otimizador usa para estimar linhas e escolher o plano',
              'Reconstrói a tabela do zero',
              'Apaga o cache de dados',
              'Cria os índices que faltam'
            ],
            a: 0,
            exp: 'O SQL Server atualiza estatísticas automaticamente, mas depois de grandes cargas elas podem ficar para trás e gerar planos ruins.'
          }
        ]
      }
    ]
  },
  oracle: {
    name: 'Oracle Database',
    short: 'Oracle',
    prompt: 'SQL>',
    color: '#C74634',
    client: 'SQL*Plus',
    intro: `O **Oracle Database** foi um dos primeiros bancos relacionais comerciais com SQL, lançado no fim dos anos 1970. É o banco das grandes operações: bancos, seguradoras, telecomunicações, governo e ERPs de grandes empresas.

### O que o torna especial

- **Robustez e escala**: recursos como RAC (vários servidores atendendo o mesmo banco), Data Guard (réplicas para desastres), particionamento e *flashback* (consultar os dados "como estavam" há alguns minutos).
- **PL/SQL**, uma linguagem procedural completa, com pacotes, tratamento de exceções e tipos próprios.
- **Leitores nunca bloqueiam escritores**, graças aos dados de *undo*.

### Licença e versões

É um produto comercial, com licenças caras para produção. Para estudar existe a edição **Free** (gratuita, com limites) e há serviços na nuvem da própria Oracle. Nas empresas, o mais comum é o **19c**, e sistemas legados ainda rodam versões bem antigas (sem \`FETCH FIRST\` nem colunas *identity*). As versões mais novas trouxeram o tipo \`BOOLEAN\`, \`IF [NOT] EXISTS\` e \`SELECT\` sem \`FROM DUAL\`: em código para produção, confira a versão (\`SELECT banner FROM v$version;\`) antes de contar com eles.

### Peculiaridades

- Texto vazio \`''\` **é NULL**.
- Nomes sem aspas são guardados em **MAIÚSCULAS**.
- \`DATE\` guarda também a hora.
- Cada usuário é, ao mesmo tempo, um **schema**.
- DDL faz commit implícito; DML precisa de \`COMMIT\`.

Os clientes de linha de comando são o clássico **SQL*Plus** e o moderno SQLcl; a ferramenta gráfica gratuita é o SQL Developer.

> A Frida acha curioso um banco em que "nada" e "texto vazio" são a mesma coisa. Ela também não vê diferença entre tigela vazia e tigela inexistente.`,
    cheats: `### SQL*Plus

| Tarefa | Comando |
|---|---|
| Conectar | \`sqlplus ana@//localhost:1521/FREEPDB1\` |
| Quem sou eu | \`SHOW USER\` |
| Listar minhas tabelas | \`SELECT table_name FROM user_tables;\` |
| Descrever tabela | \`DESC clientes\` |
| Largura da tela | \`SET LINESIZE 200\` |
| Rodar arquivo | \`@script.sql\` |
| Rodar o buffer / bloco PL/SQL | \`/\` |
| Sair | \`EXIT\` |

### SQL e PL/SQL

| Tarefa | Sintaxe |
|---|---|
| Expressão sem tabela | \`SELECT SYSDATE FROM DUAL;\` |
| Limitar (moderno) | \`FETCH FIRST 10 ROWS ONLY\` |
| Limitar (antigo) | \`WHERE ROWNUM <= 10\` (cuidado com ORDER BY) |
| Autoincremento | \`GENERATED ALWAYS AS IDENTITY\` ou \`seq.NEXTVAL\` |
| Agora | \`SYSDATE\` / \`SYSTIMESTAMP\` |
| Somar tempo | \`SYSDATE + 7\`, \`ADD_MONTHS(SYSDATE, 1)\` |
| Nulo vira padrão | \`NVL(x, 0)\` ou \`COALESCE\` |
| Texto ↔ data | \`TO_DATE\` / \`TO_CHAR\` |
| Upsert | \`MERGE INTO ... USING ... ON (...)\` |
| Devolver valores | \`RETURNING id INTO :v\` |
| Juntar textos | \`LISTAGG(nome, ', ') WITHIN GROUP (ORDER BY nome)\` |
| Plano | \`EXPLAIN PLAN FOR ...\` + \`DBMS_XPLAN.DISPLAY\` |
| Estatísticas | \`DBMS_STATS.GATHER_TABLE_STATS\` |

- Concatenação: operador de duas barras verticais (NULL conta como vazio); \`CONCAT\` aceita só 2 argumentos.
- Texto: \`VARCHAR2\`; números: \`NUMBER(p,s)\`.
- Isolamento padrão: **READ COMMITTED**.`,
    levels: [
      {
        title: 'Nível 1 · Conectando e explorando',
        items: [
          {
            t: 'mc',
            q: 'Num Oracle 19c, `SELECT SYSDATE;` dá erro. Qual é a forma correta?',
            opts: ['SELECT SYSDATE FROM DUAL;', 'SELECT SYSDATE();', 'SELECT NOW();', 'SELECT GETDATE() FROM DUAL;'],
            a: 0,
            exp: 'Antes do 23ai (no 19c e no 21c), todo SELECT precisa de FROM, e `DUAL` é uma tabela de uma linha só para isso. Desde o 23ai, o FROM DUAL ficou opcional.'
          },
          {
            t: 'fill',
            q: 'Calcule uma expressão simples no SQL*Plus.',
            code: 'SQL> SELECT 2 + 2 FROM ___;',
            a: ['DUAL', 'SYS.DUAL'],
            exp: '`DUAL` tem uma coluna (`DUMMY`) e uma linha, então a expressão sai uma vez só.'
          },
          {
            t: 'fill',
            q: 'Veja as colunas e os tipos da tabela `clientes`.',
            code: 'SQL> ___ clientes',
            a: ['DESC', 'DESCRIBE'],
            exp: '`DESC` é um comando do SQL*Plus (não do SQL), por isso não precisa de `;`.'
          },
          {
            t: 'fill',
            q: 'Liste as tabelas que pertencem ao seu usuário.',
            code: 'SQL> SELECT table_name FROM ___;',
            a: ['user_tables', 'tabs'],
            exp: 'O dicionário de dados do Oracle tem views com prefixos: `USER_` (seus objetos), `ALL_` (o que você acessa) e `DBA_` (tudo). `TABS` é um sinônimo antigo de `USER_TABLES`.'
          },
          {
            t: 'match',
            q: 'Ligue cada view do dicionário ao que ela mostra.',
            pairs: [
              ['user_tables', 'tabelas do seu usuário (schema)'],
              ['all_tables', 'tabelas que você tem permissão de acessar'],
              ['dba_tables', 'todas as tabelas do banco (exige privilégio)'],
              ['user_tab_columns', 'colunas das suas tabelas']
            ],
            exp: 'Trocando o sufixo, a lógica vale para tudo: `user_indexes`, `user_views`, `user_sequences`...'
          },
          {
            t: 'mc',
            q: 'No Oracle, qual a relação entre usuário e schema?',
            opts: [
              'Cada usuário tem um schema com o mesmo nome; os objetos que ele cria ficam lá',
              'Não há relação',
              'Um schema agrupa vários bancos',
              'Schema é só um apelido para tablespace'
            ],
            a: 0,
            exp: 'Por isso `loja.pedidos` significa "a tabela pedidos do usuário LOJA". Para trabalhar em outro schema sem prefixo existe `ALTER SESSION SET CURRENT_SCHEMA = loja;`.'
          },
          {
            t: 'mc',
            q: 'Por que `SELECT table_name FROM user_tables WHERE table_name = \'clientes\';` não encontra nada?',
            opts: [
              'O Oracle guarda nomes sem aspas em MAIÚSCULAS: o certo é CLIENTES',
              'A tabela está em outro banco',
              'user_tables só lista views',
              'Faltou FROM DUAL'
            ],
            a: 0,
            exp: '`CREATE TABLE clientes` vira `CLIENTES` no dicionário. É o contrário do PostgreSQL, que guarda em minúsculas.'
          },
          {
            t: 'match',
            q: 'Ligue cada comando do SQL*Plus ao que ele faz.',
            pairs: [
              ['SET LINESIZE 200', 'largura da linha na tela'],
              ['SET PAGESIZE 50', 'linhas por página antes de repetir o cabeçalho'],
              ['@script.sql', 'executa os comandos de um arquivo'],
              ['/', 'executa o que está no buffer (e blocos PL/SQL)'],
              ['EXIT', 'sai do SQL*Plus']
            ],
            exp: 'Comandos `SET` do SQL*Plus só mudam a exibição, não o banco.'
          },
          {
            t: 'mc',
            q: 'Em `sqlplus ana@//localhost:1521/FREEPDB1`, o que é `FREEPDB1`?',
            opts: [
              'O nome de serviço do banco plugável (PDB) ao qual você vai se conectar',
              'A senha',
              'O nome da tabela inicial',
              'O fuso horário'
            ],
            a: 0,
            exp: 'O Oracle moderno é um contêiner (CDB) com bancos plugáveis (PDBs), e você se conecta ao PDB pelo nome de serviço. Na edição Free, o PDB padrão se chama FREEPDB1. A porta padrão do *listener* é 1521.'
          },
          {
            t: 'fill',
            q: 'Descubra com qual usuário você está conectado.',
            code: 'SQL> SHOW ___',
            a: ['USER'],
            exp: '`SHOW USER` é do SQL*Plus. Em SQL puro: `SELECT USER FROM DUAL;`.'
          },
          {
            t: 'order',
            q: 'Monte a sessão: conectar, ajustar a largura, descrever `clientes`, contar linhas e sair.',
            tokens: [
              'sqlplus ana@//localhost:1521/FREEPDB1',
              'SET LINESIZE 200',
              'DESC clientes',
              'SELECT COUNT(*) FROM clientes;',
              'EXIT'
            ],
            extra: ['GO', '\\q'],
            exp: 'Comandos do SQL*Plus (SET, DESC, EXIT) dispensam `;`; o SELECT termina com `;`.'
          }
        ]
      },
      {
        title: 'Nível 2 · Consultas do dia a dia',
        items: [
          {
            t: 'fill',
            q: 'Mostre só os 5 primeiros clientes em ordem alfabética (Oracle 12c+).',
            code: '-- clientes (id, nome, email, cidade)\nSELECT nome FROM clientes ORDER BY nome\nFETCH ___ 5 ROWS ONLY;',
            a: ['FIRST', 'NEXT'],
            exp: '`FETCH FIRST n ROWS ONLY` é do padrão SQL; `FIRST` e `NEXT` são sinônimos aqui. Ele roda **depois** do ORDER BY, ao contrário do ROWNUM.'
          },
          {
            t: 'mc',
            q: 'Num Oracle 11g, `FETCH FIRST` dá erro. Qual a alternativa?',
            opts: ['Usar ROWNUM numa subconsulta já ordenada', 'Usar LIMIT', 'Usar TOP', 'Não há como limitar'],
            a: 0,
            exp: 'Antes do 12c: `SELECT * FROM (SELECT nome FROM clientes ORDER BY nome) WHERE ROWNUM <= 5;`. O Oracle nunca teve `LIMIT` nem `TOP`.'
          },
          {
            t: 'mc',
            q: 'O que esta consulta devolve?',
            code: 'SELECT nome, preco FROM produtos\nWHERE ROWNUM <= 3\nORDER BY preco DESC;',
            opts: [
              'Três linhas quaisquer, depois ordenadas por preço (não necessariamente as mais caras)',
              'Os três produtos mais caros',
              'Erro de sintaxe',
              'Os três mais baratos'
            ],
            a: 0,
            exp: 'O `ROWNUM` é atribuído **antes** do ORDER BY. Para pegar os mais caros: ordene numa subconsulta e filtre por ROWNUM fora, ou use FETCH FIRST (12c+).'
          },
          {
            t: 'mc',
            q: 'O que o Oracle devolve aqui?',
            code: 'SELECT \'Frida\' || NULL FROM DUAL;',
            opts: ['\'Frida\'', 'NULL', '\'FridaNULL\'', 'Erro'],
            a: 0,
            exp: 'No Oracle, NULL se comporta como texto vazio na concatenação. No PostgreSQL e no SQLite, o mesmo código daria NULL.'
          },
          {
            t: 'mc',
            q: 'Você gravou `\'\'` (texto vazio) na coluna `telefone`. O que o SELECT encontra?',
            code: 'INSERT INTO tutores (nome, telefone) VALUES (\'Ana\', \'\');\nSELECT nome FROM tutores WHERE telefone = \'\';',
            opts: [
              'Não encontra nada: no Oracle, texto vazio é guardado como NULL; use IS NULL',
              'Encontra a linha normalmente',
              'Dá erro de tipo',
              'Encontra todas as linhas'
            ],
            a: 0,
            exp: 'É uma das maiores pegadinhas do Oracle: `\'\'` vira NULL, e `= NULL` nunca é verdadeiro.'
          },
          {
            t: 'mc',
            q: 'O que acontece com `SELECT CONCAT(\'a\', \'b\', \'c\') FROM DUAL;` no Oracle?',
            opts: ['Erro: no Oracle, CONCAT aceita exatamente 2 argumentos', '\'abc\'', '\'ab\'', 'NULL'],
            a: 0,
            exp: 'Para juntar mais pedaços, use o operador de duas barras ou aninhe: `CONCAT(CONCAT(\'a\', \'b\'), \'c\')`.'
          },
          {
            t: 'mc',
            q: 'No Oracle, `WHERE nome = \'ana souza\'` encontra \'Ana Souza\'?',
            opts: [
              'Não: a comparação diferencia maiúsculas por padrão; use UPPER(nome) = UPPER(...)',
              'Sim, sempre',
              'Só com LIKE',
              'Só se a coluna for CHAR'
            ],
            a: 0,
            exp: 'Diferentemente do MySQL e de muitas instalações do SQL Server, o Oracle compara textos de forma binária por padrão.'
          },
          {
            t: 'mc',
            q: 'Como guardar verdadeiro/falso numa tabela Oracle?',
            opts: [
              'Antes do 23ai, com NUMBER(1) ou CHAR(1); desde o 23ai existe o tipo BOOLEAN',
              'Sempre com BOOLEAN',
              'Com BIT',
              'Com TINYINT(1)'
            ],
            a: 0,
            exp: 'O PL/SQL sempre teve BOOLEAN, mas as tabelas só ganharam o tipo no 23ai. Em sistemas legados você verá muito `CHAR(1)` com \'S\'/\'N\'.'
          },
          {
            t: 'mc',
            q: 'Quanto o Oracle devolve?',
            code: 'SELECT 7 / 2 FROM DUAL;',
            opts: ['3.5', '3', '4', 'Erro'],
            a: 0,
            exp: 'No Oracle os números são `NUMBER` e a divisão é decimal. No PostgreSQL, SQL Server e SQLite, 7 / 2 dá 3.'
          },
          {
            t: 'mc',
            q: '**Traduza para Oracle (12c+)** esta consulta do PostgreSQL:',
            code: 'SELECT nome FROM produtos ORDER BY preco DESC LIMIT 3;',
            opts: [
              'SELECT nome FROM produtos ORDER BY preco DESC FETCH FIRST 3 ROWS ONLY;',
              'SELECT nome FROM produtos ORDER BY preco DESC LIMIT 3;',
              'SELECT TOP 3 nome FROM produtos ORDER BY preco DESC;',
              'SELECT nome FROM produtos WHERE ROWNUM <= 3 ORDER BY preco DESC;'
            ],
            a: 0,
            exp: 'No Oracle 12c+, `FETCH FIRST n ROWS ONLY` vem depois do ORDER BY e corta o resultado já ordenado. Cuidado com a versão que usa `WHERE ROWNUM <= 3` junto do ORDER BY: o ROWNUM é atribuído antes da ordenação, então pega 3 linhas quaisquer. `LIMIT` e `TOP` não existem no Oracle.'
          },
          {
            t: 'fill',
            q: 'Mostre os 3 produtos mais caros, incluindo empates no 3º lugar.',
            code: 'SELECT nome, preco FROM produtos ORDER BY preco DESC\nFETCH FIRST 3 ROWS WITH ___;',
            a: ['TIES'],
            exp: '`WITH TIES` traz linhas extras que empatam com a última. O SQL Server tem `TOP 3 WITH TIES`.'
          }
        ]
      },
      {
        title: 'Nível 3 · Tipos, datas e funções',
        items: [
          {
            t: 'fill',
            q: 'Use a sequência para gerar o próximo id.',
            code: 'INSERT INTO pedidos (id, cliente_id, data_pedido, status)\nVALUES (seq_pedidos.___, 7, SYSDATE, \'pendente\');',
            a: ['NEXTVAL'],
            exp: '`seq.NEXTVAL` avança a sequência; `seq.CURRVAL` repete o último valor gerado na sua sessão.'
          },
          {
            t: 'mc',
            q: 'Qual a forma moderna de criar um id automático sem criar a sequência à mão?',
            opts: [
              'id NUMBER GENERATED ALWAYS AS IDENTITY',
              'id NUMBER AUTO_INCREMENT',
              'id NUMBER IDENTITY(1,1)',
              'id SERIAL'
            ],
            a: 0,
            exp: 'A coluna *identity* usa uma sequência interna. Antes do 12c, o padrão era sequência + gatilho BEFORE INSERT.'
          },
          {
            t: 'fill',
            q: 'Calcule a data daqui a um mês.',
            code: 'SELECT ___(SYSDATE, 1) FROM DUAL;',
            a: ['ADD_MONTHS'],
            exp: '`ADD_MONTHS` cuida do fim do mês: 31/01 + 1 mês dá o último dia de fevereiro. `MONTHS_BETWEEN` faz o caminho inverso.'
          },
          {
            t: 'mc',
            q: 'O que faz `SELECT SYSDATE + 7 FROM DUAL;`?',
            opts: ['Devolve a data e hora de daqui a 7 dias', 'Soma 7 segundos', 'Soma 7 meses', 'Dá erro'],
            a: 0,
            exp: 'No Oracle, somar números a um DATE conta em **dias**. Frações também valem: `SYSDATE + 1/24` é daqui a uma hora.'
          },
          {
            t: 'fill',
            q: 'Mostre "sem telefone" quando o telefone for nulo.',
            code: 'SELECT nome, ___(telefone, \'sem telefone\') FROM tutores;',
            a: ['NVL', 'COALESCE'],
            exp: '`NVL(a, b)` é do Oracle; `COALESCE` é do padrão e aceita vários argumentos.'
          },
          {
            t: 'mc',
            q: 'O que faz `NVL2(telefone, \'tem\', \'não tem\')`?',
            opts: [
              'Devolve \'tem\' se telefone não for NULL e \'não tem\' se for',
              'Troca NULL por dois valores',
              'Devolve \'tem\' se for NULL',
              'Compara duas colunas'
            ],
            a: 0,
            exp: '`NVL2(x, se_nao_nulo, se_nulo)`. Equivale a `CASE WHEN telefone IS NOT NULL THEN ... ELSE ... END`.'
          },
          {
            t: 'mc',
            q: 'Por que o Oracle recomenda `VARCHAR2` em vez de `VARCHAR`?',
            opts: [
              'VARCHAR está reservado para mudanças futuras de comportamento; VARCHAR2 tem comportamento garantido',
              'VARCHAR2 guarda o dobro de caracteres',
              'VARCHAR não aceita acentos',
              'VARCHAR2 é mais rápido para números'
            ],
            a: 0,
            exp: 'Hoje os dois se comportam igual, mas a documentação orienta usar `VARCHAR2`, e é o que você vai ver em todo código Oracle.'
          },
          {
            t: 'fill',
            q: 'Converta o texto em data informando o formato.',
            code: 'SELECT * FROM pedidos\nWHERE data_pedido >= ___(\'01/03/2025\', \'DD/MM/YYYY\');',
            a: ['TO_DATE'],
            exp: '`TO_DATE(texto, formato)` e `TO_CHAR(data, formato)`. Também dá para usar o literal do padrão: `DATE \'2025-03-01\'`.'
          },
          {
            t: 'mc',
            q: 'A consulta abaixo deixou de fora pedidos daquele dia. Qual o motivo provável?',
            code: '-- pedidos.data_pedido é DATE; ex.: 01/03/2025 14:32:10\nSELECT id FROM pedidos\nWHERE data_pedido = DATE \'2025-03-01\';',
            opts: [
              'No Oracle, DATE guarda também a hora; pedidos às 14h não são iguais à meia-noite',
              'DATE não aceita literais',
              'O formato correto é DD/MM',
              'O Oracle ignora o dia'
            ],
            a: 0,
            exp: 'Use uma faixa (`>= DATE \'2025-03-01\' AND < DATE \'2025-03-02\'`) ou `TRUNC(data_pedido) = DATE \'2025-03-01\'` (que atrapalha o uso de índice comum).'
          },
          {
            t: 'match',
            q: 'Ligue cada tipo do Oracle à sua descrição.',
            pairs: [
              ['NUMBER(10,2)', 'número com até 10 dígitos, 2 depois da vírgula'],
              ['VARCHAR2(100)', 'o tipo de texto padrão'],
              ['CLOB', 'texto muito grande'],
              ['TIMESTAMP WITH TIME ZONE', 'instante com frações de segundo e fuso'],
              ['DATE', 'data e hora até os segundos']
            ],
            exp: 'No Oracle, `INTEGER` é só um apelido para `NUMBER(38)`.'
          },
          {
            t: 'mc',
            q: '**Traduza para Oracle** esta consulta do SQL Server:',
            code: 'SELECT DATEADD(month, 1, GETDATE());',
            opts: [
              'SELECT ADD_MONTHS(SYSDATE, 1) FROM DUAL;',
              'SELECT DATE_ADD(SYSDATE, INTERVAL 1 MONTH) FROM DUAL;',
              'SELECT SYSDATE + INTERVAL \'1 month\';',
              'SELECT GETDATE() + 30 FROM DUAL;'
            ],
            a: 0,
            exp: '`ADD_MONTHS` é a forma clássica e funciona em todas as versões. Lembre-se do `FROM DUAL` em versões anteriores ao 23ai.'
          }
        ]
      },
      {
        title: 'Nível 4 · Escrita e recursos avançados',
        items: [
          {
            t: 'order',
            q: 'Monte o MERGE do Oracle que atualiza o estoque existente e insere o novo (nesta ordem: primeiro o ramo que atualiza, depois o que insere).',
            tokens: [
              'MERGE INTO estoque e',
              'USING novos n',
              'ON (e.produto_id = n.produto_id)',
              'WHEN MATCHED THEN UPDATE SET e.qtd = n.qtd',
              'WHEN NOT MATCHED THEN INSERT (produto_id, qtd) VALUES (n.produto_id, n.qtd)'
            ],
            exp: 'No Oracle o MERGE começa com `MERGE INTO`, e a condição do ON vai entre parênteses.'
          },
          {
            t: 'mc',
            q: 'No MERGE do Oracle, a condição depois de `ON`...',
            opts: [
              'precisa estar entre parênteses',
              'é opcional',
              'só aceita igualdade de chave primária',
              'vem depois do WHEN MATCHED'
            ],
            a: 0,
            exp: 'O SQL Server aceita o ON sem parênteses, mas o Oracle exige `ON (condição)`.'
          },
          {
            t: 'fill',
            q: 'Insira e guarde o id gerado numa variável de ligação.',
            code: 'INSERT INTO clientes (nome) VALUES (\'Rita\')\nRETURNING id ___ :novo_id;',
            a: ['INTO'],
            exp: 'No Oracle, `RETURNING ... INTO` joga os valores em variáveis (PL/SQL ou variáveis de ligação). Ele não devolve uma tabela de resultado como no PostgreSQL.'
          },
          {
            t: 'mc',
            q: 'Onde o `RETURNING ... INTO` do Oracle é usado?',
            opts: [
              'Em PL/SQL ou em aplicações com variáveis de ligação, para receber valores da linha alterada',
              'Só dentro de SELECT',
              'Para devolver várias linhas na tela do SQL*Plus sem variáveis',
              'Para criar tabelas a partir de consultas'
            ],
            a: 0,
            exp: 'Para várias linhas em PL/SQL existe `RETURNING ... BULK COLLECT INTO` uma coleção.'
          },
          {
            t: 'fill',
            q: 'Junte os nomes de cada departamento em ordem alfabética.',
            code: 'SELECT departamento_id,\n  ___(nome, \', \') WITHIN GROUP (ORDER BY nome)\nFROM funcionarios GROUP BY departamento_id;',
            a: ['LISTAGG'],
            exp: 'O separador é o 2º argumento e a ordem vai em `WITHIN GROUP (ORDER BY ...)`. Nomes repetidos aparecem repetidos; nas versões atuais, `LISTAGG(DISTINCT ...)` resolve.'
          },
          {
            t: 'mc',
            q: 'Um `LISTAGG` deu `ORA-01489: result of string concatenation is too long`. O que fazer?',
            opts: [
              'O resultado passou do limite de VARCHAR2; nas versões atuais, dá para usar ON OVERFLOW TRUNCATE',
              'Trocar LISTAGG por GROUP_CONCAT',
              'Aumentar o SET LINESIZE',
              'Usar DISTINCT no SELECT'
            ],
            a: 0,
            exp: 'Por padrão o limite é 4000 bytes (ou 32767 com `MAX_STRING_SIZE = EXTENDED`). `ON OVERFLOW TRUNCATE` corta e indica quantos valores ficaram de fora.'
          },
          {
            t: 'mc',
            q: 'Como o Oracle escreve uma CTE recursiva?',
            opts: [
              'Só com WITH, e a lista de colunas é obrigatória: WITH chefes (id, nome, gerente_id) AS (...)',
              'Com WITH RECURSIVE',
              'Com WITH, sem lista de colunas',
              'Não tem; só CONNECT BY'
            ],
            a: 0,
            exp: 'Sem a lista de colunas o Oracle dá erro (ORA-32039). A palavra RECURSIVE não existe no Oracle.'
          },
          {
            t: 'mc',
            q: 'O que faz esta consulta, típica de código Oracle antigo?',
            code: 'SELECT LEVEL, nome FROM funcionarios\nSTART WITH gerente_id IS NULL\nCONNECT BY PRIOR id = gerente_id;',
            opts: [
              'Percorre a hierarquia a partir de quem não tem gerente, mostrando o nível de cada funcionário',
              'Lista só o CEO',
              'Junta duas tabelas',
              'Dá erro: CONNECT BY não existe'
            ],
            a: 0,
            exp: '`CONNECT BY` é a sintaxe hierárquica própria do Oracle, anterior às CTEs recursivas. `PRIOR` indica o lado "pai" da relação.'
          },
          {
            t: 'mc',
            q: 'Você quer o produto mais caro **de cada categoria** no Oracle. Qual abordagem funciona?',
            opts: [
              'ROW_NUMBER() OVER (PARTITION BY categoria_id ORDER BY preco DESC) numa subconsulta, filtrando rn = 1 por fora',
              'WHERE ROWNUM = 1 com GROUP BY categoria_id',
              'ORDER BY preco DESC FETCH FIRST 1 ROW ONLY',
              'SELECT categoria_id, nome, MAX(preco) ... GROUP BY categoria_id'
            ],
            a: 0,
            exp: 'O ROWNUM e o FETCH FIRST limitam o resultado **inteiro**, não cada grupo; e `nome` fora do GROUP BY dá erro no Oracle. No Oracle, as funções de janela se chamam **funções analíticas**: é esse o termo para procurar na documentação.'
          },
          {
            t: 'mc',
            q: '**Traduza para Oracle** esta consulta do MySQL:',
            code: 'SELECT GROUP_CONCAT(nome ORDER BY nome SEPARATOR \', \') FROM tutores;',
            opts: [
              'SELECT LISTAGG(nome, \', \') WITHIN GROUP (ORDER BY nome) FROM tutores;',
              'SELECT GROUP_CONCAT(nome SEPARATOR \', \') FROM tutores;',
              'SELECT STRING_AGG(nome, \', \') FROM tutores;',
              'SELECT CONCAT(nome, \', \') FROM tutores;'
            ],
            a: 0,
            exp: 'O equivalente do `GROUP_CONCAT` no Oracle é `LISTAGG ... WITHIN GROUP`.'
          },
          {
            t: 'mc',
            q: 'Num Oracle 19c, seu script começa com `DROP TABLE IF EXISTS temp_carga;` e falha. Como o código Oracle tradicional resolve?',
            opts: [
              'Um bloco PL/SQL que tenta o DROP e ignora só o erro de "tabela não existe" (ORA-00942)',
              'DROP TABLE temp_carga CASCADE;',
              'TRUNCATE TABLE IF EXISTS temp_carga;',
              'DELETE FROM temp_carga;'
            ],
            a: 0,
            exp: '`IF [NOT] EXISTS` só chegou nas versões mais novas. No 19c: `BEGIN EXECUTE IMMEDIATE \'DROP TABLE temp_carga\'; EXCEPTION WHEN OTHERS THEN IF SQLCODE != -942 THEN RAISE; END IF; END;`. Engolir **qualquer** erro (`WHEN OTHERS THEN NULL`) esconderia problemas reais, como falta de permissão.'
          }
        ]
      },
      {
        title: 'Nível 5 · Administração e desempenho',
        items: [
          {
            t: 'order',
            q: 'Monte a sequência para gravar o plano estimado de uma consulta e depois exibi-lo formatado.',
            tokens: [
              'EXPLAIN PLAN FOR',
              'SELECT * FROM pedidos',
              'WHERE cliente_id = 7;',
              'SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);'
            ],
            extra: ['EXPLAIN ANALYZE'],
            exp: '`EXPLAIN PLAN FOR` grava o plano estimado na tabela PLAN_TABLE, e `DBMS_XPLAN.DISPLAY` o formata para leitura.'
          },
          {
            t: 'fill',
            q: 'Peça ao Oracle o plano estimado desta consulta.',
            code: 'EXPLAIN PLAN ___\nSELECT * FROM pedidos WHERE cliente_id = 7;',
            a: ['FOR'],
            exp: 'Para o plano real da última execução, use `DBMS_XPLAN.DISPLAY_CURSOR`. No SQL*Plus, `SET AUTOTRACE ON` mostra plano e estatísticas.'
          },
          {
            t: 'mc',
            q: 'Qual destes níveis de isolamento o Oracle **não** oferece?',
            opts: ['READ UNCOMMITTED', 'READ COMMITTED', 'SERIALIZABLE', 'READ ONLY'],
            a: 0,
            exp: 'O padrão é READ COMMITTED. O Oracle nunca deixa ler dados não confirmados, então READ UNCOMMITTED simplesmente não existe. E o nível que ele chama de SERIALIZABLE é, na verdade, isolamento de snapshot: ainda permite o desvio de escrita (*write skew*).'
          },
          {
            t: 'mc',
            q: 'Você fez `INSERT` e depois `CREATE TABLE`. Em seguida, `ROLLBACK`. O que acontece com o INSERT?',
            opts: [
              'Fica gravado: DDL faz commit implícito no Oracle',
              'É desfeito',
              'Dá erro',
              'Fica pendente até o EXIT'
            ],
            a: 0,
            exp: 'Como no MySQL, qualquer DDL confirma a transação aberta. No PostgreSQL e no SQL Server, DDL pode ser desfeito.'
          },
          {
            t: 'mc',
            q: 'Você fez um `UPDATE` no SQL*Plus e um colega, em outra sessão, ainda vê os valores antigos. Por quê?',
            opts: [
              'Você não deu COMMIT; o Oracle nunca mostra dados não confirmados para outras sessões',
              'O colega precisa reiniciar o SQL*Plus',
              'O UPDATE falhou em silêncio',
              'O Oracle demora alguns minutos para replicar'
            ],
            a: 0,
            exp: 'O SQL*Plus vem com `AUTOCOMMIT` desligado. Atenção: por padrão, ao sair com `EXIT` ele faz commit do que estiver pendente.'
          },
          {
            t: 'fill',
            q: 'Colete estatísticas atualizadas da tabela PEDIDOS do schema LOJA.',
            code: 'EXEC DBMS_STATS.___(\'LOJA\', \'PEDIDOS\');',
            a: ['GATHER_TABLE_STATS'],
            exp: 'O otimizador do Oracle depende de estatísticas. Elas são coletadas automaticamente numa janela de manutenção, mas depois de cargas grandes vale forçar.'
          },
          {
            t: 'order',
            q: 'Monte o roteiro nesta ordem: criar o usuário, permitir que ele faça login, dar leitura na tabela de pedidos e testar a conexão.',
            tokens: [
              'CREATE USER analista IDENTIFIED BY "sua_senha";',
              'GRANT CREATE SESSION TO analista;',
              'GRANT SELECT ON loja.pedidos TO analista;',
              'CONNECT analista@//localhost:1521/FREEPDB1'
            ],
            exp: 'Sem `CREATE SESSION` o usuário nem consegue se conectar. Os privilégios de objeto são dados tabela a tabela (ou por papéis).'
          },
          {
            t: 'mc',
            q: 'Você criou um usuário, mas ao conectar recebe "user lacks CREATE SESSION privilege". O que falta?',
            opts: [
              'GRANT CREATE SESSION TO usuario;',
              'GRANT SELECT ANY TABLE TO usuario;',
              'ALTER USER usuario UNLOCK;',
              'COMMIT;'
            ],
            a: 0,
            exp: '`CREATE SESSION` é o privilégio de sistema que permite fazer login. Contas bloqueadas dão outra mensagem (account is locked).'
          },
          {
            t: 'fill',
            q: 'Complete o bloco PL/SQL que escreve uma mensagem na tela.',
            code: 'SET SERVEROUTPUT ON\nBEGIN\n  DBMS_OUTPUT.___(\'Olá, Frida!\');\nEND;\n/',
            a: ['PUT_LINE'],
            exp: 'Sem `SET SERVEROUTPUT ON` o SQL*Plus não exibe o que o `DBMS_OUTPUT` escreveu.'
          },
          {
            t: 'mc',
            q: 'No SQL*Plus, para que serve a barra `/` sozinha numa linha depois de um bloco PL/SQL?',
            opts: ['Envia o bloco para execução', 'Comenta a linha', 'Divide o resultado em páginas', 'Faz COMMIT'],
            a: 0,
            exp: 'Dentro do PL/SQL o `;` termina cada instrução, então o SQL*Plus precisa de outro sinal para saber que o bloco acabou: a barra.'
          },
          {
            t: 'match',
            q: 'Ligue cada tipo de índice do Oracle ao seu uso.',
            pairs: [
              ['B-tree', 'o padrão, ótimo para colunas muito seletivas'],
              ['Bitmap', 'colunas com poucos valores distintos em data warehouse'],
              ['Baseado em função', 'indexa uma expressão, como UPPER(nome)'],
              ['Invisível', 'existe, mas o otimizador ignora (bom para testes)']
            ],
            exp: 'Índices bitmap são ótimos para leitura, mas ruins para tabelas com muitas escritas simultâneas.'
          }
        ]
      }
    ]
  },
  sqlite: {
    name: 'SQLite',
    short: 'SQLite',
    prompt: 'sqlite>',
    color: '#0F80CC',
    client: 'sqlite3',
    intro: `O **SQLite** é diferente de todos os outros deste simulador: ele **não é um servidor**. É uma biblioteca pequena, escrita em C, que roda dentro do próprio programa e guarda o banco inteiro em **um único arquivo**. Não há porta, não há usuário, não há instalação.

### Onde você vai encontrar

Em praticamente todo lugar: dentro do Android e do iOS, nos navegadores, em apps de celular e desktop, em aparelhos embarcados e em ferramentas de análise de dados. É, de longe, o banco de dados mais instalado do mundo. E sim: **este app roda SQLite de verdade**, então aqui os exercícios de consulta executam no seu aparelho.

### Licença

O código é de **domínio público**: qualquer pessoa pode usar para qualquer fim, sem licença nenhuma.

### O que o torna especial

- **Leve e confiável**, com uma bateria de testes enorme. O formato do arquivo é estável e compatível entre versões.
- **Tipagem dinâmica**: o tipo é do *valor*, não da coluna (cada coluna tem só uma "afinidade"). Tabelas \`STRICT\` existem para quem quer rigidez.
- Recursos modernos chegaram aos poucos. O SQLite embutido num sistema (como em versões antigas do Android) pode ser bem mais velho que o deste app e não ter UPSERT, funções de janela, \`RETURNING\` ou \`RIGHT\`/\`FULL JOIN\`. Confira com \`SELECT sqlite_version();\`.

### Limites

Um escritor por vez (muitos leitores ao mesmo tempo), sem usuários nem \`GRANT\`, sem procedures. Para um site com milhares de gravações simultâneas, prefira um servidor como PostgreSQL ou MySQL.

O cliente de linha de comando é o **sqlite3**, com comandos que começam com ponto (\`.tables\`, \`.schema\`).

> A Frida adora o SQLite: cabe num arquivo, vai com ela para qualquer lugar e não precisa de ninguém ligado na tomada.`,
    cheats: `### Cliente sqlite3

| Tarefa | Comando |
|---|---|
| Abrir/criar arquivo | \`sqlite3 gatos.db\` ou \`.open gatos.db\` |
| Listar tabelas | \`.tables\` |
| Ver o CREATE | \`.schema gatos\` |
| Mostrar cabeçalhos | \`.headers on\` |
| Saída em tabela | \`.mode box\` (ou \`table\`, \`csv\`, \`markdown\`) |
| Rodar arquivo | \`.read script.sql\` |
| Medir tempo | \`.timer on\` |
| Sair | \`.quit\` |

### SQL

| Tarefa | Sintaxe |
|---|---|
| Catálogo | \`SELECT name FROM sqlite_schema WHERE type = 'table'\` |
| Colunas | \`SELECT * FROM pragma_table_info('gatos')\` |
| Limitar | \`LIMIT 10 OFFSET 20\` |
| Autoincremento | \`id INTEGER PRIMARY KEY\` (+ \`AUTOINCREMENT\` opcional) |
| Hoje / agora | \`date('now')\` / \`datetime('now')\` (UTC; acrescente \`'localtime'\`) |
| Somar tempo | \`date('now', '+7 days')\` |
| Formatar data | \`strftime('%d/%m/%Y', data)\` |
| Nulo vira padrão | \`IFNULL(x, 0)\` ou \`COALESCE\` |
| Upsert | \`ON CONFLICT(id) DO UPDATE SET qtd = excluded.qtd\` |
| Devolver linhas alteradas | \`RETURNING *\` |
| Juntar textos | \`group_concat(nome, ', ')\` ou \`string_agg\` |
| Plano | \`EXPLAIN QUERY PLAN\` |
| Manutenção | \`ANALYZE\`, \`VACUUM\`, \`PRAGMA optimize\` |

- Concatenação: operador de duas barras verticais (propaga NULL) ou \`concat()\` (versões recentes).
- Chaves estrangeiras só valem com \`PRAGMA foreign_keys = ON\`.
- Isolamento: **SERIALIZABLE**.`,
    levels: [
      {
        title: 'Nível 1 · Conectando e explorando',
        items: [
          {
            t: 'fill',
            q: 'Liste as tabelas do banco aberto.',
            code: 'sqlite> ___',
            a: ['.tables', '.table'], case: true,
            exp: 'Comandos com ponto são do cliente sqlite3, não do SQL. Por isso não levam `;`.'
          },
          {
            t: 'fill',
            q: 'Veja o comando CREATE TABLE da tabela `gatos`.',
            code: 'sqlite> ___ gatos',
            a: ['.schema'], case: true,
            exp: '`.schema` sem nome mostra o esquema do banco inteiro, incluindo índices e gatilhos.'
          },
          {
            t: 'mc',
            q: 'Por que `.tables` funciona sem ponto e vírgula, mas `SELECT * FROM gatos` precisa dele?',
            opts: [
              'Comandos com ponto são interpretados pelo cliente sqlite3; o resto é SQL e termina em ;',
              'É só um costume, os dois funcionam com ou sem',
              'O ponto substitui o ponto e vírgula',
              '.tables é uma função SQL'
            ],
            a: 0,
            exp: 'O ponto precisa estar no começo da linha. É a mesma ideia dos comandos de barra do psql.'
          },
          {
            t: 'match',
            q: 'Ligue cada comando do sqlite3 ao que ele faz.',
            pairs: [
              ['.headers on', 'mostra os nomes das colunas no resultado'],
              ['.mode box', 'desenha o resultado como tabela com bordas'],
              ['.open loja.db', 'abre (ou cria) um arquivo de banco'],
              ['.read script.sql', 'executa os comandos de um arquivo'],
              ['.quit', 'sai do sqlite3']
            ],
            exp: 'Digite `.help` para ver todos os comandos de ponto da sua versão.'
          },
          {
            t: 'query',
            q: 'Liste o `name` de todas as tabelas do banco, em ordem alfabética, consultando o catálogo `sqlite_schema`.',
            db: 'gatos',
            sol: 'SELECT name FROM sqlite_schema WHERE type = \'table\' ORDER BY name;',
            alt: ['SELECT name FROM sqlite_master WHERE type = \'table\' ORDER BY name;'],
            ordered: true,
            hint: 'Filtre por type = \'table\'.',
            exp: '`sqlite_schema` (antes chamado `sqlite_master`, nome que ainda funciona) guarda cada tabela, índice, view e gatilho, com o SQL que o criou.'
          },
          {
            t: 'query',
            q: 'Liste `name` e `type` de cada coluna da tabela `petiscos`, usando a função `pragma_table_info`.',
            db: 'gatos',
            sol: 'SELECT name, type FROM pragma_table_info(\'petiscos\');',
            hint: 'Use FROM pragma_table_info(\'petiscos\').',
            exp: 'Os PRAGMAs que devolvem tabelas também funcionam como funções no FROM, então dá para filtrar e juntar o resultado como numa tabela comum.'
          },
          {
            t: 'predict',
            q: 'Quantas tabelas este banco tem?',
            db: 'gatos',
            code: 'SELECT COUNT(*) FROM sqlite_schema WHERE type = \'table\';',
            opts: ['5', '4', '6', '25'],
            a: 0,
            exp: 'O banco gatos tem tutores, gatos, consultas, petiscos e consumo. 25 é o número de gatos, não de tabelas.'
          },
          {
            t: 'mc',
            q: 'O que acontece com `sqlite3 frida.db` se o arquivo `frida.db` não existir?',
            opts: [
              'O SQLite cria um banco novo nesse arquivo',
              'Dá erro de arquivo não encontrado',
              'Abre um banco de exemplo',
              'Pede usuário e senha'
            ],
            a: 0,
            exp: 'O banco *é* o arquivo. Por isso, cuidado com erros de digitação no nome: você pode acabar criando um banco vazio sem perceber.'
          },
          {
            t: 'mc',
            q: 'Por que não existe "conectar ao servidor SQLite com usuário e senha"?',
            opts: [
              'O SQLite é uma biblioteca dentro do programa; quem pode ler o arquivo pode ler o banco',
              'Porque a senha fica dentro do .schema',
              'Porque só o administrador usa SQLite',
              'Porque a conexão é sempre pela porta 5432'
            ],
            a: 0,
            exp: 'Não há processo servidor nem rede. A proteção vem das permissões do arquivo (e de extensões de criptografia, quando usadas).'
          },
          {
            t: 'order',
            q: 'Monte a sessão: abrir o banco, ligar cabeçalhos, mudar a saída para tabela, ver 3 gatos e sair.',
            tokens: ['sqlite3 gatos.db', '.headers on', '.mode box', 'SELECT nome FROM gatos LIMIT 3;', '.quit'],
            extra: ['\\q', 'GO'],
            exp: 'Os comandos de ponto ajustam o cliente; o SELECT é SQL e leva `;`.'
          }
        ]
      },
      {
        title: 'Nível 2 · Consultas do dia a dia',
        items: [
          {
            t: 'query',
            q: 'Liste `nome` e `peso_kg` dos 3 gatos mais pesados, do mais pesado para o mais leve.',
            db: 'gatos',
            sol: 'SELECT nome, peso_kg FROM gatos ORDER BY peso_kg DESC LIMIT 3;',
            ordered: true,
            exp: 'No SQLite, como no PostgreSQL e no MySQL, o limite é `LIMIT`. Sem o ORDER BY, "os 3 primeiros" seriam quaisquer 3.'
          },
          {
            t: 'query',
            q: 'Para cada gato, mostre um texto no formato `nome (raca)`, por exemplo "Frida (SRD)", em ordem de `id`.',
            db: 'gatos',
            sol: 'SELECT nome || \' (\' || raca || \')\' FROM gatos ORDER BY id;',
            alt: ['SELECT concat(nome, \' (\', raca, \')\') FROM gatos ORDER BY id;'],
            ordered: true,
            hint: 'Use o operador de duas barras verticais para juntar textos.',
            exp: 'O SQLite concatena com o operador do padrão SQL (duas barras), que propaga NULL: um gato sem raça daria NULL na linha inteira. Nas versões recentes também existe `concat()`, que ignora NULL.'
          },
          {
            t: 'predict',
            q: 'O que o SQLite devolve nas duas colunas?',
            db: 'gatos',
            code: 'SELECT \'Frida\' = \'frida\', \'Frida\' LIKE \'frida\';',
            opts: ['0 e 1', '1 e 1', '0 e 0', '1 e 0'],
            a: 0,
            exp: 'No SQLite, `=` diferencia maiúsculas (collation BINARY), mas `LIKE` ignora maiúsculas para letras ASCII. Atenção: com acentos ("É" e "é"), o LIKE padrão não ignora.'
          },
          {
            t: 'predict',
            q: 'O que o SQLite devolve?',
            db: 'gatos',
            code: 'SELECT 7 / 2, 7 / 2.0;',
            opts: ['3 e 3.5', '3.5 e 3.5', '3 e 3', '4 e 3.5'],
            a: 0,
            exp: 'Inteiro dividido por inteiro dá inteiro, como no PostgreSQL e no SQL Server. Basta um dos lados ser REAL para a divisão ser decimal.'
          },
          {
            t: 'mc',
            q: 'Quais formas de "aspas para nomes" o SQLite aceita?',
            opts: [
              'As três: "nome", [nome] e `nome`, por compatibilidade com outros bancos',
              'Só "nome"',
              'Só [nome]',
              'Só `nome`'
            ],
            a: 0,
            exp: 'O padrão SQL é aspas duplas. O SQLite aceita colchetes (estilo SQL Server) e crases (estilo MySQL) para facilitar migrações.'
          },
          {
            t: 'predict',
            q: 'Não existe coluna chamada `preta`. O que esta consulta devolve aqui no app (SQLite com a configuração padrão da biblioteca)?',
            db: 'gatos',
            show: ['SELECT id, nome, cor FROM gatos LIMIT 6'],
            code: 'SELECT nome FROM gatos WHERE cor = "preta";',
            opts: [
              'Os 4 gatos pretos: o SQLite tratou "preta" como texto',
              'Erro: coluna preta não existe',
              'Nenhuma linha',
              'Todos os gatos'
            ],
            a: 0,
            exp: 'Por compatibilidade antiga, se um identificador entre aspas duplas não existe, a biblioteca SQLite o trata como texto. É uma armadilha: o cliente `sqlite3` das versões recentes desliga isso por padrão (lá daria erro), e algumas compilações também. Use sempre aspas simples para textos.'
          },
          {
            t: 'fill',
            q: '`castrado` guarda 0 ou 1. Complete para listar os gatos castrados.',
            db: 'gatos',
            show: ['SELECT id, nome, castrado FROM gatos WHERE id BETWEEN 4 AND 9'],
            code: 'SELECT nome FROM gatos WHERE castrado = ___;',
            a: ['1', 'TRUE'],
            exp: 'O SQLite não tem tipo booleano: guarda 0 e 1, e `TRUE` e `FALSE` são apelidos para 1 e 0. Por isso `WHERE castrado` sozinho também funciona.'
          },
          {
            t: 'query',
            q: 'Mostre a página 2 dos gatos em ordem de `nome`, com 5 gatos por página. Colunas: `id`, `nome`.',
            db: 'gatos',
            sol: 'SELECT id, nome FROM gatos ORDER BY nome LIMIT 5 OFFSET 5;',
            alt: ['SELECT id, nome FROM gatos ORDER BY nome LIMIT 5, 5;'],
            ordered: true,
            hint: 'Página 2 pula os 5 primeiros.',
            exp: '`LIMIT 5 OFFSET 5` pula 5 e pega 5. O SQLite também aceita a forma do MySQL `LIMIT 5, 5` (deslocamento primeiro).'
          },
          {
            t: 'mc',
            q: '**Traduza para SQLite** esta consulta do SQL Server:',
            code: 'SELECT TOP 5 nome FROM gatos ORDER BY nascimento;',
            opts: [
              'SELECT nome FROM gatos ORDER BY nascimento LIMIT 5;',
              'SELECT TOP 5 nome FROM gatos ORDER BY nascimento;',
              'SELECT nome FROM gatos ORDER BY nascimento FETCH FIRST 5;',
              'SELECT nome FROM gatos WHERE ROWNUM <= 5 ORDER BY nascimento;'
            ],
            a: 0,
            exp: 'O SQLite não tem `TOP` nem `FETCH FIRST`: use `LIMIT`.'
          },
          {
            t: 'query',
            q: 'Mostre `id` e `nome` do gato cujo nome é igual a \'frida\' (o texto da busca está em minúsculas): faça o `=` ignorar maiúsculas.',
            db: 'gatos',
            sol: 'SELECT id, nome FROM gatos WHERE nome = \'frida\' COLLATE NOCASE;',
            alt: [
              'SELECT id, nome FROM gatos WHERE lower(nome) = \'frida\';',
              'SELECT id, nome FROM gatos WHERE nome LIKE \'frida\';'
            ],
            hint: 'Acrescente COLLATE NOCASE depois do texto.',
            exp: '`COLLATE NOCASE` faz a comparação ignorar maiúsculas (só para letras ASCII). Outra saída é comparar `lower(nome)`.'
          }
        ]
      },
      {
        title: 'Nível 3 · Tipos, datas e funções',
        items: [
          {
            t: 'mc',
            q: 'No SQLite, o que `id INTEGER PRIMARY KEY` faz sozinho, sem `AUTOINCREMENT`?',
            opts: [
              'Vira apelido do rowid e já gera números automaticamente; AUTOINCREMENT só garante que um id já usado (mesmo apagado) nunca volte',
              'Nada: sem AUTOINCREMENT você precisa informar o id',
              'Cria uma sequência separada',
              'Gera UUIDs'
            ],
            a: 0,
            exp: 'A própria documentação do SQLite recomenda evitar `AUTOINCREMENT` quando não for necessário, porque ele gasta processamento extra.'
          },
          {
            t: 'query',
            q: 'Cadastre o petisco \'Sachê Peru\' (sabor \'peru\', preco 4.8, estoque 50) **sem informar o id**.',
            db: 'gatos',
            sol: 'INSERT INTO petiscos (nome, sabor, preco, estoque) VALUES (\'Sachê Peru\', \'peru\', 4.8, 50);',
            check: 'SELECT id, nome, sabor, preco, estoque FROM petiscos ORDER BY id;',
            hint: 'Liste as colunas e deixe o id de fora.',
            exp: 'Como `id` é `INTEGER PRIMARY KEY`, o SQLite escolhe o próximo número (9). Para saber qual foi, use `last_insert_rowid()` ou `RETURNING id`.'
          },
          {
            t: 'query',
            q: 'Para os gatos nascidos em 2024, mostre `nome` e a data do primeiro aniversário (use `date(nascimento, \'+1 year\')`), em ordem de nascimento.',
            db: 'gatos',
            sol: 'SELECT nome, date(nascimento, \'+1 year\') FROM gatos WHERE nascimento BETWEEN \'2024-01-01\' AND \'2024-12-31\' ORDER BY nascimento;',
            alt: [
              'SELECT nome, date(nascimento, \'+1 year\') FROM gatos WHERE strftime(\'%Y\', nascimento) = \'2024\' ORDER BY nascimento;'
            ],
            ordered: true,
            exp: 'O SQLite não tem um tipo DATE; aqui as datas estão guardadas como texto ISO (AAAA-MM-DD), o formato recomendado, e as funções `date`, `datetime` e `strftime` recebem modificadores como `\'+1 year\'` e `\'-7 days\'`.'
          },
          {
            t: 'fill',
            q: 'Calcule a data daqui a 7 dias.',
            code: 'SELECT date(\'now\', ___);',
            a: ['\'+7 days\'', '\'+7 day\'', '\'7 days\'', '\'7 day\''],
            exp: 'Os modificadores são textos: `\'+7 days\'`, `\'-1 month\'`, `\'start of month\'`. `\'now\'` está em UTC; acrescente `\'localtime\'` para o fuso do aparelho.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `telefone` dos tutores, mostrando \'sem telefone\' quando ele for NULL, em ordem de nome.',
            db: 'gatos',
            sol: 'SELECT nome, IFNULL(telefone, \'sem telefone\') FROM tutores ORDER BY nome;',
            alt: ['SELECT nome, COALESCE(telefone, \'sem telefone\') FROM tutores ORDER BY nome;'],
            ordered: true,
            exp: 'O SQLite tem `IFNULL` (como o MySQL) e `COALESCE` (padrão). Não tem `NVL` nem `ISNULL` de dois argumentos.'
          },
          {
            t: 'predict',
            q: 'O que esta consulta devolve?',
            db: 'gatos',
            code: 'SELECT typeof(1), typeof(1.5), typeof(\'1\'), typeof(NULL);',
            opts: [
              'integer, real, text, null',
              'integer, integer, integer, null',
              'number, number, string, null',
              'int, float, varchar, null'
            ],
            a: 0,
            exp: 'O SQLite tem só cinco classes de armazenamento: NULL, INTEGER, REAL, TEXT e BLOB. `typeof` mostra a do valor.'
          },
          {
            t: 'mc',
            q: 'Numa tabela comum `CREATE TABLE t (n INTEGER)`, o que acontece com `INSERT INTO t VALUES (\'abc\');`?',
            opts: [
              'Funciona: o SQLite guarda \'abc\' como texto, porque o tipo da coluna é só uma afinidade',
              'Erro de tipo',
              'Grava 0',
              'Grava NULL'
            ],
            a: 0,
            exp: 'Se o texto parecer número (como \'42\'), ele é convertido; senão, fica como texto. Para recusar, crie a tabela com `STRICT`.'
          },
          {
            t: 'predict',
            q: 'O que o SQLite devolve?',
            db: 'gatos',
            code: 'SELECT julianday(\'2024-03-01\') - julianday(\'2024-02-01\');',
            opts: ['29', '28', '1', '30'],
            a: 0,
            exp: '`julianday` transforma a data num número de dias; a diferença dá dias. 2024 é bissexto, então fevereiro tem 29 dias.'
          },
          {
            t: 'match',
            q: 'Ligue cada expressão do SQLite ao que ela devolve.',
            pairs: [
              ['date(\'now\')', 'a data de hoje em UTC'],
              ['datetime(\'now\', \'localtime\')', 'data e hora no fuso do aparelho'],
              ['strftime(\'%m\', data)', 'o mês com dois dígitos, como texto'],
              ['julianday(data)', 'dia juliano, bom para diferenças de datas'],
              ['unixepoch()', 'segundos desde 1970']
            ],
            exp: 'Lembre que `\'now\'` está em UTC: para o horário do aparelho, acrescente `\'localtime\'`. Em SQLites antigos, que não têm `unixepoch()`, usa-se `strftime(\'%s\', \'now\')`.'
          },
          {
            t: 'mc',
            q: '**Traduza para SQLite** esta expressão do PostgreSQL:',
            code: 'SELECT now() + INTERVAL \'1 day\';',
            opts: [
              'SELECT datetime(\'now\', \'+1 day\');',
              'SELECT now() + INTERVAL \'1 day\';',
              'SELECT DATEADD(day, 1, GETDATE());',
              'SELECT SYSDATE + 1;'
            ],
            a: 0,
            exp: 'O SQLite não tem tipo INTERVAL: o tempo se soma com modificadores de texto.'
          },
          {
            t: 'predict',
            q: 'O que o SQLite devolve?',
            db: 'gatos',
            code: 'SELECT date(\'2024-01-31\', \'+1 month\');',
            opts: ['2024-03-02', '2024-02-29', '2024-02-28', 'NULL'],
            a: 0,
            exp: 'O SQLite soma 1 ao mês (31/02, que não existe) e normaliza para 2 de março. Para o fim do mês, use `date(\'2024-01-31\', \'start of month\', \'+2 months\', \'-1 day\')`.'
          }
        ]
      },
      {
        title: 'Nível 4 · Escrita e recursos avançados',
        items: [
          {
            t: 'query',
            q: 'Faça um UPSERT: insira o petisco de id 5 (\'Patê Carne\', sabor \'carne\', preco 6.2, estoque 40). Se o id já existir, atualize **só o estoque** para o novo valor.',
            db: 'gatos',
            sol: 'INSERT INTO petiscos (id, nome, sabor, preco, estoque) VALUES (5, \'Patê Carne\', \'carne\', 6.2, 40)\nON CONFLICT(id) DO UPDATE SET estoque = excluded.estoque;',
            alt: [
              'INSERT INTO petiscos (id, nome, sabor, preco, estoque) VALUES (5, \'Patê Carne\', \'carne\', 6.2, 40) ON CONFLICT(id) DO UPDATE SET estoque = 40;'
            ],
            check: 'SELECT id, nome, sabor, preco, estoque FROM petiscos ORDER BY id;',
            hint: 'ON CONFLICT(id) DO UPDATE SET ...',
            exp: 'O UPSERT do SQLite segue a sintaxe do PostgreSQL. `excluded` é a linha que tentou entrar, e só as colunas do SET mudam: o nome e o preço gravados ficam como estavam.'
          },
          {
            t: 'fill',
            q: 'Complete o nome da linha "rejeitada" pelo conflito.',
            code: 'INSERT INTO petiscos (id, nome, estoque) VALUES (3, \'Bifinho de Salmão\', 10)\nON CONFLICT(id) DO UPDATE SET estoque = petiscos.estoque + ___.estoque;',
            a: ['excluded'],
            exp: '`petiscos.estoque` é o valor gravado; `excluded.estoque` é o valor que veio no INSERT.'
          },
          {
            t: 'query',
            q: 'Aumente em 10% o `preco` dos petiscos de sabor \'frango\' e, na mesma instrução, devolva `nome` e o novo `preco` com `RETURNING`.',
            db: 'gatos',
            sol: 'UPDATE petiscos SET preco = preco * 1.1 WHERE sabor = \'frango\' RETURNING nome, preco;',
            check: 'SELECT nome, preco FROM petiscos ORDER BY id;',
            hint: 'RETURNING vem no fim do UPDATE.',
            exp: '`RETURNING` funciona em INSERT, UPDATE e DELETE e mostra na hora o que mudou, sem um SELECT extra. Em SQLites antigos (como os de Android antigo) ele não existe.'
          },
          {
            t: 'query',
            q: 'Para cada `cor`, mostre a cor e os nomes dos gatos daquela cor separados por \', \' em ordem alfabética. Ordene o resultado por cor.',
            db: 'gatos',
            sol: 'SELECT cor, group_concat(nome, \', \' ORDER BY nome) FROM gatos GROUP BY cor ORDER BY cor;',
            alt: ['SELECT cor, string_agg(nome, \', \' ORDER BY nome) FROM gatos GROUP BY cor ORDER BY cor;'],
            ordered: true,
            hint: 'group_concat(nome, \', \' ORDER BY nome)',
            exp: '`group_concat` é o agregador clássico do SQLite (`string_agg` é sinônimo, com o nome usado no PostgreSQL). O `ORDER BY` dentro da agregação só existe em versões recentes; nas antigas, a ordem dos nomes não é garantida.'
          },
          {
            t: 'predict',
            q: 'Qual valor de `pos` aparece na linha do Garfield? (Abaixo, os gatos com mais de 6 kg, em ordem de nome.)',
            db: 'gatos',
            show: ['SELECT nome, peso_kg FROM gatos WHERE peso_kg > 6 ORDER BY nome'],
            code: 'SELECT nome, peso_kg, RANK() OVER (ORDER BY peso_kg DESC) AS pos\nFROM gatos ORDER BY pos LIMIT 3;',
            opts: ['3', '1', '2', 'Nenhum: o Garfield fica de fora por causa do LIMIT 3'],
            a: 0,
            exp: 'Thor (9 kg) é o 1º, Simba (8,1 kg) o 2º e Garfield (7,9 kg) o 3º, então ele ainda entra no `LIMIT 3`, que corta depois do `ORDER BY pos`. Sem empates, RANK e ROW_NUMBER dão o mesmo número; com empates, o RANK repete a posição e pula a seguinte.'
          },
          {
            t: 'mc',
            q: 'Esta CTE recursiva foi escrita sem `RECURSIVE`. O que o SQLite faz?',
            code: 'WITH n(x) AS (\n  SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 3\n)\nSELECT x FROM n;',
            opts: [
              'Executa normalmente: o SQLite não exige a palavra RECURSIVE, mas usá-la deixa o código portável',
              'Dá erro: RECURSIVE é obrigatório',
              'Executa só a parte âncora',
              'Entra em laço infinito'
            ],
            a: 0,
            exp: 'O padrão pede `WITH RECURSIVE` e o PostgreSQL e o MySQL exigem. O SQLite, como o SQL Server e o Oracle, percebe sozinho que a CTE referencia a si mesma.'
          },
          {
            t: 'query',
            q: 'Gere, com uma CTE recursiva, os números de 1 a 10 numa única coluna.',
            db: 'gatos',
            sol: 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 10)\nSELECT x FROM n;',
            hint: 'Âncora: SELECT 1. Parte recursiva: SELECT x + 1 ... WHERE x < 10.',
            exp: 'A parte recursiva roda até o WHERE parar de devolver linhas. Esse truque serve para gerar calendários e preencher buracos em relatórios.'
          },
          {
            t: 'mc',
            q: 'Qual a diferença entre `INSERT OR REPLACE` e `ON CONFLICT ... DO UPDATE`?',
            opts: [
              'OR REPLACE apaga a linha antiga e insere a nova (colunas omitidas ficam com o padrão); DO UPDATE altera só as colunas indicadas',
              'São idênticos',
              'OR REPLACE é mais seguro',
              'DO UPDATE apaga a linha antiga'
            ],
            a: 0,
            exp: 'É o mesmo risco do `REPLACE INTO` do MySQL. Prefira o UPSERT com DO UPDATE quando quiser preservar as outras colunas.'
          },
          {
            t: 'mc',
            q: 'Sua consulta com `RIGHT JOIN` roda aqui, mas dá erro no SQLite antigo embutido num app. Qual reescrita funciona em qualquer versão e dá o mesmo resultado **com quaisquer dados**?',
            code: 'SELECT t.nome, g.nome FROM gatos g RIGHT JOIN tutores t ON t.id = g.tutor_id;',
            opts: [
              'SELECT t.nome, g.nome FROM tutores t LEFT JOIN gatos g ON t.id = g.tutor_id;',
              'SELECT t.nome, g.nome FROM gatos g LEFT JOIN tutores t ON t.id = g.tutor_id;',
              'SELECT t.nome, g.nome FROM gatos g JOIN tutores t ON t.id = g.tutor_id;',
              'SELECT t.nome, g.nome FROM gatos g FULL JOIN tutores t ON t.id = g.tutor_id;'
            ],
            a: 0,
            exp: '`A RIGHT JOIN B` = `B LEFT JOIN A`: troque as tabelas de lugar. Só trocar a palavra RIGHT por LEFT, mantendo a ordem, muda o lado preservado: viriam todos os gatos, inclusive os 2 de rua (com tutor NULL), e um tutor sem gato, se houvesse, sumiria. O `JOIN` simples até coincide com estes dados (todo tutor tem gato), mas deixaria de fora um tutor novo sem gato. O FULL JOIN também não existe nas versões antigas.'
          },
          {
            t: 'mc',
            q: '**Traduza para SQLite** este upsert do MySQL:',
            code: 'INSERT INTO estoque (produto_id, qtd) VALUES (7, 1)\nON DUPLICATE KEY UPDATE qtd = qtd + 1;',
            opts: [
              'INSERT INTO estoque (produto_id, qtd) VALUES (7, 1) ON CONFLICT(produto_id) DO UPDATE SET qtd = qtd + 1;',
              'INSERT INTO estoque (produto_id, qtd) VALUES (7, 1) ON DUPLICATE KEY UPDATE qtd = qtd + 1;',
              'MERGE INTO estoque ...;',
              'INSERT IGNORE INTO estoque (produto_id, qtd) VALUES (7, 1);'
            ],
            a: 0,
            exp: 'No SQLite, o upsert é `ON CONFLICT(coluna) DO UPDATE`. Dentro do SET, `qtd` sozinho é o valor que já estava gravado.'
          },
          {
            t: 'fill',
            q: 'Complete a função do SQLite que extrai a cidade de um texto JSON.',
            code: 'SELECT ___(\'{"cidade": "Recife"}\', \'$.cidade\');',
            a: ['json_extract', 'jsonb_extract'],
            exp: '`json_extract(json, caminho)` devolve o valor já como valor SQL (texto, número...). O caminho começa com `$` e diferencia maiúsculas: `\'$.Cidade\'` não acharia nada. Nas versões recentes também existe o operador `->>`: `\'{"cidade": "Recife"}\' ->> \'$.cidade\'`.'
          }
        ]
      },
      {
        title: 'Nível 5 · Administração e desempenho',
        items: [
          {
            t: 'predict',
            q: 'O que o plano mostra para esta busca (ainda sem índice em `nome`)?',
            db: 'gatos',
            code: 'EXPLAIN QUERY PLAN SELECT * FROM gatos WHERE nome = \'Frida\';',
            opts: [
              'SCAN gatos (lê a tabela toda)',
              'SEARCH gatos USING INDEX',
              'USE TEMP B-TREE FOR ORDER BY',
              'Nenhuma linha'
            ],
            a: 0,
            exp: '`SCAN` significa varredura completa. Com 25 linhas tudo bem; com 25 milhões, não.'
          },
          {
            t: 'predict',
            q: 'E depois de criar o índice, o que muda no plano?',
            db: 'gatos',
            code: 'CREATE INDEX idx_gatos_nome ON gatos(nome);\nEXPLAIN QUERY PLAN SELECT * FROM gatos WHERE nome = \'Frida\';',
            opts: [
              'SEARCH gatos USING INDEX idx_gatos_nome (nome=?)',
              'SCAN gatos',
              'SCAN idx_gatos_nome',
              'Erro: o índice só vale depois de reiniciar'
            ],
            a: 0,
            exp: '`SEARCH ... USING INDEX` indica busca direta pelo índice. O `?` representa o valor procurado.'
          },
          {
            t: 'query',
            q: 'Crie um índice chamado `idx_consultas_gato` na coluna `gato_id` da tabela `consultas`.',
            db: 'gatos',
            sol: 'CREATE INDEX idx_consultas_gato ON consultas(gato_id);',
            check: 'SELECT name, tbl_name FROM sqlite_schema WHERE type = \'index\' AND name = \'idx_consultas_gato\';',
            exp: 'Indexar colunas de chave estrangeira acelera JOINs e buscas como "todas as consultas da Frida".'
          },
          {
            t: 'query',
            q: 'Dentro de uma transação, transfira 100 da conta 2 para a conta 1 (dois UPDATEs em `contas`) e confirme.',
            db: 'banco',
            sol: 'BEGIN;\nUPDATE contas SET saldo = saldo - 100 WHERE id = 2;\nUPDATE contas SET saldo = saldo + 100 WHERE id = 1;\nCOMMIT;',
            check: 'SELECT id, saldo FROM contas ORDER BY id;',
            hint: 'BEGIN; ... ; COMMIT;',
            exp: 'Com a transação, ou as duas alterações acontecem, ou nenhuma. Sem `BEGIN`, o SQLite confirma cada comando sozinho.'
          },
          {
            t: 'mc',
            q: 'Qual é o isolamento das transações no SQLite?',
            opts: ['SERIALIZABLE', 'READ COMMITTED', 'REPEATABLE READ', 'READ UNCOMMITTED'],
            a: 0,
            exp: 'Como só um escritor trabalha por vez, as transações se comportam como se rodassem uma depois da outra. Os servidores costumam começar em READ COMMITTED (o MySQL, em REPEATABLE READ).'
          },
          {
            t: 'mc',
            q: 'Para que serve o `VACUUM` no SQLite?',
            opts: [
              'Reconstrói o arquivo do banco, devolvendo ao sistema o espaço de páginas livres',
              'Apaga as tabelas vazias',
              'Atualiza as estatísticas do otimizador',
              'Desfaz a última transação'
            ],
            a: 0,
            exp: 'Depois de apagar muitos dados, o arquivo não encolhe sozinho. `VACUUM` resolve, mas reescreve o arquivo inteiro.'
          },
          {
            t: 'mc',
            q: 'O que fazem `ANALYZE` e `PRAGMA optimize` no SQLite?',
            opts: [
              'Coletam estatísticas (tabela sqlite_stat1) para o otimizador escolher melhores índices',
              'Mostram o plano de execução',
              'Compactam o arquivo',
              'Verificam a integridade'
            ],
            a: 0,
            exp: 'A recomendação oficial é rodar `PRAGMA optimize` de tempos em tempos, por exemplo ao fechar a conexão. Para integridade, existe `PRAGMA integrity_check`.'
          },
          {
            t: 'mc',
            q: 'Como dar a um colega permissão só de leitura num banco SQLite?',
            opts: [
              'Não existe GRANT: o controle é pelas permissões do arquivo ou pela aplicação',
              'GRANT SELECT ON gatos TO colega;',
              'CREATE USER colega READONLY;',
              '.grant colega'
            ],
            a: 0,
            exp: 'O SQLite não tem usuários. Abrir o arquivo em modo somente leitura (`sqlite3 -readonly gatos.db`) ajuda, mas não é uma permissão de banco.'
          },
          {
            t: 'mc',
            q: 'Você criou chaves estrangeiras, mas o SQLite deixou inserir um gato com `tutor_id = 999`, que não existe. Por quê?',
            opts: [
              'A verificação de chaves estrangeiras vem desligada; é preciso PRAGMA foreign_keys = ON em cada conexão',
              'O SQLite não aceita chaves estrangeiras',
              'Faltou COMMIT',
              'O tutor 999 foi criado automaticamente'
            ],
            a: 0,
            exp: 'Por compatibilidade, o padrão continua desligado. Muitas bibliotecas ligam a verificação logo ao abrir o banco.'
          },
          {
            t: 'mc',
            q: 'Onde fica a lógica que, em outros bancos, estaria numa procedure (procedimento armazenado)?',
            opts: [
              'Na aplicação (ou em gatilhos), porque o SQLite não tem procedures',
              'Em CREATE PROCEDURE',
              'Em blocos PL/SQL',
              'Em DO $$ ... $$'
            ],
            a: 0,
            exp: 'Como o SQLite roda dentro do programa, a própria aplicação faz o papel da procedure. Gatilhos (`CREATE TRIGGER`) cobrem regras automáticas.'
          },
          {
            t: 'mc',
            q: 'O que muda com `PRAGMA journal_mode = WAL;`?',
            opts: [
              'Leitores continuam lendo enquanto um escritor grava, melhorando a concorrência',
              'Permite vários escritores ao mesmo tempo',
              'Desliga as transações',
              'Criptografa o arquivo'
            ],
            a: 0,
            exp: 'No modo WAL (*write-ahead log*), as gravações vão para um arquivo à parte. Ainda é um escritor por vez, mas ninguém precisa parar de ler.'
          },
          {
            t: 'match',
            q: 'Revisão geral: ligue cada banco ao seu nível de isolamento padrão.',
            pairs: [
              ['PostgreSQL', 'READ COMMITTED'],
              ['MySQL (InnoDB)', 'REPEATABLE READ'],
              ['SQLite', 'SERIALIZABLE']
            ],
            exp: 'Oracle e SQL Server (instalado) também começam em READ COMMITTED; no Azure SQL Database o padrão é READ COMMITTED com `READ_COMMITTED_SNAPSHOT` ligado, em que as leituras usam versões. Saber isso evita surpresas ao migrar uma aplicação de um banco para outro.'
          }
        ]
      }
    ]
  }
};
