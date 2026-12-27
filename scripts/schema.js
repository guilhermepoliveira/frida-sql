#!/usr/bin/env node
// Mostra o esquema, contagem de linhas e algumas linhas de cada banco: node scripts/schema.js [banco]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const initSqlJs = require('sql.js');
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'app/www/js/datasets.js'), 'utf8'), ctx);
for (const f of process.argv.slice(3)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const DS = ctx.window.FR.datasets; const only = process.argv[2];
initSqlJs().then(SQL => { for (const [k, d] of Object.entries(DS)) { if (only && only !== k && only !== 'all') continue;
  const db = new SQL.Database(); db.exec(d.sql); console.log('\n=== ' + k + ' — ' + d.title + ' ===');
  const ts = db.exec("select name, sql from sqlite_master where type='table'")[0].values;
  for (const [t, s] of ts) { const n = db.exec('select count(*) from ' + t)[0].values[0][0]; console.log(s + ';  -- ' + n + ' linhas');
    const r = db.exec('select * from ' + t + ' limit 3')[0]; if (r) r.values.forEach(v => console.log('   ', JSON.stringify(v))); } } });
