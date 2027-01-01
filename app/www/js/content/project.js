window.FR = window.FR || {};
FR.datasets = FR.datasets || {};

/* Projeto final: o banco começa só com o que o hotel já tinha (a planilha antiga e a tabela de preços).
   Cada item roda depois da solução de referência de todos os itens anteriores (Content.build e validate.js
   juntam os `sol` e os `setup` na ordem), então um erro numa etapa nunca passa para a seguinte. */
FR.datasets.hotel = {
  title: 'Hotel de Gatos da Frida',
  desc: 'A planilha antiga de reservas do hotelzinho de gatos e a tabela de preços dos quartos, para o Projeto final.',
  sql: `
CREATE TABLE planilha (
  codigo  TEXT,
  tutor   TEXT,
  email   TEXT,
  gato    TEXT,
  quarto  TEXT,
  entrada TEXT,
  saida   TEXT,
  status  TEXT
);
INSERT INTO planilha VALUES
 ('R-101', 'Ana Lima',     ' ana.lima@email.com',     'Mingau',  'Nuvem',  '20/12/2026', '26/12/2026', 'confirmada'),
 ('R-102', 'Bruno Costa',  'Bruno.Costa@email.com',   'Tom',     'Janela', '22/12/2026', '26/12/2026', 'Confirmada'),
 ('R-103', 'Carla Dias',   'carla.dias@email.com',    'Nina',    'Nuvem',  '28/12/2026', '02/01/2027', 'confirmada'),
 ('R-104', 'Davi Rocha',   'davi.rocha@email.com ',   'Bolinha', 'Lua',    '30/12/2026', '05/01/2027', 'CONFIRMADA'),
 ('R-105', 'Elisa Moura',  ' elisa.moura@email.com',  'Salem',   'Sol',    '03/01/2027', '06/01/2027', 'confirmada'),
 ('R-106', 'Ana Lima',     'ANA.LIMA@EMAIL.COM',      'Pipoca',  'Janela', '04/01/2027', '08/01/2027', 'confirmada'),
 ('R-107', 'Fábio Nunes',  'fabio.nunes@email.com',   'Paçoca',  'Sol',    '06/01/2027', '09/01/2027', 'Confirmada '),
 ('R-108', 'Gabi Torres',  'gabi.torres@email.com',   'Chico',   'Nuvem',  '05/01/2027', '07/01/2027', 'Cancelada'),
 ('R-109', 'Carla Dias',   'Carla.Dias@email.com',    'Mingau',  'Lua',    '09/01/2027', '12/01/2027', 'confirmada'),
 ('R-110', 'Heitor Alves', 'heitor.alves@email.com',  'Amora',   'Janela', '15/01/2027', '19/01/2027', 'confirmada'),
 ('R-111', 'Bruno Costa',  'bruno.costa@email.com',   'Tom',     'Nuvem',  '28/01/2027', '03/02/2027', 'confirmada'),
 ('R-112', 'Elisa Moura',  'Elisa.Moura@email.com ',  'Salem',   'Sol',    '08/02/2027', '12/02/2027', 'confirmada'),
 ('R-113', 'Davi Rocha',   'Davi.Rocha@Email.com',    'Bolinha', 'Sol',    '05/02/2027', '10/02/2027', 'confirmada'),
 ('R-114', 'Gabi Torres',  'gabi.torres@email.com',   'Chico',   'Janela', '10/02/2027', '14/02/2027', 'confirmada'),
 ('R-115', 'Fábio Nunes',  'Fabio.Nunes@email.com',   'Paçoca',  'Janela', '12/02/2027', '16/02/2027', ' cancelada'),
 ('R-116', 'Heitor Alves', 'heitor.alves@email.com',  'Amora',   'Lua',    '14/02/2027', '19/02/2027', 'confirmada'),
 ('R-117', 'Carla Dias',   'carla.dias@email.com',    'Nina',    'Janela', '20/02/2027', '22/02/2027', 'CANCELADA'),
 ('R-118', 'Gabi Torres',  'Gabi.Torres@email.com',   'Chico',   'Nuvem',  '01/02/2027', '04/02/2027', 'confirmada'),
 ('R-119', 'Iara Souza',   ' Iara.Souza@email.com',   'Cacau',   'Lua',    '24/01/2027', '26/01/2027', 'Cancelada');

CREATE TABLE tabela_precos (
  quarto TEXT,
  diaria REAL
);
INSERT INTO tabela_precos VALUES ('Lua', 80), ('Nuvem', 100), ('Janela', 120), ('Sol', 80);
`
};

