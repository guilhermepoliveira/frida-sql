// Frida — trilha principal, unidades 1 a 8 (fundamentos de SQL).
// Gerado a partir de dados puros; somente objetos, arrays e strings.
window.FR = window.FR || {};
FR.units = (FR.units || []).concat([
  {
    id: 'u01',
    n: 1,
    title: 'Primeiros passos',
    desc: 'O que são dados, bancos e tabelas — e o seu primeiro SELECT.',
    color: 'pink',
    mood: 'inocente',
    lessons: [
      {
        id: 'u01l1',
        title: 'Dados, bancos e SGBDs',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Dado, banco e SGBD',
            md: `**Dado** é um fato registrado: o nome de uma gata, o peso dela, a data de uma consulta. Um **banco de dados** guarda esses fatos organizados, para que dê para encontrar, juntar e atualizar tudo depois.

Ninguém mexe nos arquivos do banco diretamente. Quem faz isso é o **SGBD** (Sistema Gerenciador de Banco de Dados): ele guarda os dados, faz valer as regras de cada coluna, controla quem vê o quê, coordena várias pessoas mexendo ao mesmo tempo e responde às perguntas que você faz em **SQL**.

Aqui no app roda o SQLite, um SGBD que cabe dentro do celular. Toque em **Executar** e faça sua primeira pergunta:

\`\`\`sql:gatos
SELECT nome, peso_kg FROM gatos;
\`\`\`

> Eu também registro tudo: horário da ração, lado quente do sofá, quem me deve carinho.`
          },
          {
            t: 'mc',
            q: 'A clínica guarda tudo numa planilha compartilhada. Três atendentes editam ao mesmo tempo, e alguém digitou "quatro" no peso de um gato. O que um SGBD faria de diferente?',
            opts: [
              'Pode recusar um valor fora da regra da coluna e coordena as edições simultâneas',
              'Corrigiria sozinho qualquer erro de digitação, como "Simab" em vez de "Simba"',
              'Deixaria só uma pessoa usar o banco por vez',
              'Nada: SGBD e planilha são a mesma coisa com nomes diferentes'
            ],
            a: 0,
            exp: 'O SGBD faz valer as regras que você define (tipo, campo obrigatório, valor único) e coordena acessos simultâneos sem travar todo mundo. Ele não adivinha intenção: um nome digitado errado, mas válido, continua errado. (No SQLite, a checagem rígida de tipo exige tabelas STRICT, assunto da unidade 12.)'
          },
          {
            t: 'card',
            title: 'Tabelas que apontam umas para as outras',
            md: `Nos bancos **relacionais**, cada assunto tem sua **tabela**. No banco *gatos*, tutores ficam numa tabela e gatos em outra. Em vez de repetir o nome e o telefone do tutor em cada gato, a linha do gato guarda só o número do tutor, o \`tutor_id\`:

| gatos: nome | tutor_id |
|---|---|
| Frida | 1 |
| Luna | 1 |
| Simba | 4 |

| tutores: id | nome |
|---|---|
| 1 | Guilherme e Giovana |
| 4 | Diego Rocha |

De quem é o Simba? Siga o número: 4 → Diego Rocha. Assim, cada informação mora em **um lugar só**.

> Relacionamento saudável: eu mando, o Guilherme e a Giovana obedecem.`
          },
          {
            t: 'mc',
            q: 'Abaixo, três gatos e três tutores do banco. Siga o `tutor_id`: quem é o tutor da **Mel**?',
            show: ['SELECT id, nome, tutor_id FROM gatos WHERE id IN (8, 13, 16)', 'SELECT id, nome FROM tutores WHERE id IN (2, 7, 8)'],
            opts: ['Gabriela Costa', 'Heitor Martins', 'Bruno Lima', 'Não dá para saber: o nome do tutor não está na linha da Mel'],
            a: 0,
            exp: 'O tutor_id da Mel é 7, e o tutor de id 7 é a Gabriela Costa. Quem marcou Heitor usou o id da própria Mel (8): esse número identifica a gata, não o tutor.'
          },
          {
            t: 'mc',
            q: 'Agora no sentido contrário. Abaixo, alguns gatos do banco com o `tutor_id` de cada um. Quais deles são do Guilherme e da Giovana (tutor 1)?',
            show: ['SELECT id, nome, tutor_id FROM gatos WHERE id IN (1, 2, 3, 4, 5, 13, 15, 25)'],
            opts: ['Frida, Luna e Lola', 'Só a Frida', 'Frida, Tom e Mia', 'Nenhum: quem guarda os gatos de cada tutor é a tabela tutores'],
            a: 0,
            exp: 'Frida, Luna e Lola têm tutor_id 1. Quem aponta é o gato: várias linhas de gatos podem ter o mesmo tutor_id (um tutor, muitos gatos). A tabela tutores não guarda nada sobre os gatos; a ligação está toda em gatos.tutor_id. Quem marcou só a Frida imaginou que cada tutor tem um gato só; Frida, Tom e Mia são os gatos de id 1, 2 e 3, o que confunde o id do gato com o do tutor.'
          },
          {
            t: 'mc',
            q: 'Olhe as colunas das duas tabelas abaixo. Qual pergunta **precisa** de `gatos` e de `tutores` ao mesmo tempo para ser respondida?',
            show: ['SELECT id, nome, cor, peso_kg, tutor_id FROM gatos WHERE id IN (1, 4, 5)', 'SELECT id, nome, cidade, telefone FROM tutores LIMIT 4'],
            opts: [
              'Em que cidade mora o tutor do Simba?',
              'Quanto pesa o Simba?',
              'Qual é o telefone do Diego Rocha?',
              'Quantos gatos são pretos?'
            ],
            a: 0,
            exp: 'Peso e cor estão em gatos; telefone está em tutores. Já a cidade do tutor do Simba exige ir de gatos (tutor_id 4) até tutores (id 4, que mora em São Paulo). Juntar tabelas assim é o JOIN, da unidade 7.'
          },
          {
            t: 'mc',
            q: 'Imagine uma tabela única em que cada gato carrega o telefone do tutor. Guilherme e Giovana têm três gatos (Frida, Luna e Lola) e trocaram de telefone. Quantas linhas precisam mudar na tabela única e no modelo com `tutores` separada?',
            opts: ['3 na tabela única; 1 no modelo separado', '1 nas duas', '3 nas duas', 'Nenhuma: o banco atualiza sozinho'],
            a: 0,
            exp: 'Na tabela única o telefone se repete em cada gato: 3 alterações. Separado, ele mora numa só linha de tutores, e os gatos só apontam para ela pelo tutor_id: 1 alteração.'
          },
          {
            t: 'mc',
            q: 'Na tabela única, a atendente atualizou o telefone na linha da Frida e na da Luna, mas esqueceu a da Lola. Qual é agora o telefone do Guilherme e da Giovana?',
            opts: [
              'Não dá para saber: há dois telefones gravados',
              'O novo, porque aparece em mais linhas',
              'O antigo, porque foi gravado primeiro',
              'O banco percebe a contradição e desfaz a alteração'
            ],
            a: 0,
            exp: 'É uma anomalia de atualização: a informação repetida ficou contraditória, e o banco não tem como saber qual versão vale (maioria não é regra). Evitar essa repetição é o motivo de separar as tabelas; isso tem nome, normalização, e aparece na unidade 13.'
          }
        ]
      },
      {
        id: 'u01l2',
        title: 'Tabelas, linhas e colunas',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Anatomia de uma tabela',
            md: `Uma **tabela** parece uma planilha com regras:

- cada **coluna** é um atributo, com nome e tipo (ex.: \`nome\`, \`peso_kg\`);
- cada **linha** (ou *registro*) é um item: um gato.

| id | nome | cor | peso_kg |
|---|---|---|---|
| 1 | Frida | preta | 4.2 |
| 2 | Tom | cinza | 5.8 |

A tabela \`gatos\` tem 25 linhas, e toda linha tem as mesmas colunas. Se um valor não existe ou ninguém informou, ele fica **NULL**: ausente, que não é zero nem texto vazio.`
          },
          {
            t: 'card',
            title: 'Chave primária',
            md: `Como o banco diferencia duas gatas com o mesmo nome? Pela **chave primária** (*primary key*): uma coluna (ou combinação de colunas) com valor **único** em cada linha e **nunca NULL**.

Na tabela \`gatos\`, a chave primária é \`id\`. A Frida é o gato \`id = 1\`, e só ela. É esse número que as outras tabelas usam para apontar para ela, como \`consultas.gato_id\`.

Às vezes mais de uma coluna (ou combinação) identificaria a linha; uma delas é escolhida para ser a chave primária. Muitos sistemas preferem um \`id\` sem significado (chave *substituta*), porque nome, telefone e e-mail mudam ou se repetem. Na unidade 13 você vê quando uma chave *natural* (do próprio negócio) também serve.

> Eu sou única. O banco só confirmou.`
          },
          {
            t: 'predict',
            q: 'Esta consulta mostra **tudo** da tabela `petiscos`, que aparece inteira logo abaixo. Qual é o tamanho do resultado?',
            db: 'gatos',
            show: ['SELECT * FROM petiscos'],
            code: 'SELECT * FROM petiscos;',
            opts: ['8 linhas e 5 colunas', '5 linhas e 8 colunas', '8 linhas e 8 colunas', '40 linhas e 1 coluna'],
            a: 0,
            exp: 'Cada petisco é uma linha (8) e cada atributo é uma coluna: id, nome, sabor, preco e estoque (5). Linha = um item; coluna = uma característica de todos os itens.'
          },
          {
            t: 'predict',
            q: 'A tabela `tutores` tem 12 tutores, e 3 deles estão sem telefone (veja o começo da tabela abaixo). Quantas linhas esta consulta devolve?',
            db: 'gatos',
            show: ['SELECT id, nome, telefone FROM tutores LIMIT 6'],
            code: 'SELECT nome, telefone FROM tutores;',
            opts: ['12', '9', '3', '15'],
            a: 0,
            exp: 'Carla Mendes, Felipe Alves e João Pereira aparecem com telefone NULL, mas aparecem: as 12 linhas continuam no resultado. NULL é um valor ausente numa coluna, não uma linha a menos. Quem marcou 9 tirou do resultado quem não tem telefone.'
          },
          {
            t: 'mc',
            q: 'Na tabela `petiscos`, o Patê Carne tem `estoque` 0 e o Petisco Dental tem `estoque` NULL. Qual leitura está certa?',
            show: ['SELECT nome, estoque FROM petiscos WHERE id IN (5, 8)'],
            opts: [
              'O Patê Carne está esgotado; do Petisco Dental não sabemos quanto há',
              'Os dois estão esgotados',
              'O Petisco Dental está esgotado; o estoque do Patê Carne é desconhecido',
              'NULL e 0 são a mesma coisa no banco'
            ],
            a: 0,
            exp: '0 é um número: sabemos que não há nada. NULL é ausência de valor: ninguém informou. Confundir os dois gera relatórios errados, e o SQL trata cada um de um jeito nos filtros (unidade 3) e nas contas (unidades 5 e 6).'
          },
          {
            t: 'mc',
            q: 'A clínica quer uma coluna que identifique cada tutor para sempre. Por que `telefone` seria uma má chave primária?',
            opts: [
              'Pode faltar, mudar com o tempo e se repetir entre pessoas',
              'Porque mistura números, espaços e símbolos como o hífen',
              'Porque chave primária precisa ser um número inteiro',
              'Seria uma boa chave: cada tutor tem o seu telefone'
            ],
            a: 0,
            exp: 'Chave primária precisa ser única, sempre preenchida e, de preferência, estável. Três tutores nem têm telefone, e telefones mudam: se a chave mudasse, tudo que aponta para ela (como gatos.tutor_id) teria de mudar junto. Por isso muitos sistemas usam um id sem significado.'
          },
          {
            t: 'mc',
            q: 'A Frida foi ao veterinário mais uma vez. Onde essa consulta nova deve ser registrada?',
            opts: [
              'Numa linha nova da tabela `consultas`, com `gato_id` = 1',
              'Numa coluna nova em `gatos`, chamada `consulta3`',
              'No campo `motivo` de uma consulta antiga, separada por vírgula',
              'Numa tabela nova, só para as consultas da Frida'
            ],
            a: 0,
            exp: 'Cada consulta é um item, e itens viram linhas. Criar a coluna consulta3 obriga a mudar a tabela a cada visita; juntar várias coisas num campo impede filtrar e somar; uma tabela por gato vira um caos. Em consultas, a Frida pode ter quantas linhas precisar.'
          },
          {
            t: 'mc',
            q: 'O gato Zeca tem `tutor_id` NULL. O que isso significa?',
            opts: [
              'Nenhum tutor está ligado a ele',
              'O tutor dele é o de id 0, o tutor padrão',
              'O Zeca foi apagado, mas a linha ficou no banco',
              'O tutor dele foi cadastrado com o nome NULL'
            ],
            a: 0,
            exp: 'NULL representa ausência de valor. Não é zero (não existe tutor 0) nem um texto: significa "não existe" ou "não sabemos". No banco, é assim que ficam os gatos de rua atendidos pela clínica, que não têm tutor.'
          },
          {
            t: 'mc',
            q: 'A tabela `consumo` registra cada vez que um gato comeu um petisco, e não tem coluna `id` (veja as primeiras linhas abaixo). O que poderia identificar cada linha?',
            show: ['SELECT gato_id, petisco_id, data, quantidade FROM consumo LIMIT 6'],
            opts: [
              'A combinação gato_id + petisco_id + data',
              'Só a coluna gato_id',
              'A combinação gato_id + petisco_id',
              'Nada: toda tabela precisa de uma coluna id'
            ],
            a: 0,
            exp: 'Uma chave pode ser composta por várias colunas. gato_id sozinho se repete (a Frida, gato 1, come muitas vezes), e até gato_id + petisco_id se repete (1 e 6 aparecem em dois dias). A combinação gato + petisco + data pode ser a chave se a regra do negócio for "um registro por gato, petisco e dia". Nos nossos dados ela nunca se repete, o que combina com essa regra; mas quem decide a chave é a regra, e os dados só mostram quando ela é quebrada.'
          }
        ]
      },
      {
        id: 'u01l3',
        title: 'SQL e os tipos de dados',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'SQL é declarativo',
            md: `SQL é uma linguagem **declarativa**: você diz **o que** quer, não **como** buscar.

\`\`\`sql:gatos
SELECT nome FROM gatos;
\`\`\`

Você não escreveu "abra o arquivo, leia linha por linha…". O SGBD escolhe o caminho sozinho (isso se chama *plano de execução*). Palavras-chave como \`SELECT\` funcionam em maiúsculas ou minúsculas; escrevê-las em maiúsculas é só convenção, para ler melhor.

> É como pedir sachê: eu não explico onde fica o armário. Só miro e espero.`
          },
          {
            t: 'card',
            title: 'Tipos básicos',
            md: `Cada coluna guarda um tipo de valor, e o jeito de escrever muda:

| Tipo | Como escrever |
|---|---|
| Texto | \`'Frida'\` (aspas simples) |
| Inteiro | \`25\` |
| Decimal | \`4.2\` (ponto, não vírgula!) |
| Data | \`'2021-06-14'\` (texto AAAA-MM-DD) |
| Ausente | \`NULL\` (sem aspas) |

O SQLite tem a função \`typeof()\`, que diz o tipo de um valor:

\`\`\`sql:gatos
SELECT typeof('Frida'), typeof(25), typeof(4.2), typeof('2021-06-14');
\`\`\`

O SQLite não tem tipo próprio para datas: mesmo numa coluna declarada \`DATE\`, o valor fica como texto (o costume é AAAA-MM-DD, o formato ISO) ou como número. Postgres, MySQL, SQL Server e Oracle têm \`DATE\`, mas cada um tem regras próprias para ler uma data escrita como texto.`
          },
          {
            t: 'mc',
            q: 'Você escreveu `SELECT nome FROM gatos;`. Quem decide **como** os dados serão lidos (por onde começar, se usa algum atalho, em que ordem)?',
            opts: [
              'O SGBD, sozinho: você só descreveu o resultado',
              'Você, escrevendo os passos nas linhas seguintes',
              'Ninguém: o SQL sempre lê os gatos na ordem em que foram cadastrados',
              'O app, que traduz o SQL para outra linguagem'
            ],
            a: 0,
            exp: 'SQL é declarativo: o otimizador do SGBD escolhe o caminho (o plano de execução). Por isso nenhuma ordem de linhas é garantida sem ORDER BY, assunto da unidade 4.'
          },
          {
            t: 'mc',
            q: 'Como escrever o texto **Frida** em SQL?',
            opts: ['\'Frida\'', 'Frida', '"Frida" (sempre)', '(Frida)'],
            a: 0,
            exp: 'Textos vão entre aspas simples. Sem aspas, Frida seria lido como o nome de uma coluna (e daria erro). Aspas duplas, no padrão SQL, são para nomes de colunas e tabelas, não para valores.'
          },
          {
            t: 'predict',
            q: 'Alguém quis mostrar o número quatro vírgula dois e escreveu assim. O que aparece?',
            db: 'gatos',
            code: 'SELECT 4,2;',
            opts: ['Duas colunas: 4 e 2', 'Uma coluna: 4.2', 'Uma coluna: 4,2', 'Erro de sintaxe'],
            a: 0,
            exp: 'A vírgula separa itens de uma lista, então o banco entende dois números, 4 e 2. Não dá erro, e é isso que torna o engano perigoso. Decimal em SQL usa ponto: 4.2.'
          },
          {
            t: 'predict',
            q: 'O que esta consulta mostra?',
            db: 'gatos',
            code: 'SELECT typeof(4.2), typeof(\'4.2\');',
            opts: ['real e text', 'real e real', 'text e text', 'integer e text'],
            a: 0,
            exp: 'Sem aspas, 4.2 é número (real). Com aspas, vira texto, mesmo parecendo número. E texto compara de outro jeito, como você vai ver daqui a pouco.'
          },
          {
            t: 'predict',
            q: 'E aqui, qual é o tipo de cada valor?',
            db: 'gatos',
            code: 'SELECT typeof(NULL), typeof(\'NULL\'), typeof(\'\');',
            opts: ['null, text e text', 'null, null e null', 'text, text e text', 'null, text e null'],
            a: 0,
            exp: 'NULL sem aspas é a ausência de valor. \'NULL\' entre aspas é só um texto de quatro letras, e \'\' é um texto vazio: os dois existem. Arquivos importados às vezes trazem a palavra NULL como texto, e o banco não a trata como valor ausente.'
          },
          {
            t: 'predict',
            q: 'O SQLite responde 1 para verdadeiro e 0 para falso. O que esta comparação dá?',
            db: 'gatos',
            code: 'SELECT \'10\' < \'9\' AS menor;',
            opts: ['1 (verdadeiro)', '0 (falso)', 'NULL', 'Erro'],
            a: 0,
            exp: 'Entre aspas são textos, comparados caractere a caractere: \'1\' vem antes de \'9\', então \'10\' < \'9\' é verdadeiro. Sem aspas, 10 < 9 daria 0. É por isso que números guardados como texto saem fora de ordem nos relatórios.'
          },
          {
            t: 'predict',
            q: 'As duas colunas perguntam se 1º de janeiro de 2022 vem **antes** de 31 de dezembro de 2021 (o certo seria 0, falso). O que aparece?',
            db: 'gatos',
            code: 'SELECT \'01/01/2022\' < \'31/12/2021\' AS br,\n       \'2022-01-01\' < \'2021-12-31\' AS iso;',
            opts: ['br = 1 e iso = 0', 'br = 0 e iso = 0', 'br = 1 e iso = 1', 'br = 0 e iso = 1'],
            a: 0,
            exp: 'Datas aqui são texto, comparado caractere a caractere. Em DD/MM/AAAA, \'0\' < \'3\' decide logo: 1, resposta errada. Em AAAA-MM-DD o ano vem primeiro, depois o mês e o dia, então a ordem do texto é a do calendário: 0, certo.'
          }
        ]
      },
      {
        id: 'u01l4',
        title: 'Seu primeiro SELECT',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'SELECT * FROM',
            md: `A consulta mais simples do mundo:

\`\`\`sql:gatos
SELECT * FROM gatos;
\`\`\`

- \`SELECT\` = "me mostre"
- \`*\` = "todas as colunas"
- \`FROM gatos\` = "da tabela gatos"
- \`;\` = fim do comando

Toque em **Executar** e veja os 25 gatos. O \`*\` é ótimo para **explorar** uma tabela que você ainda não conhece.`
          },
          {
            t: 'card',
            title: 'Escolhendo colunas',
            md: `Quase nunca você precisa de tudo. Liste as colunas que quer, separadas por vírgula, na ordem em que devem aparecer:

\`\`\`sql:gatos
SELECT nome, cor FROM gatos;
\`\`\`

Em sistemas reais, evite \`SELECT *\`: ele traz dados que você não vai usar e quebra relatórios quando alguém adiciona uma coluna nova. Os nomes das colunas precisam ser **exatos**: espie as tabelas quando tiver dúvida.

> Eu também escolho: só sachê de atum, só o lado quente do sofá.`
          },
          {
            t: 'fill',
            q: 'Você vai usar a tabela `petiscos` pela primeira vez e quer ver **tudo** o que ela guarda. Complete.',
            code: 'SELECT ___ FROM petiscos;',
            a: ['*', 'id, nome, sabor, preco, estoque', 'id,nome,sabor,preco,estoque', 'petiscos.*'],
            exp: 'O asterisco traz todas as colunas: ótimo para explorar uma tabela nova. Num relatório de verdade, liste só as colunas de que precisa.'
          },
          {
            t: 'fill',
            q: 'A recepção quer a lista com o nome de cada **tutor**. Complete com a tabela certa.',
            code: 'SELECT nome FROM ___;',
            a: ['tutores'],
            exp: 'Depois de FROM vem a tabela. As tabelas gatos e petiscos também têm uma coluna nome, mas trariam nomes de gatos e de petiscos: o nome da coluna não diz de quem ela é; a tabela diz.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra `nome` e `raca` de todos os gatos.',
            tokens: ['SELECT', 'nome,', 'raca', 'FROM', 'gatos;'],
            extra: ['WHERE', '*'],
            exp: 'Ordem fixa: SELECT colunas FROM tabela. As colunas são separadas por vírgula, e não há vírgula depois da última.'
          },
          {
            t: 'query',
            q: 'A recepção quer conferir o cadastro completo: mostre **todas as colunas** de todos os tutores.',
            db: 'gatos',
            sol: 'SELECT * FROM tutores;',
            starter: 'SELECT ',
            exp: 'SELECT * FROM tutores devolve as 12 linhas com todas as 5 colunas.'
          },
          {
            t: 'query',
            q: 'O veterinário quer acompanhar o peso dos pacientes: liste `nome` e `peso_kg` de todos os gatos (nessa ordem de colunas).',
            db: 'gatos',
            sol: 'SELECT nome, peso_kg FROM gatos;',
            exp: 'A ordem das colunas no SELECT é a ordem em que elas aparecem no resultado: nome primeiro, depois peso_kg.'
          },
          {
            t: 'query',
            q: 'Para montar a vitrine da lojinha da clínica, liste `nome`, `sabor` e `preco` de todos os petiscos.',
            db: 'gatos',
            sol: 'SELECT nome, sabor, preco FROM petiscos;',
            exp: 'Três colunas, separadas por vírgulas, sem vírgula depois da última. O estoque e o id ficaram de fora porque a vitrine não precisa deles.'
          },
          {
            t: 'mc',
            q: 'O que há de errado nesta consulta?',
            code: 'SELECT nome, cor, FROM gatos;',
            opts: ['Sobrou uma vírgula antes do FROM', 'Faltou o asterisco', 'FROM deveria vir antes do SELECT', 'Não há nada de errado'],
            a: 0,
            exp: 'A vírgula separa colunas; depois da última não vai vírgula, e o banco reclama de erro de sintaxe perto do FROM. É um dos erros mais comuns ao apagar uma coluna da lista.'
          },
          {
            t: 'mc',
            q: 'O que acontece ao rodar esta consulta?',
            code: 'SELECT nome, raça FROM gatos;',
            opts: [
              'Erro: a coluna raça não existe',
              'Mostra nome e raca: o banco ignora o acento',
              'Mostra só a coluna nome, sem avisar',
              'Mostra a coluna raça com NULL em todas as linhas'
            ],
            a: 0,
            exp: 'O nome da coluna precisa ser exatamente o que foi criado: raça e raca são nomes diferentes, e o banco responde "no such column". O erro é bom: ele avisa na hora, em vez de devolver algo errado.'
          }
        ]
      },
      {
        id: 'u01l5',
        title: 'Chefão: Primeiros passos',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Hora do Chefão!',
            md: `Revisão rápida antes da batalha:

- banco guarda; SGBD administra; SQL pergunta;
- tabela = linhas (itens) × colunas (atributos); chave primária identifica cada linha;
- NULL é ausência de valor, não zero;
- texto e datas entre aspas simples, decimal com ponto;
- \`SELECT colunas FROM tabela;\`

> Se errar, tudo bem. Eu também erro o pulo às vezes. Finjo que foi de propósito.`
          },
          {
            t: 'mc',
            q: 'A recepção quer a ficha de contato dos tutores: nome e telefone. Qual consulta faz isso?',
            opts: [
              'SELECT nome, telefone FROM tutores;',
              'SELECT \'nome\', \'telefone\' FROM tutores;',
              'SELECT nome, telefone, FROM tutores;',
              'SELECT tutores FROM nome, telefone;'
            ],
            a: 0,
            exp: 'Colunas sem aspas, separadas por vírgula, e a tabela depois do FROM. Com aspas simples, \'nome\' vira um texto fixo repetido em cada linha, não a coluna; a vírgula antes do FROM é erro de sintaxe; e a última inverte tabela e colunas.'
          },
          {
            t: 'mc',
            q: 'A coluna `desde` guarda quando cada tutor chegou à clínica (AAAA-MM-DD). Entre os quatro tutores abaixo, quem é o **mais antigo** na clínica?',
            show: ['SELECT nome, desde FROM tutores WHERE id IN (1, 3, 6, 12)'],
            opts: ['Felipe Alves', 'Guilherme e Giovana', 'Carla Mendes', 'Marcos Ribeiro'],
            a: 0,
            exp: 'No formato AAAA-MM-DD basta comparar o ano primeiro: 2017 (Felipe) é o menor, antes de 2018 (Carla). Guilherme e Giovana aparecem primeiro na lista, mas a posição da linha não diz nada sobre a data.'
          },
          {
            t: 'query',
            q: 'Para o cadastro da clínica, liste `id`, `nome` e `cor` de todos os gatos.',
            db: 'gatos',
            sol: 'SELECT id, nome, cor FROM gatos;',
            exp: 'Você escolhe exatamente as colunas e a ordem delas.'
          },
          {
            t: 'query',
            q: 'A recepção vai ligar para os tutores: mostre `nome` e `telefone` de todos eles. Repare em quem não tem telefone.',
            db: 'gatos',
            sol: 'SELECT nome, telefone FROM tutores;',
            exp: 'Três tutores aparecem com telefone NULL: o valor não foi informado. A linha deles continua no resultado.'
          },
          {
            t: 'query',
            q: 'O financeiro quer revisar os atendimentos: liste `data`, `motivo` e `valor` de todas as consultas veterinárias (tabela `consultas`).',
            db: 'gatos',
            sol: 'SELECT data, motivo, valor FROM consultas;',
            exp: 'São 60 consultas. A mesma receita vale para qualquer tabela: escolha as colunas e diga de onde vêm.'
          },
          {
            t: 'predict',
            q: 'O que acontece ao rodar esta consulta?',
            db: 'gatos',
            code: 'select NOME from GATOS;',
            opts: [
              'Funciona e mostra os nomes dos gatos',
              'Erro: palavras-chave devem estar em maiúsculas',
              'Erro: a tabela GATOS não existe',
              'Mostra os nomes em maiúsculas'
            ],
            a: 0,
            exp: 'No SQLite, palavras-chave e nomes de tabelas e colunas não diferenciam maiúsculas de minúsculas, e os valores aparecem como estão gravados. Em outros bancos pode importar: no PostgreSQL, nomes criados entre aspas ("Gatos") passam a diferenciar, e no MySQL em Linux os nomes de tabelas costumam diferenciar.'
          },
          {
            t: 'mc',
            q: 'A tabela `gatos` tem 25 linhas. Quantas linhas `SELECT nome FROM gatos;` devolve?',
            opts: ['25', '1', '11', 'Depende de quantos nomes diferentes existem'],
            a: 0,
            exp: 'Escolher colunas não reduz linhas: cada gato continua sendo uma linha, só que com menos colunas. Para filtrar linhas, você vai usar o WHERE na unidade 3; para tirar repetições, o DISTINCT na unidade 2.'
          },
          {
            t: 'mc',
            q: 'Qual afirmação sobre chave primária está **errada**?',
            opts: [
              'Ela pode se repetir se o nome for diferente',
              'Ela identifica cada linha',
              'Ela não pode ser NULL',
              'Pode ser composta por mais de uma coluna'
            ],
            a: 0,
            exp: 'A chave primária nunca se repete, não importa o valor das outras colunas: é ela que outras tabelas usam para apontar para uma linha.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra `nome`, `cidade` e `desde` de todos os tutores.',
            tokens: ['SELECT', 'nome,', 'cidade,', 'desde', 'FROM', 'tutores'],
            extra: ['gatos', 'WHERE'],
            exp: 'SELECT, a lista de colunas separada por vírgulas, FROM e a tabela.'
          }
        ]
      }
    ]
  },
  {
    id: 'u02',
    n: 2,
    title: 'SELECT sem medo',
    desc: 'Colunas, apelidos, contas, DISTINCT e a ordem em que o SQL pensa.',
    color: 'mustard',
    mood: 'desconfiada',
    lessons: [
      {
        id: 'u02l1',
        title: 'Colunas e apelidos (AS)',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Dando apelidos com AS',
            md: `O nome que aparece no topo de cada coluna do resultado pode ser trocado com **AS** (um *alias*, ou apelido):

\`\`\`sql:gatos
SELECT nome AS gata, peso_kg AS peso FROM gatos;
\`\`\`

O alias muda só o **resultado**: a tabela continua com as colunas originais.

O \`AS\` é opcional (\`SELECT nome gata\` também funciona), mas escrevê-lo deixa a consulta mais legível.`
          },
          {
            t: 'card',
            title: 'Alias com espaço',
            md: `Quer um apelido com espaço, acento ou outros caracteres especiais? Use **aspas duplas**:

\`\`\`sql:gatos
SELECT nome AS "Nome do gato" FROM gatos;
\`\`\`

Regra de ouro do SQL padrão:

- \`'aspas simples'\` → **valores** de texto
- \`"aspas duplas"\` → **nomes** (colunas, tabelas, aliases)

Exceções: no MySQL, por padrão, aspas duplas delimitam **texto**; lá os nomes vão entre crases (\`\` \`nome\` \`\`). O SQL Server também aceita colchetes (\`[nome]\`).

> Eu tenho vários apelidos: Frida, Fridinha, "sai da mesa"…`
          },
          {
            t: 'mc',
            q: 'Um colega rodou estes dois comandos, um depois do outro. O que acontece no segundo?',
            code: `SELECT nome AS gata FROM gatos;
SELECT gata FROM gatos;`,
            opts: [
              'Erro: o apelido gata valeu só na primeira consulta',
              'Mostra os nomes, porque a coluna foi renomeada para gata',
              'Mostra a palavra gata repetida em cada linha',
              'Mostra só as linhas em que o nome é gata'
            ],
            a: 0,
            exp: 'O AS muda só o rótulo do resultado daquela consulta; a tabela continua com a coluna nome. Renomear de verdade é com ALTER TABLE (unidade 12).'
          },
          {
            t: 'fill',
            q: 'Complete para que a coluna `cidade` apareça como `local`.',
            code: 'SELECT nome, cidade ___ local FROM tutores;',
            a: ['AS'],
            exp: 'AS dá o apelido. Ele é opcional (cidade local também funcionaria), mas escrevê-lo deixa claro que local é um alias, e não uma coluna esquecida.'
          },
          {
            t: 'mc',
            q: 'Qual alias segue o padrão SQL para ter um espaço no nome?',
            opts: [
              'SELECT peso_kg AS "Peso em kg" FROM gatos;',
              'SELECT peso_kg AS \'Peso em kg\' FROM gatos;',
              'SELECT peso_kg AS Peso em kg FROM gatos;',
              'SELECT peso_kg AS (Peso em kg) FROM gatos;'
            ],
            a: 0,
            exp: 'Aspas duplas delimitam identificadores. O SQLite (e o MySQL) até toleram aspas simples num alias, mas no padrão elas são para valores de texto. Sem aspas, o espaço quebra a consulta.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos tutores com o apelido `tutor` e a `cidade` com o apelido `mora_em` (nessa ordem).',
            db: 'gatos',
            sol: 'SELECT nome AS tutor, cidade AS mora_em FROM tutores;',
            exp: 'O app não confere os nomes das colunas, só os valores; mesmo assim, o hábito do AS deixa seus relatórios bem mais claros.'
          },
          {
            t: 'query',
            q: 'Mostre `nome` e `raca` de todos os gatos, chamando `raca` de `"Raça"`.',
            db: 'gatos',
            sol: 'SELECT nome, raca AS "Raça" FROM gatos;',
            exp: 'Aspas duplas permitem acentos, espaços e maiúsculas no apelido (no MySQL, use crases).'
          },
          {
            t: 'query',
            q: 'Para um relatório do financeiro, liste `data` e `valor` das consultas veterinárias, com os rótulos `dia` e `"Valor em R$"`.',
            db: 'gatos',
            sol: 'SELECT data AS dia, valor AS "Valor em R$" FROM consultas;',
            exp: 'Um alias por coluna, logo depois dela. Com espaço, o apelido precisa de aspas duplas. O app confere os valores, não os rótulos, mas quem lê o relatório agradece.'
          },
          {
            t: 'predict',
            q: 'Qual o nome da coluna no resultado?',
            db: 'gatos',
            code: 'SELECT cor tom FROM gatos;',
            opts: ['tom', 'cor', 'cor tom', 'Dá erro'],
            a: 0,
            exp: 'Sem AS, um nome logo depois da coluna também vira alias. Por isso esquecer uma vírgula (cor tom em vez de cor, tom) não dá erro: só renomeia!'
          },
          {
            t: 'predict',
            q: 'Um colega trocou as aspas. O que aparece?',
            db: 'gatos',
            code: 'SELECT \'cor\' FROM gatos;',
            opts: ['25 linhas, todas com o texto cor', '25 linhas com a cor de cada gato', '1 linha com o texto cor', 'Erro: nome de coluna precisa de aspas duplas'],
            a: 0,
            exp: 'Aspas simples criam um valor de texto, e um valor fixo no SELECT se repete em cada linha da tabela. Para a coluna, escreva cor sem aspas (ou "cor", com aspas duplas).'
          }
        ]
      },
      {
        id: 'u02l2',
        title: 'Contas nas colunas',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'O SELECT faz contas',
            md: `Uma coluna do resultado pode ser uma **expressão**: contas com \`+ - * /\` e \`%\` (resto da divisão).

\`\`\`sql:loja
SELECT nome, preco, estoque,
       preco * estoque AS valor_em_estoque
FROM produtos;
\`\`\`

A conta é feita **linha a linha**. A tabela não muda: o resultado é calculado na hora.`
          },
          {
            t: 'card',
            title: 'Literais e SELECT sem tabela',
            md: `Você pode selecionar valores fixos (**literais**):

\`\`\`sql:loja
SELECT 'Frida' AS gata, 7 * 6 AS resposta, 10 % 3 AS resto;
\`\`\`

No SQLite, Postgres, MySQL e SQL Server dá para fazer \`SELECT\` sem \`FROM\`: vira uma calculadora, ótima para testar uma conta antes de usá-la numa consulta. No Oracle tradicional é preciso usar a tabela fictícia \`dual\`: \`SELECT 7 * 6 FROM dual\`.

> Atenção: no SQLite, \`7 / 2\` dá **3** (divisão de inteiros). Use \`7 / 2.0\` para ter 3.5. Voltaremos a isso na unidade 5.`
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'loja',
            code: 'SELECT 10 + 5 * 2 AS conta;',
            opts: ['20', '30', '25', '17'],
            a: 0,
            exp: 'Multiplicação vem antes da soma, como na matemática: 5 * 2 = 10, mais 10 = 20. Use parênteses para mudar a ordem: (10 + 5) * 2 = 30.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado no SQLite?',
            db: 'loja',
            code: 'SELECT 7 / 2 AS divisao;',
            opts: ['3', '3.5', '4', 'Erro'],
            a: 0,
            exp: 'Inteiro dividido por inteiro dá inteiro (a parte decimal é descartada). Postgres e SQL Server fazem o mesmo; o MySQL daria 3.5000, e o Oracle, 3.5.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `preco` e o **preço com 20% de desconto** (`preco * 0.8`) de todos os produtos.',
            db: 'loja',
            sol: 'SELECT nome, preco, preco * 0.8 AS preco_desconto FROM produtos;',
            alt: ['SELECT nome, preco, preco - preco * 0.2 FROM produtos;', 'SELECT nome, preco, preco * 80 / 100 FROM produtos;'],
            exp: 'Multiplicar por 0.8 é o mesmo que tirar 20%. O resultado é comparado com 2 casas decimais.'
          },
          {
            t: 'query',
            q: 'Para cada item de pedido, mostre `pedido_id`, `produto_id` e o **subtotal** (`quantidade * preco_unit`).',
            db: 'loja',
            sol: 'SELECT pedido_id, produto_id, quantidade * preco_unit AS subtotal FROM itens_pedido;',
            exp: 'Cada linha de itens_pedido vira uma linha no resultado, com a conta feita ali mesmo.'
          },
          {
            t: 'query',
            q: 'A loja vai dar **10% de desconto** e depois somar **R$ 15** de embalagem em cada produto. Liste `nome`, `preco` e o preço final.',
            db: 'loja',
            sol: 'SELECT nome, preco, preco * 0.9 + 15 AS preco_final FROM produtos;',
            alt: ['SELECT nome, preco, (preco * 0.9) + 15 FROM produtos;', 'SELECT nome, preco, 15 + preco * 0.9 FROM produtos;'],
            hint: 'Primeiro o desconto (multiplicar), depois a embalagem (somar). Precisa de parênteses ou a precedência já resolve?',
            exp: 'preco * 0.9 + 15 já faz o desconto antes da soma, porque a multiplicação tem precedência. A armadilha é preco * (0.9 + 15): isso multiplicaria o preço por 15,9.'
          },
          {
            t: 'query',
            q: 'Use o banco como calculadora, sem tabela: mostre em uma linha o total de 3 unidades de 49.90 com 10% de desconto (`3 * 49.90 * 0.9`) e quantas caixas **completas** de 12 dá para montar com 100 unidades (`100 / 12`). Duas colunas, nessa ordem.',
            db: 'loja',
            sol: 'SELECT 3 * 49.90 * 0.9, 100 / 12;',
            exp: 'SELECT sem FROM devolve uma linha só: 134.73 e 8. Aqui a divisão inteira trabalha a seu favor: 8 caixas completas (as 4 unidades que sobram seriam 100 % 12).'
          },
          {
            t: 'fill',
            q: 'Complete para obter o **resto** da divisão de 17 por 5 (resultado: 2).',
            code: 'SELECT 17 ___ 5;',
            a: ['%'],
            exp: 'O operador % devolve o resto da divisão: 17 = 3 × 5 + 2. Útil para saber se um número é par (n % 2 = 0). No Oracle não existe %: use MOD(17, 5).'
          },
          {
            t: 'mc',
            q: 'Qual consulta dá **3.5**?',
            opts: ['SELECT 7 / 2.0;', 'SELECT 7 / 2;', 'SELECT 7 % 2;', 'SELECT (7 / 2) * 1.0;'],
            a: 0,
            exp: 'Basta um dos lados ser decimal para a divisão ser decimal. Em (7 / 2) * 1.0 a divisão inteira acontece primeiro e o resultado é 3.0; 7 % 2 é o resto, 1.'
          }
        ]
      },
      {
        id: 'u02l3',
        title: 'DISTINCT: sem repetição',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Removendo duplicatas',
            md: `Quais cores de gato existem no banco? \`SELECT cor FROM gatos\` mostra 25 linhas, com "preta" várias vezes. Use **DISTINCT**:

\`\`\`sql:gatos
SELECT DISTINCT cor FROM gatos;
\`\`\`

O DISTINCT vem logo depois do SELECT e remove linhas **idênticas** do resultado.

Por que ele existe? Na teoria relacional, uma tabela é um **conjunto**: sem ordem e sem repetição. No SQL, tabelas e resultados são **multiconjuntos**: aceitam linhas repetidas (uma tabela sem chave pode guardar duas linhas idênticas). O DISTINCT transforma o resultado num conjunto.

> 9 cores no banco, e a mais elegante é a preta. Fato científico.`
          },
          {
            t: 'card',
            title: 'DISTINCT em várias colunas',
            md: `Com várias colunas, o DISTINCT olha a **combinação**:

\`\`\`sql:gatos
SELECT DISTINCT raca, cor FROM gatos;
\`\`\`

"SRD preta" e "SRD laranja" são combinações diferentes, então as duas aparecem.

O **NULL** conta como um valor para o DISTINCT: todos os NULLs viram uma única linha.`
          },
          {
            t: 'predict',
            q: 'Abaixo, a tabela `petiscos` inteira. Quantas linhas esta consulta devolve?',
            db: 'gatos',
            show: ['SELECT nome, sabor FROM petiscos'],
            code: 'SELECT DISTINCT sabor FROM petiscos;',
            opts: ['7', '8', '1', '6'],
            a: 0,
            exp: 'São 8 petiscos, mas frango aparece duas vezes (Sachê Frango e Petisco Dental). O DISTINCT deixa uma linha por sabor diferente: 7. Ele não junta sabores "parecidos", como peixe e salmão: só textos idênticos.'
          },
          {
            t: 'query',
            q: 'Liste as **raças** diferentes de gato (uma coluna, `raca`, sem repetição).',
            db: 'gatos',
            sol: 'SELECT DISTINCT raca FROM gatos;',
            exp: 'DISTINCT remove as repetições: 11 raças.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: quais clientes já fizeram pelo menos um pedido? Liste os `cliente_id` da tabela `pedidos`, sem repetição.',
            db: 'loja',
            sol: 'SELECT DISTINCT cliente_id FROM pedidos;',
            exp: 'Cada cliente aparece em pedidos uma vez por compra; o DISTINCT deixa um de cada: 37 clientes. Os 3 que faltam (de 40) nunca compraram, e achar quem falta é trabalho do LEFT JOIN, na unidade 7.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: liste as combinações distintas de `cidade` e `estado` dos clientes (duas colunas, nessa ordem).',
            db: 'loja',
            sol: 'SELECT DISTINCT cidade, estado FROM clientes;',
            exp: 'O DISTINCT vale para a linha inteira do resultado: 13 combinações de cidade e estado.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: quais métodos de pagamento já foram usados? Mostre a coluna `metodo`, sem repetição.',
            db: 'loja',
            sol: 'SELECT DISTINCT metodo FROM pagamentos;',
            exp: 'Três métodos: pix, cartão e boleto.'
          },
          {
            t: 'predict',
            q: 'Cada um dos 12 tutores tem pelo menos um gato, e dois gatos não têm tutor (abaixo). Quantas linhas aparecem?',
            db: 'gatos',
            show: ['SELECT id, nome, tutor_id FROM gatos WHERE tutor_id IS NULL'],
            code: 'SELECT DISTINCT tutor_id FROM gatos;',
            opts: ['13', '12', '25', '14'],
            a: 0,
            exp: 'São 12 tutores diferentes mais uma linha com NULL (Zeca e Fumaça não têm tutor). DISTINCT agrupa os NULLs em uma linha só: por isso não são 14.'
          },
          {
            t: 'mc',
            q: 'O veterinário pediu as cores de gato sem repetição, e um colega escreveu `SELECT DISTINCT nome, cor FROM gatos;`. Voltaram 25 linhas. Por quê?',
            opts: [
              'Com nome junto, cada par nome + cor é único',
              'O DISTINCT só funciona com uma coluna de cada vez',
              'O DISTINCT vale só para a primeira coluna, nome',
              'Faltou escrever DISTINCT também antes de cor'
            ],
            a: 0,
            exp: 'O DISTINCT olha a linha inteira do resultado. Com nome junto, nenhuma linha se repete. Para as cores, selecione só cor: SELECT DISTINCT cor FROM gatos (9 linhas). DISTINCT se escreve uma vez, logo depois de SELECT.'
          },
          {
            t: 'predict',
            q: 'Antes, o banco tinha 9 cores, todas em minúsculas (como `\'preta\'`). Uma atendente cadastrou a gata Pantera com a cor `\'Preta\'`, com P maiúsculo (o comando já rodou antes da consulta). Quantas cores diferentes aparecem agora?',
            db: 'gatos',
            setup: 'INSERT INTO gatos (id, nome, raca, cor, nascimento, peso_kg, tutor_id, castrado) VALUES (26, \'Pantera\', \'SRD\', \'Preta\', \'2025-01-10\', 3.5, NULL, 0);',
            code: 'SELECT DISTINCT cor FROM gatos;',
            opts: ['10', '9', '11', '26'],
            a: 0,
            exp: 'Para o banco, \'Preta\' e \'preta\' são textos diferentes, então o DISTINCT mantém os dois: as 9 cores de antes mais 1. Dado digitado sem padrão é comum no trabalho real; padronizar o texto (com LOWER, na unidade 5) resolve.'
          }
        ]
      },
      {
        id: 'u02l4',
        title: 'Comentários e a ordem do SQL',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Comentários e ponto e vírgula',
            md: `Comentários são ignorados pelo banco e ajudam quem lê:

\`\`\`sql:gatos
-- comentário de uma linha
SELECT nome, /* comentário no meio */ peso_kg
FROM gatos;  -- até o fim da linha
\`\`\`

O \`;\` separa comandos. Numa consulta isolada, ele é opcional em muitas ferramentas; com vários comandos seguidos, costuma ser obrigatório. Termine sempre com \`;\`: é um bom hábito.`
          },
          {
            t: 'card',
            title: 'Ordem escrita x ordem lógica',
            md: `Você **escreve** nesta ordem:

\`SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT\`

Mas o banco **pensa** em outra:

1. \`FROM\` (de onde vêm os dados)
2. \`WHERE\` (filtra linhas)
3. \`GROUP BY\` / \`HAVING\` (agrupa)
4. \`SELECT\` (calcula colunas e aliases, depois o \`DISTINCT\`)
5. \`ORDER BY\` (ordena)
6. \`LIMIT\` (corta)

Por isso um alias criado no SELECT funciona no ORDER BY, mas no padrão SQL **não** funciona no WHERE. (O SQLite aceita como extensão, mas Postgres, MySQL, SQL Server e Oracle dão erro.)`
          },
          {
            t: 'mc',
            q: 'Qual linha é um comentário válido em SQL?',
            opts: ['-- isto é um comentário', '// isto é um comentário', '# isto é um comentário (em todos os bancos)', '<!-- comentário -->'],
            a: 0,
            exp: 'Dois hífens são o comentário de linha do padrão SQL. O # só funciona no MySQL (e no MariaDB); // e <!-- --> não são SQL.'
          },
          {
            t: 'order',
            q: 'Coloque as cláusulas na **ordem lógica** em que o banco as executa.',
            tokens: ['FROM', 'WHERE', 'SELECT', 'ORDER BY', 'LIMIT'],
            exp: 'Primeiro, o banco descobre a tabela (FROM); depois filtra (WHERE), monta as colunas (SELECT), ordena (ORDER BY) e, por último, corta (LIMIT).'
          },
          {
            t: 'mc',
            q: 'Por que um alias do SELECT pode ser usado no ORDER BY?',
            opts: [
              'Porque o ORDER BY é executado depois do SELECT',
              'Porque o ORDER BY é executado antes do FROM',
              'Porque aliases são salvos na tabela',
              'Não pode: o ORDER BY só aceita nomes de coluna'
            ],
            a: 0,
            exp: 'Quando o banco chega ao ORDER BY, as colunas do SELECT (com seus apelidos) já existem.'
          },
          {
            t: 'query',
            q: 'O relatório precisa de `nome`, `cor`, `raca` e `peso_kg` dos gatos, nessa ordem. Um colega "desligou" parte da consulta com um comentário para testar e esqueceu de religar. Corrija.',
            db: 'gatos',
            starter: `SELECT nome, cor /* , raca,
       peso_kg */
FROM gatos;`,
            sol: 'SELECT nome, cor, raca, peso_kg FROM gatos;',
            hint: 'Tudo entre /* e */ é ignorado, mesmo atravessando linhas. O que ficou lá dentro?',
            exp: 'O comentário de bloco escondia raca e peso_kg. Comentar trechos é ótimo para testar, mas confira o que ficou de fora antes de entregar: o banco não reclama, só devolve menos colunas.'
          },
          {
            t: 'query',
            q: 'Mostre `nome` e o peso em **gramas** (`peso_kg * 1000`) de cada gato, nessa ordem.',
            db: 'gatos',
            sol: 'SELECT nome, peso_kg * 1000 AS gramas FROM gatos;',
            exp: 'Expressão + alias: o resultado é calculado no SELECT, linha a linha.'
          },
          {
            t: 'query',
            q: 'A equipe vai juntar a lista de petiscos com listas de outras lojas numa planilha e precisa saber de onde veio cada linha. Mostre `nome`, `preco` e `estoque` dos petiscos e uma quarta coluna com o texto fixo `\'clinica\'`.',
            db: 'gatos',
            sol: 'SELECT nome, preco, estoque, \'clinica\' AS origem FROM petiscos;',
            exp: 'Um literal no SELECT se repete em todas as linhas, e texto vai entre aspas simples. (Se você usou "clinica", com aspas duplas, e passou, foi uma tolerância antiga do SQLite: um nome que não existe vira texto. Em outros bancos dá erro de coluna inexistente.) Marcar a origem assim é muito usado quando se juntam resultados de lugares diferentes (você verá o UNION na unidade 8).'
          },
          {
            t: 'predict',
            q: 'Quantas colunas tem o resultado?',
            db: 'gatos',
            code: `SELECT nome, -- cor,
       raca
FROM gatos;`,
            opts: ['2', '3', '1', 'Erro de sintaxe'],
            a: 0,
            exp: 'Tudo depois de -- na mesma linha é comentário, inclusive "cor,". Sobram nome e raca.'
          },
          {
            t: 'mc',
            q: 'Esta consulta (o WHERE filtra linhas; você o verá a fundo na unidade 3) roda no SQLite, mas dá erro no PostgreSQL. Por quê?',
            code: `SELECT nome, peso_kg * 1000 AS gramas
FROM gatos
WHERE gramas > 5000;`,
            opts: [
              'O WHERE roda antes do SELECT e não conhece gramas',
              'O PostgreSQL não aceita contas dentro do SELECT',
              'Faltou um ORDER BY gramas antes do WHERE',
              'Apelidos só podem ter uma palavra em maiúsculas'
            ],
            a: 0,
            exp: 'Na ordem lógica, o WHERE vem antes do SELECT, então o alias ainda não nasceu. O SQLite aceita como extensão, mas o código portável repete a expressão: WHERE peso_kg * 1000 > 5000. Já no ORDER BY o alias funciona em todo banco, porque ele roda depois do SELECT.'
          }
        ]
      },
      {
        id: 'u02l5',
        title: 'Chefão: SELECT sem medo',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 2',
            md: `Você já sabe:

- escolher e renomear colunas (\`AS\`);
- fazer contas linha a linha;
- tirar duplicatas com \`DISTINCT\`;
- comentar e entender a ordem lógica.

Agora, no banco **loja**, com produtos, pedidos e clientes de verdade.

> Respire. Se travar, olhe as tabelas. Eu fico olhando a janela, e funciona.`
          },
          {
            t: 'query',
            q: 'Liste `id`, `nome` e `preco` dos produtos e uma quarta coluna com o preço **mais 15% de imposto** (`preco * 1.15`).',
            db: 'loja',
            sol: 'SELECT id, nome, preco, preco * 1.15 AS com_imposto FROM produtos;',
            exp: 'Somar 15% é multiplicar por 1.15 (100% + 15%).'
          },
          {
            t: 'query',
            q: 'Liste os **status** de pedido existentes, sem repetição (uma coluna, `status`).',
            db: 'loja',
            sol: 'SELECT DISTINCT status FROM pedidos;',
            exp: 'Cinco status: pendente, pago, enviado, entregue e cancelado.'
          },
          {
            t: 'query',
            q: 'O time de compras estima que cada produto vende **7 unidades por semana**. Liste `nome`, `estoque` e quantas semanas o estoque dura, **com casas decimais** (ex.: 60 unidades duram 8.57 semanas).',
            db: 'loja',
            sol: 'SELECT nome, estoque, estoque / 7.0 FROM produtos;',
            alt: ['SELECT nome, estoque, estoque * 1.0 / 7 FROM produtos;', 'SELECT nome, estoque, CAST(estoque AS REAL) / 7 FROM produtos;'],
            hint: 'estoque é uma coluna de inteiros. O que acontece quando você divide inteiro por inteiro no SQLite?',
            exp: 'estoque / 7 seria divisão inteira: 60 / 7 daria 8, escondendo meia semana de produto. Com 7.0, um dos lados é decimal e a divisão também: 8.57.'
          },
          {
            t: 'query',
            q: 'Para cada pedido, mostre `id`, `frete` e o frete em centavos (`frete * 100`).',
            db: 'loja',
            sol: 'SELECT id, frete, frete * 100 AS frete_centavos FROM pedidos;',
            exp: 'Guardar dinheiro em centavos inteiros é uma prática comum para evitar erros de arredondamento.'
          },
          {
            t: 'query',
            q: 'Liste as combinações distintas de `categoria_id` e `ativo` dos produtos (duas colunas, nessa ordem).',
            db: 'loja',
            sol: 'SELECT DISTINCT categoria_id, ativo FROM produtos;',
            exp: 'São 10 combinações: as 8 categorias com produtos ativos, mais Esportes e Papelaria, que também têm um produto inativo cada.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'loja',
            code: 'SELECT (2 + 3) * 4 - 10 / 4 AS x;',
            opts: ['18', '17.5', '15', '20'],
            a: 0,
            exp: '(2 + 3) * 4 = 20. 10 / 4 entre inteiros dá 2 no SQLite. 20 - 2 = 18.'
          },
          {
            t: 'mc',
            q: 'O gerente quer cada status de pedido uma vez só, numa coluna chamada `situacao`. Qual consulta entrega isso?',
            opts: [
              'SELECT DISTINCT status AS situacao FROM pedidos;',
              'SELECT DISTINCT \'status\' AS situacao FROM pedidos;',
              'SELECT status DISTINCT AS situacao FROM pedidos;',
              'SELECT DISTINCT status situacao, FROM pedidos;'
            ],
            a: 0,
            exp: 'DISTINCT logo depois de SELECT, a coluna sem aspas e o apelido com AS. Com \'status\' entre aspas simples, sai uma linha só com o texto status (o DISTINCT junta as 120 cópias iguais); DISTINCT depois da coluna é erro; e a vírgula antes do FROM também.'
          },
          {
            t: 'fill',
            q: 'Complete para dar o apelido `"Valor unitário"` à coluna.',
            code: 'SELECT preco_unit AS ___ FROM itens_pedido;',
            a: ['"Valor unitário"', '`Valor unitário`', '[Valor unitário]'],
            exp: 'Apelidos com espaço ou acento ficam entre aspas duplas (no MySQL, entre crases).'
          },
          {
            t: 'match',
            q: 'Ligue cada símbolo ao seu uso.',
            pairs: [
              ['\'texto\'', 'Valor de texto'],
              ['"nome"', 'Identificador (coluna, alias)'],
              ['--', 'Comentário de linha'],
              [';', 'Fim de comando'],
              ['%', 'Resto da divisão']
            ],
            exp: 'Aspas simples para valores, duplas para nomes. Trocar as duas é um erro comum.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra o `nome` e `preco * estoque`, com o apelido `total`, de cada produto.',
            tokens: ['SELECT', 'nome,', 'preco * estoque', 'AS', 'total', 'FROM', 'produtos;'],
            extra: ['DISTINCT', 'WHERE'],
            exp: 'SELECT coluna, expressão AS apelido FROM tabela.'
          }
        ]
      }
    ]
  },
  {
    id: 'u03',
    n: 3,
    title: 'Filtrando com WHERE',
    desc: 'Comparações, AND/OR/NOT, IN, BETWEEN, LIKE e o misterioso NULL.',
    color: 'lavender',
    mood: 'cacadora',
    lessons: [
      {
        id: 'u03l1',
        title: 'WHERE e comparações',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Filtrando linhas',
            md: `O \`WHERE\` fica depois do \`FROM\` e mantém só as linhas em que a condição é **verdadeira**:

\`\`\`sql:gatos
SELECT nome, peso_kg
FROM gatos
WHERE peso_kg >= 6;
\`\`\`

Operadores de comparação:

| Operador | Significa |
|---|---|
| \`=\` | igual |
| \`<>\` ou \`!=\` | diferente |
| \`>\`  \`<\` | maior, menor |
| \`>=\`  \`<=\` | maior ou igual, menor ou igual |

> Caçar a linha certa é comigo mesma.`
          },
          {
            t: 'card',
            title: 'Texto e datas no WHERE',
            md: `Texto e datas vão entre **aspas simples**:

\`\`\`sql:gatos
SELECT nome FROM gatos WHERE cor = 'branca';
SELECT nome, nascimento FROM gatos WHERE nascimento < '2018-01-01';
\`\`\`

No SQLite, a comparação \`=\` de texto **diferencia maiúsculas de minúsculas**: \`'Preta'\` não é igual a \`'preta'\`. (No MySQL e no SQL Server, com a *collation* padrão, que é a regra de comparação de texto, não diferencia.) Datas no formato AAAA-MM-DD podem ser comparadas com \`<\` e \`>\` normalmente.`
          },
          {
            t: 'fill',
            q: 'Complete para listar os gatos com **menos** de 3 kg.',
            code: 'SELECT nome FROM gatos WHERE peso_kg ___ 3;',
            a: ['<'],
            exp: 'O sinal < mantém só os pesos estritamente menores que 3: Pipoca, Biscoito e Lola.'
          },
          {
            t: 'mc',
            q: 'Qual operador significa **diferente** no padrão SQL?',
            opts: ['<>', '=!', '><', '=/='],
            a: 0,
            exp: '<> é o operador padrão. Quase todos os bancos também aceitam !=.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `peso_kg` dos gatos com **mais de 5 kg**.',
            db: 'gatos',
            sol: 'SELECT nome, peso_kg FROM gatos WHERE peso_kg > 5;',
            exp: 'Oito gatos passam pelo filtro. Note que o Zeca, com exatamente 5 kg, fica de fora: > é estritamente maior.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` de todos os gatos de cor `preta`.',
            db: 'gatos',
            sol: 'SELECT nome FROM gatos WHERE cor = \'preta\';',
            exp: 'Texto vai entre aspas simples e precisa estar escrito exatamente como no banco (\'preta\', em minúsculas): Frida, Luna, Salem e Lola.'
          },
          {
            t: 'query',
            q: 'A Nala nasceu em **2023-03-02**. Liste `nome` e `nascimento` dos gatos nascidos a partir desse dia (inclusive).',
            db: 'gatos',
            sol: 'SELECT nome, nascimento FROM gatos WHERE nascimento >= \'2023-03-02\';',
            exp: 'Datas ISO comparam corretamente como texto, e >= inclui o próprio dia: 6 gatos, de Nala a Lola. Com > a própria Nala ficaria de fora.'
          },
          {
            t: 'query',
            q: 'Tabela `consultas`: liste `gato_id`, `motivo` e `valor` das consultas com valor **diferente de 150**.',
            db: 'gatos',
            sol: 'SELECT gato_id, motivo, valor FROM consultas WHERE valor <> 150;',
            alt: ['SELECT gato_id, motivo, valor FROM consultas WHERE valor != 150;'],
            exp: '<> e != funcionam igual. Juntar com o nome do gato é assunto da unidade 7.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os gatos pretos do jeito que estão gravados no banco. Quantas linhas aparecem?',
            db: 'gatos',
            show: ['SELECT nome, cor FROM gatos WHERE cor = \'preta\''],
            code: 'SELECT nome FROM gatos WHERE cor = \'Preta\';',
            opts: ['0', '4', '1', 'Erro'],
            a: 0,
            exp: 'No banco a cor está gravada como \'preta\'. A comparação com = diferencia maiúsculas de minúsculas no SQLite, então \'Preta\' não encontra nada. Quem marcou 4 contou os gatos pretos como se a comparação ignorasse maiúsculas.'
          },
          {
            t: 'mc',
            q: 'A tutora pediu ração para gatos de **até 4 kg**. Qual filtro traduz o pedido?',
            opts: ['WHERE peso_kg <= 4', 'WHERE peso_kg < 4', 'WHERE peso_kg > 4', 'WHERE peso_kg = 4'],
            a: 0,
            exp: '"Até 4 kg" inclui o próprio 4, então é <=. Com < 4, a Nina, que pesa exatamente 4 kg, ficaria de fora (10 gatos em vez de 11). Traduzir "até", "a partir de" e "mais de" com cuidado evita muito relatório errado.'
          }
        ]
      },
      {
        id: 'u03l2',
        title: 'AND, OR, NOT e parênteses',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Combinando condições',
            md: `- \`A AND B\` → as **duas** precisam ser verdadeiras;
- \`A OR B\` → basta **uma**;
- \`NOT A\` → inverte.

\`\`\`sql:gatos
SELECT nome FROM gatos
WHERE cor = 'cinza' AND castrado = 1;
\`\`\`

Na tabela, \`castrado\` é 1 (sim) ou 0 (não). O SQLite não tem tipo booleano: usa inteiros.`
          },
          {
            t: 'card',
            title: 'Precedência: AND ganha do OR',
            md: `O \`AND\` é avaliado **antes** do \`OR\`, como multiplicação antes da soma. Então:

\`\`\`sql
WHERE raca = 'Persa' OR raca = 'Siamês' AND peso_kg > 5
\`\`\`

significa \`(qualquer Persa) OU (Siamês e mais de 5 kg)\` — e traz até a Princesa, Persa de 4,1 kg! Para dizer "Persa ou Siamês, com mais de 5 kg", use parênteses:

\`\`\`sql:gatos
SELECT nome, raca, peso_kg FROM gatos
WHERE (raca = 'Persa' OR raca = 'Siamês') AND peso_kg > 5;
\`\`\`

> Na dúvida, parênteses. Eles não custam nada, igual cochilo.`
          },
          {
            t: 'predict',
            q: 'Abaixo, todos os gatos pretos e laranja do banco. Quantos gatos a consulta devolve? (Sem parênteses!)',
            db: 'gatos',
            show: ['SELECT nome, raca, cor FROM gatos WHERE cor IN (\'preta\', \'laranja\')'],
            code: `SELECT nome, raca, cor FROM gatos
WHERE raca = 'SRD' AND cor = 'preta' OR cor = 'laranja';`,
            opts: ['7', '5', '3', '8'],
            a: 0,
            exp: 'O AND é feito antes: 3 SRD pretas (Frida, Luna e Lola) + todos os 4 gatos laranja (inclusive Simba, Maine Coon, e Garfield, Exótico) = 7. O Salem é preto, mas é Bombay, então fica de fora. Com parênteses seriam 5; 8 seria ignorar a raça e contar todos os gatos pretos e laranja mostrados.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos gatos pretos **e** castrados (`castrado = 1`).',
            db: 'gatos',
            sol: 'SELECT nome FROM gatos WHERE cor = \'preta\' AND castrado = 1;',
            exp: 'Frida, Luna e Salem. A Lola é preta, mas não é castrada.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `raca` e `cor` dos gatos **SRD** que sejam **pretos ou laranja**.',
            db: 'gatos',
            sol: 'SELECT nome, raca, cor FROM gatos WHERE raca = \'SRD\' AND (cor = \'preta\' OR cor = \'laranja\');',
            alt: ['SELECT nome, raca, cor FROM gatos WHERE (raca = \'SRD\' AND cor = \'preta\') OR (raca = \'SRD\' AND cor = \'laranja\');'],
            exp: 'Sem os parênteses o OR traria todos os gatos laranja, de qualquer raça.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `peso_kg` dos gatos com menos de 3 kg **ou** mais de 8 kg.',
            db: 'gatos',
            sol: 'SELECT nome, peso_kg FROM gatos WHERE peso_kg < 3 OR peso_kg > 8;',
            exp: 'Os extremos: os levinhos Pipoca, Biscoito e Lola e os grandalhões Simba e Thor. A Kiara, com exatamente 3 kg, fica de fora.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos gatos que **não** são SRD e **não** são castrados (`castrado = 0`).',
            db: 'gatos',
            sol: 'SELECT nome FROM gatos WHERE raca <> \'SRD\' AND castrado = 0;',
            alt: [
              'SELECT nome FROM gatos WHERE NOT raca = \'SRD\' AND NOT castrado = 1;',
              'SELECT nome FROM gatos WHERE NOT (raca = \'SRD\' OR castrado = 1);'
            ],
            exp: 'Pipoca e Kiara. Pela lei de De Morgan, NOT (A OR B) é o mesmo que NOT A AND NOT B.'
          },
          {
            t: 'mc',
            q: 'Qual expressão é equivalente a `NOT (cor = \'preta\' OR castrado = 1)`?',
            opts: [
              'cor <> \'preta\' AND castrado <> 1',
              'cor <> \'preta\' OR castrado <> 1',
              'cor = \'preta\' AND castrado = 1',
              'NOT cor = \'preta\' OR castrado = 1'
            ],
            a: 0,
            exp: 'De Morgan: negar um OR vira um AND com as duas partes negadas. Já NOT cor = \'preta\' OR castrado = 1 está errada porque o NOT só pega a primeira comparação.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que lista o nome dos gatos persas com mais de 5 kg.',
            tokens: ['SELECT nome', 'FROM gatos', 'WHERE raca = \'Persa\'', 'AND', 'peso_kg > 5'],
            extra: ['OR', 'NOT'],
            exp: 'As duas condições precisam valer ao mesmo tempo, por isso AND. Só o Tom passa.'
          },
          {
            t: 'predict',
            q: 'O pedido era "gatos laranja ou cinza com **mais de 6 kg**". Um colega escreveu a consulta abaixo. Olhando os gatos laranja e cinza do banco (tabelas abaixo), quais aparecem **sem que deveriam**?',
            db: 'gatos',
            show: ['SELECT nome, cor, peso_kg FROM gatos WHERE cor = \'laranja\'', 'SELECT nome, cor, peso_kg FROM gatos WHERE cor = \'cinza\''],
            code: `SELECT nome, cor, peso_kg FROM gatos
WHERE cor = 'laranja' OR cor = 'cinza' AND peso_kg > 6;`,
            opts: [
              'Mel e Paçoca, laranja com menos de 6 kg',
              'Tom e Zeca, cinza com menos de 6 kg',
              'Nenhum: a consulta está certa',
              'Bolinha, cinza com mais de 6 kg'
            ],
            a: 0,
            exp: 'NOT vem antes de AND, e AND antes de OR. Então a consulta lê "laranja (qualquer peso) OU (cinza E mais de 6 kg)": os cinza leves ficam de fora, mas Mel (4,7 kg) e Paçoca (3,7 kg) entram. O certo é (cor = \'laranja\' OR cor = \'cinza\') AND peso_kg > 6.'
          }
        ]
      },
      {
        id: 'u03l3',
        title: 'IN, BETWEEN e LIKE',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'IN e BETWEEN',
            md: `**IN** testa se o valor está numa lista (é um atalho para vários \`OR\`):

\`\`\`sql:gatos
SELECT nome, cor FROM gatos
WHERE cor IN ('branca', 'creme');
\`\`\`

**BETWEEN** testa um intervalo **inclusivo** nas duas pontas:

\`\`\`sql:gatos
SELECT nome, peso_kg FROM gatos
WHERE peso_kg BETWEEN 3 AND 4;
\`\`\`

É o mesmo que \`peso_kg >= 3 AND peso_kg <= 4\`. Ambos aceitam \`NOT\`: \`NOT IN\`, \`NOT BETWEEN\`.`
          },
          {
            t: 'card',
            title: 'LIKE: busca por padrão',
            md: `O **LIKE** compara texto com um padrão:

- \`%\` → qualquer sequência de caracteres (inclusive nenhuma)
- \`_\` → exatamente **um** caractere

\`\`\`sql:gatos
SELECT nome FROM gatos WHERE nome LIKE '%o';   -- termina com o
SELECT nome FROM gatos WHERE nome LIKE '_a%';  -- 2ª letra é a
\`\`\`

No SQLite, o LIKE **não diferencia maiúsculas de minúsculas**, mas só nas letras sem acento (A–Z). No PostgreSQL, o LIKE diferencia (para ignorar a diferença, existe o \`ILIKE\`); no MySQL e no SQL Server, depende da *collation*.`
          },
          {
            t: 'fill',
            q: 'Complete para pegar gatos com peso de 4 a 5 kg (inclusive).',
            code: 'SELECT nome FROM gatos WHERE peso_kg ___ 4 AND 5;',
            a: ['BETWEEN'],
            exp: 'BETWEEN a AND b inclui as duas pontas.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `raca` dos gatos das raças **Persa, Siamês ou Angorá**.',
            db: 'gatos',
            sol: 'SELECT nome, raca FROM gatos WHERE raca IN (\'Persa\', \'Siamês\', \'Angorá\');',
            alt: ['SELECT nome, raca FROM gatos WHERE raca = \'Persa\' OR raca = \'Siamês\' OR raca = \'Angorá\';'],
            exp: 'IN deixa a consulta mais curta que três ORs: Tom, Mia, Pipoca, Kiara, Princesa e Nina.'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste `data`, `motivo` e `valor` das consultas com valor **entre 200 e 300** (inclusive).',
            db: 'gatos',
            sol: 'SELECT data, motivo, valor FROM consultas WHERE valor BETWEEN 200 AND 300;',
            alt: ['SELECT data, motivo, valor FROM consultas WHERE valor >= 200 AND valor <= 300;'],
            exp: 'As 5 consultas de exatamente 200 entram, porque BETWEEN é inclusivo.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos petiscos cujo nome **começa** com a letra **P**.',
            db: 'gatos',
            sol: 'SELECT nome FROM petiscos WHERE nome LIKE \'P%\';',
            exp: '\'P%\' = começa com P, seguido de qualquer coisa: Patê Carne e Petisco Dental. Com \'%P%\' viria também o Crocante de Peixe, que tem P no meio do nome.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos gatos cuja **segunda letra** é `i`.',
            db: 'gatos',
            sol: 'SELECT nome FROM gatos WHERE nome LIKE \'_i%\';',
            exp: 'O _ ocupa exatamente uma posição: Mia, Simba, Pipoca, Kiara, Biscoito e Nina.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `raca` dos gatos que **não** são SRD nem Persa (use NOT IN).',
            db: 'gatos',
            sol: 'SELECT nome, raca FROM gatos WHERE raca NOT IN (\'SRD\', \'Persa\');',
            exp: 'NOT IN exclui os valores da lista: sobram 12 gatos. (Cuidado com NULL dentro da lista: veremos essa armadilha na unidade 8.)'
          },
          {
            t: 'match',
            q: 'Ligue cada padrão LIKE ao que ele encontra.',
            pairs: [
              ['\'F%\'', 'Começa com F'],
              ['\'%a\'', 'Termina com a'],
              ['\'%ol%\'', 'Contém ol em qualquer posição'],
              ['\'____\'', 'Tem exatamente 4 caracteres']
            ],
            exp: '% é qualquer quantidade de caracteres; cada _ é exatamente um.'
          },
          {
            t: 'predict',
            q: 'Quantos gatos aparecem?',
            db: 'gatos',
            code: 'SELECT nome FROM gatos WHERE nome LIKE \'frida\';',
            opts: ['1', '0', 'Erro', '25'],
            a: 0,
            exp: 'No SQLite, o LIKE não diferencia maiúsculas de minúsculas nas letras A–Z, então encontra Frida. Com = daria 0. No PostgreSQL o LIKE daria 0.'
          },
          {
            t: 'mc',
            q: '`WHERE peso_kg BETWEEN 5 AND 3` traz o quê?',
            opts: ['Nada: o menor valor precisa vir primeiro', 'Os gatos de 3 a 5 kg: a ordem dos limites não importa', 'Os gatos fora da faixa de 3 a 5 kg', 'Dá erro: os limites estão invertidos'],
            a: 0,
            exp: 'BETWEEN a AND b vira valor >= a AND valor <= b. Com a > b, nenhuma linha satisfaz as duas condições, e o banco não reclama: só devolve vazio.'
          }
        ]
      },
      {
        id: 'u03l4',
        title: 'NULL e a lógica de três valores',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'NULL não é zero',
            md: `**NULL** significa "sem valor / desconhecido". Não é 0, nem texto vazio.

Qualquer comparação comum com NULL (\`=\`, \`<>\`, \`<\`, \`>\`) dá **desconhecido** (UNKNOWN), e o WHERE só mantém o que é **verdadeiro**. No banco *rh*, alguns projetos ainda não têm data de fim, e mesmo assim isto **não funciona**:

\`\`\`sql:rh
SELECT nome FROM projetos WHERE fim = NULL;  -- 0 linhas!
\`\`\`

O jeito certo é \`IS NULL\` / \`IS NOT NULL\`:

\`\`\`sql:rh
SELECT nome FROM projetos WHERE fim IS NULL;
\`\`\`

> NULL é tipo eu na hora do banho: ninguém sabe onde estou.`
          },
          {
            t: 'card',
            title: 'Verdadeiro, falso e desconhecido',
            md: `SQL usa lógica de **três valores**: TRUE, FALSE e UNKNOWN (desconhecido). O SQLite mostra UNKNOWN como NULL.

| Expressão | Resultado |
|---|---|
| \`NULL = NULL\` | UNKNOWN |
| \`TRUE AND UNKNOWN\` | UNKNOWN |
| \`FALSE AND UNKNOWN\` | FALSE |
| \`TRUE OR UNKNOWN\` | TRUE |
| \`FALSE OR UNKNOWN\` | UNKNOWN |
| \`NOT UNKNOWN\` | UNKNOWN |

Na tabela \`petiscos\`, \`WHERE estoque < 50\` e \`WHERE NOT (estoque < 50)\`, somados, não dão todas as linhas: quem tem estoque NULL some dos dois.

Atenção à assimetria: o **WHERE** mantém só o que é TRUE, mas uma regra **CHECK** (unidade 12) só recusa o que é FALSE. Com UNKNOWN, o CHECK deixa passar.`
          },
          {
            t: 'predict',
            q: 'Quantas linhas aparecem?',
            db: 'gatos',
            code: 'SELECT nome FROM tutores WHERE telefone = NULL;',
            opts: ['0', '3', '12', '9'],
            a: 0,
            exp: 'telefone = NULL dá UNKNOWN (desconhecido) em todas as linhas, e o WHERE descarta o que não é verdadeiro. Use IS NULL.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos tutores **sem telefone** cadastrado.',
            db: 'gatos',
            sol: 'SELECT nome FROM tutores WHERE telefone IS NULL;',
            exp: 'IS NULL é o jeito certo de testar ausência de valor (= NULL nunca funciona): Carla, Felipe e João.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `tutor_id` dos gatos que **têm** tutor.',
            db: 'gatos',
            sol: 'SELECT nome, tutor_id FROM gatos WHERE tutor_id IS NOT NULL;',
            exp: '23 gatos têm tutor; Zeca e Fumaça (gatos de rua) ficam de fora.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `estoque` dos petiscos com estoque **desconhecido** (NULL) **ou igual a zero**.',
            db: 'gatos',
            sol: 'SELECT nome, estoque FROM petiscos WHERE estoque IS NULL OR estoque = 0;',
            exp: 'Zero e NULL são coisas diferentes: o Patê Carne tem 0, o Petisco Dental não tem valor. Para pegar os dois, é preciso testar os dois.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os 8 petiscos e seus estoques. Quantos aparecem aqui?',
            db: 'gatos',
            show: ['SELECT nome, estoque FROM petiscos'],
            code: 'SELECT nome FROM petiscos WHERE NOT (estoque > 50);',
            opts: ['4', '5', '3', '8'],
            a: 0,
            exp: 'Os 3 com estoque acima de 50 saem, e o Petisco Dental (NULL) também sai: NOT (NULL > 50) continua UNKNOWN. Sobram 4.'
          },
          {
            t: 'mc',
            q: 'Qual o resultado de `NULL = NULL` em SQL?',
            opts: ['UNKNOWN (o SQLite mostra NULL)', 'TRUE (o SQLite mostra 1)', 'FALSE (o SQLite mostra 0)', 'Erro: NULL não se compara com ='],
            a: 0,
            exp: 'Dois valores desconhecidos não são necessariamente iguais, então o resultado é desconhecido. Para tratar NULLs como iguais, o SQLite tem o operador IS, e o padrão SQL tem IS NOT DISTINCT FROM (que o SQLite também aceita).'
          },
          {
            t: 'match',
            q: 'Ligue cada expressão ao seu resultado.',
            pairs: [['TRUE AND UNKNOWN', 'UNKNOWN'], ['FALSE AND UNKNOWN', 'FALSE'], ['TRUE OR UNKNOWN', 'TRUE']],
            exp: 'Se o resultado já está decidido sem o valor desconhecido (FALSE AND …, TRUE OR …), ele não atrapalha. Caso contrário, o resultado também fica UNKNOWN.'
          },
          {
            t: 'mc',
            q: 'Uma tabela tem a regra `CHECK (peso_kg > 0)`. Alguém cadastra um gato com `peso_kg` NULL. O que acontece?',
            opts: [
              'É aceito: NULL > 0 dá UNKNOWN, e o CHECK só recusa FALSE',
              'É recusado: NULL não é maior que 0, então a regra falha',
              'É aceito, mas o banco grava 0 no lugar do NULL',
              'É aceito, mas a linha some de todos os SELECT'
            ],
            a: 0,
            exp: 'O CHECK funciona ao contrário do WHERE: o WHERE só deixa passar TRUE, o CHECK só barra FALSE. Para proibir o NULL, a coluna precisa de NOT NULL (unidade 12). E a linha aparece normalmente nos SELECT.'
          },
          {
            t: 'fill',
            q: 'Complete para achar gatos sem tutor.',
            code: 'SELECT nome FROM gatos WHERE tutor_id ___;',
            a: ['IS NULL', 'ISNULL'],
            exp: 'IS NULL, nunca = NULL: o resultado são Zeca e Fumaça.'
          }
        ]
      },
      {
        id: 'u03l5',
        title: 'Chefão: Filtros',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 3',
            md: `Agora na **loja**. Lembre-se:

- texto e datas entre aspas simples;
- AND antes de OR → use parênteses;
- BETWEEN é inclusivo;
- LIKE: \`%\` qualquer coisa, \`_\` um caractere;
- NULL só com \`IS NULL\`.

> Modo caçadora ligado. Nenhuma linha escapa.`
          },
          {
            t: 'query',
            q: 'O caixa quer lembrancinhas baratas: liste `id`, `nome` e `preco` dos produtos **ativos** (`ativo = 1`) que custam **menos de 40**.',
            db: 'loja',
            setup: 'INSERT INTO produtos (id, nome, categoria_id, preco, estoque, ativo) VALUES (41, \'Estojo Duplo\', 8, 40.00, 25, 1);',
            sol: 'SELECT id, nome, preco FROM produtos WHERE ativo = 1 AND preco < 40;',
            exp: 'Cinco produtos, do Post-its Neon (16.83) ao Caderno Pontilhado (36.97). O Estojo Duplo custa exatamente 40 e fica de fora: "menos de 40" pede <, não <=. A Agenda 2027 custa ainda menos, mas está inativa: sem o ativo = 1 ela entraria por engano.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `nome` e `email` dos clientes **sem e-mail** cadastrado.',
            db: 'loja',
            sol: 'SELECT id, nome, email FROM clientes WHERE email IS NULL;',
            exp: 'Três clientes: 7, 23 e 35.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `data_pedido` e `status` dos pedidos com status **pendente ou pago** feitos em **2026**.',
            db: 'loja',
            sol: 'SELECT id, data_pedido, status FROM pedidos WHERE status IN (\'pendente\', \'pago\') AND data_pedido BETWEEN \'2026-01-01\' AND \'2026-12-31\';',
            alt: [
              'SELECT id, data_pedido, status FROM pedidos WHERE (status = \'pendente\' OR status = \'pago\') AND data_pedido >= \'2026-01-01\' AND data_pedido < \'2027-01-01\';',
              'SELECT id, data_pedido, status FROM pedidos WHERE status IN (\'pendente\', \'pago\') AND data_pedido LIKE \'2026%\';'
            ],
            exp: 'Com OR seriam necessários parênteses em volta dos dois status. IN resolve de forma limpa.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `preco` dos produtos que têm a palavra `Gata` em **qualquer parte** do nome.',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos WHERE nome LIKE \'%Gata%\';',
            exp: 'Com % dos dois lados, vale qualquer coisa antes e depois: Romance: A Gata no Telhado e Pelúcia Gata Preta. Com \'Gata%\' não viria nada, porque nenhum nome começa com Gata.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `cidade` e `estado` dos clientes de **SP ou RJ** que **não** moram na capital do estado (`São Paulo` / `Rio de Janeiro`).',
            db: 'loja',
            sol: 'SELECT nome, cidade, estado FROM clientes WHERE estado IN (\'SP\', \'RJ\') AND cidade NOT IN (\'São Paulo\', \'Rio de Janeiro\');',
            exp: 'Sobram os clientes de Campinas e Niterói.'
          },
          {
            t: 'predict',
            q: 'O resumo abaixo mostra quantos pedidos há em cada status e o maior frete de cada um. Quantas linhas a consulta devolve?',
            db: 'loja',
            show: ['SELECT status, COUNT(*) AS pedidos, MAX(frete) AS maior_frete FROM pedidos GROUP BY status'],
            code: `SELECT id FROM pedidos
WHERE status = 'cancelado' OR status = 'pendente' AND frete > 100;`,
            opts: ['12', '22', '0', '10'],
            a: 0,
            exp: 'O AND é avaliado antes: (pendente E frete > 100) não pega ninguém, porque nenhum frete passa de 29.90, mas os 12 cancelados entram pelo OR. Quem marcou 0 aplicou o frete > 100 aos dois status; quem marcou 22 ignorou o frete.'
          },
          {
            t: 'mc',
            q: 'Qual filtro encontra e-mails do domínio `exemplo.com`?',
            opts: ['email LIKE \'%@exemplo.com\'', 'email = \'%@exemplo.com\'', 'email LIKE \'@exemplo.com\'', 'email IN (\'exemplo.com\')'],
            a: 0,
            exp: 'Só o LIKE entende curingas, e o % na frente aceita qualquer nome antes do @. Com =, o % seria só um caractere comum.'
          },
          {
            t: 'mc',
            q: 'Um colega escreveu `WHERE email <> NULL` para achar quem tem e-mail. O que acontece?',
            opts: ['Nenhuma linha volta: deveria ser IS NOT NULL', 'Volta quem tem e-mail: <> NULL quer dizer preenchido', 'Volta só quem não tem e-mail, o contrário do pedido', 'Dá erro de sintaxe: NULL não pode vir depois de <>'],
            a: 0,
            exp: 'Comparar com NULL usando <> também dá NULL em todas as linhas. Use IS NOT NULL.'
          },
          {
            t: 'fill',
            q: 'Complete para pegar clientes cadastrados em 2025 (de 2025-01-01 a 2025-12-31).',
            code: 'SELECT nome FROM clientes WHERE data_cadastro ___ \'2025-01-01\' AND \'2025-12-31\';',
            a: ['BETWEEN'],
            exp: 'BETWEEN com datas funciona bem em AAAA-MM-DD. Cuidado com colunas que têm hora: \'2025-12-31 10:00\' é maior que \'2025-12-31\'.'
          }
        ]
      }
    ]
  },
  {
    id: 'u04',
    n: 4,
    title: 'Ordenar e limitar',
    desc: 'ORDER BY, NULLs na fila, LIMIT, OFFSET, paginação e top-N.',
    color: 'mint',
    mood: 'derretida',
    lessons: [
      {
        id: 'u04l1',
        title: 'ORDER BY: pondo ordem na casa',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'Sem ORDER BY, sem garantia',
            md: `Uma tabela **não tem ordem garantida**. Se você não pedir, o banco devolve as linhas do jeito que for mais rápido — e isso pode mudar amanhã.

Para ordenar, use \`ORDER BY\` no fim da consulta:

\`\`\`sql:streaming
SELECT nome, pais
FROM usuarios
ORDER BY pais;
\`\`\`

- \`ASC\` (padrão) → crescente: menor primeiro, A→Z, data mais antiga primeiro;
- \`DESC\` → decrescente.`
          },
          {
            t: 'card',
            title: 'Ordenando por apelido ou expressão',
            md: `Como o \`ORDER BY\` roda **depois** do \`SELECT\`, ele enxerga os aliases:

\`\`\`sql:streaming
SELECT titulo, 2026 - ano AS anos_no_ar
FROM titulos
ORDER BY anos_no_ar DESC;
\`\`\`

Também dá para ordenar por uma coluna que nem aparece no resultado, ou pela **posição** dela (\`ORDER BY 2\`). A posição funciona, mas quebra com facilidade quando alguém muda o SELECT.

> Eu ordeno meus cochilos por duração. DESC, claro.`
          },
          {
            t: 'fill',
            q: 'Complete para listar do título **mais longo** para o mais curto.',
            code: 'SELECT titulo FROM titulos ORDER BY duracao_min ___;',
            a: ['DESC'],
            exp: 'DESC inverte a ordem: maior primeiro.'
          },
          {
            t: 'query',
            q: 'Liste `titulo` e `ano` de todos os títulos, do **mais antigo** para o mais novo. Em caso de empate no ano, ordene por `titulo` (A→Z).',
            db: 'streaming',
            sol: 'SELECT titulo, ano FROM titulos ORDER BY ano, titulo;',
            alt: ['SELECT titulo, ano FROM titulos ORDER BY ano ASC, titulo ASC;'],
            ordered: true,
            exp: 'ASC é o padrão, então ORDER BY ano já é crescente. O segundo critério desempata.'
          },
          {
            t: 'query',
            q: 'Liste `titulo` e `duracao_min` de todos os títulos, do **mais longo** para o mais curto.',
            db: 'streaming',
            sol: 'SELECT titulo, duracao_min FROM titulos ORDER BY duracao_min DESC;',
            ordered: true,
            exp: 'Normal Forma (130 min) no topo e Café com Dados (25 min) no fim.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `criado_em` dos usuários do plano `premium`, do cadastro **mais recente** para o mais antigo. Empates: por `nome` A→Z.',
            db: 'streaming',
            sol: 'SELECT nome, criado_em FROM usuarios WHERE plano = \'premium\' ORDER BY criado_em DESC, nome;',
            ordered: true,
            exp: 'WHERE filtra antes, ORDER BY organiza depois. Datas ISO ordenam corretamente.'
          },
          {
            t: 'query',
            q: 'Liste `titulo` e a duração em horas (`duracao_min / 60.0`) dos **filmes**, da maior para a menor duração.',
            db: 'streaming',
            sol: 'SELECT titulo, duracao_min / 60.0 AS horas FROM titulos WHERE tipo = \'filme\' ORDER BY horas DESC;',
            alt: [
              'SELECT titulo, duracao_min / 60.0 FROM titulos WHERE tipo = \'filme\' ORDER BY duracao_min DESC;',
              'SELECT titulo, duracao_min / 60.0 FROM titulos WHERE tipo = \'filme\' ORDER BY 2 DESC;'
            ],
            ordered: true,
            exp: 'Você pode ordenar pelo alias, pela coluna original ou pela posição: o resultado é o mesmo.'
          },
          {
            t: 'order',
            q: 'Monte: séries ordenadas pelo título.',
            tokens: ['SELECT titulo', 'FROM titulos', 'WHERE tipo = \'série\'', 'ORDER BY', 'titulo'],
            extra: ['LIMIT', 'GROUP BY'],
            exp: 'A ordem escrita é SELECT, FROM, WHERE e só então ORDER BY. GROUP BY agrupa, não ordena: mesmo que o resultado pareça em ordem, nada garante isso.'
          },
          {
            t: 'mc',
            q: 'Uma consulta **sem ORDER BY** devolve as linhas…',
            opts: ['em uma ordem qualquer, sem garantia', 'sempre ordenadas pela chave primária', 'sempre na ordem de inserção', 'em ordem alfabética'],
            a: 0,
            exp: 'Muitas vezes parece estar na ordem do id, mas isso é coincidência de implementação. Se a ordem importa, escreva ORDER BY.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os títulos lançados de 2025 em diante (os outros são mais antigos). Qual título aparece **primeiro**?',
            db: 'streaming',
            show: ['SELECT titulo, ano, duracao_min FROM titulos WHERE ano >= 2025'],
            code: 'SELECT titulo FROM titulos ORDER BY ano DESC, duracao_min;',
            opts: ['O Último Commit', 'Transação Interrompida', 'Normal Forma', 'Café com Dados'],
            a: 0,
            exp: 'Ano mais recente primeiro (2026). Entre os dois de 2026, a menor duração vem antes: O Último Commit (52 min) antes de Transação Interrompida (115).'
          }
        ]
      },
      {
        id: 'u04l2',
        title: 'Várias colunas e NULLs na fila',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'Critérios em cascata',
            md: `Com várias colunas, a segunda só é usada para **desempatar** a primeira, a terceira desempata a segunda, e assim por diante. Cada coluna tem sua própria direção:

\`\`\`sql:streaming
SELECT nome, pais, criado_em
FROM usuarios
ORDER BY pais ASC, criado_em DESC;
\`\`\`

Lê-se: "organize por país (A→Z) e, dentro de cada país, do cadastro mais recente ao mais antigo".`
          },
          {
            t: 'card',
            title: 'Onde ficam os NULLs?',
            md: `Depende do banco!

| Banco | NULL no ASC |
|---|---|
| SQLite, MySQL, SQL Server | primeiro |
| PostgreSQL, Oracle | por último |

No SQLite, no Postgres e no Oracle, você pode escolher: \`NULLS FIRST\` ou \`NULLS LAST\`.

\`\`\`sql:rh
SELECT nome, local FROM departamentos
ORDER BY local NULLS LAST;
\`\`\`

> Texto também tem pegadinha: o SQLite compara texto byte a byte, então \`'Índice'\` vai depois de \`'Zebra'\` e \`'ação'\` depois de \`'aventura'\`.`
          },
          {
            t: 'query',
            q: 'Liste `titulo`, `genero` e `ano` de todos os títulos, ordenados por `genero` (A→Z) e, dentro do gênero, do **mais novo** para o mais antigo.',
            db: 'streaming',
            sol: 'SELECT titulo, genero, ano FROM titulos ORDER BY genero, ano DESC;',
            ordered: true,
            exp: 'Cada coluna do ORDER BY tem sua direção. Repare que "ação" aparece depois de "aventura": o ç tem código maior que o v.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `pais` e `plano` de todos os usuários, ordenados por `pais` A→Z, depois `plano` A→Z, depois `nome` A→Z.',
            db: 'streaming',
            sol: 'SELECT nome, pais, plano FROM usuarios ORDER BY pais, plano, nome;',
            ordered: true,
            exp: 'Três níveis de critério: o último só decide quando os dois primeiros empatam.'
          },
          {
            t: 'query',
            q: 'Banco `rh`: liste `nome` e `fim` dos projetos, com os projetos **ainda sem data de fim (NULL) por último**; os demais do fim mais antigo para o mais recente. Empates (como os vários NULLs): por `nome` A→Z.',
            db: 'rh',
            sol: 'SELECT nome, fim FROM projetos ORDER BY fim NULLS LAST, nome;',
            alt: ['SELECT nome, fim FROM projetos ORDER BY fim IS NULL, fim, nome;'],
            ordered: true,
            exp: 'NULLS LAST joga os NULLs para o fim. Sem NULLS LAST (como no MySQL), dá para escrever ORDER BY fim IS NULL, fim: a expressão vale 0 para quem tem data e 1 para NULL. No SQL Server, que não aceita comparação solta no ORDER BY, use um CASE (unidade 5).'
          },
          {
            t: 'predict',
            q: 'Três dos 12 tutores não têm telefone (NULL). No SQLite, quem aparece **primeiro**?',
            db: 'gatos',
            code: 'SELECT nome, telefone FROM tutores ORDER BY telefone;',
            opts: ['Um tutor sem telefone (NULL)', 'Guilherme e Giovana', 'O telefone com DDD 11', 'Dá erro por causa dos NULLs'],
            a: 0,
            exp: 'No SQLite, o NULL é considerado menor que qualquer valor, então aparece primeiro no ASC. No PostgreSQL apareceria por último.'
          },
          {
            t: 'mc',
            q: 'Em `ORDER BY genero, ano DESC`, o DESC vale para…',
            opts: ['só a coluna ano', 'as duas colunas', 'só a coluna genero', 'a consulta inteira'],
            a: 0,
            exp: 'A direção se aplica a cada coluna individualmente. genero continua ASC (o padrão).'
          },
          {
            t: 'predict',
            q: 'No SQLite, onde ficam os projetos **sem data de fim** (NULL) quando a ordem é decrescente?',
            db: 'rh',
            code: 'SELECT nome, fim FROM projetos ORDER BY fim DESC;',
            opts: ['Por último', 'Primeiro', 'Somem do resultado', 'Misturados entre as datas'],
            a: 0,
            exp: 'Para o SQLite, NULL é menor que qualquer valor: no ASC vai para o começo e, ao inverter com DESC, vai para o fim. No PostgreSQL é o contrário (NULL é o maior). Quando a posição importa, diga explicitamente: NULLS FIRST ou NULLS LAST.'
          },
          {
            t: 'query',
            q: 'Banco `rh`: liste `nome`, `departamento_id` e `salario` dos funcionários, por departamento (crescente) e, dentro de cada um, do **maior salário** para o menor (empate: `nome` A→Z). Neste exercício, Paula Viana e Giulia Pires empatam em 15500.',
            db: 'rh',
            setup: 'UPDATE funcionarios SET salario = 15500 WHERE id = 3;',
            sol: 'SELECT nome, departamento_id, salario FROM funcionarios ORDER BY departamento_id, salario DESC, nome;',
            ordered: true,
            exp: 'Um relatório clássico: agrupado por área e ranqueado dentro dela.'
          },
          {
            t: 'predict',
            q: 'O catálogo tem 10 gêneros. Abaixo, fora de ordem, os que começam com a, s ou t (os outros começam com c, d, f ou r). Qual aparece **por último** nesta consulta?',
            db: 'streaming',
            show: ['SELECT DISTINCT genero FROM titulos WHERE genero LIKE \'a%\' OR genero LIKE \'s%\' OR genero LIKE \'t%\''],
            code: 'SELECT DISTINCT genero FROM titulos ORDER BY genero;',
            opts: ['terror', 'ação', 'suspense', 'animação'],
            a: 0,
            exp: 'Em ordem de bytes: animação, aventura, ação, comédia, … suspense, terror. \'ação\' não vai para o fim porque começa com \'a\'; o ç só pesa na segunda letra.'
          }
        ]
      },
      {
        id: 'u04l3',
        title: 'LIMIT, OFFSET e paginação',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'LIMIT: só as primeiras',
            md: `\`LIMIT n\` corta o resultado nas \`n\` primeiras linhas. É sempre o **último** passo da consulta:

\`\`\`sql:loja
SELECT nome, data_cadastro FROM clientes
ORDER BY data_cadastro DESC
LIMIT 3;
\`\`\`

Isto é um **top-N**: os 3 cadastros mais recentes. Sem ORDER BY, LIMIT pega 3 linhas quaisquer!

> LIMIT 1 sachê? Isso deveria ser crime.`
          },
          {
            t: 'card',
            title: 'OFFSET e páginas',
            md: `\`OFFSET k\` pula as \`k\` primeiras linhas. Para mostrar a página \`p\` com \`t\` itens por página:

\`\`\`sql
LIMIT t OFFSET (p - 1) * t
\`\`\`

Página 3 do catálogo, com 10 produtos por página → \`LIMIT 10 OFFSET 20\`.

\`\`\`sql:loja
SELECT id, nome FROM produtos
ORDER BY id
LIMIT 10 OFFSET 20;
\`\`\`

O SQLite e o MySQL também aceitam \`LIMIT 20, 10\` — atenção: aí o **offset vem primeiro**. Em tabelas enormes, OFFSET fica lento (o banco percorre e descarta todas as linhas puladas); a alternativa é paginar por chave: \`WHERE id > último_id_visto\`.`
          },
          {
            t: 'query',
            q: 'Liste `nome` e `preco` dos **5 produtos mais caros**, do mais caro para o mais barato.',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 5;',
            ordered: true,
            exp: 'ORDER BY DESC + LIMIT é a receita do top-N.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `preco` dos **3 produtos ativos mais baratos**, do mais barato para o mais caro.',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos WHERE ativo = 1 ORDER BY preco LIMIT 3;',
            ordered: true,
            exp: 'A Agenda 2027 (15.73) é mais barata, mas está inativa: o WHERE a tira antes do ORDER BY e do LIMIT.'
          },
          {
            t: 'query',
            q: 'Mostre a **página 2** da lista de clientes, com **10 clientes por página**, em ordem alfabética de `nome`. Colunas: `id`, `nome`.',
            db: 'loja',
            sol: 'SELECT id, nome FROM clientes ORDER BY nome LIMIT 10 OFFSET 10;',
            alt: ['SELECT id, nome FROM clientes ORDER BY nome LIMIT 10, 10;'],
            ordered: true,
            exp: 'Página 2 pula os 10 primeiros: OFFSET (2 - 1) * 10 = 10, e o resultado vai do 11º ao 20º nome em ordem alfabética. Sem o ORDER BY, a "página" seria um recorte qualquer da tabela.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `data_pedido` e `status` dos **5 pedidos mais recentes**, do mais novo para o mais antigo (empate: maior `id` primeiro).',
            db: 'loja',
            sol: 'SELECT id, data_pedido, status FROM pedidos ORDER BY data_pedido DESC, id DESC LIMIT 5;',
            ordered: true,
            exp: 'Para "os mais recentes", ordene a data em DESC e corte com LIMIT.'
          },
          {
            t: 'fill',
            q: 'Complete para pular os 20 primeiros e mostrar os 10 seguintes.',
            code: 'SELECT id FROM clientes ORDER BY id LIMIT 10 ___ 20;',
            a: ['OFFSET'],
            exp: 'LIMIT 10 OFFSET 20 → linhas 21 a 30.'
          },
          {
            t: 'mc',
            q: 'No SQLite, `LIMIT 5, 10` significa…',
            opts: ['pule 5 e mostre 10', 'mostre 5 e pule 10', 'mostre da linha 5 à 10', 'erro de sintaxe'],
            a: 0,
            exp: 'Na forma com vírgula, o primeiro número é o OFFSET. É fácil confundir; por isso, prefira LIMIT 10 OFFSET 5.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os produtos que custam mais de R$ 300 (todos os outros custam menos). Qual produto aparece?',
            db: 'loja',
            show: ['SELECT nome, preco FROM produtos WHERE preco > 300'],
            code: 'SELECT nome FROM produtos ORDER BY preco DESC LIMIT 1 OFFSET 1;',
            opts: ['Teclado Mecânico', 'Smartwatch Fit', 'Fone Bluetooth', 'Post-its Neon'],
            a: 0,
            exp: 'Pula o 1º mais caro (Smartwatch, 899) e mostra o próximo: Teclado Mecânico (459.90). É o "segundo mais caro".'
          },
          {
            t: 'mc',
            q: 'Página 4, com 25 itens por página. Qual o OFFSET?',
            opts: ['75', '100', '4', '25'],
            a: 0,
            exp: '(4 - 1) * 25 = 75. A página 1 tem offset 0.'
          }
        ]
      },
      {
        id: 'u04l4',
        title: 'Top-N, empates e outros bancos',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'Cuidado com empates',
            md: `Se o critério de ordenação empata bem na "linha de corte" do LIMIT, quem entra é questão de sorte:

\`\`\`sql:streaming
SELECT usuario_id, nota FROM avaliacoes
ORDER BY nota DESC
LIMIT 5;   -- 40 avaliações com nota 5: quais 5?
\`\`\`

Sempre que a ordem importa, adicione um **desempate único** (como o id): \`ORDER BY nota DESC, usuario_id, titulo_id\`.

> Empate na tigela? Eu desempato rapidinho.`
          },
          {
            t: 'card',
            title: 'Cada banco, um jeito',
            md: `Limitar linhas demorou a ganhar um padrão, e cada banco criou o seu jeito:

| Banco | Top 5 |
|---|---|
| SQLite, PostgreSQL, MySQL | \`LIMIT 5\` |
| SQL Server | \`SELECT TOP 5 …\` |
| Padrão SQL, Oracle 12c+, Postgres, SQL Server* | \`FETCH FIRST 5 ROWS ONLY\` |

*No SQL Server, \`OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY\`, que exige ORDER BY.

O SQLite **não** aceita \`TOP\` nem \`FETCH FIRST\`: aqui é \`LIMIT\`.

E para levar **todos** os empatados da linha de corte? \`FETCH FIRST 5 ROWS WITH TIES\` (PostgreSQL 13+, Oracle 12c+) ou \`TOP 5 WITH TIES\` (SQL Server), sempre com ORDER BY. No SQLite, use funções de janela (unidade 10).`
          },
          {
            t: 'query',
            q: 'Liste `titulo` e `duracao_min` dos **3 filmes mais curtos**, do mais curto para o mais longo.',
            db: 'streaming',
            sol: 'SELECT titulo, duracao_min FROM titulos WHERE tipo = \'filme\' ORDER BY duracao_min LIMIT 3;',
            ordered: true,
            exp: 'Ronrom (85), Bigodes ao Vento (92) e Banco de Dados do Amor (98). Sem o WHERE viriam três séries, que são todas mais curtas que qualquer filme: filtre antes de cortar.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `usuario_id` e `minutos` das **5 visualizações mais longas**, da maior para a menor (empate: menor `id` primeiro).',
            db: 'streaming',
            sol: 'SELECT id, usuario_id, minutos FROM visualizacoes ORDER BY minutos DESC, id LIMIT 5;',
            ordered: true,
            exp: 'No topo ficam as três sessões de mais de 2 horas (129, 128 e 123 minutos), seguidas de 120 e 116.'
          },
          {
            t: 'query',
            q: 'Liste `usuario_id`, `titulo_id` e `data` das **10 avaliações mais recentes** com nota 5, da mais nova para a mais antiga (empate: `usuario_id`, depois `titulo_id`, crescentes).',
            db: 'streaming',
            sol: 'SELECT usuario_id, titulo_id, data FROM avaliacoes WHERE nota = 5 ORDER BY data DESC, usuario_id, titulo_id LIMIT 10;',
            ordered: true,
            exp: 'Filtrar, ordenar com desempate e cortar: o top-N bem feito.'
          },
          {
            t: 'match',
            q: 'Ligue cada banco ao jeito de pegar as 10 primeiras linhas.',
            pairs: [['SQLite', 'LIMIT 10'], ['SQL Server', 'SELECT TOP 10 …'], ['Oracle 12c+', 'FETCH FIRST 10 ROWS ONLY']],
            exp: 'O padrão SQL é FETCH FIRST; LIMIT é o mais popular; TOP é do SQL Server (que também aceita OFFSET … FETCH com ORDER BY).'
          },
          {
            t: 'mc',
            q: 'Por que `ORDER BY nota DESC LIMIT 5` pode dar resultados diferentes em execuções diferentes?',
            opts: [
              'Porque há notas empatadas, e a ordem entre elas não é garantida',
              'Porque o LIMIT sorteia quais linhas vão aparecer',
              'Porque o banco reordena a tabela a cada INSERT',
              'Nunca dá: a mesma consulta sempre traz o mesmo resultado'
            ],
            a: 0,
            exp: 'Linhas empatadas não têm ordem definida entre si. Um desempate único torna o resultado determinístico.'
          },
          {
            t: 'fill',
            q: 'No SQL Server, complete para pegar os 3 títulos mais longos.',
            code: 'SELECT ___ 3 titulo, duracao_min FROM titulos ORDER BY duracao_min DESC;',
            a: ['TOP'],
            exp: 'O SQL Server usa TOP logo depois do SELECT. (Isso não roda no SQLite, que usa LIMIT.)'
          },
          {
            t: 'mc',
            q: 'Há 40 avaliações com nota 5. No PostgreSQL, quantas linhas `SELECT * FROM avaliacoes ORDER BY nota DESC FETCH FIRST 5 ROWS WITH TIES` devolve?',
            opts: ['40', '5', '6', '130'],
            a: 0,
            exp: 'WITH TIES inclui todas as linhas empatadas com a última que entrou no corte. A quinta linha tem nota 5, e as 40 notas 5 empatam com ela. Sem WITH TIES, seriam só 5, sem garantia de quais entre as empatadas.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os filmes lançados de 2024 em diante (os outros filmes são mais antigos). Qual o último título da lista?',
            db: 'streaming',
            show: ['SELECT titulo, ano FROM titulos WHERE tipo = \'filme\' AND ano >= 2024'],
            code: `SELECT titulo FROM titulos
WHERE tipo = 'filme'
ORDER BY ano DESC, titulo
LIMIT 3;`,
            opts: ['Rollback', 'Consulta Fatal', 'Transação Interrompida', 'Normal Forma'],
            a: 0,
            exp: 'Filmes mais recentes: Transação Interrompida (2026); depois os de 2025 em ordem alfabética: Consulta Fatal e Rollback. O LIMIT 3 para no terceiro, Rollback. Quem marcou Consulta Fatal parou uma linha antes.'
          }
        ]
      },
      {
        id: 'u04l5',
        title: 'Chefão: Ordem e limite',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 4',
            md: `Ordem lógica até aqui:

\`FROM → WHERE → SELECT → ORDER BY → LIMIT/OFFSET\`

- filtre antes, ordene depois, corte por último;
- sempre desempate quando a ordem importar;
- lembre onde o NULL fica no seu banco.

> Vou ficar aqui derretida no sofá torcendo por você.`
          },
          {
            t: 'query',
            q: 'Liste `nome`, `cidade` e `data_cadastro` dos **3 clientes mais antigos** (cadastro mais antigo primeiro).',
            db: 'loja',
            sol: 'SELECT nome, cidade, data_cadastro FROM clientes ORDER BY data_cadastro LIMIT 3;',
            ordered: true,
            exp: 'Data crescente + LIMIT 3.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `preco` e `estoque` dos produtos **com estoque zerado**, do mais caro para o mais barato.',
            db: 'loja',
            sol: 'SELECT nome, preco, estoque FROM produtos WHERE estoque = 0 ORDER BY preco DESC;',
            ordered: true,
            exp: 'Uma lista de prioridades para repor estoque.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `cliente_id` e `frete` dos pedidos **entregues** com os **4 maiores fretes**, do maior para o menor (empate: menor `id` primeiro).',
            db: 'loja',
            sol: 'SELECT id, cliente_id, frete FROM pedidos WHERE status = \'entregue\' ORDER BY frete DESC, id LIMIT 4;',
            ordered: true,
            exp: 'Fretes se repetem bastante, então o desempate por id é essencial.'
          },
          {
            t: 'query',
            q: 'Mostre do **6º ao 10º** produto mais caro: colunas `nome` e `preco`, do mais caro para o mais barato.',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 5 OFFSET 5;',
            alt: ['SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 5, 5;'],
            ordered: true,
            exp: 'Pula os 5 primeiros e pega 5: posições 6 a 10.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `email` dos clientes ordenados por `email` com os **sem e-mail por último**; desempate por `nome`.',
            db: 'loja',
            sol: 'SELECT nome, email FROM clientes ORDER BY email NULLS LAST, nome;',
            alt: ['SELECT nome, email FROM clientes ORDER BY email IS NULL, email, nome;'],
            ordered: true,
            exp: 'No SQLite os NULLs viriam primeiro no ASC; NULLS LAST (ou ORDER BY email IS NULL, email) os manda para o fim.'
          },
          {
            t: 'order',
            q: 'Monte o top 3 de produtos ativos mais caros.',
            tokens: ['SELECT nome', 'FROM produtos', 'WHERE ativo = 1', 'ORDER BY preco DESC', 'LIMIT 3'],
            extra: ['OFFSET', 'ASC'],
            exp: 'WHERE, depois ORDER BY, depois LIMIT. Essa ordem escrita é obrigatória.'
          },
          {
            t: 'mc',
            q: 'O que há de errado em `SELECT nome FROM produtos LIMIT 3 ORDER BY preco;`?',
            opts: ['O LIMIT precisa vir depois do ORDER BY', 'Falta DESC', 'Não se pode ordenar por coluna que não está no SELECT', 'Nada'],
            a: 0,
            exp: 'Na ordem escrita, ORDER BY vem antes de LIMIT. Essa consulta dá erro de sintaxe.'
          },
          {
            t: 'predict',
            q: 'O resumo abaixo mostra quantos pedidos há em cada status. Quantas linhas voltam?',
            db: 'loja',
            show: ['SELECT status, COUNT(*) AS pedidos FROM pedidos GROUP BY status'],
            code: `SELECT id FROM pedidos
WHERE status = 'pago'
ORDER BY id
LIMIT 20;`,
            opts: ['9', '20', '0', '120'],
            a: 0,
            exp: 'Só existem 9 pedidos pagos. LIMIT é um máximo, não uma quantidade garantida.'
          }
        ]
      }
    ]
  },
  {
    id: 'u05',
    n: 5,
    title: 'Funções e transformações',
    desc: 'Texto, números, datas, CASE e os salva-vidas do NULL.',
    color: 'orange',
    mood: 'faminta',
    lessons: [
      {
        id: 'u05l1',
        title: 'Funções de texto',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Mexendo em textos',
            md: `Funções recebem valores e devolvem um novo valor, linha a linha:

| Função | Exemplo | Resultado |
|---|---|---|
| \`UPPER(x)\` / \`LOWER(x)\` | \`UPPER('frida')\` | FRIDA |
| \`LENGTH(x)\` | \`LENGTH('Frida')\` | 5 |
| \`SUBSTR(x, início, qtd)\` | \`SUBSTR('Frida', 2, 3)\` | rid |
| \`TRIM(x)\` | \`TRIM('  oi  ')\` | oi |
| \`REPLACE(x, de, para)\` | \`REPLACE('a-b', '-', '/')\` | a/b |
| \`INSTR(x, busca)\` | \`INSTR('Frida', 'd')\` | 4 |

Em SQL as posições começam em **1**, não em 0. Uma função pode ir dentro da outra: \`UPPER(REPLACE('a-b', '-', ' '))\` dá A B.

> Atenção: no SQLite, \`UPPER\` e \`LOWER\` só convertem letras sem acento: \`UPPER('Paçoca')\` dá \`PAçOCA\`.`
          },
          {
            t: 'card',
            title: 'Concatenando com ||',
            md: `Para juntar textos, o padrão SQL usa \`||\`:

\`\`\`sql:gatos
SELECT nome || ' (' || cor || ')' AS descricao FROM gatos;
\`\`\`

Cuidado: \`'texto' || NULL\` dá **NULL**. Postgres e Oracle também usam \`||\` (no Oracle, porém, NULL vira texto vazio). O MySQL usa \`CONCAT()\` (lá, por padrão, \`||\` significa OR!) e o SQL Server usa \`+\` ou \`CONCAT()\` — o \`||\` só chegou nas versões mais recentes.`
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'gatos',
            code: 'SELECT SUBSTR(\'Frida\', 1, 3) AS x;',
            opts: ['Fri', 'rid', 'Frid', 'ida'],
            a: 0,
            exp: 'Começa na posição 1 e pega 3 caracteres: F, r, i.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos gatos em **maiúsculas** (`UPPER`) e o tamanho do nome (`LENGTH`): duas colunas, nessa ordem.',
            db: 'gatos',
            sol: 'SELECT UPPER(nome), LENGTH(nome) FROM gatos;',
            exp: 'Funções podem aparecer lado a lado no SELECT, cada uma na sua coluna. No SQL Server, LENGTH se chama LEN.'
          },
          {
            t: 'query',
            q: 'Monte uma coluna única no formato `Frida - preta` (nome, espaço, hífen, espaço, cor) para todos os gatos.',
            db: 'gatos',
            sol: 'SELECT nome || \' - \' || cor FROM gatos;',
            exp: 'O || junta os pedaços. Como nenhum gato tem cor NULL, nenhuma linha vira NULL.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e as **3 primeiras letras** do nome de cada tutor (duas colunas).',
            db: 'gatos',
            sol: 'SELECT nome, SUBSTR(nome, 1, 3) FROM tutores;',
            exp: 'SUBSTR(texto, 1, 3): começa na posição 1 e pega 3 caracteres. No SQL Server, a função se chama SUBSTRING.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e o **primeiro nome** de cada tutor (tudo antes do primeiro espaço). Todos os nomes têm pelo menos um espaço.',
            db: 'gatos',
            sol: 'SELECT nome, SUBSTR(nome, 1, INSTR(nome, \' \') - 1) FROM tutores;',
            hint: 'INSTR(nome, \' \') dá a posição do espaço.',
            exp: 'INSTR acha a posição do espaço; pegamos da posição 1 até uma antes dele ("Guilherme e Giovana" vira "Guilherme"). INSTR existe no SQLite, MySQL e Oracle; no Postgres, use STRPOS ou POSITION; no SQL Server, CHARINDEX.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e o `telefone` **só com dígitos**: remova os parênteses, o espaço e o hífen com `REPLACE`. Quem não tem telefone continua com NULL.',
            db: 'gatos',
            sol: 'SELECT nome, REPLACE(REPLACE(REPLACE(REPLACE(telefone, \'(\', \'\'), \')\', \'\'), \' \', \'\'), \'-\', \'\') FROM tutores;',
            hint: 'Cada REPLACE troca um símbolo por \'\' (texto vazio). São quatro símbolos: coloque um REPLACE dentro do outro.',
            exp: 'Funções podem ser aninhadas: cada REPLACE remove um símbolo. Telefones NULL continuam NULL.'
          },
          {
            t: 'predict',
            q: 'O que aparece para a tutora Carla Mendes (telefone NULL)?',
            db: 'gatos',
            code: 'SELECT nome || \': \' || telefone AS contato FROM tutores WHERE id = 3;',
            opts: ['NULL', 'Carla Mendes: ', 'Carla Mendes: NULL', 'Erro'],
            a: 0,
            exp: 'Concatenar com NULL contamina tudo: o resultado é NULL. Use COALESCE(telefone, \'sem telefone\') para evitar.'
          },
          {
            t: 'match',
            q: 'Ligue cada função ao que ela faz.',
            pairs: [
              ['TRIM', 'Remove espaços das pontas'],
              ['LENGTH', 'Conta caracteres'],
              ['REPLACE', 'Troca um trecho por outro'],
              ['INSTR', 'Diz a posição de um trecho'],
              ['LOWER', 'Converte para minúsculas']
            ],
            exp: 'Essas cinco resolvem a maior parte da limpeza de textos do dia a dia.'
          }
        ]
      },
      {
        id: 'u05l2',
        title: 'Números e conversões',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Arredondando',
            md: `| Função | Exemplo | Resultado |
|---|---|---|
| \`ROUND(x)\` | \`ROUND(2.5)\` | 3.0 |
| \`ROUND(x, casas)\` | \`ROUND(3.14159, 2)\` | 3.14 |
| \`ABS(x)\` | \`ABS(-7)\` | 7 |
| \`x % y\` | \`17 % 5\` | 2 |

O SQLite também traz \`CEIL\`, \`FLOOR\`, \`POWER\`, \`SQRT\` e outras funções matemáticas.

O desempate do 0.5 muda de banco para banco: o SQLite afasta do zero (\`ROUND(-2.5)\` dá -3.0), e alguns tipos arredondam para o par mais próximo (no PostgreSQL, \`round(2.5::float8)\` costuma dar 2).

> O ROUND do SQLite devolve número real: \`ROUND(36)\` dá \`36.0\` (aqui no app, o \`.0\` não aparece).`
          },
          {
            t: 'card',
            title: 'Divisão inteira e CAST',
            md: `No SQLite (e também no Postgres e no SQL Server), **inteiro / inteiro = inteiro**:

\`\`\`sql:loja
SELECT 7 / 2 AS inteira,
       7 / 2.0 AS real1,
       CAST(7 AS REAL) / 2 AS real2;
\`\`\`

\`CAST(valor AS tipo)\` converte: \`CAST('42' AS INTEGER)\` vira o número 42. No SQLite e no SQL Server, \`CAST(4.9 AS INTEGER)\` **corta** para 4; no PostgreSQL e no Oracle, **arredonda** para 5 (e também no MySQL, onde se escreve \`CAST(4.9 AS SIGNED)\`). Para cortar de propósito em número positivo, use FLOOR.

Esse é um dos bugs mais comuns em relatórios: calcular uma porcentagem com dois inteiros e receber 0.`
          },
          {
            t: 'predict',
            q: 'Qual o resultado no SQLite?',
            db: 'loja',
            code: 'SELECT 3 / 4 * 100 AS pct;',
            opts: ['0', '75', '75.0', '0.75'],
            a: 0,
            exp: '3 / 4 entre inteiros dá 0, e 0 * 100 = 0. Escreva 3 * 100.0 / 4 ou CAST(3 AS REAL) / 4 * 100.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `preco` e o preço **arredondado para inteiro** (`ROUND(preco)`) dos produtos da categoria 2.',
            db: 'loja',
            sol: 'SELECT nome, preco, ROUND(preco) FROM produtos WHERE categoria_id = 2;',
            exp: 'ROUND sem casas arredonda para o inteiro mais próximo (no SQLite, 0.5 se afasta do zero: 2.5 vira 3.0).'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `preco` e o preço com 7% de aumento (`preco * 1.07`) **arredondado a 1 casa decimal**, de todos os produtos.',
            db: 'loja',
            sol: 'SELECT nome, preco, ROUND(preco * 1.07, 1) FROM produtos;',
            exp: 'Primeiro a conta, depois o ROUND com o número de casas: ROUND(preco * 1.07, 1). Arredondar o preço antes de multiplicar daria outro resultado.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e a **parte inteira** do preço (cortando os centavos, sem arredondar) de cada produto. Use CAST.',
            db: 'loja',
            sol: 'SELECT nome, CAST(preco AS INTEGER) FROM produtos;',
            exp: 'No SQLite, CAST para INTEGER trunca: o Fone Bluetooth (368.71) vira 368. ROUND daria 369.0 (e o CAST do PostgreSQL também daria 369).'
          },
          {
            t: 'query',
            q: 'Para cada produto, mostre `nome`, `estoque` e quantas **caixas completas de 12 unidades** dá para montar com o estoque (divisão inteira).',
            db: 'loja',
            sol: 'SELECT nome, estoque, estoque / 12 FROM produtos;',
            exp: 'Aqui a divisão inteira é exatamente o que queremos: 60 / 12 = 5 caixas, 22 / 12 = 1 caixa. Se você usasse 12.0, apareceriam caixas "quebradas" como 1.83.'
          },
          {
            t: 'query',
            q: 'Para cada produto, mostre `nome`, `estoque` e quantas unidades **sobram** depois de montar as caixas de 12.',
            db: 'loja',
            sol: 'SELECT nome, estoque, estoque % 12 FROM produtos;',
            exp: 'O resto da divisão (%) mostra o que não fecha uma caixa: 22 % 12 = 10 unidades soltas.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'loja',
            code: 'SELECT CAST(9.99 AS INTEGER) AS x;',
            opts: ['9', '10', '9.99', '10.0'],
            a: 0,
            exp: 'No SQLite, CAST para inteiro descarta a parte decimal (trunca em direção ao zero). No PostgreSQL e no Oracle, o mesmo CAST arredondaria para 10 (o CAST AS SIGNED do MySQL também).'
          },
          {
            t: 'mc',
            q: 'Qual expressão dá **37.5** no SQLite?',
            opts: ['3 * 100.0 / 8', '3 / 8 * 100', '(3 / 8) * 100.0', 'CAST(3 / 8 AS REAL) * 100'],
            a: 0,
            exp: 'O decimal precisa entrar antes da divisão acontecer. Nas outras, 3 / 8 já virou 0.'
          }
        ]
      },
      {
        id: 'u05l3',
        title: 'Datas e horas',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Datas no SQLite',
            md: `No SQLite, as datas costumam ser texto ISO (\`'2024-02-14'\` ou \`'2024-02-14 18:30:00'\`), e há funções para mexer nelas:

| Função | Exemplo | Resultado |
|---|---|---|
| \`date(x, mod)\` | \`date('2024-01-31', '+7 days')\` | 2024-02-07 |
| \`strftime(fmt, x)\` | \`strftime('%Y', '2024-05-06')\` | 2024 |
| \`julianday(x)\` | \`julianday('2024-01-01')\` | 2460310.5 (dias desde 4714 a.C.) |

O \`date\` aceita modificadores como \`'+7 days'\`, \`'-1 month'\` e \`'start of month'\`. Formatos úteis do \`strftime\`: \`%Y\` ano, \`%m\` mês, \`%d\` dia, \`%H\` hora, \`%w\` dia da semana (0 = domingo). Atenção: o \`strftime\` devolve **texto**, com zero à esquerda: \`strftime('%m', data) = '05'\`.`
          },
          {
            t: 'card',
            title: 'Diferença entre datas',
            md: `Para saber quantos dias separam duas datas, subtraia os \`julianday\`:

\`\`\`sql:gatos
SELECT nome, desde,
  CAST(julianday('2026-12-27') - julianday(desde) AS INTEGER) AS dias_de_clinica
FROM tutores;
\`\`\`

Outros bancos têm funções próprias: \`DATEDIFF\` no MySQL e SQL Server, subtração direta de datas no Postgres (\`data2 - data1\`) e no Oracle.

> \`date('now')\` dá a data de hoje. Nos exercícios usamos datas fixas para o resultado não mudar com o tempo.`
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'gatos',
            code: 'SELECT date(\'2024-02-25\', \'+7 days\') AS d;',
            opts: ['2024-03-03', '2024-03-04', '2024-02-32', '2024-03-02'],
            a: 0,
            exp: '2024 é bissexto: fevereiro tem 29 dias. 25 + 7 = 32 → 3 de março.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e o **ano de nascimento** (como texto, com `strftime(\'%Y\', ...)`) de cada gato.',
            db: 'gatos',
            sol: 'SELECT nome, strftime(\'%Y\', nascimento) FROM gatos;',
            alt: ['SELECT nome, SUBSTR(nascimento, 1, 4) FROM gatos;'],
            exp: 'strftime extrai partes de uma data. Como o formato é ISO, SUBSTR(nascimento, 1, 4) também funciona.'
          },
          {
            t: 'query',
            q: 'Liste `data`, `motivo` e `valor` das consultas feitas no **mês de março** de qualquer ano.',
            db: 'gatos',
            sol: 'SELECT data, motivo, valor FROM consultas WHERE strftime(\'%m\', data) = \'03\';',
            alt: ['SELECT data, motivo, valor FROM consultas WHERE SUBSTR(data, 6, 2) = \'03\';'],
            exp: 'strftime devolve texto com zero à esquerda: compare com \'03\', não com 3.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `nascimento` e a **idade em dias** de cada gato em **2026-12-27** (número inteiro).',
            db: 'gatos',
            sol: 'SELECT nome, nascimento, CAST(julianday(\'2026-12-27\') - julianday(nascimento) AS INTEGER) FROM gatos;',
            exp: 'A diferença de julianday é em dias. O CAST tira a fração (aqui não há horas, então é exata).'
          },
          {
            t: 'query',
            q: 'Liste `id`, `data` e a data de **retorno** de cada consulta, 30 dias depois (`date(data, \'+30 days\')`).',
            db: 'gatos',
            sol: 'SELECT id, data, date(data, \'+30 days\') FROM consultas;',
            exp: 'Modificadores como \'+30 days\', \'-1 month\', \'start of month\' fazem a aritmética de calendário.'
          },
          {
            t: 'mc',
            q: '`strftime(\'%m\', \'2026-05-20\')` devolve…',
            opts: ['o texto \'05\'', 'o número 5', 'o texto \'maio\'', 'o texto \'5\''],
            a: 0,
            exp: 'Sempre texto e com dois dígitos. Comparar com o número 5 não funciona do jeito esperado.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'gatos',
            code: 'SELECT date(\'2026-12-27\', \'start of month\') AS d;',
            opts: ['2026-12-01', '2026-01-01', '2026-12-31', '2026-11-27'],
            a: 0,
            exp: '\'start of month\' volta para o dia 1 do mesmo mês. Útil para agrupar por mês.'
          },
          {
            t: 'predict',
            q: 'Uma assinatura começou em 31 de janeiro e renova "um mês depois". O que o SQLite calcula?',
            db: 'gatos',
            code: 'SELECT date(\'2026-01-31\', \'+1 month\') AS renova;',
            opts: ['2026-03-03', '2026-02-28', '2026-02-31', '2026-03-01'],
            a: 0,
            exp: 'O SQLite soma 1 ao mês (31 de fevereiro, que não existe) e normaliza os dias que sobram: 3 de março. O PostgreSQL daria 28 de fevereiro. Somar meses no fim do mês é um caso de borda clássico: teste antes de confiar, ou ancore no começo do mês com \'start of month\'.'
          }
        ]
      },
      {
        id: 'u05l4',
        title: 'CASE, COALESCE, NULLIF e IIF',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'CASE: o "se" do SQL',
            md: `\`CASE\` cria valores condicionais. As condições são testadas **em ordem** e a primeira verdadeira vence:

\`\`\`sql:streaming
SELECT titulo, ano,
  CASE
    WHEN ano >= 2025 THEN 'lançamento'
    WHEN ano >= 2022 THEN 'recente'
    ELSE 'clássico'
  END AS fase
FROM titulos;
\`\`\`

Sem \`ELSE\`, quem não cai em nenhum \`WHEN\` recebe **NULL**. O SQLite (assim como o SQL Server) também tem \`IIF(cond, se_sim, se_não)\`, um atalho para um CASE de dois caminhos.`
          },
          {
            t: 'card',
            title: 'Salva-vidas do NULL',
            md: `- \`COALESCE(a, b, c)\` → devolve o **primeiro não NULL**. Ótimo para valores padrão.
- \`NULLIF(a, b)\` → devolve **NULL se a = b**, senão \`a\`. O truque clássico: evitar divisão por zero com \`x / NULLIF(y, 0)\`.

\`\`\`sql:rh
SELECT nome, COALESCE(local, 'a definir') AS local
FROM departamentos;
\`\`\`

> No SQLite (e num SELECT do MySQL), dividir por zero dá NULL; no Postgres, SQL Server e Oracle dá erro. NULLIF protege em todos.`
          },
          {
            t: 'query',
            q: 'Liste `titulo`, `duracao_min` e uma terceira coluna que diga `curto` (menos de 60 min), `médio` (60 a 109) ou `longo` (110 ou mais).',
            db: 'streaming',
            setup: 'INSERT INTO titulos (id, titulo, tipo, genero, ano, duracao_min) VALUES (19, \'Uma Hora Cravada\', \'filme\', \'comédia\', 2026, 60), (20, \'Quase Longo\', \'filme\', \'drama\', 2025, 109);',
            sol: 'SELECT titulo, duracao_min, CASE WHEN duracao_min < 60 THEN \'curto\' WHEN duracao_min < 110 THEN \'médio\' ELSE \'longo\' END FROM titulos;',
            alt: [
              'SELECT titulo, duracao_min, CASE WHEN duracao_min >= 110 THEN \'longo\' WHEN duracao_min >= 60 THEN \'médio\' ELSE \'curto\' END FROM titulos;'
            ],
            exp: 'Como a primeira condição verdadeira vence, o segundo WHEN não precisa repetir ">= 60". Confira os limites: Uma Hora Cravada (60 min) e Quase Longo (109 min) são médios.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `plano` e uma coluna `pagante` que vale `\'sim\'` para os planos padrão e premium e `\'não\'` para o básico (use IIF ou CASE).',
            db: 'streaming',
            sol: 'SELECT nome, plano, IIF(plano = \'básico\', \'não\', \'sim\') FROM usuarios;',
            alt: ['SELECT nome, plano, CASE WHEN plano = \'básico\' THEN \'não\' ELSE \'sim\' END FROM usuarios;'],
            exp: 'IIF é um CASE de dois caminhos. CASE funciona em qualquer banco.'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste `nome` e o `telefone` dos tutores, mostrando `\'sem telefone\'` quando ele for NULL.',
            db: 'gatos',
            sol: 'SELECT nome, COALESCE(telefone, \'sem telefone\') FROM tutores;',
            alt: ['SELECT nome, IFNULL(telefone, \'sem telefone\') FROM tutores;'],
            exp: 'COALESCE troca o NULL por um valor padrão e funciona em todos os bancos. IFNULL (SQLite, MySQL), ISNULL (SQL Server) e NVL (Oracle) fazem o mesmo com dois argumentos.'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste o `nome` dos gatos e uma coluna com `\'castrado\'` ou `\'não castrado\'`, conforme a coluna `castrado` (1/0).',
            db: 'gatos',
            sol: 'SELECT nome, CASE castrado WHEN 1 THEN \'castrado\' ELSE \'não castrado\' END FROM gatos;',
            alt: ['SELECT nome, IIF(castrado = 1, \'castrado\', \'não castrado\') FROM gatos;'],
            exp: 'CASE coluna WHEN valor é a forma "simples" do CASE, para comparar igualdade.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'streaming',
            code: 'SELECT COALESCE(NULL, NULL, 7, 9) AS x;',
            opts: ['7', '9', 'NULL', '16'],
            a: 0,
            exp: 'COALESCE devolve o primeiro argumento que não é NULL.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado no SQLite?',
            db: 'streaming',
            code: 'SELECT 100 / NULLIF(0, 0) AS x;',
            opts: ['NULL', '0', '100', 'Erro de divisão por zero'],
            a: 0,
            exp: 'NULLIF(0, 0) vira NULL, e qualquer conta com NULL dá NULL. No Postgres, sem o NULLIF, 100 / 0 daria erro.'
          },
          {
            t: 'predict',
            q: 'Que valor aparece para um título de 45 minutos?',
            db: 'streaming',
            code: `SELECT titulo, CASE WHEN duracao_min > 30 THEN 'A'
                    WHEN duracao_min > 40 THEN 'B' END AS c
FROM titulos WHERE duracao_min = 45;`,
            opts: ['A', 'B', 'NULL', 'A e B'],
            a: 0,
            exp: 'O CASE para no primeiro WHEN verdadeiro: 45 > 30 já é verdade, então o segundo nunca é testado.'
          },
          {
            t: 'mc',
            q: 'Um CASE sem ELSE, quando nenhum WHEN é verdadeiro, devolve…',
            opts: ['NULL', 'texto vazio \'\'', '0', 'um erro'],
            a: 0,
            exp: 'O ELSE implícito é NULL. Se isso não for o desejado, escreva o ELSE.'
          },
          {
            t: 'fill',
            q: 'Banco `gatos`: complete para mostrar 0 quando o estoque do petisco for NULL.',
            db: 'gatos',
            code: 'SELECT nome, ___(estoque, 0) FROM petiscos;',
            a: ['COALESCE', 'IFNULL'],
            exp: 'COALESCE(estoque, 0) é o padrão SQL; IFNULL também funciona no SQLite (e no MySQL).'
          }
        ]
      },
      {
        id: 'u05l5',
        title: 'Chefão: Transformações',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 5',
            md: `Use tudo junto: funções de texto, números, datas, \`CASE\` e \`COALESCE\`. Funções podem ser **aninhadas** (uma dentro da outra) e combinadas com \`WHERE\` e \`ORDER BY\`.

\`\`\`sql:loja
SELECT UPPER(SUBSTR(nome, 1, 1)) || '.' AS inicial,
       ROUND(preco * 0.9, 2) AS promo
FROM produtos
WHERE preco > 300;
\`\`\`

> Tô com fome de acerto. E de sachê.`
          },
          {
            t: 'query',
            q: 'Liste `nome` e o **domínio do e-mail** (tudo depois do `@`) dos clientes que têm e-mail (duas colunas).',
            db: 'loja',
            sol: 'SELECT nome, SUBSTR(email, INSTR(email, \'@\') + 1) FROM clientes WHERE email IS NOT NULL;',
            hint: 'Primeiro descubra em que posição está o @ (INSTR). O domínio começa uma posição depois dele.',
            exp: 'INSTR acha o @; SUBSTR começa na posição seguinte e, sem o terceiro argumento, vai até o fim do texto.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `data_pedido` e o **ano-mês** do pedido no formato `AAAA-MM`, só dos pedidos de **2026**, ordenados por `id`.',
            db: 'loja',
            sol: 'SELECT id, data_pedido, strftime(\'%Y-%m\', data_pedido) FROM pedidos WHERE strftime(\'%Y\', data_pedido) = \'2026\' ORDER BY id;',
            alt: ['SELECT id, data_pedido, SUBSTR(data_pedido, 1, 7) FROM pedidos WHERE data_pedido LIKE \'2026%\' ORDER BY id;'],
            ordered: true,
            exp: 'strftime(\'%Y-%m\', …) é a base de todo relatório mensal.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `estoque` e uma coluna de situação de cada produto: `\'esgotado\'` (0), `\'baixo\'` (1 a 15) ou `\'ok\'` (acima de 15).',
            db: 'loja',
            sol: 'SELECT nome, estoque, CASE WHEN estoque = 0 THEN \'esgotado\' WHEN estoque <= 15 THEN \'baixo\' ELSE \'ok\' END FROM produtos;',
            exp: 'Classificação com CASE, testada em ordem: como o zero já foi pego no primeiro WHEN, o segundo só precisa de estoque <= 15. Com < 15, os sete produtos com exatamente 15 unidades iriam para ok por engano.'
          },
          {
            t: 'query',
            q: 'Liste `nome`, `cidade` e o e-mail dos clientes, trocando e-mail NULL por `\'(sem e-mail)\'`, só para clientes de `PE`.',
            db: 'loja',
            sol: 'SELECT nome, cidade, COALESCE(email, \'(sem e-mail)\') FROM clientes WHERE estado = \'PE\';',
            exp: 'Dois dos três clientes de Pernambuco não têm e-mail.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: para cada pagamento, mostre `id`, `pago_em` e a **hora** do pagamento como número inteiro (ex.: 21).',
            db: 'loja',
            sol: 'SELECT id, pago_em, CAST(strftime(\'%H\', pago_em) AS INTEGER) FROM pagamentos;',
            exp: 'strftime(\'%H\') dá o texto \'21\'; o CAST transforma em número para poder comparar e somar.'
          },
          {
            t: 'predict',
            q: 'Qual o resultado?',
            db: 'loja',
            code: 'SELECT LENGTH(TRIM(\'  gato preto  \')) AS n;',
            opts: ['10', '14', '9', '12'],
            a: 0,
            exp: 'TRIM tira os espaços das pontas (o do meio fica): \'gato preto\' tem 10 caracteres.'
          },
          {
            t: 'mc',
            q: 'Em bancos como o PostgreSQL, dividir por zero dá erro. Qual consulta calcula `preco / estoque` com segurança, devolvendo NULL quando o estoque é 0?',
            opts: [
              'SELECT preco / NULLIF(estoque, 0) FROM produtos;',
              'SELECT preco / COALESCE(estoque, 0) FROM produtos;',
              'SELECT NULLIF(preco / estoque, 0) FROM produtos;',
              'SELECT preco / (estoque = 0) FROM produtos;'
            ],
            a: 0,
            exp: 'NULLIF(estoque, 0) transforma o zero em NULL antes da divisão, e o resultado vira NULL em vez de erro. COALESCE(estoque, 0) só troca NULL por 0: o zero continua lá, e a divisão por zero também.'
          },
          {
            t: 'fill',
            q: 'Complete para juntar nome e estado assim: `Alice Alves/SC`.',
            code: 'SELECT nome ___ \'/\' || estado FROM clientes;',
            a: ['||'],
            exp: 'O operador || concatena textos no SQLite, Postgres e Oracle (e nas versões recentes do SQL Server). No MySQL, use CONCAT(nome, \'/\', estado).'
          }
        ]
      }
    ]
  },
  {
    id: 'u06',
    n: 6,
    title: 'Resumindo dados',
    desc: 'COUNT, SUM, AVG, GROUP BY, HAVING e a ordem de execução de verdade.',
    color: 'red',
    mood: 'desconfiada',
    lessons: [
      {
        id: 'u06l1',
        title: 'Funções de agregação',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'De muitas linhas para uma',
            md: `Funções de **agregação** resumem várias linhas em um valor:

| Função | Faz |
|---|---|
| \`COUNT(*)\` | conta linhas |
| \`SUM(col)\` | soma |
| \`AVG(col)\` | média |
| \`MIN(col)\` / \`MAX(col)\` | menor / maior |

\`\`\`sql:gatos
SELECT COUNT(*) AS consultas, AVG(valor) AS valor_medio,
       MIN(valor) AS mais_barata, MAX(valor) AS mais_cara
FROM consultas;
\`\`\`

Sem GROUP BY, a tabela inteira vira **uma linha** de resultado.

No SQLite, AVG devolve número real mesmo com inteiros (e NULL se não houver valor). No SQL Server, AVG de coluna **inteira** devolve inteiro (a média de 1 e 2 dá 1): lá, use \`AVG(col * 1.0)\`. É a divisão inteira da unidade 5 de novo.`
          },
          {
            t: 'card',
            title: 'COUNT(*) x COUNT(col) x COUNT(DISTINCT)',
            md: `- \`COUNT(*)\` → conta **linhas**, com ou sem NULL;
- \`COUNT(coluna)\` → conta valores **não NULL** daquela coluna;
- \`COUNT(DISTINCT coluna)\` → conta valores **diferentes** não NULL.

\`\`\`sql:gatos
SELECT COUNT(*), COUNT(telefone), COUNT(DISTINCT cidade)
FROM tutores;
\`\`\`

Resultado: 12 tutores, 9 com telefone, 9 cidades diferentes. As agregações da tabela (menos \`COUNT(*)\`) **ignoram NULL**: \`AVG(estoque)\` divide só pelos petiscos que têm estoque informado.

> Eu conto sachês com COUNT(*). Todos contam, até os vazios.`
          },
          {
            t: 'predict',
            q: 'Abaixo, a tabela `petiscos` com os estoques. Qual o resultado?',
            db: 'gatos',
            show: ['SELECT nome, estoque FROM petiscos'],
            code: 'SELECT COUNT(*), COUNT(estoque) FROM petiscos;',
            opts: ['8 e 7', '8 e 8', '7 e 7', '8 e 6'],
            a: 0,
            exp: 'São 8 linhas, mas o Petisco Dental tem estoque NULL, e COUNT(coluna) ignora NULL. O Patê Carne tem 0, que conta normalmente.'
          },
          {
            t: 'query',
            q: 'Mostre em uma linha: o **número de gatos**, o **peso médio**, o **menor** e o **maior** peso (4 colunas, nessa ordem).',
            db: 'gatos',
            sol: 'SELECT COUNT(*), AVG(peso_kg), MIN(peso_kg), MAX(peso_kg) FROM gatos;',
            exp: 'Quatro agregações, uma linha só. O resultado é comparado com 2 casas decimais.'
          },
          {
            t: 'query',
            q: 'Quanto foi gasto **no total** em consultas veterinárias? Mostre uma coluna com a soma de `valor`.',
            db: 'gatos',
            sol: 'SELECT SUM(valor) FROM consultas;',
            exp: 'SUM soma a coluna inteira: R$ 12.740 nas 60 consultas.'
          },
          {
            t: 'query',
            q: 'Quantos gatos **têm tutor**? Responda com uma coluna, usando COUNT na coluna `tutor_id`.',
            db: 'gatos',
            sol: 'SELECT COUNT(tutor_id) FROM gatos;',
            alt: ['SELECT COUNT(*) FROM gatos WHERE tutor_id IS NOT NULL;'],
            exp: 'COUNT(tutor_id) ignora os NULLs: 23. COUNT(*) daria 25.'
          },
          {
            t: 'query',
            q: 'Quantas **raças diferentes** existem entre os gatos? Mostre uma coluna.',
            db: 'gatos',
            sol: 'SELECT COUNT(DISTINCT raca) FROM gatos;',
            exp: 'COUNT(DISTINCT raca) = 11.'
          },
          {
            t: 'query',
            q: 'Mostre a **média de preço** dos petiscos de sabor `frango` e a **soma do estoque** deles (2 colunas, nessa ordem).',
            db: 'gatos',
            sol: 'SELECT AVG(preco), SUM(estoque) FROM petiscos WHERE sabor = \'frango\';',
            exp: 'O WHERE filtra antes da agregação: sobram Sachê Frango e Petisco Dental (média de preço 6.95). Repare que SUM ignora o estoque NULL do Petisco Dental: o resultado é 200.'
          },
          {
            t: 'mc',
            q: 'A tabela tem os estoques 10, 20 e NULL. Quanto dá `AVG(estoque)`?',
            opts: ['15', '10', 'NULL', '30'],
            a: 0,
            exp: 'O NULL é ignorado: (10 + 20) / 2 = 15. Se você quiser tratá-lo como 0, use AVG(COALESCE(estoque, 0)), que daria 10.'
          },
          {
            t: 'match',
            q: 'Ligue cada expressão ao que ela conta.',
            pairs: [
              ['COUNT(*)', 'Todas as linhas'],
              ['COUNT(telefone)', 'Linhas com telefone preenchido'],
              ['COUNT(DISTINCT cidade)', 'Cidades diferentes'],
              ['SUM(valor)', 'Total somado']
            ],
            exp: 'A diferença entre COUNT(*) e COUNT(col) é o NULL.'
          }
        ]
      },
      {
        id: 'u06l2',
        title: 'GROUP BY',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Um resumo por grupo',
            md: `\`GROUP BY\` separa as linhas em grupos com o mesmo valor e calcula as agregações **para cada grupo**:

\`\`\`sql:loja
SELECT ativo, COUNT(*) AS produtos, AVG(preco) AS preco_medio
FROM produtos
GROUP BY ativo;
\`\`\`

Uma linha para os produtos ativos (1) e outra para os inativos (0). Você pode agrupar por várias colunas: \`GROUP BY ano, status\` cria um grupo para cada **combinação**.`
          },
          {
            t: 'card',
            title: 'A regra de ouro do GROUP BY',
            md: `Regra de bolso: toda coluna do SELECT precisa estar **no GROUP BY** ou **dentro de uma agregação**.

\`\`\`sql
SELECT status, cliente_id, COUNT(*)   -- cliente_id de qual pedido?
FROM pedidos
GROUP BY status;
\`\`\`

A regra formal: a coluna precisa ser **determinada** pelas colunas do GROUP BY. Agrupando pela chave primária de \`clientes\`, o nome já está determinado, e o PostgreSQL e o MySQL aceitam. O SQL Server e o Oracle exigem a regra de bolso.

O SQLite aceita até o exemplo acima e pega o valor de uma linha arbitrária do grupo. Exceção: com um único MIN ou MAX, a coluna solta vem da linha que tem o mínimo ou o máximo. Não conte com isso em outros bancos!

> GROUP BY é como separar a ração por gato. Uma tigela por cabeça.`
          },
          {
            t: 'query',
            q: 'Quantos pedidos há em cada `status`? Colunas: `status`, quantidade.',
            db: 'loja',
            sol: 'SELECT status, COUNT(*) FROM pedidos GROUP BY status;',
            exp: 'Uma linha por status: 73 entregues, 16 enviados, 12 cancelados, 10 pendentes, 9 pagos.'
          },
          {
            t: 'query',
            q: 'Para cada `categoria_id` de produto, mostre a quantidade de produtos e o **preço médio** (3 colunas: `categoria_id`, quantidade, média).',
            db: 'loja',
            sol: 'SELECT categoria_id, COUNT(*), AVG(preco) FROM produtos GROUP BY categoria_id;',
            exp: 'Uma linha por categoria. Eletrônicos (categoria 2) tem o maior preço médio, cerca de 423.'
          },
          {
            t: 'query',
            q: 'Para cada `metodo` de pagamento, mostre a quantidade de pagamentos e o **valor total** pago (3 colunas: `metodo`, quantidade, total).',
            db: 'loja',
            sol: 'SELECT metodo, COUNT(*), SUM(valor) FROM pagamentos GROUP BY metodo;',
            exp: 'Cartão lidera em quantidade (47) e em valor (cerca de 38.763).'
          },
          {
            t: 'query',
            q: 'Quantos clientes há em cada `estado`? Mostre `estado` e a quantidade, do estado **com mais clientes** para o que tem menos (empate: `estado` A→Z).',
            db: 'loja',
            sol: 'SELECT estado, COUNT(*) AS n FROM clientes GROUP BY estado ORDER BY n DESC, estado;',
            alt: ['SELECT estado, COUNT(*) FROM clientes GROUP BY estado ORDER BY COUNT(*) DESC, estado;'],
            ordered: true,
            exp: 'ORDER BY pode usar a agregação ou o alias dela.'
          },
          {
            t: 'query',
            q: 'Quantos pedidos houve por **ano** e por `status`? Colunas: ano (`strftime(\'%Y\', data_pedido)`), `status`, quantidade.',
            db: 'loja',
            sol: 'SELECT strftime(\'%Y\', data_pedido) AS ano, status, COUNT(*) FROM pedidos GROUP BY ano, status;',
            alt: ['SELECT SUBSTR(data_pedido, 1, 4), status, COUNT(*) FROM pedidos GROUP BY 1, 2;'],
            exp: 'Agrupar por duas colunas cria um grupo para cada combinação de ano e status: 10 grupos.'
          },
          {
            t: 'mc',
            q: 'Por que esta consulta dá erro no PostgreSQL?',
            code: 'SELECT categoria_id, nome, COUNT(*) FROM produtos GROUP BY categoria_id;',
            opts: [
              'nome não está no GROUP BY nem em uma agregação',
              'COUNT(*) não pode ser usado com GROUP BY',
              'Faltou ORDER BY',
              'categoria_id não pode ser agrupado'
            ],
            a: 0,
            exp: 'Cada categoria tem vários produtos, logo vários nomes, e categoria_id não determina o nome. O banco não sabe qual mostrar; o SQLite escolheria um qualquer, sem avisar.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os 3 produtos mais caros. O que esta consulta mostra **no SQLite**?',
            db: 'loja',
            show: ['SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 3'],
            code: 'SELECT nome, MAX(preco) FROM produtos;',
            opts: ['Smartwatch Fit e 899', 'Teclado Mecânico e 899', 'Erro: nome precisa estar no GROUP BY', 'Uma linha para cada produto'],
            a: 0,
            exp: 'Com um único MAX, o SQLite tira a coluna solta da linha que tem o máximo: o Smartwatch Fit. A agregação sem GROUP BY dá uma linha só. No PostgreSQL, no SQL Server e no Oracle esta consulta daria erro.'
          },
          {
            t: 'predict',
            q: 'Os clientes moram em 11 estados. Abaixo, os únicos estados com clientes em mais de uma cidade (nos outros, todos são da mesma cidade). Quantas linhas esta consulta devolve?',
            db: 'loja',
            show: ['SELECT estado, COUNT(DISTINCT cidade) AS cidades FROM clientes GROUP BY estado HAVING COUNT(DISTINCT cidade) > 1'],
            code: 'SELECT estado, cidade, COUNT(*) FROM clientes GROUP BY estado, cidade;',
            opts: ['13', '11', '40', '1'],
            a: 0,
            exp: 'Um grupo por combinação estado + cidade: 9 estados com uma cidade e SP e RJ com duas cada, 9 + 2 + 2 = 13. Agrupar só por estado daria 11.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra o total de frete por status.',
            tokens: ['SELECT status,', 'SUM(frete)', 'FROM pedidos', 'GROUP BY', 'status'],
            extra: ['HAVING', 'WHERE'],
            exp: 'SELECT com a coluna do grupo e a agregação, FROM e, por último, GROUP BY com a coluna do grupo.'
          }
        ]
      },
      {
        id: 'u06l3',
        title: 'HAVING e a ordem de execução',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'WHERE filtra linhas, HAVING filtra grupos',
            md: `- \`WHERE\` roda **antes** de agrupar: descarta linhas individuais;
- \`HAVING\` roda **depois** de agrupar: descarta grupos inteiros e pode usar agregações.

\`\`\`sql:loja
SELECT status, COUNT(*) AS pedidos
FROM pedidos
WHERE frete > 0                 -- linhas
GROUP BY status
HAVING COUNT(*) >= 10;          -- grupos
\`\`\`

\`WHERE COUNT(*) > 3\` é **erro**: quando o WHERE roda, os grupos ainda não existem.`
          },
          {
            t: 'card',
            title: 'A ordem lógica da consulta',
            md: `1. \`FROM\` — junta as tabelas
2. \`WHERE\` — filtra linhas
3. \`GROUP BY\` — forma grupos
4. \`HAVING\` — filtra grupos
5. \`SELECT\` — calcula colunas (inclusive as funções de janela, da unidade 10), aliases e \`DISTINCT\`
6. \`ORDER BY\` — ordena
7. \`LIMIT\` / \`OFFSET\` — corta

Essa ordem define o **resultado**; o otimizador pode fazer o trabalho de outro jeito (por exemplo, filtrar antes de juntar), desde que o resultado seja o mesmo.

Ela resolve metade das dúvidas de SQL. Dá para filtrar com \`WHERE\` uma coluna que não está no SELECT? Sim: o SELECT só vem depois.

> Eu também sigo uma ordem: comer, cochilar, derrubar algo, cochilar.`
          },
          {
            t: 'order',
            q: 'Coloque na **ordem lógica de execução**.',
            tokens: ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'],
            exp: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.'
          },
          {
            t: 'query',
            q: 'Liste os clientes com **5 ou mais pedidos** (contando todos os status): colunas `cliente_id` e a quantidade de pedidos.',
            db: 'loja',
            sol: 'SELECT cliente_id, COUNT(*) FROM pedidos GROUP BY cliente_id HAVING COUNT(*) >= 5;',
            exp: 'O filtro depende de uma contagem, então vai no HAVING: 9 clientes, e o 32 lidera com 7 pedidos.'
          },
          {
            t: 'query',
            q: 'Considerando só pedidos **não cancelados**, liste `cliente_id` e a quantidade de pedidos dos clientes com **mais de 3** pedidos.',
            db: 'loja',
            sol: 'SELECT cliente_id, COUNT(*) FROM pedidos WHERE status <> \'cancelado\' GROUP BY cliente_id HAVING COUNT(*) > 3;',
            exp: 'WHERE tira os cancelados antes de contar; HAVING filtra os grupos depois.'
          },
          {
            t: 'query',
            q: 'Liste as categorias (`categoria_id`) cujo **preço médio** dos produtos passa de **100**, com o preço médio arredondado a 2 casas (2 colunas).',
            db: 'loja',
            sol: 'SELECT categoria_id, ROUND(AVG(preco), 2) FROM produtos GROUP BY categoria_id HAVING AVG(preco) > 100;',
            exp: 'Categorias 2, 4 e 7: Eletrônicos, Pet e Brinquedos. Repare que o HAVING usa AVG(preco) sem arredondar, mesmo que o SELECT mostre a versão arredondada.'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste as raças com **mais de um gato**, mostrando `raca`, a quantidade e o peso médio, da raça com mais gatos para a que tem menos (empate: `raca` A→Z).',
            db: 'gatos',
            sol: 'SELECT raca, COUNT(*) AS n, AVG(peso_kg) FROM gatos GROUP BY raca HAVING COUNT(*) > 1 ORDER BY n DESC, raca;',
            ordered: true,
            exp: 'GROUP BY, HAVING e ORDER BY juntos. SRD lidera com 11 gatos; Angorá, Maine Coon, Persa e Siamês têm 2 cada.'
          },
          {
            t: 'mc',
            q: 'Onde vai o filtro "apenas pedidos de 2026" numa consulta que conta pedidos por cliente?',
            opts: ['No WHERE, porque filtra linhas antes de agrupar', 'No HAVING, porque filtra depois de contar', 'No ORDER BY, junto com a data', 'No SELECT, como uma coluna calculada'],
            a: 0,
            exp: 'Filtros sobre colunas comuns vão no WHERE: é mais claro e mais eficiente, pois menos linhas chegam ao agrupamento.'
          },
          {
            t: 'predict',
            q: 'Abaixo, quantos pedidos há em cada status. O que acontece com a consulta no SQLite?',
            db: 'loja',
            show: ['SELECT status, COUNT(*) AS n FROM pedidos GROUP BY status'],
            code: `SELECT status, COUNT(*) AS n
FROM pedidos
GROUP BY status
HAVING n > 10;`,
            opts: [
              'Mostra cancelado, entregue e enviado',
              'Dá erro: o alias n não existe no HAVING',
              'Mostra cancelado, entregue, enviado e pendente',
              'Mostra só entregue, o maior grupo'
            ],
            a: 0,
            exp: 'O SQLite e o MySQL aceitam o alias no HAVING como extensão. No Postgres e no SQL Server isso dá erro: escreva HAVING COUNT(*) > 10. Pendente (10) fica de fora, porque > 10 é estritamente maior.'
          },
          {
            t: 'mc',
            q: 'Qual consulta está **errada** em qualquer banco?',
            opts: [
              'SELECT status FROM pedidos WHERE COUNT(*) > 5 GROUP BY status;',
              'SELECT status FROM pedidos GROUP BY status HAVING COUNT(*) > 5;',
              'SELECT status, COUNT(*) FROM pedidos WHERE frete > 0 GROUP BY status;',
              'SELECT COUNT(*) FROM pedidos;'
            ],
            a: 0,
            exp: 'Agregação no WHERE é proibida: o WHERE roda antes dos grupos existirem.'
          }
        ]
      },
      {
        id: 'u06l4',
        title: 'Agregação condicional',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'SUM(CASE …): várias contas de uma vez',
            md: `Quer contar coisas diferentes na mesma linha? Coloque um \`CASE\` **dentro** da agregação:

\`\`\`sql:streaming
SELECT pais,
  COUNT(*) AS usuarios,
  SUM(CASE WHEN plano = 'premium' THEN 1 ELSE 0 END) AS premium
FROM usuarios
GROUP BY pais;
\`\`\`

Cada linha contribui com 1 ou 0 para a soma. É a base das **tabelas dinâmicas** (*pivot*) em SQL.`
          },
          {
            t: 'card',
            title: 'Médias de 0 e 1 = porcentagem',
            md: `A média de uma coluna de 0s e 1s é a **proporção** de 1s:

\`\`\`sql:streaming
SELECT ROUND(100.0 * AVG(CASE WHEN tipo = 'filme' THEN 1 ELSE 0 END), 1)
       AS pct_filmes
FROM titulos;
\`\`\`

Variações: \`COUNT(CASE WHEN … THEN 1 END)\` (sem ELSE, o NULL não é contado). O Postgres tem ainda o elegante \`COUNT(*) FILTER (WHERE …)\` — o SQLite também aceita \`FILTER\`.

> No SQLite, uma comparação já vale 1 ou 0: \`SUM(nota = 5)\` funciona. Mas não é portável.`
          },
          {
            t: 'query',
            q: 'Para cada `plano`, mostre: o plano, o total de usuários e quantos são do `Brasil` (3 colunas).',
            db: 'streaming',
            sol: 'SELECT plano, COUNT(*), SUM(CASE WHEN pais = \'Brasil\' THEN 1 ELSE 0 END) FROM usuarios GROUP BY plano;',
            alt: [
              'SELECT plano, COUNT(*), COUNT(CASE WHEN pais = \'Brasil\' THEN 1 END) FROM usuarios GROUP BY plano;',
              'SELECT plano, COUNT(*), SUM(pais = \'Brasil\') FROM usuarios GROUP BY plano;'
            ],
            exp: 'O CASE transforma cada linha em 1 ou 0, e o SUM conta os 1s.'
          },
          {
            t: 'query',
            q: 'Para cada `titulo_id`, mostre a quantidade de avaliações, quantas têm **nota 5** e quantas têm **nota 1 ou 2** (4 colunas, nessa ordem).',
            db: 'streaming',
            sol: 'SELECT titulo_id, COUNT(*), SUM(CASE WHEN nota = 5 THEN 1 ELSE 0 END), SUM(CASE WHEN nota <= 2 THEN 1 ELSE 0 END) FROM avaliacoes GROUP BY titulo_id;',
            exp: 'Vários CASE dentro de SUM fazem um painel completo em uma consulta.'
          },
          {
            t: 'query',
            q: 'Para cada `tipo` de título (filme/série), mostre o tipo, a quantidade de títulos e quantos foram lançados **a partir de 2024** (inclusive).',
            db: 'streaming',
            sol: 'SELECT tipo, COUNT(*), SUM(CASE WHEN ano >= 2024 THEN 1 ELSE 0 END) FROM titulos GROUP BY tipo;',
            exp: 'Agregação condicional compara grupos lado a lado: 10 filmes (5 desde 2024) e 8 séries (4 desde 2024).'
          },
          {
            t: 'query',
            q: 'Qual a **porcentagem** de avaliações com nota 4 ou 5? Uma coluna, de 0 a 100 (use `100.0` para evitar divisão inteira).',
            db: 'streaming',
            sol: 'SELECT 100.0 * SUM(CASE WHEN nota >= 4 THEN 1 ELSE 0 END) / COUNT(*) FROM avaliacoes;',
            alt: ['SELECT 100.0 * AVG(CASE WHEN nota >= 4 THEN 1 ELSE 0 END) FROM avaliacoes;'],
            exp: '77 de 130 avaliações: cerca de 59,23%. Sem o 100.0, a divisão entre inteiros daria 0.'
          },
          {
            t: 'predict',
            q: 'Abaixo, quantos usuários há em cada plano. Qual o resultado?',
            db: 'streaming',
            show: ['SELECT plano, COUNT(*) AS usuarios FROM usuarios GROUP BY plano'],
            code: 'SELECT COUNT(CASE WHEN plano = \'básico\' THEN 1 END) AS n FROM usuarios;',
            opts: ['4', '30', '0', 'NULL'],
            a: 0,
            exp: 'Sem ELSE, o CASE dá NULL para quem não é básico, e COUNT ignora NULL. Restam os 4 usuários do plano básico.'
          },
          {
            t: 'mc',
            q: 'Por que `COUNT(CASE WHEN nota = 5 THEN 1 ELSE 0 END)` está errado para contar notas 5?',
            opts: [
              'COUNT conta o 0 também: dá o total de linhas',
              'COUNT não aceita um CASE dentro dos parênteses',
              'Deveria ser THEN 5, o valor da nota contada',
              'Não está errado: COUNT soma os 1 e ignora os 0'
            ],
            a: 0,
            exp: 'COUNT conta valores não NULL, e 0 não é NULL. Use SUM com ELSE 0, ou COUNT sem ELSE (aí quem não é nota 5 vira NULL).'
          },
          {
            t: 'fill',
            q: 'Complete para contar, por título, as avaliações com nota 5.',
            code: 'SELECT titulo_id, ___(CASE WHEN nota = 5 THEN 1 ELSE 0 END) FROM avaliacoes GROUP BY titulo_id;',
            a: ['SUM', 'TOTAL'],
            exp: 'Com ELSE 0, é o SUM que soma os 1s. (O TOTAL do SQLite também serve, mas não existe nos outros bancos.)'
          },
          {
            t: 'card',
            title: 'Subtotais e total geral',
            md: `Relatórios costumam pedir o detalhe, os subtotais e o total na mesma tabela. PostgreSQL, SQL Server e Oracle estendem o GROUP BY para isso:

- \`GROUP BY ROLLUP (a, b)\`: grupos (a, b), depois só (a) e, por fim, o total geral;
- \`GROUP BY CUBE (a, b)\`: todas as combinações, inclusive só (b);
- \`GROUP BY GROUPING SETS ((a, b), ())\`: você escolhe a lista.

O MySQL só tem o ROLLUP: \`GROUP BY a, b WITH ROLLUP\` (e, desde a 8.4.3, também \`GROUP BY ROLLUP (a, b)\`). Nas linhas de subtotal, a coluna resumida vem NULL, e \`GROUPING(a)\` diz se aquele NULL é de subtotal ou dos dados.

O SQLite não tem nada disso. Aqui se simula empilhando agregações com \`UNION ALL\`, que junta resultados com as mesmas colunas (mais na unidade 8):

\`\`\`sql:streaming
SELECT tipo, COUNT(*) FROM titulos GROUP BY tipo
UNION ALL
SELECT NULL, COUNT(*) FROM titulos;   -- total geral
\`\`\``
          },
          {
            t: 'query',
            q: 'Banco `loja`: mostre a quantidade de pedidos por ano (`strftime(\'%Y\', data_pedido)`) e `status`, mais uma linha de **subtotal por ano** (com `status` NULL) e uma de **total geral** (ano e status NULL). 3 colunas: ano, status, quantidade.',
            db: 'loja',
            sol: 'SELECT strftime(\'%Y\', data_pedido) AS ano, status, COUNT(*) FROM pedidos GROUP BY ano, status UNION ALL SELECT strftime(\'%Y\', data_pedido), NULL, COUNT(*) FROM pedidos GROUP BY strftime(\'%Y\', data_pedido) UNION ALL SELECT NULL, NULL, COUNT(*) FROM pedidos;',
            hint: 'Três SELECT empilhados com UNION ALL: um por ano e status, um só por ano e um sem GROUP BY.',
            exp: 'É o ROLLUP (ano, status) feito à mão: 10 linhas de detalhe, os subtotais de 2025 (51) e 2026 (69) e o total de 120. Prefira UNION ALL: aqui nenhuma linha se repete, então o UNION daria o mesmo resultado, mas gastaria tempo procurando duplicatas (e, em outro relatório, poderia sumir com linhas legítimas).'
          },
          {
            t: 'mc',
            q: 'No PostgreSQL, uma tabela registra vendas em todos os 12 meses de 2 anos. Quantas linhas `GROUP BY ROLLUP (ano, mes)` devolve?',
            opts: ['27', '24', '26', '39'],
            a: 0,
            exp: 'São 24 grupos (ano, mês), mais 2 subtotais por ano e 1 total geral: 27. 39 seria o CUBE, que soma ainda os 12 subtotais por mês, juntando os dois anos.'
          }
        ]
      },
      {
        id: 'u06l5',
        title: 'Chefão: Resumindo dados',
        db: 'rh',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 6',
            md: `Agora no banco **rh**. Checklist:

- coluna no SELECT → está no GROUP BY ou numa agregação?
- filtro de linha → WHERE; filtro de grupo → HAVING;
- COUNT(*) ou COUNT(coluna)? Pense no NULL;
- precisa de proporção? Cuidado com a divisão inteira.

> Estou desconfiada desse HAVING. Prove que ele está certo.`
          },
          {
            t: 'query',
            q: 'Para cada `departamento_id`, mostre a quantidade de funcionários, o **salário médio** e o **maior salário** (4 colunas, nessa ordem).',
            db: 'rh',
            sol: 'SELECT departamento_id, COUNT(*), AVG(salario), MAX(salario) FROM funcionarios GROUP BY departamento_id;',
            exp: 'Seis departamentos têm funcionários; o 7 (Pesquisa) não aparece porque não há linhas para ele em funcionarios.'
          },
          {
            t: 'query',
            q: 'Liste os departamentos (`departamento_id`) com **folha salarial** (soma dos salários) acima de **41000**, com a soma ao lado, da maior folha para a menor.',
            db: 'rh',
            sol: 'SELECT departamento_id, SUM(salario) AS folha FROM funcionarios GROUP BY departamento_id HAVING SUM(salario) > 41000 ORDER BY folha DESC;',
            ordered: true,
            exp: 'HAVING com SUM e depois ORDER BY pelo alias: Engenharia (105000), Dados (80800), Vendas (59700) e Diretoria (42000). O Financeiro fica de fora por um triz: a folha é exatamente 41000, e "acima de" pede >, não >=.'
          },
          {
            t: 'query',
            q: 'Quantos funcionários foram admitidos **por ano**? Colunas: ano (`strftime(\'%Y\', data_admissao)`) e quantidade, do ano mais antigo ao mais recente.',
            db: 'rh',
            sol: 'SELECT strftime(\'%Y\', data_admissao) AS ano, COUNT(*) FROM funcionarios GROUP BY ano ORDER BY ano;',
            ordered: true,
            exp: 'Agrupar por uma expressão é muito comum em relatórios por período.'
          },
          {
            t: 'query',
            q: 'Mostre em uma linha: total de funcionários, quantos têm e-mail e quantos **não** têm (3 colunas).',
            db: 'rh',
            sol: 'SELECT COUNT(*), COUNT(email), COUNT(*) - COUNT(email) FROM funcionarios;',
            alt: ['SELECT COUNT(*), COUNT(email), SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) FROM funcionarios;'],
            exp: 'COUNT(*) - COUNT(email) é um jeito rápido de contar NULLs.'
          },
          {
            t: 'query',
            q: 'Tabela `alocacoes`: para cada `projeto_id`, mostre o número de pessoas alocadas e o total de `horas` (3 colunas), só dos projetos com **pelo menos 440 horas**.',
            db: 'rh',
            sol: 'SELECT projeto_id, COUNT(*), SUM(horas) FROM alocacoes GROUP BY projeto_id HAVING SUM(horas) >= 440;',
            exp: 'Agregação + HAVING em alocacoes, a tabela que liga funcionários a projetos: os projetos 3, 5, 6 e 7 passam. O 6 tem exatamente 440 horas, por isso "pelo menos" pede >=, e não >.'
          },
          {
            t: 'query',
            q: 'Para cada `departamento_id`, mostre quantos funcionários ganham **10500 ou mais** (a faixa sênior) e quantos ganham **menos de 10500** (3 colunas, nessa ordem).',
            db: 'rh',
            sol: 'SELECT departamento_id, SUM(CASE WHEN salario >= 10500 THEN 1 ELSE 0 END), SUM(CASE WHEN salario < 10500 THEN 1 ELSE 0 END) FROM funcionarios GROUP BY departamento_id;',
            exp: 'Agregação condicional: duas contagens lado a lado. Quem ganha exatamente 10500 entra na primeira coluna, por isso o >=.'
          },
          {
            t: 'predict',
            q: 'Em `funcionarios`, a coluna `gerente_id` tem 12 valores diferentes se contarmos o NULL da CEO (abaixo, o começo da lista, com quantas pessoas têm cada gerente). Qual o resultado?',
            db: 'rh',
            show: ['SELECT gerente_id, COUNT(*) AS pessoas FROM funcionarios GROUP BY gerente_id ORDER BY gerente_id LIMIT 5'],
            code: 'SELECT COUNT(DISTINCT gerente_id) FROM funcionarios;',
            opts: ['11', '12', '25', '24'],
            a: 0,
            exp: 'São 12 valores diferentes, mas um deles é o NULL da CEO, e COUNT(DISTINCT) ignora NULL: 11 gerentes diferentes. 25 seria contar as pessoas, não os gerentes.'
          },
          {
            t: 'mc',
            q: 'Qual a forma correta de pegar departamentos com mais de 3 funcionários **contratados depois de 2020**?',
            opts: [
              'WHERE data_admissao > \'2020-12-31\' … GROUP BY departamento_id HAVING COUNT(*) > 3',
              'WHERE COUNT(*) > 3 AND data_admissao > \'2020-12-31\' … GROUP BY departamento_id',
              'GROUP BY departamento_id HAVING data_admissao > \'2020-12-31\'',
              'HAVING COUNT(*) > 3 … WHERE data_admissao > \'2020-12-31\''
            ],
            a: 0,
            exp: 'Data é filtro de linha (WHERE), contagem é filtro de grupo (HAVING), e o WHERE vem antes do GROUP BY na escrita. HAVING com data_admissao solta não faz sentido: cada grupo tem várias datas.'
          },
          {
            t: 'mc',
            q: 'Uma consulta com agregação **sem GROUP BY** numa tabela vazia devolve…',
            opts: ['uma linha: COUNT dá 0, e SUM, AVG, MIN e MAX dão NULL', 'nenhuma linha, porque não há nenhum valor para agregar', 'um erro: agregação exige pelo menos uma linha', 'uma linha: COUNT, SUM, AVG, MIN e MAX dão todos 0'],
            a: 0,
            exp: 'Agregação sem GROUP BY devolve uma linha, mesmo sem dados, a menos que um HAVING descarte esse único grupo. Com GROUP BY e nenhuma linha, aí sim o resultado é vazio.'
          }
        ]
      }
    ]
  },
  {
    id: 'u07',
    n: 7,
    title: 'Juntando tabelas',
    desc: 'Chaves estrangeiras, INNER, LEFT, RIGHT, FULL, CROSS e self join.',
    color: 'lavender',
    mood: 'cacadora',
    lessons: [
      {
        id: 'u07l1',
        title: 'Chave estrangeira e INNER JOIN',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'Por que separar tabelas?',
            md: `Imagine guardar o nome e o telefone do tutor **em cada gato**. O Guilherme e a Giovana têm três gatos: o telefone deles ficaria repetido três vezes e, se mudasse, você teria que corrigir em três lugares (e alguém sempre esquece um).

Por isso a tabela \`gatos\` guarda só \`tutor_id\`, uma **chave estrangeira** (*foreign key*): uma coluna que aponta para a chave primária de outra tabela (\`tutores.id\`).

Separar os dados assim faz parte da **normalização**. Para juntar de novo na consulta, usamos \`JOIN\` (em português, *junção*).

> Eu também tenho chave estrangeira: aponto para o Guilherme e a Giovana sempre que a tigela esvazia.`
          },
          {
            t: 'card',
            title: 'INNER JOIN',
            md: `\`\`\`sql:gatos
SELECT g.nome AS gato, t.telefone
FROM gatos AS g
JOIN tutores AS t ON t.id = g.tutor_id;
\`\`\`

- \`g\` e \`t\` são **apelidos de tabela**: deixam tudo mais curto (no Oracle, escreva sem o AS: \`gatos g\`);
- \`ON\` diz como as linhas casam;
- \`JOIN\` = \`INNER JOIN\`: só ficam as linhas que **têm par** nas duas tabelas.

Uma linha sem par do outro lado some do resultado. Quando as duas tabelas têm uma coluna com o mesmo nome (\`nome\`, \`id\`), é **obrigatório** dizer de qual tabela ela é ao usá-la: \`g.nome\`.`
          },
          {
            t: 'mc',
            q: 'Por um erro de importação, uma consulta veterinária ficou com `gato_id` = 99, e não existe gato 99. O que acontece com ela em `consultas c JOIN gatos g ON g.id = c.gato_id`?',
            opts: [
              'Some do resultado, sem nenhum aviso',
              'Aparece com o nome do gato NULL',
              'O JOIN para com erro de chave estrangeira',
              'Ela é ligada ao gato de id mais próximo'
            ],
            a: 0,
            exp: 'consultas.gato_id é uma chave estrangeira para gatos.id. Sem par, o INNER JOIN descarta a linha em silêncio, e um total de valores sairia menor sem ninguém perceber. Por isso vale ativar a restrição (no SQLite, PRAGMA foreign_keys = ON), que impede gravar o 99. Manter a linha com NULL é o que o LEFT JOIN faz, na próxima lição.'
          },
          {
            t: 'predict',
            q: 'São 25 gatos e 12 tutores; dois gatos (Zeca e Fumaça) têm `tutor_id` NULL. Quantas linhas aparecem?',
            db: 'gatos',
            code: `SELECT g.nome, t.nome
FROM gatos g
JOIN tutores t ON t.id = g.tutor_id;`,
            opts: ['23', '25', '12', '300'],
            a: 0,
            exp: 'INNER JOIN descarta os gatos sem par: os 2 gatos de rua (tutor_id NULL) ficam de fora. 25 - 2 = 23.'
          },
          {
            t: 'query',
            q: 'Liste o nome de cada gato e o nome do seu tutor (2 colunas: nome do gato, nome do tutor). Só gatos que têm tutor.',
            db: 'gatos',
            sol: 'SELECT g.nome, t.nome FROM gatos g JOIN tutores t ON t.id = g.tutor_id;',
            alt: ['SELECT gatos.nome, tutores.nome FROM gatos INNER JOIN tutores ON gatos.tutor_id = tutores.id;'],
            exp: 'A ordem dentro do ON não importa: t.id = g.tutor_id ou g.tutor_id = t.id.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` do gato e a `cidade` do tutor para os gatos cujos tutores moram em **São Paulo**.',
            db: 'gatos',
            sol: 'SELECT g.nome, t.cidade FROM gatos g JOIN tutores t ON t.id = g.tutor_id WHERE t.cidade = \'São Paulo\';',
            exp: 'Depois do JOIN, o WHERE pode usar colunas das duas tabelas: 7 gatos, de três tutores paulistanos.'
          },
          {
            t: 'query',
            q: 'Liste a `data`, o `motivo` e o **nome do gato** (nessa ordem) de cada consulta veterinária com valor acima de 250.',
            db: 'gatos',
            sol: 'SELECT c.data, c.motivo, g.nome FROM consultas c JOIN gatos g ON g.id = c.gato_id WHERE c.valor > 250;',
            exp: 'consultas.gato_id → gatos.id: o mesmo padrão de chave estrangeira.'
          },
          {
            t: 'query',
            q: 'Para cada tutor, mostre o `nome` do tutor e **quantos gatos** tem, de quem tem mais para quem tem menos (empate: nome do tutor A→Z).',
            db: 'gatos',
            sol: 'SELECT t.nome, COUNT(*) AS n FROM tutores t JOIN gatos g ON g.tutor_id = t.id GROUP BY t.id, t.nome ORDER BY n DESC, t.nome;',
            alt: ['SELECT t.nome, COUNT(g.id) FROM tutores t JOIN gatos g ON g.tutor_id = t.id GROUP BY t.nome ORDER BY 2 DESC, 1;'],
            ordered: true,
            exp: 'JOIN + GROUP BY: Guilherme e Giovana lideram com 3 gatos (Frida, Luna e Lola); a maioria dos outros tem 2. Agrupar por t.id evita juntar dois tutores homônimos.'
          },
          {
            t: 'mc',
            q: 'Por que `SELECT nome FROM gatos JOIN tutores ON tutores.id = gatos.tutor_id` dá erro?',
            opts: [
              'nome existe nas duas tabelas: a coluna é ambígua',
              'Faltou a palavra INNER antes de JOIN',
              'O ON deveria ser gatos.tutor_id = tutores.id',
              'Com JOIN, toda coluna do SELECT precisa de AS'
            ],
            a: 0,
            exp: 'Com duas colunas nome, o banco não sabe qual você quer. Qualifique: gatos.nome ou tutores.nome.'
          },
          {
            t: 'fill',
            q: 'Complete a condição de junção.',
            code: 'SELECT g.nome, t.nome FROM gatos g JOIN tutores t ___ t.id = g.tutor_id;',
            a: ['ON'],
            exp: 'ON define a regra de casamento das linhas.'
          }
        ]
      },
      {
        id: 'u07l2',
        title: 'LEFT JOIN: quem ficou sozinho',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'LEFT JOIN mantém todo mundo da esquerda',
            md: `\`LEFT JOIN\` mantém **todas** as linhas da tabela da esquerda. Quando não há par na direita, as colunas da direita vêm **NULL**.

\`\`\`sql:loja
SELECT c.id, c.nome, p.id AS pedido
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE c.id IN (11, 12);
\`\`\`

A Fernanda (11) aparece uma vez por pedido; o Gael (12) nunca comprou e vem uma vez, com \`pedido\` NULL. Filtrar depois por \`IS NULL\` numa coluna da direita é o padrão "**anti-join**": achar quem **não tem** correspondência.`
          },
          {
            t: 'card',
            title: 'Armadilha: filtro no ON x no WHERE',
            md: `Com LEFT JOIN, **onde** você filtra a tabela da direita muda tudo:

\`\`\`sql
-- A) filtro no ON: todos os clientes; pedido só se for pago
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = 'pago'

-- B) filtro no WHERE: só clientes com pedido pago
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'pago'
\`\`\`

Em B, os NULLs da direita não passam em \`p.status = 'pago'\`, e o LEFT JOIN vira, na prática, um INNER JOIN.

> Filtro no lugar errado é tipo arranhador no lugar errado: ninguém usa como você queria.`
          },
          {
            t: 'query',
            q: 'Liste `id` e `nome` dos clientes que **nunca fizeram pedido**.',
            db: 'loja',
            sol: 'SELECT c.id, c.nome FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.id IS NULL;',
            alt: [
              'SELECT id, nome FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos);',
              'SELECT c.id, c.nome FROM clientes c WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);'
            ],
            exp: 'LEFT JOIN + IS NULL na chave da direita: três clientes (12, 28 e 29). NOT IN funciona aqui porque pedidos.cliente_id nunca é NULL.'
          },
          {
            t: 'query',
            q: 'Para **cada** cliente (inclusive quem nunca comprou, com 0), mostre `nome` e o número de pedidos. Use LEFT JOIN.',
            db: 'loja',
            sol: 'SELECT c.nome, COUNT(p.id) FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nome;',
            exp: 'COUNT(p.id) dá 0 para quem não tem pedido. COUNT(*) daria 1, porque a linha com NULLs existe!'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste o `nome` dos gatos que **nunca comeram petisco** (não aparecem em `consumo`).',
            db: 'gatos',
            sol: 'SELECT g.nome FROM gatos g LEFT JOIN consumo c ON c.gato_id = g.id WHERE c.gato_id IS NULL;',
            alt: ['SELECT nome FROM gatos WHERE id NOT IN (SELECT gato_id FROM consumo);'],
            exp: 'Tom, Nala, Bolinha, Thor, Oliver e Princesa. A Frida, claro, está fora dessa lista.'
          },
          {
            t: 'query',
            q: 'Banco `rh`: liste o `nome` dos departamentos **sem nenhum funcionário**.',
            db: 'rh',
            sol: 'SELECT d.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id WHERE f.id IS NULL;',
            exp: 'Só o departamento de Pesquisa.'
          },
          {
            t: 'query',
            q: 'Liste **todos** os clientes (`nome`) e o número de pedidos **cancelados** de cada um (0 para quem não tem).',
            db: 'loja',
            sol: 'SELECT c.nome, COUNT(p.id) FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.status = \'cancelado\' GROUP BY c.id, c.nome;',
            hint: 'Todos os clientes precisam aparecer, então a base é clientes com LEFT JOIN. Onde o filtro de status pode ficar sem descartar quem não tem cancelamento?',
            alt: [
              'SELECT c.nome, SUM(CASE WHEN p.status = \'cancelado\' THEN 1 ELSE 0 END) FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nome;'
            ],
            exp: 'O filtro de status vai no ON. Se fosse no WHERE, só sobrariam os 12 clientes com cancelamento, e os outros 28 sumiriam em vez de mostrar 0.'
          },
          {
            t: 'predict',
            q: 'Quantas linhas aparecem? (Há 40 clientes e 12 pedidos cancelados, de 12 clientes diferentes.)',
            db: 'loja',
            code: `SELECT c.nome, p.id
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'cancelado';`,
            opts: ['12', '40', '52', '0'],
            a: 0,
            exp: 'O WHERE descarta as linhas em que p.status é NULL, então o LEFT JOIN vira INNER: 12 linhas. Com o filtro no ON, seriam 40 (um cliente por linha, já que ninguém tem dois cancelamentos).'
          },
          {
            t: 'mc',
            q: 'No anti-join `LEFT JOIN pedidos p … WHERE ??? IS NULL`, qual coluna é a escolha mais segura para o teste?',
            opts: ['p.id, a chave de pedidos', 'c.email, o contato do cliente', 'c.id, a chave de clientes', 'Qualquer coluna, tanto faz'],
            a: 0,
            exp: 'A chave da tabela da direita (p.id) nunca é NULL numa linha real, então só fica NULL quando não houve par. As colunas de c vêm preenchidas mesmo sem pedido, e uma coluna que aceita NULL poderia dar falso positivo.'
          },
          {
            t: 'mc',
            q: 'Por que `COUNT(*)` com LEFT JOIN conta 1 para quem não tem pedido?',
            opts: [
              'Porque a linha do cliente existe, com NULLs à direita',
              'Porque o LEFT JOIN cria um pedido vazio com id 0',
              'Porque COUNT(*) conta o NULL de p.id como valor',
              'Não conta: COUNT(*) dá 0 para quem não tem pedido'
            ],
            a: 0,
            exp: 'COUNT(*) conta linhas. Para contar pedidos de verdade, use COUNT(p.id), que ignora o NULL.'
          }
        ]
      },
      {
        id: 'u07l3',
        title: 'RIGHT, FULL e CROSS JOIN',
        db: 'rh',
        items: [
          {
            t: 'card',
            title: 'RIGHT e FULL OUTER JOIN',
            md: `- \`RIGHT JOIN\` é o espelho do LEFT: mantém tudo da tabela da **direita**. \`A RIGHT JOIN B\` = \`B LEFT JOIN A\`. Na prática, quase todo mundo prefere o LEFT.
- \`FULL OUTER JOIN\` mantém **tudo dos dois lados**: o que casa vem junto, e o que sobra de cada lado vem com NULLs.

\`\`\`sql:rh
SELECT d.nome AS departamento, p.nome AS projeto
FROM projetos p
FULL OUTER JOIN departamentos d ON d.id = p.departamento_id;
\`\`\`

Diretoria e Pesquisa não têm projeto e aparecem com \`projeto\` NULL.

O SQLite atual suporta RIGHT e FULL. O **MySQL não tem FULL JOIN**: lá se simula com o LEFT JOIN, \`UNION ALL\` e só as linhas da direita que ficaram sem par (um RIGHT JOIN com \`WHERE\` a chave da esquerda \`IS NULL\`).`
          },
          {
            t: 'card',
            title: 'CROSS JOIN: todas as combinações',
            md: `\`CROSS JOIN\` combina **cada linha de A com cada linha de B** (produto cartesiano). 12 tutores × 8 petiscos = 96 linhas.

\`\`\`sql:gatos
SELECT t.nome, p.nome
FROM tutores t
CROSS JOIN petiscos p;
\`\`\`

Todo JOIN parte daqui: o INNER JOIN é esse produto filtrado pelo ON. Por isso um JOIN pode **multiplicar** linhas.

Útil para gerar grades (todos os produtos × todos os meses), mas perigoso por acidente: um JOIN sem condição em tabelas grandes explode. \`FROM a, b\` sem WHERE também é um CROSS JOIN.

> 96 combinações de tutor e petisco. Eu aceito todas.`
          },
          {
            t: 'query',
            q: 'Liste `nome` do departamento e `nome` do funcionário para **todos os departamentos**, mesmo os sem funcionários, usando **RIGHT JOIN** a partir de `funcionarios`.',
            db: 'rh',
            sol: 'SELECT d.nome, f.nome FROM funcionarios f RIGHT JOIN departamentos d ON d.id = f.departamento_id;',
            alt: ['SELECT d.nome, f.nome FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id;'],
            exp: 'RIGHT JOIN mantém todos os departamentos. Pesquisa aparece com funcionário NULL. O mesmo resultado sai com LEFT JOIN invertendo as tabelas.'
          },
          {
            t: 'query',
            q: 'Uma consultora nova (Vera Lins) ainda **não tem departamento**. Liste `nome` do funcionário e `nome` do departamento mostrando **todo mundo dos dois lados**: funcionários sem departamento e departamentos sem funcionários.',
            db: 'rh',
            setup: 'INSERT INTO funcionarios (id, nome, cargo, departamento_id, gerente_id, salario, data_admissao) VALUES (26, \'Vera Lins\', \'Consultora\', NULL, 1, 9000, \'2026-05-01\');',
            sol: 'SELECT f.nome, d.nome FROM funcionarios f FULL OUTER JOIN departamentos d ON d.id = f.departamento_id;',
            alt: [
              'SELECT f.nome, d.nome FROM funcionarios f LEFT JOIN departamentos d ON d.id = f.departamento_id UNION ALL SELECT NULL, d.nome FROM departamentos d WHERE d.id NOT IN (SELECT departamento_id FROM funcionarios WHERE departamento_id IS NOT NULL);'
            ],
            exp: 'FULL OUTER JOIN traz Vera (departamento NULL) e Pesquisa (funcionário NULL), além de todos os pares. 27 linhas.'
          },
          {
            t: 'query',
            q: 'Banco `streaming`: gere **todas as combinações** entre os planos distintos dos usuários e os tipos distintos de título (2 colunas: plano, tipo).',
            db: 'streaming',
            sol: 'SELECT DISTINCT u.plano, t.tipo FROM usuarios u CROSS JOIN titulos t;',
            alt: ['SELECT p.plano, t.tipo FROM (SELECT DISTINCT plano FROM usuarios) p CROSS JOIN (SELECT DISTINCT tipo FROM titulos) t;'],
            hint: 'O CROSS JOIN de usuarios com titulos dá uma linha para cada par de linhas, com muitas repetições de plano e tipo. Qual palavra tira as repetições?',
            exp: 'O CROSS JOIN gera 30 × 18 = 540 linhas, e o DISTINCT deixa só os 6 pares diferentes: 3 planos × 2 tipos. Na unidade 8 você vai ver como tirar as repetições antes de cruzar, com subconsultas no FROM, o que gera bem menos linhas.'
          },
          {
            t: 'predict',
            q: 'São 25 gatos e 8 petiscos. Quantas linhas aparecem?',
            db: 'gatos',
            code: 'SELECT g.nome, p.nome FROM gatos g CROSS JOIN petiscos p;',
            opts: ['200', '33', '25', '8'],
            a: 0,
            exp: 'Produto cartesiano: cada um dos 25 gatos com cada um dos 8 petiscos, 25 × 8 = 200. Quem marcou 33 somou as tabelas em vez de multiplicar.'
          },
          {
            t: 'predict',
            q: 'Abaixo, os 7 departamentos e quantos funcionários cada um tem (todo funcionário tem departamento). Quantas linhas aparecem?',
            db: 'rh',
            show: ['SELECT d.id, d.nome, COUNT(f.id) AS funcionarios FROM departamentos d LEFT JOIN funcionarios f ON f.departamento_id = d.id GROUP BY d.id, d.nome'],
            code: `SELECT d.nome, f.nome
FROM funcionarios f
RIGHT JOIN departamentos d ON d.id = f.departamento_id;`,
            opts: ['26', '25', '7', '32'],
            a: 0,
            exp: 'Cada departamento aparece uma vez por funcionário: 1 + 7 + 6 + 5 + 3 + 3 = 25 linhas. O RIGHT JOIN ainda acrescenta a Pesquisa, que não tem ninguém, com funcionário NULL: 26. Quem marcou 32 somou os 7 departamentos aos 25 funcionários.'
          },
          {
            t: 'match',
            q: 'Ligue cada JOIN ao que ele mantém.',
            pairs: [
              ['INNER JOIN', 'Só as linhas com par nos dois lados'],
              ['LEFT JOIN', 'Tudo da esquerda + pares da direita'],
              ['RIGHT JOIN', 'Tudo da direita + pares da esquerda'],
              ['FULL OUTER JOIN', 'Tudo dos dois lados'],
              ['CROSS JOIN', 'Todas as combinações possíveis']
            ],
            exp: 'Pense no CROSS JOIN como todas as combinações; o INNER fica só com as combinações em que o ON é verdadeiro; LEFT, RIGHT e FULL devolvem também as linhas que ficaram sem par, completando com NULL. Diagramas de Venn enganam aqui: eles não mostram que um JOIN pode multiplicar linhas.'
          },
          {
            t: 'mc',
            q: 'A loja quer um relatório com **todas as categorias em todos os meses** de 2026, mostrando 0 onde não houve venda. Qual JOIN monta a grade categoria × mês antes de somar as vendas?',
            opts: [
              'CROSS JOIN entre categorias e a lista de meses',
              'INNER JOIN entre categorias e pedidos',
              'FULL OUTER JOIN entre categorias e pedidos',
              'RIGHT JOIN entre categorias e produtos'
            ],
            a: 0,
            exp: 'O CROSS JOIN gera todas as combinações, inclusive as sem venda; depois um LEFT JOIN com as vendas preenche os números e COALESCE vira o NULL em 0. Com INNER JOIN, os meses sem venda simplesmente sumiriam, e o FULL não cria as combinações que não existem em nenhum dos lados.'
          },
          {
            t: 'mc',
            q: '`FROM gatos, tutores` (sem WHERE) produz…',
            opts: ['um CROSS JOIN: 25 × 12 = 300 linhas', 'um INNER JOIN automático pelo tutor_id: 23 linhas', 'erro de sintaxe: falta o ON', '25 linhas, uma por gato'],
            a: 0,
            exp: 'A vírgula no FROM é a sintaxe antiga de junção. Sem condição, vira produto cartesiano. Prefira JOIN … ON, que deixa a condição explícita.'
          }
        ]
      },
      {
        id: 'u07l4',
        title: 'Self join, 3+ tabelas e duplicatas',
        db: 'rh',
        items: [
          {
            t: 'card',
            title: 'Self join: a tabela com ela mesma',
            md: `Na tabela \`funcionarios\`, \`gerente_id\` aponta para **outro funcionário**. Para mostrar o nome do gerente, junte a tabela com ela mesma usando dois apelidos:

\`\`\`sql:rh
SELECT f.nome AS funcionario, g.nome AS gerente
FROM funcionarios f
JOIN funcionarios g ON g.id = f.gerente_id
WHERE f.departamento_id = 3;
\`\`\`

\`f\` é o funcionário e \`g\` é o gerente: a mesma tabela, em dois papéis. Como em qualquer JOIN, quem não tem par some; para manter quem não tem gerente, use LEFT JOIN.`
          },
          {
            t: 'card',
            title: 'Três tabelas e a explosão de linhas',
            md: `Para ligar funcionários a projetos, há uma **tabela de ligação** (\`alocacoes\`). Encadeie os JOINs:

\`\`\`sql:rh
SELECT p.nome AS projeto, f.nome AS pessoa, f.cargo
FROM alocacoes a
JOIN funcionarios f ON f.id = a.funcionario_id
JOIN projetos p ON p.id = a.projeto_id;
\`\`\`

**Armadilha:** quando um lado tem várias linhas por chave, o JOIN **repete** o outro lado. No banco loja, \`SUM(p.frete)\` depois de juntar pedidos com itens_pedido dá **3222.70**, mas o frete real é **1402.80**: cada pedido foi somado uma vez por item!

> Somar duas vezes o mesmo sachê não aumenta o sachê. Infelizmente.`
          },
          {
            t: 'query',
            q: 'Liste o nome de cada funcionário e o nome do seu gerente (colunas: funcionário, gerente), incluindo a CEO com gerente NULL.',
            db: 'rh',
            sol: 'SELECT f.nome, g.nome FROM funcionarios f LEFT JOIN funcionarios g ON g.id = f.gerente_id;',
            exp: 'Self join com LEFT para não perder quem está no topo da hierarquia.'
          },
          {
            t: 'query',
            q: 'Para cada gerente, mostre o `nome` e **quantos subordinados diretos** tem, de quem tem mais para quem tem menos (empate: nome A→Z).',
            db: 'rh',
            sol: 'SELECT g.nome, COUNT(*) AS n FROM funcionarios f JOIN funcionarios g ON g.id = f.gerente_id GROUP BY g.id, g.nome ORDER BY n DESC, g.nome;',
            ordered: true,
            exp: 'A Marina (CEO) tem 5 subordinados diretos; Lucas e Paula têm 3.'
          },
          {
            t: 'query',
            q: 'Liste o nome do funcionário, o nome do projeto e as `horas` (nessa ordem) de todas as alocações no projeto **CRM Novo**.',
            db: 'rh',
            sol: 'SELECT f.nome, p.nome, a.horas FROM alocacoes a JOIN funcionarios f ON f.id = a.funcionario_id JOIN projetos p ON p.id = a.projeto_id WHERE p.nome = \'CRM Novo\';',
            exp: 'Três tabelas, dois JOINs. O CRM Novo tem 7 pessoas de vários departamentos.'
          },
          {
            t: 'query',
            q: 'Para cada projeto, mostre o `nome` do projeto, o `nome` do departamento dono e o **total de horas** alocadas (3 colunas).',
            db: 'rh',
            sol: 'SELECT p.nome, d.nome, SUM(a.horas) FROM projetos p JOIN departamentos d ON d.id = p.departamento_id JOIN alocacoes a ON a.projeto_id = p.id GROUP BY p.id, p.nome, d.nome;',
            exp: 'Encadear JOINs e depois agrupar é o pão de cada dia em relatórios.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: um colega quis o **frete total** da loja e escreveu a consulta do editor, que junta `pedidos` com `itens_pedido` e soma o frete repetido. Todo pedido tem pelo menos um item. Corrija para que cada pedido conte **uma vez só** (uma coluna).',
            db: 'loja',
            starter: `SELECT SUM(p.frete)
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id;`,
            sol: 'SELECT SUM(frete) FROM pedidos;',
            hint: 'O frete é um valor por pedido e já mora na tabela pedidos. Os itens ajudam em alguma coisa nesta conta?',
            alt: [
              'SELECT SUM(frete) FROM pedidos WHERE id IN (SELECT pedido_id FROM itens_pedido);',
              'SELECT SUM(p.frete) FROM pedidos p WHERE EXISTS (SELECT 1 FROM itens_pedido i WHERE i.pedido_id = p.id);'
            ],
            exp: 'Some no nível certo: o frete é um por pedido, então basta a tabela pedidos (1402.80). O JOIN repetia cada pedido uma vez por item e dava 3222.70. Quando os itens forem necessários para escolher os pedidos, use IN ou EXISTS (unidade 8) em vez do JOIN.'
          },
          {
            t: 'predict',
            q: 'São 25 funcionários, e a Marina (CEO) é a única sem gerente. Quantas linhas aparecem?',
            db: 'rh',
            code: `SELECT f.nome, g.nome
FROM funcionarios f
JOIN funcionarios g ON g.id = f.gerente_id;`,
            opts: ['24', '25', '11', '5'],
            a: 0,
            exp: 'INNER JOIN descarta a Marina, que tem gerente_id NULL: 24 linhas. Com LEFT JOIN seriam 25.'
          },
          {
            t: 'mc',
            q: 'Um pedido tem 3 itens e 1 pagamento. Juntando `pedidos`, `itens_pedido` e `pagamentos`, quantas vezes o valor do pagamento aparece?',
            opts: ['3 vezes', '1 vez', '4 vezes', 'Nenhuma'],
            a: 0,
            exp: 'Cada item gera uma linha, e o pagamento se repete em todas. SUM(valor) sairia triplicado: agregue cada tabela antes de juntar.'
          },
          {
            t: 'mc',
            q: 'No self join, por que é preciso usar apelidos de tabela (como `f` e `g`)?',
            opts: [
              'Porque a mesma tabela aparece duas vezes, em papéis diferentes',
              'Porque o SQLite exige apelido em toda consulta com JOIN',
              'Para o banco usar o índice da chave primária',
              'Não são: o banco descobre sozinho qual é qual'
            ],
            a: 0,
            exp: 'Sem apelidos, funcionarios.nome seria ambíguo: do funcionário ou do gerente?'
          }
        ]
      },
      {
        id: 'u07l5',
        title: 'Chefão: JOINs',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Chefão da unidade 7',
            md: `Mapa do banco **loja**:

- \`pedidos.cliente_id\` → \`clientes.id\`
- \`itens_pedido.pedido_id\` → \`pedidos.id\`
- \`itens_pedido.produto_id\` → \`produtos.id\`
- \`produtos.categoria_id\` → \`categorias.id\`
- \`pagamentos.pedido_id\` → \`pedidos.id\`

Antes de escrever, pergunte: preciso de **todos** de um lado (LEFT) ou só dos pares (INNER)? Estou somando no nível certo?

> Siga as chaves. Eu sigo o barulho do pacote de ração.`
          },
          {
            t: 'query',
            q: 'Liste `id` do pedido, `data_pedido` e `nome` do cliente dos pedidos **pendentes**, do pedido mais antigo ao mais recente (empate: `id`).',
            db: 'loja',
            sol: 'SELECT p.id, p.data_pedido, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id WHERE p.status = \'pendente\' ORDER BY p.data_pedido, p.id;',
            ordered: true,
            exp: 'INNER JOIN simples + filtro + ordenação.'
          },
          {
            t: 'query',
            q: 'Para cada **categoria**, mostre o nome da categoria e o **faturamento** (soma de `quantidade * preco_unit`) dos pedidos **não cancelados**, do maior faturamento para o menor.',
            db: 'loja',
            sol: 'SELECT cat.nome, SUM(i.quantidade * i.preco_unit) AS fat FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id JOIN produtos pr ON pr.id = i.produto_id JOIN categorias cat ON cat.id = pr.categoria_id WHERE p.status <> \'cancelado\' GROUP BY cat.id, cat.nome ORDER BY fat DESC;',
            hint: 'O valor vendido está em itens_pedido, o status em pedidos e a categoria em produtos → categorias. Encadeie os JOINs a partir dos itens e só então agrupe.',
            ordered: true,
            exp: 'Quatro tabelas: itens → pedidos (status), itens → produtos → categorias. Eletrônicos lidera com folga (cerca de 42.780), quase quatro vezes o segundo lugar, Pet.'
          },
          {
            t: 'query',
            q: 'A loja acabou de cadastrar a **Coleira Refletiva**, que ainda não vendeu nada (o cadastro já foi feito). Liste o `nome` de cada produto e quantas **unidades** foram vendidas no total (soma de `quantidade`), com 0 para quem nunca vendeu. Ordene da **menor** quantidade para a maior (empate: nome A→Z) e mostre só os **5 primeiros**: os produtos que menos saem.',
            db: 'loja',
            setup: 'INSERT INTO produtos (id, nome, categoria_id, preco, estoque, ativo) VALUES (41, \'Coleira Refletiva\', 4, 39.90, 20, 1);',
            sol: 'SELECT pr.nome, COALESCE(SUM(i.quantidade), 0) AS un FROM produtos pr LEFT JOIN itens_pedido i ON i.produto_id = pr.id GROUP BY pr.id, pr.nome ORDER BY un, pr.nome LIMIT 5;',
            hint: 'Produtos sem venda precisam aparecer: comece por produtos. E o que SUM devolve para um grupo sem nenhuma linha de item?',
            ordered: true,
            exp: 'LEFT JOIN + COALESCE para quem não vendeu: a Coleira Refletiva abre a lista com 0, seguida da Caixa de Som Mini (2). Com INNER JOIN a coleira sumiria, e sem o COALESCE ela viria com NULL, porque SUM de nenhuma linha dá NULL, não 0.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` do cliente e o **valor total pago** (soma de `pagamentos.valor`) por cliente, só para quem pagou mais de **4000**, do maior total para o menor.',
            db: 'loja',
            sol: 'SELECT c.nome, SUM(g.valor) AS total FROM clientes c JOIN pedidos p ON p.cliente_id = c.id JOIN pagamentos g ON g.pedido_id = p.id GROUP BY c.id, c.nome HAVING SUM(g.valor) > 4000 ORDER BY total DESC;',
            ordered: true,
            exp: 'Cada pedido tem no máximo um pagamento aqui, então não há duplicação. HAVING filtra os grupos: três clientes, liderados por Natália Gomes (4313.82).'
          },
          {
            t: 'query',
            q: 'Liste `id` e `status` dos pedidos que **não têm pagamento** registrado.',
            db: 'loja',
            sol: 'SELECT p.id, p.status FROM pedidos p LEFT JOIN pagamentos g ON g.pedido_id = p.id WHERE g.id IS NULL;',
            alt: ['SELECT id, status FROM pedidos WHERE id NOT IN (SELECT pedido_id FROM pagamentos);'],
            exp: '17 pedidos, todos pendentes ou cancelados — faz sentido para o negócio.'
          },
          {
            t: 'predict',
            q: 'A loja tem 40 clientes e 120 pedidos (todo pedido tem cliente), e 3 clientes nunca compraram. Quantas linhas aparecem?',
            db: 'loja',
            code: `SELECT c.nome, p.id
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id;`,
            opts: ['123', '120', '40', '160'],
            a: 0,
            exp: '120 pedidos casam com seus clientes, e os 3 clientes sem pedido entram uma vez cada com NULL: 123.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que mostra o nome de cada produto e o nome da sua categoria.',
            tokens: ['SELECT pr.nome, c.nome', 'FROM produtos pr', 'JOIN categorias c', 'ON', 'c.id = pr.categoria_id'],
            extra: ['USING', 'GROUP BY'],
            exp: 'FROM tabela, JOIN outra tabela, ON condição. O USING também liga tabelas, mas só por colunas que têm o mesmo nome dos dois lados, entre parênteses, como USING (categoria_id) se as duas tabelas tivessem essa coluna.'
          },
          {
            t: 'mc',
            q: 'Você quer **todos** os produtos e, quando houver, a quantidade vendida. Qual JOIN usar a partir de `produtos`?',
            opts: ['LEFT JOIN itens_pedido', 'INNER JOIN itens_pedido', 'CROSS JOIN itens_pedido', 'RIGHT JOIN categorias'],
            a: 0,
            exp: '"Todos de um lado, e o outro quando existir" é a definição do LEFT JOIN.'
          }
        ]
      }
    ]
  },
  {
    id: 'u08',
    n: 8,
    title: 'Subconsultas e conjuntos',
    desc: 'Consultas dentro de consultas, EXISTS, tabelas derivadas, UNION, INTERSECT e EXCEPT.',
    color: 'pink',
    mood: 'ofendida',
    lessons: [
      {
        id: 'u08l1',
        title: 'Subconsulta escalar e IN',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'Uma consulta dentro da outra',
            md: `Uma **subconsulta** é um SELECT entre parênteses usado dentro de outro comando.

Quando ela devolve **um único valor** (uma linha, uma coluna), é **escalar** e pode ser usada como um número qualquer:

\`\`\`sql:loja
SELECT id, data_pedido, frete
FROM pedidos
WHERE frete > (SELECT AVG(frete) FROM pedidos);
\`\`\`

O banco calcula a média uma vez e compara cada pedido com ela. Repare que \`WHERE frete > AVG(frete)\` **não** funciona: agregação não pode ir direto no WHERE.`
          },
          {
            t: 'card',
            title: 'IN com subconsulta',
            md: `Quando a subconsulta devolve **uma coluna com várias linhas**, use \`IN\`:

\`\`\`sql:loja
SELECT nome, cidade
FROM clientes
WHERE id IN (SELECT cliente_id FROM pedidos WHERE frete = 0);
\`\`\`

São os clientes com algum pedido de frete grátis. Diferente do JOIN, o IN **não duplica** linhas: um cliente com três pedidos de frete grátis aparece uma vez só. Esse "fica quem tem algum par, uma vez só" tem nome: **semijunção** (*semi-join*). O oposto, "fica quem não tem par", é o anti-join da unidade 7.

> Subconsulta é como eu dentro da caixa de papelão: uma coisa dentro da outra, e as duas perfeitas.`
          },
          {
            t: 'query',
            q: 'Liste `nome` e `preco` dos produtos **mais caros que a média** de preço de todos os produtos.',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos WHERE preco > (SELECT AVG(preco) FROM produtos);',
            exp: 'A subconsulta escalar calcula a média (cerca de 144), e o WHERE compara cada linha com ela.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `preco` do(s) produto(s) com o **maior preço** (use uma subconsulta com MAX).',
            db: 'loja',
            sol: 'SELECT nome, preco FROM produtos WHERE preco = (SELECT MAX(preco) FROM produtos);',
            exp: 'Só o Smartwatch Fit (899). Com a subconsulta, se dois produtos empatassem no topo, os dois apareceriam; LIMIT 1 mostraria só um.'
          },
          {
            t: 'query',
            q: 'Liste `nome` e `cidade` dos clientes que têm **algum pedido enviado** (a caminho), sem repetir clientes.',
            db: 'loja',
            sol: 'SELECT nome, cidade FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos WHERE status = \'enviado\');',
            alt: ['SELECT DISTINCT c.nome, c.cidade FROM clientes c JOIN pedidos p ON p.cliente_id = c.id WHERE p.status = \'enviado\';'],
            exp: 'IN com subconsulta: 13 clientes para 16 pedidos enviados. Um JOIN sem DISTINCT repetiria quem tem mais de um pedido a caminho; o IN só pergunta "está na lista?".'
          },
          {
            t: 'query',
            q: 'Para cada produto da categoria 2, mostre `nome`, `preco` e a **diferença** `preco - média`, em que a média é o preço médio de **todos** os produtos.',
            db: 'loja',
            sol: 'SELECT nome, preco, preco - (SELECT AVG(preco) FROM produtos) FROM produtos WHERE categoria_id = 2;',
            exp: 'Subconsultas escalares também funcionam no SELECT, como se fossem uma constante.'
          },
          {
            t: 'query',
            q: 'Liste `id` e `nome` dos produtos que aparecem em algum pedido **cancelado** (sem repetição).',
            db: 'loja',
            sol: 'SELECT id, nome FROM produtos WHERE id IN (SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id WHERE p.status = \'cancelado\');',
            alt: [
              'SELECT DISTINCT pr.id, pr.nome FROM produtos pr JOIN itens_pedido i ON i.produto_id = pr.id JOIN pedidos p ON p.id = i.pedido_id WHERE p.status = \'cancelado\';'
            ],
            exp: 'A subconsulta pode ter seus próprios JOINs e filtros: 22 produtos. Com JOIN direto, seria preciso DISTINCT para não repetir.'
          },
          {
            t: 'predict',
            q: 'O que acontece no SQLite?',
            db: 'loja',
            code: `SELECT nome FROM produtos
WHERE preco = (SELECT preco FROM produtos WHERE categoria_id = 1);`,
            opts: [
              'Usa só o primeiro preço da subconsulta, sem erro',
              'Erro: a subconsulta devolve mais de um preço',
              'Mostra os produtos com qualquer um dos 5 preços',
              'Mostra todos os produtos, ignorando o WHERE'
            ],
            a: 0,
            exp: 'A subconsulta devolve 5 preços. O SQLite usa silenciosamente o primeiro; Postgres, MySQL, SQL Server e Oracle dariam erro ("a subconsulta devolveu mais de uma linha"). Use IN quando puder vir mais de um valor.'
          },
          {
            t: 'mc',
            q: 'Por que `WHERE preco > AVG(preco)` dá erro?',
            opts: [
              'Agregação não pode ser usada no WHERE',
              'Porque AVG só aceita colunas inteiras, e preco é REAL',
              'Porque faltou um GROUP BY preco antes do WHERE',
              'Não dá erro: compara cada preço com a média'
            ],
            a: 0,
            exp: 'O WHERE avalia linha por linha, antes de qualquer agregação. A subconsulta calcula a média à parte. GROUP BY preco não resolveria: cada grupo teria a média do próprio preço.'
          },
          {
            t: 'fill',
            q: 'Complete para pegar os clientes que já fizeram pedido.',
            code: 'SELECT nome FROM clientes WHERE id ___ (SELECT cliente_id FROM pedidos);',
            a: ['IN'],
            exp: 'IN testa se o id está na lista devolvida pela subconsulta.'
          }
        ]
      },
      {
        id: 'u08l2',
        title: 'EXISTS e a armadilha do NOT IN',
        db: 'gatos',
        items: [
          {
            t: 'card',
            title: 'EXISTS: existe pelo menos um?',
            md: `\`EXISTS (subconsulta)\` é verdadeiro se a subconsulta devolve **pelo menos uma linha**. O que ela seleciona não importa (por isso o \`SELECT 1\`):

\`\`\`sql:gatos
SELECT t.nome
FROM tutores t
WHERE EXISTS (SELECT 1 FROM gatos g
              WHERE g.tutor_id = t.id AND g.peso_kg > 7);
\`\`\`

São os tutores com algum gato de mais de 7 kg. \`NOT EXISTS\` faz o contrário: "não existe nenhum". É o jeito mais seguro de escrever um anti-join.`
          },
          {
            t: 'card',
            title: 'NOT IN + NULL = 0 linhas',
            md: `Se a lista do \`NOT IN\` contém **um único NULL**, nada passa:

\`\`\`sql:gatos
-- tutores sem gatos não castrados... certo?
SELECT nome FROM tutores
WHERE id NOT IN (SELECT tutor_id FROM gatos WHERE castrado = 0);
\`\`\`

O Zeca não é castrado e tem \`tutor_id\` NULL, então a lista ganha um NULL. Para um tutor de id 2, num exemplo menor, \`2 NOT IN (1, 5, NULL)\` vira \`2 <> 1 AND 2 <> 5 AND 2 <> NULL\` → \`TRUE AND TRUE AND UNKNOWN\` → **UNKNOWN**. Resultado: 0 linhas.

Soluções: \`NOT EXISTS\`, ou filtrar \`WHERE tutor_id IS NOT NULL\` dentro da subconsulta.

> Isso me ofende profundamente. Um NULL estragando tudo.`
          },
          {
            t: 'predict',
            q: 'Agora a subconsulta pega o tutor dos gatos **brancos**. Abaixo, os gatos brancos e os gatos sem tutor. Quantos dos 12 tutores aparecem?',
            db: 'gatos',
            show: ['SELECT nome, cor, tutor_id FROM gatos WHERE cor = \'branca\' OR tutor_id IS NULL'],
            code: `SELECT nome FROM tutores
WHERE id NOT IN (SELECT tutor_id FROM gatos WHERE cor = 'branca');`,
            opts: ['8', '0', '4', '12'],
            a: 0,
            exp: 'Zeca e Fumaça são cinza, então não entram na subconsulta: a lista é (8, 9, 6, 3), sem NULL. Aí o NOT IN funciona normalmente: 12 - 4 = 8 tutores. A armadilha do card só aparece quando um NULL entra na lista, como acontecia com castrado = 0.'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos tutores que **não têm nenhum gato não castrado**. (Cuidado com o gato de rua Zeca!)',
            db: 'gatos',
            sol: 'SELECT t.nome FROM tutores t WHERE NOT EXISTS (SELECT 1 FROM gatos g WHERE g.tutor_id = t.id AND g.castrado = 0);',
            hint: 'Para cada tutor, pergunte: existe algum gato dele com castrado = 0? Você quer os tutores em que a resposta é não.',
            alt: ['SELECT nome FROM tutores WHERE id NOT IN (SELECT tutor_id FROM gatos WHERE castrado = 0 AND tutor_id IS NOT NULL);'],
            exp: 'NOT EXISTS não sofre com NULL: 7 tutores (Bruno, Carla, Diego, Felipe, Gabriela, João e Larissa).'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos tutores que têm **pelo menos um gato preto** (use EXISTS).',
            db: 'gatos',
            sol: 'SELECT t.nome FROM tutores t WHERE EXISTS (SELECT 1 FROM gatos g WHERE g.tutor_id = t.id AND g.cor = \'preta\');',
            alt: ['SELECT nome FROM tutores WHERE id IN (SELECT tutor_id FROM gatos WHERE cor = \'preta\');'],
            exp: 'Guilherme e Giovana (Frida, Luna e Lola) e Isabela Nunes (Salem).'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos gatos que **nunca foram ao veterinário** (não aparecem em `consultas`). Use NOT EXISTS.',
            db: 'gatos',
            sol: 'SELECT g.nome FROM gatos g WHERE NOT EXISTS (SELECT 1 FROM consultas c WHERE c.gato_id = g.id);',
            alt: ['SELECT nome FROM gatos WHERE id NOT IN (SELECT gato_id FROM consultas);'],
            exp: 'Só o Biscoito. Aqui NOT IN também funciona porque consultas.gato_id é NOT NULL.'
          },
          {
            t: 'query',
            q: 'Banco `rh`: quantos funcionários **não são gerentes** de ninguém? Uma coluna. (A CEO tem `gerente_id` NULL…)',
            db: 'rh',
            sol: 'SELECT COUNT(*) FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.gerente_id = f.id);',
            alt: ['SELECT COUNT(*) FROM funcionarios WHERE id NOT IN (SELECT gerente_id FROM funcionarios WHERE gerente_id IS NOT NULL);'],
            exp: '14 funcionários não gerenciam ninguém. Com NOT IN sem filtrar o NULL da CEO, a resposta seria 0.'
          },
          {
            t: 'mc',
            q: 'Qual o resultado de `3 NOT IN (1, 2, NULL)`?',
            opts: ['UNKNOWN (o SQLite mostra NULL)', 'TRUE (o SQLite mostra 1)', 'FALSE (o SQLite mostra 0)', 'Erro: NULL não pode estar na lista'],
            a: 0,
            exp: '3 <> NULL é desconhecido, então o AND inteiro fica desconhecido. Já 1 NOT IN (1, 2, NULL) é FALSE, porque 1 <> 1 é falso.'
          },
          {
            t: 'card',
            title: 'ANY, SOME e ALL',
            md: `O padrão SQL compara um valor com **todos** ou com **algum** dos valores de uma subconsulta:

- \`x > ALL (S)\`: x é maior que todos os valores de S;
- \`x > ANY (S)\` (ou \`SOME\`): maior que pelo menos um.

\`IN\` é o mesmo que \`= ANY\`. PostgreSQL, MySQL, SQL Server e Oracle aceitam essa sintaxe; o **SQLite não**. Aqui, troque por MAX/MIN ou por EXISTS. Os gatos mais pesados que todos os persas:

\`\`\`sql:gatos
SELECT nome, peso_kg FROM gatos
WHERE peso_kg > (SELECT MAX(peso_kg) FROM gatos WHERE raca = 'Persa');
\`\`\`

Atenção: ALL e MAX nem sempre concordam. Quando a subconsulta vem vazia ou traz um NULL, os resultados podem mudar.`
          },
          {
            t: 'mc',
            q: 'Nenhum gato é da raça Sagrado da Birmânia, então o WHERE das duas subconsultas não encontra nenhuma linha. No PostgreSQL, quantos dos 25 gatos passam em cada filtro?',
            code: `-- Filtro com ALL
WHERE peso_kg > ALL (SELECT peso_kg FROM gatos
                     WHERE raca = 'Sagrado da Birmânia')
-- Filtro com MAX
WHERE peso_kg > (SELECT MAX(peso_kg) FROM gatos
                 WHERE raca = 'Sagrado da Birmânia')`,
            opts: [
              'Com ALL, todos os gatos passam; com MAX, nenhum',
              'Nenhum passa nos dois',
              'Todos passam nos dois',
              'Os dois dão erro, porque a subconsulta está vazia'
            ],
            a: 0,
            exp: 'Ser maior que todos de um conjunto vazio é verdadeiro: não há ninguém para contrariar. Já o MAX de nenhuma linha é NULL, e peso_kg > NULL é UNKNOWN, que o WHERE descarta.'
          },
          {
            t: 'mc',
            q: '`NOT IN (subconsulta)` equivale a qual comparação do padrão SQL?',
            opts: ['<> ALL (subconsulta)', '<> ANY (subconsulta)', '= ALL (subconsulta)', 'NOT EXISTS (subconsulta)'],
            a: 0,
            exp: '"Não está na lista" é "diferente de todos": <> ALL. Por isso o NOT IN herda a armadilha do NULL: um único x <> NULL vira UNKNOWN. O <> ANY seria "diferente de pelo menos um", quase sempre verdadeiro. O NOT EXISTS é parecido, mas não sofre com NULL.'
          },
          {
            t: 'match',
            q: 'Ligue cada técnica ao seu uso.',
            pairs: [
              ['IN (subconsulta)', 'Valor está na lista devolvida'],
              ['EXISTS', 'Existe pelo menos uma linha relacionada'],
              ['NOT EXISTS', 'Não existe nenhuma linha relacionada (seguro com NULL)'],
              ['NOT IN (subconsulta)', 'Fora da lista — falha se houver NULL']
            ],
            exp: 'Para "não tem", prefira NOT EXISTS ou LEFT JOIN … IS NULL.'
          }
        ]
      },
      {
        id: 'u08l3',
        title: 'Correlacionadas e tabelas derivadas',
        db: 'rh',
        items: [
          {
            t: 'card',
            title: 'Subconsulta correlacionada',
            md: `Uma subconsulta **correlacionada** usa uma coluna da consulta de fora. Ela é (conceitualmente) recalculada **para cada linha**:

\`\`\`sql:rh
SELECT a.funcionario_id, a.projeto_id, a.horas
FROM alocacoes a
WHERE a.horas > (SELECT AVG(a2.horas)
                 FROM alocacoes a2
                 WHERE a2.projeto_id = a.projeto_id);
\`\`\`

"Quem dedica a um projeto mais horas que a média **daquele projeto**?" A média muda conforme o projeto da linha de fora. Os apelidos \`a\` e \`a2\` são essenciais.`
          },
          {
            t: 'card',
            title: 'Subconsulta no FROM',
            md: `Um SELECT entre parênteses no \`FROM\` vira uma **tabela derivada**. Dê sempre um apelido a ela: o SQLite aceita sem, mas o MySQL e o SQL Server (e o PostgreSQL antes da versão 16) dão erro.

\`\`\`sql:rh
SELECT AVG(n) AS media_pessoas_por_projeto
FROM (SELECT projeto_id, COUNT(*) AS n
      FROM alocacoes
      GROUP BY projeto_id) AS t;
\`\`\`

É como agregar em duas etapas: primeiro por projeto, depois a média dos projetos. A mesma ideia, mais legível, é a **CTE**: \`WITH t AS (…) SELECT … FROM t\` — você vai vê-la a fundo mais adiante.

> Média de médias, contagem de contagens… eu só conto cochilos.`
          },
          {
            t: 'query',
            q: 'Liste `nome`, `departamento_id` e `salario` dos funcionários que ganham **mais que a média do seu departamento**.',
            db: 'rh',
            sol: 'SELECT f.nome, f.departamento_id, f.salario FROM funcionarios f WHERE f.salario > (SELECT AVG(f2.salario) FROM funcionarios f2 WHERE f2.departamento_id = f.departamento_id);',
            exp: 'A subconsulta correlacionada recalcula a média para o departamento de cada funcionário: 9 pessoas. A CEO não aparece porque é a única do departamento 1 e não supera a própria média.'
          },
          {
            t: 'query',
            q: 'Banco `gatos`: liste `nome`, `raca` e `peso_kg` dos gatos **mais pesados que a média da sua raça**.',
            db: 'gatos',
            sol: 'SELECT g.nome, g.raca, g.peso_kg FROM gatos g WHERE g.peso_kg > (SELECT AVG(g2.peso_kg) FROM gatos g2 WHERE g2.raca = g.raca);',
            exp: 'Raças com um único gato nunca aparecem: ninguém é mais pesado que a própria média. A Frida (4,2 kg) está acima da média SRD (cerca de 3,77 kg).'
          },
          {
            t: 'query',
            q: 'Para cada funcionário, mostre `nome` e o **número de projetos** em que está alocado, usando uma subconsulta no SELECT (0 para quem não tem).',
            db: 'rh',
            sol: 'SELECT f.nome, (SELECT COUNT(*) FROM alocacoes a WHERE a.funcionario_id = f.id) FROM funcionarios f;',
            alt: ['SELECT f.nome, COUNT(a.projeto_id) FROM funcionarios f LEFT JOIN alocacoes a ON a.funcionario_id = f.id GROUP BY f.id, f.nome;'],
            exp: 'Subconsulta escalar correlacionada no SELECT. COUNT de nenhuma linha dá 0, então não precisa de COALESCE.'
          },
          {
            t: 'query',
            q: 'Banco `loja`: qual a **média de pedidos por cliente** (considerando só clientes que fizeram pedidos)? Use uma tabela derivada. Uma coluna.',
            db: 'loja',
            sol: 'SELECT AVG(n) FROM (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) AS t;',
            alt: [
              'SELECT COUNT(*) * 1.0 / COUNT(DISTINCT cliente_id) FROM pedidos;',
              'WITH t AS (SELECT cliente_id, COUNT(*) AS n FROM pedidos GROUP BY cliente_id) SELECT AVG(n) FROM t;'
            ],
            exp: '120 pedidos / 37 clientes ≈ 3,24. Primeiro você agrega por cliente; depois, tira a média.'
          },
          {
            t: 'query',
            q: 'Banco `streaming`: a usuária Rita Moura, de Portugal, acabou de se cadastrar e ainda não assistiu nada (o cadastro já foi feito). Para cada `pais`, mostre a **média de visualizações por usuário** do país, contando quem não viu nada (2 colunas). Use uma tabela derivada que conte as visualizações de cada usuário.',
            db: 'streaming',
            setup: 'INSERT INTO usuarios (id, nome, pais, plano, criado_em) VALUES (31, \'Rita Moura\', \'Portugal\', \'básico\', \'2026-12-20\');',
            sol: 'SELECT pais, AVG(n) FROM (SELECT u.id, u.pais, COUNT(v.id) AS n FROM usuarios u LEFT JOIN visualizacoes v ON v.usuario_id = u.id GROUP BY u.id, u.pais) AS t GROUP BY pais;',
            hint: 'Etapa 1: uma linha por usuário, com o país e quantas visualizações ele tem (cuidado com quem não viu nada). Etapa 2: a média dessa contagem por país.',
            alt: [
              'SELECT pais, AVG(n) FROM (SELECT u.pais, (SELECT COUNT(*) FROM visualizacoes v WHERE v.usuario_id = u.id) AS n FROM usuarios u) GROUP BY pais;'
            ],
            exp: 'Agregação em dois níveis: por usuário e depois por país. O México lidera com 12 por usuário. Portugal cai para 8,5, porque a Rita entra com 0; com INNER JOIN ela sumiria e a média ficaria em 11,33.'
          },
          {
            t: 'predict',
            q: 'Abaixo, um resumo dos salários por departamento. Quantas linhas aparecem?',
            db: 'rh',
            show: ['SELECT departamento_id, COUNT(*) AS pessoas, MIN(salario) AS menor, MAX(salario) AS maior FROM funcionarios GROUP BY departamento_id'],
            code: `SELECT departamento_id, MAX(salario)
FROM (SELECT * FROM funcionarios WHERE salario < 20000) AS t
GROUP BY departamento_id;`,
            opts: ['5', '6', '7', '25'],
            a: 0,
            exp: 'Tirando quem ganha 20000 ou mais, o departamento 1 (só a CEO, 42000) desaparece. Os outros 5 departamentos ainda têm gente abaixo de 20000.'
          },
          {
            t: 'mc',
            q: 'O que torna uma subconsulta **correlacionada**?',
            opts: ['Ela usa uma coluna da consulta externa', 'Ela fica no FROM, como tabela derivada', 'Ela tem um GROUP BY dentro dela', 'Ela devolve várias colunas de uma vez'],
            a: 0,
            exp: 'A referência à linha de fora (como a.projeto_id no exemplo do card) é o que a liga à consulta externa. Ficar no FROM ou ter GROUP BY não a torna correlacionada: a tabela derivada, por exemplo, roda sozinha.'
          },
          {
            t: 'mc',
            q: 'A diretoria pediu "o salário médio da empresa". Um analista calculou a média por departamento e depois tirou a média dessas médias. Por que o número sai diferente de `SELECT AVG(salario) FROM funcionarios`?',
            code: `SELECT AVG(media)
FROM (SELECT departamento_id, AVG(salario) AS media
      FROM funcionarios
      GROUP BY departamento_id) AS t;`,
            opts: [
              'Cada departamento pesa igual, tenha 1 ou 7 pessoas',
              'Porque AVG de AVG sempre dá o mesmo valor; a diferença é arredondamento',
              'Porque a subconsulta no FROM ignora os funcionários sem departamento',
              'Porque faltou ORDER BY, e a média muda com a ordem'
            ],
            a: 0,
            exp: 'A média de médias dá cerca de 18.029, contra 14.592 da média real: o departamento 1 (uma pessoa, 42.000) vale tanto quanto o 2 (sete pessoas). Média de médias só bate com a média geral quando todos os grupos têm o mesmo tamanho. Nomeie sempre a tabela derivada (AS t): vários bancos dão erro sem o apelido.'
          },
          {
            t: 'mc',
            q: 'Uma tabela derivada comum não enxerga as outras tabelas do FROM. No PostgreSQL, o que a palavra `LATERAL` muda nesta consulta?',
            code: `SELECT d.nome, t.nome, t.salario
FROM departamentos d
CROSS JOIN LATERAL (
  SELECT f.nome, f.salario FROM funcionarios f
  WHERE f.departamento_id = d.id
  ORDER BY f.salario DESC LIMIT 2) AS t;`,
            opts: [
              'A subconsulta pode usar d.id e trazer até 2 linhas por departamento',
              'Ela faz a subconsulta rodar uma única vez para todos os departamentos',
              'O CROSS JOIN passa a manter os departamentos sem ninguém',
              'Nada: LATERAL é só um apelido para a tabela derivada'
            ],
            a: 0,
            exp: 'LATERAL deixa a tabela derivada ser correlacionada: ela é recalculada para cada departamento e, ao contrário da subconsulta no SELECT, pode devolver várias linhas e colunas. PostgreSQL, Oracle e MySQL 8.0.14+ têm LATERAL; o SQL Server usa CROSS APPLY. O SQLite não tem: aqui, o top 2 por grupo sai com funções de janela (unidade 10).'
          }
        ]
      },
      {
        id: 'u08l4',
        title: 'UNION, INTERSECT e EXCEPT',
        db: 'streaming',
        items: [
          {
            t: 'card',
            title: 'Somando resultados',
            md: `Operadores de conjunto combinam os resultados de dois SELECTs **com o mesmo número de colunas** (e tipos compatíveis):

- \`UNION\` → junta e **remove duplicatas**;
- \`UNION ALL\` → junta **tudo**, com repetições (e é mais rápido: não precisa comparar).

\`\`\`sql:streaming
SELECT usuario_id FROM avaliacoes WHERE titulo_id = 3
UNION
SELECT usuario_id FROM avaliacoes WHERE titulo_id = 17;
\`\`\`

Os nomes das colunas vêm do **primeiro** SELECT, e um \`ORDER BY\` no final ordena o resultado combinado.`
          },
          {
            t: 'card',
            title: 'Interseção e diferença',
            md: `- \`INTERSECT\` → só o que está **nos dois** resultados;
- \`EXCEPT\` → o que está no **primeiro e não no segundo**.

\`\`\`sql:streaming
-- avaliou o título 3 mas não o 17
SELECT usuario_id FROM avaliacoes WHERE titulo_id = 3
EXCEPT
SELECT usuario_id FROM avaliacoes WHERE titulo_id = 17;
\`\`\`

Como o UNION, os dois **removem duplicatas**. O padrão tem ainda \`INTERSECT ALL\` e \`EXCEPT ALL\`, que contam as repetições (PostgreSQL, Oracle 21c+ e MySQL 8.0.31+); o SQLite não tem.

No Oracle, o EXCEPT tradicionalmente se chama \`MINUS\`, e versões antigas do MySQL não têm INTERSECT nem EXCEPT. Ao contrário do NOT IN, o EXCEPT trata NULLs como iguais.

> UNION ALL de sachês, por favor. Sem remover os repetidos.`
          },
          {
            t: 'predict',
            q: 'O título 6 tem 10 avaliações e o 10 tem 8; 4 usuários avaliaram os dois. Quantas linhas aparecem?',
            db: 'streaming',
            code: `SELECT usuario_id FROM avaliacoes WHERE titulo_id = 6
UNION ALL
SELECT usuario_id FROM avaliacoes WHERE titulo_id = 10;`,
            opts: ['18', '14', '4', '10'],
            a: 0,
            exp: 'UNION ALL mantém tudo: 10 + 8 = 18. Com UNION (sem ALL), os 4 repetidos sairiam: 14.'
          },
          {
            t: 'query',
            q: 'Liste os `usuario_id` (sem repetição) de quem avaliou o título **6 ou** o título **10**, usando UNION.',
            db: 'streaming',
            sol: 'SELECT usuario_id FROM avaliacoes WHERE titulo_id = 6 UNION SELECT usuario_id FROM avaliacoes WHERE titulo_id = 10;',
            alt: ['SELECT DISTINCT usuario_id FROM avaliacoes WHERE titulo_id IN (6, 10);'],
            exp: '14 usuários. UNION remove duplicatas, como um DISTINCT no resultado final.'
          },
          {
            t: 'query',
            q: 'Liste os `usuario_id` de quem avaliou **os dois** títulos, o 6 **e** o 10.',
            db: 'streaming',
            sol: 'SELECT usuario_id FROM avaliacoes WHERE titulo_id = 6 INTERSECT SELECT usuario_id FROM avaliacoes WHERE titulo_id = 10;',
            alt: ['SELECT usuario_id FROM avaliacoes WHERE titulo_id IN (6, 10) GROUP BY usuario_id HAVING COUNT(DISTINCT titulo_id) = 2;'],
            exp: 'INTERSECT: usuários 11, 16, 27 e 30. Note que WHERE titulo_id = 6 AND titulo_id = 10 nunca seria verdadeiro numa mesma linha.'
          },
          {
            t: 'query',
            q: 'Liste os pares (`usuario_id`, `titulo_id`), **sem repetição**, de quem **assistiu** a um título (`visualizacoes`) mas **nunca o avaliou** (`avaliacoes`).',
            db: 'streaming',
            sol: 'SELECT usuario_id, titulo_id FROM visualizacoes EXCEPT SELECT usuario_id, titulo_id FROM avaliacoes;',
            alt: [
              'SELECT DISTINCT v.usuario_id, v.titulo_id FROM visualizacoes v WHERE NOT EXISTS (SELECT 1 FROM avaliacoes a WHERE a.usuario_id = v.usuario_id AND a.titulo_id = v.titulo_id);'
            ],
            exp: 'EXCEPT compara as duas colunas juntas e também remove duplicatas: 36 pares.'
          },
          {
            t: 'query',
            q: 'Monte uma lista única com duas colunas, `tipo` e `nome`: os títulos de **suspense** (tipo `\'título\'`, nome = `titulo`) e os usuários do **Chile** (tipo `\'usuário\'`, nome = `nome`). Ordene por `tipo` e depois `nome`.',
            db: 'streaming',
            sol: 'SELECT \'título\' AS tipo, titulo AS nome FROM titulos WHERE genero = \'suspense\' UNION ALL SELECT \'usuário\', nome FROM usuarios WHERE pais = \'Chile\' ORDER BY tipo, nome;',
            alt: [
              'SELECT \'título\', titulo FROM titulos WHERE genero = \'suspense\' UNION SELECT \'usuário\', nome FROM usuarios WHERE pais = \'Chile\' ORDER BY 1, 2;'
            ],
            ordered: true,
            exp: 'Uma coluna literal ajuda a saber de onde veio cada linha. O ORDER BY no fim vale para o resultado combinado e usa os nomes do primeiro SELECT.'
          },
          {
            t: 'mc',
            q: 'Qual combinação dá **erro**?',
            opts: [
              'SELECT nome, pais FROM usuarios UNION SELECT titulo FROM titulos;',
              'SELECT nome FROM usuarios UNION SELECT titulo FROM titulos;',
              'SELECT id FROM usuarios EXCEPT SELECT usuario_id FROM avaliacoes;',
              'SELECT pais FROM usuarios INTERSECT SELECT pais FROM usuarios;'
            ],
            a: 0,
            exp: 'Os dois lados precisam ter o mesmo número de colunas: 2 contra 1 é erro.'
          },
          {
            t: 'match',
            q: 'Ligue o operador ao resultado.',
            pairs: [
              ['UNION', 'Tudo dos dois, sem repetição'],
              ['UNION ALL', 'Tudo dos dois, com repetição'],
              ['INTERSECT', 'Só o que está nos dois'],
              ['EXCEPT', 'O que está no primeiro e não no segundo']
            ],
            exp: 'Pense em conjuntos: união, interseção e diferença.'
          },
          {
            t: 'order',
            q: 'Monte a consulta que lista os usuários que avaliaram o título 4, mas não o 12.',
            tokens: ['SELECT usuario_id FROM avaliacoes', 'WHERE titulo_id = 4', 'EXCEPT', 'SELECT usuario_id FROM avaliacoes', 'WHERE titulo_id = 12'],
            extra: ['UNION', 'INTERSECT'],
            exp: 'Primeiro conjunto, EXCEPT, segundo conjunto. A ordem dos lados importa no EXCEPT!'
          },
          {
            t: 'mc',
            q: 'No MySQL, sem FULL JOIN, um colega escreveu `… a LEFT JOIN b … UNION … a RIGHT JOIN b …`. Por que isso pode perder linhas?',
            opts: [
              'O UNION sem ALL apaga também duplicatas legítimas',
              'O RIGHT JOIN não devolve as linhas da direita sem par',
              'O LEFT JOIN descarta as linhas da esquerda sem par',
              'Não perde: é exatamente um FULL JOIN em qualquer caso'
            ],
            a: 0,
            exp: 'O UNION elimina duplicatas, inclusive dois pares iguais que o FULL JOIN manteria (duas pessoas com o mesmo nome no mesmo departamento, por exemplo). O certo é LEFT JOIN, UNION ALL e, na segunda parte, só as linhas da direita sem par (WHERE a chave da esquerda IS NULL).'
          },
          {
            t: 'predict',
            q: 'No padrão SQL (e no PostgreSQL, no SQL Server e no MySQL), o INTERSECT vem **antes** do UNION e do EXCEPT, como a multiplicação antes da soma. O SQLite e o Oracle dão a todos o mesmo peso e vão da **esquerda para a direita**. O que esta consulta devolve no SQLite?',
            db: 'streaming',
            code: 'SELECT 1 AS x UNION SELECT 2 INTERSECT SELECT 2;',
            opts: ['Só o 2', 'O 1 e o 2', 'Só o 1', 'Nenhuma linha'],
            a: 0,
            exp: 'Da esquerda para a direita: (1 UNION 2) dá {1, 2}, e o INTERSECT com {2} deixa só o 2. No PostgreSQL, 2 INTERSECT 2 seria feito primeiro, e o resultado seria 1 e 2. O SQLite não aceita parênteses em volta dos SELECTs: para mudar a ordem, use uma subconsulta ou uma CTE.'
          }
        ]
      },
      {
        id: 'u08l5',
        title: 'Chefão: Subconsultas e conjuntos',
        db: 'loja',
        items: [
          {
            t: 'card',
            title: 'O Chefão final do bloco',
            md: `Você chegou ao fim dos fundamentos! Para cada problema, escolha a ferramenta:

| Pergunta | Ferramenta |
|---|---|
| comparar com um valor calculado | subconsulta escalar |
| está numa lista? | IN |
| existe / não existe algo relacionado? | EXISTS / NOT EXISTS |
| comparar com o próprio grupo | correlacionada |
| agregar em duas etapas | tabela derivada (ou CTE) |
| juntar / cruzar resultados | UNION, INTERSECT, EXCEPT |

> Se você passar daqui, eu prometo não derrubar nada da mesa. Hoje.`
          },
          {
            t: 'query',
            q: 'Liste `nome`, `categoria_id` e `preco` do produto **mais caro de cada categoria** (use subconsulta correlacionada). Ordene por `categoria_id`.',
            db: 'loja',
            sol: 'SELECT p.nome, p.categoria_id, p.preco FROM produtos p WHERE p.preco = (SELECT MAX(p2.preco) FROM produtos p2 WHERE p2.categoria_id = p.categoria_id) ORDER BY p.categoria_id;',
            hint: 'Para cada produto, compare o preço dele com o maior preço da mesma categoria. A subconsulta precisa olhar a categoria da linha de fora.',
            alt: [
              'SELECT p.nome, p.categoria_id, p.preco FROM produtos p JOIN (SELECT categoria_id, MAX(preco) AS mx FROM produtos GROUP BY categoria_id) m ON m.categoria_id = p.categoria_id AND m.mx = p.preco ORDER BY p.categoria_id;'
            ],
            ordered: true,
            exp: 'O clássico "maior de cada grupo". A versão com tabela derivada + JOIN também é muito usada; mais adiante, funções de janela resolvem isso com ROW_NUMBER().'
          },
          {
            t: 'query',
            q: 'Liste o `nome` dos clientes que fizeram pedido **em 2025 e também em 2026** (use INTERSECT ou EXISTS), sem repetir clientes.',
            db: 'loja',
            sol: 'SELECT c.nome FROM clientes c WHERE c.id IN (SELECT cliente_id FROM pedidos WHERE data_pedido LIKE \'2025%\' INTERSECT SELECT cliente_id FROM pedidos WHERE data_pedido LIKE \'2026%\');',
            hint: 'Monte o conjunto de clientes com pedido em 2025 e o de 2026. Quem está nos dois?',
            alt: [
              'SELECT c.nome FROM clientes c WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.data_pedido LIKE \'2025%\') AND EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id AND p.data_pedido LIKE \'2026%\');'
            ],
            exp: 'Dois EXISTS com AND ou um INTERSECT de ids: as duas formas respondem "nos dois anos" (28 clientes).'
          },
          {
            t: 'query',
            q: 'Liste `id`, `nome` e `preco` dos produtos **ativos** que **não estão** em nenhum pedido aguardando envio (status `pendente` ou `pago`).',
            db: 'loja',
            sol: 'SELECT pr.id, pr.nome, pr.preco FROM produtos pr WHERE pr.ativo = 1 AND NOT EXISTS (SELECT 1 FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id WHERE i.produto_id = pr.id AND p.status IN (\'pendente\', \'pago\'));',
            hint: 'Para cada produto ativo, existe algum item dele num pedido pendente ou pago? Os itens não têm status: a subconsulta precisa juntar itens_pedido com pedidos.',
            alt: [
              'SELECT id, nome, preco FROM produtos WHERE ativo = 1 AND id NOT IN (SELECT i.produto_id FROM itens_pedido i JOIN pedidos p ON p.id = i.pedido_id WHERE p.status IN (\'pendente\', \'pago\'));'
            ],
            exp: 'NOT EXISTS com JOIN dentro da subconsulta: 10 produtos. O Halter 2kg também não está em nenhum desses pedidos, mas é inativo: sem o ativo = 1 ele entraria. Aqui o NOT IN também funciona porque produto_id nunca é NULL.'
          },
          {
            t: 'query',
            q: 'Liste `id`, `data_pedido` e `frete` dos pedidos com frete **acima da média de frete** dos pedidos do **mesmo status**.',
            db: 'loja',
            sol: 'SELECT p.id, p.data_pedido, p.frete FROM pedidos p WHERE p.frete > (SELECT AVG(p2.frete) FROM pedidos p2 WHERE p2.status = p.status);',
            exp: 'Correlacionada pelo status: cada pedido é comparado com a média do seu grupo.'
          },
          {
            t: 'query',
            q: 'Qual o **maior** valor total de um pedido (soma de `quantidade * preco_unit` dos itens)? Uma coluna, usando uma tabela derivada.',
            db: 'loja',
            sol: 'SELECT MAX(total) FROM (SELECT pedido_id, SUM(quantidade * preco_unit) AS total FROM itens_pedido GROUP BY pedido_id) AS t;',
            alt: ['SELECT SUM(quantidade * preco_unit) AS total FROM itens_pedido GROUP BY pedido_id ORDER BY total DESC LIMIT 1;'],
            exp: 'Agregar por pedido e depois pegar o máximo: duas etapas, uma tabela derivada. O maior pedido soma 3216.94.'
          },
          {
            t: 'query',
            q: 'Liste as **cidades** (coluna `cidade`) onde há clientes de **SP** ou de **RJ**, sem repetição, em ordem alfabética. Use UNION.',
            db: 'loja',
            sol: 'SELECT cidade FROM clientes WHERE estado = \'SP\' UNION SELECT cidade FROM clientes WHERE estado = \'RJ\' ORDER BY cidade;',
            alt: ['SELECT DISTINCT cidade FROM clientes WHERE estado IN (\'SP\', \'RJ\') ORDER BY cidade;'],
            ordered: true,
            exp: 'UNION remove duplicatas e o ORDER BY final ordena tudo: Campinas, Niterói, Rio de Janeiro e São Paulo.'
          },
          {
            t: 'card',
            title: 'A álgebra por trás do SQL',
            md: `O modelo relacional tem uma **álgebra**: operações que recebem relações e devolvem uma relação. Como o resultado é sempre uma tabela, as consultas se encaixam umas nas outras, como nas subconsultas.

| Álgebra | SQL |
|---|---|
| seleção σ (escolhe linhas) | WHERE |
| projeção π (escolhe colunas) | lista do SELECT |
| junção ⋈ (produto × filtrado) | JOIN … ON |
| união ∪, diferença −, interseção ∩ | UNION, EXCEPT, INTERSECT |
| divisão ÷ (quem tem **todos**) | NOT EXISTS duplo, ou GROUP BY … HAVING COUNT |

A divisão não tem palavra própria: "viu todos" vira "não existe título que ele não viu". Na álgebra não há linhas repetidas nem NULL; no SQL, há os dois.`
          },
          {
            t: 'query',
            q: 'Banco `streaming`: liste `id` e `nome` dos usuários que assistiram (tabela `visualizacoes`) a **todos** os títulos do gênero `suspense`.',
            db: 'streaming',
            show: ['SELECT id, titulo, genero FROM titulos WHERE genero = \'suspense\''],
            sol: 'SELECT u.id, u.nome FROM usuarios u WHERE NOT EXISTS (SELECT 1 FROM titulos t WHERE t.genero = \'suspense\' AND NOT EXISTS (SELECT 1 FROM visualizacoes v WHERE v.usuario_id = u.id AND v.titulo_id = t.id));',
            alt: [
              'SELECT u.id, u.nome FROM usuarios u JOIN visualizacoes v ON v.usuario_id = u.id JOIN titulos t ON t.id = v.titulo_id WHERE t.genero = \'suspense\' GROUP BY u.id, u.nome HAVING COUNT(DISTINCT t.id) = (SELECT COUNT(*) FROM titulos WHERE genero = \'suspense\');'
            ],
            hint: 'Reformule: não existe título de suspense que esse usuário não tenha assistido. Ou conte, por usuário, quantos títulos de suspense diferentes ele viu e compare com o total de títulos de suspense.',
            exp: 'Só o Vinícius Costa viu os 3. Com HAVING, o COUNT(DISTINCT) é essencial: quem viu o mesmo título duas vezes contaria em dobro sem ele.'
          },
          {
            t: 'mc',
            q: 'Qual expressão da álgebra relacional corresponde a `SELECT DISTINCT cidade FROM clientes WHERE estado = \'SP\'`?',
            opts: [
              'π cidade (σ estado = \'SP\' (clientes))',
              'σ cidade (π estado = \'SP\' (clientes))',
              'π estado = \'SP\' (σ cidade (clientes))',
              'clientes ⋈ π cidade'
            ],
            a: 0,
            exp: 'Primeiro a seleção σ escolhe as linhas de SP; depois a projeção π fica só com a cidade. O DISTINCT é o que deixa o SQL igual à álgebra: na álgebra, a projeção já elimina repetições; no SQL, sem DISTINCT, São Paulo apareceria uma vez por cliente.'
          },
          {
            t: 'predict',
            q: 'Os clientes 12, 28 e 29 (abaixo) nunca fizeram pedido. Pense: pode haver NULL na lista da subconsulta? Quantas linhas aparecem?',
            db: 'loja',
            show: ['SELECT id, nome, email FROM clientes WHERE id IN (12, 28, 29)'],
            code: `SELECT id FROM clientes
WHERE id NOT IN (SELECT cliente_id FROM pedidos)
  AND email IS NOT NULL;`,
            opts: ['3', '0', '40', '37'],
            a: 0,
            exp: 'pedidos.cliente_id é NOT NULL, então o NOT IN funciona: os 3 clientes que nunca compraram (12, 28 e 29), e todos têm e-mail.'
          },
          {
            t: 'mc',
            q: 'Banco `rh`: qual consulta encontra corretamente os funcionários que **não** são gerentes de ninguém? (Veja o começo da tabela abaixo.)',
            db: 'rh',
            show: ['SELECT id, nome, cargo, gerente_id FROM funcionarios LIMIT 4'],
            opts: [
              'SELECT nome FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.gerente_id = f.id);',
              'SELECT nome FROM funcionarios WHERE id NOT IN (SELECT gerente_id FROM funcionarios);',
              'SELECT nome FROM funcionarios WHERE gerente_id IS NULL;',
              'SELECT nome FROM funcionarios f WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.id = f.gerente_id);'
            ],
            a: 0,
            exp: 'O NOT IN quebra por causa do gerente_id NULL da CEO. gerente_id IS NULL acha quem não TEM gerente, que é outra pergunta, e o NOT EXISTS com `s.id = f.gerente_id` olha na direção errada: procura o gerente de cada pessoa, não os subordinados, e só sobra a CEO.'
          }
        ]
      }
    ]
  }
]);
