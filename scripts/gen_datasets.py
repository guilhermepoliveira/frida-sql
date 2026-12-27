# Generates deterministic sample databases for Frida as SQL scripts.
import random, json, datetime as dt
R = random.Random(42)
def q(v):
    if v is None: return 'NULL'
    if isinstance(v, bool): return '1' if v else '0'
    if isinstance(v, (int,)): return str(v)
    if isinstance(v, float): return ('%.2f' % v)
    return "'" + str(v).replace("'", "''") + "'"
def ins(t, cols, rows):
    out=[]
    for i in range(0, len(rows), 50):
        chunk=rows[i:i+50]
        out.append('INSERT INTO %s (%s) VALUES\n%s;' % (t, ', '.join(cols), ',\n'.join('('+', '.join(q(v) for v in r)+')' for r in chunk)))
    return '\n'.join(out)
def d(y,m,dd): return '%04d-%02d-%02d' % (y,m,dd)
def rdate(a, b):
    a=dt.date.fromisoformat(a); b=dt.date.fromisoformat(b)
    return (a + dt.timedelta(days=R.randint(0,(b-a).days))).isoformat()

DS = {}

# ---------------- gatos ----------------
tutores = [
 (1,'Guilherme e Giovana','São Paulo','(11) 98877-1020','2019-03-10'),
 (2,'Bruno Lima','Rio de Janeiro','(21) 97766-2233','2020-07-22'),
 (3,'Carla Mendes','Belo Horizonte',None,'2018-11-05'),
 (4,'Diego Rocha','São Paulo','(11) 91234-5678','2021-01-15'),
 (5,'Elisa Ferreira','Curitiba','(41) 99887-6655','2022-05-30'),
 (6,'Felipe Alves','Porto Alegre',None,'2017-09-12'),
 (7,'Gabriela Costa','Recife','(81) 98765-4321','2023-02-18'),
 (8,'Heitor Martins','Salvador','(71) 99654-3210','2020-12-01'),
 (9,'Isabela Nunes','São Paulo','(11) 95544-3322','2024-04-09'),
 (10,'João Pereira','Fortaleza',None,'2019-08-27'),
 (11,'Larissa Gomes','Curitiba','(41) 98123-4567','2021-10-03'),
 (12,'Marcos Ribeiro','Brasília','(61) 99111-2222','2025-01-20'),
]
gatos = [
 (1,'Frida','SRD','preta','2021-06-14',4.2,1,1),
 (2,'Tom','Persa','cinza','2018-02-03',5.8,2,1),
 (3,'Mia','Siamês','creme','2020-09-21',3.6,3,1),
 (4,'Luna','SRD','preta','2022-01-30',3.9,1,1),
 (5,'Simba','Maine Coon','laranja','2019-05-11',8.1,4,1),
 (6,'Nala','SRD','tricolor','2023-03-02',3.1,5,0),
 (7,'Bolinha','British Shorthair','cinza','2017-12-25',6.4,6,1),
 (8,'Mel','SRD','laranja','2021-11-08',4.7,7,1),
 (9,'Pipoca','Angorá','branca','2024-02-14',2.8,8,0),
 (10,'Salem','Bombay','preta','2016-10-31',5.2,9,1),
 (11,'Amora','SRD','tricolor','2022-07-19',3.4,10,1),
 (12,'Garfield','Exótico','laranja','2015-06-19',7.9,11,1),
 (13,'Cacau','SRD','marrom','2020-04-04',4.4,2,1),
 (14,'Kiara','Siamês','creme','2023-08-23',3.0,12,0),
 (15,'Thor','Maine Coon','marrom','2018-09-09',9.0,4,1),
 (16,'Jade','Sphynx','rosa','2021-03-17',3.3,7,1),
 (17,'Biscoito','SRD','branca','2024-06-01',2.1,9,0),
 (18,'Oliver','Ragdoll','branca','2019-01-12',6.8,6,1),
 (19,'Princesa','Persa','branca','2020-12-24',4.1,3,1),
 (20,'Zeca','SRD','cinza','2022-10-10',5.0,None,0),
 (21,'Paçoca','SRD','laranja','2023-11-15',3.7,5,1),
 (22,'Nina','Angorá','cinza','2017-04-28',4.0,8,1),
 (23,'Fumaça','SRD','cinza','2021-08-08',4.6,None,1),
 (24,'Sushi','Bengal','tigrado','2022-05-05',5.5,11,1),
 (25,'Lola','SRD','preta','2024-09-30',2.4,1,0),
]
vets=['Dra. Paula','Dr. Renato','Dra. Simone']
motivos=['vacina','check-up','castração','dente','alergia','vômito','exame de sangue','corte de unhas']
precos={'vacina':120,'check-up':150,'castração':480,'dente':350,'alergia':210,'vômito':180,'exame de sangue':260,'corte de unhas':40}
consultas=[]
for i in range(1,61):
    g=R.choice(gatos)
    m=R.choice(motivos)
    consultas.append((i,g[0],rdate('2024-01-05','2026-11-30'),m,float(precos[m]+R.choice([0,0,10,20,-10])),R.choice(vets)))
