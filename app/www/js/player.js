/* Player de exercícios: usado por lições, Contra o Tempo, revisão, simulador, quizzes etc. */
var Player = (function () {

  function qText(it) { return h('div', { class: 'q', html: MD.inline(it.q || '').replace(/\n/g, '<br>') }); }
  function codeView(code, dark) { return h('div', { class: 'codeblock' + (dark ? ' dark' : '') }, h('pre', { html: MD.hlSQL(code) })); }
  function peekBtn(db, setup) {
    if (!db) return null;
    return h('button', { class: 'peek', onclick: function () { showSchemaSheet(db, setup); } }, icon('table'), ' Ver tabelas (' + db + ')');
  }

  /* Tabelas na própria tela: it.show = ['gatos', 'SELECT id, nome FROM tutores LIMIT 4', ...].
     Um nome solto mostra as primeiras linhas da tabela; um SELECT mostra exatamente o recorte pedido. */
  function showTables(it) {
    if (!it.show || !it.show.length || !it.db) return null;
    var box = h('div', { class: 'show-tabs' });
    it.show.forEach(function (spec) {
      var isName = /^\w+$/.test(spec);
      var code = isName ? 'SELECT * FROM ' + spec + ' LIMIT 6' : spec;
      var label = isName ? spec : ((spec.match(/\bFROM\s+(\w+)/i) || [])[1] || '');
      var slot = h('div', { class: 'show-tab' }, label ? h('div', { class: 'show-label' }, icon('table'), ' ', h('b', { text: label })) : null, h('div', { class: 'muted small', text: 'Carregando…' }));
      box.appendChild(slot);
      Engine.run({ db: it.db, setup: it.setup, code: code }).then(function (r) {
        slot.removeChild(slot.lastChild);
        if (r.error) { slot.appendChild(h('div', { class: 'err', text: r.error })); return; }
        var res = r.results[r.results.length - 1];
        if (isName) Engine.schema(it.db, it.setup).then(function (sc) { var t = (sc.tables || []).filter(function (x) { return x.name === spec; })[0]; if (t && res) { res.total = t.rows; } slot.appendChild(resultTable(res, { max: 6 })); fitShow(slot); });
        else {
          var tb = resultTable(res, { max: 12 }), ft = tb.querySelector && tb.querySelector('.res-foot');
          if (ft && /\bLIMIT\b/i.test(spec) && res) ft.textContent = 'primeiras ' + res.values.length + ' linhas da tabela';
          slot.appendChild(tb); fitShow(slot);
        }
      });
    });
    return box;
  }
  /* Recorte mais largo que a tela: deixa as células quebrarem linha nos espaços, para as colunas da direita não sumirem. */
  function fitShow(slot) {
    setTimeout(function () {
      var wr = slot.querySelector('.res-wrap'), tb = wr && wr.querySelector('table.res');
      if (tb && wr.clientWidth && wr.scrollWidth > wr.clientWidth + 1) tb.classList.add('tight');
    }, 0);
  }
  /* Botão "Ver tabelas" também quando o enunciado fala de uma tabela do banco, mesmo sem código. */
  var tableNames = {};
  function namesOf(db) {
    if (tableNames[db]) return tableNames[db];
    var src = (FR.datasets[db] && FR.datasets[db].sql) || '';
    var n = []; src.replace(/CREATE\s+(?:TABLE|VIEW)\s+(?:IF NOT EXISTS\s+)?(\w+)/gi, function (_, t) { n.push(t.toLowerCase()); });
    return (tableNames[db] = n);
  }
  function mentionsTable(it) {
    if (!it.db) return false;
    var txt = ((it.q || '') + ' ' + (it.opts || []).join(' ') + ' ' + (it.tokens || []).join(' ') + ' ' + JSON.stringify(it.pairs || [])).toLowerCase();
    return namesOf(it.db).some(function (t) { return new RegExp('\\b' + t + '\\b').test(txt); });
  }
  function peekFor(it) { return (it.show || it.code || it.t === 'predict' || mentionsTable(it)) ? peekBtn(it.db, it.setup) : null; }

  /* ------- dicas em degraus ------- */
  var KW = ['WITH', 'RECURSIVE', 'SELECT', 'DISTINCT', 'FROM', 'LEFT', 'RIGHT', 'FULL', 'INNER', 'CROSS', 'OUTER', 'JOIN', 'ON', 'USING', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'EXISTS', 'BETWEEN', 'LIKE', 'IS', 'NULL',
    'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'UNION', 'ALL', 'INTERSECT', 'EXCEPT', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'OVER', 'PARTITION', 'AS',
    'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'RETURNING', 'CONFLICT', 'DO', 'NOTHING', 'CREATE', 'TABLE', 'VIEW', 'INDEX', 'ALTER', 'ADD', 'DROP', 'BEGIN', 'COMMIT', 'ROLLBACK',
    'REFERENCES', 'ROWS', 'RANGE', 'GROUPS', 'PRECEDING', 'FOLLOWING', 'CURRENT', 'ROW', 'UNBOUNDED'];
  var KEEP_AFTER = { FROM: 1, JOIN: 1, INTO: 1, UPDATE: 1, TABLE: 1, WITH: 1, RECURSIVE: 1, REFERENCES: 1 };
  /** Esqueleto da solução: as cláusulas e funções na ordem, sem colunas, valores ou condições. */
  function skeletonOf(sol) {
    var src = String(sol || '').replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/'(?:[^']|'')*'/g, ' ? ').replace(/"(?:[^"]|"")*"/g, ' ? ');
    var toks = src.match(/[A-Za-z_][\w]*|\d+(?:\.\d+)?|\(|\)|;|[^\s\w()]+/g) || [];
    var out = [], prevKw = '';
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i], up = t.toUpperCase(), next = toks[i + 1];
      var isKw = KW.indexOf(up) >= 0 && up !== 'AS', piece;
      if (isKw) piece = up;
      else if (/^[A-Za-z_]/.test(t) && KEEP_AFTER[prevKw]) piece = t;
      else if (/^[A-Za-z_]/.test(t) && next === '(') piece = up;
      else if (t === '(' || t === ')' || t === ';') piece = t;
      else piece = '…';
      prevKw = isKw ? up : '';
      if (piece === '…' && out[out.length - 1] === '…') continue;
      out.push(piece);
    }
    var txt = out.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ;/g, ';')
      .replace(/\b([A-Za-z_]\w*) \(/g, function (m0, w) { return KW.indexOf(w.toUpperCase()) >= 0 ? m0 : w + '('; })
      .replace(/\b(FROM|JOIN|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|SELECT|SET|VALUES|UNION|UNION ALL|EXCEPT|INTERSECT|RETURNING|WITH)\b/g, '\n$1').replace(/\b(ON (?:DELETE|UPDATE))\s*\n(SET)\b/g, '$1 $2')
      .replace(/;/g, ';\n')
      .replace(/(LEFT|RIGHT|FULL|INNER|CROSS|OUTER|UNION|INSERT|DELETE|ALL)\s*\n(JOIN|FROM|SELECT|ALL)/g, '$1 $2').replace(/(LEFT|RIGHT|FULL|INNER|CROSS)\s*\n(OUTER)/g, '$1 $2')
      .replace(/\(\s*\n/g, '(').replace(/ {2,}/g, ' ');
    return txt.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join('\n');
  }
  function tablesOf(sol) {
    var src = String(sol || '').replace(/'(?:[^']|'')*'/g, ' ');
    var ctes = {}, out = [], m, re = /\b([A-Za-z_]\w*)\s*(?:\([^()]*\))?\s+AS\s*(?:NOT\s+)?(?:MATERIALIZED\s*)?\(/gi;
    while ((m = re.exec(src))) ctes[m[1].toLowerCase()] = 1;
    var re2 = /\b(?:FROM|JOIN|INTO|UPDATE)\s+([A-Za-z_]\w*)/gi;
    while ((m = re2.exec(src))) { var n = m[1]; if (!ctes[n.toLowerCase()] && !/^(SELECT|LATERAL|SET)$/i.test(n) && out.indexOf(n) < 0) out.push(n); }
    return out;
  }
  /** Lista de dicas: as do conteúdo; sem elas, as tabelas da solução; e, por último, o esqueleto da solução. */
  function hintList(it) {
    var list = [].concat(it.hints || (it.hint ? [it.hint] : [])).map(function (x) { return { md: x }; });
    if (it.t !== 'query' || !it.sol) return list;
    if (!list.length) {
      var tb = tablesOf(it.sol);
      if (tb.length) list.push({ md: (tb.length === 1 ? 'Comece pela tabela ' : 'Você vai precisar das tabelas ') + tb.map(function (t) { return '`' + t + '`'; }).join(tb.length === 2 ? ' e ' : ', ') + '. Abra "Ver tabelas" e ache as colunas que o enunciado cita.' });
    }
    if (!it.broken) { var sk = skeletonOf(it.sol); if (sk && sk.length > 8) list.push({ md: 'Esqueleto de uma solução (complete os "…"):', code: sk }); }
    return list;
  }
  function makeHints(it) {
    var hints = hintList(it), hi = 0;
    var box = h('div', { class: 'hints' });
    var btn = hints.length ? h('button', { class: 'hintbtn', onclick: function () { reveal(); } }, icon('bulb'), h('span', { text: ' Dica' + (hints.length > 1 ? ' (' + hints.length + ')' : '') })) : null;
    function reveal() {
      if (hi >= hints.length) return false;
      var x = hints[hi++];
      var el = h('div', { class: 'hint' }, h('div', { html: '💡 ' + MD.inline(x.md) }), x.code ? codeView(x.code) : null);
      box.appendChild(el);
      if (btn) { if (hi >= hints.length) btn.remove(); else btn.lastChild.textContent = ' Outra dica (' + (hints.length - hi) + ')'; }
      setTimeout(function () { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } }, 50);
      return true;
    }
    return { btn: btn, box: box, reveal: reveal, left: function () { return hints.length - hi; }, used: function () { return hi; } };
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
      qText(it), showTables(it), it.code ? codeView(it.code, ctx.dark) : null, peekFor(it), opts);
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
    var el = h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Complete a lacuna' }), qText(it), showTables(it), h('div', { class: 'codeblock fill' + (ctx.dark ? ' dark' : '') }, pre), peekBtn(it.db, it.setup),
      it.hint ? h('button', { class: 'hintbtn', onclick: function (e) { e.target.replaceWith(h('div', { class: 'hint', text: '💡 ' + it.hint })); } }, icon('bulb'), ' Dica') : null);
    setTimeout(function () { if (!ctx.timed) return; inp.focus(); }, 50);
    return {
      el: el, check: function () {
        inp.disabled = true;
        var v = normAnswer(inp.value, it.case);
        var ok = it.a.some(function (a) { return normAnswer(a, it.case) === v; });
        inp.classList.add(ok ? 'right' : 'wrong');
        return Promise.resolve({ ok: ok, correctText: it.a[0], codeAns: parts[0] + it.a[0] + (parts[1] || '') });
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
    var api = { el: h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Monte a consulta' }), qText(it), showTables(it), peekFor(it), line, bank) };
    draw();
    api.check = function () {
      api.locked = true;
      var got = chosen.map(function (x) { return x.t; }).join(' ').replace(/\s+/g, ' ').trim();
      var want = it.tokens.join(' ').replace(/\s+/g, ' ').trim();
      var ok = normAnswer(got) === normAnswer(want);
      line.classList.add(ok ? 'right' : 'wrong');
      return Promise.resolve({ ok: ok, correctText: it.tokens.join(' '), codeAns: it.tokens.join(' ') });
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
      el: h('div', { class: 'ex' }, h('div', { class: 'kind', text: 'Ligue os pares' }), qText(it), showTables(it), peekFor(it), h('div', { class: 'match' }, colL, colR)),
      check: function () { return Promise.resolve({ ok: mistakes === 0, soft: true, mistakes: mistakes, pairs: it.pairs }); },
      autoOnly: true
    };
  };
  /* Partes de nível 0 (fora de parênteses e textos) do último SELECT: a lista de colunas e se há ORDER BY. */
  function outerSelect(src) {
    var depth = 0, sel = -1, from = -1, order = false, re = /\(|\)|\b(SELECT|FROM|ORDER\s+BY)\b/gi, m;
    while ((m = re.exec(src))) {
      if (m[0] === '(') depth++;
      else if (m[0] === ')') depth--;
      else if (depth === 0) {
        var k = m[1].toUpperCase();
        if (k === 'SELECT') { sel = re.lastIndex; from = -1; order = false; }
        else if (k === 'FROM' && sel >= 0 && from < 0) from = m.index;
        else if (k !== 'SELECT' && k !== 'FROM') order = true;
      }
    }
    return { list: sel < 0 ? '' : src.slice(sel, from < 0 ? src.length : from), order: order };
  }
  /** Explica em português o que difere entre o resultado de quem estuda e o esperado, com a causa provável. */
  function diagnose(g, it, code) {
    var info = g.info || {}, got = info.got, want = info.want;
    var pre = it.check ? 'Conferindo a tabela depois do seu comando: ' : '';
    var src = String(code || '').replace(/'(?:[^']|'')*'/g, "''").replace(/--[^\n]*/g, ' ');
    var has = function (re) { return re.test(src); };
    var cap = function (t) { return pre ? pre + t : t.charAt(0).toUpperCase() + t.slice(1); };
    var outer = outerSelect(src);
    var nullEq = has(/(?:[^<>!]=|<>|!=)\s*NULL\b/i) ? ' Atenção: = NULL e <> NULL nunca dão verdadeiro; use IS NULL ou IS NOT NULL.' : '';
    var dq = has(/"[^"]*"/) ? ' Se escreveu algum texto entre aspas duplas, troque por simples: "assim" é nome de coluna, \'assim\' é texto.' : '';
    var some = function (list) { return list.slice(0, 3).join('; ') + '?'; };
    switch (g.reason) {
      case 'cols':
        var c0 = cap('seu resultado tem ' + pl(got, 'coluna', 'colunas') + ' e o esperado tem ' + want + '. ');
        if (got > want) return c0 + (/^\s*(distinct\s+)?\*/i.test(outer.list) ? 'O SELECT * traz todas as colunas; liste só as pedidas, na ordem do enunciado.' : 'Devolva só as colunas pedidas, na ordem do enunciado.');
        var miss = '';
        outer.list.split(/,(?![^()]*\))/).some(function (p) {
          var mm = p.trim().match(/^([\w.]+)\s+(?!AS\b)([A-Za-z_]\w*)$/i);
          if (mm) miss = ' Em "' + mm[1] + ' ' + mm[2] + '", faltou uma vírgula? Sem ela, o SQL lê ' + mm[2] + ' como apelido de ' + mm[1] + '.';
          return !!mm;
        });
        return c0 + 'Faltou coluna: releia o enunciado e liste todas as pedidas, na ordem.' + miss;
      case 'rows':
        if (it.check) return pre + (got === 1 ? 'ficou 1 linha' : 'ficaram ' + got + ' linhas') + ', mas o esperado ' + (want === 1 ? 'é 1' : 'são ' + want) + '. ' +
          (has(/\b(UPDATE|DELETE)\b[\s\S]*\bWHERE\b/i) ? 'Confira o WHERE do seu comando: ele atingiu linhas demais ou de menos?'
            : has(/\bINSERT\b/i) ? 'Confira quantas linhas o seu INSERT incluiu (e se algum id repetido foi recusado ou substituiu outra linha).'
              : 'Confira se o seu comando incluiu ou apagou as linhas certas.') + nullEq;
        var strCmp = has(/(?:=|<>|!=|\bIN\s*\(|\bLIKE)\s*''/i), innerJoin = has(/\bJOIN\b/i) && !has(/\bLEFT\s+(OUTER\s+)?JOIN\b/i);
        if (got === 0) return 'Sua consulta não devolveu nenhuma linha; o esperado tem ' + pl(want, 'linha', 'linhas') + '. ' +
          (nullEq ? nullEq.slice(1) : 'O filtro está restritivo demais?' + (strCmp ? ' Lembre que texto no = diferencia maiúsculas e acentos (\'frida\' ≠ \'Frida\').' : '') +
            (innerJoin ? ' Com JOIN comum, quem não tem par já some antes do WHERE (talvez seja caso de LEFT JOIN).' : '')) + dq;
        var r0 = 'Seu resultado tem ' + pl(got, 'linha', 'linhas') + ' e o esperado tem ' + want + '. ', h = [];
        var agg = /\b(COUNT|SUM|AVG|MIN|MAX|TOTAL|GROUP_CONCAT)\s*\(/i.test(outer.list) && !/\bOVER\b/i.test(outer.list);
        var txt = strCmp ? ' (texto no = diferencia maiúsculas e acentos)' : '';
        if (got < want) {
          if (got === 1 && agg && !has(/\bGROUP\s+BY\b/i)) return r0 + 'Uma agregação (COUNT, SUM, AVG…) sem GROUP BY resume tudo numa linha só. Para ter uma linha por grupo, agrupe com GROUP BY pela coluna do grupo.';
          if (has(/\bLIMIT\b/i)) h.push('Confira o número do LIMIT (e do OFFSET).');
          if (has(/\bGROUP\s+BY\b/i)) h.push('O GROUP BY tem todas as colunas que formam os grupos?');
          if (has(/\b(WHERE|HAVING)\b/i)) h.push('O filtro cortou demais' + txt + '? NULL não passa em comparações comuns.');
          if (innerJoin) h.push('O JOIN some com quem não tem par: talvez seja caso de LEFT JOIN.');
          if (has(/\bDISTINCT\b|\bUNION\b(?!\s+ALL)/i)) h.push('DISTINCT e UNION tiram as linhas repetidas.');
          return r0 + 'Faltou linha. ' + (h.length ? h.slice(0, 3).join(' ') : 'Releia o enunciado e veja o que deveria aparecer.') + nullEq + dq;
        }
        var f = [];
        if (!has(/\b(WHERE|HAVING)\b/i)) f.push('um filtro (WHERE)');
        if (!has(/\bLIMIT\b/i)) f.push('um LIMIT');
        if (!has(/\bDISTINCT\b/i)) f.push('um DISTINCT');
        if (has(/\b(WHERE|HAVING)\b/i)) h.push('O filtro deixou passar demais' + txt + '?');
        if (f.length) h.push('Faltou ' + (f.length > 1 ? f.slice(0, -1).join(', ') + ' ou ' + f[f.length - 1] : f[0]) + '?');
        if (has(/\bLIMIT\b/i)) h.push('Confira o número do LIMIT.');
        if (has(/\bJOIN\b/i)) h.push('O JOIN pode estar duplicando linhas: confira a condição do ON.');
        if (has(/\bGROUP\s+BY\b/i)) h.push('O GROUP BY tem coluna a mais?');
        return r0 + 'Sobrou linha. ' + h.slice(0, 3).join(' ') + nullEq + dq;
      case 'values':
        var u = g.user, e = g.expected;
        if (u && e && u.values && e.values && u.values.length === e.values.length && u.values.length) {
          var sortRow = function (r) { return JSON.stringify(r.map(function (v) { return typeof v === 'number' ? Math.round(v * 100) / 100 : v === null ? null : String(v); }).sort()); };
          var A = u.values.map(sortRow).sort().join('|'), B = e.values.map(sortRow).sort().join('|');
          if (A === B) return cap('os valores estão certos, mas as colunas estão em outra ordem. Siga a ordem de colunas que o enunciado pede.');
        }
        var v0 = cap('a quantidade de linhas e colunas bate, mas alguns valores estão diferentes. ');
        if (it.check) return v0 + (has(/\bUPDATE\b/i) ? 'Confira o SET e se o WHERE do UPDATE pegou as linhas certas.' : has(/\bINSERT\b/i) ? 'Confira os valores do INSERT, na ordem das colunas.' : 'Confira as expressões e os valores do seu comando.') + nullEq + dq;
        var tip = '';
        if (has(/[\w)]\s*\/\s*[\w(]/) && !has(/\d\.\d|\bCAST\s*\([^)]*REAL/i)) tip = ' Se tem divisão: entre números inteiros o SQLite corta as casas decimais (7 / 2 dá 3); use 7.0 / 2 ou multiplique por 1.0.';
        else if (has(/\bLIMIT\b/i) && outer.order) tip = ' Com LIMIT, é o ORDER BY que decide quais linhas entram: confira a coluna e o sentido (ASC ou DESC).';
        return v0 + 'Compare com o esperado: confira filtros, contas, arredondamentos e o tratamento de NULL.' + tip + nullEq + dq;
      case 'order':
        return 'Os valores estão certos, mas a ordem das linhas não é a pedida. ' + (outer.order ? 'Confira a coluna do ORDER BY, o sentido (ASC ou DESC) e o critério de desempate.' : 'Sem ORDER BY no fim da consulta, o banco devolve as linhas em qualquer ordem: inclua um.');
      case 'noresult': return 'Sua consulta não devolveu uma tabela. Faltou um SELECT no final?';
      case 'big': return 'O resultado ficou grande demais. Confira as condições de JOIN (um JOIN sem ON combina todas as linhas com todas) e os filtros.';
    }
    return 'O resultado não confere.';
  }
  /** Itens com testes de comportamento: diz quais testes falharam (os rótulos já dizem o que era esperado). */
  function probeReason(g) {
    var want = (g.expected && g.expected.values) || [], got = (g.user && g.user.values) || [], bad = [];
    want.forEach(function (r, i) { var u = got[i]; if (!u || String(u[1]) !== String(r[1])) bad.push('"' + r[0] + '" deu ' + (u ? u[1] : '?')); });
    return (bad.length === 1 ? '1 teste' : bad.length + ' testes') + ' de ' + want.length + ' não ' + (bad.length === 1 ? 'deu' : 'deram') + ' o esperado: ' +
      bad.slice(0, 4).join('; ') + (bad.length > 4 ? '; …' : '') + '. A tabela "Testes no seu banco" mostra todos.';
  }
  R.query = function (it, ctx) {
    var out = h('div', { class: 'q-out' });
    var ed = sqlEditor({ value: it.starter || it.broken || '', db: it.db, setup: it.setup, dark: ctx.dark, onChange: function (v) { ctx.ready(v.trim().length > 0); }, onRun: run });
    function run() {
      clear(out).appendChild(h('div', { class: 'muted', text: 'Executando…' }));
      return Engine.run({ db: it.db, setup: it.setup, code: ed.value }).then(function (r) {
        clear(out);
        if (r.error) { out.appendChild(h('div', { class: 'err', text: traduzErro(r.error, ed.value) })); return; }
        var list = r.results;
        if (!list.length) out.appendChild(h('div', { class: 'muted', text: 'Nada para mostrar.' }));
        list.slice(-3).forEach(function (x) { out.appendChild(resultTable(x, { max: 60 })); });
      });
    }
    var hl = makeHints(it);
    var el = h('div', { class: 'ex ex-query' },
      h('div', { class: 'kind', text: it.broken ? 'Conserte a consulta' : 'Escreva a consulta' }), qText(it), showTables(it),
      h('div', { class: 'q-bar' }, peekBtn(it.db, it.setup), hl.btn),
      hl.box, ed.el,
      h('div', { class: 'q-actions' }, h('button', { class: 'btn small', onclick: run }, icon('play'), ' Executar')), out);
    var api = { el: el, editor: ed, query: true, revealHint: hl.reveal, hintsLeft: hl.left, hintsUsed: hl.used };
    api.check = function () {
      var code = ed.value;
      return Engine.grade({ db: it.db, setup: it.setup, code: code, sol: it.sol, check: it.check, probes: it.probes, ordered: it.ordered }).then(function (g) {
        clear(out);
        if (g.shown && g.shown.length) g.shown.filter(function (x) { return x.columns.length; }).slice(-2).forEach(function (x) { out.appendChild(resultTable(x, { max: 60 })); });
        // testes de comportamento: mostra o que o banco de quem estuda aceitou e recusou
        if (it.probes && g.user && g.user.values) {
          var want = (g.expected && g.expected.values) || [];
          var rows = g.user.values.map(function (r, i) { return [r[0], r[1], want[i] && String(want[i][1]) === String(r[1]) ? '✓' : '✗']; });
          out.appendChild(h('div', { class: 'muted small', text: 'Testes no seu banco:' }));
          out.appendChild(resultTable({ columns: ['teste', 'resultado', 'ok'], values: rows, total: rows.length }, { max: 60 }));
        }
        var reason = '';
        if (g.error) reason = (g.internal ? g.error : traduzErro(g.error, code));
        else if (!g.ok && it.probes) reason = probeReason(g);
        else if (!g.ok) reason = diagnose(g, it, code);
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
    var idx = 0, correct = 0, answered = 0, wrongKeys = [], firstTry = {}, combo = 0, bestCombo = 0, score = 0, t0 = Date.now(), queriesOk = 0;
    var toReview = cfg.showReview !== false; // testes de nível e o mistério não mandam itens para a Revisão
    var requeued = {};
    var timeLeft = cfg.timer ? cfg.timer.seconds : 0, timerId = null, ended = false, paused = false;
    var useHearts = cfg.hearts && !Store.s.settings.zen;
    Store.beginSession(); // XP e ofensiva contam para o dia em que a sessão começou, mesmo se terminar depois da meia-noite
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
          var again = !!requeued[key]; // segunda volta do item na sessão (depois de errar ou de ver a solução)
          if (res.ok) {
            if (attempts === 1 && !again) correct++;
            combo++; bestCombo = Math.max(bestCombo, combo);
            if (cfg.timer) { score += Math.round((cfg.timer.points || 10) * (1 + Math.min(combo, 10) * 0.1)); timeLeft += cfg.timer.bonus || 0; }
            Sound.ok();
          } else {
            combo = 0;
            if (attempts === 1 && !again) { wrongKeys.push(key); if (useHearts) { Store.losePet(); drawPets(); } }
            if (cfg.timer) timeLeft -= cfg.timer.penalty || 0;
            Sound.bad();
          }
          if (attempts === 1 && !again) { answered++; Store.s.stats.answered++; if (res.ok) Store.s.stats.correct++; }
          if (res.ok && curItem.t === 'query' && !again) {
            Store.s.stats.queries++; queriesOk++;
            if (attempts > 1) Store.s.stats.persist++; // acertou depois de errar, sem ver a solução
          }
          // Revisão espaçada: conta só a primeira resposta do item na sessão. Errou → volta amanhã; acertou → sobe de caixa (se estava na hora).
          if (key && toReview && attempts === 1 && !again) Store.markItem(key, res.ok);
          if (attempts === 1 && !again) Store.save(); // se o app for fechado no meio, o erro já está guardado para a Revisão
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
        var retry = !res.ok && (res.query || res.retry);
        var box = h('div', { class: 'fb ' + (res.ok ? 'ok' : 'bad') });
        box.appendChild(h('div', { class: 'fb-top' }, fridaImg(mood, 'fb-img'), h('div', null, h('div', { class: 'fb-title', text: title }),
          !res.ok && res.reason ? h('div', { class: 'fb-reason', text: res.reason }) : null,
          !res.ok && !res.query && res.correctText !== undefined && !res.soft && !res.codeAns ? h('div', { class: 'fb-ans', html: 'Resposta: <b>' + MD.inline(String(res.correctText)) + '</b>' }) : null,
          res.soft && res.mistakes ? h('div', { class: 'fb-reason', text: pl(res.mistakes, 'tentativa errada', 'tentativas erradas') + ' até ligar tudo.' }) : null)));
        // fill e order: a resposta certa inteira, como código
        if (!res.ok && res.codeAns) box.appendChild(h('div', { class: 'fb-code' }, h('div', { class: 'muted small', text: 'O certo seria:' }), codeView(res.codeAns)));
        // match com erros: os pares certos, para reler com calma
        if (res.soft && res.mistakes && res.pairs) box.appendChild(h('div', { class: 'fb-pairs' }, res.pairs.map(function (p) { return h('div', { class: 'fb-pair' }, h('span', { html: MD.inline(String(p[0])) }), h('b', { text: ' → ' }), h('span', { html: MD.inline(String(p[1])) })); })));
        // a explicação aparece sempre, menos quando ainda dá para tentar de novo (ela costuma entregar a resposta)
        if (curItem.exp && !retry) box.appendChild(h('div', { class: 'fb-exp', html: MD.inline(curItem.exp).replace(/\n/g, '<br>') }));
        var btns = h('div', { class: 'fb-btns' });
        if (retry) {
          var hintsLeft = cur.hintsLeft ? cur.hintsLeft() : 0;
          // primeiro as dicas, uma por vez; a solução fica para depois de duas tentativas ou de usar todas as dicas
          var solOpen = attempts >= 2 || (!hintsLeft && !!cur.hintsLeft); // sem dicas (ex.: resposta do mistério): a resposta só aparece depois do segundo erro
          if (res.expected) {
            var expBox = h('div', { class: 'fb-expected' });
            btns.appendChild(h('button', { class: 'btn ghost', text: 'Ver resultado esperado', onclick: function (e) { e.target.remove(); expBox.appendChild(h('div', { class: 'muted', text: 'Resultado esperado:' })); expBox.appendChild(resultTable(res.expected, { max: 30 })); } }));
            box.appendChild(expBox);
          }
          if (hintsLeft) btns.appendChild(h('button', { class: 'btn', text: cur.hintsUsed && cur.hintsUsed() ? 'Outra dica' : 'Ver uma dica', onclick: function () { fs.close(); cur.revealHint(); checkBtn.disabled = false; } }));
          if (solOpen) btns.appendChild(h('button', { class: 'btn', text: curItem.sol ? 'Ver solução' : 'Ver resposta', onclick: function () {
            fs.close();
            var solBox = sheet(h('div', null, h('h2', { text: curItem.sol ? 'Uma solução possível' : 'Resposta' }), curItem.sol ? codeView(curItem.sol) : h('p', { class: 'fb-ans', html: '<b>' + MD.esc(String((curItem.a || [''])[0])) + '</b>' }), curItem.exp ? h('div', { class: 'fb-exp', html: MD.inline(curItem.exp) }) : null,
              cfg.requeue && !requeued[curItem._key] ? h('p', { class: 'muted small', text: 'Este exercício volta no fim da sessão para você escrever de novo, e depois aparece na Revisão.' }) : null,
              h('button', { class: 'btn primary wide', text: 'Entendi, continuar', onclick: function () { solBox.close(); } })), { onClose: function () { next(true); } });
          } }));
          else btns.appendChild(h('div', { class: 'muted small fb-note', text: hintsLeft ? 'Tente com a dica. A solução fica disponível se errar de novo.' : 'A resposta fica disponível se errar de novo.' }));
          btns.appendChild(h('button', { class: 'btn primary', text: 'Tentar de novo', onclick: function () { fs.close(); checkBtn.disabled = false; } }));
        } else {
          // acertou uma consulta: comparar com a solução de referência ensina outro jeito de escrever
          if (res.ok && res.query && curItem.sol) {
            var cmp = h('div', { class: 'fb-expected' });
            btns.appendChild(h('button', { class: 'btn ghost', text: 'Comparar com a solução', onclick: function (e) { e.target.remove(); cmp.appendChild(h('div', { class: 'muted small', text: 'Uma solução possível (a sua pode ser diferente e estar certa):' })); cmp.appendChild(codeView(curItem.sol)); } }));
            box.appendChild(cmp);
          }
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
        var res = { correct: correct, answered: answered, total: scored, wrong: wrongKeys, ms: ms, score: score, bestCombo: bestCombo, queriesOk: queriesOk };
        res.acc = answered ? correct / answered : 1;
        Store.s.stats.minutes += Math.round(ms / 60000);
        Store.s.stats.sessions++;
        var extra = cfg.onFinish ? cfg.onFinish(res) || {} : {};
        Store.endSession();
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
          res.wrong.length && toReview ? h('p', { class: 'muted small', text: (res.wrong.length === 1 ? '1 item foi' : res.wrong.length + ' itens foram') + ' para a sua Revisão.' }) : null,
          h('button', { class: 'btn primary wide', text: 'Continuar', onclick: function () { App.pop(); if (extra.then) extra.then(); } }),
          extra.again ? h('button', { class: 'btn ghost wide', text: 'Jogar de novo', onclick: function () { App.pop(); extra.again(); } }) : null);
        body.appendChild(el);
      }
      scr.onLeave = function () { Store.endSession(); };
      scr.onBack = function () { if (Overlay.stack.length) { var top = Overlay.stack[Overlay.stack.length - 1]; if (!top.noBack) top.close(); return true; } quit(); return true; };
      show();
      if (cfg.timer) startTimer();
      if (cfg.timer) updateScore();
    });
  }
  function statBox(label, val, color) { return h('div', { class: 'stat c-' + color }, h('div', { class: 'stat-v', text: val }), h('div', { class: 'stat-l', text: label })); }
  function fmtTime(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

  return { start: start, R: R, statBox: statBox, fmtTime: fmtTime, codeView: codeView, makeHints: makeHints };
})();
