/* Motor SQL: SQLite (sql.js) num Web Worker com limite de tempo. */
var Engine = (function () {
  var worker = null, ready = null, seq = 0, pending = {}, wasmBuf = null, workerSrc = null, fallback = null, version = '';
  var TIMEOUT = 6000;

  function loadAssets() {
    return Promise.all([
      fetch('vendor/sql-wasm.js').then(function (r) { return r.text(); }),
      fetch('js/sqlcore.js').then(function (r) { return r.text(); }),
      fetch('vendor/sql-wasm.wasm').then(function (r) { return r.arrayBuffer(); })
    ]).then(function (a) { workerSrc = a[0] + '\n;\n' + a[1]; wasmBuf = a[2]; });
  }
  function datasetMap() {
    var m = {};
    Object.keys(FR.datasets || {}).forEach(function (k) { m[k] = FR.datasets[k].sql; });
    return m;
  }
  function spawn() {
    var url = URL.createObjectURL(new Blob([workerSrc], { type: 'application/javascript' }));
    worker = new Worker(url);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 5000);
    worker.onmessage = function (ev) {
      var p = pending[ev.data.id];
      if (!p) return;
      clearTimeout(p.timer);
      delete pending[ev.data.id];
      p.resolve(ev.data.result);
    };
    worker.onerror = function (e) { console.error('worker', e.message); };
    ready = post({ action: 'boot', wasm: wasmBuf.slice(0) }, 30000).then(function (b) {
      if (!b || b.error) return b || { error: 'boot' };
      return post({ action: 'init', datasets: datasetMap() }, 30000);
    }).then(function (r) { version = (r && r.version) || version; return r; });
    return ready;
  }
  function post(msg, timeout) {
    return new Promise(function (resolve) {
      var id = ++seq;
      msg.id = id;
      var p = { resolve: resolve };
      p.timer = setTimeout(function () {
        delete pending[id];
        // consulta travou: reinicia o worker
        try { worker.terminate(); } catch (e) { }
        Object.keys(pending).forEach(function (k) { clearTimeout(pending[k].timer); pending[k].resolve({ error: 'interrompido' }); delete pending[k]; });
        spawn();
        resolve({ error: 'TIMEOUT', timeout: true });
      }, timeout || TIMEOUT);
      pending[id] = p;
      worker.postMessage(msg);
    });
  }
  function boot() {
    return loadAssets().then(function () {
      var p;
      try { p = spawn(); } catch (e) { return bootFallback(); }
      return p.then(function (r) {
        if (r && !r.error) return r;
        // o SQLite não subiu no worker: roda na própria página (sem limite de tempo, mas funciona)
        try { worker.terminate(); } catch (e) { }
        Object.keys(pending).forEach(function (k) { clearTimeout(pending[k].timer); delete pending[k]; });
        return bootFallback();
      });
    }).catch(function (e) { console.error(e); return bootFallback(); });
  }
  function bootFallback() {
    return initSqlJs({ wasmBinary: wasmBuf, locateFile: function (f) { return 'vendor/' + f; } }).then(function (SQL) {
      fallback = FridaSqlCore(SQL);
      var r = fallback({ action: 'init', datasets: datasetMap() });
      version = r.version;
      ready = Promise.resolve(r);
      return r;
    });
  }
  function call(msg, timeout) {
    if (fallback) return Promise.resolve(fallback(msg));
    return ready.then(function () { return post(msg, timeout); });
  }
  return {
    boot: boot,
    version: function () { return version; },
    run: function (o) { return call({ action: 'run', db: o.db, setup: o.setup, code: o.code }); },
    grade: function (o) { return call({ action: 'grade', db: o.db, setup: o.setup, code: o.code, sol: o.sol, check: o.check, probes: o.probes, ordered: o.ordered }); },
    schema: function (db, setup) { return call({ action: 'schema', db: db, setup: setup }); },
    labSchema: function () { return call({ action: 'schema', lab: true }); },
    preview: function (db, table, lab, setup) { return call({ action: 'preview', db: db, table: table, lab: lab, setup: setup }); },
    labReset: function (db) { return call({ action: 'labReset', db: db }); },
    labRun: function (code, db) { return call({ action: 'labRun', code: code, db: db }, 8000); },
    labExport: function () { return call({ action: 'labExport' }); },
    labImport: function (bytes, db) { return call({ action: 'labImport', bytes: bytes, db: db }); }
  };
})();

