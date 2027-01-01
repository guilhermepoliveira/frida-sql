window.FR = window.FR || {};
FR.datasets = FR.datasets || {};

FR.datasets.caso = {
  title: 'O Caso do Vaso Quebrado',
  desc: 'A casa do Guilherme e da Giovana na madrugada de 14 para 15 de novembro de 2026: moradores, cômodos, sensores, celulares, comedouro, pistas e depoimentos.',
  sql: `
CREATE TABLE moradores (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  especie TEXT NOT NULL,
  idade INTEGER,
  descricao TEXT
);
INSERT INTO moradores VALUES
 (1, 'Guilherme',    'humano',   NULL, 'Dono da casa e tutor das gatas, junto com a Giovana. Encontrou o vaso quebrado.'),
 (2, 'Caio Souza',   'humano',   16, 'Hóspede da semana. Estudante, fã de doces e de ficar acordado.'),
 (3, 'Lurdes Souza', 'humana',   74, 'Hóspede da semana, avó do Caio. Dorme no sofá-cama do escritório, enrolada numa manta preta de tricô.'),
 (4, 'Frida',        'gata',      5, 'Gata preta. Principal suspeita: foi encontrada sentada ao lado do vaso.'),
 (5, 'Luna',         'gata',      4, 'Gata preta. Dorme no quarto do casal.'),
 (6, 'Lola',         'gata',      2, 'Gata preta, a caçula da casa. Dorme no quarto do casal.'),
 (7, 'Bolacha',      'cachorro',  7, 'Vira-lata caramelo. Dorme no quintal.'),
 (8, 'Robertão',     'robô',      1, 'Robô aspirador com limpeza agendada.'),
 (9, 'Giovana',      'humana',   NULL, 'Dona da casa e tutora das gatas, junto com o Guilherme. Sono pesado.');

CREATE TABLE comodos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL
);
INSERT INTO comodos VALUES
 (1, 'sala'), (2, 'cozinha'), (3, 'lavanderia'), (4, 'corredor'), (5, 'quarto do casal'),
 (6, 'quarto de hóspedes'), (7, 'escritório'), (8, 'banheiro'), (9, 'quintal');

CREATE TABLE pistas (
  id INTEGER PRIMARY KEY,
  comodo_id INTEGER REFERENCES comodos(id),
  tipo TEXT,
  descricao TEXT,
  encontrada_em DATETIME
);
INSERT INTO pistas VALUES
 (1, 1, 'objeto',  'Vaso azul de flores quebrado em sete pedaços, ao lado do aparador.', '2026-11-15 07:10:00'),
 (2, 1, 'pegadas', 'Pegadas de patinha com terra do vaso no tapete, vindo da porta do corredor até o vaso.', '2026-11-15 07:12:00'),
 (3, 1, 'pelos',   'Pelos pretos no aparador.', '2026-11-15 07:14:00'),
 (4, 1, 'mancha',  'Gotinhas de calda de caramelo no chão, perto dos cacos.', '2026-11-15 07:15:00'),
 (5, 4, 'rastro',  'Rastro de terra em linha reta, com marcas de escova giratória.', '2026-11-15 07:20:00'),
 (6, 2, 'objeto',  'Forma de pudim com uma fatia a menos, coberta com papel-alumínio torto.', '2026-11-15 07:30:00'),
 (7, 3, 'objeto',  'Comedouro automático da Frida com só um restinho de ração.', '2026-11-15 07:40:00'),
 (8, 6, 'objeto',  'Pratinho com restos de pudim e uma colher, escondido debaixo da cama.', '2026-11-15 08:05:00');

CREATE TABLE depoimentos (
  morador_id INTEGER REFERENCES moradores(id),
  onde_estava TEXT,
  texto TEXT
);
INSERT INTO depoimentos VALUES
 (1, 'quarto do casal',  'Fui dormir antes da meia-noite com a Giovana, a Luna e a Lola, com a porta fechada. Não acordei. De manhã encontrei a Frida sentadinha do lado do vaso, com cara de inocente.'),
 (2, 'quarto de hóspedes', 'Dormi cedo, juro. Só levantei uma vez para beber água na cozinha, rapidinho. Nem passei pela sala.'),
 (3, 'escritório',       'Levantei para ir ao banheiro umas duas e quinze e voltei para a cama. Mais tarde ouvi um barulho de motor, tipo um bicho roncando, lá pelas três.'),
 (4, 'lavanderia',       'Já tava assim quando eu cheguei.'),
 (7, 'quintal',          'Au.'),
 (8, 'corredor',         'Bip. Limpeza das 03:00 concluída. Bip. Obstáculo contornado na sala.'),
 (9, 'quarto do casal',  'Dormi pesado e só acordei com o grito do Guilherme. Quando cheguei na sala, a Frida estava sentada do lado dos cacos, olhando para a gente como se fosse a vítima.');

CREATE TABLE eventos (
  id INTEGER PRIMARY KEY,
  momento DATETIME NOT NULL,
  comodo_id INTEGER REFERENCES comodos(id),
  dispositivo TEXT NOT NULL,
  tipo TEXT NOT NULL,
  morador_id INTEGER REFERENCES moradores(id),
  detalhe TEXT
);
INSERT INTO eventos (momento, comodo_id, dispositivo, tipo, morador_id, detalhe) VALUES
 ('2026-11-14 22:50:00', 9, 'porta',              'porta trancada',     NULL, 'Porta do quintal trancada por dentro.'),
 ('2026-11-14 23:38:00', 5, 'porta',              'porta fechada',      NULL, 'Porta do quarto do casal fechada.'),
 ('2026-11-14 23:45:00', 5, 'relógio',            'sono iniciado',      1,    'Relógio inteligente do Guilherme: sono iniciado.'),
 ('2026-11-14 23:47:00', 5, 'relógio',            'sono iniciado',      9,    'Relógio inteligente da Giovana: sono iniciado.'),
 ('2026-11-14 23:52:00', 7, 'relógio',            'sono iniciado',      3,    'Relógio inteligente da Lurdes: sono iniciado.'),
 ('2026-11-15 00:12:00', 6, 'luz',                'luz apagada',        NULL, 'Luz do quarto de hóspedes apagada.'),
 ('2026-11-15 00:30:00', 9, 'coleira',            'localização',        7,    'Coleira do Bolacha: quintal, parado.'),
 ('2026-11-15 01:00:00', 4, 'robô',               'em espera',          8,    'Robertão na base de carga do corredor. Bateria 100%.'),
 ('2026-11-15 02:13:00', 7, 'relógio',            'despertou',          3,    'Relógio inteligente da Lurdes: acordada.'),
 ('2026-11-15 02:14:00', 4, 'sensor de presença', 'movimento',          NULL, 'Movimento no corredor.'),
 ('2026-11-15 02:15:00', 8, 'sensor de presença', 'movimento',          NULL, 'Movimento no banheiro.'),
 ('2026-11-15 02:21:00', 4, 'sensor de presença', 'movimento',          NULL, 'Movimento no corredor.'),
 ('2026-11-15 02:23:00', 7, 'relógio',            'sono retomado',      3,    'Relógio inteligente da Lurdes: sono retomado.'),
 ('2026-11-15 02:27:00', 3, 'portinhola',         'entrada',            4,    'Chip lido na portinhola: entrando na lavanderia.'),
 ('2026-11-15 02:30:00', 3, 'comedouro',          'porção liberada',    NULL, 'Comedouro automático liberou 40 g de ração.'),
 ('2026-11-15 02:30:00', 9, 'coleira',            'localização',        7,    'Coleira do Bolacha: quintal, parado.'),
 ('2026-11-15 02:30:30', 3, 'comedouro',          'chip lido',          4,    'Chip reconhecido no comedouro.'),
 ('2026-11-15 02:36:00', 6, 'porta',              'porta aberta',       NULL, 'Porta do quarto de hóspedes aberta.'),
 ('2026-11-15 02:37:00', 4, 'sensor de presença', 'movimento',          NULL, 'Movimento no corredor.'),
 ('2026-11-15 02:38:00', 2, 'wi-fi',              'troca de ponto de acesso', 2, 'Um celular passou para o ponto de acesso da cozinha.'),
 ('2026-11-15 02:38:40', 3, 'comedouro',          'chip lido',          4,    'Chip reconhecido no comedouro.'),
 ('2026-11-15 02:39:00', 2, 'geladeira',          'porta aberta',       NULL, 'Geladeira aberta.'),
 ('2026-11-15 02:39:47', 2, 'geladeira',          'porta fechada',      NULL, 'Geladeira fechada depois de 47 segundos.'),
 ('2026-11-15 02:41:00', 1, 'sensor de presença', 'movimento',          NULL, 'Movimento na sala.'),
 ('2026-11-15 02:41:10', 1, 'wi-fi',              'troca de ponto de acesso', 2, 'Um celular passou para o ponto de acesso da sala.'),
 ('2026-11-15 02:43:00', 1, 'sensor de presença', 'movimento',          NULL, 'Movimento na sala.'),
 ('2026-11-15 02:44:20', 3, 'comedouro',          'chip lido',          4,    'Chip reconhecido no comedouro.'),
 ('2026-11-15 02:45:12', 1, 'alto-falante',       'som alto detectado', NULL, 'Padrão sonoro reconhecido: cerâmica quebrando.'),
 ('2026-11-15 02:45:20', 1, 'alto-falante',       'pergunta',           NULL, 'Alto-falante: "Detectei um barulho. Está tudo bem?"'),
 ('2026-11-15 02:45:27', 1, 'alto-falante',       'resposta de voz',    2,    'Resposta: "Tá tudo bem, foi a gata. Volume zero."'),
 ('2026-11-15 02:46:00', 4, 'sensor de presença', 'movimento',          NULL, 'Movimento no corredor.'),
 ('2026-11-15 02:46:30', 4, 'wi-fi',              'troca de ponto de acesso', 2, 'Um celular passou para o ponto de acesso do corredor.'),
 ('2026-11-15 02:47:00', 6, 'porta',              'porta fechada',      NULL, 'Porta do quarto de hóspedes fechada.'),
 ('2026-11-15 02:50:10', 3, 'comedouro',          'chip lido',          4,    'Chip reconhecido no comedouro.'),
 ('2026-11-15 02:54:00', 3, 'portinhola',         'saída',              4,    'Chip lido na portinhola: saindo da lavanderia.'),
 ('2026-11-15 02:55:00', 4, 'sensor de presença', 'movimento',          NULL, 'Movimento no corredor.'),
 ('2026-11-15 02:56:00', 1, 'sensor de presença', 'movimento',          NULL, 'Movimento na sala.'),
 ('2026-11-15 03:00:00', 4, 'robô',               'limpeza iniciada',   8,    'Rotina agendada das 03:00: sala e corredor.'),
 ('2026-11-15 03:02:00', 1, 'robô',               'entrou no cômodo',   8,    'Robertão entrou na sala.'),
 ('2026-11-15 03:06:00', 1, 'robô',               'obstáculo',          8,    'Fragmentos de cerâmica e terra no caminho. Contornando.'),
 ('2026-11-15 03:14:00', 4, 'robô',               'entrou no cômodo',   8,    'Robertão entrou no corredor.'),
 ('2026-11-15 03:21:00', 4, 'robô',               'limpeza concluída',  8,    'De volta à base. Aviso: escova principal suja de terra.'),
 ('2026-11-15 05:30:00', 9, 'coleira',            'localização',        7,    'Coleira do Bolacha: quintal, parado.'),
 ('2026-11-15 07:00:00', 5, 'relógio',            'despertou',          1,    'Relógio inteligente do Guilherme: acordado.'),
 ('2026-11-15 07:05:00', 5, 'porta',              'porta aberta',       NULL, 'Porta do quarto do casal aberta.'),
 ('2026-11-15 07:10:00', 1, 'sensor de presença', 'movimento',          NULL, 'Movimento na sala.'),
 ('2026-11-15 07:10:05', 1, 'alto-falante',       'som alto detectado', NULL, 'Padrão sonoro reconhecido: grito humano ("FRIDAAA!").'),
 ('2026-11-15 07:11:00', 5, 'relógio',            'despertou',          9,    'Relógio inteligente da Giovana: acordada.'),
 ('2026-11-15 07:12:10', 1, 'alto-falante',       'comando de voz',     1,    'Comando: "Adicionar vaso novo à lista de compras."');

CREATE TABLE passos (
  morador_id INTEGER REFERENCES moradores(id),
  minuto DATETIME,
  passos INTEGER
);
INSERT INTO passos VALUES
 (3, '2026-11-15 02:13:00', 6),  (3, '2026-11-15 02:14:00', 18), (3, '2026-11-15 02:15:00', 9),
 (3, '2026-11-15 02:21:00', 15), (3, '2026-11-15 02:22:00', 14),
 (2, '2026-11-15 02:36:00', 8),  (2, '2026-11-15 02:37:00', 24), (2, '2026-11-15 02:38:00', 19),
 (2, '2026-11-15 02:39:00', 5),  (2, '2026-11-15 02:40:00', 11), (2, '2026-11-15 02:41:00', 16),
 (2, '2026-11-15 02:42:00', 3),  (2, '2026-11-15 02:43:00', 2),  (2, '2026-11-15 02:44:00', 14),
 (2, '2026-11-15 02:45:00', 21), (2, '2026-11-15 02:46:00', 27), (2, '2026-11-15 02:47:00', 9),
 (1, '2026-11-15 07:04:00', 10), (1, '2026-11-15 07:05:00', 22), (1, '2026-11-15 07:06:00', 18),
 (1, '2026-11-15 07:09:00', 25), (1, '2026-11-15 07:10:00', 30), (1, '2026-11-15 07:11:00', 12),
 (1, '2026-11-15 07:12:00', 8);

CREATE TABLE leituras_comedouro (
  momento DATETIME PRIMARY KEY,
  gramas REAL
);
INSERT INTO leituras_comedouro VALUES
 ('2026-11-15 02:28:00', 0),  ('2026-11-15 02:30:00', 40), ('2026-11-15 02:32:00', 37),
 ('2026-11-15 02:34:00', 34), ('2026-11-15 02:36:00', 31), ('2026-11-15 02:38:00', 28),
 ('2026-11-15 02:40:00', 25), ('2026-11-15 02:42:00', 22), ('2026-11-15 02:44:00', 19),
 ('2026-11-15 02:46:00', 16), ('2026-11-15 02:48:00', 12), ('2026-11-15 02:50:00', 8),
 ('2026-11-15 02:52:00', 5),  ('2026-11-15 02:54:00', 5),  ('2026-11-15 02:56:00', 5),
 ('2026-11-15 02:58:00', 5),  ('2026-11-15 03:00:00', 5);
`
};

