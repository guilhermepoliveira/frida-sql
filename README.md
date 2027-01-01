<p align="center">
  <img src="app/www/img/frida-capa.png" width="200" alt="Frida, uma gata preta sentada">
</p>

<h1 align="center">Frida · SQL</h1>

<p align="center">
  App Android para aprender <b>SQL do zero até o nível de trabalho</b>, com a gata Frida como guia.<br>
  Funciona 100% offline: um SQLite de verdade roda dentro do app.
</p>

<p align="center">
  <a href="https://github.com/guilhermepoliveira/frida-sql/raw/main/apk/frida.apk"><b>⬇️ Baixar o APK (versão 2.0.1)</b></a>
</p>

<p align="center">
  <img src="docs/telas/01-trilha.png" width="200" alt="Trilha de lições">
  <img src="docs/telas/03-sql-de-verdade.png" width="200" alt="Exercício escrevendo SQL de verdade">
  <img src="docs/telas/07-simulador-postgres.png" width="200" alt="Simulador do PostgreSQL">
  <img src="docs/telas/09-caso-do-vaso.png" width="200" alt="Modo história O Caso do Vaso Quebrado">
</p>

## Sobre o projeto

O Frida nasceu da vontade de ter um app de estudo diário de SQL que fosse divertido como um jogo e sério como um curso: lições curtas, desafios contra o relógio, exercícios que rodam consultas de verdade e um caminho que termina em quem está pronto para trabalhar com bancos de dados.

A mascote é a Frida, a gata que eu divido com a Giovana, com seis expressões que reagem ao seu desempenho: **Inocente**, **Desconfiada**, **Ofendida**, **Caçadora**, **Faminta** e **Derretida**.

## O que tem dentro

| Modo | O que faz |
|---|---|
| **Trilha** | 17 unidades e 85 lições, do primeiro `SELECT` a funções de janela, CTEs recursivas, índices, transações, modelagem e boas práticas, terminando em teoria e motor do banco (álgebra relacional, páginas e B+trees, estatísticas e custo, log e recuperação). Cada unidade termina com um "Chefão". |
| **Contra o Tempo** | 7 níveis: fácil, meio fácil, quase médio, médio, meio difícil, difícil e **derrete cérebro**. 90 segundos, combos e recordes. |
| **Simulador de Bancos** | SQLite, PostgreSQL, MySQL, SQL Server e Oracle, cada um com 5 níveis num terminal no estilo do seu cliente (`psql`, `mysql`, `sqlcmd`, SQL\*Plus, `sqlite3`) e uma cola de sintaxe. |
| **Entrevistas de SQL** | 44 desafios no estilo de processos seletivos (top‑N por grupo, retenção, gaps and islands, mediana…), com dicas progressivas. |
| **Caça ao Bug** | 37 consultas com defeito para achar e consertar. |
| **Projeto final: Hotel de Gatos** | Um projeto aberto em 5 etapas: modelar o esquema, carregar uma planilha suja sem duplicar, responder perguntas de negócio, escolher índices e impedir reservas sobrepostas. A modelagem é corrigida por testes de comportamento, então projetos diferentes e corretos passam. Termina com um gabarito comentado. |
| **O Caso do Vaso Quebrado** | Modo história: investigue a casa com SQL e descubra quem quebrou o vaso. A Frida jura que já estava assim. |
| **Lição do Dia** e **Questões Rápidas** | Prática curta para manter o hábito. |
| **Revisão espaçada** | Seus erros voltam no momento certo (1, 3, 7, 16 e 35 dias). |
| **Laboratório** | Editor livre com 5 bancos de exemplo, esquema navegável, histórico e consultas salvas. |
| **Biblioteca** | 29 tutoriais completos com exemplos que rodam na hora. |
| **Teste de Nivelamento** | Descobre seu nível e destrava o que você já sabe. |

E mais: ofensiva diária, XP e níveis, petiscos (vidas), 26 conquistas, lembrete diário por notificação, tema escuro e backup do progresso.

**Em números:** cerca de 1.960 exercícios, 476 deles escrevendo SQL que é conferido rodando a consulta no motor do app.

<p align="center">
  <img src="docs/telas/02-licao-card.png" width="180" alt="Card de lição">
  <img src="docs/telas/04-acertou.png" width="180" alt="Feedback de acerto">
  <img src="docs/telas/06-contra-o-tempo.png" width="180" alt="Níveis do Contra o Tempo">
  <img src="docs/telas/08-laboratorio.png" width="180" alt="Laboratório">
  <img src="docs/telas/10-perfil.png" width="180" alt="Perfil com conquistas">
</p>

## Versões