consultas.sort(key=lambda c:c[2]); consultas=[(i+1,)+c[1:] for i,c in enumerate(consultas)]
petiscos=[(1,'Sachê Atum','atum',4.5,120),(2,'Sachê Frango','frango',4.0,200),(3,'Bifinho de Salmão','salmão',7.9,45),
 (4,'Crocante de Peixe','peixe',12.5,30),(5,'Patê Carne','carne',6.2,0),(6,'Erva-de-gato','erva',15.0,18),(7,'Sachê Fígado','fígado',4.2,75),(8,'Petisco Dental','frango',9.9,None)]
consumo=[]
for g in gatos:
    for _ in range(R.randint(0,4)):
        consumo.append((g[0],R.randint(1,8),rdate('2026-10-01','2026-12-20'),R.randint(1,5)))
DS['gatos']={
 'title':'Gatinhos & Tutores','desc':'Gatos, tutores, consultas no veterinário e petiscos. Ótimo para começar.',
 'sql':"""CREATE TABLE tutores (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  cidade TEXT,
  telefone TEXT,
  desde DATE
);
CREATE TABLE gatos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  raca TEXT,
  cor TEXT,
  nascimento DATE,
  peso_kg REAL,
  tutor_id INTEGER REFERENCES tutores(id),
  castrado INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE consultas (
  id INTEGER PRIMARY KEY,
  gato_id INTEGER NOT NULL REFERENCES gatos(id),
  data DATE NOT NULL,
  motivo TEXT NOT NULL,
  valor REAL NOT NULL,
  veterinario TEXT
);
CREATE TABLE petiscos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  sabor TEXT,
  preco REAL,
  estoque INTEGER
);
CREATE TABLE consumo (
  gato_id INTEGER REFERENCES gatos(id),
  petisco_id INTEGER REFERENCES petiscos(id),
  data DATE,
  quantidade INTEGER
);
"""+'\n'.join([ins('tutores',['id','nome','cidade','telefone','desde'],tutores),
 ins('gatos',['id','nome','raca','cor','nascimento','peso_kg','tutor_id','castrado'],gatos),
 ins('consultas',['id','gato_id','data','motivo','valor','veterinario'],consultas),
 ins('petiscos',['id','nome','sabor','preco','estoque'],petiscos),
 ins('consumo',['gato_id','petisco_id','data','quantidade'],consumo)])}

# ---------------- loja ----------------
nomes=['Alice','Arthur','Beatriz','Bernardo','Camila','Caio','Daniela','Davi','Eduarda','Enzo','Fernanda','Gael','Giovana','Gustavo','Helena','Henrique','Isadora','Igor','Júlia','Lucas','Lívia','Matheus','Manuela','Miguel','Natália','Nicolas','Olívia','Pedro','Rafaela','Samuel','Sofia','Theo','Valentina','Vinícius']
sobren=['Silva','Santos','Oliveira','Souza','Rodrigues','Ferreira','Alves','Pereira','Lima','Gomes','Costa','Ribeiro','Martins','Carvalho','Araújo']
cidades=[('São Paulo','SP'),('Campinas','SP'),('Rio de Janeiro','RJ'),('Niterói','RJ'),('Belo Horizonte','MG'),('Curitiba','PR'),('Porto Alegre','RS'),('Salvador','BA'),('Recife','PE'),('Fortaleza','CE'),('Brasília','DF'),('Manaus','AM'),('Florianópolis','SC')]
import unicodedata
def slug(s): return unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
clientes=[]
for i in range(1,41):
    n=nomes[(i-1)%len(nomes)]; s=R.choice(sobren); c=R.choice(cidades)
    email=None if i in (7,23,35) else '%s.%s%d@exemplo.com' % (slug(n),slug(s),i)
    clientes.append((i,'%s %s'%(n,s),email,c[0],c[1],rdate('2023-01-01','2026-06-30')))
