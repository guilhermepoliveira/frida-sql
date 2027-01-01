# Frida — especificação de conteúdo

Frida é um app Android offline para aprender SQL do zero até o nível de trabalho. A mascote é a Frida, uma gata preta (arte do dono do app) com seis expressões: **inocente** ("Que vaso?"), **desconfiada** ("Que barulho foi esse?"), **ofendida** ("Você me tirou do colo."), **caçadora** ("Mosca. Dois metros."), **faminta** ("Faz dez minutos que não como!") e **derretida** ("Só mais um pouquinho."). O pôster dela diz "Já tava assim quando eu cheguei." (ao lado de um vaso derrubado).

O app roda SQL de verdade com **SQLite 3.54 (sql.js)**, inclusive funções de janela, CTEs recursivas, `RETURNING`, `UPSERT`, `RIGHT/FULL JOIN`, `STRICT`, funções matemáticas, JSON (`json_extract`, `->>`), `strftime`, `date()`.

## Regras gerais

- **Todo o texto em português do Brasil**, claro, simpático e direto. Didático sem ser infantil. Use "você".
- A Frida pode aparecer com humor leve em cards e explicações (uma frase, não exagere). Ex.: "A Frida aprova esse WHERE. Ela também filtra quem pode fazer carinho."
- Escreva **conteúdo original**. Pode pesquisar em fontes confiáveis (documentação oficial do SQLite, PostgreSQL, MySQL, SQL Server, Oracle; o padrão SQL), mas não copie trechos.
- Precisão técnica é obrigatória. Se algo varia entre bancos, diga isso.
- Cada explicação (`exp`) diz **por que** a resposta certa é certa e, quando útil, por que a errada mais tentadora está errada. Uma a três frases.
- Mantenha a dificuldade crescente e cubra os erros comuns de iniciantes (NULL com `=`, `WHERE` x `HAVING`, `COUNT(*)` x `COUNT(col)`, JOIN que duplica linhas, ordem de execução lógica, divisão inteira etc.).
- Nomes de tabelas/colunas sempre do jeito exato dos bancos de exemplo (veja abaixo).

## Formato dos arquivos

Cada arquivo é JavaScript puro, carregado por `<script>`, e só acrescenta dados no objeto global `FR`:

```js
window.FR = window.FR || {};
FR.units = (FR.units || []).concat([ /* ... */ ]);
```

Use apenas dados (objetos, arrays, strings). Use template strings (crases) para textos com várias linhas e escape crases internas como `\``. Nada de funções, `import` ou chamadas de rede.

## Tipos de item (exercícios)

Todo item tem `t` (tipo). Campos opcionais comuns: `hint` (dica curta), `exp` (explicação mostrada depois da resposta).

| t | Campos | Como é corrigido |
|---|---|---|
| `card` | `title`, `md` | Tela de ensino (sem correção). Use 1–3 cards por lição antes dos exercícios e entre blocos. |
| `mc` | `q`, `code?`, `opts` (2–4 strings), `a` (índice da certa, base 0), `exp` | Escolha única. O app embaralha as opções. |
| `predict` | `q`, `db`, `code`, `opts`, `a`, `exp` | Igual a `mc`, mas mostra o código e deixa espiar as tabelas do banco `db`. `code` precisa rodar sem erro. |
| `fill` | `q`, `code` (com exatamente um `___`), `a` (array de respostas aceitas), `exp` | Compara sem diferenciar maiúsculas, ignorando espaços extras e `;` final. Liste variações aceitáveis em `a`. |
| `order` | `q`, `tokens` (na ordem correta), `extra?` (distratores), `exp` | O aluno toca os blocos na ordem. Use 4–9 tokens; blocos podem ter várias palavras (ex.: `"GROUP BY"`). |
| `match` | `q`, `pairs` (3–5 pares `[esquerda, direita]`), `exp?` | Ligar colunas. |
| `query` | `q`, `db`, `sol`, `ordered?`, `starter?`, `setup?`, `check?`, `alt?`, `allowEmpty?`, `hint?`, `exp` | O aluno escreve SQL que roda no banco `db`. O resultado é comparado com o de `sol`: mesmo nº de colunas e mesmos valores (números arredondados a 2 casas; nomes de colunas ignorados). Se `ordered: true` a ordem das linhas importa (use só quando o enunciado pede ordenação). `starter` = código inicial no editor. `setup` = SQL extra rodado antes. Para INSERT/UPDATE/DELETE/DDL use `check`: uma consulta rodada depois do código do aluno e depois da `sol`, e os dois resultados são comparados. `alt` = soluções alternativas (o validador confere que dão o mesmo resultado). |