- **2.0.1** · Última conferência antes do teste no celular: cerca de 1.450 frases que citam PostgreSQL, MySQL, SQL Server ou Oracle foram conferidas com a documentação oficial aberta (cerca de 300 páginas), e 46 ficaram mais exatas. Por exemplo: o UPSERT com `estoque + 10` sem prefixo dá erro no PostgreSQL, o MySQL e o SQL Server dão erro (e não param em silêncio) ao passar do limite de recursão, o CONCAT do Oracle aceita mais de dois argumentos desde o 23ai, e o RCSI vem ligado só no Azure SQL Database. Os 10 cards que passavam do tamanho para o celular foram enxugados sem perder ressalvas.
- **2.0** · Nova 17ª unidade, "SQL avançado: teoria e motor" (álgebra relacional e equivalências, páginas e B+trees, estatísticas e custo das junções, log, recuperação e grafo de precedência), e o Projeto final: Hotel de Gatos, corrigido por testes de comportamento. Os dois passaram por duas revisões independentes depois de escritos. Também uma super revisão do curso inteiro, afirmação por afirmação (cerca de 2.300 conferidas no motor, na documentação oficial ou na definição de livro): 27 imprecisões corrigidas, quase todas generalizações como "sempre" ou "todos os bancos".
- **1.12** · Mais duas revisões. A primeira respondeu às cegas, com as alternativas embaralhadas de verdade, tudo o que a 1.11 reescreveu: 1 explicação errada (o cifrão não exige aspas), 2 exercícios que aceitavam resposta sem o desempate ou sem um estado e 22 pistas pela forma. A segunda simulou 90 dias de uso com o relógio adiantado: uma lição começada antes da meia-noite e terminada depois não quebra mais a ofensiva, a Lição do Dia não troca no meio, as revisões vencem no dia certo (não na mesma hora), progresso salvo por versões antigas é migrado, e o lembrete do Android conta os sachês.
- **1.11** · Mais duas revisões. A primeira respondeu às cegas as cerca de 255 questões reescritas na 1.10: nenhum gabarito errado, e 39 ajustes de pistas e ambiguidades. A segunda conferiu a camada de ajuda: dicas que citavam o que a solução não usa, dicas que entregavam o código no primeiro degrau, o esqueleto automático da solução (agora mostra números, REFERENCES e molduras de janela) e as mensagens de erro e diagnóstico, que passaram a apontar a causa certa (palavra-chave digitada errado, agregação sem GROUP BY, aspa ou parêntese aberto) e a traduzir os erros que ainda saíam em inglês. Mais 105 alternativas certas que eram bem mais longas foram equilibradas.
- **1.10** · Mais duas revisões. A primeira conferiu o que a 1.9 mudou: 2 frases que perderam uma ressalva ao serem enxugadas e 2 ajustes de redação. A segunda olhou só as questões de múltipla escolha, lacuna, ordenar e ligar: cerca de 240 alternativas certas que se entregavam por serem mais longas ou detalhadas foram equilibradas, distratores de piada viraram plausíveis, 11 lacunas, blocos de ordenar e respostas do mistério passaram a aceitar respostas certas que recusavam, e comandos com crase no simulador voltaram a mostrar a crase. "Ver tabelas" agora mostra também as linhas que o exercício acrescenta.
- **1.9** · Mais duas revisões com ângulos novos. A primeira conferiu tudo o que a revisão acadêmica acrescentou: 8 afirmações corrigidas (o CAST do MySQL, ALL diante de NULL, molduras de janela, NO ACTION no MySQL, entre outras) e 14 cards enxugados para caber no celular. A segunda gerou 1.692 respostas erradas automaticamente e rodou cada uma no corretor: 13 exercícios que aceitavam um erro plausível (limite com > no lugar de >=, ROW_NUMBER com empate, meia correção num Caça-Bug) agora o recusam.
- **1.8** · Revisão acadêmica do curso inteiro: 31 correções de exatidão (BCNF, níveis de isolamento além da tabela ANSI, lógica de três valores e CHECK, JOINs como produto cartesiano filtrado, GROUP BY e dependência funcional, FULL JOIN simulado com UNION ALL, entre outras) e lacunas preenchidas: snapshot e desvio de escrita, teoria de chaves e fecho de atributos, otimizador e algoritmos de junção, decomposição sem perda e 4FN, subtotais (ROLLUP), ANY/ALL e divisão relacional, álgebra relacional, janelas com GROUPS e RANGE, chaves adiáveis.
- **1.7** · Revisão com foco no corretor: cerca de 45 exercícios aceitavam respostas erradas porque os dados coincidiam (filtro esquecido, RANK no lugar de DENSE_RANK, transação sem COMMIT) e agora as recusam; respostas certas que eram recusadas passaram a valer; lacunas que dependem de maiúsculas (\\dt, .tables, %m) são conferidas com exatidão; trilha lida como iniciante e repetições entre modos variadas.
- **1.6** · Mais uma revisão minuciosa: 44 cards que entregavam a resposta do exercício seguinte ganharam exemplos novos; exercícios que usavam algo ainda não ensinado foram ajustados; as consultas também passaram a mostrar a tabela na tela; colunas cortadas e textos longos ficaram legíveis em telas de 360 px.
- **1.5** · Revisão minuciosa de todas as questões: quem responde agora vê na própria tela as tabelas de que a pergunta depende (155 tabelas em 147 questões); cada questão foi respondida às cegas por um segundo revisor; alternativas com duas leituras, conferências injustas e enunciados ambíguos corrigidos.
- **1.4** · Revisão da didática: decoreba e itens que não ensinavam viraram prática (prever resultados, achar o erro, ler planos de execução, casos de borda com NULL, empates e divisão inteira), mantendo exercícios fáceis como respiro. Unidade 1 mão na massa; modelagem e transações com SQL de verdade; níveis do Contra o Tempo alinhados à trilha. Erros de SQL explicados em português, dicas em degraus antes da solução, revisão espaçada que volta no dia seguinte e XP ligado à prática.
- **1.3** · Quatro revisões completas: respostas válidas que eram recusadas, empates de arredondamento e um gabarito errado corrigidos; botões de confirmar (sair, recomeçar, apagar) voltaram a funcionar; Contra o Tempo não trava mais; lembrete no horário exato até o Android 12; progresso corrompido não trava mais a abertura; virada de dia, horário de verão e fuso corrigidos.
- **1.2** · Os donos da Frida são Guilherme e Giovana em todo o app; revisão de português, precisão técnica e enunciados em todo o conteúdo; plurais e textos dos lembretes.
- **1.1.1** · Arte da Frida recortada de novo, sem fundo nem halo.
- **1.1** · App Android de verdade: abertura própria, barras do sistema, botão voltar e lembretes diários de prática.
- **1.0** · Primeira versão.

