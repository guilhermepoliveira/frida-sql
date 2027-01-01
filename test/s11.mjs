// Projeto final: joga todas as etapas com as soluções de referência, confere o progresso salvo, a conquista,
// as respostas erradas plausíveis (têm de ser recusadas), as alternativas (têm de passar) e a migração de estados antigos.
export default async ({ page, shot, sleep }) => {
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => { localStorage.setItem('frida.v1', JSON.stringify({ v: 1, onboarded: true, name: 'Gui', settings: { zen: true, sound: false, vibrate: false, dark: false } })); });
  await page.reload(); await sleep(2500);
  const out = { push: (x) => console.log(x) }; // imprime na hora, para um erro no meio não esconder o que já passou

  // 1) corretor real: solução, alternativas e erros plausíveis
  const g = await page.evaluate(async () => {
    const bad = [], stats = { sol: 0, alt: 0, wrong: 0 };
    const W = {
      'pf0#0': [`CREATE TABLE tutores (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE);
CREATE TABLE gatos (id INTEGER PRIMARY KEY, tutor_id INTEGER NOT NULL REFERENCES tutores(id), nome TEXT NOT NULL);`,
        `CREATE TABLE tutores (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE);
CREATE TABLE gatos (id INTEGER PRIMARY KEY, tutor_id INTEGER REFERENCES tutores(id), nome TEXT NOT NULL, UNIQUE (tutor_id, nome));`,
        `CREATE TABLE tutores (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE);
CREATE TABLE gatos (id INTEGER PRIMARY KEY, tutor_id INTEGER NOT NULL REFERENCES tutores(id) ON DELETE CASCADE, nome TEXT NOT NULL, UNIQUE (tutor_id, nome));`,
        `CREATE TABLE tutores (id INT PRIMARY KEY, nome TEXT NOT NULL, email TEXT NOT NULL UNIQUE);
CREATE TABLE gatos (id INT PRIMARY KEY, tutor_id INTEGER NOT NULL REFERENCES tutores(id), nome TEXT NOT NULL, UNIQUE (tutor_id, nome));`],
      'pf0#2': [`CREATE TABLE quartos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, diaria REAL NOT NULL CHECK (diaria > 0));
CREATE TABLE reservas (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, gato_id INTEGER NOT NULL REFERENCES gatos(id), quarto_id INTEGER NOT NULL REFERENCES quartos(id), entrada TEXT NOT NULL, saida TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmada' CHECK (status IN ('confirmada','cancelada')), CHECK (saida >= entrada));`,
        `CREATE TABLE quartos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, diaria REAL NOT NULL CHECK (diaria > 0));
CREATE TABLE reservas (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, gato_id INTEGER NOT NULL REFERENCES gatos(id), quarto_id INTEGER NOT NULL REFERENCES quartos(id), entrada TEXT NOT NULL, saida TEXT NOT NULL, status TEXT DEFAULT 'confirmada' CHECK (status IN ('confirmada','cancelada')), CHECK (saida > entrada));`,
        `CREATE TABLE quartos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, diaria REAL NOT NULL CHECK (diaria >= 0));
CREATE TABLE reservas (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, gato_id INTEGER NOT NULL REFERENCES gatos(id), quarto_id INTEGER NOT NULL REFERENCES quartos(id), entrada TEXT, saida TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmada' CHECK (status IN ('confirmada','cancelada')), CHECK (saida > entrada));`],
      'pf1#0': [`INSERT INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos;`,
        `INSERT INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos ON CONFLICT (nome) DO NOTHING;`,
        `INSERT OR REPLACE INTO quartos (nome, diaria) SELECT quarto, diaria FROM tabela_precos;`],
      'pf1#1': [`INSERT OR IGNORE INTO tutores (nome, email) SELECT DISTINCT tutor, email FROM planilha;`,
        `INSERT OR IGNORE INTO tutores (nome, email) SELECT DISTINCT tutor, lower(email) FROM planilha;`,
        `INSERT OR REPLACE INTO tutores (nome, email) SELECT DISTINCT tutor, lower(trim(email)) FROM planilha;`],
      'pf1#3': [`INSERT OR IGNORE INTO gatos (tutor_id, nome) SELECT DISTINCT t.id, p.gato FROM planilha p JOIN tutores t ON t.email = p.email;`,
        `INSERT INTO gatos (tutor_id, nome) SELECT DISTINCT t.id, p.gato FROM planilha p JOIN tutores t ON t.email = lower(trim(p.email));`],
      'pf1#4': [`INSERT OR IGNORE INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT p.codigo, g.id, q.id, substr(p.entrada,7,4)||'-'||substr(p.entrada,4,2)||'-'||substr(p.entrada,1,2), substr(p.saida,7,4)||'-'||substr(p.saida,4,2)||'-'||substr(p.saida,1,2), lower(trim(p.status)) FROM planilha p JOIN gatos g ON g.nome = p.gato JOIN quartos q ON q.nome = p.quarto;`,
        `INSERT OR IGNORE INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT p.codigo, g.id, q.id, substr(p.entrada,7,4)||'-'||substr(p.entrada,4,2)||'-'||substr(p.entrada,1,2), substr(p.saida,7,4)||'-'||substr(p.saida,4,2)||'-'||substr(p.saida,1,2), p.status FROM planilha p JOIN tutores t ON t.email = lower(trim(p.email)) JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato JOIN quartos q ON q.nome = p.quarto;`,
        `INSERT OR IGNORE INTO reservas (codigo, gato_id, quarto_id, entrada, saida, status) SELECT p.codigo, g.id, q.id, p.entrada, p.saida, lower(trim(p.status)) FROM planilha p JOIN tutores t ON t.email = lower(trim(p.email)) JOIN gatos g ON g.tutor_id = t.id AND g.nome = p.gato JOIN quartos q ON q.nome = p.quarto;`],
      'pf2#0': [`WITH RECURSIVE dias(dia) AS (SELECT '2027-01-04' UNION ALL SELECT date(dia,'+1 day') FROM dias WHERE dia < '2027-01-13') SELECT d.dia, COUNT(*), 4 - COUNT(*) FROM dias d LEFT JOIN reservas r ON r.status='confirmada' AND r.entrada <= d.dia AND r.saida > d.dia GROUP BY d.dia ORDER BY d.dia;`,
        `WITH RECURSIVE dias(dia) AS (SELECT '2027-01-04' UNION ALL SELECT date(dia,'+1 day') FROM dias WHERE dia < '2027-01-13') SELECT d.dia, COUNT(r.id), 4 - COUNT(r.id) FROM dias d LEFT JOIN reservas r ON r.status='confirmada' AND r.entrada <= d.dia AND r.saida >= d.dia GROUP BY d.dia ORDER BY d.dia;`,
        `WITH RECURSIVE dias(dia) AS (SELECT '2027-01-04' UNION ALL SELECT date(dia,'+1 day') FROM dias WHERE dia < '2027-01-13') SELECT d.dia, COUNT(r.id), 4 - COUNT(r.id) FROM dias d LEFT JOIN reservas r ON r.entrada <= d.dia AND r.saida > d.dia WHERE r.status = 'confirmada' GROUP BY d.dia ORDER BY d.dia;`],
      'pf2#1': [`SELECT strftime('%Y-%m', r.saida), COUNT(*), SUM(julianday(r.saida)-julianday(r.entrada)), SUM((julianday(r.saida)-julianday(r.entrada))*q.diaria) FROM reservas r JOIN quartos q ON q.id=r.quarto_id WHERE r.status='confirmada' GROUP BY 1 ORDER BY 1;`,
        `SELECT strftime('%Y-%m', r.entrada), COUNT(*), SUM(julianday(r.saida)-julianday(r.entrada)), SUM((julianday(r.saida)-julianday(r.entrada))*q.diaria) FROM reservas r JOIN quartos q ON q.id=r.quarto_id GROUP BY 1 ORDER BY 1;`],
      'pf2#2': [`SELECT RANK() OVER (ORDER BY SUM((julianday(r.saida)-julianday(r.entrada))*q.diaria) DESC), t.nome, SUM((julianday(r.saida)-julianday(r.entrada))*q.diaria) AS g FROM reservas r JOIN gatos gg ON gg.id=r.gato_id JOIN tutores t ON t.id=gg.tutor_id JOIN quartos q ON q.id=r.quarto_id WHERE r.status='confirmada' GROUP BY t.id ORDER BY g DESC, t.nome LIMIT 3;`,
        `WITH g AS (SELECT t.nome, SUM((julianday(r.saida)-julianday(r.entrada))*q.diaria) AS s FROM reservas r JOIN gatos gg ON gg.id=r.gato_id JOIN tutores t ON t.id=gg.tutor_id JOIN quartos q ON q.id=r.quarto_id WHERE r.status='confirmada' GROUP BY t.id), k AS (SELECT DENSE_RANK() OVER (ORDER BY s DESC) p, nome, s FROM g) SELECT * FROM k WHERE p <= 3 ORDER BY p, nome;`],
      'pf2#3': [`SELECT q.nome, a.codigo, b.codigo, max(a.entrada,b.entrada), min(a.saida,b.saida) FROM reservas a JOIN reservas b ON b.quarto_id=a.quarto_id AND a.codigo<b.codigo JOIN quartos q ON q.id=a.quarto_id WHERE a.status='confirmada' AND b.status='confirmada' AND a.entrada <= b.saida AND b.entrada <= a.saida ORDER BY 1;`,
        `SELECT q.nome, a.codigo, b.codigo, max(a.entrada,b.entrada), min(a.saida,b.saida) FROM reservas a JOIN reservas b ON b.quarto_id=a.quarto_id AND a.codigo<>b.codigo JOIN quartos q ON q.id=a.quarto_id WHERE a.status='confirmada' AND b.status='confirmada' AND a.entrada < b.saida AND b.entrada < a.saida ORDER BY 1;`],
      'pf3#0': [`CREATE INDEX i1 ON reservas (entrada, quarto_id); CREATE INDEX i2 ON reservas (gato_id);`,
        `CREATE INDEX i1 ON reservas (quarto_id, entrada); CREATE INDEX i2 ON reservas (gato_id); CREATE INDEX i3 ON tutores (email);`,
        `CREATE INDEX i1 ON reservas (quarto_id, gato_id);`],
      'pf4#0': [`INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT codigo, gato_id, quarto_id, entrada, saida FROM pedidos p WHERE NOT EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id = p.quarto_id AND r.entrada < p.saida AND p.entrada < r.saida);`,
        `INSERT INTO reservas (codigo, gato_id, quarto_id, entrada, saida) SELECT codigo, gato_id, quarto_id, entrada, saida FROM pedidos p WHERE NOT EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id = p.quarto_id AND r.status='confirmada' AND (p.entrada BETWEEN r.entrada AND date(r.saida,'-1 day') OR p.saida BETWEEN date(r.entrada,'+1 day') AND r.saida));`],
      'pf4#2': [`CREATE TRIGGER t BEFORE INSERT ON reservas BEGIN SELECT RAISE(ABORT,'x') WHERE EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id=NEW.quarto_id AND r.status='confirmada' AND r.entrada < NEW.saida AND NEW.entrada < r.saida); END;`,
        `CREATE TRIGGER t BEFORE INSERT ON reservas WHEN NEW.status='confirmada' BEGIN SELECT RAISE(ABORT,'x') WHERE EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id=NEW.quarto_id AND r.status='confirmada' AND ((NEW.entrada >= r.entrada AND NEW.entrada < r.saida) OR (NEW.saida > r.entrada AND NEW.saida <= r.saida))); END;`,
        `CREATE TRIGGER t BEFORE INSERT ON reservas WHEN NEW.status='confirmada' BEGIN SELECT RAISE(IGNORE) WHERE EXISTS (SELECT 1 FROM reservas r WHERE r.quarto_id=NEW.quarto_id AND r.status='confirmada' AND r.entrada < NEW.saida AND NEW.entrada < r.saida); END;`]
    };
    const gr = (it, code) => Engine.grade({ db: it.db, setup: it.setup, code, sol: it.sol, check: it.check, probes: it.probes, ordered: it.ordered });
    for (const [k, it] of Object.entries(Content.index)) {
      if (!k.startsWith('pf') || it.t !== 'query') continue;
      stats.sol++; const s = await gr(it, it.sol); if (!s.ok) bad.push(k + ' sol ' + (s.error || s.reason));
      for (const a of it.alt || []) { stats.alt++; const r = await gr(it, a); if (!r.ok) bad.push(k + ' alt ' + (r.error || r.reason)); }
      if (!W[k]) bad.push(k + ' sem respostas erradas no teste');
      for (const w of W[k] || []) { stats.wrong++; const r = await gr(it, w); if (r.ok) bad.push(k + ' ACEITOU ERRADA: ' + w.slice(0, 80)); }
    }
    return { bad, stats };
  });
  out.push('grader ' + JSON.stringify(g));

  // 2) telas
  await page.evaluate(() => App.tab('treinar')); await sleep(400);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.mode')].find(x => /Projeto final/.test(x.textContent)); b.scrollIntoView({ block: 'center' }); });
  await shot('p1-treinar');
  await page.evaluate(() => [...document.querySelectorAll('.mode')].find(x => /Projeto final/.test(x.textContent)).click()); await sleep(500);
  await shot('p2-projeto-novo');

  const answerAll = async () => {
    for (let k = 0; k < 80; k++) {
      if (await page.$('.summary')) return 'ok';
      const t = await page.evaluate(async () => {
        const c = window.__fridaCur; const q = (s) => document.querySelector(s);
        if (document.querySelector('.sheet-bg.show .fb-btns .btn.primary')) { document.querySelector('.sheet-bg.show .fb-btns .btn.primary').click(); return 'fb'; }
        if (!c) return 'none';
        if (c.t === 'card') { q('.p-foot .btn.primary').click(); return 'card'; }
        if (c.t === 'mc' || c.t === 'predict') [...document.querySelectorAll('.opt')].find(b => b._i === c.a).click();
        if (c.t === 'query') { const ta = q('textarea.ed-ta'); ta.value = c.sol; ta.dispatchEvent(new Event('input')); }
        q('.p-foot .btn.primary').click(); return c.t;
      });
      await sleep(t === 'query' ? 450 : 180);
      const wrong = await page.$('.fb.bad'); if (wrong) return 'WRONG at ' + (await page.evaluate(() => window.__fridaCur._key));
    }
    return 'timeout';
  };
  const n = await page.evaluate(() => FR.project.stages.length);
  for (let si = 0; si < n; si++) {
    await page.evaluate(() => document.querySelector('.s-project .btn.primary').click()); await sleep(500);
    if (si === 0) {
      // erro de propósito no primeiro item, para ver o retorno dos testes
      await page.evaluate(() => document.querySelector('.p-foot .btn.primary').click()); await sleep(300); // card da etapa
      await page.evaluate(() => { const ta = document.querySelector('textarea.ed-ta'); ta.value = "CREATE TABLE tutores (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT UNIQUE);\nCREATE TABLE gatos (id INTEGER PRIMARY KEY, tutor_id INTEGER REFERENCES tutores(id), nome TEXT NOT NULL, UNIQUE (tutor_id, nome));"; ta.dispatchEvent(new Event('input')); });
      await shot('p3-modelagem');
      await page.evaluate(() => document.querySelector('.p-foot .btn.primary').click()); await sleep(700);
      out.push('reason: ' + await page.evaluate(() => (document.querySelector('.fb-reason') || {}).textContent));
      await shot('p4-testes-falharam');
      await page.evaluate(() => [...document.querySelectorAll('.fb-btns .btn')].find(b => /Tentar de novo/.test(b.textContent)).click()); await sleep(300);
      await page.evaluate(() => { const o = document.querySelector('.q-out'); if (o) o.scrollIntoView({ block: 'start' }); });
      await shot('p5-tabela-testes');
      out.push('step depois do erro: ' + await page.evaluate(() => Store.s.project.step));
    }
    if (si === 1) await shot('p6a-card-carga');
    if (si === 2) {
      await page.evaluate(() => document.querySelector('.p-foot .btn.primary').click()); await sleep(300);
      await shot('p6-consulta');
    }
    out.push('etapa ' + (si + 1) + ': ' + await answerAll() + ' step=' + await page.evaluate(() => Store.s.project.step));
    if (si === n - 1) { await shot('p7-fim'); }
    await page.evaluate(() => { while (App.pop()); }); await sleep(200);
    await page.evaluate(() => Screens.project()); await sleep(400);
    if (si === 1) await shot('p8-projeto-andamento');
  }
  const st = await page.evaluate(() => ({ p: Store.s.project, ach: !!Store.s.ach.project, total: FR.project.stages.reduce((a, s) => a + s.items.length, 0), lab: Object.keys(FR.datasets).includes('hotel') }));
  out.push('estado ' + JSON.stringify(st));
  await shot('p9-projeto-entregue');
  await page.evaluate(() => document.querySelector('.s-project .btn.primary').click()); await sleep(500);
  await shot('p10-gabarito');
  // refazer uma etapa concluída não mexe no progresso
  await page.evaluate(() => { while (App.pop()); }); await page.evaluate(() => Screens.project()); await sleep(300);
  await page.evaluate(() => document.querySelectorAll('.s-project .proj-stages .lvl')[3].click()); await sleep(400);
  out.push('refazer etapa 4: ' + await answerAll() + ' ' + JSON.stringify(await page.evaluate(() => Store.s.project)));
  await page.evaluate(() => { while (App.pop()); }); await sleep(200);

  // 3) estados antigos: sem project, com project estragado, e o meio de uma etapa
  const mig = [];
  for (const proj of [undefined, 'x', { step: 'abc', done: 1 }, { step: 7.6 }]) {
    await page.evaluate((proj) => { const o = { v: 1, onboarded: true, name: 'Gui', xp: 820, lessons: { u01l1: { done: 1, best: 3 } }, mystery: { step: 4, done: false, answers: {} }, stats: { q: 12 } }; if (proj !== undefined) o.project = proj; localStorage.setItem('frida.v1', JSON.stringify(o)); }, proj);
    await page.reload(); await sleep(1800);
    mig.push(await page.evaluate(() => JSON.stringify({ p: Store.s.project, xp: Store.s.xp, m: Store.s.mystery.step, l: Object.keys(Store.s.lessons).length })));
  }
  await page.evaluate(() => Screens.project()); await sleep(400);
  out.push('retomada: ' + await page.evaluate(() => document.querySelector('.s-project .btn.primary').textContent));
  await page.evaluate(() => document.querySelector('.s-project .btn.primary').click()); await sleep(400);
  out.push('primeiro item ao retomar: ' + await page.evaluate(() => { document.querySelector('.p-foot .btn.primary').click(); return new Promise(r => setTimeout(() => r(window.__fridaCur._key + ' ' + window.__fridaCur.t), 300)); }));
  out.push('migração ' + mig.join(' | '));
};