/* Traduz mensagens de erro do SQLite para português, com a causa provável. `code` (opcional) é o SQL de quem estuda. */
function traduzErro(msg, code) {
  if (!msg) return '';
  if (msg === 'interrompido') return 'A execução foi interrompida porque outra consulta travou o motor. Tente de novo.';
  if (msg === 'TIMEOUT') return 'A consulta demorou demais e foi interrompida. Será que tem uma recursão sem fim ou um JOIN sem condição?';
  var m, s = String(msg), src = String(code || '');
  var CURLY = /[\u2018\u2019\u201C\u201D]/;
  var CURLY_MSG = 'O SQL não entende aspas curvas (‘ ’ ou “ ”). Escreva o texto entre aspas simples retas: \'Frida\'.';
  var bare = src.replace(/'(?:[^']|'')*'/g, "''"); // SQL sem o conteúdo dos textos
  var opens = (bare.match(/\(/g) || []).length - (bare.match(/\)/g) || []).length;
  var oddQuote = (src.replace(/''/g, '').match(/'/g) || []).length % 2 === 1;
  var TYPO = { SELEC: 'SELECT', SLECT: 'SELECT', SELCT: 'SELECT', SELET: 'SELECT', SELECTE: 'SELECT', FORM: 'FROM', FRON: 'FROM', FRM: 'FROM', FROMM: 'FROM',
    WERE: 'WHERE', WHER: 'WHERE', WHRE: 'WHERE', WEHRE: 'WHERE', WHEREE: 'WHERE', GRUOP: 'GROUP', GROPU: 'GROUP', GRUP: 'GROUP', GORUP: 'GROUP',
    ODER: 'ORDER', ORDE: 'ORDER', ORDR: 'ORDER', OREDR: 'ORDER', HAVNG: 'HAVING', HAVIN: 'HAVING', HAVIG: 'HAVING', LIMT: 'LIMIT', LIMTI: 'LIMIT',
    JION: 'JOIN', JOIM: 'JOIN', DISTICT: 'DISTINCT', DISTINC: 'DISTINCT', DISTINTC: 'DISTINCT' };
  var typo = bare.match(new RegExp('\\b(' + Object.keys(TYPO).join('|') + ')\\b', 'i'));
  var KW = /^(AND|OR|NOT|BETWEEN|IN|IS|AS|BY|ON|USING|JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|FULL|NATURAL|CASE|WHEN|THEN|ELSE|END|DISTINCT|ALL|UNION|EXCEPT|INTERSECT|VALUES|SET|INTO|NULL|LIKE|GLOB|EXISTS|ASC|DESC|OFFSET|OVER|PARTITION|ROWS|RANGE|WITH|AS|TABLE|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|INDEX|VIEW|RETURNING|DEFAULT|PRIMARY|KEY|REFERENCES|CHECK|UNIQUE|CAST|FILTER|WINDOW|RECURSIVE|BEGIN|COMMIT|ROLLBACK)$/i;
  function shortTok(t) { t = String(t).replace(/^"([\s\S]+)"$/, '$1').replace(/\s+/g, ' ').trim(); return t.length > 30 ? t.slice(0, 30) + '…' : t; }
  function aliases() {
    var out = [], re = /\b(?:FROM|JOIN)\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?/gi, a;
    while ((a = re.exec(bare)) && out.length < 3) { var n = a[2] && !KW.test(a[2]) && !/^(WHERE|GROUP|ORDER|LIMIT|HAVING)$/i.test(a[2]) ? a[2] : a[1]; if (out.indexOf(n) < 0) out.push(n); }
    return out;
  }
  var FUNCS = {
    NOW: "No SQLite, a data e hora atuais vêm de datetime('now') ou date('now').", GETDATE: "No SQLite, use datetime('now') ou date('now').", CURDATE: "No SQLite, use date('now').",
    LEN: 'No SQLite, o tamanho de um texto é LENGTH(texto).', ISNULL: 'No SQLite, use IFNULL(valor, padrão) ou COALESCE(...).', NVL: 'No SQLite, use COALESCE(valor, padrão) ou IFNULL.',
    YEAR: "No SQLite, o ano sai com strftime('%Y', data).", MONTH: "No SQLite, o mês sai com strftime('%m', data).", DAY: "No SQLite, o dia sai com strftime('%d', data).",
    DATEDIFF: 'No SQLite, a diferença em dias é julianday(fim) - julianday(inicio).', DATE_FORMAT: "No SQLite, formate datas com strftime('%d/%m/%Y', data).", TO_CHAR: "No SQLite, formate datas com strftime(...).",
    STRING_AGG: "No SQLite, junte textos com group_concat(coluna, ', ').", LISTAGG: "No SQLite, junte textos com group_concat(coluna, ', ').", TOP: 'No SQLite, limite linhas com LIMIT no fim da consulta.'
  };
  var rules = [
    [/no such table: (\S+)/i, function (m) { return 'A tabela "' + m[1] + '" não existe. Confira a grafia no botão "Ver tabelas". Se é uma tabela que você criou, o CREATE TABLE precisa rodar antes, na mesma execução.'; }],
    [/no such column: (.+)$/i, function (m) {
      var c = m[1].trim();
      if (CURLY.test(c)) return CURLY_MSG;
      if (c.indexOf('.') > 0) return 'A coluna "' + c + '" não existe. Confira se o apelido "' + c.split('.')[0] + '" foi definido no FROM ou no JOIN e se a coluna é mesmo dessa tabela.';
      return 'A coluna "' + c + '" não existe nas tabelas do FROM. Confira a grafia no "Ver tabelas" e se ela é de outra tabela (que precisaria de um JOIN). Texto entre aspas simples (\'assim\') é valor, não coluna.';
    }],
    [/unrecognized token: ([\s\S]+)$/i, function (m) {
      if (CURLY.test(m[1]) || CURLY.test(src)) return CURLY_MSG;
      var t = shortTok(m[1]);
      if (t.charAt(0) === "'") return 'Tem uma aspa simples aberta e não fechada (começa em: ' + t + '). Feche o texto com outra aspa simples.';
      return 'Tem um símbolo que o SQL não reconhece: ' + t + '. Quase sempre é uma aspa aberta e não fechada.';
    }],
    [/near "([\s\S]+?)": syntax error/i, function (m) {
      m = [m[0], shortTok(m[1])];
      var w = m[1].toUpperCase(), pre = 'Erro de sintaxe perto de "' + m[1] + '". ';
      if (CURLY.test(m[1]) || CURLY.test(src)) return CURLY_MSG;
      if (typo) return pre + 'Parece que "' + typo[1] + '" está escrito errado: o certo é ' + TYPO[typo[1].toUpperCase()] + '.';
      if (/\bBETWEEN\s+[^\s;]+\s+OR\b/i.test(bare)) return pre + 'O BETWEEN usa AND entre os dois limites: BETWEEN 10 AND 20.';
      if (oddQuote) return pre + 'Tem uma aspa simples sem par: todo texto precisa abrir e fechar com aspa simples, como \'assim\'.';
      if (opens > 0) return pre + (opens === 1 ? 'Tem um parêntese aberto' : 'Tem ' + opens + ' parênteses abertos') + ' sem fechar: confira onde falta o ")".';
      if (opens < 0) return pre + 'Sobrou ' + (opens === -1 ? 'um ")"' : -opens + ' ")"') + ': confira os parênteses.';
      if (/\bTOP\s+\d/i.test(src)) return 'Erro de sintaxe perto de "' + m[1] + '". O SQLite não tem SELECT TOP n (isso é do SQL Server): use LIMIT n no fim da consulta.';
      var tip = { FROM: 'Sobrou uma vírgula antes do FROM, ou a lista de colunas ficou vazia?', WHERE: 'O WHERE vem logo depois do FROM/JOIN e antes de GROUP BY, ORDER BY e LIMIT.',
        GROUP: 'O GROUP BY vem depois do WHERE e antes do HAVING e do ORDER BY.', ORDER: 'O ORDER BY vem quase no fim, depois de GROUP BY/HAVING e antes do LIMIT.', HAVING: 'O HAVING vem logo depois do GROUP BY e filtra grupos. Para filtrar linhas (inclusive num UPDATE ou DELETE), use WHERE.',
        ',': 'Tem uma vírgula sobrando ou faltou algo entre duas vírgulas.', ')': 'Confira os parênteses: sobrou um ")" ou tem uma vírgula logo antes dele?', '(': 'Confira o que vem antes do "(": faltou uma vírgula entre duas colunas, ou o nome da função está escrito errado?', ';': 'A consulta terminou antes da hora: confira se a última condição ou lista está completa.', '.': 'Faltou uma vírgula entre duas colunas com apelido (como g.nome, g.raca)?',
        SELECT: 'Faltou o ";" entre dois comandos, ou um parêntese em volta da subconsulta?', ON: 'O ON só vem depois de um JOIN.', AND: 'Confira a condição antes do AND: faltou um valor ou um operador?', LIMIT: 'O LIMIT é a última cláusula da consulta.' }[w];
      if (!tip && KW.test(m[1])) tip = 'Confira o que vem antes dele: faltou um valor, uma vírgula ou um operador?';
      if (!tip && /^[A-Za-z_]\w*$/.test(m[1])) tip = 'Faltou uma vírgula ou um operador antes de "' + m[1] + '"? Se não, confira se alguma palavra-chave está escrita errada (SELEC, FORM, WERE).';
      return pre + (tip || 'Confira vírgulas, parênteses, aspas e a ordem das cláusulas (SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT).');
    }],
    [/incomplete input/i, function () { if (oddQuote) return 'A consulta ficou incompleta: tem uma aspa simples aberta e não fechada.'; if (opens > 0) return 'A consulta ficou incompleta: tem parêntese aberto sem fechar.'; return 'A consulta parece incompleta. Faltou fechar um parêntese ou uma aspa, ou terminar uma cláusula (um WHERE sem condição, por exemplo)?'; }],
    [/ambiguous column name: (\S+)/i, function (m) {
      var c = m[1].split('.').pop(), al = aliases();
      var ex = al.length > 1 ? al.map(function (a) { return a + '.' + c; }).join(' ou ') : 'apelido.' + c;
      return 'A coluna "' + c + '" existe em mais de uma das tabelas juntadas. Escreva de qual tabela ela vem, com o apelido na frente: ' + ex + '.';
    }],
    [/table (\S+) has no column named (\S+)/i, function (m) { return 'A tabela ' + m[1] + ' não tem a coluna "' + m[2] + '". Confira a grafia na lista de colunas do comando (e no "Ver tabelas").'; }],
    [/json_object\(\) labels must be TEXT/i, function () { return 'No json_object, cada chave precisa ser um texto entre aspas simples, como \'nome\'. Aspas duplas indicam nome de coluna.'; }],
    [/misuse of window function (\S+)/i, function (m) { return 'A função de janela ' + m[1] + ' não pode ir no WHERE, no GROUP BY nem no HAVING, porque é calculada depois deles. Calcule numa subconsulta ou CTE e filtre do lado de fora.'; }],
    [/misuse of aggregate( function)?:? ?(\S+)?/i, function () { return 'Função de agregação (COUNT, SUM, AVG…) num lugar proibido. O WHERE roda antes de agrupar, então filtros sobre agregados vão no HAVING. E não dá para pôr uma agregação dentro de outra direto (use uma subconsulta).'; }],
    [/aggregate functions are not allowed in the GROUP BY clause/i, function () { return 'O GROUP BY recebe as colunas que formam os grupos, não um COUNT/SUM. A agregação vai no SELECT (ou no HAVING).'; }],
    [/HAVING clause on a non-aggregate query/i, function () { return 'HAVING filtra grupos, então precisa de GROUP BY ou de uma agregação. Para filtrar linhas, use WHERE.'; }],
    [/no such function: (\S+)/i, function (m) { var f = m[1].toUpperCase(); return 'A função ' + m[1] + ' não existe no SQLite. ' + (FUNCS[f] || 'Cada banco tem suas funções: confira o nome ou veja a cola do SQLite no Simulador de Bancos.'); }],
    [/sub-select returns (\d+) columns - expected 1/i, function (m) { return 'A subconsulta devolve ' + m[1] + ' colunas, mas ali só cabe uma (como em IN (...) ou numa comparação com =). Deixe só a coluna que interessa no SELECT de dentro.'; }],
    [/row value misused/i, function () { return 'Uma lista entre parênteses, como (a, b), apareceu onde cabe um valor só. Confira os parênteses e as vírgulas.'; }],
    [/no tables specified/i, function () { return 'SELECT * precisa de um FROM dizendo de qual tabela.'; }],
    [/a JOIN clause is required before ON/i, function () { return 'O ON só aparece depois de um JOIN. Troque a vírgula entre as tabelas por JOIN.'; }],
    [/cannot join using column (\S+)/i, function (m) { return 'USING (' + m[1] + ') exige uma coluna com esse nome nas duas tabelas. Se os nomes são diferentes, use ON a.col = b.col.'; }],
    [/DISTINCT aggregates must have exactly one argument/i, function () { return 'COUNT(DISTINCT ...) aceita uma coluna só no SQLite.'; }],
    [/UNIQUE constraint failed: (\S+)/i, function (m) { return 'Violação de UNIQUE: já existe uma linha com esse valor em ' + m[1] + '.'; }],
    [/NOT NULL constraint failed: (\S+)/i, function (m) { return 'A coluna ' + m[1] + ' não aceita NULL: informe um valor para ela.'; }],
    [/CHECK constraint failed: (.+)/i, function (m) { return 'A regra CHECK foi violada: ' + m[1] + '.'; }],
    [/FOREIGN KEY constraint failed/i, function () { return 'Violação de chave estrangeira: o registro relacionado não existe (ou ainda está em uso).'; }],
    [/table (\S+) already exists/i, function (m) { return 'A tabela ' + m[1] + ' já existe. Use outro nome, ou CREATE TABLE IF NOT EXISTS.'; }],
    [/table (\S+) has (\d+) columns but (\d+) values were supplied/i, function (m) { return 'A tabela ' + m[1] + ' tem ' + m[2] + ' colunas, mas o INSERT passou ' + m[3] + (m[3] === '1' ? ' valor' : ' valores') + '. Liste as colunas: INSERT INTO ' + m[1] + ' (col1, col2) VALUES (...).'; }],
    [/cannot store (\S+) value in (\S+) column (\S+)/i, function (m) { return 'A tabela é STRICT: a coluna ' + m[3] + ' é ' + m[2] + ' e não aceita um valor do tipo ' + m[1] + '.'; }],
    [/SELECTs to the left and right of (.+?) do not have the same number of result columns/i, function (m) { return 'As consultas dos dois lados do ' + m[1] + ' precisam ter o mesmo número de colunas, na mesma ordem.'; }],
    [/wrong number of arguments to function (\S+)/i, function (m) { return 'Número errado de argumentos na função ' + m[1] + '. Confira as vírgulas dentro dos parênteses.'; }],
    [/(\d+) values for (\d+) columns/i, function (m) { return 'Você passou ' + m[1] + (m[1] === '1' ? ' valor' : ' valores') + ' para ' + m[2] + (m[2] === '1' ? ' coluna' : ' colunas') + '. Cada coluna listada recebe um valor, na mesma ordem.'; }],
    [/cannot start a transaction within a transaction/i, function () { return 'Já existe uma transação aberta. Finalize com COMMIT ou ROLLBACK antes de abrir outra.'; }],
    [/cannot commit - no transaction is active/i, function () { return 'Não há transação aberta para o COMMIT.'; }],
    [/cannot rollback - no transaction is active/i, function () { return 'Não há transação aberta para o ROLLBACK.'; }],
    [/a GROUP BY clause is required before HAVING/i, function () { return 'HAVING precisa de GROUP BY nesta versão.'; }],
    [/(\d+)\w* ORDER BY term out of range/i, function () { return 'O número usado no ORDER BY é maior que a quantidade de colunas do SELECT.'; }],
    [/(\d+)\w* GROUP BY term out of range/i, function () { return 'O número usado no GROUP BY é maior que a quantidade de colunas do SELECT.'; }],
    [/ORDER BY term does not match any column in the result set/i, function () { return 'Com UNION/INTERSECT/EXCEPT, o ORDER BY só pode usar colunas que aparecem no resultado (pelo nome ou apelido da primeira consulta).'; }],
    [/datatype mismatch/i, function () { return 'Tipo de dado incompatível com a coluna (tabelas STRICT ou chave INTEGER PRIMARY KEY).'; }],
    [/circular reference: (\S+)/i, function (m) { return 'Referência circular em ' + m[1] + '.'; }],
    [/recursive reference in a subquery: (\S+)/i, function (m) { return 'A CTE recursiva ' + m[1] + ' só pode ser referenciada no FROM da parte recursiva.'; }]
  ];
  for (var i = 0; i < rules.length; i++) { m = s.match(rules[i][0]); if (m) { var raw = s.replace(/\s+/g, ' '); return rules[i][1](m) + '  (SQLite: ' + (raw.length > 120 ? raw.slice(0, 120) + '…' : raw) + ')'; } }
  return s;
}
