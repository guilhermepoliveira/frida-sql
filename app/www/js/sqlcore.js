/* Núcleo SQL do Frida: roda dentro de um Web Worker (ou na página, como reserva). */
function FridaSqlCore(SQL) {
  var datasets = {};
  var templates = {};
  var lab = null, labName = null;
  var DISPLAY_MAX = 300, GRADE_MAX = 20000;

  function template(name) {
    if (!name) return null;
    if (!templates[name]) {
      if (!datasets[name]) throw new Error('Banco de exemplo desconhecido: ' + name);
      var db = new SQL.Database();
      db.exec(datasets[name]);
      templates[name] = db.export();
      db.close();
    }
    return templates[name];
  }
  function fresh(name) { var t = template(name); return t ? new SQL.Database(t) : new SQL.Database(); }

  // sqlite3_changes() só muda com INSERT/UPDATE/DELETE; depois de BEGIN, CREATE etc. ele repetiria o número antigo.
  var DML = /^\s*(?:(?:--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)\s*)*(?:insert|update|delete|replace|with)\b/i;
  function changesOf(db, cols, sqlText) { return cols.length || !DML.test(sqlText) ? 0 : db.getRowsModified(); }
  var CELL_MAX = 10000;
  function shortRow(r) { return r.map(function (v) { return typeof v === 'string' && v.length > CELL_MAX ? v.slice(0, CELL_MAX) + '…' : v; }); }
  function execAll(db, code, max) {
    var out = [];
    if (!code || !code.trim()) return out;
    var it = db.iterateStatements(code);
    for (var stmt of it) {
      var cols = stmt.getColumnNames();
      var rows = [], total = 0, sqlText = '';
      try {
        while (stmt.step()) {
          total++;
          if (rows.length < max) rows.push(stmt.get());
        }
        try { sqlText = stmt.getSQL(); } catch (e) { }
      } finally { stmt.free(); } // um comando que falha não pode ficar aberto (atrapalharia o ROLLBACK TO dos testes)
      out.push({ columns: cols, values: rows, total: total, changes: changesOf(db, cols, sqlText), sql: sqlText });
    }
    return out;
  }
  /* Testes de comportamento (it.probes = [['rótulo', 'SQL'], ...]): cada um roda num SAVEPOINT, com as chaves estrangeiras
     ligadas, depois do código. Resultado: 'aceito' (rodou), 'recusado' (uma restrição ou um gatilho barrou), o primeiro
     valor devolvido (num SELECT) ou 'erro: ...' (tabela ou coluna que não existe, sintaxe). O que um teste grava fica para os seguintes. */
  var PROBE_BROKEN = /no such (table|column|function)|syntax error|has no column named|incomplete input|values were supplied|values for \d+ columns|unrecognized token|ambiguous column|no such savepoint/i;
  function runProbes(db, probes) {
    try { db.exec('PRAGMA foreign_keys = ON'); } catch (e) { }
    var rows = probes.map(function (p) {
      var out;
      try { db.exec('SAVEPOINT frida_teste'); } catch (e) { return [p[0], 'erro: ' + String(e.message || e)]; }
      try {
        var last = lastWithCols(execAll(db, p[1], 1));
        out = last.columns.length ? (last.values.length ? String(norm(last.values[0][0])) : '(nada)') : 'aceito';
        db.exec('RELEASE frida_teste');
      } catch (e) {
        var msg = String(e.message || e);
        try { db.exec('ROLLBACK TO frida_teste; RELEASE frida_teste'); } catch (e2) { }
        out = PROBE_BROKEN.test(msg) ? 'erro: ' + msg : 'recusado';
      }
      return [p[0], out];
    });
    return { columns: ['teste', 'resultado'], values: rows, total: rows.length };
  }
  function lastWithCols(list) {
    for (var i = list.length - 1; i >= 0; i--) if (list[i].columns.length) return list[i];
    return { columns: [], values: [], total: 0 };
  }
  function norm(v) {
    if (typeof v === 'number') return Math.round(v * 100) / 100;
    if (v === null || v === undefined) return null;
    if (v instanceof Uint8Array) return '[blob ' + v.length + ']';
    return String(v);
  }
  function compare(a, b, ordered) {
    if (a.total > GRADE_MAX || b.total > GRADE_MAX) return { ok: false, reason: 'big' };
    if (a.columns.length !== b.columns.length) return { ok: false, reason: 'cols', got: a.columns.length, want: b.columns.length };
    if (a.values.length !== b.values.length) return { ok: false, reason: 'rows', got: a.values.length, want: b.values.length };
    var A = a.values.map(function (r) { return JSON.stringify(r.map(norm)); });
    var B = b.values.map(function (r) { return JSON.stringify(r.map(norm)); });
    if (!ordered) {
      var sa = A.slice().sort(), sb = B.slice().sort();
      for (var i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return { ok: false, reason: 'values' };
      return { ok: true };
    }
    for (var j = 0; j < A.length; j++) if (A[j] !== B[j]) {
      var same = A.slice().sort().join('|') === B.slice().sort().join('|');
      return { ok: false, reason: same ? 'order' : 'values', row: j };
    }
    return { ok: true };
  }
  function cut(r) {
    return { columns: r.columns, values: r.values.slice(0, DISPLAY_MAX).map(shortRow), total: r.total, changes: r.changes || 0, sql: r.sql };
  }
  function schemaOf(db) {
    var tabs = [];
    var res = db.exec("SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name");
    if (!res.length) return tabs;
    res[0].values.forEach(function (r) {
      var name = r[0];
      var cols = [];
      var ci = db.exec("SELECT name, type, pk, \"notnull\" FROM pragma_table_info('" + name.replace(/'/g, "''") + "')");
      if (ci.length) cols = ci[0].values.map(function (c) { return { name: c[0], type: c[1], pk: c[2], notnull: c[3] }; });
      var fks = [];
      try {
        var fk = db.exec("SELECT \"from\", \"table\", \"to\" FROM pragma_foreign_key_list('" + name.replace(/'/g, "''") + "')");
        if (fk.length) fks = fk[0].values.map(function (f) { return { from: f[0], table: f[1], to: f[2] }; });
      } catch (e) { }
      var n = 0;
      try { n = db.exec('SELECT COUNT(*) FROM "' + name.replace(/"/g, '""') + '"')[0].values[0][0]; } catch (e) { }
      tabs.push({ name: name, kind: r[1], cols: cols, fks: fks, rows: n });
    });
    return tabs;
  }

  var actions = {
    init: function (m) { datasets = m.datasets || {}; templates = {}; return { ok: true, version: new SQL.Database().exec('select sqlite_version()')[0].values[0][0] }; },
    addDataset: function (m) { datasets[m.name] = m.sql; delete templates[m.name]; return { ok: true }; },
    run: function (m) {
      var db = fresh(m.db);
      try {
        if (m.setup) db.exec(m.setup);
        var t0 = Date.now();
        var list = execAll(db, m.code, DISPLAY_MAX);
        return { results: list.map(cut), ms: Date.now() - t0 };
      } catch (e) { return { error: String(e.message || e) }; }
      finally { db.close(); }
    },
    grade: function (m) {
      var exp, usr, err = null;
      var db = fresh(m.db);
      try {
        if (m.setup) db.exec(m.setup);
        var el = execAll(db, m.sol, GRADE_MAX + 1);
        exp = m.probes ? runProbes(db, m.probes) : m.check ? lastWithCols(execAll(db, m.check, GRADE_MAX + 1)) : lastWithCols(el);
      } catch (e) { return { error: 'Erro na solução de referência: ' + (e.message || e), internal: true }; }
      finally { db.close(); }
      var db2 = fresh(m.db), ul = [];
      try {
        if (m.setup) db2.exec(m.setup);
        ul = execAll(db2, m.code, GRADE_MAX + 1);
        usr = m.probes ? runProbes(db2, m.probes) : m.check ? lastWithCols(execAll(db2, m.check, GRADE_MAX + 1)) : lastWithCols(ul);
      } catch (e) { err = String(e.message || e); }
      finally { db2.close(); }
      if (err) return { ok: false, error: err, expected: cut(exp) };
      var c = compare(usr, exp, !!m.ordered || !!m.probes);
      if (!m.check && !m.probes && !usr.columns.length) c = { ok: false, reason: 'noresult' };
      return { ok: c.ok, reason: c.reason, info: c, user: cut(usr), shown: ul.map(cut), expected: cut(exp) };
    },
    schema: function (m) {
      if (m.lab) return { tables: lab ? schemaOf(lab) : [] };
      var db = fresh(m.db);
      try { if (m.setup) db.exec(m.setup); return { tables: schemaOf(db) }; } finally { db.close(); }
    },
    preview: function (m) {
      var db = m.lab && lab ? lab : fresh(m.db);
      try { if (db !== lab && m.setup) db.exec(m.setup); var r = execAll(db, 'SELECT * FROM "' + m.table.replace(/"/g, '""') + '" LIMIT ' + (m.limit || 50), 50); return { result: r[0] ? cut(r[0]) : null }; }
      catch (e) { return { error: String(e.message || e) }; }
      finally { if (db !== lab) db.close(); }
    },
    labReset: function (m) { if (lab) lab.close(); lab = fresh(m.db); labName = m.db || null; return { ok: true, db: labName }; },
    labRun: function (m) {
      if (!lab) { lab = fresh(m.db); labName = m.db || null; }
      var t0 = Date.now(), list = [];
      try {
        var it = lab.iterateStatements(m.code), idx = 0;
        for (var stmt of it) {
          var cols = stmt.getColumnNames(), rows = [], total = 0;
          while (stmt.step()) { total++; if (rows.length < DISPLAY_MAX) rows.push(shortRow(stmt.get())); }
          var s = ''; try { s = stmt.getSQL(); } catch (e) { }
          stmt.free();
          list.push({ columns: cols, values: rows, total: total, changes: changesOf(lab, cols, s), sql: s });
          idx++;
        }
        return { results: list, ms: Date.now() - t0 };
      } catch (e) { return { results: list, error: String(e.message || e), ms: Date.now() - t0 }; }
    },
    labExport: function () { return { bytes: lab ? lab.export() : null }; },
    labImport: function (m) { if (lab) lab.close(); lab = new SQL.Database(m.bytes); labName = m.db || 'salvo'; return { ok: true }; }
  };
  return function (m) {
    try { return actions[m.action](m); }
    catch (e) { return { error: String(e.message || e) }; }
  };
}
if (typeof self !== 'undefined' && typeof window === 'undefined') {
  var __handler = null, __queue = [];
  self.onmessage = function (ev) {
    var m = ev.data;
    if (m.action === 'boot') {
      initSqlJs({ wasmBinary: m.wasm }).then(function (SQL) {
        __handler = FridaSqlCore(SQL);
        self.postMessage({ id: m.id, result: { ok: true } });
        __queue.forEach(function (q) { self.postMessage({ id: q.id, result: __handler(q) }); });
        __queue = [];
      }, function (e) { self.postMessage({ id: m.id, result: { error: String(e) } }); });
      return;
    }
    if (!__handler) { __queue.push(m); return; }
    var r = __handler(m);
    self.postMessage({ id: m.id, result: r });
  };
}