categorias=[(1,'Livros'),(2,'Eletrônicos'),(3,'Casa'),(4,'Pet'),(5,'Esportes'),(6,'Beleza'),(7,'Brinquedos'),(8,'Papelaria')]
prod_names={1:['Livro: SQL na Prática','Livro: Dados para Todos','Romance: A Gata no Telhado','HQ: Aventuras Felinas','Livro: Python Básico'],
 2:['Fone Bluetooth','Teclado Mecânico','Mouse sem fio','Carregador USB-C','Smartwatch Fit','Caixa de Som Mini'],
 3:['Luminária LED','Jogo de Toalhas','Caneca Térmica','Almofada Gato','Vaso de Cerâmica','Cafeteira Prensa'],
 4:['Arranhador Torre','Cama Pet Nuvem','Fonte de Água Pet','Ração Premium 3kg','Varinha com Penas','Caixa de Areia'],
 5:['Tapete de Yoga','Garrafa 1L','Corda de Pular','Halter 2kg','Bola de Futebol'],
 6:['Protetor Solar','Hidratante Facial','Shampoo Sólido','Escova de Cabelo'],
 7:['Quebra-cabeça 1000','Pelúcia Gata Preta','Blocos de Montar','Jogo de Tabuleiro'],
 8:['Caderno Pontilhado','Kit Canetas Coloridas','Agenda 2027','Post-its Neon']}
produtos=[]; pid=1
base={1:59,2:189,3:79,4:99,5:69,6:49,7:89,8:25}
for cat,ns in prod_names.items():
    for n in ns:
        preco=round(base[cat]*R.uniform(0.5,2.2),2)
        if n=='Teclado Mecânico': preco=459.90
        if n=='Smartwatch Fit': preco=899.00
        produtos.append((pid,n,cat,preco,R.choice([0,3,8,15,22,40,60,100]),0 if n in ('Halter 2kg','Agenda 2027') else 1)); pid+=1
status=['entregue']*7+['enviado','pago','cancelado','pendente']
pedidos=[]; itens=[]; pags=[]
for i in range(1,121):
    cli=R.randint(1,40)
    if cli in (12,29): cli=R.randint(1,11)  # clientes 12 e 29 nunca compraram
    data=rdate('2025-01-02','2026-12-15')
    st=R.choice(status)
    frete=R.choice([0.0,0.0,9.9,14.9,19.9,29.9])
    pedidos.append([i,cli,data,st,frete])
pedidos.sort(key=lambda p:p[2])
for idx,p in enumerate(pedidos): p[0]=idx+1
for p in pedidos:
    used=set()
    for _ in range(R.randint(1,4)):
        pr=R.choice(produtos)
        if pr[0] in used: continue
        used.add(pr[0])
        itens.append((p[0],pr[0],R.randint(1,3),pr[3]))
pidn=1
for p in pedidos:
    if p[3] in ('pendente',): continue
    tot=sum(it[2]*it[3] for it in itens if it[0]==p[0])+p[4]
    if p[3]=='cancelado' and R.random()<0.5: continue
    pags.append((pidn,p[0],R.choice(['pix','pix','cartão','cartão','boleto']),round(tot,2),p[2]+' '+'%02d:%02d:00'%(R.randint(8,22),R.randint(0,59)))); pidn+=1
