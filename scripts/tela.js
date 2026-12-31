// Mostra, em texto, o que a pessoa vê na tela para cada item: enunciado, tabelas do `show`, código, opções e se há "Ver tabelas".
// Uso: node scripts/tela.js ARQUIVO [filtro-de-id]
const path = require('path'), ROOT = path.join(__dirname, '..');
global.window = global; global.FR = {};
const initSqlJs = require('sql.js');
require(path.join(ROOT, 'app/www/js/datasets.js'));
require(path.join(ROOT, 'app/www/js/content/mystery.js'));
const file = path.resolve(process.argv[2]); const filt = process.argv[3] || '';
require(file);
(async () => {
  const SQL = await initSqlJs();
  const fresh = (db, setup) => { const d = new SQL.Database(); d.exec(FR.datasets[db].sql); if (setup) d.exec(setup); return d; };
  const names = db => { const n = []; (FR.datasets[db] ? FR.datasets[db].sql : '').replace(/CREATE\s+(?:TABLE|VIEW)\s+(?:IF NOT EXISTS\s+)?(\w+)/gi, (_, t) => n.push(t.toLowerCase())); return n; };
  const table = r => { if (!r) return '  (sem resultado)'; const rows = [r.columns].concat(r.values.slice(0, 12)); return rows.map(x => '  | ' + x.map(v => v === null ? 'NULL' : String(v)).join(' | ')).join('\n'); };
  const items = [];
  const push = (it, key, db) => items.push([key, Object.assign({ db }, it)]);
  (FR.units || []).forEach(u => u.lessons.forEach(l => l.items.forEach((it, i) => push(it, l.id + '#' + i, l.db))));
  Object.entries(FR.timed || {}).forEach(([lv, a]) => a.forEach((it, i) => push(it, 'timed' + lv + '#' + i)));
  (FR.daily || []).forEach((d, di) => (d.items || []).forEach((it, i) => push(it, 'daily' + di + '#' + i)));
  Object.entries(FR.dialects || {}).forEach(([k, dl]) => dl.levels.forEach((lv, li) => lv.items.forEach((it, i) => push(it, k + li + '#' + i))));
  (FR.tutorials || []).forEach(t => (t.quiz || []).forEach((it, i) => push(it, t.id + '#q' + i, t.db)));
  for (const [key, it] of items) {
    if (filt && !key.startsWith(filt)) continue;
    if (it.t === 'card') continue;
    console.log('\n=== ' + key + ' [' + it.t + '] db=' + (it.db || '-'));
    console.log('Q: ' + it.q);
    for (const spec of it.show || []) {
      const code = /^\w+$/.test(spec) ? 'SELECT * FROM ' + spec + ' LIMIT 6' : spec;
      try { const d = fresh(it.db, it.setup); const r = d.exec(code); console.log('TABELA (' + spec.slice(0, 60) + '):\n' + table(r[r.length - 1])); d.close(); } catch (e) { console.log('TABELA ERRO: ' + e.message); }
    }
    if (it.code) console.log('CODE:\n' + it.code.split('\n').map(x => '  ' + x).join('\n'));
    if (it.opts) it.opts.forEach((o, i) => console.log((i === it.a ? ' *' : '  ') + ' ' + o));
    if (it.t === 'fill') console.log('  aceitas: ' + JSON.stringify(it.a));
    if (it.tokens) console.log('  tokens: ' + it.tokens.join(' ¦ ') + (it.extra ? '   extra: ' + it.extra.join(' ¦ ') : ''));
    if (it.pairs) it.pairs.forEach(p => console.log('  ' + p[0] + ' → ' + p[1]));
    const txt = ((it.q || '') + ' ' + (it.opts || []).join(' ') + ' ' + (it.tokens || []).join(' ') + JSON.stringify(it.pairs || [])).toLowerCase();
    const peek = it.db && (it.show || it.code || it.t === 'predict' || it.t === 'query' || it.t === 'fill' || names(it.db).some(t => new RegExp('\\b' + t + '\\b').test(txt)));
    console.log('  [Ver tabelas: ' + (peek ? 'sim' : 'não') + ']');
    if (it.t === 'predict' && it.db && it.code) { try { const d = fresh(it.db, it.setup); const r = d.exec(it.code); console.log('  resultado real:\n' + table(r[r.length - 1])); d.close(); } catch (e) { console.log('  resultado real: ERRO ' + e.message); } }
  }
})();
