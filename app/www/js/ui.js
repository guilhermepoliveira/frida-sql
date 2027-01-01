/* Utilidades de interface: elementos, ícones, sons, modais, editor SQL, tabelas. */
/** Número com a palavra no singular ou no plural: pl(1, 'item', 'itens') → '1 item'. */
function pl(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
function h(tag, attrs) {
  var el = document.createElement(tag);
  if (attrs) for (var k in attrs) {
    var v = attrs[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}
function add(el, c) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
  el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
}
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function fmtNum(n) { return Number(n).toLocaleString('pt-BR'); }

/* Ponte com o Android (só existe no app instalado) */
var Native = {
  ok: !!(window.FridaNative && window.FridaNative.isNative),
  call: function (fn) { if (!Native.ok) return undefined; try { var f = window.FridaNative[fn]; return f.apply(window.FridaNative, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; } },
  reminder: function () { if (!Native.ok) return null; try { return JSON.parse(Native.call('getReminder')); } catch (e) { return null; } },
  askPermission: function () {
    return new Promise(function (res) {
      if (!Native.ok) return res(false);
      window.fridaNotifResult = function (ok) { window.fridaNotifResult = null; res(!!ok); };
      Native.call('requestNotifications');
    });
  },
  study: function () { if (!Native.ok || !window.Store || !Store.s) return; Native.call('setStudy', Store.s.streak.last || '', Store.s.streak.n || 0, Store.s.name || ''); if (window.FridaNative && FridaNative.setFreezes) Native.call('setFreezes', Store.s.streak.freezes || 0); }
};
function syncBars() {
  if (!Native.ok) return;
  var top = document.querySelector('#app > .screen:last-child');
  var dark = document.body.classList.contains('dark');
  if (top && top.classList.contains('onb')) return Native.call('bars', '#FF9DB2', true);
  if (top && top.classList.contains('term')) return Native.call('bars', '#141213', false);
  Native.call('bars', dark ? '#171416' : '#FFF6EA', !dark);
}
function fmtHM(h, m) { return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }

var ICON = {
  fire: '<svg viewBox="0 0 24 24"><path fill="#FF8A5C" d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.4-5.3.2 1.6.9 2.6 2 3.1-.6-3.2-.2-6 .6-8.8z"/><path fill="#F2C14E" d="M12 12c.6 1.9 2.5 2.4 2.5 4.6a2.5 2.5 0 0 1-5 0c0-1.3.7-2.2 1.4-2.9.1.8.5 1.2 1 1.4-.2-1.2 0-2.2.1-3.1z"/></svg>',
  gem: '<svg viewBox="0 0 24 24"><path fill="#C8CAE6" d="M6 3h12l4 6-10 12L2 9z"/><path fill="#9C9FD0" d="M2 9h20L12 21z"/><path fill="#fff" opacity=".6" d="M6 3l3 6H2zm6 0l3 6H9z"/></svg>',
  fish: '<svg viewBox="0 0 24 24"><path fill="#FF9DB2" d="M3 12c3-5 9-6 13-3l4-3v12l-4-3c-4 3-10 2-13-3z"/><circle cx="8" cy="11" r="1.3" fill="#151314"/></svg>',
  fishOff: '<svg viewBox="0 0 24 24"><path fill="#ccc" d="M3 12c3-5 9-6 13-3l4-3v12l-4-3c-4 3-10 2-13-3z"/><circle cx="8" cy="11" r="1.3" fill="#888"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path fill="#F2C14E" d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>',
  starOff: '<svg viewBox="0 0 24 24"><path fill="#00000022" d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7 5.8 21.2l1.4-7L2 9.4l7-.8z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
  path: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 20c0-4 12-4 12-8S6 8 6 4"/><circle cx="6" cy="4" r="2.2" fill="currentColor"/><circle cx="18" cy="12" r="2.2" fill="currentColor"/><circle cx="6" cy="20" r="2.2" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>',
  flask: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path fill="currentColor" d="M7 15h10l2 4.5H5z" opacity=".5"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/></svg>',
  paw: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="5" ry="4.2" fill="currentColor"/><circle cx="5.5" cy="10.5" r="2.2" fill="currentColor"/><circle cx="9.5" cy="6.5" r="2.2" fill="currentColor"/><circle cx="14.5" cy="6.5" r="2.2" fill="currentColor"/><circle cx="18.5" cy="10.5" r="2.2" fill="currentColor"/></svg>',
  table: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" d="M3 9h18M9 9v11"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20.5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 9v4l3 2M9 2h6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>'
};
function icon(name, cls) { return h('span', { class: 'ico ' + (cls || ''), html: ICON[name] || '' }); }

var MOODS = {
  inocente: { label: 'Inocente', line: 'Que vaso?', color: 'pink' },
  desconfiada: { label: 'Desconfiada', line: 'Que barulho foi esse?', color: 'mustard' },
  ofendida: { label: 'Ofendida', line: 'Você me tirou do colo.', color: 'lavender' },
  cacadora: { label: 'Caçadora', line: 'Mosca. Dois metros.', color: 'mint' },
  faminta: { label: 'Faminta', line: 'Faz dez minutos que não como!', color: 'orange' },
  derretida: { label: 'Derretida', line: 'Só mais um pouquinho.', color: 'pink' }
};
function moodKey(m) { m = String(m || 'inocente').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return MOODS[m] ? m : 'inocente'; }
function fridaImg(mood, cls) { mood = moodKey(mood); return h('img', { class: 'frida ' + (cls || ''), src: 'img/frida-' + (mood || 'inocente') + '.png', alt: 'Frida ' + ((MOODS[mood] || {}).label || '') }); }

var FALAS = {
  certo: ['Isso! Pegou a mosca.', 'Ronrom aprovado.', 'Acertou em cheio.', 'Mandou bem. Mereço um sachê por isso.', 'Perfeito. Eu teria feito igual.', 'Sim! Patinha pra cima.', 'Que orgulho. Vou derrubar algo pra comemorar.', 'Exato!', 'Consulta limpa como pelo recém-lambido.'],
  errado: ['Hmm. Não foi dessa vez.', 'Quase. Respira e tenta de novo.', 'Eu também já errei, uma vez. Em 2019.', 'Não era isso, mas errar faz parte.', 'Essa me deixou desconfiada.', 'Opa. Vamos ver o porquê.'],
  combo: ['Sequência boa!', 'Você está pegando fogo.', 'Imparável.', 'Isso é ritmo de gato caçando.']
};

var Sound = (function () {
  var ctx = null;
  function c() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return ctx; }
  function tone(freq, t0, dur, type, vol) {
    var a = c(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, a.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  function on() { return Store.s.settings.sound; }
  function vib(p) { if (!Store.s.settings.vibrate) return; if (Native.ok) { Native.call('vibrate', Array.isArray(p) ? p.reduce(function (a, b) { return a + b; }, 0) : p); return; } if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
  return {
    ok: function () { if (on()) { tone(660, 0, 0.12, 'triangle'); tone(990, 0.09, 0.2, 'triangle'); } vib(20); },
    bad: function () { if (on()) { tone(220, 0, 0.18, 'square', 0.08); tone(180, 0.12, 0.25, 'square', 0.07); } vib([40, 40, 60]); },
    tap: function () { if (on()) tone(880, 0, 0.05, 'sine', 0.06); if (Native.ok && Store.s.settings.vibrate) Native.call('tick'); },
    win: function () { if (on()) [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.11, 0.25, 'triangle', 0.16); }); vib([30, 50, 30]); },
    tick: function () { if (on()) tone(1200, 0, 0.03, 'sine', 0.04); },
    meow: function () { if (!on()) return; var a = c(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(500, a.currentTime); o.frequency.linearRampToValueAtTime(900, a.currentTime + 0.15); o.frequency.linearRampToValueAtTime(420, a.currentTime + 0.45); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.06, a.currentTime + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.5); var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; o.connect(f); f.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.55); }
  };
})();

function toast(msg, mood) {
  var t = h('div', { class: 'toast' }, mood ? fridaImg(mood, 'mini') : null, h('span', { text: msg }));
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add('show'); }, 10);
  setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 300); }, 2600);
}