FR.mystery = {
  title: 'O Caso do Vaso Quebrado',
  db: 'caso',
  intro: `### Domingo, 7h10 da manhã

O Guilherme se levanta para fazer café e, ao passar pela sala, encontra o **vaso azul de flores** em sete pedaços. Terra no tapete. Pétalas no chão. E, sentada bem ao lado dos cacos, com a postura de quem não deve nada a ninguém, a **Frida**.

Ele olha para a gata. A gata olha para ele. A Giovana chega correndo e olha para os dois.

> Já tava assim quando eu cheguei.

Ninguém acredita, claro. Gata preta, patinha suja de terra, flagrada na cena. Caso encerrado?

Não tão rápido. Nesta semana a casa está cheia: além do Guilherme, da Giovana, das três gatas e do **Bolacha**, o vira-lata caramelo, estão hospedados a dona **Lurdes** e o neto dela, o **Caio**. E não faltam aparelhos que anotam tudo: sensores de presença e de porta, o Wi-Fi, relógios inteligentes, o alto-falante inteligente da sala, o comedouro automático da Frida e até o **Robertão**, o robô aspirador. Tudo isso está no banco \`caso\`.

### Sua missão

Investigar com SQL. Cada passo pede uma consulta ou uma resposta. Leia as pistas com atenção: **toda conclusão tem que sair dos dados**, não da cara de culpada de ninguém.

Tabelas: \`moradores\`, \`comodos\`, \`pistas\`, \`depoimentos\`, \`eventos\`, \`passos\`, \`leituras_comedouro\`. As datas estão no formato 'AAAA-MM-DD HH:MM:SS'; a madrugada do crime é a de **15/11/2026**.`,
  steps: [
    {
      story: `O Guilherme fotografou tudo antes de varrer. A perícia (a Giovana, de pijama) registrou cada pista na tabela \`pistas\`. Comece pela cena do crime: a sala é o cômodo de \`id\` 1.`,
      q: "Liste `id`, `tipo` e `descricao` das pistas encontradas na sala (`comodo_id = 1`), em ordem de `id`.",
      sol: `SELECT id, tipo, descricao FROM pistas WHERE comodo_id = 1 ORDER BY id;`,
      ordered: true,
      hints: ["Você só quer as linhas da sala: qual cláusula filtra linhas?", "`WHERE comodo_id = 1` e, no fim, `ORDER BY id`."],
      exp: "Quatro pistas na sala: o vaso, pegadas de patinha com terra, pelos pretos no aparador e... calda de caramelo? Gatos não comem pudim. Anote."
    },
    {
      story: `Pelos pretos no aparador. Quem, nesta casa, tem pelo preto? A tabela \`moradores\` tem uma \`descricao\` de cada um, escrita à mão pelo Guilherme: não existe uma coluna 'cor', então você vai ter de procurar dentro do texto.`,
      q: "Liste `id`, `nome` e `especie` dos moradores cuja `descricao` menciona a palavra 'preta'. Ordene por `id`.",
      sol: `SELECT id, nome, especie FROM moradores WHERE descricao LIKE '%preta%' ORDER BY id;`,
      alt: [`SELECT id, nome, especie FROM moradores WHERE instr(descricao, 'preta') > 0 ORDER BY id;`],
      ordered: true,
      hints: ["Não existe coluna de cor: a palavra está no meio do texto de `descricao`. Qual operador procura um pedaço de texto?", "`LIKE` com `%` dos dois lados acha o trecho em qualquer posição: `WHERE descricao LIKE '%preta%'`."],
      exp: "Quatro linhas: Frida, Luna, Lola... e a Lurdes, por causa da manta preta de tricô. É assim mesmo: `LIKE '%preta%'` acha a palavra em qualquer ponto do texto, até onde ela não interessa, e `descricao = 'preta'` não acharia nada, porque compara o texto inteiro. Manta não solta pelo de gato: as suspeitas são as três gatas pretas. Agora é preciso descobrir qual delas podia estar na sala."
    },
    {
      story: `Luna e Lola dormem no quarto do casal. Mas dormir lá não prova nada: elas podiam ter saído de madrugada. A porta do quarto tem sensor, e os registros estão em \`eventos\`. Não confie no que as pessoas dizem; confira o sensor.`,
      q: "Liste `momento`, `tipo` e `detalhe` dos eventos do dispositivo 'porta' no quarto do casal (`comodo_id = 5`), em ordem de `momento`.",
      sol: `SELECT momento, tipo, detalhe
FROM eventos
WHERE dispositivo = 'porta' AND comodo_id = 5
ORDER BY momento;`,
      ordered: true,
      hints: ["São duas condições ao mesmo tempo: o dispositivo e o cômodo.", "`WHERE dispositivo = 'porta' AND comodo_id = 5 ORDER BY momento`."],
      exp: "A porta foi fechada às 23:38 e só foi aberta de novo às 07:05, quando o Guilherme acordou. Nenhuma abertura no meio: quem estava lá dentro (o casal, a Luna e a Lola) ficou lá dentro a noite toda."
    },
    {
      t: 'answer',
      story: `Junte as três consultas: pelos pretos na sala, três gatas pretas na casa e a porta do quarto do casal fechada das 23:38 às 07:05, com a Luna e a Lola lá dentro.`,
      q: "Das três gatas pretas, qual é a única que podia estar fora do quarto do casal durante a madrugada? Digite o nome.",
      a: ['Frida', 'a Frida', 'gata Frida', 'a gata Frida', 'Frida, a gata', 'Frida a gata', 'foi a Frida', 'é a Frida', 'só a Frida', 'só Frida', 'apenas a Frida', 'somente a Frida', 'a Frida mesmo', 'Frida mesmo'],
      exp: "A Luna e a Lola estavam trancadas no quarto do casal das 23:38 às 07:05, então só a Frida podia estar na sala. Mas cuidado: poder estar lá não é o mesmo que ter estado. Ela é a suspeita, ainda não a culpada."
    },
    {
      story: `Hora de ouvir todo mundo. Os depoimentos estão em \`depoimentos\`, mas lá só tem o \`morador_id\`. Para ler o nome de quem falou, junte com \`moradores\`.`,
      q: "Mostre `nome`, `onde_estava` e `texto` de cada depoimento, em ordem de `id` do morador.",
      sol: `SELECT m.nome, d.onde_estava, d.texto
FROM depoimentos d
JOIN moradores m ON m.id = d.morador_id
ORDER BY m.id;`,
      ordered: true,
      hints: ["`depoimentos` só tem o `morador_id`; o nome está em `moradores`. Junte as duas tabelas.", "`FROM depoimentos d JOIN moradores m ON m.id = d.morador_id`, ordenando por `m.id`."],
      exp: "Sete depoimentos. O Caio jura que só foi beber água e nem passou pela sala; a Lurdes ouviu um 'motor' lá pelas três; a Frida mantém a versão dela. Luna e Lola não depuseram: passaram a noite no quarto do casal, de porta fechada."
    },
    {
      story: `O Caio jurou que só foi à cozinha beber água. Mas a perícia não ficou só na sala: a tabela \`pistas\` também guarda o que foi encontrado no resto da casa. Para saber que cômodo é cada \`comodo_id\`, junte com \`comodos\`.`,
      q: "Liste `comodo` (nome do cômodo), `tipo` e `descricao` das pistas encontradas **fora da sala** (`comodo_id` diferente de 1), em ordem de `encontrada_em`.",
      sol: `SELECT c.nome AS comodo, p.tipo, p.descricao
FROM pistas p
JOIN comodos c ON c.id = p.comodo_id
WHERE p.comodo_id <> 1
ORDER BY p.encontrada_em;`,
      ordered: true,
      hints: ["O nome do cômodo está em `comodos`: junte pelo id do cômodo. Para deixar a sala de fora, use o operador de 'diferente'.", "`JOIN comodos c ON c.id = p.comodo_id WHERE p.comodo_id <> 1 ORDER BY p.encontrada_em`."],
      exp: "Quatro pistas fora da sala: um rastro de terra com marcas de escova giratória no corredor (pista 5), a forma de pudim com uma fatia a menos na cozinha, o comedouro da Frida quase vazio na lavanderia e um pratinho com restos de pudim **escondido debaixo da cama do quarto de hóspedes**, onde o Caio dormiu. Só água, é?"
    },
    {
      story: `Relógios inteligentes e celulares contam passos minuto a minuto (tabela \`passos\`). Vamos ver quem andou pela casa entre **2h e 3h** da madrugada.`,
      q: "Para cada morador com passos registrados de '2026-11-15 02:00:00' (inclusive) até '2026-11-15 03:00:00' (exclusive), mostre `nome`, `total_passos`, `primeiro` (menor `minuto`) e `ultimo` (maior `minuto`). Ordene por `total_passos` decrescente.",
      sol: `SELECT m.nome, SUM(p.passos) AS total_passos, MIN(p.minuto) AS primeiro, MAX(p.minuto) AS ultimo
FROM passos p
JOIN moradores m ON m.id = p.morador_id
WHERE p.minuto >= '2026-11-15 02:00:00' AND p.minuto < '2026-11-15 03:00:00'
GROUP BY m.id, m.nome
ORDER BY total_passos DESC;`,
      ordered: true,
      hints: ["Primeiro filtre a janela de tempo no WHERE; depois resuma uma linha por morador.", "`GROUP BY` morador com `SUM(passos)`, `MIN(minuto)` e `MAX(minuto)`; junte `moradores` para ter o nome e ordene por `total_passos DESC`."],
      exp: "Duas pessoas andaram nessa hora. A Lurdes deu 62 passos entre 02:13 e 02:22, como disse. O Caio deu 159 passos entre 02:36 e 02:47: onze minutos para um copo d'água é tempo demais."
    },
    {
      story: `Agora, o coração da investigação: os aparelhos da **sala**. A tabela \`eventos\` tem tudo o que cada sensor registrou. Vamos olhar a janela de **02:00 às 03:30**.`,
      q: "Liste `momento`, `dispositivo`, `tipo` e `detalhe` dos eventos da sala (`comodo_id = 1`) com `momento` entre '2026-11-15 02:00:00' e '2026-11-15 03:30:00', em ordem de `momento`.",
      sol: `SELECT momento, dispositivo, tipo, detalhe
FROM eventos
WHERE comodo_id = 1
  AND momento BETWEEN '2026-11-15 02:00:00' AND '2026-11-15 03:30:00'
ORDER BY momento;`,
      ordered: true,
      hints: ["Datas em texto no formato 'AAAA-MM-DD HH:MM:SS' podem ser comparadas como texto, inclusive com BETWEEN. Inclua as horas nos limites.", "`WHERE comodo_id = 1 AND momento BETWEEN '2026-11-15 02:00:00' AND '2026-11-15 03:30:00' ORDER BY momento`."],
      exp: "A sequência conta a história: movimento e um celular entrando na sala às 02:41, mais movimento às 02:43, o alto-falante reconhecendo cerâmica quebrando às 02:45:12, uma pergunta, uma resposta de voz... e, depois disso, o próximo movimento na sala só aparece às 02:56. O robô só chega às 03:02."
    },
    {
      story: `A Frida tem microchip. A portinhola da lavanderia e o comedouro automático leem o chip e registram o \`morador_id\` dela (4). Vamos seguir os passinhos da suspeita.`,
      q: "Mostre `momento`, `comodo` (nome do cômodo), `dispositivo` e `tipo` de todos os eventos da Frida (`morador_id = 4`) entre '2026-11-15 02:00:00' e '2026-11-15 03:30:00', em ordem de `momento`.",
      sol: `SELECT e.momento, c.nome AS comodo, e.dispositivo, e.tipo
FROM eventos e
JOIN comodos c ON c.id = e.comodo_id
WHERE e.morador_id = 4
  AND e.momento BETWEEN '2026-11-15 02:00:00' AND '2026-11-15 03:30:00'
ORDER BY e.momento;`,
      ordered: true,
      hints: ["Os eventos da Frida têm `morador_id = 4`; o nome do cômodo vem de `comodos`.", "Junte `eventos` com `comodos`, filtre `e.morador_id = 4` e a janela com BETWEEN, e ordene por `e.momento`."],
      exp: "A Frida entrou na lavanderia às 02:27, o chip dela foi lido no comedouro às 02:30:30, 02:38:40, 02:44:20 e 02:50:10, e ela só saiu pela portinhola às 02:54. O vaso quebrou às 02:45:12."
    },
    {
      story: `A defesa da Frida quer mais: e se ela tivesse dado uma escapadinha entre uma leitura e outra? A balança do comedouro pesa a ração a cada 2 minutos (\`leituras_comedouro\`). Se a ração foi diminuindo sem parar, alguém estava comendo sem parar.`,
      q: "Mostre `momento`, `gramas` e `comido` (quantos gramas sumiram desde a leitura anterior: leitura anterior − atual; NULL na primeira leitura do intervalo) para as leituras de '2026-11-15 02:30:00' a '2026-11-15 03:00:00', em ordem de `momento`.",
      sol: `SELECT momento, gramas, comido
FROM (
  SELECT momento, gramas, LAG(gramas) OVER (ORDER BY momento) - gramas AS comido
  FROM leituras_comedouro
  WHERE momento BETWEEN '2026-11-15 02:30:00' AND '2026-11-15 03:00:00'
)
ORDER BY momento;`,
      ordered: true,
      hints: ["`LAG(gramas) OVER (ORDER BY momento)` traz a leitura anterior para a linha atual.", "O `LAG` é calculado depois do `WHERE`: filtrando a janela de tempo na mesma consulta, a leitura das 02:30 fica sem anterior (NULL). Calcule `LAG(gramas) OVER (ORDER BY momento) - gramas`."],
      exp: "Entre 02:30 e 02:52 a ração caiu 3 ou 4 gramas a cada leitura, sem nenhuma pausa: a Frida estava com a cara no pote, inclusive entre 02:44 e 02:46. Depois das 02:52 o peso estaciona em 5 g. A Frida estava faminta, não destruidora."
    },
    {
      t: 'answer',
      story: `Junte as duas últimas consultas: chip lido no comedouro às 02:44:20 e às 02:50:10, ração sumindo sem parar, saída pela portinhola só às 02:54.`,
      q: "Em que cômodo a Frida estava quando o vaso quebrou?",
      a: ['lavanderia', 'na lavanderia', 'a lavanderia', 'comedouro da lavanderia', 'no comedouro da lavanderia', 'estava na lavanderia', 'ela estava na lavanderia', 'na lavanderia, no comedouro', 'comendo na lavanderia', 'no comedouro, na lavanderia', 'na lavanderia, comendo', 'lavanderia, no comedouro', 'na lavanderia comendo', 'lavandaria', 'na lavandaria'],
      exp: "Na lavanderia: o chip dela foi lido no comedouro às 02:44:20, menos de um minuto antes do estrondo, e de novo às 02:50:10, e a ração continuou sumindo entre uma leitura e outra. Ela só saiu pela portinhola às 02:54, nove minutos depois do vaso quebrar. Álibi confirmado."
    },
    {
      story: `E o Robertão? Robô aspirador desgovernado é suspeito clássico. A Lurdes ouviu um 'motor' lá pelas três. Vamos ver o que ele fez **depois** do barulho, sem copiar o horário à mão: use uma subconsulta que encontre o momento do som de cerâmica quebrando.`,
      q: "Liste `momento`, `tipo` e `detalhe` dos eventos do dispositivo 'robô' que aconteceram **depois** do evento cujo `detalhe` contém 'cerâmica quebrando'. Ordene por `momento`.",
      sol: `SELECT momento, tipo, detalhe
FROM eventos
WHERE dispositivo = 'robô'
  AND momento > (SELECT momento FROM eventos WHERE detalhe LIKE '%cerâmica quebrando%')
ORDER BY momento;`,
      ordered: true,
      hints: ["Não digite o horário: uma subconsulta entre parênteses pode buscar o `momento` do evento cujo `detalhe` contém 'cerâmica quebrando'.", "`WHERE dispositivo = 'robô' AND momento > (SELECT momento FROM eventos WHERE detalhe LIKE '%cerâmica quebrando%')`."],
      exp: "O Robertão saiu da base às 03:00, quinze minutos depois do estrondo, e às 03:06 já encontrou 'fragmentos de cerâmica e terra no caminho'. Ele não quebrou o vaso: só espalhou a terra pelo corredor (a pista 5). A Lurdes ouviu o motor dele, não o crime."
    },
    {
      story: `Falta a testemunha mais tagarela: o alto-falante perguntou 'Está tudo bem?' e **alguém respondeu**. O aparelho reconhece o perfil de voz e grava o \`morador_id\`. Para não depender só da voz, cruze com a contagem de passos: quantos passos a mesma pessoa deu nos 5 minutos anteriores à resposta?`,
      q: "Para cada evento do 'alto-falante' com `morador_id` preenchido, mostre `momento`, `nome`, `detalhe` e `passos_5min`: a soma dos `passos` dessa mesma pessoa com `minuto` depois de `datetime(momento, '-5 minutes')` (exclusive) e até o `momento` do evento (inclusive); 0 se não houver. Ordene por `momento`.",
      sol: `SELECT e.momento, m.nome, e.detalhe,
       COALESCE((SELECT SUM(p.passos)
                 FROM passos p
                 WHERE p.morador_id = e.morador_id
                   AND p.minuto > datetime(e.momento, '-5 minutes')
                   AND p.minuto <= e.momento), 0) AS passos_5min
FROM eventos e
JOIN moradores m ON m.id = e.morador_id
WHERE e.dispositivo = 'alto-falante' AND e.morador_id IS NOT NULL
ORDER BY e.momento;`,
      ordered: true,
      hints: ["Para cada evento você precisa somar linhas de outra tabela: uma subconsulta correlacionada no SELECT (ou um LEFT JOIN com GROUP BY) resolve.", "Na subconsulta: `p.morador_id = e.morador_id AND p.minuto > datetime(e.momento, '-5 minutes') AND p.minuto <= e.momento`. Envolva o `SUM` com `COALESCE(..., 0)`."],
      exp: "Às 02:45:27, quinze segundos depois do estrondo, quem respondeu 'Tá tudo bem, foi a gata. Volume zero.' foi o **Caio**, e o celular dele marcou 56 passos nos 5 minutos anteriores: ele estava de pé, andando, na sala. O outro registro com voz identificada é do Guilherme, de manhã, pedindo um vaso novo."
    },
    {
      story: `Para fechar o caso, monte o quadro que toda boa investigação pede: **onde estava cada um no instante do crime**. Para cada morador, pegue o último evento identificado (com \`morador_id\`) até o momento do som de cerâmica quebrando, inclusive.`,
      q: "Para cada morador com algum evento identificado até o momento do evento cujo `detalhe` contém 'cerâmica quebrando' (inclusive), mostre `nome`, `comodo` (nome do cômodo) e `momento` do **último** desses eventos. Ordene por `nome`.",
      sol: `WITH crime AS (
  SELECT momento FROM eventos WHERE detalhe LIKE '%cerâmica quebrando%'
), ultimos AS (
  SELECT e.morador_id, e.comodo_id, e.momento,
         ROW_NUMBER() OVER (PARTITION BY e.morador_id ORDER BY e.momento DESC) AS rn
  FROM eventos e, crime
  WHERE e.morador_id IS NOT NULL AND e.momento <= crime.momento
)
SELECT m.nome, c.nome AS comodo, u.momento
FROM ultimos u
JOIN moradores m ON m.id = u.morador_id
JOIN comodos c ON c.id = u.comodo_id
WHERE u.rn = 1
ORDER BY m.nome;`,
      ordered: true,
      hints: ["Duas etapas: primeiro o momento do crime (subconsulta ou CTE); depois, entre os eventos com `morador_id` até esse momento, o mais recente de cada morador.", "Numere os eventos de cada morador do mais recente para o mais antigo com `ROW_NUMBER() OVER (PARTITION BY morador_id ORDER BY momento DESC)` e fique com `rn = 1`. Junte `moradores` e `comodos` para os nomes."],
      exp: "Guilherme e Giovana dormindo no quarto do casal, Lurdes no escritório, Bolacha no quintal (com a porta trancada desde 22:50), Robertão na base do corredor, Frida no comedouro da lavanderia. Só uma pessoa estava na sala na hora do estrondo: o Caio, cujo celular entrou no Wi-Fi da sala às 02:41:10."
    },
    {
      t: 'answer',
      story: `Celular na sala às 02:41, passos sem parar, calda de caramelo perto dos cacos, pratinho de pudim debaixo da cama e uma voz respondendo ao alto-falante quinze segundos depois do barulho, jogando a culpa na gata. Hora da acusação.`,
      q: "Quem quebrou o vaso azul? Digite o nome.",
      a: ['Caio', 'Caio Souza', 'Caio Sousa', 'o Caio', 'neto da Lurdes', 'o neto da Lurdes', 'neto da dona Lurdes', 'o Caio, neto da Lurdes', 'Caio, o neto da Lurdes', 'neto da Lurdes Souza', 'o neto da Lurdes Souza', 'Caio Souza, neto da Lurdes', 'Caio Souza, o neto da Lurdes', 'Caio, neto da Lurdes', 'Caio, o neto', 'Caio o neto', 'o neto', 'foi o Caio', 'foi Caio', 'foi o Caio Souza', 'foi o neto da Lurdes', 'o Caio quebrou', 'Caio quebrou', 'quem quebrou foi o Caio', 'o hóspede Caio', 'Caio, o hóspede'],
      exp: "Foi o Caio: era o único com celular na sala entre 02:41 e o estrondo, andou o tempo todo, deixou calda de caramelo perto dos cacos, escondeu o prato de pudim debaixo da cama e respondeu ao alto-falante 15 segundos depois do barulho, culpando a gata. Pelos registros, todos os outros moradores estavam em outro cômodo."
    }
  ],
  ending: `### Caso encerrado

O **Caio** confessou. Às 02:36 ele saiu do quarto de hóspedes 'para beber água', abriu a geladeira, cortou uma fatia generosa do pudim e resolveu comer no sofá, no escuro, iluminado só pela lanterna do celular. Ao se levantar, às 02:45, deu uma cotovelada no vaso. Quando o alto-falante perguntou se estava tudo bem, ele respondeu a primeira coisa que veio à cabeça: *"foi a gata"*. Depois escondeu o prato debaixo da cama e fingiu que dormia.

Enquanto isso, a Frida fazia seu lanchinho da madrugada na lavanderia. Às 02:54 ela saiu pela portinhola, foi conferir o barulho, pisou na terra do vaso (as pegadas no tapete) e se sentou ao lado dos cacos para vigiar a cena do crime. Os pelos pretos no aparador? Ali é o lugar preferido dela para cochilar. Às 03:00 o Robertão começou a faxina agendada, contornou os cacos e espalhou terra pelo corredor inteiro.

Ou seja: a Frida falou a verdade o tempo todo.

> Já tava assim quando eu cheguei. Eu avisei.

### O que você usou para resolver

- \`SELECT\`, \`WHERE\` (com \`AND\` e \`<>\`) e \`ORDER BY\` para ler as pistas e conferir sensores;
- \`LIKE\` para procurar suspeitas dentro de um texto livre;
- \`JOIN\` para dar nome aos ids;
- \`GROUP BY\` com \`SUM\`, \`MIN\` e \`MAX\` para resumir os passos;
- janelas de tempo com \`BETWEEN\` e \`datetime(..., '-5 minutes')\`;
- \`LAG\` para ver o comedouro esvaziando;
- subconsultas para usar o horário do crime sem copiá-lo à mão;
- \`ROW_NUMBER\` para achar o último registro de cada um.

Lição do caso: **aparência não é evidência**. Quem tem pata suja de terra nem sempre é quem derrubou o vaso. Cruze as fontes, confirme os horários e deixe os dados falarem.

Sentença: o Caio vai comprar um vaso novo com a mesada e pagar um sachê de atum para a Frida, como pedido formal de desculpas.`
};
