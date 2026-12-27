export default async ({ page, sleep }) => {
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.evaluate(() => { localStorage.setItem('frida.v1', JSON.stringify({ v: 1, onboarded: true, name: 'Gui', settings: { zen: true, sound: false, vibrate: false, dark: false } })); });
  await page.reload(); await sleep(2500);
  // 1) renderiza todos os itens fora do player
  const r = await page.evaluate(async () => {
    const bad = []; let n = 0;
    const ctx = { ready() {}, submit() {}, dark: false };
    for (const [k, it] of Object.entries(Content.index)) {
      try { const x = Player.R[it.t](it, ctx); if (!x.el) bad.push(k + ' sem el'); n++;
        if (it.t === 'mc' || it.t === 'predict') { if (x.el.querySelectorAll('.opt').length !== it.opts.length) bad.push(k + ' opts'); }
      } catch (e) { bad.push(k + ' ' + e.message); }
    }
    return { n, bad };
  });
  console.log('render', JSON.stringify(r).slice(0, 1500));
  // 2) joga uma lição de cada unidade + um nível de cada banco, acertando tudo
  const answerAll = async () => {
    for (let k = 0; k < 60; k++) {
      if (await page.$('.summary')) return 'ok';
      const t = await page.evaluate(async () => {
        const c = window.__fridaCur; const q = (s) => document.querySelector(s);
        if (document.querySelector('.fb-btns .btn.primary')) { document.querySelector('.fb-btns .btn.primary').click(); return 'fb'; }
        if (!c) return 'none';
        if (c.t === 'card') { q('.p-foot .btn.primary').click(); return 'card'; }
        if (c.t === 'mc' || c.t === 'predict') [...document.querySelectorAll('.opt')].find(b => b._i === c.a).click();
        if (c.t === 'fill') { const i = q('input.blank'); i.value = c.a[0]; i.dispatchEvent(new Event('input')); }
        if (c.t === 'order') { for (const t of c.tokens) { const b = [...document.querySelectorAll('.ord-bank .tok:not(.used)')].find(x => x.textContent === t); if (!b) return 'order-missing ' + t; b.click(); } }
        if (c.t === 'match') { for (let i = 0; i < c.pairs.length; i++) { [...document.querySelectorAll('.mcol')[0].children].find(b => b._i === i).click(); [...document.querySelectorAll('.mcol')[1].children].find(b => b._i === i).click(); } return 'match'; }
        if (c.t === 'query') { const ta = q('textarea.ed-ta'); ta.value = c.sol; ta.dispatchEvent(new Event('input')); }
        if (c.t === 'answer') { const i = q('.answer-in'); i.value = c.a[0]; i.dispatchEvent(new Event('input')); }
        q('.p-foot .btn.primary').click(); return c.t;
      });
      if (String(t).startsWith('order-missing')) return t;
      await sleep(t === 'query' ? 350 : 160);
      const wrong = await page.$('.fb.bad'); if (wrong) return 'WRONG at ' + (await page.evaluate(() => window.__fridaCur._key));
    }
    return 'timeout';
  };
  const out = [];
  const units = await page.evaluate(() => FR.units.map(u => u.lessons.map(l => l.id)));
  for (let ui = 0; ui < units.length; ui++) {
    const lid = units[ui][ui % units[ui].length];
    await page.evaluate((lid) => { Store.s.skipTo = 99; const l = Content.lessons.find(x => x.id === lid); Screens.__start = l; }, lid);
    await page.evaluate(() => { const l = Screens.__start; const sh = document.querySelectorAll('.node'); }, null);
    await page.evaluate((lid) => { const l = Content.lessons.find(x => x.id === lid); Player.start({ items: l._items, requeue: true, onFinish: () => ({ xp: 1 }) }); }, lid);
    await sleep(300);
    out.push(lid + ':' + await answerAll());
    await page.evaluate(() => { while (App.pop()); }); await sleep(150);
  }
  for (const k of ['sqlite', 'postgres', 'mysql', 'sqlserver', 'oracle']) {
    for (const li of [0, 4]) {
      await page.evaluate((a) => { const lv = FR.dialects[a[0]].levels[a[1]]; Player.start({ items: lv._items, skin: 'terminal', prompt: '>', onFinish: () => ({ xp: 1 }) }); }, [k, li]);
      await sleep(300); out.push(k + li + ':' + await answerAll()); await page.evaluate(() => { while (App.pop()); }); await sleep(150);
    }
  }
  // mistério inteiro
  await page.evaluate(() => { Screens.mystery(); }); await sleep(400);
  await page.evaluate(() => document.querySelector('.s-mystery .btn.primary').click()); await sleep(400);
  out.push('mystery:' + await answerAll());
  console.log(out.join('\n'));
  console.log('mystery state', JSON.stringify(await page.evaluate(() => Store.s.mystery)));
};