var Overlay = { stack: [] };
function sheet(content, opts) {
  opts = opts || {};
  var bg = h('div', { class: 'sheet-bg' });
  var box = h('div', { class: 'sheet ' + (opts.cls || '') }, h('div', { class: 'sheet-grip' }), content);
  bg.appendChild(box);
  var closed = false;
  // durante a animação de saída a folha não aceita mais toques: um toque duplo em "Continuar" pulava o exercício seguinte
  function close() { if (closed) return; closed = true; bg.classList.remove('show'); bg.style.pointerEvents = 'none'; setTimeout(function () { bg.remove(); }, 250); var i = Overlay.stack.indexOf(api); if (i >= 0) Overlay.stack.splice(i, 1); if (opts.onClose) opts.onClose(); }
  var api = { close: close, el: box, noBack: !!opts.sticky };
  if (!opts.sticky) bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
  document.body.appendChild(bg);
  Overlay.stack.push(api);
  setTimeout(function () { bg.classList.add('show'); }, 10);
  return api;
}
function confirmBox(title, text, okLabel, cancelLabel, mood) {
  return new Promise(function (res) {
    var s = sheet(h('div', { class: 'confirm' },
      fridaImg(mood || 'desconfiada', 'badge'),
      h('h2', { text: title }), text ? h('p', { text: text }) : null,
      h('button', { class: 'btn primary', text: okLabel || 'Sim', onclick: function () { res(true); s.close(); } }),
      h('button', { class: 'btn ghost', text: cancelLabel || 'Cancelar', onclick: function () { s.close(); res(false); } })
    ), { onClose: function () { res(false); } });
  });
}

