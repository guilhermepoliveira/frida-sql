/* Navegação, inicialização e índice de conteúdo. */
var App = (function () {
  var root, tabbar, stack = [], currentTab = 'trilha';
  var TABS = [
    ['trilha', 'Trilha', 'path'], ['treinar', 'Treinar', 'bolt'], ['lab', 'Laboratório', 'flask'], ['biblioteca', 'Biblioteca', 'book'], ['perfil', 'Perfil', 'paw']
  ];
  function init() {
    root = document.getElementById('app');
    tabbar = h('nav', { class: 'tabbar' }, TABS.map(function (t) {
      return h('button', { class: 'tab', 'data-tab': t[0], onclick: function () { Sound.tap(); tab(t[0]); } }, icon(t[2]), h('span', { text: t[1] }));
    }));
    document.body.appendChild(tabbar);
    window.fridaBack = back;
    window.addEventListener('popstate', function () { if (!back()) { } history.pushState({}, ''); });
    history.pushState({}, '');
  }
  function makeScreen(name) { var el = h('div', { class: 'screen s-' + name }); return { name: name, el: el }; }
  function tab(name) {
    currentTab = name;
    stack.forEach(function (s) { s.el.remove(); });
    stack = [];
    var scr = makeScreen(name);
    root.appendChild(scr.el);
    stack.push(scr);
    Screens[name](scr.el, scr);
    tabbar.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === name); });
    syncTabbar();
    root.scrollTop = 0;
    syncBars();
  }
  function push(name, render) {
    var prev = stack[stack.length - 1];
    if (prev) { prev.scroll = prev.el.scrollTop; prev.el.style.display = 'none'; }
    var scr = makeScreen(name);
    root.appendChild(scr.el);
    stack.push(scr);
    render(scr.el, scr);
    syncTabbar();
    syncBars();
    return scr;
  }
  function pop() {
    if (stack.length <= 1) return false;
    var s = stack.pop();
    if (s.onLeave) s.onLeave();
    s.el.remove();
    var top = stack[stack.length - 1];
    top.el.style.display = '';
    if (top.onShow) top.onShow();
    if (top.scroll) top.el.scrollTop = top.scroll;
    syncTabbar();
    syncBars();
    return true;
  }
  function syncTabbar() {
    var top = stack[stack.length - 1];
    var hide = stack.length > 1 || (top && top.hideTabs);
    tabbar.style.display = hide ? 'none' : '';
    document.body.classList.toggle('no-tabs', !!hide);
  }
  function back() {
    if (Overlay.stack.length) { var o = Overlay.stack[Overlay.stack.length - 1]; if (!o.noBack) o.close(); return true; }
    var top = stack[stack.length - 1];
    if (top && top.onBack && top.onBack()) return true;
    if (pop()) return true;
    if (currentTab !== 'trilha') { tab('trilha'); return true; }
    return false;
  }
  function refresh() { var top = stack[stack.length - 1]; if (top && stack.length === 1) tab(currentTab); }
  return { init: init, tab: tab, push: push, pop: pop, back: back, refresh: refresh, get tabName() { return currentTab; } };
})();