## Instalar no Android

1. Baixe o [`frida.apk`](https://github.com/guilhermepoliveira/frida-sql/raw/main/apk/frida.apk) (fica na pasta `apk/` do repositório).
2. Abra o arquivo pelo app **Arquivos** e toque em **Instalar**. Se o Android pedir, permita instalar apps desta origem.
3. Se o Play Protect avisar que o app não veio da Play Store, toque em **Instalar mesmo assim**.

Requer Android 6.0 ou mais novo. Novas versões instalam por cima, sem perder o progresso.

## Como funciona

- **Motor SQL:** [sql.js](https://github.com/sql-js/sql.js) (SQLite 3.54 compilado para WebAssembly) roda num Web Worker, com limite de tempo para consultas que não terminam (por exemplo uma CTE recursiva sem fim).
- **Correção automática:** a consulta do aluno e a solução de referência rodam em cópias novas do banco; o app compara colunas e valores (e a ordem, quando o enunciado pede).
- **Interface:** HTML, CSS e JavaScript puros, sem framework, servidos de dentro do APK.
- **Android:** atividade em tela cheia com abertura própria, barras do sistema na cor de cada tela, botão voltar nativo, vibração e lembretes diários (`AlarmManager` + notificação, com o pedido de permissão do Android 13+).
- **Conteúdo:** escrito em português e conferido com a documentação oficial do SQLite, PostgreSQL, MySQL, SQL Server e Oracle.

## Estrutura

```
app/www/              o app (index.html, css, js)
  js/content/         lições, níveis, simulador, tutoriais, entrevistas, bugs e o mistério
  js/datasets.js      bancos de exemplo (gerados por scripts/gen_datasets.py)
android/              código Android (Java) e recursos
scripts/build-apk.sh  gera o APK sem Gradle
scripts/validate.js   roda cada solução no SQLite e confere o conteúdo
scripts/recorte.py    recorta a arte da Frida do fundo sem deixar halo
docs/                 telas e guia de escrita de conteúdo
apk/frida.apk         APK pronto para instalar
```

## Rodar e gerar

```bash
npm install            # instala o sql.js para os scripts
npm run validate       # confere ~1.800 exercícios no SQLite
npm run serve          # abre o app no navegador em http://127.0.0.1:8765
```

Para gerar o APK (Linux, pacotes do Android SDK do Ubuntu):

```bash
sudo apt install android-sdk-platform-23 android-sdk-build-tools apksigner zipalign dalvik-exchange
FRIDA_KEYSTORE=/caminho/da/sua/chave.jks FRIDA_KS_PASS=sua_senha VCODE=16 VNAME=2.0.1 scripts/build-apk.sh
```

A chave de assinatura não fica no repositório.

## Créditos

- Ideia, direção e arte da Frida: **Guilherme Oliveira**
- Motor: [SQLite](https://sqlite.org) (domínio público) e [sql.js](https://github.com/sql-js/sql.js) (MIT)
- Fontes: Bagel Fat One, Nunito e JetBrains Mono (SIL Open Font License)