/* Tabela de resultado */
function fmtCell(v) {
  if (v === null || v === undefined) return h('span', { class: 'null', text: 'NULL' });
  if (v instanceof Uint8Array) return h('span', { class: 'null', text: '[blob]' });
  if (typeof v === 'number') return h('span', { class: 'num', text: String(Number.isInteger(v) ? v : Math.round(v * 1e8) / 1e8) });
  return document.createTextNode(String(v));
}
/* Célula com texto longo: quebra de linha permitida depois de @ . , / _ (e-mails e listas ficam legíveis). */
function longCell(v) {
  var td = h('td', { class: 'long' });
  v.split(/([@.,\/_])/).forEach(function (part, i) { if (!part) return; td.appendChild(document.createTextNode(part)); if (i % 2) td.appendChild(document.createElement('wbr')); });
  return td;
}
function resultTable(r, opts) {
  opts = opts || {};
  if (!r) return h('div', { class: 'res-empty', text: 'Sem resultado.' });
  if (!r.columns || !r.columns.length) {
    return h('div', { class: 'res-msg' }, icon('check'), ' Comando executado' + (r.changes ? ' · ' + pl(r.changes, 'linha afetada', 'linhas afetadas') : '') + '.');
  }
  var wrap = h('div', { class: 'res-wrap' });
  var t = h('table', { class: 'res' });
  t.appendChild(h('tr', null, r.columns.map(function (c) { return h('th', { text: c }); })));
  var max = opts.max || 200;
  r.values.slice(0, max).forEach(function (row) { t.appendChild(h('tr', null, row.map(function (v) { return typeof v === 'string' && v.length > 24 ? longCell(v) : h('td', null, fmtCell(v)); }))); });
  wrap.appendChild(t);
  var total = r.total !== undefined ? r.total : r.values.length;
  var foot = total + (total === 1 ? ' linha' : ' linhas') + (total > Math.min(max, r.values.length) ? ' (mostrando ' + Math.min(max, r.values.length) + ')' : '');
  return h('div', { class: 'res-box' }, wrap, h('div', { class: 'res-foot', text: foot }));
}