/* Índice de todos os itens por chave, para a revisão */
var Content = (function () {
  var index = {}, lessonList = [];
  function prep(it, key, db, src) { var c = Object.assign({}, it); c._key = key; if (!c.db && db) c.db = db; c._src = src; index[key] = c; return c; }
  function build() {
    (FR.units || []).sort(function (a, b) { return a.n - b.n; });
    (FR.units || []).forEach(function (u) {
      u.lessons.forEach(function (l, li) {
        l._unit = u; l._items = l.items.map(function (it, i) { return prep(it, l.id + '#' + i, l.db, 'Trilha · ' + u.title); });
        lessonList.push(l);
      });
    });
    Object.keys(FR.timed || {}).forEach(function (lv) { FR.timed[lv] = FR.timed[lv].map(function (it, i) { return prep(it, 't' + lv + '#' + i, null, 'Contra o Tempo'); }); });
    (FR.daily || []).forEach(function (d, di) { d._items = d.items.map(function (it, i) { return prep(it, 'd' + di + '#' + i, null, 'Lição do Dia'); }); });
    Object.keys(FR.dialects || {}).forEach(function (k) {
      (FR.dialects[k].levels || []).forEach(function (lv, li) { lv._items = lv.items.map(function (it, i) { return prep(it, 'x.' + k + '.' + li + '#' + i, null, FR.dialects[k].name); }); });
    });
    (FR.tutorials || []).forEach(function (t) { t._quiz = (t.quiz || []).map(function (it, i) { return prep(it, t.id + '#q' + i, null, 'Tutorial · ' + t.title); }); });
    (FR.interviews || []).forEach(function (it) { prep(Object.assign({ t: 'query' }, it), it.id, null, 'Entrevista'); });
    (FR.bugs || []).forEach(function (it) { prep(Object.assign({ t: 'query' }, it), it.id, null, 'Caça ao Bug'); });
    // Projeto final: cada item roda depois da solução de referência de tudo o que vem antes (setups das etapas e dos itens, e os `sol`),
    // então um erro numa etapa nunca passa para a seguinte. scripts/validate.js monta o mesmo setup.
    if (FR.project) {
      var acc = '';
      FR.project.stages.forEach(function (st, si) {
        if (st.setup) acc += st.setup + '\n;\n';
        st._items = st.items.map(function (it, i) {
          if (it.setup) acc += it.setup + '\n;\n';
          var c = prep(Object.assign({}, it, { setup: acc || undefined }), 'pf' + si + '#' + i, FR.project.db, 'Projeto final');
          if (it.t === 'query' && it.sol) acc += it.sol + '\n;\n';
          c._stage = si;
          return c;
        });
        st._setup = acc; // estado do banco ao fim da etapa (para "Ver tabelas")
      });
    }
  }
  return { build: build, index: index, lessons: lessonList, prep: prep, item: function (k) { return index[k]; } };
})();

function dayNotices() {
  if (Store.s.streakSaved) { toast('Sua ofensiva foi protegida por ' + (Store.s.streakSaved > 1 ? Store.s.streakSaved + ' sachês' : 'um sachê') + ' de proteção.', 'derretida'); delete Store.s.streakSaved; Store.save(); }
  else if (Store.s.streak.lostAt) { toast('A ofensiva de ' + pl(Store.s.streak.lostAt, 'dia', 'dias') + ' acabou. Bora começar outra?', 'ofendida'); delete Store.s.streak.lostAt; Store.save(); }
}
function boot() {
  Store.load();
  if (Native.ok) document.body.classList.add('native');
  document.addEventListener('contextmenu', function (e) { if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { e.preventDefault(); });
  var booted = false;
  window.fridaResume = function () {
    if (!booted) return;
    Store.refillPet();
    if (Store.checkDay()) Native.study();
    if (!Store.s.onboarded) return;
    dayNotices();
    if (!Overlay.stack.length) App.refresh();
  };
  document.body.classList.toggle('dark', !!Store.s.settings.dark);
  var splash = document.getElementById('splash');
  Content.build();
  Engine.boot().then(function () {
    var L = Store.s.lab;
    if (L.db !== 'vazio' && !(FR.datasets || {})[L.db]) L.db = 'gatos';
    Engine.labReset(L.db === 'vazio' ? null : L.db);
    App.init();
    splash.classList.add('hide');
    setTimeout(function () { splash.remove(); }, 500);
    Native.study();
    setTimeout(function () { Native.call('ready'); }, 60);
    if (!Store.s.onboarded) Screens.onboarding();
    else {
      App.tab('trilha');
      dayNotices();
    }
    booted = true;
  }).catch(function (e) {
    splash.querySelector('.splash-msg').textContent = 'Não consegui iniciar o motor SQL: ' + e;
  });
}
document.addEventListener('DOMContentLoaded', boot);
