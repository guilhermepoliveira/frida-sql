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
    grade: function (o) { return call({ action: 'grade', db: o.db, setup: o.setup, code: o.code, sol: o.sol, check: o.check, ordered: o.ordered }); },
    schema: function (db, setup) { return call({ action: 'schema', db: db, setup: setup }); },
    labSchema: function () { return call({ action: 'schema', lab: true }); },
    preview: function (db, table, lab) { return call({ action: 'preview', db: db, table: table, lab: lab }); },
    labReset: function (db) { return call({ action: 'labReset', db: db }); },
    labRun: function (code, db) { return call({ action: 'labRun', code: code, db: db }, 8000); },
    labExport: function () { return call({ action: 'labExport' }); },
    labImport: function (bytes, db) { return call({ action: 'labImport', bytes: bytes, db: db }); }
  };
})();

/* Traduz mensagens de erro do SQLite para português. */
function traduzErro(msg) {
  if (!msg) return '';
  if (msg === 'interrompido') return 'A execução foi interrompida porque outra consulta travou o motor. Tente de novo.';
  if (msg === 'TIMEOUT') return 'A consulta demorou demais e foi interrompida. Será que tem uma recursão sem fim ou um JOIN sem condição?';
  var m, s = String(msg);
  var rules = [
    [/no such table: (\S+)/i, function (m) { return 'A tabela "' + m[1] + '" não existe. Confira o nome no esquema.'; }],
    [/no such column: (\S+)/i, function (m) { return 'A coluna "' + m[1] + '" não existe (ou não está disponível neste ponto da consulta).'; }],
    [/near "(.+?)": syntax error/i, function (m) { return 'Erro de sintaxe perto de "' + m[1] + '". Confira vírgulas, parênteses e a ordem das cláusulas.'; }],
    [/incomplete input/i, function () { return 'A consulta parece incompleta. Faltou fechar um parêntese, uma aspa ou terminar a cláusula?'; }],
    [/ambiguous column name: (\S+)/i, function (m) { return 'A coluna "' + m[1] + '" existe em mais de uma tabela. Use o prefixo, como tabela.' + m[1].split('.').pop() + '.'; }],
    [/misuse of aggregate( function)? (\S+)?/i, function () { return 'Uso indevido de função de agregação. Filtros sobre agregados vão no HAVING, não no WHERE.'; }],
    [/no such function: (\S+)/i, function (m) { return 'A função ' + m[1] + ' não existe no SQLite.'; }],
    [/UNIQUE constraint failed: (\S+)/i, function (m) { return 'Violação de UNIQUE: já existe uma linha com esse valor em ' + m[1] + '.'; }],
    [/NOT NULL constraint failed: (\S+)/i, function (m) { return 'A coluna ' + m[1] + ' não aceita NULL.'; }],
    [/CHECK constraint failed: (.+)/i, function (m) { return 'A regra CHECK foi violada: ' + m[1] + '.'; }],
    [/FOREIGN KEY constraint failed/i, function () { return 'Violação de chave estrangeira: o registro relacionado não existe (ou ainda está em uso).'; }],
    [/table (\S+) already exists/i, function (m) { return 'A tabela ' + m[1] + ' já existe.'; }],
    [/SELECTs to the left and right of (\S+) do not have the same number of result columns/i, function (m) { return 'As consultas dos dois lados do ' + m[1] + ' precisam ter o mesmo número de colunas.'; }],
    [/wrong number of arguments to function (\S+)/i, function (m) { return 'Número errado de argumentos na função ' + m[1] + '.'; }],
    [/(\d+) values for (\d+) columns/i, function (m) { return 'Você passou ' + m[1] + ' valores para ' + m[2] + ' colunas.'; }],
    [/cannot start a transaction within a transaction/i, function () { return 'Já existe uma transação aberta. Finalize com COMMIT ou ROLLBACK antes de abrir outra.'; }],
    [/cannot commit - no transaction is active/i, function () { return 'Não há transação aberta para o COMMIT.'; }],
    [/cannot rollback - no transaction is active/i, function () { return 'Não há transação aberta para o ROLLBACK.'; }],
    [/a GROUP BY clause is required before HAVING/i, function () { return 'HAVING precisa de GROUP BY nesta versão.'; }],
    [/1st ORDER BY term out of range/i, function () { return 'O número usado no ORDER BY é maior que a quantidade de colunas.'; }],
    [/datatype mismatch/i, function () { return 'Tipo de dado incompatível com a coluna (tabelas STRICT ou chave INTEGER PRIMARY KEY).'; }],
    [/circular reference: (\S+)/i, function (m) { return 'Referência circular em ' + m[1] + '.'; }],
    [/recursive reference in a subquery: (\S+)/i, function (m) { return 'A CTE recursiva ' + m[1] + ' só pode ser referenciada no FROM da parte recursiva.'; }]
  ];
  for (var i = 0; i < rules.length; i++) { m = s.match(rules[i][0]); if (m) return rules[i][1](m) + '  (SQLite: ' + s + ')'; }
  return s;
}