/* Esquema do banco */
var schemaCache = {};
function getSchema(db, setup) {
  var k = db + '|' + (setup || '');
  if (schemaCache[k]) return Promise.resolve(schemaCache[k]);
  return Engine.schema(db, setup).then(function (r) { schemaCache[k] = r.tables || []; return schemaCache[k]; });
}
function schemaView(db, opts) {
  opts = opts || {};
  var box = h('div', { class: 'schema' }, h('div', { class: 'muted', text: 'Carregando esquema…' }));
  var p = opts.lab ? Engine.labSchema().then(function (r) { return r.tables || []; }) : getSchema(db, opts.setup);
  p.then(function (tabs) {
    clear(box);
    if (!tabs.length) { box.appendChild(h('p', { class: 'muted', text: 'Nenhuma tabela ainda. Crie uma com CREATE TABLE.' })); return; }
    tabs.forEach(function (t) {
      var prev = h('div', { class: 'sch-prev' });
      var card = h('div', { class: 'sch-table' },
        h('div', { class: 'sch-head', onclick: function () {
          if (prev.firstChild) { clear(prev); return; }
          prev.appendChild(h('div', { class: 'muted', text: 'Carregando…' }));
          Engine.preview(db, t.name, opts.lab, opts.setup).then(function (r) { clear(prev); if (r.result && t.rows > r.result.total) r.result.total = t.rows; prev.appendChild(r.error ? h('div', { class: 'err', text: r.error }) : resultTable(r.result, { max: 50 })); });
        } }, icon('table'), h('b', { text: t.name }), t.kind === 'view' ? h('span', { class: 'tag', text: 'view' }) : null, h('span', { class: 'muted', text: ' · ' + t.rows + ' linhas' }), h('span', { class: 'sch-peek', text: 'ver dados' })),
        h('div', { class: 'sch-cols' }, t.cols.map(function (c) {
          var fk = (t.fks || []).filter(function (f) { return f.from === c.name; })[0];
          return h('div', { class: 'sch-col' }, h('span', { class: 'cn', text: c.name }), h('span', { class: 'ct', text: (c.type || '').toLowerCase() }),
            c.pk ? h('span', { class: 'tag pk', text: 'PK' }) : null, fk ? h('span', { class: 'tag fk', text: '→ ' + fk.table }) : null);
        })), prev);
      box.appendChild(card);
    });
  });
  return box;
}
function showSchemaSheet(db, setup, lab) {
  sheet(h('div', null, h('h2', { text: lab ? 'Tabelas do Laboratório' : 'Tabelas do banco "' + db + '"' }),
    !lab && FR.datasets[db] ? h('p', { class: 'muted', text: FR.datasets[db].desc }) : null,
    schemaView(db, { setup: setup, lab: lab })), { cls: 'tall' });
}

