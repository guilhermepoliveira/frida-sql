/* Player de exercícios: usado por lições, Contra o Tempo, revisão, simulador, quizzes etc. */
var Player = (function () {

  function qText(it) { return h('div', { class: 'q', html: MD.inline(it.q || '').replace(/\n/g, '<br>') }); }
  function codeView(code, dark) { return h('div', { class: 'codeblock' + (dark ? ' dark' : '') }, h('pre', { html: MD.hlSQL(code) })); }
  function peekBtn(db, setup) {
    if (!db) return null;
    return h('button', { class: 'peek', onclick: function () { showSchemaSheet(db, setup); } }, icon('table'), ' Ver tabelas (' + db + ')');
  }

  /* ------- renderizadores de item ------- */
  var R = {};
  R.card = function (it, ctx) {
    var el = h('div', { class: 'ex ex-card' },
      it.title ? h('h2', { class: 'card-title', text: it.title }) : null,
      mdBlock(it.md || '', { tipMood: ctx.mood }));
    return { el: el, noCheck: true };
  };
  R.mc = R.predict = function (it, ctx) {
    var chosen = null, btns = [];
    var order = shuffle(it.opts.map(function (o, i) { return i; }));
    var api = {};
    var opts = h('div', { class: 'opts' }, order.map(function (i, n) {
      var b = h('button', { class: 'opt', onclick: function () {
        if (api.locked) return;
        btns.forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); chosen = i; Sound.tap();
        ctx.ready(true);
        if (ctx.instant) ctx.submit();
      } }, h('span', { class: 'opt-k', text: String.fromCharCode(65 + n) }), h('span', { class: 'opt-t', html: MD.inline(String(it.opts[i])) }));
      b._i = i; btns.push(b); return b;
    }));
    var el = h('div', { class: 'ex' }, h('div', { class: 'kind', text: it.t === 'predict' ? 'Qual é o resultado?' : 'Escolha a resposta' }),
      qText(it), it.code ? codeView(it.code, ctx.dark) : null, it.t === 'predict' || it.code ? peekBtn(it.db, it.setup) : null, opts);
    api.el = el;
    api.check = function () {
      api.locked = true;
      var ok = chosen === it.a;
      btns.forEach(function (b) { if (b._i === it.a) b.classList.add('right'); else if (b._i === chosen) b.classList.add('wrong'); });
      return Promise.resolve({ ok: ok, correctText: it.opts[it.a] });
    };
    return api;
  };
  R.fill = function (it, ctx) {
    var parts = it.code.split('___');
    var inp = h('input', { class: 'blank', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', size: Math.max(4, Math.min(22, String(it.a[0]).length + 2)),
      oninput: function () { ctx.ready(inp.value.trim().length > 0); },
      onkeydown: function (e) { if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); ctx.submit(); } } });
    var pre = h('pre', null);
    pre.appendChild(h('span', { html: MD.hlSQL(parts[0]) })); pre.appendChild(inp); pre.appendChild(h('span', { html: MD.hlSQL(parts[1] || '') }));
    var el = h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Complete a lacuna' }), qText(it), h('div', { class: 'codeblock fill' + (ctx.dark ? ' dark' : '') }, pre), peekBtn(it.db, it.setup),
      it.hint ? h('button', { class: 'hintbtn', onclick: function (e) { e.target.replaceWith(h('div', { class: 'hint', text: '💡 ' + it.hint })); } }, icon('bulb'), ' Dica') : null);
    setTimeout(function () { if (!ctx.timed) return; inp.focus(); }, 50);
    return {
      el: el, check: function () {
        inp.disabled = true;
        var v = normAnswer(inp.value);
        var ok = it.a.some(function (a) { return normAnswer(a) === v; });
        inp.classList.add(ok ? 'right' : 'wrong');
        return Promise.resolve({ ok: ok, correctText: it.a[0] });
      }
    };
  };
  R.order = function (it, ctx) {
    var pool = shuffle(it.tokens.concat(it.extra || []).map(function (t, i) { return { t: t, id: i }; }));
    var line = h('div', { class: 'ord-line' }), bank = h('div', { class: 'ord-bank' });
    var chosen = [];
    function draw() {
      clear(line); clear(bank);
      chosen.forEach(function (tok) { line.appendChild(h('button', { class: 'tok on', text: tok.t, onclick: function () { if (api.locked) return; chosen.splice(chosen.indexOf(tok), 1); Sound.tap(); draw(); } })); });
      pool.forEach(function (tok) {
        var used = chosen.indexOf(tok) >= 0;
        bank.appendChild(h('button', { class: 'tok' + (used ? ' used' : ''), text: tok.t, disabled: used, onclick: function () { if (api.locked) return; chosen.push(tok); Sound.tap(); draw(); } }));
      });
      if (!chosen.length) line.appendChild(h('span', { class: 'muted', text: 'Toque nos blocos na ordem certa' }));
      ctx.ready(chosen.length > 0);
    }
    var api = { el: h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Monte a consulta' }), qText(it), line, bank) };
    draw();
    api.check = function () {
      api.locked = true;
      var got = chosen.map(function (x) { return x.t; }).join(' ').replace(/\s+/g, ' ').trim();
      var want = it.tokens.join(' ').replace(/\s+/g, ' ').trim();
      var ok = normAnswer(got) === normAnswer(want);
      line.classList.add(ok ? 'right' : 'wrong');
      return Promise.resolve({ ok: ok, correctText: it.tokens.join(' ') });
    };
    return api;
  };
  R.match = function (it, ctx) {
    var left = it.pairs.map(function (p, i) { return { t: p[0], i: i }; });
    var right = shuffle(it.pairs.map(function (p, i) { return { t: p[1], i: i }; }));
    var selL = null, selR = null, mistakes = 0, done = 0, resolveFn = null;
    var bl = [], br = [];
    function tryPair() {
      if (!selL || !selR) return;
      if (selL._i === selR._i) {
        Sound.ok(); [selL, selR].forEach(function (b) { b.classList.remove('sel'); b.classList.add('matched'); b.disabled = true; });
        done++; selL = selR = null;
        if (done === it.pairs.length) { ctx.ready(true); ctx.submit(); }
      } else {
        mistakes++; Sound.bad();
        var a = selL, b = selR; a.classList.add('shake'); b.classList.add('shake');
        setTimeout(function () { a.classList.remove('shake', 'sel'); b.classList.remove('shake', 'sel'); }, 450);
        selL = selR = null;
      }
    }
    var colL = h('div', { class: 'mcol' }, left.map(function (x) { var b = h('button', { class: 'mitem', html: MD.inline(x.t), onclick: function () { bl.forEach(function (y) { y.classList.remove('sel'); }); b.classList.add('sel'); selL = b; tryPair(); } }); b._i = x.i; bl.push(b); return b; }));
    var colR = h('div', { class: 'mcol' }, right.map(function (x) { var b = h('button', { class: 'mitem', html: MD.inline(x.t), onclick: function () { br.forEach(function (y) { y.classList.remove('sel'); }); b.classList.add('sel'); selR = b; tryPair(); } }); b._i = x.i; br.push(b); return b; }));
    return {
      el: h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Ligue os pares' }), qText(it), h('div', { class: 'match' }, colL, colR)),
      check: function () { return Promise.resolve({ ok: mistakes === 0, soft: true, mistakes: mistakes }); },
      autoOnly: true
    };
  };
  R.query = function (it, ctx) {
    var out = h('div', { class: 'q-out' });
    var ed = sqlEditor({ value: it.starter || it.broken || '', db: it.db, setup: it.setup, dark: ctx.dark, onChange: function (v) { ctx.ready(v.trim().length > 0); }, onRun: run });
    function run() {
      clear(out).appendChild(h('div', { class: 'muted', text: 'Executando…' }));
      return Engine.run({ db: it.db, setup: it.setup, code: ed.value }).then(function (r) {
        clear(out);
        if (r.error) { out.appendChild(h('div', { class: 'err', text: traduzErro(r.error) })); return; }
        var list = r.results;
        if (!list.length) out.appendChild(h('div', { class: 'muted', text: 'Nada para mostrar.' }));
        list.slice(-3).forEach(function (x) { out.appendChild(resultTable(x, { max: 60 })); });
      });
    }
    var hints = [].concat(it.hints || (it.hint ? [it.hint] : []));
    var hintBox = h('div', { class: 'hints' }), hi = 0;
    var hintBtn = hints.length ? h('button', { class: 'hintbtn', onclick: function () {
      hintBox.appendChild(h('div', { class: 'hint', html: '💡 ' + MD.inline(hints[hi]) })); hi++; api.hintsUsed = hi;
      if (hi >= hints.length) hintBtn.remove(); else hintBtn.lastChild.textContent = ' Outra dica (' + (hints.length - hi) + ')';
    } }, icon('bulb'), h('span', { text: ' Dica' + (hints.length > 1 ? ' (' + hints.length + ')' : '') })) : null;
    var el = h('div', { class: 'ex ex-query' },
      h('div', { class: 'kind', text: it.broken ? 'Conserte a consulta' : 'Escreva a consulta' }), qText(it),
      h('div', { class: 'q-bar' }, peekBtn(it.db, it.setup), hintBtn),
      hintBox, ed.el,
      h('div', { class: 'q-actions' }, h('button', { class: 'btn small', onclick: run }, icon('play'), ' Executar')), out);
    var api = { el: el, editor: ed, hintsUsed: 0, query: true };
    api.check = function () {
      return Engine.grade({ db: it.db, setup: it.setup, code: ed.value, sol: it.sol, check: it.check, ordered: it.ordered }).then(function (g) {
        clear(out);
        if (g.shown && g.shown.length) g.shown.filter(function (x) { return x.columns.length; }).slice(-2).forEach(function (x) { out.appendChild(resultTable(x, { max: 60 })); });
        var reason = '';
        if (g.error) reason = traduzErro(g.error);
        else if (!g.ok) reason = ({
          cols: 'Seu resultado tem ' + pl(g.info && g.info.got, 'coluna', 'colunas') + '; o esperado tem ' + (g.info && g.info.want) + '.',
          rows: 'Seu resultado tem ' + pl(g.info && g.info.got, 'linha', 'linhas') + '; o esperado tem ' + (g.info && g.info.want) + '.',
          values: 'As dimensões batem, mas alguns valores estão diferentes do esperado.',
          order: 'Os valores estão certos, mas a ordem das linhas não é a pedida.',
          noresult: 'Sua consulta não devolveu uma tabela. Faltou um SELECT no final?',
          big: 'O resultado ficou grande demais. Confira as condições de JOIN e os filtros.'
        })[g.reason] || 'O resultado não confere.';
        return { ok: !!g.ok, reason: reason, expected: g.expected, query: true };
      });
    };
    setTimeout(function () { ctx.ready(ed.value.trim().length > 0); }, 0);
    return api;
  };

  /* ------- sessão ------- */
  function start(cfg) {
    var items = cfg.items.slice();
    var total = items.length;
    var idx = 0, correct = 0, answered = 0, wrongKeys = [], firstTry = {}, combo = 0, bestCombo = 0, score = 0, t0 = Date.now();
    var requeued = {};
    var timeLeft = cfg.timer ? cfg.timer.seconds : 0, timerId = null, ended = false, paused = false;
    var useHearts = cfg.hearts && !Store.s.settings.zen;
    var dark = cfg.skin === 'terminal';

    App.push('player', function (root, scr) {
      root.classList.add('player'); if (dark) root.classList.add('term'); if (cfg.cls) cfg.cls.split(' ').forEach(function (c) { root.classList.add(c); });
      var bar = h('div', { class: 'pbar-fill' });
      var petEl = h('div', { class: 'p-pets' });
      var timerEl = h('div', { class: 'p-timer' });
      var scoreEl = h('div', { class: 'p-score' });
      var head = h('div', { class: 'p-head' },
        h('button', { class: 'iconbtn', onclick: quit, html: ICON.close }),
        h('div', { class: 'pbar' }, bar),
        cfg.timer ? timerEl : (useHearts ? petEl : null));
      var sub = cfg.timer ? h('div', { class: 'p-sub' }, scoreEl, h('div', { class: 'p-combo' })) : (cfg.subtitle ? h('div', { class: 'p-sub', text: cfg.subtitle }) : null);
      var body = h('div', { class: 'p-body' });
      var checkBtn = h('button', { class: 'btn primary wide', text: 'Verificar', disabled: true, onclick: submit });
      var skipBtn = h('button', { class: 'btn ghost', text: 'Pular', onclick: skip });
      var foot = h('div', { class: 'p-foot' }, cfg.timer ? skipBtn : null, checkBtn);
      if (cfg.skin === 'terminal' && cfg.prompt) head.appendChild(h('div', { class: 'term-tag', style: { background: cfg.color || '#333' }, text: cfg.termName || '' }));
      root.appendChild(head); if (sub) root.appendChild(sub); root.appendChild(body); root.appendChild(foot);
      var cur = null, curItem = null, attempts = 0;

      function drawPets() { if (!useHearts) return; Store.refillPet(); clear(petEl).appendChild(icon('fish')); petEl.appendChild(h('b', { text: String(Store.s.pet.n) })); }
      drawPets();
      function progress() { bar.style.width = Math.min(100, (idx / Math.max(total, 1)) * 100) + '%'; }
      function ready(v) { checkBtn.disabled = !v; }
      var ctx = { ready: ready, submit: submit, dark: dark, mood: cfg.mood, instant: !!cfg.timer, timed: !!cfg.timer };

      function show() {
        if (ended) return;
        progress();
        if (idx >= items.length) return finish();
        curItem = items[idx]; attempts = 0; window.__fridaCur = curItem;
        clear(body);
        var r = (R[curItem.t] || R.card)(curItem, ctx);
        cur = r;
        var wrap = h('div', { class: 'ex-wrap' });
        if (dark && cfg.prompt) wrap.appendChild(h('div', { class: 'term-prompt', text: cfg.prompt + ' ' }));
        wrap.appendChild(r.el);
        body.appendChild(wrap);
        body.scrollTop = 0;
        checkBtn.style.display = r.autoOnly ? 'none' : '';
        if (r.noCheck) { checkBtn.textContent = 'Continuar'; checkBtn.disabled = false; }
        else { checkBtn.textContent = 'Verificar'; checkBtn.disabled = true; }
        if (cfg.timer && (curItem.t === 'mc' || curItem.t === 'predict')) checkBtn.style.display = 'none';
        if (r.el.querySelector('textarea.ed-ta') && !cfg.timer) { /* não abre o teclado sozinho */ }
      }
      var busy = false;
      function submit() {
        if (busy || ended) return;
        if (cur.noCheck) { idx++; show(); return; }
        busy = true; checkBtn.disabled = true;
        cur.check().then(function (res) {
          busy = false;
          attempts++;
          var key = curItem._key;
          var first = !(key in firstTry);
          if (first) firstTry[key] = res.ok;
          if (res.ok) {
            if (first || attempts > 1) { /* conta acerto se não usou solução */ }
            if (attempts === 1 && !requeued[key]) correct++;
            else if (requeued[key] || attempts > 1) correct += 0;
            combo++; bestCombo = Math.max(bestCombo, combo);
            if (cfg.timer) { score += Math.round((cfg.timer.points || 10) * (1 + Math.min(combo, 10) * 0.1)); timeLeft += cfg.timer.bonus || 0; }
            Sound.ok();
          } else {
            combo = 0;
            if (attempts === 1 && !requeued[key]) { wrongKeys.push(key); if (useHearts) { Store.losePet(); drawPets(); } }
            if (cfg.timer) timeLeft -= cfg.timer.penalty || 0;
            Sound.bad();
          }
          if (attempts === 1) { answered++; Store.s.stats.answered++; if (res.ok && !requeued[key]) Store.s.stats.correct++; }
          if (res.ok && curItem.t === 'query') Store.s.stats.queries++;
          if (key) Store.markItem(key, res.ok && attempts === 1);
          if (cfg.onItem) cfg.onItem(curItem, res, attempts);
          updateScore();
          if (cfg.timer) { flash(res); return; }
          feedback(res);
        });
      }
      function updateScore() { if (!cfg.timer) return; scoreEl.textContent = fmtNum(score) + ' pts'; var cb = root.querySelector('.p-combo'); if (cb) cb.textContent = combo >= 2 ? '🔥 x' + combo : ''; }
      function flash(res) {
        var f = h('div', { class: 'flash ' + (res.ok ? 'ok' : 'bad') }, res.ok ? '✓' : '✗', !res.ok && res.correctText !== undefined ? h('div', { class: 'flash-ans', html: 'Certo: ' + MD.inline(String(res.correctText)) }) : null);
        body.appendChild(f);
        setTimeout(function () { f.remove(); if (ended) return; idx++; if (idx >= items.length && cfg.refill) { items = items.concat(cfg.refill()); total = items.length; } show(); }, res.ok ? 450 : 1500);
      }
      function feedback(res) {
        var mood = res.ok ? pick(['cacadora', 'derretida', 'inocente']) : pick(['ofendida', 'desconfiada']);
        var title = res.ok ? (combo >= 4 && combo % 2 === 0 ? pick(FALAS.combo) : pick(FALAS.certo)) : pick(FALAS.errado);
        var box = h('div', { class: 'fb ' + (res.ok ? 'ok' : 'bad') });
        box.appendChild(h('div', { class: 'fb-top' }, fridaImg(mood, 'fb-img'), h('div', null, h('div', { class: 'fb-title', text: title }),
          !res.ok && res.reason ? h('div', { class: 'fb-reason', text: res.reason }) : null,
          !res.ok && !res.query && res.correctText !== undefined && !res.soft ? h('div', { class: 'fb-ans', html: 'Resposta: <b>' + MD.inline(String(res.correctText)) + '</b>' }) : null,
          res.soft && res.mistakes ? h('div', { class: 'fb-reason', text: pl(res.mistakes, 'tentativa errada', 'tentativas erradas') + ' até ligar tudo.' }) : null)));
        if (curItem.exp && (res.ok || !res.query || attempts >= 1)) {
          var expEl = h('div', { class: 'fb-exp', html: MD.inline(curItem.exp).replace(/\n/g, '<br>') });
          if (!res.ok && (res.query || res.retry)) { expEl.style.display = 'none'; box._exp = expEl; }
          box.appendChild(expEl);
        }
        var btns = h('div', { class: 'fb-btns' });
        if (!res.ok && (res.query || res.retry)) {
          if (res.expected) {
            var expBox = h('div', { class: 'fb-expected' });
            btns.appendChild(h('button', { class: 'btn ghost', text: 'Ver resultado esperado', onclick: function (e) { e.target.remove(); expBox.appendChild(h('div', { class: 'muted', text: 'Resultado esperado:' })); expBox.appendChild(resultTable(res.expected, { max: 30 })); } }));
            box.appendChild(expBox);
          }
          btns.appendChild(h('button', { class: 'btn', text: curItem.sol ? 'Ver solução' : 'Ver resposta', onclick: function () {
            fs.close();
            var solBox = sheet(h('div', null, h('h2', { text: curItem.sol ? 'Uma solução possível' : 'Resposta' }), curItem.sol ? codeView(curItem.sol) : h('p', { class: 'fb-ans', html: '<b>' + MD.esc(String((curItem.a || [''])[0])) + '</b>' }), curItem.exp ? h('div', { class: 'fb-exp', html: MD.inline(curItem.exp) }) : null,
              h('button', { class: 'btn primary wide', text: 'Entendi, continuar', onclick: function () { solBox.close(); } })), { onClose: function () { next(true); } });
          } }));
          btns.appendChild(h('button', { class: 'btn primary', text: 'Tentar de novo', onclick: function () { fs.close(); checkBtn.disabled = false; } }));
        } else {
          btns.appendChild(h('button', { class: 'btn primary wide', text: 'Continuar', onclick: function () { fs.close(); next(!res.ok); } }));
        }
        box.appendChild(btns);
        var fs = sheet(box, { cls: 'fb-sheet ' + (res.ok ? 'ok' : 'bad'), sticky: true });
        if (useHearts && Store.s.pet.n <= 0 && !res.ok) {
          setTimeout(function () { if (petsSheet) return; fs.close(); outOfPets(); }, 900);
        }
      }
      function next(requeue) {
        var it = items[idx];
        if (requeue && cfg.requeue && !requeued[it._key] && it.t !== 'card') { requeued[it._key] = 1; items.push(it); total = items.length; }
        idx++;
        if (useHearts && Store.s.pet.n <= 0) return outOfPets();
        show();
      }
      function skip() { if (cfg.timer) { combo = 0; timeLeft -= 2; idx++; show(); } }
      var petsSheet = null;
      function outOfPets() {
        if (petsSheet) return;
        ended = true;
        var s = petsSheet = sheet(h('div', { class: 'confirm' }, fridaImg('faminta', 'badge big'),
          h('h2', { text: 'Os petiscos acabaram!' }),
          h('p', { text: 'A Frida comeu todos. Eles voltam sozinhos com o tempo (1 a cada 25 minutos), ou você ganha petiscos acertando exercícios na Revisão.' }),
          h('button', { class: 'btn primary', text: 'Ir para a Revisão', onclick: function () { s.close(); App.pop(); Screens.review(); } }),
          h('button', { class: 'btn ghost', text: 'Sair da lição', onclick: function () { s.close(); App.pop(); } })), { sticky: true });
      }
      function quit() {
        if (ended || idx === 0) { stopTimer(); App.pop(); return; }
        paused = true;
        confirmBox('Sair agora?', cfg.quitText || 'O progresso desta sessão será perdido.', 'Sair', 'Continuar', 'ofendida').then(function (y) { paused = false; if (y) { stopTimer(); ended = true; App.pop(); } });
      }
      function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
      function startTimer() {
        var tick = function () {
          if (ended) return stopTimer();
          if (paused) return;
          timeLeft -= 0.25;
          var s = Math.max(0, Math.ceil(timeLeft));
          timerEl.textContent = '⏱ ' + s + 's';
          timerEl.classList.toggle('low', timeLeft <= 10);
          bar.style.width = Math.max(0, Math.min(100, timeLeft / cfg.timer.seconds * 100)) + '%';
          if (timeLeft <= 0) { stopTimer(); finish(); }
        };
        timerId = setInterval(tick, 250); tick();
      }
      function finish() {
        if (ended) return; ended = true; stopTimer();
        var ms = Date.now() - t0;
        var scored = Object.keys(firstTry).length;
        var res = { correct: correct, answered: answered, total: scored, wrong: wrongKeys, ms: ms, score: score, bestCombo: bestCombo };
        res.acc = answered ? correct / answered : 1;
        Store.s.stats.minutes += Math.round(ms / 60000);
        Store.s.stats.sessions++;
        var extra = cfg.onFinish ? cfg.onFinish(res) || {} : {};
        Store.save();
        var ach = Store.evalAch();
        summary(res, extra, ach);
      }
      function summary(res, extra, ach) {
        clear(body); foot.style.display = 'none'; head.style.visibility = 'hidden'; if (sub) sub.style.display = 'none';
        var pct = Math.round(res.acc * 100);
        var mood = extra.mood || (pct >= 90 ? 'derretida' : pct >= 60 ? 'cacadora' : 'ofendida');
        var stars = extra.stars;
        Sound.win();
        var el = h('div', { class: 'summary' },
          fridaImg(mood, 'badge huge pop'),
          h('h1', { text: extra.title || (pct >= 90 ? 'Que orgulho!' : pct >= 60 ? 'Mandou bem!' : 'Feito! Bora revisar?') }),
          extra.text ? h('p', { class: 'muted', text: extra.text }) : null,
          stars !== undefined ? h('div', { class: 'stars' }, [1, 2, 3].map(function (n) { return icon(n <= stars ? 'star' : 'starOff', 'big'); })) : null,
          h('div', { class: 'sum-grid' },
            cfg.timer ? statBox('Pontos', fmtNum(res.score), 'mustard') : null,
            statBox('XP', '+' + (extra.xp || 0), 'lavender'),
            statBox('Acertos', res.answered ? pct + '%' : '–', 'mint'),
            statBox(cfg.timer ? 'Melhor combo' : 'Tempo', cfg.timer ? 'x' + res.bestCombo : fmtTime(res.ms), 'pink')),
          extra.streakUp ? h('div', { class: 'streak-up' }, icon('fire', 'big'), h('div', null, h('b', { text: Store.s.streak.n + (Store.s.streak.n === 1 ? ' dia' : ' dias') + ' de ofensiva!' }), h('div', { class: 'muted', text: 'Volte amanhã para manter a sequência.' }))) : null,
          extra.note ? h('div', { class: 'note', text: extra.note }) : null,
          ach.length ? h('div', { class: 'ach-new' }, ach.map(function (a) { return h('div', { class: 'ach-row' }, fridaImg(a[3], 'mini'), h('div', null, h('b', { text: '🏅 ' + a[1] }), h('div', { class: 'muted', text: a[2] }))); })) : null,
          res.wrong.length && cfg.showReview !== false ? h('p', { class: 'muted small', text: (res.wrong.length === 1 ? '1 item foi' : res.wrong.length + ' itens foram') + ' para a sua Revisão.' }) : null,
          h('button', { class: 'btn primary wide', text: 'Continuar', onclick: function () { App.pop(); if (extra.then) extra.then(); } }),
          extra.again ? h('button', { class: 'btn ghost wide', text: 'Jogar de novo', onclick: function () { App.pop(); extra.again(); } }) : null);
        body.appendChild(el);
      }
      scr.onBack = function () { if (Overlay.stack.length) { var top = Overlay.stack[Overlay.stack.length - 1]; if (!top.noBack) top.close(); return true; } quit(); return true; };
      show();
      if (cfg.timer) startTimer();
      if (cfg.timer) updateScore();
    });
  }
  function statBox(label, val, color) { return h('div', { class: 'stat c-' + color }, h('div', { class: 'stat-v', text: val }), h('div', { class: 'stat-l', text: label })); }
  function fmtTime(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  return { start: start, R: R, statBox: statBox, fmtTime: fmtTime, codeView: codeView };
})();