DS['loja']={'title':'Loja Online','desc':'Clientes, produtos, pedidos, itens e pagamentos de um e-commerce.',
 'sql':"""CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT UNIQUE,
  cidade TEXT,
  estado TEXT,
  data_cadastro DATE
);
CREATE TABLE categorias (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);
CREATE TABLE produtos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  categoria_id INTEGER REFERENCES categorias(id),
  preco REAL NOT NULL CHECK (preco >= 0),
  estoque INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  data_pedido DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pendente','pago','enviado','entregue','cancelado')),
  frete REAL NOT NULL DEFAULT 0
);
CREATE TABLE itens_pedido (
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  produto_id INTEGER NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  preco_unit REAL NOT NULL,
  PRIMARY KEY (pedido_id, produto_id)
);
CREATE TABLE pagamentos (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
  metodo TEXT NOT NULL,
  valor REAL NOT NULL,
  pago_em DATETIME
);
"""+'\n'.join([ins('clientes',['id','nome','email','cidade','estado','data_cadastro'],clientes),ins('categorias',['id','nome'],categorias),
  ins('produtos',['id','nome','categoria_id','preco','estoque','ativo'],produtos),ins('pedidos',['id','cliente_id','data_pedido','status','frete'],pedidos),
  ins('itens_pedido',['pedido_id','produto_id','quantidade','preco_unit'],itens),ins('pagamentos',['id','pedido_id','metodo','valor','pago_em'],pags)])}

# ---------------- rh ----------------
deps=[(1,'Diretoria','São Paulo'),(2,'Engenharia','São Paulo'),(3,'Dados','Remoto'),(4,'Vendas','Rio de Janeiro'),(5,'Marketing','São Paulo'),(6,'Financeiro','Curitiba'),(7,'Pesquisa',None)]
funcs=[
 (1,'Marina Duarte','CEO',1,None,42000,'2015-02-01'),
 (2,'Rafael Torres','CTO',2,1,35000,'2016-05-10'),
 (3,'Paula Viana','Diretora de Dados',3,1,30000,'2018-03-12'),
 (4,'Sérgio Campos','Diretor Comercial',4,1,28000,'2017-08-21'),
 (5,'Tatiane Melo','Gerente de Marketing',5,1,19000,'2019-01-07'),
 (6,'Otávio Freitas','Gerente Financeiro',6,1,21000,'2016-11-30'),
 (7,'Lucas Prado','Engenheiro Sênior',2,2,18500,'2018-06-04'),
 (8,'Bianca Reis','Engenheira Pleno',2,7,12800,'2020-09-14'),
 (9,'Caio Barros','Engenheiro Júnior',2,7,7200,'2023-02-01'),
 (10,'Débora Moura','Engenheira Pleno',2,7,13100,'2021-04-19'),
 (11,'Fábio Lopes','SRE',2,2,16000,'2019-10-01'),
 (12,'Giulia Pires','Cientista de Dados',3,3,15500,'2020-01-20'),
 (13,'Hugo Antunes','Analista de Dados',3,3,9800,'2022-03-03'),
 (14,'Ingrid Sales','Engenheira de Dados',3,3,14200,'2021-07-12'),
 (15,'Jonas Teixeira','Analista de Dados',3,12,8900,'2024-01-08'),
 (16,'Karen Batista','Executiva de Contas',4,4,11000,'2019-05-27'),
 (17,'Leandro Cunha','Executivo de Contas',4,4,10500,'2020-08-03'),
 (18,'Mônica Dias','SDR',4,16,5200,'2024-06-17'),
 (19,'Nelson Ramos','SDR',4,16,5000,'2025-02-10'),
 (20,'Priscila Fogaça','Designer',5,5,9500,'2021-11-22'),
 (21,'Quintino Braga','Analista de Marketing',5,5,7800,'2022-09-05'),
 (22,'Renata Okada','Analista Financeira',6,6,9200,'2020-02-17'),
 (23,'Samuel Vieira','Contador',6,6,10800,'2018-12-03'),
 (24,'Telma Rezende','Estagiária',3,13,2400,'2026-03-01'),
 (25,'Ulisses Neri','Estagiário',2,8,2400,'2026-03-01'),
]
funcionarios=[f+( slug(f[1].split()[0])+'.'+slug(f[1].split()[-1])+'@empresa.com' if f[0]!=19 else None,) for f in funcs]
projetos=[(1,'App Mobile',2,850000.0,'2025-01-10','2025-12-20'),(2,'Data Lake',3,620000.0,'2025-03-01',None),(3,'CRM Novo',4,300000.0,'2024-09-15','2025-06-30'),
 (4,'Site Institucional',5,120000.0,'2025-05-05','2025-08-30'),(5,'Migração para Nuvem',2,990000.0,'2024-02-01',None),(6,'Painel Financeiro',6,180000.0,'2025-10-01',None),(7,'Modelo de Churn',3,250000.0,'2026-01-15',None)]