/* Editor SQL com realce e barra de atalhos */
function sqlEditor(opts) {
  opts = opts || {};
  var pre = h('pre', { class: 'ed-hl', 'aria-hidden': 'true' });
  var ta = h('textarea', { class: 'ed-ta', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', placeholder: opts.placeholder || 'Escreva seu SQL aqui…' });
  ta.value = opts.value || '';
  function paint() { pre.innerHTML = MD.hlSQL(ta.value) + '\n '; pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; if (opts.onChange) opts.onChange(ta.value); }
  ta.addEventListener('input', paint);
  ta.addEventListener('scroll', function () { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; });
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') { e.preventDefault(); insert('  '); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && opts.onRun) { e.preventDefault(); opts.onRun(); }
  });
  var wrap = h('div', { class: 'editor' + (opts.dark ? ' dark' : '') }, pre, ta);
  function insert(txt) {
    var s = ta.selectionStart, e = ta.selectionEnd;
    var before = ta.value.slice(0, s);
    var pad = (/[\w)'*]$/.test(before) && /^[A-Za-z_*(]/.test(txt)) ? ' ' : '';
    if (/^[,;)]/.test(txt)) pad = '';
    ta.setRangeText(pad + txt, s, e, 'end');
    paint();
  }
  var chips = h('div', { class: 'ed-chips' });
  var base = ['SELECT', 'FROM', 'WHERE', '*', ',', '=', "'", '(', ')', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'COUNT(', 'AS', 'JOIN', 'ON', 'LIMIT', ';', 'DESC', 'HAVING', 'IS NULL', 'LIKE', 'IN', 'DISTINCT', 'LEFT JOIN', 'WITH', 'OVER (', 'PARTITION BY', 'CASE WHEN', 'THEN', 'ELSE', 'END', 'SUM(', 'AVG(', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', '<', '>', '<>', '%', '.'];
  function chip(txt, cls) {
    return h('button', { class: 'chip ' + (cls || ''), text: txt, onpointerdown: function (e) { e.preventDefault(); }, onclick: function (e) { e.preventDefault(); Sound.tap(); insert(txt); ta.focus(); } });
  }
  base.forEach(function (k) { chips.appendChild(chip(k)); });
  if (opts.db || opts.lab) {
    var p = opts.lab ? Engine.labSchema().then(function (r) { return r.tables || []; }) : getSchema(opts.db, opts.setup);
    p.then(function (tabs) {
      var first = chips.firstChild;
      tabs.forEach(function (t) {
        chips.insertBefore(chip(t.name, 'tbl'), first);
      });
      var seen = {};
      tabs.forEach(function (t) { t.cols.forEach(function (c) { if (!seen[c.name]) { seen[c.name] = 1; chips.insertBefore(chip(c.name, 'col'), first); } }); });
    });
  }
  var tools = h('div', { class: 'ed-tools' },
    h('button', { class: 'mini', text: 'Limpar', onclick: function () { ta.value = ''; paint(); ta.focus(); } }),
    h('button', { class: 'mini', text: '↶ Desfazer', onclick: function () { try { document.execCommand('undo'); } catch (e) { } paint(); } }));
  paint();
  var box = h('div', { class: 'ed-box' }, wrap, chips, tools);
  return { el: box, ta: ta, get value() { return ta.value; }, set value(v) { ta.value = v; paint(); }, insert: insert, focus: function () { ta.focus(); } };
}

/* Liga os botões "Executar" dos blocos markdown executáveis */
function wireRunnable(root) {
  root.querySelectorAll('.btn-run').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = document.getElementById(b.getAttribute('data-run'));
      var out = box.querySelector('.cb-out');
      var code = box.querySelector('textarea').value;
      clear(out).appendChild(h('div', { class: 'muted', text: 'Executando…' }));
      Engine.run({ db: box.getAttribute('data-db'), code: code }).then(function (r) {
        clear(out);
        if (r.error) { out.appendChild(h('div', { class: 'err', text: traduzErro(r.error, code) })); return; }
        var shown = r.results.filter(function (x) { return x.columns.length; });
        if (!shown.length && r.results.length) out.appendChild(resultTable(r.results[r.results.length - 1]));
        shown.forEach(function (x) { out.appendChild(resultTable(x, { max: 50 })); });
      });
    });
  });
}
function mdBlock(md, opts) { var d = h('div', { class: 'md', html: MD.render(md, opts) }); wireRunnable(d); return d; }

/* cs = true: a resposta diferencia maiúsculas (ex.: \dt e \dT no psql, %M e %m no strftime). */
function normAnswer(s, cs) {
  var v = String(s || '').trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
  return cs ? v : v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function askText(title, def, placeholder) {
  return new Promise(function (res) {
    var inp = h('input', { class: 'answer-in', value: def || '', placeholder: placeholder || '', maxlength: 60 });
    var done = false;
    var sh = sheet(h('div', { class: 'confirm' }, h('h2', { text: title }), inp,
      h('button', { class: 'btn primary', text: 'OK', onclick: function () { done = true; sh.close(); res(inp.value); } }),
      h('button', { class: 'btn ghost', text: 'Cancelar', onclick: function () { sh.close(); } })), { onClose: function () { if (!done) res(null); } });
    setTimeout(function () { inp.focus(); inp.select(); }, 300);
  });
}