Enunciados de `query` devem dizer exatamente **quais colunas e em que ordem** o resultado deve ter, e a ordenação quando importar. Ex.: "Liste `nome` e `peso_kg` dos gatos com mais de 5 kg, do mais pesado para o mais leve."

### Mini-markdown aceito em `md` (cards, tutoriais, introduções)

- Parágrafos separados por linha em branco; `**negrito**`, `*itálico*`, `` `código` ``
- `### Título` (só nível 3)
- Listas com `- ` ou `1. `
- `> texto` vira um balão de dica da Frida
- Tabelas simples com `|` (primeira linha = cabeçalho, segunda = `|---|---|`)
- Bloco de código só para mostrar: três crases + `sql` em linha própria … três crases
- **Bloco executável**: três crases + `sql:NOMEDOBANCO` (ex.: ` ```sql:gatos `). O app mostra um botão "Executar" que roda o código no banco e mostra a tabela. O código precisa rodar sem erro (o validador confere).

## Bancos de exemplo (datasets)

Definidos em `app/www/js/datasets.js` (não edite). Veja o esquema, as contagens e linhas de exemplo com:

```
npm run schema      # ou: node scripts/schema.js loja
```

- `gatos`: tutores, gatos (com `tutor_id` NULL para gatos de rua), consultas (veterinário), petiscos (um com estoque NULL, um com 0), consumo. A Frida é o gato id 1 (tutores Guilherme e Giovana).
- `loja`: clientes (3 sem e-mail; clientes 12, 28 e 29 nunca compraram), categorias, produtos (2 inativos), pedidos (status pendente/pago/enviado/entregue/cancelado), itens_pedido, pagamentos.
- `rh`: departamentos (um sem local, um sem funcionários), funcionarios (hierarquia por `gerente_id`, CEO sem gerente, 1 sem e-mail), projetos (alguns com `fim` NULL), alocacoes, historico_salarios.
- `streaming`: usuarios, titulos (filmes e séries), avaliacoes (nota 1–5), visualizacoes.
- `banco`: contas (uma com saldo negativo), transacoes.


## Validação (obrigatória)

Depois de escrever, rode e corrija até ficar com **0 erros** (avisos de "resultado vazio" só são aceitos com `allowEmpty: true` intencional):

```
node scripts/validate.js app/www/js/content/SEU_ARQUIVO.js   # ou npm run validate para tudo
```

## Estruturas por área

### Trilha (units)

```js
FR.units = (FR.units || []).concat([{
  id: 'u01', n: 1, title: 'Primeiros passos', desc: 'O que é um banco de dados e como ele guarda tabelas.',
  color: 'pink',            // pink | mustard | lavender | mint | orange | red
  mood: 'inocente',         // expressão da Frida na capa da unidade
  lessons: [
    { id: 'u01l1', title: 'Tabelas, linhas e colunas', db: 'gatos', items: [ /* 8 a 12 itens, com 1–3 cards */ ] },
  ]
}]);
```

Cada lição: 8–12 itens, começando por 1–2 cards curtos (no máximo ~120 palavras cada, com um exemplo), depois exercícios variados (misture mc, fill, order, predict, match e query; lições a partir da unidade 2 devem ter pelo menos 3 `query`). A última lição de cada unidade é uma revisão/desafio ("Chefão"). Ids: `uNNlM`.

### Contra o Tempo (timed)

`FR.timed = { 1: [...], 2: [...], ..., 7: [...] }` (níveis: 1 fácil, 2 meio fácil, 3 quase médio, 4 médio, 5 meio difícil, 6 difícil, 7 derrete cérebro). Só itens rápidos de resolver em 5–25 s: `mc`, `predict`, `fill` (e `order` curtos). ~40 itens por nível.

### Lição do Dia (daily)

`FR.daily = [ { title, topic, card: { title, md }, items: [5 itens] } ]` — micro-lição de 2–3 minutos: um card e 5 exercícios rápidos (pode ter 1 `query` simples). ~30 lições, cada uma com um tema prático diferente (dicas do dia a dia de quem trabalha com SQL).

### Simulador de Bancos (dialects)

```js
FR.dialects = {
  postgres: { name: 'PostgreSQL', short: 'Postgres', prompt: 'frida=#', color: '#336791',
    intro: `md: história curta, onde é usado, o que o torna especial`,
    levels: [ { title: 'Nível 1 · Conectando', items: [ ... ] }, ... 5 níveis ] },
  mysql: {...}, sqlserver: {...}, oracle: {...}, sqlite: {...}
};
```

O app mostra os itens dentro de um "terminal" com o prompt de cada banco. Itens de `fill`/`mc`/`order` sobre a sintaxe própria de cada um (limitar linhas, autoincremento, concatenação, datas, upsert, agregação de strings, tipos, catálogo do sistema, comandos do cliente como `\dt`, `SHOW TABLES`, `sp_help`, `DESC`, `.tables`), e para `sqlite` também `query`.

### Tutoriais

`FR.tutorials = [ { id: 'tut-joins', cat: 'Consultas', title, level: 1..5, mins, summary, md, quiz?: [itens] } ]` — artigos completos (600–1500 palavras), com exemplos executáveis ` ```sql:banco `.

### Entrevistas, Caça ao Bug e Mistério

```js
FR.interviews = [ { id: 'int-01', title, level: 1..5, tags: ['join','janela'], db, q, sol, ordered, hints: ['dica 1','dica 2'], exp } ];
FR.bugs = [ { id: 'bug-01', title, level: 1..5, db, q, broken, sol, ordered, hint, exp } ];   // broken = consulta com defeito que o aluno corrige
FR.mystery = { title, intro, db: 'caso', steps: [ { story, q, sol, ordered, hint } | { t: 'answer', story, q, a: ['respostas aceitas'] } ], ending };
```

### Tabelas na própria questão (`show`)
Qualquer item pode ter `show: [...]` para exibir tabelas na própria tela, acima das opções/código. Cada entrada é o nome de uma tabela do banco do item (mostra as 6 primeiras linhas e o total) ou um `SELECT` que mostra exatamente o recorte necessário (ex.: `'SELECT id, nome, tutor_id FROM gatos LIMIT 5'`, ou só as linhas citadas: `'SELECT id, nome, tutor_id FROM gatos WHERE nome IN (\'Simba\', \'Mel\')'`). O banco é o `db` do item ou da lição; com `setup`, o setup roda antes. Use sempre que a pessoa precisar ver colunas ou valores para responder (perguntas sobre quais colunas existem, em que tabela está um dado, quantas linhas, valores NULL, chaves). O botão "Ver tabelas" aparece sozinho quando o item tem código, `show`, é `predict`, ou cita o nome de uma tabela do banco.

### Respostas que diferenciam maiúsculas (`case`)
Em `fill`, `case: true` faz a comparação respeitar maiúsculas e acentos (continua ignorando espaços extras e o `;` final). Use quando a caixa muda o sentido: comandos do psql (`\dt` × `\dT`), comandos de ponto do sqlite3, formatos do strftime (`%m` × `%M`), caminhos JSON. Liste então todas as grafias válidas em `a`.

### Projeto final e testes de comportamento (`probes`)
`FR.project = { title, db, intro, stages: [ { title, card, setup?, items: [...] } ], ending }` (em `js/content/project.js`, com o banco `hotel`). Cada item roda depois da **solução de referência de tudo o que vem antes**: o app (Content.build) e o validador juntam, na ordem, o `setup` de cada etapa, o `setup` de cada item e o `sol` de cada `query` anterior. Por isso um erro numa etapa nunca passa para a seguinte, e o `setup` de um item só precisa do que é novo nele. As chaves no índice são `pfE#I` (etapa, item).

Um `query` pode ter `probes` em vez de `check`: uma lista de `['rótulo', 'SQL']` rodada depois do código (de quem estuda e da `sol`), cada um num SAVEPOINT e com `PRAGMA foreign_keys = ON`. Cada teste vira uma linha `[rótulo, resultado]`: `aceito` (rodou), `recusado` (uma restrição ou um gatilho barrou), o primeiro valor devolvido (num SELECT) ou `erro: ...` (tabela ou coluna inexistente, sintaxe). O efeito de um teste fica para os seguintes. A correção compara as duas listas na ordem, e a tela mostra ao aluno a tabela dos testes no banco dele. Use para modelagem, índices e gatilhos: qualquer desenho que cumpra as regras passa. Escreva rótulos que digam o esperado ("tutor sem nome é recusado") e use valores de teste que qualquer desenho válido aceite.