aloc=[]
for f in funcs[6:]:
    for p in R.sample(projetos, R.randint(0,3)):
        aloc.append((f[0],p[0],R.choice([10,20,40,60,80,120,160])))
hist=[]
for f in funcs:
    y=int(f[6][:4]); s=f[5]
    vals=[]
    cur=s
    for yy in range(2026,y-1,-1):
        vals.append((f[0],'%d-03-01'%yy if yy>y else f[6],round(cur,2)))
        cur=cur/1.08
    hist+=sorted(vals,key=lambda v:v[1])
DS['rh']={'title':'Empresa (RH)','desc':'Funcionários, gerentes, departamentos, projetos e histórico salarial.',
 'sql':"""CREATE TABLE departamentos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  local TEXT
);
CREATE TABLE funcionarios (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  cargo TEXT NOT NULL,
  departamento_id INTEGER REFERENCES departamentos(id),
  gerente_id INTEGER REFERENCES funcionarios(id),
  salario REAL NOT NULL,
  data_admissao DATE NOT NULL,
  email TEXT
);
CREATE TABLE projetos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  departamento_id INTEGER REFERENCES departamentos(id),
  orcamento REAL,
  inicio DATE,
  fim DATE
);
CREATE TABLE alocacoes (
  funcionario_id INTEGER REFERENCES funcionarios(id),
  projeto_id INTEGER REFERENCES projetos(id),
  horas INTEGER,
  PRIMARY KEY (funcionario_id, projeto_id)
);
CREATE TABLE historico_salarios (
  funcionario_id INTEGER REFERENCES funcionarios(id),
  data DATE,
  salario REAL
);
"""+'\n'.join([ins('departamentos',['id','nome','local'],deps),ins('funcionarios',['id','nome','cargo','departamento_id','gerente_id','salario','data_admissao','email'],funcionarios),
 ins('projetos',['id','nome','departamento_id','orcamento','inicio','fim'],projetos),ins('alocacoes',['funcionario_id','projeto_id','horas'],aloc),ins('historico_salarios',['funcionario_id','data','salario'],hist)])}

# ---------------- streaming ----------------
paises=['Brasil','Brasil','Brasil','Portugal','Argentina','México','Chile']
planos=['básico','padrão','premium']
usuarios=[(i,nomes[(i*3)%len(nomes)]+' '+sobren[(i*5)%len(sobren)],R.choice(paises),R.choice(planos),rdate('2022-01-01','2026-09-30')) for i in range(1,31)]
titulos_l=[('O Gato de Botas Noir','filme','ação',2024,104),('Banco de Dados do Amor','filme','romance',2023,98),('Consulta Fatal','filme','suspense',2025,121),
 ('Joins Perigosos','série','suspense',2022,45),('A Tabela Perdida','série','aventura',2024,50),('Índice Secreto','filme','suspense',2021,110),('Café com Dados','série','comédia',2025,25),
 ('Sete Vidas','série','drama',2020,55),('Bigodes ao Vento','filme','comédia',2022,92),('Noite das Chaves Primárias','filme','terror',2023,99),('Planeta Felino','série','documentário',2021,48),
 ('Transação Interrompida','filme','ação',2026,115),('Normal Forma','filme','drama',2019,130),('O Último Commit','série','ficção científica',2026,52),('Ronrom','filme','animação',2024,85),
 ('Cidade dos Gatos','série','documentário',2023,40),('Rollback','filme','ficção científica',2025,124),('Agregados Anônimos','série','comédia',2024,30)]
titulos=[(i+1,)+t for i,t in enumerate(titulos_l)]
aval=[]; vis=[]; vid=1
for u in usuarios:
    for t in R.sample(titulos, R.randint(2,9)):
        if R.random()<0.8: aval.append((u[0],t[0],R.choice([1,2,3,3,4,4,4,5,5,5]),rdate('2025-01-01','2026-12-10')))
        for _ in range(R.randint(1,3)):
            vis.append((vid,u[0],t[0],rdate('2025-01-01','2026-12-10')+' %02d:%02d:00'%(R.randint(0,23),R.randint(0,59)),R.randint(5,t[5]))); vid+=1