FR.project = {
  title: 'Projeto final: Hotel de Gatos',
  db: 'hotel',
  intro: `### O Hotel de Gatos da Frida

O Guilherme e a Giovana abriram um hotelzinho para gatos em casa: quatro quartos (**Sol**, **Lua**, **Nuvem** e **Janela**, o preferido da Frida) e uma diária por quarto. Até hoje, tudo ficava numa planilha. Deu no que dá planilha: e-mails digitados de três jeitos, status em maiúsculas e minúsculas e, pior, **duas reservas no mesmo quarto na mesma noite**.

Sua missão é trocar a planilha por um banco de verdade, como num primeiro projeto de trabalho: modelar, carregar os dados, responder às perguntas do negócio, escolher índices e blindar a regra do quarto contra duas recepcionistas apressadas.

### As regras do negócio

- Cada **tutor** tem nome e e-mail. O e-mail identifica a pessoa e não pode se repetir.
- Cada **gato** tem um tutor e um nome. Um tutor não tem dois gatos com o mesmo nome (tutores diferentes podem).
- Cada **quarto** tem um nome único e uma diária positiva, em reais.
- Cada **reserva** tem um código do sistema antigo (como R-101), um gato, um quarto, a data de entrada e a de saída (texto 'AAAA-MM-DD'; a saída é o dia em que o gato vai embora, então toda estadia tem pelo menos uma noite) e um status: 'confirmada' (o padrão) ou 'cancelada'.
- Só reserva confirmada conta para ocupação e faturamento. Noites = saída − entrada; valor = noites × diária do quarto.
- Não se apaga um tutor que ainda tem gatos, nem um gato ou um quarto que ainda tem reservas.
- Um quarto não pode ter duas reservas confirmadas com alguma noite em comum.

### As etapas

1. **Modelagem:** as tabelas, com chaves e restrições.
2. **Carga:** da planilha para as tabelas, num script que pode rodar de novo sem duplicar nada.
3. **Consultas de negócio:** ocupação, receita, melhores clientes e reservas em conflito.
4. **Índices:** para as consultas que o sistema vai fazer o dia todo.
5. **Concorrência:** a regra do quarto, à prova de duas reservas ao mesmo tempo.

No fim vem o **gabarito comentado**, com o desenho de referência e as alternativas.

> Como é corrigido: nas etapas de modelagem, índices e regras, o app faz **testes de comportamento** no seu banco (tenta gravar linhas boas e ruins e confere o que foi aceito e o que foi recusado). Qualquer desenho que cumpra as regras passa, mesmo que seja diferente do gabarito. E cada etapa começa do gabarito das anteriores: um erro seu nunca atrapalha a etapa seguinte.

O projeto usa quase tudo da trilha. O ideal é fazê-lo depois da **Unidade 16**.`,
  stages: [
    {
      title: 'Modelagem',
      card: `O banco começa só com o que o hotel já tinha: a \`planilha\` antiga e a \`tabela_precos\` (abra "Ver tabelas"). Nesta etapa você cria as quatro tabelas novas: \`tutores\`, \`gatos\`, \`quartos\` e \`reservas\`.

Os **nomes das tabelas e das colunas são fixos**, porque os testes gravam nelas. Coluna a mais pode, desde que aceite ficar vazia ou tenha um \`DEFAULT\`: os testes só preenchem as colunas pedidas. Os tipos, as chaves e as restrições são decisão sua: traduza cada regra do negócio em \`PRIMARY KEY\`, \`NOT NULL\`, \`UNIQUE\`, \`CHECK\`, \`DEFAULT\` ou \`REFERENCES\`.

Depois do seu código, o app liga as chaves estrangeiras e faz uma bateria de testes: se algo não passar, ele mostra quais testes falharam. Use o botão Executar à vontade antes de verificar.

> Regra de ouro da modelagem: o que o banco garante não depende da boa vontade de quem programa o sistema.`,
      items: [
        {
          t: 'query',
          q: "Crie as tabelas `tutores` (colunas `id`, `nome`, `email`) e `gatos` (colunas `id`, `tutor_id`, `nome`). Regras: `id` é um inteiro gerado pelo banco; nome e e-mail são obrigatórios; o e-mail não se repete; todo gato tem um tutor, e esse tutor precisa existir; um tutor não repete nome de gato; e não dá para apagar um tutor que ainda tem gatos.",
          starter: `CREATE TABLE tutores (
  id,
  nome,
  email
);

CREATE TABLE gatos (
  id,
  tutor_id,
  nome
);`,
          sol: `CREATE TABLE tutores (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE gatos (
  id       INTEGER PRIMARY KEY,
  tutor_id INTEGER NOT NULL
           REFERENCES tutores(id),
  nome     TEXT NOT NULL,
  UNIQUE (tutor_id, nome)
);`,
          alt: [
            `CREATE TABLE tutores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL CHECK (length(trim(nome)) > 0),
  email TEXT NOT NULL,
  CONSTRAINT tutores_email_unico UNIQUE (email)
) STRICT;
CREATE TABLE gatos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tutor_id INTEGER NOT NULL,
  nome TEXT NOT NULL,
  CONSTRAINT gatos_tutor_fk FOREIGN KEY (tutor_id) REFERENCES tutores (id) ON DELETE RESTRICT,
  CONSTRAINT gatos_nome_unico UNIQUE (tutor_id, nome)
) STRICT;`,
            `CREATE TABLE tutores (id INTEGER NOT NULL PRIMARY KEY, nome VARCHAR(100) NOT NULL, email VARCHAR(200) NOT NULL UNIQUE COLLATE NOCASE CHECK (email LIKE '%@%'));
CREATE TABLE gatos (id INTEGER PRIMARY KEY, tutor_id INTEGER NOT NULL, nome VARCHAR(60) NOT NULL, FOREIGN KEY (tutor_id) REFERENCES tutores ON DELETE NO ACTION ON UPDATE CASCADE, UNIQUE (nome, tutor_id));`
          ],
          probes: [
            ['tutor completo é aceito', "INSERT INTO tutores (nome, email) VALUES ('Tutor Teste', 'tutor.teste@hotel.com')"],
            ['o id do tutor é um inteiro gerado pelo banco', "SELECT typeof(id) FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['tutor sem nome é recusado', "INSERT INTO tutores (nome, email) VALUES (NULL, 'sem.nome@hotel.com')"],
            ['tutor sem e-mail é recusado', "INSERT INTO tutores (nome, email) VALUES ('Sem Email', NULL)"],
            ['e-mail repetido é recusado', "INSERT INTO tutores (nome, email) VALUES ('Outra Pessoa', 'tutor.teste@hotel.com')"],
            ['gato completo é aceito', "INSERT INTO gatos (tutor_id, nome) SELECT id, 'Gato Teste' FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['o id do gato é um inteiro gerado pelo banco', "SELECT typeof(id) FROM gatos WHERE nome = 'Gato Teste'"],
            ['gato sem nome é recusado', "INSERT INTO gatos (tutor_id, nome) SELECT id, NULL FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['gato sem tutor é recusado', "INSERT INTO gatos (tutor_id, nome) VALUES (NULL, 'Sem Tutor')"],
            ['gato de um tutor que não existe é recusado', "INSERT INTO gatos (tutor_id, nome) VALUES (987654, 'Fantasma')"],
            ['o mesmo tutor não repete nome de gato', "INSERT INTO gatos (tutor_id, nome) SELECT id, 'Gato Teste' FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['tutores diferentes podem ter gatos com o mesmo nome', "INSERT INTO tutores (nome, email) VALUES ('Outro Tutor', 'outro.tutor@hotel.com'); INSERT INTO gatos (tutor_id, nome) SELECT id, 'Gato Teste' FROM tutores WHERE email = 'outro.tutor@hotel.com'"],
            ['apagar um tutor que tem gatos é recusado', "DELETE FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['apagar um tutor sem gatos é aceito', "INSERT INTO tutores (nome, email) VALUES ('Sem Gatos', 'sem.gatos@hotel.com'); DELETE FROM tutores WHERE email = 'sem.gatos@hotel.com'"]
          ],
          hints: [
            "Cada regra vira uma restrição: 'obrigatório' é `NOT NULL`, 'não se repete' é `UNIQUE`, 'precisa existir' é `REFERENCES`. Uma das regras fala de duas colunas ao mesmo tempo.",
            "Um `id INTEGER PRIMARY KEY` é gerado sozinho. A FK aceita NULL, então 'todo gato tem um tutor' pede também `NOT NULL`. O nome repetido por tutor é um `UNIQUE (tutor_id, nome)` no fim da tabela. Para barrar o DELETE, não precisa de nada além da FK: o padrão já recusa."
          ],
          exp: "Cada regra virou uma garantia do banco: `INTEGER PRIMARY KEY` gera o id, `NOT NULL` e `UNIQUE` cuidam do obrigatório e do repetido, e `REFERENCES` com `NOT NULL` obriga todo gato a ter um tutor que existe. O `UNIQUE (tutor_id, nome)` é composto: o mesmo nome pode aparecer com tutores diferentes. O comportamento padrão da FK (NO ACTION) já recusa apagar um tutor com gatos; `ON DELETE CASCADE` faria o contrário, apagando os gatos junto. Detalhe do SQLite: as FKs só são verificadas com `PRAGMA foreign_keys = ON`, e o app liga antes dos testes."
        },
        {
          t: 'mc',
          q: "Alguém sugere `REFERENCES tutores(id) ON DELETE CASCADE` em `gatos.tutor_id`, e o mesmo em `reservas.gato_id`, \"para facilitar a limpeza\". Por que o gabarito não faz isso?",
          opts: [
            'Apagar um tutor por engano levaria junto os gatos dele e o histórico de reservas já faturadas',
            'O SQLite não aceita ON DELETE CASCADE numa chave estrangeira que também tem NOT NULL',
            'Com CASCADE, o banco deixa de conferir se o tutor existe quando um gato novo é inserido',
            'CASCADE só funciona quando a coluna referenciada não é a chave primária da outra tabela'
          ],
          a: 0,
          exp: "`ON DELETE CASCADE` é legítimo e o SQLite aceita com `NOT NULL`, mas aqui a cascata levaria junto dados que o negócio precisa guardar: um DELETE descuidado num tutor apagaria gatos e reservas já faturadas. Com o padrão (NO ACTION) ou `RESTRICT`, o banco recusa e obriga a decidir o que fazer com o histórico. A FK continua conferindo as inserções em qualquer um dos casos."
        },
        {
          t: 'query',
          q: "Crie as tabelas `quartos` (colunas `id`, `nome`, `diaria`) e `reservas` (colunas `id`, `codigo`, `gato_id`, `quarto_id`, `entrada`, `saida`, `status`). Regras: `id` é um inteiro gerado pelo banco; o nome do quarto é obrigatório e único; a diária é obrigatória e maior que zero; o código da reserva é obrigatório e único; gato, quarto, entrada e saída são obrigatórios, e gato e quarto precisam existir; a saída vem depois da entrada; o status é obrigatório, só aceita 'confirmada' ou 'cancelada' e vale 'confirmada' quando não for informado; e não dá para apagar um gato ou um quarto que tem reservas.",
          starter: `CREATE TABLE quartos (
  id,
  nome,
  diaria
);

CREATE TABLE reservas (
  id,
  codigo,
  gato_id,
  quarto_id,
  entrada,
  saida,
  status
);`,
          sol: `CREATE TABLE quartos (
  id     INTEGER PRIMARY KEY,
  nome   TEXT NOT NULL UNIQUE,
  diaria REAL NOT NULL CHECK (diaria > 0)
);

CREATE TABLE reservas (
  id        INTEGER PRIMARY KEY,
  codigo    TEXT NOT NULL UNIQUE,
  gato_id   INTEGER NOT NULL
            REFERENCES gatos(id),
  quarto_id INTEGER NOT NULL
            REFERENCES quartos(id),
  entrada   TEXT NOT NULL,
  saida     TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'confirmada'
            CHECK (status IN ('confirmada', 'cancelada')),
  CHECK (saida > entrada)
);`,
          alt: [
            `CREATE TABLE quartos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  diaria NUMERIC NOT NULL,
  CONSTRAINT quartos_nome_unico UNIQUE (nome),
  CONSTRAINT quartos_diaria_positiva CHECK (diaria > 0)
);
CREATE TABLE reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL,
  gato_id INTEGER NOT NULL,
  quarto_id INTEGER NOT NULL,
  entrada DATE NOT NULL CHECK (entrada = date(entrada)),
  saida DATE NOT NULL CHECK (saida = date(saida)),
  status TEXT NOT NULL DEFAULT 'confirmada',
  CONSTRAINT reservas_codigo_unico UNIQUE (codigo),
  CONSTRAINT reservas_gato_fk FOREIGN KEY (gato_id) REFERENCES gatos (id) ON DELETE RESTRICT,
  CONSTRAINT reservas_quarto_fk FOREIGN KEY (quarto_id) REFERENCES quartos (id) ON DELETE RESTRICT,
  CONSTRAINT reservas_status_valido CHECK (status = 'confirmada' OR status = 'cancelada'),
  CONSTRAINT reservas_periodo CHECK (julianday(saida) - julianday(entrada) >= 1)
);`,
            `CREATE TABLE quartos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, diaria REAL NOT NULL CHECK (diaria > 0)) STRICT;
CREATE TABLE reservas (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, gato_id INTEGER NOT NULL REFERENCES gatos, quarto_id INTEGER NOT NULL REFERENCES quartos, entrada TEXT NOT NULL, saida TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmada' CHECK (status IN ('confirmada', 'cancelada')), CHECK (entrada < saida)) STRICT;`
          ],
          probes: [
            ['quarto completo é aceito', "INSERT INTO quartos (nome, diaria) VALUES ('Quarto Teste', 90)"],
            ['o id do quarto é um inteiro gerado pelo banco', "SELECT typeof(id) FROM quartos WHERE nome = 'Quarto Teste'"],
            ['quarto sem nome é recusado', "INSERT INTO quartos (nome, diaria) VALUES (NULL, 90)"],
            ['nome de quarto repetido é recusado', "INSERT INTO quartos (nome, diaria) VALUES ('Quarto Teste', 70)"],
            ['quarto sem diária é recusado', "INSERT INTO quartos (nome, diaria) VALUES ('Sem Diaria', NULL)"],
            ['diária zero é recusada', "INSERT INTO quartos (nome, diaria) VALUES ('Diaria Zero', 0)"],
            ['(preparação) um tutor e um gato de teste', "INSERT INTO tutores (nome, email) VALUES ('Tutor Teste', 'tutor.teste@hotel.com'); INSERT INTO gatos (tutor_id, nome) SELECT id, 'Gato Teste' FROM tutores WHERE email = 'tutor.teste@hotel.com'"],
            ['reserva completa, sem informar o status, é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-901', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-03-01', '2027-03-04'"],
            ['o status padrão é confirmada', "SELECT status FROM reservas WHERE codigo = 'R-901'"],
            ['o id da reserva é um inteiro gerado pelo banco', "SELECT typeof(id) FROM reservas WHERE codigo = 'R-901'"],
            ['reserva cancelada é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT 'R-902', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-03-10', '2027-03-12', 'cancelada'"],
            ['código repetido é recusado', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-901', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03'"],
            ['reserva sem código é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT NULL, (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03'"],
            ['reserva sem gato é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-903', NULL, (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03'"],
            ['reserva de um gato que não existe é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-904', 987654, (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03'"],
            ['reserva sem quarto é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-905', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), NULL, '2027-04-01', '2027-04-03'"],
            ['reserva num quarto que não existe é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-906', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), 987654, '2027-04-01', '2027-04-03'"],
            ['reserva sem data de entrada é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-907', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), NULL, '2027-04-03'"],
            ['reserva sem data de saída é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-908', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', NULL"],
            ['saída no mesmo dia da entrada é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-909', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-01'"],
            ['saída antes da entrada é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT 'R-910', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-05', '2027-04-01'"],
            ['status fora da lista é recusado', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT 'R-911', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03', 'pendente'"],
            ['status NULL é recusado', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT 'R-912', (SELECT id FROM gatos WHERE nome = 'Gato Teste'), (SELECT id FROM quartos WHERE nome = 'Quarto Teste'), '2027-04-01', '2027-04-03', NULL"],
            ['apagar um gato que tem reservas é recusado', "DELETE FROM gatos WHERE nome = 'Gato Teste'"],
            ['apagar um quarto que tem reservas é recusado', "DELETE FROM quartos WHERE nome = 'Quarto Teste'"],
            ['apagar um quarto sem reservas é aceito', "INSERT INTO quartos (nome, diaria) VALUES ('Quarto Vazio', 50); DELETE FROM quartos WHERE nome = 'Quarto Vazio'"]
          ],
          hints: [
            "Mesma receita da tabela anterior: cada regra vira uma restrição. Duas delas comparam valores (diária positiva, saída depois da entrada) e uma dá um valor padrão ao status.",
            "`CHECK (diaria > 0)`, `CHECK (saida > entrada)` no fim da tabela e `status TEXT NOT NULL DEFAULT 'confirmada' CHECK (status IN ('confirmada', 'cancelada'))`. Cuidado: um CHECK com NULL não é falso, é desconhecido, e o banco deixa passar; por isso o `NOT NULL` também nas datas e no status."
          ],
          exp: "Datas no formato 'AAAA-MM-DD' comparam certo como texto, então `CHECK (saida > entrada)` garante pelo menos uma noite (com `>=`, uma estadia de zero noites passaria). O detalhe mais traiçoeiro é o NULL: um CHECK só recusa quando dá falso, e `NULL IN ('confirmada', 'cancelada')` dá desconhecido; sem `NOT NULL`, um status ou uma data NULL entraria. O `DEFAULT 'confirmada'` preenche o status quando o INSERT não o informa, e as duas FKs, com o padrão NO ACTION, barram apagar gato ou quarto que tenha reservas."
        },
        {
          t: 'mc',
          q: "A diária do quarto Nuvem vai subir de 100 para 110 em março. No modelo desta etapa, o valor de uma reserva é `noites × quartos.diaria`. Depois do aumento, o que acontece com a receita de dezembro calculada de novo?",
          opts: [
            'Ela muda: as estadias antigas no Nuvem passam a ser calculadas com a diária nova de 110',
            'Ela não muda: cada reserva guarda a diária que estava valendo no dia em que foi feita',
            'Ela não muda: o SQLite guarda o resultado da conta na primeira vez em que ela roda',
            'Ela fica NULL: um UPDATE na diária quebra a chave estrangeira das reservas antigas'
          ],
          a: 0,
          exp: "A conta sempre usa o valor atual de `quartos.diaria`, então mudar o preço reescreve o passado. É um limite consciente deste modelo, bom para o projeto. Num sistema de verdade, a reserva guarda a diária do momento (uma coluna `diaria` em `reservas`, copiada na hora de reservar) ou o preço vira uma tabela com vigência. O gabarito comentado volta a esse ponto."
        }
      ]
    },
    {
      title: 'Carga idempotente',
      card: `Agora é levar a \`planilha\` para as tabelas novas. Dois cuidados de quem faz carga de verdade:

1. **Idempotência:** ontem alguém começou a carga e parou no meio. Os quartos **Sol** e **Nuvem**, a **Ana** e o **Bruno**, os três gatos deles e a reserva **R-101** já estão no banco. O script tem de poder rodar de novo sem duplicar nada e sem dar erro: use \`ON CONFLICT ... DO NOTHING\`, \`INSERT OR IGNORE\` ou \`WHERE NOT EXISTS\`.
2. **Limpeza:** a planilha foi digitada à mão. E-mails e status aparecem com maiúsculas e espaços diferentes, e as datas estão em 'DD/MM/AAAA'.

Pegadinha do SQLite: num \`INSERT ... SELECT ... ON CONFLICT\`, se o SELECT acaba num \`FROM tabela\` logo antes do ON CONFLICT, o SQLite lê esse ON como o começo de um JOIN e acusa erro de sintaxe. Ponha um WHERE antes, nem que seja \`WHERE true\`:

\`\`\`sql
INSERT INTO destino (col) SELECT col FROM origem WHERE true
ON CONFLICT (col) DO NOTHING;
\`\`\``,
      setup: `INSERT INTO quartos (nome, diaria) VALUES ('Nuvem', 100), ('Sol', 80);
INSERT INTO tutores (nome, email) VALUES ('Bruno Costa', 'bruno.costa@email.com'), ('Ana Lima', 'ana.lima@email.com');
INSERT INTO gatos (tutor_id, nome) VALUES (1, 'Tom'), (2, 'Mingau'), (2, 'Pipoca');
INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) VALUES ('R-101', 2, 1, '2026-12-20', '2026-12-26', 'confirmada');`,
      items: [
        {
          t: 'query',
          q: "Carregue os quartos da `tabela_precos` em `quartos` (colunas `nome` e `diaria`). O Sol e o Nuvem já foram carregados ontem: o comando tem de rodar sem erro e sem duplicar nada.",
          sol: `INSERT INTO quartos (nome, diaria)
SELECT quarto, diaria FROM tabela_precos WHERE true
ON CONFLICT (nome) DO NOTHING;`,
          alt: [
            `INSERT OR IGNORE INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos;`,
            `INSERT INTO quartos (nome, diaria)
SELECT p.quarto, p.diaria FROM tabela_precos p
WHERE NOT EXISTS (SELECT 1 FROM quartos q WHERE q.nome = p.quarto);`,
            `INSERT INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos WHERE true
ON CONFLICT (nome) DO UPDATE SET diaria = excluded.diaria;`
          ],
          check: "SELECT q.nome, q.diaria, (SELECT COUNT(*) FROM reservas r WHERE r.quarto_id = q.id) AS reservas FROM quartos q",
          hints: [
            "Um INSERT ... SELECT comum daria erro de UNIQUE no Sol. Que cláusula diz ao banco para pular a linha que já existe?",
            "`INSERT INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos WHERE true ON CONFLICT (nome) DO NOTHING`. Sem o `WHERE true`, o SQLite confunde o ON CONFLICT com o ON de um JOIN."
          ],
          exp: "Os quatro quartos ficam no banco, sem repetir o Sol e o Nuvem, e o Nuvem continua com a reserva R-101 de ontem. `ON CONFLICT (nome) DO NOTHING` usa o `UNIQUE` do nome para pular o que já existe; `INSERT OR IGNORE` e `WHERE NOT EXISTS` chegam ao mesmo lugar. Rodar o comando uma segunda vez não muda mais nada: isso é ser idempotente."
        },
        {
          t: 'query',
          q: "Carregue os tutores da `planilha` em `tutores` (`nome` e `email`). Grave o e-mail sem espaços nas pontas e em minúsculas, e cada pessoa uma vez só. A Ana e o Bruno já estão no banco, com os gatos deles: eles não podem ser duplicados nem perder os gatos.",
          sol: `INSERT INTO tutores (nome, email)
SELECT DISTINCT tutor, lower(trim(email)) FROM planilha WHERE true
ON CONFLICT (email) DO NOTHING;`,
          alt: [
            `INSERT OR IGNORE INTO tutores (nome, email) SELECT DISTINCT tutor, LOWER(TRIM(email)) FROM planilha;`,
            `INSERT INTO tutores (nome, email)
SELECT tutor, lower(trim(email)) FROM planilha p
WHERE NOT EXISTS (SELECT 1 FROM tutores t WHERE t.email = lower(trim(p.email)))
GROUP BY lower(trim(email));`,
            `INSERT INTO tutores (nome, email) SELECT DISTINCT tutor, lower(trim(email)) FROM planilha WHERE true
ON CONFLICT (email) DO UPDATE SET nome = excluded.nome;`
          ],
          check: "SELECT t.nome, t.email, (SELECT COUNT(*) FROM gatos g WHERE g.tutor_id = t.id) AS gatos FROM tutores t",
          hints: [
            "Primeiro limpe o e-mail com `trim` e `lower`; depois garanta uma linha por e-mail. E a Ana e o Bruno já existem: o que evita o erro de UNIQUE?",
            "`SELECT DISTINCT tutor, lower(trim(email)) FROM planilha WHERE true ON CONFLICT (email) DO NOTHING`. Fuja do `INSERT OR REPLACE`: ele apaga a linha antiga e cria outra, com outro id."
          ],
          exp: "São 9 tutores: a planilha tem 19 linhas, mas a mesma pessoa aparece com o e-mail escrito de jeitos diferentes (' ana.lima@email.com', 'ANA.LIMA@EMAIL.COM'), e só `lower(trim(email))` mostra que é o mesmo e-mail. Sem a limpeza, o UNIQUE deixaria entrar 'Davi.Rocha@Email.com' como se fosse outra pessoa. `DO NOTHING` mantém a Ana e o Bruno com o id de ontem, por isso os gatos continuam ligados a eles; `INSERT OR REPLACE` trocaria o id e deixaria os gatos órfãos. E a carga leva todo mundo, qualquer que seja o status: a Iara só tem uma reserva cancelada (R-119), mas é cliente do hotel do mesmo jeito."
        },
        {
          t: 'mc',
          q: "Na carga dos tutores, por que `INSERT OR REPLACE` é uma má escolha, mesmo terminando sem erro?",
          opts: [
            'Porque ele apaga a linha antiga e grava outra com id novo, e os gatos ficam apontando para o id velho',
            'Porque ele ignora o UNIQUE do e-mail e grava uma segunda linha para cada pessoa que já estava no banco',
            'Porque ele só atualiza as colunas que mudaram e deixa o nome antigo no lugar do nome que veio na planilha',
            'Porque o SQLite não permite usar OR REPLACE junto com INSERT ... SELECT, só com uma lista VALUES'
          ],
          a: 0,
          exp: "No conflito, o REPLACE apaga a linha antiga e insere a nova; como o INSERT não informa o `id`, o banco gera outro. Com as FKs desligadas (o padrão do SQLite), os gatos da Ana ficam com um `tutor_id` que não existe mais; com elas ligadas, o DELETE interno é recusado ou, com CASCADE, leva os gatos junto. `ON CONFLICT ... DO NOTHING` ou `DO UPDATE` mexem na linha existente e preservam o id."
        },
        {
          t: 'query',
          q: "Carregue os gatos da `planilha` em `gatos` (`tutor_id` e `nome`), cada gato uma vez só, ligado ao tutor certo pelo e-mail. Os três gatos de ontem já estão lá.",
          sol: `INSERT INTO gatos (tutor_id, nome)
SELECT DISTINCT t.id, p.gato
FROM planilha p
JOIN tutores t ON t.email = lower(trim(p.email))
WHERE true
ON CONFLICT (tutor_id, nome) DO NOTHING;`,
          alt: [
            `INSERT OR IGNORE INTO gatos (tutor_id, nome)
SELECT DISTINCT t.id, p.gato FROM planilha p JOIN tutores t ON t.email = LOWER(TRIM(p.email));`,
            `INSERT INTO gatos (tutor_id, nome)
SELECT DISTINCT t.id, p.gato
FROM planilha p JOIN tutores t ON t.email = lower(trim(p.email))
WHERE NOT EXISTS (SELECT 1 FROM gatos g WHERE g.tutor_id = t.id AND g.nome = p.gato);`
          ],
          check: "SELECT t.email, g.nome, (SELECT COUNT(*) FROM reservas r WHERE r.gato_id = g.id) AS reservas FROM gatos g JOIN tutores t ON t.id = g.tutor_id",
          hints: [
            "A planilha só tem o e-mail do tutor; o `tutor_id` está em `tutores`. Junte as duas pelo e-mail, limpo do mesmo jeito da carga anterior.",
            "`JOIN tutores t ON t.email = lower(trim(p.email))`, `SELECT DISTINCT t.id, p.gato` e, para os gatos de ontem, `ON CONFLICT (tutor_id, nome) DO NOTHING`."
          ],
          exp: "São 11 gatos. Existem dois Mingau, um da Ana e um da Carla: é o tutor, achado pelo e-mail limpo, que separa os dois, e o `UNIQUE (tutor_id, nome)` da modelagem é o que deixa o `ON CONFLICT` pular os gatos de ontem. Comparar o e-mail sem `lower(trim(...))` perderia os gatos cujas linhas estão com o e-mail sujo. E nada de filtrar pelo status: a Cacau, da Iara, só aparece numa reserva cancelada, e um gato não deixa de existir porque a reserva dele foi cancelada."
        },
        {
          t: 'query',
          q: "Carregue as reservas da `planilha` em `reservas` (`codigo`, `gato_id`, `quarto_id`, `entrada`, `saida`, `status`). Converta as datas de 'DD/MM/AAAA' para 'AAAA-MM-DD' e grave o status sem espaços e em minúsculas. A R-101 já foi carregada ontem.",
          sol: `INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT p.codigo, g.id, q.id,
       substr(p.entrada, 7, 4) || '-' || substr(p.entrada, 4, 2) || '-' || substr(p.entrada, 1, 2),
       substr(p.saida, 7, 4) || '-' || substr(p.saida, 4, 2) || '-' || substr(p.saida, 1, 2),
       lower(trim(p.status))
FROM planilha p
JOIN tutores t ON t.email = lower(trim(p.email))
JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato
JOIN quartos q ON q.nome = p.quarto
WHERE true
ON CONFLICT (codigo) DO NOTHING;`,
          alt: [
            `INSERT OR IGNORE INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT p.codigo, g.id, q.id,
       printf('%s-%s-%s', substr(p.entrada, 7, 4), substr(p.entrada, 4, 2), substr(p.entrada, 1, 2)),
       printf('%s-%s-%s', substr(p.saida, 7, 4), substr(p.saida, 4, 2), substr(p.saida, 1, 2)),
       LOWER(TRIM(p.status))
FROM planilha p
JOIN tutores t ON t.email = LOWER(TRIM(p.email))
JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato
JOIN quartos q ON q.nome = p.quarto;`,
            `WITH limpa AS (
  SELECT codigo, lower(trim(email)) AS email, gato, quarto,
         substr(entrada, 7) || '-' || substr(entrada, 4, 2) || '-' || substr(entrada, 1, 2) AS entrada,
         substr(saida, 7) || '-' || substr(saida, 4, 2) || '-' || substr(saida, 1, 2) AS saida,
         lower(trim(status)) AS status
  FROM planilha
)
INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT l.codigo,
       (SELECT g.id FROM gatos g JOIN tutores t ON t.id = g.tutor_id WHERE t.email = l.email AND g.nome = l.gato),
       (SELECT q.id FROM quartos q WHERE q.nome = l.quarto),
       l.entrada, l.saida, l.status
FROM limpa l
WHERE NOT EXISTS (SELECT 1 FROM reservas r WHERE r.codigo = l.codigo);`
          ],
          check: "SELECT r.codigo, t.email, g.nome, q.nome, r.entrada, r.saida, r.status FROM reservas r JOIN gatos g ON g.id = r.gato_id JOIN tutores t ON t.id = g.tutor_id JOIN quartos q ON q.id = r.quarto_id",
          hints: [
            "Três traduções numa consulta só: o gato (pelo tutor e pelo nome), o quarto (pelo nome) e as datas, que saem de pedaços do texto com `substr`. O status precisa da mesma limpeza do e-mail.",
            "A data 'DD/MM/AAAA' vira `substr(d, 7, 4) || '-' || substr(d, 4, 2) || '-' || substr(d, 1, 2)`. O gato sai de `JOIN tutores t ON t.email = lower(trim(p.email)) JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato`. Termine com `WHERE true ON CONFLICT (codigo) DO NOTHING`."
          ],
          exp: "Ficam as 19 reservas: 15 confirmadas e 4 canceladas. Três armadilhas: achar o gato só pelo nome pegaria os dois Mingau para a R-109; sem `lower(trim(status))`, valores como 'CONFIRMADA' e ' cancelada' esbarrariam no CHECK (com ON CONFLICT ou um INSERT comum, o comando inteiro dá erro; com INSERT OR IGNORE, essas reservas somem sem aviso, o que é pior); e, sem converter as datas, o `CHECK (saida > entrada)` compararia textos 'DD/MM/AAAA': '02/01/2027', a saída da R-103, vem antes de '28/12/2026' na ordem do texto, e a carga falha (as consultas por dia e por mês também dependem do formato 'AAAA-MM-DD')."
        }
      ]
    },
    {
      title: 'Consultas de negócio',
      card: `Banco carregado! Agora as perguntas que o Guilherme e a Giovana fazem toda semana. Lembre as regras: só reserva **confirmada** conta, e a noite de um dia \`d\` está ocupada quando \`entrada <= d\` e \`d < saida\` (no dia da saída o quarto já está livre para o próximo gato).

As noites de uma reserva são \`julianday(saida) - julianday(entrada)\`, e o valor é noites × diária do quarto.

> Antes de confiar num número, rode a consulta e confira uma ou duas linhas na mão. Eu confiro tudo o que cai no meu pote.`,
      items: [
        {
          t: 'query',
          q: "Mostre a ocupação de cada noite de '2027-01-04' a '2027-01-13' (inclusive): `dia`, `ocupados` (quartos com reserva confirmada naquela noite) e `livres` (o total de quartos menos os ocupados). Inclua os dias sem nenhum gato. Ordene por `dia`.",
          sol: `WITH RECURSIVE dias(dia) AS (
  SELECT '2027-01-04'
  UNION ALL
  SELECT date(dia, '+1 day') FROM dias WHERE dia < '2027-01-13'
)
SELECT d.dia,
       COUNT(r.id) AS ocupados,
       (SELECT COUNT(*) FROM quartos) - COUNT(r.id) AS livres
FROM dias d
LEFT JOIN reservas r
  ON r.status = 'confirmada' AND r.entrada <= d.dia AND r.saida > d.dia
GROUP BY d.dia
ORDER BY d.dia;`,
          alt: [
            `WITH RECURSIVE dias(dia) AS (
  SELECT date('2027-01-04') UNION ALL SELECT date(dia, '+1 day') FROM dias WHERE dia < '2027-01-13'
)
SELECT dia,
       (SELECT COUNT(*) FROM reservas r WHERE r.status = 'confirmada' AND r.entrada <= dia AND dia < r.saida) AS ocupados,
       (SELECT COUNT(*) FROM quartos) - (SELECT COUNT(*) FROM reservas r WHERE r.status = 'confirmada' AND r.entrada <= dia AND dia < r.saida) AS livres
FROM dias ORDER BY dia;`,
            `WITH RECURSIVE dias(dia) AS (
  SELECT '2027-01-04' UNION ALL SELECT date(dia, '+1 day') FROM dias WHERE dia < '2027-01-13'
), ocup AS (
  SELECT d.dia, COUNT(DISTINCT r.quarto_id) AS n
  FROM dias d LEFT JOIN reservas r ON r.status = 'confirmada' AND d.dia >= r.entrada AND d.dia < r.saida
  GROUP BY d.dia
)
SELECT dia, n, q.total - n FROM ocup, (SELECT COUNT(*) AS total FROM quartos) q ORDER BY dia;`
          ],
          ordered: true,
          hints: [
            "Os dias sem reserva não existem em tabela nenhuma: gere o calendário com uma CTE recursiva e depois ligue cada dia às reservas que cobrem aquela noite. Quem não pode sumir: os dias.",
            "`LEFT JOIN reservas r ON r.status = 'confirmada' AND r.entrada <= d.dia AND r.saida > d.dia` e conte `COUNT(r.id)`, que ignora o NULL dos dias vazios. O filtro de status vai no ON, não no WHERE."
          ],
          exp: "Dez noites: 3 quartos ocupados em 04/01, 2 de 05/01 a 07/01, 1 de 08/01 a 11/01 e nenhum em 12/01 e 13/01. Três armadilhas mudam o resultado: `COUNT(*)` contaria 1 nos dias vazios (a linha do LEFT JOIN existe, só que com NULL); `r.saida >= d.dia` contaria o dia da saída (em 05/01 o Bolinha já foi embora do Lua); e o status no WHERE apagaria os dias sem reserva, enquanto esquecê-lo contaria a R-108, cancelada, no Nuvem em 05 e 06/01."
        },
        {
          t: 'query',
          q: "Monte a receita por mês de **entrada** das reservas confirmadas: `mes` ('AAAA-MM'), `reservas` (quantidade), `noites` (soma) e `receita` (soma de noites × diária do quarto). Ordene por `mes`.",
          sol: `SELECT strftime('%Y-%m', r.entrada) AS mes,
       COUNT(*) AS reservas,
       SUM(julianday(r.saida) - julianday(r.entrada)) AS noites,
       SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria) AS receita
FROM reservas r
JOIN quartos q ON q.id = r.quarto_id
WHERE r.status = 'confirmada'
GROUP BY mes
ORDER BY mes;`,
          alt: [
            `SELECT substr(r.entrada, 1, 7), COUNT(*), SUM(CAST(julianday(r.saida) - julianday(r.entrada) AS INTEGER)), SUM(CAST(julianday(r.saida) - julianday(r.entrada) AS INTEGER) * q.diaria)
FROM reservas r JOIN quartos q ON q.id = r.quarto_id WHERE r.status = 'confirmada' GROUP BY 1 ORDER BY 1;`
          ],
          ordered: true,
          hints: [
            "Uma linha por mês: agrupe pelo mês tirado da data de entrada. As noites de cada reserva saem da diferença de `julianday`, e a diária está em `quartos`.",
            "`strftime('%Y-%m', r.entrada) AS mes`, `JOIN quartos q ON q.id = r.quarto_id`, `WHERE r.status = 'confirmada'` e `SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria)`."
          ],
          exp: "Dezembro: 4 reservas, 21 noites, R$ 2.060. Janeiro: 6 reservas, 23 noites, R$ 2.280. Fevereiro: 5 reservas, 21 noites, R$ 1.900. O mês é o da entrada, como o enunciado pede: a R-111 (28/01 a 03/02) entra inteira em janeiro, e agrupar pela saída a mandaria para fevereiro. Sem o filtro de status, as quatro canceladas (R-108, R-115, R-117 e R-119) inflariam a receita em R$ 1.080."
        },
        {
          t: 'query',
          q: "O hotel vai dar um brinde para os tutores que mais gastaram (soma do valor das reservas confirmadas dos gatos deles). A `posicao` de um tutor é 1 + quantos tutores gastaram mais do que ele, então empatados ficam na mesma posição. Mostre `posicao`, `nome` e `gasto` de quem está nas posições 1 a 3, ordenado por `posicao` e `nome`.",
          sol: `WITH gasto AS (
  SELECT t.id, t.nome,
         SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria) AS gasto
  FROM reservas r
  JOIN gatos g ON g.id = r.gato_id
  JOIN tutores t ON t.id = g.tutor_id
  JOIN quartos q ON q.id = r.quarto_id
  WHERE r.status = 'confirmada'
  GROUP BY t.id, t.nome
), ranking AS (
  SELECT nome, gasto, RANK() OVER (ORDER BY gasto DESC) AS posicao
  FROM gasto
)
SELECT posicao, nome, gasto
FROM ranking
WHERE posicao <= 3
ORDER BY posicao, nome;`,
          alt: [
            `WITH gasto AS (
  SELECT g.tutor_id, SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria) AS total
  FROM reservas r JOIN gatos g ON g.id = r.gato_id JOIN quartos q ON q.id = r.quarto_id
  WHERE r.status = 'confirmada' GROUP BY g.tutor_id
)
SELECT 1 + (SELECT COUNT(*) FROM gasto x WHERE x.total > a.total) AS posicao, t.nome, a.total
FROM gasto a JOIN tutores t ON t.id = a.tutor_id
WHERE 1 + (SELECT COUNT(*) FROM gasto x WHERE x.total > a.total) <= 3
ORDER BY posicao, t.nome;`
          ],
          ordered: true,
          hints: [
            "Duas etapas: primeiro o gasto de cada tutor (reserva → gato → tutor, e o quarto para a diária); depois a posição de cada um. Que função de janela dá a mesma posição aos empatados e pula as seguintes?",
            "Numa CTE, `SUM(noites × diária)` por tutor com `WHERE r.status = 'confirmada'`; noutra, `RANK() OVER (ORDER BY gasto DESC)`. Filtre `posicao <= 3` do lado de fora, porque a janela não pode ir no WHERE da mesma consulta."
          ],
          exp: "São 4 pessoas: Ana e Bruno empatados em 1º com R$ 1.080, e Davi e Heitor empatados em 3º com R$ 880. A definição do enunciado é a do `RANK()`: `LIMIT 3` cortaria um dos empatados em 3º, `ROW_NUMBER()` desempataria à toa e `DENSE_RANK()` poria Davi e Heitor em 2º e puxaria a Gabi (R$ 780) para o 3º lugar. E sem o filtro de status, as canceladas dariam R$ 980 à Carla (R-117) e à Gabi (R-108), e as duas tomariam o 3º lugar."
        },
        {
          t: 'query',
          q: "Ache os pares de reservas **confirmadas** do mesmo quarto que têm alguma noite em comum (a planilha deixou passar). Mostre `quarto` (nome), `reserva_a` e `reserva_b` (os códigos, com `reserva_a` < `reserva_b`), `inicio` e `fim` do trecho em conflito (a maior das entradas e a menor das saídas). Ordene por `quarto`.",
          sol: `SELECT q.nome AS quarto,
       a.codigo AS reserva_a,
       b.codigo AS reserva_b,
       max(a.entrada, b.entrada) AS inicio,
       min(a.saida, b.saida) AS fim
FROM reservas a
JOIN reservas b ON b.quarto_id = a.quarto_id AND a.codigo < b.codigo
JOIN quartos q ON q.id = a.quarto_id
WHERE a.status = 'confirmada' AND b.status = 'confirmada'
  AND a.entrada < b.saida AND b.entrada < a.saida
ORDER BY quarto;`,
          alt: [
            `SELECT q.nome, a.codigo, b.codigo,
       CASE WHEN a.entrada > b.entrada THEN a.entrada ELSE b.entrada END,
       CASE WHEN a.saida < b.saida THEN a.saida ELSE b.saida END
FROM reservas a, reservas b, quartos q
WHERE a.quarto_id = b.quarto_id AND q.id = a.quarto_id AND a.codigo < b.codigo
  AND a.status = 'confirmada' AND b.status = 'confirmada'
  AND NOT (a.saida <= b.entrada OR b.saida <= a.entrada)
ORDER BY q.nome;`
          ],
          ordered: true,
          hints: [
            "Compare a tabela com ela mesma: cada reserva com as outras do mesmo quarto. Dois períodos [entrada, saída) se cruzam quando cada um começa antes de o outro terminar.",
            "`FROM reservas a JOIN reservas b ON b.quarto_id = a.quarto_id AND a.codigo < b.codigo` e `WHERE a.entrada < b.saida AND b.entrada < a.saida`, com as duas confirmadas. No SQLite, `max(x, y)` e `min(x, y)` com dois argumentos comparam valores da mesma linha."
          ],
          exp: "Dois conflitos: no Nuvem, a R-111 e a R-118 dividem as noites de 01/02 e 02/02; no Sol, a R-112 e a R-113 dividem as de 08/02 e 09/02. O `a.codigo < b.codigo` tira o par da reserva com ela mesma e o par repetido ao contrário. As comparações são estritas: com `<=`, a R-105 e a R-107 (uma sai do Sol em 06/01 e a outra entra no mesmo dia) viriam como conflito. E a R-114 e a R-115 se cruzam no Janela, mas a R-115 está cancelada."
        }
      ]
    },
    {
      title: 'Índices',
      card: `O sistema novo vai rodar estas consultas o dia inteiro:

1. **Disponibilidade:** \`SELECT 1 FROM reservas WHERE quarto_id = ? AND status = 'confirmada' AND entrada < ? AND saida > ?\`
2. **Histórico de um gato:** \`SELECT * FROM reservas WHERE gato_id = ? ORDER BY entrada\`
3. **Login do tutor:** \`SELECT * FROM tutores WHERE email = ?\`
4. **Voucher:** \`SELECT * FROM reservas WHERE codigo = ?\`

Índice acelera a leitura, mas ocupa espaço e deixa as escritas (INSERT, UPDATE e DELETE) mais lentas. Antes de criar um, veja se já não existe: \`UNIQUE\` e \`PRIMARY KEY\` criam índice sozinhos (no SQLite, o \`INTEGER PRIMARY KEY\` dispensa índice: ele é o próprio rowid, a ordem da tabela). Para listar os índices de uma tabela e suas colunas:

\`\`\`sql
SELECT l.name, i.seqno, i.name AS coluna
FROM pragma_index_list('reservas') l, pragma_index_info(l.name) i;
\`\`\`

Com \`EXPLAIN QUERY PLAN\` antes de uma consulta, você vê se o SQLite vai usar um índice (SEARCH ... USING INDEX) ou ler a tabela inteira (SCAN).`,
      items: [
        {
          t: 'query',
          q: "Crie os índices que faltam para as quatro consultas do sistema, e só eles: nada de índice repetindo o que uma restrição já criou. As consultas: disponibilidade (`reservas WHERE quarto_id = ? AND status = 'confirmada' AND entrada < ? AND saida > ?`), histórico de um gato (`reservas WHERE gato_id = ? ORDER BY entrada`), login (`tutores WHERE email = ?`) e voucher (`reservas WHERE codigo = ?`).",
          sol: `CREATE INDEX idx_reservas_quarto ON reservas (quarto_id, entrada);
CREATE INDEX idx_reservas_gato ON reservas (gato_id);`,
          alt: [
            `CREATE INDEX ix_disp ON reservas (quarto_id, saida);
CREATE INDEX ix_gato_entrada ON reservas (gato_id, entrada);`,
            `CREATE INDEX reservas_quarto ON reservas (quarto_id);
CREATE INDEX reservas_gato ON reservas (gato_id, entrada, status);`,
            `CREATE INDEX idx_disp ON reservas (quarto_id, entrada, saida) WHERE status = 'confirmada';
CREATE INDEX idx_hist ON reservas (gato_id, entrada);`
          ],
          probes: [
            ['disponibilidade: há um índice em reservas que começa por quarto_id (ou por status e quarto_id)', "SELECT COUNT(*) > 0 FROM pragma_index_list('reservas') l, pragma_index_info(l.name) i WHERE i.name = 'quarto_id' AND (i.seqno = 0 OR (i.seqno = 1 AND EXISTS (SELECT 1 FROM pragma_index_info(l.name) j WHERE j.seqno = 0 AND j.name = 'status')))"],
            ['histórico: há um índice em reservas que começa por gato_id', "SELECT COUNT(*) > 0 FROM pragma_index_list('reservas') l, pragma_index_info(l.name) i WHERE i.seqno = 0 AND i.name = 'gato_id'"],
            ['login: só um índice de tutores começa por email', "SELECT COUNT(*) FROM pragma_index_list('tutores') l, pragma_index_info(l.name) i WHERE i.seqno = 0 AND i.name = 'email'"],
            ['voucher: só um índice de reservas começa por codigo', "SELECT COUNT(*) FROM pragma_index_list('reservas') l, pragma_index_info(l.name) i WHERE i.seqno = 0 AND i.name = 'codigo'"]
          ],
          hints: [
            "Rode a consulta de índices do card em `tutores` e em `reservas`: duas das quatro consultas já têm índice, criado pelos UNIQUE da modelagem. E um índice composto só ajuda quem filtra pela primeira coluna dele.",
            "Faltam dois: um em `reservas` começando por `quarto_id` (pode levar `entrada` como segunda coluna) e um começando por `gato_id`. O e-mail e o código já têm o índice automático do UNIQUE."
          ],
          exp: "O `UNIQUE` da modelagem já criou índices para `tutores.email` e `reservas.codigo` (os `sqlite_autoindex_...`), então o login e o voucher já estão cobertos. Faltam a disponibilidade, que filtra por igualdade em `quarto_id` e por faixa de datas, e o histórico, que filtra por `gato_id`. A FK não cria índice sozinha no SQLite (nem no PostgreSQL), e índice em coluna de FK também acelera a verificação que a FK faz num DELETE do gato. Um índice que começa por `entrada` não serviria: a coluna de igualdade vem primeiro."
        },
        {
          t: 'mc',
          q: "A Giovana quer um índice em `reservas(status)` \"para acelerar o relatório das confirmadas\". Das 19 reservas, 15 são confirmadas, e a proporção vai ficar parecida com o tempo. Qual é a melhor resposta?",
          opts: [
            'Não vale a pena: a grande maioria é confirmada, e usar o índice sairia mais caro que ler a tabela',
            'Vale a pena: todo filtro por igualdade fica mais rápido com um índice, qualquer que seja a coluna',
            'Vale a pena, desde que seja UNIQUE, para o SQLite saber que cada status aparece uma vez só',
            'Não vale a pena porque o SQLite não cria índice em coluna de texto, só em coluna numérica'
        ],
          a: 0,
          exp: "Um índice compensa quando o filtro deixa poucas linhas. `status = 'confirmada'` pega a grande maioria das linhas, e ir ao índice e depois à tabela para cada uma custa mais que ler a tabela em sequência (o PostgreSQL, com estatísticas, nem usaria o índice; o SQLite costuma usá-lo mesmo assim, sem ganho). Se o relatório fosse das canceladas, que são poucas, um índice parcial como `CREATE INDEX ... ON reservas (entrada) WHERE status = 'cancelada'` poderia valer; já um índice UNIQUE em status seria um erro, porque recusaria a segunda reserva confirmada."
        },
        {
          t: 'mc',
          q: "O relatório de janeiro foi escrito como `WHERE strftime('%Y-%m', entrada) = '2027-01'`, e existe um índice que começa por `entrada`. O que acontece e como resolver?",
          opts: [
            "Não é usado, porque a coluna está dentro de uma função; use `entrada >= '2027-01-01' AND entrada < '2027-02-01'`",
            "O índice é usado normalmente, porque o strftime devolve o mesmo texto que já está gravado na coluna entrada",
            "O índice não é usado, porque datas guardadas como texto nunca usam índice; troque o tipo da coluna para DATE",
            "O índice é usado, mas só se a consulta também terminar com `ORDER BY entrada`, na mesma ordem do índice"
          ],
          a: 0,
          exp: "O índice guarda os valores de `entrada` em ordem, não os de `strftime('%Y-%m', entrada)`; com a coluna embrulhada numa função, o banco tem de calcular a função linha por linha (a consulta não é *sargable*). A faixa `entrada >= '2027-01-01' AND entrada < '2027-02-01'` deixa a coluna pura e vira um SEARCH no índice. Datas 'AAAA-MM-DD' em texto usam índice sem problema; e no SQLite DATE nem é um tipo próprio (a coluna ganha afinidade NUMERIC e o texto continua texto)."
        }
      ]
    },
    {
      title: 'Concorrência',
      card: `A regra mais importante do hotel: **o mesmo quarto não pode ter duas reservas confirmadas com noites em comum.** Nenhum CHECK resolve isso, porque a regra compara linhas diferentes da tabela.

Há dois jeitos de proteger a regra no SQLite:

1. **INSERT condicional:** grave a reserva só se não houver conflito, num comando só: \`INSERT INTO ... SELECT ... WHERE NOT EXISTS (...)\`. Verificar primeiro e gravar depois, em dois comandos separados, abre uma brecha: entre um e outro, alguém pode reservar o mesmo quarto.
2. **Gatilho:** um \`BEFORE INSERT\` que cancela o comando com \`RAISE(ABORT, 'mensagem')\` quando encontra conflito. Ele protege todo INSERT, venha de onde vier.

Chegaram cinco pedidos novos pelo site, na tabela \`pedidos\` (\`codigo\`, \`gato_id\`, \`quarto_id\`, \`entrada\`, \`saida\`). Abra "Ver tabelas" para ver os pedidos e as reservas.`,
      setup: `CREATE TABLE pedidos (codigo TEXT PRIMARY KEY, gato_id INTEGER, quarto_id INTEGER, entrada TEXT, saida TEXT);
INSERT INTO pedidos
SELECT x.codigo, g.id, q.id, x.entrada, x.saida
FROM (SELECT 'R-201' AS codigo, 'carla.dias@email.com' AS email, 'Nina' AS gato, 'Sol' AS quarto, '2027-02-09' AS entrada, '2027-02-11' AS saida
      UNION ALL SELECT 'R-202', 'bruno.costa@email.com', 'Tom', 'Sol', '2027-02-12', '2027-02-14'
      UNION ALL SELECT 'R-203', 'ana.lima@email.com', 'Pipoca', 'Janela', '2027-02-14', '2027-02-16'
      UNION ALL SELECT 'R-204', 'carla.dias@email.com', 'Mingau', 'Lua', '2027-02-13', '2027-02-20'
      UNION ALL SELECT 'R-205', 'heitor.alves@email.com', 'Amora', 'Nuvem', '2027-02-10', '2027-02-12') x
JOIN tutores t ON t.email = x.email
JOIN gatos g ON g.tutor_id = t.id AND g.nome = x.gato
JOIN quartos q ON q.nome = x.quarto;`,
      items: [
        {
          t: 'query',
          q: "Grave, com um único INSERT, todos os `pedidos` que não conflitam com nenhuma reserva **confirmada** do mesmo quarto. Os pedidos que conflitam ficam de fora. Os pedidos não conflitam entre si.",
          sol: `INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT p.codigo, p.gato_id, p.quarto_id, p.entrada, p.saida, 'confirmada'
FROM pedidos p
WHERE NOT EXISTS (
  SELECT 1 FROM reservas r
  WHERE r.quarto_id = p.quarto_id
    AND r.status = 'confirmada'
    AND r.entrada < p.saida
    AND p.entrada < r.saida
);`,
          alt: [
            `INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida)
SELECT codigo, gato_id, quarto_id, entrada, saida FROM pedidos p
WHERE p.codigo NOT IN (
  SELECT p2.codigo FROM pedidos p2 JOIN reservas r ON r.quarto_id = p2.quarto_id
  WHERE r.status = 'confirmada' AND NOT (r.saida <= p2.entrada OR p2.saida <= r.entrada)
);`
          ],
          check: "SELECT codigo, gato_id, quarto_id, entrada, saida, status FROM reservas",
          hints: [
            "Para cada pedido, a pergunta é: existe alguma reserva confirmada no mesmo quarto que se cruza com ele? Se não existe, grava. Use a condição de cruzamento da etapa de consultas.",
            "`INSERT INTO reservas (...) SELECT ... FROM pedidos p WHERE NOT EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id = p.quarto_id AND r.status = 'confirmada' AND r.entrada < p.saida AND p.entrada < r.saida)`."
          ],
          exp: "Entram três: a R-202 (Sol de 12 a 14/02, começa no dia em que a R-112 sai), a R-203 (Janela de 14 a 16/02: a R-114 sai no dia 14 e a R-115, que se cruza com ela, está cancelada) e a R-205 (Nuvem livre). Ficam de fora a R-201, que cai em cima da R-112 e da R-113 no Sol, e a R-204, que engloba a R-116 inteira no Lua (quem só confere se a entrada ou a saída do pedido caem dentro de outra reserva deixaria essa passar). Esquecer o status barraria a R-203 por causa de uma reserva cancelada."
        },
        {
          t: 'predict',
          q: "Imagine dois pedidos do **mesmo lote** disputando o quarto Lua, livre em março. O que sai no fim?",
          code: `INSERT INTO pedidos VALUES
  ('R-301', 1, 3, '2027-03-01', '2027-03-05'),
  ('R-302', 2, 3, '2027-03-03', '2027-03-06');

INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida)
SELECT p.codigo, p.gato_id, p.quarto_id, p.entrada, p.saida
FROM pedidos p
WHERE p.codigo IN ('R-301', 'R-302')
  AND NOT EXISTS (SELECT 1 FROM reservas r
                  WHERE r.quarto_id = p.quarto_id AND r.status = 'confirmada'
                    AND r.entrada < p.saida AND p.entrada < r.saida);

SELECT COUNT(*) FROM reservas WHERE codigo IN ('R-301', 'R-302');`,
          opts: ['2', '1', '0', 'Erro de UNIQUE'],
          a: 0,
          exp: "Entram as duas, em conflito entre si. Como o SELECT lê a própria tabela `reservas`, o SQLite calcula o resultado inteiro antes de gravar a primeira linha, e nenhum dos dois pedidos enxerga o outro. É o mesmo buraco de duas sessões ao mesmo tempo, dentro de um comando só: o NOT EXISTS só olha o que já estava gravado. Um gatilho, que roda a cada linha gravada, pegaria o segundo."
        },
        {
          t: 'query',
          q: "Crie um gatilho em `reservas` que recuse, com `RAISE(ABORT, ...)`, qualquer INSERT de reserva **confirmada** que tenha noite em comum com outra reserva confirmada do mesmo quarto. Reservas canceladas podem ser gravadas sempre (são histórico).",
          sol: `CREATE TRIGGER reservas_sem_conflito
BEFORE INSERT ON reservas
WHEN NEW.status = 'confirmada'
BEGIN
  SELECT RAISE(ABORT, 'quarto ocupado nesse período')
  WHERE EXISTS (
    SELECT 1 FROM reservas r
    WHERE r.quarto_id = NEW.quarto_id
      AND r.status = 'confirmada'
      AND r.entrada < NEW.saida
      AND NEW.entrada < r.saida
  );
END;`,
          alt: [
            `CREATE TRIGGER trg_overbooking BEFORE INSERT ON reservas
FOR EACH ROW
BEGIN
  SELECT CASE WHEN NEW.status = 'confirmada' AND EXISTS (
    SELECT 1 FROM reservas r WHERE r.quarto_id = NEW.quarto_id AND r.status = 'confirmada'
      AND NOT (r.saida <= NEW.entrada OR NEW.saida <= r.entrada))
  THEN RAISE(ABORT, 'conflito de reserva') END;
END;`,
            `CREATE TRIGGER reservas_conflito AFTER INSERT ON reservas
WHEN NEW.status = 'confirmada'
BEGIN
  SELECT RAISE(ABORT, 'quarto ocupado')
  FROM reservas r
  WHERE r.id <> NEW.id AND r.quarto_id = NEW.quarto_id AND r.status = 'confirmada'
    AND r.entrada < NEW.saida AND NEW.entrada < r.saida;
END;`
          ],
          probes: [
            ['reserva num quarto livre é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-1', 1, 3, '2027-03-01', '2027-03-05')"],
            ['reserva que cruza outra confirmada é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-2', 2, 3, '2027-03-03', '2027-03-06')"],
            ['reserva que cobre outra inteira é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-3', 2, 3, '2027-02-28', '2027-03-07')"],
            ['reserva que cabe dentro de outra é recusada', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-4', 2, 3, '2027-03-02', '2027-03-03')"],
            ['reserva que entra no dia da saída de outra é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-5', 2, 3, '2027-03-05', '2027-03-08')"],
            ['reserva que sai no dia da entrada de outra é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-6', 4, 3, '2027-02-26', '2027-03-01')"],
            ['mesmo período em outro quarto é aceito', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-7', 5, 4, '2027-03-01', '2027-03-05')"],
            ['reserva cancelada no mesmo período é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) VALUES ('T-8', 6, 3, '2027-03-02', '2027-03-04', 'cancelada')"],
            ['reserva que só cruza uma cancelada é aceita', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-9', 7, 4, '2027-02-20', '2027-02-22')"],
            ['dois pedidos em conflito no mesmo comando são recusados', "INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) VALUES ('T-10', 8, 1, '2027-03-10', '2027-03-12'), ('T-11', 9, 1, '2027-03-11', '2027-03-13')"],
            ['contagem final das reservas de teste', "SELECT COUNT(*) FROM reservas WHERE codigo LIKE 'T-%'"]
          ],
          hints: [
            "O gatilho roda antes de cada linha gravada e enxerga a linha nova como `NEW`. Procure, entre as reservas confirmadas do mesmo quarto, uma que se cruze com `NEW`; se achar, aborte. E a reserva nova só precisa ser verificada se ela mesma for confirmada.",
            "`CREATE TRIGGER nome BEFORE INSERT ON reservas WHEN NEW.status = 'confirmada' BEGIN SELECT RAISE(ABORT, 'quarto ocupado') WHERE EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id = NEW.quarto_id AND r.status = 'confirmada' AND r.entrada < NEW.saida AND NEW.entrada < r.saida); END;`"
          ],
          exp: "A condição `r.entrada < NEW.saida AND NEW.entrada < r.saida` pega qualquer cruzamento, inclusive quando uma reserva cobre a outra inteira; testar só se a entrada ou a saída nova caem dentro da antiga deixaria passar a reserva que cobre outra inteira. O `WHEN NEW.status = 'confirmada'` libera o histórico de canceladas, e o `NEW.status` já vem com o DEFAULT quando o INSERT não informa o status. Como o gatilho roda a cada linha, ele pega até dois pedidos conflitantes no mesmo comando: o RAISE(ABORT) desfaz o comando inteiro, e por isso nenhum dos dois entra (o teste dos dois pedidos em conflito mostra 'recusado'). Num sistema completo, um gatilho BEFORE UPDATE com a mesma regra fecharia a porta das alterações de datas."
        },
        {
          t: 'mc',
          q: "No SQLite, duas recepcionistas em aparelhos diferentes gravam ao mesmo tempo reservas em conflito, no mesmo arquivo de banco. Por que o gatilho segura a regra?",
          opts: [
            'Porque o SQLite só deixa uma transação gravar por vez, e a segunda já enxerga a reserva da primeira',
            'Porque todo gatilho roda em nível SERIALIZABLE, em qualquer banco, independentemente da transação que o disparou',
            'Porque o RAISE(ABORT) tranca a tabela de reservas para leitura até a transação seguinte terminar',
            'Porque o gatilho roda no aparelho de cada recepcionista, antes de o comando chegar ao banco'
          ],
          a: 0,
          exp: "O SQLite tem um escritor por vez no banco: a segunda transação espera (ou recebe SQLITE_BUSY e tenta de novo), e quando consegue gravar, a reserva da primeira já está confirmada e o EXISTS do gatilho a encontra. Para não cair num SQLITE_BUSY no meio da transação, quem vai escrever abre com `BEGIN IMMEDIATE`. Em bancos com muitas escritas em paralelo, como o PostgreSQL, isso não vale de graça."
        },
        {
          t: 'mc',
          q: "O hotel migrou para o PostgreSQL, com várias conexões gravando em paralelo. A transação faz o `INSERT ... WHERE NOT EXISTS` e você não quer usar uma restrição `EXCLUDE`. Qual nível de isolamento protege a regra?",
          opts: [
            'SERIALIZABLE, repetindo a transação quando ela falhar com erro de serialização',
            'REPEATABLE READ, porque a foto do começo da transação impede que outra grave no mesmo quarto',
            'READ COMMITTED, porque cada comando enxerga tudo o que foi confirmado antes de ele começar',
            'READ UNCOMMITTED, para a transação enxergar as reservas que as outras ainda não confirmaram'
          ],
          a: 0,
          exp: "As duas transações leem o mesmo conjunto (\"reservas do quarto nessas datas\"), não acham nada e gravam linhas diferentes: é o desvio de escrita, e nenhum nível abaixo de SERIALIZABLE o impede. No PostgreSQL, o REPEATABLE READ é snapshot e deixa passar; o SERIALIZABLE percebe a dependência e aborta uma delas, que o sistema repete. O READ UNCOMMITTED do PostgreSQL funciona como READ COMMITTED. As outras saídas são a `EXCLUDE USING gist` com `daterange` ou travar a linha do quarto com `SELECT ... FOR UPDATE`."
        }
      ]
    }
  ],
  ending: `Compare o seu trabalho com o gabarito e, mais importante, com as escolhas por trás dele. Não existe um único desenho certo: o que conta é cumprir as regras e saber defender cada decisão.

### 1. Modelagem

\`\`\`sql
CREATE TABLE tutores (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
CREATE TABLE gatos (
  id       INTEGER PRIMARY KEY,
  tutor_id INTEGER NOT NULL
           REFERENCES tutores(id),
  nome     TEXT NOT NULL,
  UNIQUE (tutor_id, nome)
);
CREATE TABLE quartos (
  id     INTEGER PRIMARY KEY,
  nome   TEXT NOT NULL UNIQUE,
  diaria REAL NOT NULL CHECK (diaria > 0)
);
CREATE TABLE reservas (
  id        INTEGER PRIMARY KEY,
  codigo    TEXT NOT NULL UNIQUE,
  gato_id   INTEGER NOT NULL
            REFERENCES gatos(id),
  quarto_id INTEGER NOT NULL
            REFERENCES quartos(id),
  entrada   TEXT NOT NULL,
  saida     TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'confirmada'
            CHECK (status IN ('confirmada', 'cancelada')),
  CHECK (saida > entrada)
);
\`\`\`

- **Chave substituta e chave natural juntas.** O \`id\` é compacto, estável e é o que as FKs usam; o \`codigo\` vem do sistema antigo, está impresso no voucher e é o que a carga usa para não duplicar. Por isso ele tem \`UNIQUE\`.
- **NOT NULL ao lado de CHECK e REFERENCES.** CHECK e FK deixam o NULL passar; sem \`NOT NULL\`, um status NULL ou uma reserva sem gato entrariam.
- **Nada de CASCADE.** Apagar um tutor por engano não pode levar o histórico de faturamento junto. Quando alguém sai do hotel, o caminho é outro: marcar como inativo ou anonimizar os dados pessoais, mantendo as reservas.
- **Alternativas válidas:** \`AUTOINCREMENT\` (impede reaproveitar ids de linhas apagadas, a um pequeno custo), tabelas \`STRICT\`, restrições com nome (\`CONSTRAINT ...\`), \`email ... COLLATE NOCASE\` em vez de guardar em minúsculas, e dinheiro em centavos (\`INTEGER\`), que evita os erros de arredondamento do \`REAL\`.
- **O limite consciente:** o valor usa a diária atual do quarto, então um aumento de preço reescreve a receita do passado. Num sistema de verdade, \`reservas\` teria uma coluna \`diaria\`, copiada na hora de reservar, ou os preços ficariam numa tabela com vigência.
- **Status como tabela?** Com só dois valores fixos, o CHECK resolve. Se a lista crescer e ganhar atributos (descrição, se conta como ocupado), vale uma tabela \`status\` e uma FK.

### 2. Carga

\`\`\`sql
INSERT INTO quartos (nome, diaria)
SELECT quarto, diaria FROM tabela_precos WHERE true
ON CONFLICT (nome) DO NOTHING;

INSERT INTO tutores (nome, email)
SELECT DISTINCT tutor, lower(trim(email)) FROM planilha WHERE true
ON CONFLICT (email) DO NOTHING;

INSERT INTO gatos (tutor_id, nome)
SELECT DISTINCT t.id, p.gato
FROM planilha p JOIN tutores t ON t.email = lower(trim(p.email))
WHERE true
ON CONFLICT (tutor_id, nome) DO NOTHING;

INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT p.codigo, g.id, q.id,
       substr(p.entrada, 7, 4) || '-' || substr(p.entrada, 4, 2) || '-' || substr(p.entrada, 1, 2),
       substr(p.saida, 7, 4) || '-' || substr(p.saida, 4, 2) || '-' || substr(p.saida, 1, 2),
       lower(trim(p.status))
FROM planilha p
JOIN tutores t ON t.email = lower(trim(p.email))
JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato
JOIN quartos q ON q.nome = p.quarto
WHERE true
ON CONFLICT (codigo) DO NOTHING;
\`\`\`

- **Idempotência** vem da chave natural de cada tabela (nome do quarto, e-mail, tutor + nome do gato, código da reserva) junto com \`DO NOTHING\`. \`INSERT OR IGNORE\` e \`WHERE NOT EXISTS\` também servem. \`INSERT OR REPLACE\` não: ele apaga e recria a linha, com outro id.
- **Cuidado com o IGNORE:** ele também engole violações de NOT NULL e de CHECK, e as linhas sujas somem sem aviso. Numa carga séria, as linhas recusadas vão para uma tabela de rejeitados, para alguém olhar.
- **Numa transação:** em produção, as quatro cargas rodam entre \`BEGIN\` e \`COMMIT\`: se uma falhar, nada fica pela metade (foi assim que o hotel ganhou a carga parcial de ontem).
- **Confira depois de carregar:** 4 quartos, 9 tutores, 11 gatos e 19 reservas (15 confirmadas). Contar linhas na origem e no destino é o teste mais barato que existe.

### 3. Consultas de negócio

\`\`\`sql
-- Ocupação por noite
WITH RECURSIVE dias(dia) AS (
  SELECT '2027-01-04'
  UNION ALL
  SELECT date(dia, '+1 day') FROM dias WHERE dia < '2027-01-13'
)
SELECT d.dia, COUNT(r.id) AS ocupados, (SELECT COUNT(*) FROM quartos) - COUNT(r.id) AS livres
FROM dias d
LEFT JOIN reservas r ON r.status = 'confirmada' AND r.entrada <= d.dia AND r.saida > d.dia
GROUP BY d.dia ORDER BY d.dia;

-- Receita por mês de entrada
SELECT strftime('%Y-%m', r.entrada) AS mes, COUNT(*) AS reservas,
       SUM(julianday(r.saida) - julianday(r.entrada)) AS noites,
       SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria) AS receita
FROM reservas r JOIN quartos q ON q.id = r.quarto_id
WHERE r.status = 'confirmada'
GROUP BY mes ORDER BY mes;

-- Melhores clientes, com empates
WITH gasto AS (
  SELECT t.id, t.nome, SUM((julianday(r.saida) - julianday(r.entrada)) * q.diaria) AS gasto
  FROM reservas r
  JOIN gatos g ON g.id = r.gato_id
  JOIN tutores t ON t.id = g.tutor_id
  JOIN quartos q ON q.id = r.quarto_id
  WHERE r.status = 'confirmada'
  GROUP BY t.id, t.nome
), ranking AS (
  SELECT nome, gasto, RANK() OVER (ORDER BY gasto DESC) AS posicao FROM gasto
)
SELECT posicao, nome, gasto FROM ranking WHERE posicao <= 3 ORDER BY posicao, nome;

-- Reservas em conflito
SELECT q.nome AS quarto, a.codigo AS reserva_a, b.codigo AS reserva_b,
       max(a.entrada, b.entrada) AS inicio, min(a.saida, b.saida) AS fim
FROM reservas a
JOIN reservas b ON b.quarto_id = a.quarto_id AND a.codigo < b.codigo
JOIN quartos q ON q.id = a.quarto_id
WHERE a.status = 'confirmada' AND b.status = 'confirmada'
  AND a.entrada < b.saida AND b.entrada < a.saida
ORDER BY quarto;
\`\`\`

- **Calendário gerado:** os dias sem reserva não existem em tabela nenhuma, por isso a CTE recursiva e o LEFT JOIN, com \`COUNT(r.id)\` e o filtro de status no ON. Em bases grandes, uma tabela-calendário fixa é mais barata que gerar os dias a cada consulta.
- **Intervalo meio aberto** [entrada, saída): com ele, as noites são só \`saída − entrada\`, uma estadia que começa no dia em que a outra termina não conta como conflito e o cruzamento de dois períodos é \`a.inicio < b.fim AND b.inicio < a.fim\`.
- **Receita pelo mês da entrada** é uma regra simples e comum. A alternativa contábil é ratear as noites: cruzar o calendário com as reservas e somar a diária de cada noite no mês em que ela cai. Com ela, a R-111 dividiria o valor entre janeiro e fevereiro.
- **Empates:** a regra do brinde é a do \`RANK()\`. Com \`DENSE_RANK()\` a lista seria outra, e com \`LIMIT 3\` alguém empatado ficaria de fora sem critério nenhum. Em relatório de negócio, pergunte sempre o que fazer com empates.
- **Os conflitos achados** (R-111 × R-118 no Nuvem, R-112 × R-113 no Sol) precisam de uma decisão humana: trocar um gato de quarto ou cancelar uma reserva. O gatilho da etapa 5 só vale daqui para a frente, não conserta o passado.

### 4. Índices

\`\`\`sql
CREATE INDEX idx_reservas_quarto ON reservas (quarto_id, entrada);
CREATE INDEX idx_reservas_gato ON reservas (gato_id);
\`\`\`

- O login e o voucher já estavam cobertos pelos índices automáticos dos \`UNIQUE\`; um índice a mais em \`email\` ou em \`codigo\` só deixaria cada INSERT mais lento.
- Na disponibilidade, a coluna de igualdade (\`quarto_id\`) vem antes da coluna de faixa (\`entrada\`); \`(status, quarto_id, entrada)\` também serve, com as duas igualdades na frente. \`(quarto_id)\` sozinho também resolveria bem numa tabela deste tamanho.
- A FK não cria índice sozinha, nem no SQLite nem no PostgreSQL. O índice em \`gato_id\` acelera o histórico e também a verificação que a FK faz quando alguém tenta apagar um gato. Em \`gatos\`, o \`UNIQUE (tutor_id, nome)\` já começa por \`tutor_id\` e cobre a FK dos tutores.
- Um índice em \`status\` não compensa: a grande maioria é confirmada. Um índice parcial (\`... WHERE status = 'confirmada'\`) seria uma alternativa válida para a disponibilidade.

### 5. Concorrência

\`\`\`sql
-- Lote de pedidos: grava só o que não conflita
INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status)
SELECT p.codigo, p.gato_id, p.quarto_id, p.entrada, p.saida, 'confirmada'
FROM pedidos p
WHERE NOT EXISTS (
  SELECT 1 FROM reservas r
  WHERE r.quarto_id = p.quarto_id AND r.status = 'confirmada'
    AND r.entrada < p.saida AND p.entrada < r.saida
);

-- A regra guardada no próprio banco
CREATE TRIGGER reservas_sem_conflito
BEFORE INSERT ON reservas
WHEN NEW.status = 'confirmada'
BEGIN
  SELECT RAISE(ABORT, 'quarto ocupado nesse período')
  WHERE EXISTS (
    SELECT 1 FROM reservas r
    WHERE r.quarto_id = NEW.quarto_id AND r.status = 'confirmada'
      AND r.entrada < NEW.saida AND NEW.entrada < r.saida
  );
END;
\`\`\`

- O INSERT condicional resolve o lote, mas só olha o que já estava gravado: dois pedidos conflitantes no mesmo comando entram juntos. O gatilho verifica cada linha e protege qualquer caminho de escrita, até um INSERT digitado à mão.
- O gatilho ainda tem uma porta aberta: um UPDATE que muda as datas, o quarto ou o status de uma reserva. Um segundo gatilho, \`BEFORE UPDATE OF quarto_id, entrada, saida, status ON reservas\`, com a mesma regra (ignorando a própria linha com \`r.id <> NEW.id\`), fecharia essa porta.
- **No SQLite**, um escritor por vez basta para o gatilho ser seguro; abra as transações de escrita com \`BEGIN IMMEDIATE\` para não cair num SQLITE_BUSY no meio delas.
- **No PostgreSQL**, o jeito mais sólido é declarar a regra: \`EXCLUDE USING gist (quarto_id WITH =, daterange(entrada, saida) WITH &&) WHERE (status = 'confirmada')\`, com as datas em \`date\` e a extensão \`btree_gist\`. Sem ela, rode a verificação em \`SERIALIZABLE\` e repita a transação quando der erro de serialização, ou trave a linha do quarto com \`SELECT ... FROM quartos WHERE id = ? FOR UPDATE\` antes de verificar.

### Roteiro de autoavaliação

- Cada regra do negócio virou uma restrição, um gatilho ou uma decisão que você sabe justificar?
- A carga roda duas vezes seguidas sem erro e sem mudar nada na segunda vez?
- Você conferiu os números de cada consulta em pelo menos uma linha, na mão?
- Cada índice que você criou serve a uma consulta de verdade, com a coluna de igualdade na frente?
- Você sabe explicar o que aconteceria com duas reservas simultâneas no SQLite e no PostgreSQL?

> Se respondeu sim a tudo, a Frida assina embaixo. E já reservou o quarto Janela para março.`
};
