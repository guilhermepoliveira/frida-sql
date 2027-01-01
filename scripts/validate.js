#!/usr/bin/env node
// Valida o conteúdo do Frida: node scripts/validate.js [arquivos de conteúdo...]
// Sem argumentos, valida todos os arquivos em app/www/js/content/.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const initSqlJs = require('sql.js');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
function load(f) { vm.runInContext(fs.readFileSync(f, 'utf8') , ctx, { filename: f }); }
load(path.join(ROOT, 'app/www/js/datasets.js'));
let files = process.argv.slice(2);
if (!files.length) files = fs.readdirSync(path.join(ROOT, 'app/www/js/content')).filter(f => f.endsWith('.js')).map(f => path.join(ROOT, 'app/www/js/content', f));
for (const f of files) { try { load(path.resolve(f)); } catch (e) { console.error('ERRO ao carregar', f, e.message); process.exitCode = 1; } }
const FR = ctx.window.FR;
let errors = 0, warns = 0, count = 0;
const err = (where, msg) => { errors++; console.log('✗', where, '→', msg); };
const warn = (where, msg) => { warns++; console.log('⚠', where, '→', msg); };

initSqlJs().then(SQL => {
  const cache = {};
  // o corretor do app, para os itens com testes de comportamento (probes)
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'app/www/js/sqlcore.js'), 'utf8'), ctx, { filename: 'sqlcore.js' });
  const core = ctx.FridaSqlCore(SQL), dsMap = {};
  Object.keys(FR.datasets).forEach(k => { dsMap[k] = FR.datasets[k].sql; });
  core({ action: 'init', datasets: dsMap });
  function checkProbes(it, where) {
    if (it.check) return err(where, 'use probes ou check, não os dois');
    if (!Array.isArray(it.probes) || !it.probes.length) return err(where, 'probes deve ser lista de [rótulo, SQL]');
    const labels = new Set();
    for (const p of it.probes) {
      if (!Array.isArray(p) || p.length !== 2 || typeof p[0] !== 'string' || typeof p[1] !== 'string') return err(where, 'probe inválido: ' + JSON.stringify(p));
      if (labels.has(p[0])) err(where, 'rótulo de probe repetido: ' + p[0]); labels.add(p[0]);
    }
    const g = core({ action: 'grade', db: it.db, setup: it.setup, code: it.sol, sol: it.sol, probes: it.probes });
    if (g.error) return err(where, 'sol falhou: ' + g.error);
    g.expected.values.forEach(r => { if (/^erro: /.test(r[1])) err(where, 'probe "' + r[0] + '" deu ' + r[1]); });
    for (const a of it.alt || []) {
      const ga = core({ action: 'grade', db: it.db, setup: it.setup, code: a, sol: it.sol, probes: it.probes });
      if (!ga.ok) err(where, 'alt difere da sol: ' + (ga.error || ga.user.values.filter((r, i) => r[1] !== g.expected.values[i][1]).map(r => r[0] + ' = ' + r[1]).join('; ')));
    }
  }
  function freshDb(name, setup) {
    if (name && !FR.datasets[name]) throw new Error('dataset inexistente: ' + name);
    const db = new SQL.Database();
    if (name) db.exec(FR.datasets[name].sql);
    if (setup) db.exec(setup);
    return db;
  }
  function run(db, sql) { const r = db.exec(sql); return r.length ? r[r.length - 1] : { columns: [], values: [] }; }
  function norm(v) { if (typeof v === 'number') return Math.round(v * 100) / 100; if (v === null) return null; return String(v); }
  function same(a, b, ordered) {
    if (a.columns.length !== b.columns.length) return 'colunas: ' + a.columns.length + ' vs ' + b.columns.length;
    if (a.values.length !== b.values.length) return 'linhas: ' + a.values.length + ' vs ' + b.values.length;
    const A = a.values.map(r => JSON.stringify(r.map(norm))), B = b.values.map(r => JSON.stringify(r.map(norm)));
    if (!ordered) { A.sort(); B.sort(); }
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return 'linha ' + i + ' difere';
    return null;
  }
  function checkQueryItem(it, where) {
    if (!it.sol) return err(where, 'query sem sol');
    if (it.probes) return checkProbes(it, where);
    let db;
    try { db = freshDb(it.db, it.setup); } catch (e) { return err(where, e.message); }
    let res;
    try { res = run(db, it.sol); } catch (e) { return err(where, 'sol falhou: ' + e.message + ' | ' + it.sol); }
    if (it.check) { try { res = run(db, it.check); } catch (e) { return err(where, 'check falhou: ' + e.message); } }
    if (!res.values.length && !it.allowEmpty) warn(where, 'resultado vazio (use allowEmpty:true se for de propósito)');
    if (!it.check && /^\s*(insert|update|delete|create|drop|alter)/i.test(it.sol)) warn(where, 'DML/DDL sem check');
    const broken = it.starter || it.broken;
    if (broken && it.t !== 'query') {}
    if (it.broken) {
      try { const db2 = freshDb(it.db, it.setup); let r2 = run(db2, it.broken); if (it.check) r2 = run(db2, it.check); if (!same(r2, res, !!it.ordered)) warn(where, 'código quebrado dá o mesmo resultado da solução'); } catch (e) { /* erro é esperado */ }
    }
    if (it.alt) for (const a of it.alt) { try { const db3 = freshDb(it.db, it.setup); let r3 = run(db3, a); if (it.check) r3 = run(db3, it.check); const d = same(r3, res, !!it.ordered); if (d) err(where, 'alt difere da sol: ' + d); } catch (e) { err(where, 'alt falhou: ' + e.message); } }
    db.close();
  }
  function checkShow(it, where, dbDef) {
    if (!it.show) return;
    const db0 = it.db || dbDef;
    if (!Array.isArray(it.show) || !it.show.length) return err(where, 'show deve ser lista');
    if (!db0) return err(where, 'show sem banco');
    for (const spec of it.show) {
      const code = /^\w+$/.test(spec) ? 'SELECT * FROM ' + spec + ' LIMIT 6' : spec;
      try { const db = freshDb(db0, it.setup); run(db, code); db.close(); } catch (e) { err(where, 'show falhou (' + spec + '): ' + e.message); }
    }
  }
  function checkItem(it, where, dbDef) {
    count++;
    checkShow(it, where, dbDef);
    if (!it || !it.t) return err(where, 'item sem t');
    const need = (k) => { if (it[k] === undefined || it[k] === null || it[k] === '') err(where, 'faltando ' + k); };
    switch (it.t) {
      case 'card': need('title'); need('md'); break;
      case 'mc': case 'predict':
        need('q'); need('opts'); if (!Array.isArray(it.opts) || it.opts.length < 2) err(where, 'opts inválido');
        if (typeof it.a !== 'number' || it.a < 0 || it.a >= (it.opts || []).length) err(where, 'a fora do intervalo');
        if (new Set(it.opts || []).size !== (it.opts || []).length) err(where, 'opções repetidas');
        if (!it.exp) warn(where, 'sem exp');
        if (it.t === 'predict' && it.db && it.code) { try { const db = freshDb(it.db, it.setup); run(db, it.code); db.close(); } catch (e) { err(where, 'code falhou: ' + e.message); } }
        break;
      case 'fill': need('q'); need('code'); if (!Array.isArray(it.a) || !it.a.length) err(where, 'a deve ser array');
        if (it.code && (it.code.match(/___/g) || []).length !== 1) err(where, 'code deve ter exatamente um ___');
        if (!it.exp) warn(where, 'sem exp'); break;
      case 'order': need('q'); if (!Array.isArray(it.tokens) || it.tokens.length < 3) err(where, 'tokens inválido'); if (!it.exp) warn(where, 'sem exp'); break;
      case 'match': need('q'); if (!Array.isArray(it.pairs) || it.pairs.length < 3 || it.pairs.length > 5) err(where, 'pairs: 3 a 5 pares'); break;
      case 'query': need('q'); need('db'); checkQueryItem(it, where); if (!it.exp) warn(where, 'sem exp'); break;
      default: err(where, 'tipo desconhecido ' + it.t);
    }
  }
  const ids = new Set();
  const uid = (id, where) => { if (!id) return err(where, 'sem id'); if (ids.has(id)) err(where, 'id duplicado ' + id); ids.add(id); };
  (FR.units || []).forEach(u => { uid(u.id, u.id); if (!u.lessons || !u.lessons.length) err(u.id, 'sem lições');
    (u.lessons || []).forEach(l => { uid(l.id, l.id); if (!l.items || l.items.length < 5) warn(l.id, 'poucos itens'); (l.items || []).forEach((it, i) => checkItem(it, l.id + '#' + i, l.db)); }); });
  Object.entries(FR.timed || {}).forEach(([lv, arr]) => arr.forEach((it, i) => checkItem(it, 'timed' + lv + '#' + i)));
  (FR.daily || []).forEach((d, di) => { if (d.card) checkItem(Object.assign({ t: 'card' }, d.card), 'daily' + di + '.card'); (d.items || []).forEach((it, i) => checkItem(it, 'daily' + di + '#' + i)); });
  Object.entries(FR.dialects || {}).forEach(([k, dl]) => (dl.levels || []).forEach((lv, li) => (lv.items || []).forEach((it, i) => checkItem(it, 'dialect.' + k + '.' + li + '#' + i))));
  (FR.tutorials || []).forEach(tu => { uid(tu.id, tu.id); if (!tu.md) err(tu.id, 'sem md');
    const re = /```sql:([a-z_]+)\n([\s\S]*?)```/g; let m;
    while ((m = re.exec(tu.md || ''))) { try { const db = freshDb(m[1]); run(db, m[2]); db.close(); } catch (e) { err(tu.id, 'bloco sql:' + m[1] + ' falhou: ' + e.message); } }
    (tu.quiz || []).forEach((it, i) => checkItem(it, tu.id + '.quiz#' + i)); });
  (FR.interviews || []).forEach(it => { uid(it.id, it.id); checkItem(Object.assign({ t: 'query' }, it), it.id); });
  (FR.bugs || []).forEach(it => { uid(it.id, it.id); if (!it.broken) err(it.id, 'sem broken'); checkItem(Object.assign({ t: 'query' }, it), it.id); });
  if (FR.mystery) (FR.mystery.steps || []).forEach((s, i) => { if (s.t === 'answer') { if (!s.a || !s.a.length) err('mystery#' + i, 'answer sem a'); count++; } else checkItem(Object.assign({ t: 'query', db: FR.mystery.db }, s), 'mystery#' + i); });
  if (FR.project) { // mesmo setup acumulado de Content.build (main.js): cada item roda depois da referência de tudo o que vem antes
    const P = FR.project; let acc = '';
    if (!P.db || !FR.datasets[P.db]) err('project', 'db inexistente: ' + P.db);
    if (!P.intro || !P.ending) err('project', 'faltando intro ou ending');
    (P.stages || []).forEach((st, si) => {
      if (!st.title || !st.card) err('project.' + si, 'etapa sem title ou card');
      if (st.setup) acc += st.setup + '\n;\n';
      if (!st.items || !st.items.length) err('project.' + si, 'etapa sem itens');
      (st.items || []).forEach((it, i) => {
        if (it.setup) acc += it.setup + '\n;\n';
        checkItem(Object.assign({ db: P.db }, it, { setup: acc || undefined }), 'project.' + si + '#' + i, P.db);
        if (it.t === 'query' && it.sol) acc += it.sol + '\n;\n';
      });
    });
  }
  console.log(`\n${count} itens verificados: ${errors} erro(s), ${warns} aviso(s).`);
  if (errors) process.exitCode = 1;
});