vis.sort(key=lambda v:v[3]); vis=[(i+1,)+v[1:] for i,v in enumerate(vis)]
DS['streaming']={'title':'Streaming','desc':'Usuários, filmes e séries, avaliações e visualizações.',
 'sql':"""CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  pais TEXT,
  plano TEXT,
  criado_em DATE
);
CREATE TABLE titulos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  tipo TEXT CHECK (tipo IN ('filme','série')),
  genero TEXT,
  ano INTEGER,
  duracao_min INTEGER
);
CREATE TABLE avaliacoes (
  usuario_id INTEGER REFERENCES usuarios(id),
  titulo_id INTEGER REFERENCES titulos(id),
  nota INTEGER CHECK (nota BETWEEN 1 AND 5),
  data DATE,
  PRIMARY KEY (usuario_id, titulo_id)
);
CREATE TABLE visualizacoes (
  id INTEGER PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id),
  titulo_id INTEGER REFERENCES titulos(id),
  assistido_em DATETIME,
  minutos INTEGER
);
"""+'\n'.join([ins('usuarios',['id','nome','pais','plano','criado_em'],usuarios),ins('titulos',['id','titulo','tipo','genero','ano','duracao_min'],titulos),
 ins('avaliacoes',['usuario_id','titulo_id','nota','data'],aval),ins('visualizacoes',['id','usuario_id','titulo_id','assistido_em','minutos'],vis)])}

# ---------------- banco ----------------
contas=[(1,'Ana Souza','corrente',2500.00,'2020-01-10'),(2,'Bruno Lima','poupança',12000.00,'2019-06-01'),(3,'Carla Mendes','corrente',340.50,'2021-03-15'),
 (4,'Diego Rocha','corrente',0.00,'2022-08-20'),(5,'Elisa Ferreira','poupança',58000.00,'2018-02-28'),(6,'Felipe Alves','corrente',-150.00,'2023-05-05'),(7,'Gabriela Costa','investimento',150000.00,'2017-11-11'),(8,'Heitor Martins','corrente',890.00,'2024-01-02')]
tipos=['depósito','saque','transferência enviada','transferência recebida','pagamento','pix enviado','pix recebido']
trans=[]
for i in range(1,91):
    c=R.choice(contas); t=R.choice(tipos)
    v=round(R.choice([25,50,80,120,200,350,500,1200,3000])*R.uniform(0.8,1.2),2)
    trans.append((i,c[0],t,v,rdate('2026-07-01','2026-12-20')+' %02d:%02d:00'%(R.randint(6,23),R.randint(0,59)),t+' #'+str(i)))
trans.sort(key=lambda x:x[4]); trans=[(i+1,)+x[1:] for i,x in enumerate(trans)]
DS['banco']={'title':'Banco Digital','desc':'Contas e transações, ideal para treinar transações e consistência.',
 'sql':"""CREATE TABLE contas (
  id INTEGER PRIMARY KEY,
  titular TEXT NOT NULL,
  tipo TEXT NOT NULL,
  saldo REAL NOT NULL,
  aberta_em DATE
);
CREATE TABLE transacoes (
  id INTEGER PRIMARY KEY,
  conta_id INTEGER NOT NULL REFERENCES contas(id),
  tipo TEXT NOT NULL,
  valor REAL NOT NULL CHECK (valor > 0),
  data DATETIME NOT NULL,
  descricao TEXT
);
"""+'\n'.join([ins('contas',['id','titular','tipo','saldo','aberta_em'],contas),ins('transacoes',['id','conta_id','tipo','valor','data','descricao'],trans)])}

import os
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'www', 'js', 'datasets.js'),'w') as f:
    f.write('// Gerado por scripts/gen_datasets.py. Bancos de exemplo do Frida.\nwindow.FR = window.FR || {};\nFR.datasets = Object.assign(FR.datasets || {}, ')
    f.write(json.dumps(DS, ensure_ascii=False, indent=1))
    f.write(');\n')
for k,v in DS.items(): print(k, len(v['sql']))
