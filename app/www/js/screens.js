/* Telas do app. */
var Screens = {};
(function () {
  var S = function () { return Store.s; };
  var UNIT_COLORS = ['pink', 'mustard', 'lavender', 'mint', 'orange', 'red'];
  var TIMED = [
    { n: 1, name: 'Fácil', mood: 'inocente', color: 'mint' },
    { n: 2, name: 'Meio fácil', mood: 'derretida', color: 'pink' },
    { n: 3, name: 'Quase médio', mood: 'desconfiada', color: 'mustard' },
    { n: 4, name: 'Médio', mood: 'cacadora', color: 'lavender' },
    { n: 5, name: 'Meio difícil', mood: 'ofendida', color: 'orange' },
    { n: 6, name: 'Difícil', mood: 'faminta', color: 'red' },
    { n: 7, name: 'Derrete cérebro', mood: 'derretida', color: 'black' }
  ];
  Screens.TIMED = TIMED;

  /* Até que unidade da trilha um item rápido exige ir (estimativa pelas palavras-chave do SQL). */
  var REQ = [[2, /DISTINCT/i], [3, /\bWHERE\b|\bLIKE\b|BETWEEN|\bIN\s*\(|IS (NOT )?NULL/i], [4, /ORDER BY|\bLIMIT\b|OFFSET/i],
    [5, /\b(UPPER|LOWER|SUBSTR|LENGTH|ROUND|COALESCE|IFNULL|NULLIF|strftime|date|datetime|CAST|REPLACE|TRIM|julianday|ABS|INSTR)\s*\(|\|\|/i],
    [6, /\b(COUNT|SUM|AVG|MIN|MAX|GROUP_CONCAT)\s*\(|GROUP BY|HAVING|CASE\s+WHEN/i], [7, /\bJOIN\b/i], [8, /\bUNION\b|INTERSECT|EXCEPT|EXISTS|\(\s*SELECT/i], [9, /\bWITH\b|RECURSIVE/i],
    [10, /OVER\s*\(|ROW_NUMBER|DENSE_RANK|\bRANK\b|\bLAG\b|\bLEAD\b|PARTITION BY|NTILE/i], [11, /\bINSERT\b|\bUPDATE\b|\bDELETE\b|RETURNING|ON CONFLICT|UPSERT/i],
    [12, /CREATE TABLE|ALTER TABLE|DROP TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|\bCHECK\b|\bDEFAULT\b|STRICT|\bUNIQUE\b|NOT NULL/i], [13, /normaliza|forma normal|\b\dFN\b|cardinalidade/i],
    [14, /\bINDEX\b|EXPLAIN|índice|plano de execução/i], [15, /\bBEGIN\b|\bCOMMIT\b|ROLLBACK|SAVEPOINT|transaç|\bACID\b|isolamento|deadlock/i]];
  function reqUnit(it) {
    if (it._req) return it._req;
    var txt = [it.q, it.code, (it.opts || []).join(' '), (it.tokens || []).join(' '), [].concat(it.a || []).join(' ')].join(' ');
    var u = 1; REQ.forEach(function (r) { if (r[1].test(txt)) u = Math.max(u, r[0]); });
    it._req = u; return u;
  }
  /** Unidade que cada nível do Contra o Tempo pressupõe: cobre 80% das perguntas do nível e nunca é menor que a do nível anterior. */
  var lvlReqCache = null;
  function timedAssumes(lv) {
    if (!lvlReqCache) {
      lvlReqCache = {}; var prev = 1;
      for (var n = 1; n <= 7; n++) {
        var r = ((FR.timed || {})[n] || []).map(reqUnit).sort(function (a, b) { return a - b; });
        var v = r.length ? r[Math.min(r.length - 1, Math.floor(r.length * 0.8))] : prev;
        prev = Math.max(prev, v); lvlReqCache[n] = prev;
      }
    }
    return lvlReqCache[lv] || 1;
  }
  /** Última unidade já estudada (todas as lições feitas, em sequência desde a 1) ou pulada por teste. */
  function coveredUnit() {
    var s = S(), n = s.skipTo || 0;
    (FR.units || []).forEach(function (u) { if (u.n === n + 1 && u.lessons.every(function (l) { return s.lessons[l.id]; })) n = u.n; });
    return n;
  }
  Screens.coveredUnit = coveredUnit; Screens.timedAssumes = timedAssumes;

  function topbar(title) {
    Store.refillPet();
    var s = S();
    var bar = h('div', { class: 'topbar' },
      title ? h('div', { class: 'tb-title', text: title }) : h('div', { class: 'tb-logo' }, h('img', { src: 'img/frida-inocente.png', alt: '' }), h('span', { text: 'Frida' })),
      h('div', { class: 'tb-stats' },
        h('button', { class: 'tb-stat', onclick: streakInfo }, icon('fire'), h('b', { text: String(s.streak.n) })),
        h('button', { class: 'tb-stat', onclick: xpInfo }, icon('gem'), h('b', { text: fmtNum(s.xp) })),
        s.settings.zen ? null : h('button', { class: 'tb-stat', onclick: petInfo }, icon('fish'), h('b', { text: String(s.pet.n) }))));
    return bar;
  }
  function streakInfo() {
    var s = S(), done = s.streak.last === Store.today();
    sheet(h('div', { class: 'confirm' }, fridaImg(done ? 'derretida' : 'faminta', 'badge big'),
      h('h2', { text: s.streak.n + (s.streak.n === 1 ? ' dia' : ' dias') + ' de ofensiva' }),
      h('p', { text: done ? 'Você já estudou hoje. A Frida está orgulhosa.' : 'Faça qualquer lição, rodada ou revisão hoje para manter a sequência.' }),
      h('p', { class: 'muted', text: 'Recorde: ' + pl(s.streak.best, 'dia', 'dias') + ' · Sachês de proteção: ' + s.streak.freezes + ' (você ganha um a cada 7 dias seguidos, até ter 2; cada sachê salva a ofensiva num dia em que você faltar).' })));
  }
  function xpInfo() {
    var lv = Store.level(), s = S();
    sheet(h('div', { class: 'confirm' }, fridaImg('cacadora', 'badge big'), h('h2', { text: lv.name }),
      h('p', { text: fmtNum(s.xp) + ' XP no total · ' + Store.xpToday() + ' XP hoje (meta: ' + s.goal + ')' }),
      lv.to ? h('p', { class: 'muted', text: 'Faltam ' + fmtNum(lv.to - s.xp) + ' XP para "' + lv.nextName + '".' }) : h('p', { text: 'Você chegou ao topo. Lendário.' })));
  }
  function petInfo() {
    var s = S(), ms = Store.petMsLeft();
    sheet(h('div', { class: 'confirm' }, fridaImg(s.pet.n ? 'inocente' : 'faminta', 'badge big'), h('h2', { text: s.pet.n + ' de ' + Store.PET_MAX + ' petiscos' }),
      h('p', { text: 'Cada erro nas lições custa um petisco (a Frida come). Eles voltam sozinhos, um a cada 25 minutos, e você ganha petiscos acertando na Revisão.' }),
      ms ? h('p', { class: 'muted', text: 'Próximo petisco em ' + Math.ceil(ms / 60000) + ' min.' }) : null,
      h('button', { class: 'btn primary', text: 'Revisar e ganhar petiscos', onclick: function () { Overlay.stack.slice().forEach(function (o) { o.close(); }); Screens.review(); } }),
      h('p', { class: 'muted small', text: 'Prefere sem petiscos? Ative o Modo zen no Perfil.' })));
  }
  function goalRing(val, goal) {
    var p = Math.min(1, val / Math.max(goal, 1)), r = 22, c = 2 * Math.PI * r;
    return h('div', { class: 'ring', html: '<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="' + r + '" stroke="var(--line)" stroke-width="6" fill="none"/><circle cx="27" cy="27" r="' + r + '" stroke="var(--orange)" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * p) + ' ' + c + '" transform="rotate(-90 27 27)"/></svg><span>' + Math.round(p * 100) + '%</span>' });
  }

  /* ================= TRILHA ================= */
  function lessonIndex(l) { return Content.lessons.indexOf(l); }
  function isUnlocked(l) {
    var i = lessonIndex(l);
    if (i <= 0) return true;
    if (S().lessons[l.id]) return true;
    if (l._unit.n <= S().skipTo) return true;
    var prev = Content.lessons[i - 1];
    // a lição anterior foi feita, ou é de uma unidade pulada por teste (então esta é a primeira da unidade seguinte)
    return !!S().lessons[prev.id] || prev._unit.n <= S().skipTo;
  }
  Screens.trilha = function (el, scr) {
    var s = S();
    el.appendChild(topbar());
    var dIdx = dailyIndex(), dDone = s.daily[Store.today()];
    var due = Store.dueKeys().length;
    var hero = h('div', { class: 'hero' },
      h('div', { class: 'hero-l' }, h('div', { class: 'hero-hi', text: saud() + (s.name ? ', ' + s.name : '') + '!' }),
        h('div', { class: 'hero-sub', text: Store.xpToday() >= s.goal ? 'Meta de hoje batida. Ronrom!' : 'Meta do dia: ' + Store.xpToday() + ' de ' + s.goal + ' XP' })),
      goalRing(Store.xpToday(), s.goal));
    el.appendChild(hero);
    var quick = h('div', { class: 'quickrow' });
    if (FR.daily && FR.daily.length) quick.appendChild(h('button', { class: 'qcard c-orange' + (dDone ? ' done' : ''), onclick: Screens.daily },
      fridaImg('faminta', 'qimg'), h('div', null, h('div', { class: 'qk', text: dDone ? 'Lição do Dia ✓' : 'Lição do Dia' }), h('div', { class: 'qt', text: FR.daily[dIdx].title }))));
    if (due) quick.appendChild(h('button', { class: 'qcard c-lavender', onclick: Screens.review }, fridaImg('ofendida', 'qimg'), h('div', null, h('div', { class: 'qk', text: 'Revisão' }), h('div', { class: 'qt', text: pl(due, 'item', 'itens') + ' para revisar' }))));
    el.appendChild(quick);

    var cur = Content.lessons.filter(function (l) { return !s.lessons[l.id] && isUnlocked(l); })[0];
    (FR.units || []).forEach(function (u, ui) {
      var doneN = u.lessons.filter(function (l) { return s.lessons[l.id]; }).length;
      var unitOpen = u.lessons.some(isUnlocked);
      var color = u.color || UNIT_COLORS[ui % UNIT_COLORS.length];
      var sec = h('section', { class: 'unit' });
      sec.appendChild(h('div', { class: 'unit-head c-' + color },
        h('img', { class: 'unit-mood', src: 'img/frida-' + moodKey(u.mood) + '.png', alt: '' }),
        h('div', { class: 'unit-txt' }, h('div', { class: 'unit-n', text: 'Unidade ' + u.n + ' · ' + doneN + '/' + u.lessons.length }), h('div', { class: 'unit-t', text: u.title }), h('div', { class: 'unit-d', text: u.desc }),
          !unitOpen ? h('button', { class: 'btn tiny', onclick: function () { skipTest(u); } }, icon('lock'), ' Pular para cá') : null)));
      var path = h('div', { class: 'path' });
      u.lessons.forEach(function (l, li) {
        var done = s.lessons[l.id], open = isUnlocked(l), isCur = cur === l;
        var off = [0, 52, 80, 52, 0, -52, -80, -52][li % 8];
        var node = h('div', { class: 'node-wrap' + (isCur ? ' has-flag' : ''), style: { transform: 'translateX(' + off + 'px)' } },
          isCur ? h('div', { class: 'node-flag', text: 'COMEÇAR' }) : null,
          h('button', { class: 'node c-' + color + (done ? ' done' : '') + (open ? '' : ' locked') + (isCur ? ' cur' : '') + (li === u.lessons.length - 1 ? ' boss' : ''), onclick: function () { lessonSheet(l, open); } },
            done ? icon(li === u.lessons.length - 1 ? 'star' : 'check') : open ? (li === u.lessons.length - 1 ? icon('star') : h('span', { class: 'node-n', text: String(li + 1) })) : icon('lock')),
          done ? h('div', { class: 'node-stars' }, [1, 2, 3].map(function (n) { return icon(n <= done.stars ? 'star' : 'starOff'); })) : null,
          h('div', { class: 'node-lbl', text: l.title }));
        path.appendChild(node);
      });
      sec.appendChild(path);
      el.appendChild(sec);
    });
    el.appendChild(h('div', { class: 'endpath' }, h('img', { src: 'img/frida-sentada.png', alt: '' }), h('p', { class: 'muted', text: 'Fim da trilha… por enquanto. Continue praticando no Treinar e no Laboratório.' })));
    scr.onShow = function () { App.refresh(); };
    if (cur) setTimeout(function () { var n = el.querySelector('.node.cur'); if (n && !scr.scrolled) { scr.scrolled = true; n.scrollIntoView({ block: 'center' }); } }, 60);
  };
  function saud() { var hr = new Date().getHours(); return hr < 5 ? 'Boa madrugada' : hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'; }
  function lessonSheet(l, open) {
    var done = S().lessons[l.id];
    var nQ = l.items.filter(function (i) { return i.t !== 'card'; }).length;
    var types = {}; l.items.forEach(function (i) { if (i.t !== 'card') types[i.t] = 1; });
    var sh = sheet(h('div', { class: 'lesson-sheet' },
      h('div', { class: 'muted', text: 'Unidade ' + l._unit.n + ' · ' + l._unit.title }),
      h('h2', { text: l.title }),
      h('p', { text: nQ + ' exercícios' + (types.query ? ' · com SQL de verdade' : '') + (l.db ? ' · banco "' + l.db + '"' : '') }),
      done ? h('div', { class: 'stars' }, [1, 2, 3].map(function (n) { return icon(n <= done.stars ? 'star' : 'starOff', 'big'); })) : null,
      open ? h('button', { class: 'btn primary wide', text: done ? 'Refazer (vale metade do XP)' : 'Começar', onclick: function () { sh.close(); startLesson(l); } })
        : h('div', null, h('p', { class: 'muted', text: 'Termine a lição anterior para destrancar, ou faça o teste para pular para esta unidade.' }),
          h('button', { class: 'btn wide', text: 'Fazer o teste para pular', onclick: function () { sh.close(); skipTest(l._unit); } }))));
  }
  function petCheck() {
    if (S().settings.zen) return true;
    Store.refillPet();
    if (S().pet.n > 0) return true;
    petInfo();
    return false;
  }
  function startLesson(l) {
    if (!petCheck()) return;
    var isBoss = l === l._unit.lessons[l._unit.lessons.length - 1];
    Player.start({
      items: l._items, hearts: true, requeue: true, mood: l._unit.mood,
      subtitle: l.title,
      onFinish: function (r) {
        var stars = r.acc >= 0.9 ? 3 : r.acc >= 0.7 ? 2 : 1;
        var prev = S().lessons[l.id];
        // XP vem de acertar: 2 por acerto de primeira, +1 por consulta certa (sem ver a solução), bônus por lição sem erro e por Chefão
        var xp = 5 + r.correct * 2 + (r.queriesOk || 0) + (r.wrong.length === 0 ? 5 : 0) + (isBoss ? 10 : 0);
        if (prev) xp = Math.round(xp / 2); // refazer ainda vale, mas metade: as respostas já são conhecidas
        S().lessons[l.id] = { stars: Math.max(stars, prev ? prev.stars : 0), at: Date.now(), acc: Math.max(r.acc, prev ? prev.acc : 0) };
        if (!r.wrong.length) S().stats.perfect++;
        var x = Store.addXP(xp);
        var unitDone = l._unit.lessons.every(function (q) { return S().lessons[q.id]; });
        return { xp: xp, stars: stars, streakUp: x.streakUp, title: unitDone && !prev ? 'Unidade ' + l._unit.n + ' concluída!' : undefined, text: unitDone && !prev ? l._unit.title + ' dominada. Próxima parada: ' + (nextUnit(l._unit) || 'o topo') + '.' : undefined };
      }
    });
  }
  function nextUnit(u) { var n = (FR.units || []).filter(function (x) { return x.n === u.n + 1; })[0]; return n ? n.title : null; }
  function skipTest(u) {
    // Pular só vale para o que o teste mostrou: pelo menos 1 pergunta de CADA unidade anterior, 2 das duas mais recentes, no mínimo 10.
    var byUnit = {}, pool = [];
    (FR.units || []).filter(function (x) { return x.n < u.n; }).forEach(function (x) {
      byUnit[x.n] = [];
      x.lessons.forEach(function (l) { l._items.forEach(function (it) { if (it.t !== 'card' && it.t !== 'match') { byUnit[x.n].push(it); pool.push(it); } }); });
    });
    var items = [], used = {};
    function take(n, list) { shuffle(list || []).forEach(function (it) { if (n > 0 && !used[it._key]) { used[it._key] = 1; items.push(it); n--; } }); }
    take(2, byUnit[u.n - 1]); take(2, byUnit[u.n - 2]);
    Object.keys(byUnit).map(Number).filter(function (n) { return n < u.n - 2; }).forEach(function (n) { take(1, byUnit[n]); });
    if (items.length < 10) take(10 - items.length, (byUnit[u.n - 1] || []).concat(byUnit[u.n - 2] || []));
    if (items.length < 10) take(10 - items.length, pool);
    items = shuffle(items);
    confirmBox('Teste para pular', 'São ' + items.length + ' perguntas, cobrindo cada uma das unidades anteriores. Acerte 80% para pular direto para a Unidade ' + u.n + '.', 'Começar', 'Agora não', 'desconfiada').then(function (y) {
      if (!y) return;
      Player.start({
        items: items, subtitle: 'Teste para pular · Unidade ' + u.n, showReview: false,
        onFinish: function (r) {
          var pass = r.acc >= 0.8;
          // marca como sabidas só as unidades testadas (as anteriores); a Unidade u abre pela primeira lição
          if (pass) S().skipTo = Math.max(S().skipTo, u.n - 1);
          var x = Store.addXP(r.correct * 2);
          return { xp: r.correct * 2, streakUp: x.streakUp, mood: pass ? 'derretida' : 'ofendida', title: pass ? 'Unidade ' + u.n + ' destrancada!' : 'Ainda não deu', text: pass ? 'Comece pela primeira lição dela. As unidades anteriores continuam abertas se quiser revisar.' : 'Você precisa de 80%. Os erros mostram o que vale estudar nas lições anteriores.' };
        }
      });
    });
  }

  /* ================= TREINAR ================= */
  Screens.treinar = function (el, scr) {
    el.appendChild(topbar('Treinar'));
    var due = Store.dueKeys().length;
    var modes = [
      ['Contra o Tempo', '7 níveis, do fácil ao derrete cérebro.', 'desconfiada', 'mustard', Screens.timedList],
      ['Questões Rápidas', '10 perguntas sobre o que você já viu.', 'cacadora', 'mint', Screens.quick],
      ['Lição do Dia', 'Uma dica prática em 3 minutos.', 'faminta', 'orange', Screens.daily],
      ['Simulador de Bancos', 'PostgreSQL, MySQL, SQL Server, Oracle e SQLite.', 'inocente', 'lavender', Screens.dialectList],
      ['Entrevistas de SQL', (FR.interviews || []).length + ' desafios como os de processos seletivos.', 'cacadora', 'pink', Screens.interviewList],
      ['Caça ao Bug', 'Conserte consultas que estão erradas.', 'desconfiada', 'mint', Screens.bugList],
      ['O Caso do Vaso Quebrado', 'Investigue a casa com SQL. A Frida jura que é inocente.', 'inocente', 'red', Screens.mystery],
      ['Projeto final', projectBlurb(), 'cacadora', 'mustard', Screens.project],
      ['Revisão', due ? (due === 1 ? '1 item esperando' : due + ' itens esperando') + ' por você.' : 'Seus erros voltam aqui no momento certo.', 'ofendida', 'lavender', Screens.review],
      ['Teste de Nivelamento', 'Descubra seu nível e pule o que já sabe.', 'inocente', 'mustard', Screens.placement]
    ];
    var grid = h('div', { class: 'modes' });
    modes.forEach(function (m) {
      grid.appendChild(h('button', { class: 'mode c-' + m[3], onclick: m[4] }, h('img', { class: 'mode-img', src: m[2] === 'inocente' && m[0].indexOf('Vaso') >= 0 ? 'img/frida-cena.jpg' : 'img/frida-' + m[2] + '.png', alt: '' }),
        h('div', { class: 'mode-t', text: m[0] }), h('div', { class: 'mode-d', text: m[1] })));
    });
    el.appendChild(grid);
  };

  /* --- Contra o Tempo --- */
  Screens.timedList = function () {
    App.push('timed', function (el) {
      el.appendChild(backHead('Contra o Tempo'));
      el.appendChild(h('p', { class: 'pad muted', text: '90 segundos por rodada. Acertou: ganha pontos e um pouquinho de tempo. Errou: perde 5 segundos. Acertos seguidos multiplicam os pontos. Faça 8 acertos numa rodada para destrancar o próximo nível. O que você errar vai para a Revisão, com a explicação.' }));
      var cov = coveredUnit();
      TIMED.forEach(function (t) {
        var st = S().timed[t.n] || {}, open = t.n <= S().timedMax;
        var need = timedAssumes(t.n);
        var note = need <= 1 ? 'Conteúdo da Unidade 1' : 'Pede conteúdo até a Unidade ' + need + (cov >= need ? ' ✓' : ' · você está na Unidade ' + (cov + 1) + ': algumas perguntas podem ser novidade');
        el.appendChild(h('button', { class: 'lvl c-' + t.color + (open ? '' : ' locked'), onclick: function () { if (open) startTimed(t.n); else toast('Faça 8 acertos no nível anterior para destrancar.', 'ofendida'); } },
          h('img', { src: 'img/frida-' + t.mood + '.png', alt: '' }),
          h('div', { class: 'lvl-txt' }, h('div', { class: 'lvl-n', text: 'Nível ' + t.n }), h('div', { class: 'lvl-t', text: t.name }),
            h('div', { class: 'lvl-s', text: st.plays ? 'Recorde: ' + fmtNum(st.best || 0) + ' pts · ' + (st.bestCorrect || 0) + ' acertos' : open ? 'Ainda não jogado' : 'Trancado' }),
            h('div', { class: 'lvl-s lvl-need', text: note })),
          open ? icon('play') : icon('lock')));
      });
    });
  };
  function startTimed(lv) {
    var bank = (FR.timed || {})[lv] || [];
    if (!bank.length) { toast('Sem questões neste nível.'); return; }
    var seconds = 90, bonus = lv >= 5 ? 3 : 2;
    var t = TIMED[lv - 1];
    Player.start({
      items: shuffle(bank), refill: function () { return shuffle(bank); }, timer: { seconds: seconds, bonus: bonus, penalty: 5, points: 10 * lv },
      cls: 'timed-run c-' + t.color, mood: t.mood,
      onFinish: function (r) {
        var st = S().timed[lv] || { best: 0, bestCorrect: 0, plays: 0 };
        st.plays++; var rec = r.score > st.best; st.best = Math.max(st.best, r.score); st.bestCorrect = Math.max(st.bestCorrect || 0, r.correct);
        S().timed[lv] = st;
        var unlocked = false;
        if (r.correct >= 8 && S().timedMax === lv && lv < 7) { S().timedMax = lv + 1; unlocked = true; }
        var xp = Math.round(r.correct * (1 + lv * 0.5));
        var x = Store.addXP(xp);
        return { xp: xp, streakUp: x.streakUp, mood: r.correct >= 8 ? 'derretida' : r.correct >= 4 ? 'cacadora' : 'ofendida',
          title: rec ? 'Novo recorde!' : (r.correct + ' acertos'), text: 'Nível ' + lv + ' · ' + t.name,
          note: unlocked ? 'Nível ' + (lv + 1) + ' (' + TIMED[lv].name + ') destrancado!' : null, again: function () { startTimed(lv); } };
      }
    });
  }

  /* --- Questões rápidas --- */
  Screens.quick = function () {
    // Só o que já foi estudado: itens das lições feitas e perguntas rápidas cujo assunto já apareceu na trilha.
    var pool = [], cov = coveredUnit();
    Content.lessons.forEach(function (l) { if (S().lessons[l.id]) l._items.forEach(function (it) { if (/^(mc|predict|fill|order)$/.test(it.t)) pool.push(it); }); });
    if (cov >= 1) for (var lv = 1; lv <= 7; lv++) (FR.timed[lv] || []).forEach(function (it) { if (reqUnit(it) <= cov) pool.push(it); });
    if (pool.length < 5) {
      sheet(h('div', { class: 'confirm' }, fridaImg('faminta', 'badge big'), h('h2', { text: 'Primeiro, uma lição' }),
        h('p', { text: 'As Questões Rápidas misturam o que você já estudou. Faça a primeira lição da trilha (ou o Teste de Nivelamento) e volte aqui.' }),
        h('button', { class: 'btn primary', text: 'Ir para a trilha', onclick: function () { Overlay.stack.slice().forEach(function (o) { o.close(); }); while (App.pop()); App.tab('trilha'); } })));
      return;
    }
    var items = shuffle(pool).slice(0, 10);
    Player.start({
      items: items, subtitle: 'Questões Rápidas',
      onFinish: function (r) {
        var xp = r.correct * 2 + 3; var x = Store.addXP(xp);
        var best = r.correct > S().quickBest; S().quickBest = Math.max(S().quickBest, r.correct);
        return { xp: xp, streakUp: x.streakUp, title: r.correct + ' de ' + items.length, text: best ? 'Seu melhor resultado até agora.' : 'Recorde: ' + S().quickBest + ' de 10', again: Screens.quick };
      }
    });
  };

  /* --- Lição do Dia --- */
  // dias de calendário (daysBetween arredonda), para o horário de verão não repetir nem pular uma lição
  function dailyIndex(day) { var n = Store.daysBetween('2026-01-01', day || Store.today()); var L = (FR.daily || []).length || 1; return ((n % L) + L) % L; }
  Screens.daily = function () {
    var day = Store.today(), di = dailyIndex(day); // a lição aberta vale para o dia em que foi aberta, mesmo terminando depois da meia-noite
    var d = FR.daily[di];
    var card = Content.prep(Object.assign({ t: 'card' }, d.card), 'd' + di + '#card');
    Player.start({
      items: [card].concat(d._items), subtitle: 'Lição do Dia · ' + d.title, mood: 'faminta',
      onFinish: function (r) {
        var first = !S().daily[day];
        S().daily[day] = true;
        var xp = (first ? 15 : 3) + r.correct * 2; var x = Store.addXP(xp);
        return { xp: xp, streakUp: x.streakUp, title: first ? 'Lição do Dia concluída!' : 'Revisou a Lição do Dia', text: 'Amanhã tem outra. A Frida já está escolhendo.' };
      }
    });
  };

  /* --- Revisão --- */
  Screens.review = function () {
    var keys = Store.dueKeys().filter(function (k) { return Content.item(k); });
    var extra = false;
    if (!keys.length) { keys = shuffle(Object.keys(S().review).filter(function (k) { return Content.item(k); })); extra = true; }
    if (!keys.length) {
      sheet(h('div', { class: 'confirm' }, fridaImg('derretida', 'badge big'), h('h2', { text: 'Nada para revisar' }),
        h('p', { text: 'Quando você errar um exercício, ele volta aqui no momento certo: amanhã, depois em 3 dias, 1 semana… até grudar.' }),
        h('button', { class: 'btn primary', text: 'Treinar Questões Rápidas', onclick: function () { Overlay.stack.slice().forEach(function (o) { o.close(); }); Screens.quick(); } })));
      return;
    }
    var items = shuffle(keys).slice(0, 12).map(function (k) { return Content.item(k); });
    Player.start({
      items: items, subtitle: extra ? 'Revisão extra' : 'Revisão espaçada', mood: 'ofendida', requeue: true,
      onFinish: function (r) {
        S().stats.reviewed += r.correct;
        var before = S().pet.n; Store.gainPet(r.correct);
        var xp = r.correct * 2 + 2; var x = Store.addXP(xp);
        return { xp: xp, streakUp: x.streakUp, title: 'Revisão feita', text: (S().pet.n - before) > 0 ? '+' + pl(S().pet.n - before, 'petisco', 'petiscos') + ' para a Frida.' : 'Memória de gato: afiada.' };
      }
    });
  };

  /* --- Nivelamento --- */
  Screens.placement = function () {
    var items = [];
    var unitMap = [0, 0, 2, 4, 6, 8, 10, 12]; // nível acertado → unidades que podem ser puladas
    for (var lv = 1; lv <= 7; lv++) {
      var cand = (FR.timed[lv] || []).filter(function (it) { return it.t === 'mc' || it.t === 'predict'; });
      // prefere perguntas sobre as unidades que este nível pula (uma pergunta de Unidade 1 não prova que alguém sabe JOIN)
      var lvl = lv, focus = cand.filter(function (it) { var r = reqUnit(it); return r > unitMap[lvl - 1] && r <= Math.max(unitMap[lvl], 1) + 2; });
      var b = shuffle(focus.length >= 2 ? focus : cand).slice(0, 2); b.forEach(function (it) { var c = Object.assign({}, it); c._lv = lv; items.push(c); }); }
    var byLv = {};
    confirmBox('Teste de Nivelamento', 'São ' + items.length + ' perguntas, duas por nível, que vão ficando mais difíceis. Sem petiscos e sem pressão: responda o que souber. Um nível conta quando você acerta as duas perguntas dele, e só pulamos o que você mostrar que sabe.', 'Começar', 'Agora não', 'inocente').then(function (y) {
      if (!y) return;
      Player.start({
        items: items, subtitle: 'Teste de Nivelamento', showReview: false,
        onItem: function (it, res, att) { if (att === 1) { byLv[it._lv] = (byLv[it._lv] || 0) + (res.ok ? 1 : 0); } },
        onFinish: function (r) {
          var level = 0;
          // acertar as duas do nível (chutar e acertar duas seguidas é raro); para no primeiro nível com erro
          for (var lv = 1; lv <= 7; lv++) { var need = items.filter(function (it) { return it._lv === lv; }).length; if (need && (byLv[lv] || 0) >= need) level = lv; else break; }
          var skip = unitMap[level];
          S().placement = { level: level, at: Date.now() };
          if (skip > S().skipTo) S().skipTo = skip;
          if (level > S().timedMax) S().timedMax = Math.max(1, level);
          var x = Store.addXP(10);
          return { xp: 10, streakUp: x.streakUp, mood: level >= 5 ? 'derretida' : level >= 3 ? 'cacadora' : 'inocente',
            title: level ? 'Seu nível: ' + TIMED[level - 1].name : 'Começando do começo',
            text: skip ? 'Você pode começar pela Unidade ' + (skip + 1) + ' (as Unidades 1 a ' + skip + ' ficam abertas para revisar) e o Contra o Tempo está aberto até o nível ' + S().timedMax + '.' : 'A trilha começa do zero, no seu ritmo. A Frida vai junto.' };
        }
      });
    });
  };

  /* --- Simulador de Bancos --- */
  var DIAL_ORDER = ['sqlite', 'postgres', 'mysql', 'sqlserver', 'oracle'];
  Screens.dialectList = function () {
    App.push('dialects', function (el) {
      el.appendChild(backHead('Simulador de Bancos'));
      el.appendChild(h('p', { class: 'pad muted', text: 'Cada banco tem seu sotaque. Treine a sintaxe, os comandos do terminal e os recursos de cada um, em 5 níveis.' }));
      DIAL_ORDER.forEach(function (k) {
        var d = FR.dialects && FR.dialects[k]; if (!d) return;
        var prog = S().dialects[k] || {}, n = Object.keys(prog).length;
        el.appendChild(h('button', { class: 'dial', style: { borderLeftColor: d.color }, onclick: function () { dialectScreen(k); } },
          h('div', { class: 'dial-logo', style: { background: d.color }, text: d.short.slice(0, 2).toUpperCase() }),
          h('div', { class: 'dial-txt' }, h('div', { class: 'dial-t', text: d.name }), h('div', { class: 'dial-s', text: d.client + ' · ' + n + '/' + d.levels.length + ' níveis' }),
            h('div', { class: 'minibar' }, h('div', { style: { width: (n / d.levels.length * 100) + '%', background: d.color } }))),
          h('code', { class: 'dial-prompt', text: d.prompt })));
      });
    });
  };
  function dialectScreen(k) {
    var d = FR.dialects[k];
    App.push('dialect', function (el, scr) {
      function draw() {
        clear(el);
        el.appendChild(backHead(d.name));
        var term = h('div', { class: 'terminal', style: { borderColor: d.color } }, h('div', { class: 'term-bar' }, h('i'), h('i'), h('i'), h('span', { text: d.client })),
          h('pre', { text: d.prompt + ' -- bem-vindo ao ' + d.name + '\n' + d.prompt + ' _' }));
        el.appendChild(term);
        var tabs = h('div', { class: 'seg' });
        var body = h('div', { class: 'pad' });
        function show(which) {
          tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === which); });
          clear(body);
          if (which === 'niveis') {
            d.levels.forEach(function (lv, li) {
              var stars = (S().dialects[k] || {})[li], open = li === 0 || (S().dialects[k] || {})[li - 1];
              body.appendChild(h('button', { class: 'lvl term-lvl' + (open ? '' : ' locked'), style: { borderColor: d.color }, onclick: function () { if (open) startDialect(k, li); else toast('Complete o nível anterior primeiro.', 'ofendida'); } },
                h('div', { class: 'lvl-badge', style: { background: d.color }, text: String(li + 1) }),
                h('div', { class: 'lvl-txt' }, h('div', { class: 'lvl-t', text: lv.title }), h('div', { class: 'lvl-s', text: lv.items.length + ' exercícios' })),
                stars ? h('div', { class: 'node-stars' }, [1, 2, 3].map(function (n) { return icon(n <= stars ? 'star' : 'starOff'); })) : open ? icon('play') : icon('lock')));
            });
          } else body.appendChild(mdBlock(which === 'intro' ? d.intro : d.cheats));
        }
        [['niveis', 'Níveis'], ['intro', 'Sobre'], ['cola', 'Cola']].forEach(function (t) { tabs.appendChild(h('button', { 'data-k': t[0], text: t[1], onclick: function () { show(t[0]); } })); });
        el.appendChild(tabs); el.appendChild(body);
        show('niveis');
      }
      draw();
      scr.onShow = draw;
    });
  }
  function startDialect(k, li) {
    var d = FR.dialects[k], lv = d.levels[li];
    Player.start({
      items: lv._items, skin: 'terminal', prompt: d.prompt, color: d.color, termName: d.short, subtitle: d.name + ' · ' + lv.title, requeue: true,
      onFinish: function (r) {
        var stars = r.acc >= 0.9 ? 3 : r.acc >= 0.7 ? 2 : 1;
        S().dialects[k] = S().dialects[k] || {};
        var replay = !!S().dialects[k][li];
        S().dialects[k][li] = Math.max(stars, S().dialects[k][li] || 0);
        var xp = 5 + r.correct * 2; if (replay) xp = Math.round(xp / 2); var x = Store.addXP(xp);
        return { xp: xp, stars: stars, streakUp: x.streakUp, title: d.short + ' · nível ' + (li + 1) + ' completo', text: li + 1 < d.levels.length ? 'Próximo: ' + d.levels[li + 1].title : 'Você zerou o ' + d.name + '!' };
      }
    });
  }

  /* --- Entrevistas e Caça ao Bug --- */
  function challengeList(kind) {
    var list = kind === 'int' ? FR.interviews || [] : FR.bugs || [];
    var store = kind === 'int' ? S().interviews : S().bugs;
    App.push(kind, function (el, scr) {
      function draw() {
        clear(el);
        el.appendChild(backHead(kind === 'int' ? 'Entrevistas de SQL' : 'Caça ao Bug'));
        var ok = list.filter(function (c) { return store[c.id] && store[c.id].ok; }).length;
        el.appendChild(h('div', { class: 'pad' }, h('div', { class: 'banner c-' + (kind === 'int' ? 'pink' : 'mint') }, fridaImg(kind === 'int' ? 'cacadora' : 'desconfiada', 'mini'),
          h('div', null, h('b', { text: ok + ' de ' + list.length + ' resolvidos' }), h('div', { class: 'small', text: kind === 'int' ? 'Problemas no estilo dos processos seletivos para analista, engenheiro de dados e back-end.' : 'Cada consulta tem um defeito. Leia o enunciado, rode o código, ache o erro e conserte.' })))));
        for (var lv = 1; lv <= 5; lv++) {
          var lvItems = list.filter(function (c) { return c.level === lv; });
          if (!lvItems.length) continue;
          el.appendChild(h('h3', { class: 'pad sec', text: 'Nível ' + lv + ' ' + '●'.repeat(lv) + '○'.repeat(5 - lv) }));
          lvItems.forEach(function (c) {
            var st = store[c.id];
            el.appendChild(h('button', { class: 'chal' + (st && st.ok ? ' ok' : ''), onclick: function () { startChallenge(kind, c); } },
              h('div', { class: 'chal-t', text: c.title }),
              h('div', { class: 'chal-tags' }, h('span', { class: 'tag', text: c.db }), (c.tags || []).slice(0, 3).map(function (t) { return h('span', { class: 'tag', text: t }); })),
              st && st.ok ? icon('check', 'okico') : null));
          });
        }
      }
      draw(); scr.onShow = draw;
    });
  }
  Screens.interviewList = function () { challengeList('int'); };
  Screens.bugList = function () { challengeList('bug'); };
  function startChallenge(kind, c) {
    var it = Content.item(c.id);
    var store = kind === 'int' ? S().interviews : S().bugs;
    var wasSolved = !!(store[c.id] && store[c.id].ok);
    Player.start({
      items: [it], subtitle: (kind === 'int' ? 'Entrevista' : 'Caça ao Bug') + ' · ' + c.title,
      onItem: function (i, res, att) { if (res.ok) store[c.id] = { ok: true, at: Date.now(), tries: att }; },
      onFinish: function (r) {
        var solved = store[c.id] && store[c.id].ok;
        // resolver pela primeira vez vale bem mais do que repetir uma solução já conhecida
        var xp = solved ? (wasSolved ? 2 * c.level : (kind === 'int' ? 8 : 6) * c.level) : 1;
        var x = Store.addXP(xp);
        return { xp: xp, streakUp: x.streakUp, mood: solved ? 'derretida' : 'ofendida', title: solved ? (kind === 'int' ? 'Vaga garantida!' : 'Bug esmagado!') : 'Fica para a próxima', text: c.title };
      }
    });
  }

  /* --- Mistério --- */
  Screens.mystery = function () {
    var M = FR.mystery; if (!M) return;
    App.push('mystery', function (el, scr) {
      function draw() {
        clear(el);
        el.appendChild(backHead(M.title));
        var st = S().mystery;
        el.appendChild(h('div', { class: 'myst-hero' }, h('img', { src: 'img/frida-poster.jpg', alt: 'Frida e o vaso quebrado' })));
        el.appendChild(h('div', { class: 'pad' }, mdBlock(M.intro, { tipMood: 'desconfiada' })));
        var total = M.steps.length;
        el.appendChild(h('div', { class: 'pad' }, h('div', { class: 'minibar big' }, h('div', { style: { width: (Math.min(st.step, total) / total * 100) + '%' } })),
          h('p', { class: 'muted', text: st.done ? 'Caso encerrado!' : 'Pista ' + Math.min(st.step + 1, total) + ' de ' + total }),
          st.done ? h('button', { class: 'btn primary wide', text: 'Ver o final de novo', onclick: ending }) :
            h('button', { class: 'btn primary wide', text: st.step ? 'Continuar a investigação' : 'Começar a investigação', onclick: play }),
          st.step ? h('button', { class: 'btn ghost wide', text: 'Recomeçar do zero', onclick: function () { confirmBox('Recomeçar o caso?', 'Você volta para a primeira pista.', 'Recomeçar', 'Cancelar').then(function (y) { if (y) { S().mystery = { step: 0, done: false, answers: {} }; Store.save(); draw(); } }); } }) : null,
          h('button', { class: 'btn ghost wide', text: 'Ver as tabelas do caso', onclick: function () { showSchemaSheet(M.db); } })));
      }
      function play() {
        var st = S().mystery, items = [];
        M.steps.forEach(function (s, i) {
          if (i < st.step) return;
          items.push(Content.prep({ t: 'card', title: 'Pista ' + (i + 1) + ' de ' + M.steps.length, md: s.story || '' }, 'm#c' + i));
          var ex = s.t === 'answer' ? Object.assign({}, s) : Object.assign({ t: 'query', db: M.db }, s);
          var c = Content.prep(ex, 'm#' + i); c._step = i;
          items.push(c);
        });
        Player.start({
          items: items, subtitle: M.title, mood: 'desconfiada', showReview: false, quitText: 'As pistas que você já resolveu ficam salvas. Da próxima vez, a investigação continua de onde parou.',
          onItem: function (it, res) { if (res.ok && it._step !== undefined && S().mystery.step <= it._step) { S().mystery.step = it._step + 1; Store.save(); } },
          onFinish: function (r) {
            var solved = S().mystery.step >= M.steps.length;
            var first = solved && !S().mystery.done;
            if (solved) S().mystery.done = true;
            var xp = r.correct * 5 + (first ? 50 : 0); var x = Store.addXP(xp);
            return { xp: xp, streakUp: x.streakUp, mood: solved ? 'inocente' : 'desconfiada', title: solved ? 'Caso resolvido!' : 'Investigação pausada', text: solved ? 'A Frida sempre disse a verdade.' : 'Seu progresso ficou salvo.', then: solved ? ending : null };
          }
        });
      }
      function ending() { storyEnding('Caso encerrado', 'inocente', '"Já tava assim quando eu cheguei."', M.ending); }
      draw(); scr.onShow = draw;
    });
  };
  /** Tela de encerramento de uma história (mistério, projeto final): Frida, uma frase e o texto final. */
  function storyEnding(title, mood, headline, md) {
    App.push('ending', function (e2) {
      e2.appendChild(backHead(title));
      e2.appendChild(h('div', { class: 'pad center' }, fridaImg(mood, 'badge huge'), h('h1', { text: headline })));
      e2.appendChild(h('div', { class: 'pad' }, mdBlock(md)));
    });
  }

  /* --- Projeto final --- */
  // Progresso em S().project = { step, done }: step é quantos itens seguidos (de todas as etapas, na ordem) já foram resolvidos.
  function projectFlat() {
    var P = FR.project, flat = [], starts = [];
    (P.stages || []).forEach(function (st, si) { starts.push(flat.length); (st._items || []).forEach(function (it) { it._gi = flat.length; flat.push(it); }); });
    starts.push(flat.length);
    return { list: flat, starts: starts };
  }
  function projectBlurb() {
    var P = FR.project; if (!P) return '';
    var st = S().project, F = projectFlat(), n = P.stages.length, cur = 0;
    while (cur < n && st.step >= F.starts[cur + 1]) cur++;
    if (st.done) return 'Projeto entregue. O gabarito comentado fica à mão.';
    if (st.step) return 'Etapa ' + Math.min(cur + 1, n) + ' de ' + n + ': ' + P.stages[Math.min(cur, n - 1)].title + '.';
    return 'Modele, carregue e otimize um banco de verdade. Ideal depois da Unidade 16.';
  }
  Screens.project = function () {
    var P = FR.project; if (!P) return;
    App.push('project', function (el, scr) {
      var F = projectFlat(), n = P.stages.length;
      function stageOf(step) { var i = 0; while (i < n && step >= F.starts[i + 1]) i++; return i; } // primeira etapa não concluída (n = todas)
      function draw() {
        clear(el);
        el.appendChild(backHead(P.title));
        var st = S().project, cur = stageOf(st.step), ready = coveredUnit() >= 16;
        el.appendChild(h('div', { class: 'pad' }, h('div', { class: 'banner c-mustard' }, fridaImg(st.done ? 'derretida' : 'cacadora', 'mini'),
          h('div', null, h('b', { text: st.done ? 'Projeto entregue!' : cur + ' de ' + n + ' etapas concluídas' }),
            h('div', { class: 'small', text: st.done || ready ? 'Cada etapa começa do gabarito das anteriores: um erro seu não atrapalha a próxima.' : 'Recomendado depois da Unidade 16: o projeto usa quase tudo da trilha. Pode começar quando quiser.' })))));
        var list = h('div', { class: 'proj-stages' });
        P.stages.forEach(function (sg, si) {
          var done = st.step >= F.starts[si + 1], open = si <= cur, items = F.starts[si + 1] - F.starts[si];
          var solved = Math.max(0, Math.min(items, st.step - F.starts[si]));
          list.appendChild(h('button', { class: 'lvl c-' + (done ? 'mint' : si === cur ? 'mustard' : 'lavender') + (open ? '' : ' locked'), onclick: function () { if (open) play(si); else toast('Termine a etapa ' + si + ' primeiro.', 'ofendida'); } },
            h('div', { class: 'lvl-badge', style: { background: 'var(--ink)' }, text: String(si + 1) }),
            h('div', { class: 'lvl-txt' }, h('div', { class: 'lvl-t', text: sg.title }),
              h('div', { class: 'lvl-s', text: done ? 'Concluída · toque para refazer' : si === cur ? (solved ? solved + ' de ' + items + ' itens' : items + ' itens') : 'Trancada' })),
            done ? icon('check') : open ? icon('play') : icon('lock')));
        });
        el.appendChild(h('div', { class: 'pad proj-go' },
          st.done ? h('button', { class: 'btn primary wide', text: 'Ver o gabarito comentado', onclick: ending }) :
            h('button', { class: 'btn primary wide', text: st.step ? 'Continuar a etapa ' + (cur + 1) : 'Começar o projeto', onclick: function () { play(cur); } })));
        el.appendChild(list);
        el.appendChild(h('details', { class: 'scratch pad', open: st.step ? null : true }, h('summary', { text: 'O briefing do projeto' }), mdBlock(P.intro, { tipMood: 'cacadora' })));
        el.appendChild(h('div', { class: 'pad' },
          h('button', { class: 'btn ghost wide', text: 'Ver as tabelas da planilha', onclick: function () { showSchemaSheet(P.db); } }),
          st.step ? h('button', { class: 'btn ghost wide', text: 'Recomeçar do zero', onclick: function () { confirmBox('Recomeçar o projeto?', 'Você volta para a primeira etapa. O XP que já ganhou continua seu.', 'Recomeçar', 'Cancelar').then(function (y) { if (y) { S().project = { step: 0, done: false }; Store.save(); draw(); } }); } }) : null));
      }
      function play(si) {
        var st = S().project, start = F.starts[si], end = F.starts[si + 1];
        var redo = st.step >= end; // etapa já concluída: treino, sem mexer no progresso
        var from = redo ? start : Math.max(start, st.step);
        while (from > start && F.list[from - 1].t === 'card') from--; // retoma mostrando o card que introduz o item
        var sg = P.stages[si], wasDone = st.done, solved = {};
        var items = [Content.prep({ t: 'card', title: 'Etapa ' + (si + 1) + ' de ' + n + ' · ' + sg.title, md: sg.card }, 'pf' + si + '#card')].concat(F.list.slice(from, end));
        Player.start({
          items: items, subtitle: 'Projeto final · ' + sg.title, mood: 'cacadora', showReview: false, requeue: true,
          quitText: 'Os itens resolvidos em sequência ficam salvos. Da próxima vez, a etapa continua de onde parou.',
          onItem: function (it, res) {
            if (redo || it._gi === undefined) return;
            if (res.ok || it.t !== 'query') solved[it._gi] = true; // escolha única e previsão contam ao responder (a explicação aparece na hora)
            var p = S().project;
            while (p.step < F.list.length && (solved[p.step] || F.list[p.step].t === 'card')) p.step++;
            Store.save();
          },
          onFinish: function (r) {
            var p = S().project, finished = p.step >= end, all = p.step >= F.list.length, first = all && !wasDone;
            if (all) p.done = true;
            var xp = redo ? r.correct * 2 : r.correct * 5 + (finished ? 30 : 0) + (first ? 100 : 0);
            var x = Store.addXP(xp);
            return {
              xp: xp, streakUp: x.streakUp, mood: finished ? 'derretida' : 'cacadora',
              title: first ? 'Projeto entregue!' : finished ? 'Etapa ' + (si + 1) + ' concluída!' : 'Etapa pausada',
              text: first ? 'Agora compare seu trabalho com o gabarito comentado.' : redo ? 'Treino feito. Seu progresso continua o mesmo.' : finished ? (si + 1 < n ? 'Próxima: ' + P.stages[si + 1].title + '.' : '') : 'Resolva os itens que faltam para fechar a etapa. O que você fez em sequência ficou salvo.',
              then: first ? ending : null
            };
          }
        });
      }
      function ending() { storyEnding('Gabarito comentado', 'derretida', 'O hotel saiu da planilha!', P.ending); }
      draw(); scr.onShow = draw;
    });
  };
  Player.R.answer = function (it, ctx) {
    var inp = h('input', { class: 'answer-in', placeholder: 'Sua resposta', autocapitalize: 'off', autocomplete: 'off',
      oninput: function () { ctx.ready(inp.value.trim().length > 0); }, onkeydown: function (e) { if (e.key === 'Enter' && inp.value.trim()) ctx.submit(); } });
    var run = h('div', { class: 'q-out' });
    var ed = null;
    var el = h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Responda' }), h('div', { class: 'q', html: MD.inline(it.q || '') }), inp,
      h('button', { class: 'peek', onclick: function () { showSchemaSheet(FR.mystery.db); } }, icon('table'), ' Ver tabelas do caso'),
      h('details', { class: 'scratch' }, h('summary', { text: 'Rascunho: rodar uma consulta' }), (ed = sqlEditor({ db: FR.mystery.db, placeholder: 'Consulte o banco para achar a resposta…' })).el,
        h('button', { class: 'btn small', onclick: function () { Engine.run({ db: FR.mystery.db, code: ed.value }).then(function (r) { clear(run); if (r.error) run.appendChild(h('div', { class: 'err', text: traduzErro(r.error, ed.value) })); else r.results.slice(-2).forEach(function (x) { run.appendChild(resultTable(x)); }); }); } }, icon('play'), ' Executar'), run));
    return {
      el: el, check: function () {
        var v = normAnswer(inp.value).replace(/[.!"']/g, '').replace(/^(o|a|os|as)\s+/, '');
        var ok = (it.a || []).some(function (a) { var w = normAnswer(a).replace(/[.!"']/g, '').replace(/^(o|a|os|as)\s+/, ''); return w === v; });
        return Promise.resolve({ ok: ok, reason: ok ? '' : 'Não é isso. Volte às pistas, rode uma consulta no rascunho e tente de novo.', query: !ok && false, retry: true, correctText: undefined });
      }
    };
  };

  /* ================= LABORATÓRIO ================= */
  Screens.lab = function (el, scr) {
    var L = S().lab;
    el.appendChild(topbar('Laboratório'));
    var dbs = Object.keys(FR.datasets).filter(function (k) { return (k !== 'caso' || S().mystery.done) && (k !== 'hotel' || S().project.done); }).concat(['vazio']);
    var dbRow = h('div', { class: 'dbrow' });
    function drawDbs() { clear(dbRow); dbs.forEach(function (k) { dbRow.appendChild(h('button', { class: 'chip big' + (L.db === k ? ' on' : ''), text: k === 'vazio' ? 'banco vazio' : k, onclick: function () { if (L.db === k) return; L.db = k; Store.save(); Engine.labReset(k === 'vazio' ? null : k).then(function () { drawDbs(); remakeEditor(); clear(out); out.appendChild(h('div', { class: 'muted', text: 'Banco "' + k + '" carregado. ' + (FR.datasets[k] ? FR.datasets[k].desc : 'Crie suas próprias tabelas.') })); }); } })); }); }
    drawDbs();
    var edHost = h('div'), ed;
    function remakeEditor() { var v = ed ? ed.value : (L.draft || ''); clear(edHost); ed = sqlEditor({ value: v, lab: true, onRun: run, onChange: function (x) { L.draft = x; } }); edHost.appendChild(ed.el); }
    var out = h('div', { class: 'lab-out' });
    function run() {
      var code = ed.value; if (!code.trim()) return;
      clear(out).appendChild(h('div', { class: 'muted', text: 'Executando…' }));
      Engine.labRun(code, L.db === 'vazio' ? null : L.db).then(function (r) {
        clear(out);
        // conta para as conquistas só consulta nova que rodou sem erro (rodar de novo a mesma, ou um exemplo pronto, não conta)
        var mine = L.history.indexOf(code) < 0 && !labExamples().some(function (e) { return e[1].trim() === code.trim(); });
        if (!r.error && mine) S().stats.labRuns++;
        L.history = [code].concat(L.history.filter(function (x) { return x !== code; })).slice(0, 30);
        Store.save(); Store.evalAch();
        (r.results || []).forEach(function (x, i) {
          if ((r.results.length > 1) && x.sql) out.appendChild(h('div', { class: 'stmt', html: MD.hlSQL(x.sql.length > 120 ? x.sql.slice(0, 120) + '…' : x.sql) }));
          out.appendChild(resultTable(x, { max: 300 }));
        });
        if (r.error) {
          out.appendChild(h('div', { class: 'err', text: traduzErro(r.error, code) }));
          if (r.timeout || r.error === 'TIMEOUT' || r.error === 'interrompido') { Engine.labReset(L.db === 'vazio' ? null : L.db); out.appendChild(h('div', { class: 'muted', text: 'O banco do Laboratório foi recarregado do zero.' })); }
        }
        if (r.ms !== undefined && !r.error) out.appendChild(h('div', { class: 'muted small', text: 'Executado em ' + r.ms + ' ms' }));
        if (/\b(create|drop|alter)\b/i.test(code)) remakeEditor();
      });
    }
    var actions = h('div', { class: 'lab-actions' },
      h('button', { class: 'btn primary', onclick: run }, icon('play'), ' Executar'),
      h('button', { class: 'btn', 'aria-label': 'Tabelas', onclick: function () { showSchemaSheet(L.db, null, true); } }, icon('table'), h('span', { class: 'lbl', text: 'Tabelas' })),
      h('button', { class: 'iconbtn soft', title: 'Salvar', onclick: saveQ, html: ICON.save }),
      h('button', { class: 'iconbtn soft', title: 'Histórico e salvos', onclick: histSheet, html: ICON.clock }),
      h('button', { class: 'iconbtn soft', title: 'Recarregar banco', onclick: function () { confirmBox('Recarregar o banco?', 'Todas as mudanças feitas no Laboratório (tabelas criadas, linhas alteradas) serão desfeitas.', 'Recarregar', 'Cancelar').then(function (y) { if (y) Engine.labReset(L.db === 'vazio' ? null : L.db).then(function () { remakeEditor(); toast('Banco recarregado.', 'inocente'); }); }); }, html: ICON.refresh }));
    function saveQ() {
      var code = ed.value; if (!code.trim()) return toast('Escreva algo antes de salvar.');
      askText('Nome para esta consulta', 'Consulta ' + (L.saved.length + 1)).then(function (name) { if (!name) return;
        L.saved.unshift({ name: name, sql: code, db: L.db }); Store.save(); toast('Consulta salva.', 'derretida'); });
    }
    function histSheet() {
      var sh = sheet(h('div', null, h('h2', { text: 'Salvas' }),
        L.saved.length ? L.saved.map(function (q, i) { return h('div', { class: 'histrow' }, h('button', { class: 'hist', onclick: function () { ed.value = q.sql; sh.close(); } }, h('b', { text: q.name }), h('pre', { html: MD.hlSQL(q.sql.slice(0, 160)) })), h('button', { class: 'iconbtn soft', html: ICON.trash, onclick: function () { L.saved.splice(i, 1); Store.save(); sh.close(); histSheet(); } })); }) : h('p', { class: 'muted', text: 'Nenhuma consulta salva ainda.' }),
        h('h2', { text: 'Histórico' }),
        L.history.length ? L.history.map(function (q) { return h('button', { class: 'hist', onclick: function () { ed.value = q; sh.close(); } }, h('pre', { html: MD.hlSQL(q.slice(0, 160)) })); }) : h('p', { class: 'muted', text: 'O que você rodar aparece aqui.' })), { cls: 'tall' });
    }
    var ex = h('div', { class: 'lab-ex' }, h('span', { class: 'muted small', text: 'Exemplos: ' }), labExamples().map(function (e) { return h('button', { class: 'chip', text: e[0], onclick: function () {
      ed.value = e[1];
      if (e[2] && L.db !== e[2]) toast('Este exemplo usa o banco "' + e[2] + '". Toque em "' + e[2] + '" lá em cima para trocar.', 'desconfiada');
    } }); }));
    el.appendChild(h('div', { class: 'pad' }, h('div', { class: 'muted small', text: 'SQLite ' + Engine.version() + ' rodando no seu celular, sem internet. Escolha um banco:' }), dbRow, edHost, actions, ex, out));
    Engine.labSchema().then(function (r) { if (!r.tables || (!r.tables.length && L.db !== 'vazio')) return Engine.labReset(L.db === 'vazio' ? null : L.db); }).then(remakeEditor);
  };
  function labExamples() {
    return [
      ['Ver tudo', 'SELECT * FROM gatos;', 'gatos'],
      ['Contar por grupo', "SELECT cor, COUNT(*) AS qtd\nFROM gatos\nGROUP BY cor\nORDER BY qtd DESC;", 'gatos'],
      ['JOIN', 'SELECT g.nome AS gato, t.nome AS tutor\nFROM gatos g\nLEFT JOIN tutores t ON t.id = g.tutor_id;', 'gatos'],
      ['Janela', "SELECT nome, peso_kg,\n  RANK() OVER (ORDER BY peso_kg DESC) AS posicao\nFROM gatos;", 'gatos'],
      ['Criar tabela', "CREATE TABLE tarefas (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  feita INTEGER DEFAULT 0\n);\nINSERT INTO tarefas (titulo) VALUES ('Estudar SQL'), ('Dar sachê para a Frida');\nSELECT * FROM tarefas;"],
      ['Plano', 'EXPLAIN QUERY PLAN\nSELECT * FROM gatos WHERE nome = \'Frida\';', 'gatos'],
      ['Esquema', "SELECT name, sql FROM sqlite_master WHERE type = 'table';"]
    ];
  }

  /* ================= BIBLIOTECA ================= */
  Screens.biblioteca = function (el, scr) {
    el.appendChild(topbar('Biblioteca'));
    var cats = ['Todos'];
    (FR.tutorials || []).forEach(function (t) { if (cats.indexOf(t.cat) < 0) cats.push(t.cat); });
    var cat = scr.cat || 'Todos';
    var chips = h('div', { class: 'chips-row' });
    var list = h('div', { class: 'tut-list' });
    function draw() {
      clear(chips); cats.forEach(function (c) { chips.appendChild(h('button', { class: 'chip big' + (c === cat ? ' on' : ''), text: c, onclick: function () { cat = c; scr.cat = c; draw(); } })); });
      clear(list);
      var read = Object.keys(S().tutorials).length;
      list.appendChild(h('p', { class: 'muted small', text: read + ' de ' + (FR.tutorials || []).length + ' tutoriais lidos' }));
      (FR.tutorials || []).filter(function (t) { return cat === 'Todos' || t.cat === cat; }).forEach(function (t) {
        var done = S().tutorials[t.id];
        list.appendChild(h('button', { class: 'tut' + (done ? ' done' : ''), onclick: function () { tutorial(t); } },
          h('div', { class: 'tut-cat', text: t.cat }), h('div', { class: 'tut-t', text: t.title }), h('div', { class: 'tut-s', text: t.summary || '' }),
          h('div', { class: 'tut-meta' }, h('span', { text: '●'.repeat(t.level) + '○'.repeat(Math.max(0, 5 - t.level)) }), h('span', { text: ' · ' + (t.mins || 5) + ' min' }), done ? h('span', { class: 'okt', text: ' · lido ✓' }) : null)));
      });
    }
    el.appendChild(h('div', { class: 'pad' }, chips, list));
    draw();
    scr.onShow = draw;
  };
  function tutorial(t) {
    App.push('tutorial', function (el) {
      el.appendChild(backHead(t.cat));
      var body = h('article', { class: 'pad article' }, h('div', { class: 'tut-cat', text: t.cat + ' · ' + (t.mins || 5) + ' min' }), h('h1', { text: t.title }), t.summary ? h('p', { class: 'lead', text: t.summary }) : null, mdBlock(t.md, { tipMood: 'cacadora' }));
      el.appendChild(body);
      var foot = h('div', { class: 'pad' });
      // Marcar como lido só guarda a marca; o XP vem do quiz, que mostra se a leitura ficou.
      function finishRead() { if (!S().tutorials[t.id]) { S().tutorials[t.id] = Date.now(); Store.save(); } }
      if (t._quiz && t._quiz.length) foot.appendChild(h('button', { class: 'btn primary wide', text: 'Testar o que aprendi (' + t._quiz.length + ')', onclick: function () {
        finishRead();
        Player.start({ items: t._quiz, subtitle: 'Quiz · ' + t.title, onFinish: function (r) {
          var prev = S().tutQuiz[t.id], pass = r.acc >= 0.6;
          // 2 XP por acerto de primeira; +10 na primeira vez que passa (60%); refazer vale metade
          var xp = r.correct * 2 + (pass && !(prev >= 0.6) ? 10 : 0); if (prev !== undefined) xp = Math.round(xp / 2);
          S().tutQuiz[t.id] = Math.max(r.acc, prev || 0);
          var x = Store.addXP(xp);
          return { xp: xp, streakUp: x.streakUp, text: pass ? 'Leitura confirmada.' : 'Releia as partes que você errou e tente de novo: com 60% o tutorial conta como aprendido.' };
        } });
      } }));
      foot.appendChild(h('button', { class: 'btn ghost wide', text: S().tutorials[t.id] ? 'Lido ✓' : 'Marcar como lido', onclick: function (e) { finishRead(); e.target.textContent = 'Lido ✓'; } }));
      el.appendChild(foot);
    });
  }

  /* ================= PERFIL ================= */
  Screens.perfil = function (el, scr) {
    var s = S(), lv = Store.level();
    el.appendChild(topbar('Perfil'));
    var pct = lv.to ? (s.xp - lv.from) / (lv.to - lv.from) * 100 : 100;
    el.appendChild(h('div', { class: 'pad' },
      h('div', { class: 'prof' }, fridaImg(s.streak.last === Store.today() ? 'derretida' : 'inocente', 'badge big'),
        h('div', null, h('div', { class: 'prof-name', text: s.name || 'Estudante' }), h('div', { class: 'prof-lvl', text: 'Nível ' + lv.n + ' · ' + lv.name }),
          h('div', { class: 'minibar big' }, h('div', { style: { width: pct + '%' } })),
          h('div', { class: 'muted small', text: lv.to ? fmtNum(s.xp) + ' / ' + fmtNum(lv.to) + ' XP' : fmtNum(s.xp) + ' XP' }))),
      h('div', { class: 'sum-grid four' },
        Player.statBox('Ofensiva', s.streak.n + 'd', 'orange'), Player.statBox('Recorde', s.streak.best + 'd', 'pink'),
        Player.statBox('Lições', String(Object.keys(s.lessons).length), 'mint'), Player.statBox('Acerto', s.stats.answered ? Math.round(s.stats.correct / s.stats.answered * 100) + '%' : '–', 'lavender'),
        Player.statBox('SQL certos', String(s.stats.queries), 'mustard'), Player.statBox('No Lab', String(s.stats.labRuns), 'mint'),
        Player.statBox('Entrevistas', String(Object.keys(s.interviews).filter(function (k) { return s.interviews[k].ok; }).length), 'pink'), Player.statBox('Bugs', String(Object.keys(s.bugs).filter(function (k) { return s.bugs[k].ok; }).length), 'orange')),
      h('h3', { class: 'sec', text: 'XP da semana' }), weekChart(),
      h('h3', { class: 'sec', text: 'Conquistas · ' + Object.keys(s.ach).length + '/' + Store.ACH.length }),
      h('div', { class: 'achs' }, Store.ACH.map(function (a) { var got = s.ach[a[0]]; return h('button', { class: 'ach' + (got ? ' got' : ''), onclick: function () { toast(a[1] + ': ' + a[2] + (got ? ' ✓' : ''), a[3]); } }, h('img', { src: 'img/frida-' + a[3] + '.png', alt: '' }), h('span', { text: a[1] })); })),
      h('h3', { class: 'sec', text: 'Lembrete diário' }), reminderBox(),
      h('h3', { class: 'sec', text: 'Ajustes' }), settingsBox(),
      h('h3', { class: 'sec', text: 'Sobre' }), about()));
    scr.onShow = function () { App.refresh(); };
  };
  function weekChart() {
    var days = [], max = 1;
    for (var i = 6; i >= 0; i--) { var d = Store.dayShift(-i); var k = Store.today(d); var v = S().xpDay[k] || 0; max = Math.max(max, v, S().goal); days.push([['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()], v]); }
    return h('div', { class: 'week' }, days.map(function (d) { return h('div', { class: 'wk' }, h('div', { class: 'wk-v', text: d[1] ? String(d[1]) : '' }), h('div', { class: 'wk-bar' }, h('div', { style: { height: (d[1] / max * 100) + '%' }, class: d[1] >= S().goal ? 'hit' : '' })), h('div', { class: 'wk-l', text: d[0] })); }),
      h('div', { class: 'wk-goal', style: { bottom: 'calc(22px + ' + (S().goal / max * 90) + 'px)' } }));
  }
  function toggle(label, key, after) {
    var s = S();
    var b = h('button', { class: 'tog' + (s.settings[key] ? ' on' : ''), onclick: function () { s.settings[key] = !s.settings[key]; Store.save(); b.classList.toggle('on', s.settings[key]); if (after) after(); } }, h('span', { text: label }), h('i'));
    return b;
  }
  function settingsBox() {
    var s = S();
    return h('div', { class: 'settings' },
      h('button', { class: 'setrow', onclick: function () { askText('Como a Frida deve te chamar?', s.name || '').then(function (n) { if (n !== null) { s.name = n.trim().slice(0, 30); Store.save(); App.refresh(); } }); } }, h('span', { text: 'Nome' }), h('b', { text: s.name || '—' })),
      h('button', { class: 'setrow', onclick: goalSheet }, h('span', { text: 'Meta diária' }), h('b', { text: s.goal + ' XP' })),
      toggle('Sons', 'sound'), toggle('Vibração', 'vibrate'),
      toggle('Tema escuro', 'dark', function () { document.body.classList.toggle('dark', !!s.settings.dark); syncBars(); }),
      toggle('Modo zen (sem petiscos)', 'zen', function () { App.refresh(); }),
      h('button', { class: 'setrow', onclick: backupSheet }, h('span', { text: 'Backup do progresso' }), h('b', { text: 'exportar / importar' })),
      h('button', { class: 'setrow danger', onclick: function () { confirmBox('Apagar todo o progresso?', 'XP, ofensiva, lições e conquistas serão zerados neste aparelho. Não dá para desfazer.', 'Apagar tudo', 'Cancelar', 'ofendida').then(function (y) { if (y) { Store.reset(); location.reload(); } }); } }, h('span', { text: 'Apagar progresso' })));
  }
  function reminderBox() {
    var box = h('div', { class: 'settings' });
    function draw() {
      clear(box);
      if (!Native.ok) { box.appendChild(h('div', { class: 'setrow disabled' }, h('span', { text: 'Lembretes de prática' }), h('b', { text: 'só no app instalado' }))); return; }
      var r = Native.reminder() || { on: false, h: 19, m: 0, allowed: false };
      var on = r.on && r.allowed;
      var tog = h('button', { class: 'tog' + (on ? ' on' : ''), onclick: function () {
        if (on) { Native.call('setReminder', false, r.h, r.m); toast('Lembrete desligado.', 'ofendida'); draw(); return; }
        enableReminder(r.h, r.m).then(draw);
      } }, h('span', { text: 'Me lembrar de praticar' }), h('i'));
      var time = h('input', { type: 'time', class: 'timein', value: fmtHM(r.h, r.m), onchange: function () {
        if (!/^\d{1,2}:\d{2}/.test(time.value)) { time.value = fmtHM(r.h, r.m); return; }
        var p = time.value.split(':'); var hh = +p[0], mm = +p[1];
        if (on) { Native.call('setReminder', true, hh, mm); toast('Lembrete às ' + fmtHM(hh, mm) + '.', 'derretida'); }
        else enableReminder(hh, mm).then(draw);
      } });
      box.appendChild(tog);
      box.appendChild(h('div', { class: 'setrow' }, h('span', { text: 'Horário' }), time));
      if (on) box.appendChild(h('button', { class: 'setrow', onclick: function () { Native.call('testNotification'); toast('Mandei um lembrete de teste agora.', 'faminta'); } }, h('span', { text: 'Testar o lembrete' }), h('b', { text: 'enviar agora' })));
      if (r.on && !r.allowed) box.appendChild(h('button', { class: 'setrow', onclick: function () { Native.call('openNotificationSettings'); } }, h('span', { text: 'Notificações bloqueadas' }), h('b', { text: 'abrir ajustes' })));
      box.appendChild(h('div', { class: 'setrow', style: { display: 'block' } }, h('span', { class: 'muted small', text: 'Um aviso por dia, no horário escolhido. Se você já estudou no dia, a Frida não incomoda.' })));
    }
    draw();
    return box;
  }
  function enableReminder(hh, mm) {
    return Native.askPermission().then(function (ok) {
      if (ok) { Native.call('setReminder', true, hh, mm); Store.s.settings.reminder = { on: true, h: hh, m: mm }; Store.save(); toast('Combinado! Vou te lembrar às ' + fmtHM(hh, mm) + '.', 'derretida'); return true; }
      Native.call('setReminder', true, hh, mm);
      return new Promise(function (res) {
        var sh = sheet(h('div', { class: 'confirm' }, fridaImg('ofendida', 'badge big'), h('h2', { text: 'As notificações estão bloqueadas' }),
          h('p', { text: 'Para receber o lembrete, permita as notificações do app Frida nos ajustes do Android.' }),
          h('button', { class: 'btn primary', text: 'Abrir ajustes de notificação', onclick: function () { sh.close(); Native.call('openNotificationSettings'); } }),
          h('button', { class: 'btn ghost', text: 'Agora não', onclick: function () { Native.call('setReminder', false, hh, mm); sh.close(); } })), { onClose: function () { res(false); } });
      });
    });
  }
  Screens.enableReminder = enableReminder;
  function goalSheet() {
    var opts = [[20, 'Leve', '~5 min por dia'], [30, 'Regular', '~10 min por dia'], [50, 'Puxado', '~15 min por dia'], [80, 'Intenso', '~25 min por dia']];
    var sh = sheet(h('div', null, h('h2', { text: 'Meta diária' }), opts.map(function (o) {
      return h('button', { class: 'goalopt' + (S().goal === o[0] ? ' on' : ''), onclick: function () { S().goal = o[0]; Store.save(); sh.close(); App.refresh(); } }, h('b', { text: o[1] }), h('span', { text: o[0] + ' XP · ' + o[2] }));
    })));
  }
  function backupSheet() {
    var ta = h('textarea', { class: 'backup', readonly: true }); ta.value = Store.exportJSON();
    var inp = h('textarea', { class: 'backup', placeholder: 'Cole aqui um backup para restaurar' });
    sheet(h('div', null, h('h2', { text: 'Backup' }), h('p', { class: 'muted', text: 'Seu progresso fica só neste aparelho. Copie o texto abaixo e guarde (num e-mail para você ou numa nota) para restaurar depois.' }), ta,
      h('button', { class: 'btn wide', text: 'Copiar backup', onclick: function () { ta.select(); try { navigator.clipboard.writeText(ta.value).then(function () { toast('Copiado!', 'derretida'); }, function () { document.execCommand('copy'); toast('Copiado!', 'derretida'); }); } catch (e) { document.execCommand('copy'); toast('Copiado!'); } } }),
      h('h3', { text: 'Restaurar' }), inp,
      h('button', { class: 'btn primary wide', text: 'Restaurar este backup', onclick: function () { try { Store.importJSON(inp.value); toast('Progresso restaurado.', 'derretida'); setTimeout(function () { location.reload(); }, 600); } catch (e) { toast('Backup inválido.', 'ofendida'); } } })), { cls: 'tall' });
  }
  function about() {
    var counts = { lessons: Content.lessons.length, items: Object.keys(Content.index).length };
    return h('div', { class: 'about' },
      h('p', { text: 'Frida 2.0.1 · ' + counts.lessons + ' lições, ' + fmtNum(counts.items) + ' exercícios, ' + (FR.tutorials || []).length + ' tutoriais. Tudo roda offline com SQLite ' + Engine.version() + ' (sql.js) dentro do app.' }),
      h('p', { class: 'muted small', text: 'Conteúdo original, conferido com a documentação oficial do SQLite, PostgreSQL, MySQL, SQL Server e Oracle. Fontes: Bagel Fat One, Nunito e JetBrains Mono (licença SIL OFL). sql.js (licença MIT) e SQLite (domínio público).' }),
      h('p', { class: 'muted small', text: 'A Frida é uma gata de verdade, e a arte dela foi feita para este app.' }),
      h('button', { class: 'btn ghost wide', text: 'Ver a apresentação de novo', onclick: function () { Screens.onboarding(true); } }));
  }

  /* ================= ONBOARDING ================= */
  Screens.onboarding = function (again) {
    App.push('onb', function (el, scr) {
      el.classList.add('onb'); scr.hideTabs = true;
      var step = 0, name = S().name || '', goal = S().goal || 30, remTime = '19:00';
      scr.onBack = function () { if (step > 0) { step = step === 9 ? 1 : (step === 2 && Native.ok ? 9 : step - 1); draw(); return true; } return false; };
      function draw() {
        clear(el);
        if (step === 0) {
          el.appendChild(h('div', { class: 'onb-poster' }, h('img', { src: 'img/frida-poster.jpg', alt: 'Frida ao lado de um vaso derrubado: Já tava assim quando eu cheguei.' })));
          el.appendChild(h('div', { class: 'onb-body' }, h('h1', { class: 'display', text: 'Oi, eu sou a Frida.' }),
            h('p', { text: 'Eu derrubo vasos e ensino SQL. A segunda coisa eu faço muito bem: do primeiro SELECT até o nível de quem trabalha com bancos de dados todo dia.' }),
            h('button', { class: 'btn primary wide', text: 'Vamos lá', onclick: function () { Sound.meow(); step = 1; draw(); } })));
        } else if (step === 1) {
          var inp = h('input', { class: 'answer-in', value: name, placeholder: 'Seu nome ou apelido', maxlength: 30, oninput: function () { name = inp.value; } });
          el.appendChild(h('div', { class: 'onb-body top' }, fridaImg('desconfiada', 'badge huge'), h('h1', { class: 'display', text: 'Como posso te chamar?' }), inp,
            h('h3', { text: 'Quanto tempo por dia?' }),
            h('div', { class: 'goals' }, [[20, 'Leve', '5 min'], [30, 'Regular', '10 min'], [50, 'Puxado', '15 min'], [80, 'Intenso', '25 min']].map(function (o) {
              return h('button', { class: 'goalopt' + (goal === o[0] ? ' on' : ''), onclick: function () { goal = o[0]; draw(); } }, h('b', { text: o[1] }), h('span', { text: o[2] }));
            })),
            h('button', { class: 'btn primary wide', text: 'Continuar', onclick: function () { step = Native.ok ? 9 : 2; draw(); } })));
        } else if (step === 9) {
          var tin = h('input', { type: 'time', class: 'rem-time', value: remTime });
          el.appendChild(h('div', { class: 'onb-body top rem-hero' }, fridaImg('faminta', 'badge huge'), h('h1', { class: 'display', text: 'Posso te lembrar de praticar?' }),
            h('p', { text: 'Um aviso por dia, no horário que você escolher. Se já estudou no dia, eu fico quietinha.' }), tin,
            h('button', { class: 'btn primary wide', text: 'Sim, me lembre', onclick: function () {
              remTime = /^\d{1,2}:\d{2}/.test(tin.value) ? tin.value : '19:00'; var p = remTime.split(':');
              enableReminder(+p[0], +p[1] || 0).then(function () { step = 2; draw(); });
            } }),
            h('button', { class: 'btn ghost wide', text: 'Agora não', onclick: function () { step = 2; draw(); } })));
        } else {
          el.appendChild(h('div', { class: 'onb-body top' }, fridaImg('cacadora', 'badge huge'), h('h1', { class: 'display', text: 'Por onde começamos?' }),
            h('button', { class: 'bigopt', onclick: function () { finish(false); } }, h('b', { text: 'Do zero' }), h('span', { text: 'Nunca escrevi SQL, ou quero revisar tudo com calma.' })),
            h('button', { class: 'bigopt', onclick: function () { finish(true); } }, h('b', { text: 'Já sei um pouco' }), h('span', { text: 'Fazer um teste rápido e pular o que já sei.' })),
            h('p', { class: 'muted small center', text: 'Tudo funciona sem internet. Seu progresso fica salvo neste celular.' })));
        }
      }
      function finish(test) {
        S().name = name.trim().slice(0, 30); S().goal = goal; S().onboarded = true; Store.save();
        App.tab('trilha');
        if (test) setTimeout(Screens.placement, 300);
      }
      draw();
    });
  };

  function backHead(title) { return h('div', { class: 'backhead' }, h('button', { class: 'iconbtn', html: ICON.back, onclick: function () { App.back(); } }), h('div', { class: 'tb-title', text: title })); }
  Screens.backHead = backHead;
})();
