/* Progresso, XP, ofensiva, petiscos, revisão espaçada e conquistas. Tudo salvo no aparelho. */
var Store = (function () {
  var KEY = 'frida.v1';
  var S;
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  function blank() {
    return {
      v: 1, name: '', goal: 30, onboarded: false, created: Date.now(),
      xp: 0, xpDay: {}, streak: { n: 0, last: null, best: 0, freezes: 1 },
      pet: { n: 5, t: Date.now() },
      lessons: {}, skipTo: 0, timed: {}, timedMax: 1, daily: {}, quickBest: 0,
      dialects: {}, interviews: {}, bugs: {}, mystery: { step: 0, done: false, answers: {} }, tutorials: {},
      review: {}, ach: {}, stats: { answered: 0, correct: 0, queries: 0, labRuns: 0, perfect: 0, reviewed: 0, minutes: 0, sessions: 0 },
      settings: { sound: true, vibrate: true, dark: false, zen: false },
      lab: { db: 'gatos', saved: [], history: [] }, placement: null
    };
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
    var b = blank();
    Object.keys(b).forEach(function (k) { if (S[k] === undefined) S[k] = b[k]; });
    ['stats', 'settings', 'streak', 'lab', 'mystery'].forEach(function (k) { Object.keys(b[k]).forEach(function (j) { if (S[k][j] === undefined) S[k][j] = b[k][j]; }); });
    refillPet();
    checkStreakBreak();
    return S;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn(e); } }

  // ---------- Petiscos (vidas) ----------
  var PET_MAX = 5, PET_MS = 25 * 60 * 1000;
  function refillPet() {
    if (S.pet.n >= PET_MAX) { S.pet.t = Date.now(); return; }
    var gained = Math.floor((Date.now() - S.pet.t) / PET_MS);
    if (gained > 0) { S.pet.n = Math.min(PET_MAX, S.pet.n + gained); S.pet.t += gained * PET_MS; if (S.pet.n >= PET_MAX) S.pet.t = Date.now(); }
  }
  function petMsLeft() { refillPet(); return S.pet.n >= PET_MAX ? 0 : PET_MS - (Date.now() - S.pet.t); }
  function losePet() { if (S.settings.zen) return; refillPet(); if (S.pet.n > 0) { if (S.pet.n === PET_MAX) S.pet.t = Date.now(); S.pet.n--; } save(); }
  function gainPet(k) { S.pet.n = Math.min(PET_MAX, S.pet.n + (k || 1)); save(); }

  // ---------- XP e ofensiva ----------
  function checkStreakBreak() {
    var t = today();
    if (!S.streak.last) return;
    var gap = daysBetween(S.streak.last, t);
    if (gap > 1) {
      var miss = gap - 1;
      if (S.streak.freezes >= miss && miss <= 2) { S.streak.freezes -= miss; S.streak.last = today(new Date(Date.now() - 86400000)); S.streakSaved = miss; }
      else { S.streak.lostAt = S.streak.n; S.streak.n = 0; }
    }
  }
  function addXP(n, why) {
    n = Math.max(0, Math.round(n));
    var t = today();
    S.xp += n;
    S.xpDay[t] = (S.xpDay[t] || 0) + n;
    var res = { xp: n, streakUp: false };
    if (S.streak.last !== t) {
      var gap = S.streak.last ? daysBetween(S.streak.last, t) : 99;
      S.streak.n = gap === 1 ? S.streak.n + 1 : 1;
      S.streak.last = t;
      if (S.streak.n > S.streak.best) S.streak.best = S.streak.n;
      if (S.streak.n % 7 === 0 && S.streak.freezes < 2) S.streak.freezes++;
      res.streakUp = true;
    }
    save();
    if (typeof Native !== 'undefined') Native.study();
    return res;
  }
  function xpToday() { return S.xpDay[today()] || 0; }
  var LEVELS = [
    [0, 'Filhote curioso'], [100, 'Gatinho de SELECT'], [300, 'Caçador de WHERE'], [600, 'Mestre do GROUP BY'], [1000, 'Domador de JOINs'],
    [1600, 'Felino das subconsultas'], [2400, 'Janela com vista'], [3400, 'Arquiteto de esquemas'], [4800, 'Guardião das transações'],
    [6500, 'Analista de sete vidas'], [9000, 'Engenheiro felino'], [12500, 'Lenda dos bancos de dados']
  ];
  function level() {
    var i = 0; while (i + 1 < LEVELS.length && S.xp >= LEVELS[i + 1][0]) i++;
    var next = LEVELS[i + 1];
    return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: next ? next[0] : null, nextName: next ? next[1] : null };
  }

  // ---------- Revisão espaçada (caixas de Leitner) ----------
  var BOX_DAYS = [0, 1, 3, 7, 16, 35];
  function markItem(key, ok) {
    if (!key) return;
    var r = S.review[key];
    if (!ok) { S.review[key] = { box: 1, due: Date.now(), miss: (r ? r.miss : 0) + 1 }; }
    else if (r) {
      r.box = Math.min(5, r.box + 1);
      r.due = Date.now() + BOX_DAYS[r.box] * 86400000;
      if (r.box >= 5) delete S.review[key];
    }
  }
  function dueKeys() { var now = Date.now(); return Object.keys(S.review).filter(function (k) { return S.review[k].due <= now; }); }

  // ---------- Conquistas ----------
  var ACH = [
    ['first', 'Primeira patinha', 'Concluiu a primeira lição.', 'inocente'],
    ['five', 'Ritmo de gato', 'Concluiu 5 lições.', 'cacadora'],
    ['twenty', 'Trilha felina', 'Concluiu 20 lições.', 'cacadora'],
    ['allunits', 'Sete vidas, dezesseis unidades', 'Concluiu a trilha inteira.', 'derretida'],
    ['unit', 'Unidade completa', 'Terminou todas as lições de uma unidade.', 'derretida'],
    ['perfect', 'Sem um arranhão', 'Fez uma lição sem errar.', 'derretida'],
    ['s3', 'Três dias seguidos', 'Ofensiva de 3 dias.', 'faminta'],
    ['s7', 'Uma semana de ronrom', 'Ofensiva de 7 dias.', 'faminta'],
    ['s30', 'Mês felino', 'Ofensiva de 30 dias.', 'faminta'],
    ['xp100', '100 XP', 'Juntou 100 XP.', 'inocente'],
    ['xp1000', '1.000 XP', 'Juntou 1.000 XP.', 'cacadora'],
    ['xp5000', '5.000 XP', 'Juntou 5.000 XP.', 'derretida'],
    ['lab1', 'Mãos no teclado', 'Rodou a primeira consulta no Laboratório.', 'desconfiada'],
    ['lab50', 'Cientista de dados', 'Rodou 50 consultas no Laboratório.', 'cacadora'],
    ['q100', 'Cem consultas certas', 'Acertou 100 exercícios de escrever SQL.', 'cacadora'],
    ['t4', 'Relógio domado', 'Chegou ao nível Médio no Contra o Tempo.', 'desconfiada'],
    ['t7', 'Cérebro derretido', 'Completou uma rodada no Derrete Cérebro.', 'derretida'],
    ['mystery', 'Detetive felina', 'Resolveu O Caso do Vaso Quebrado.', 'desconfiada'],
    ['int10', 'Contratável', 'Resolveu 10 desafios de entrevista.', 'cacadora'],
    ['bug10', 'Caçadora de bugs', 'Corrigiu 10 consultas com defeito.', 'cacadora'],
    ['dial', 'Poliglota', 'Completou o nível 1 dos cinco bancos.', 'inocente'],
    ['tut10', 'Rata de biblioteca', 'Leu 10 tutoriais.', 'desconfiada'],
    ['rev20', 'Memória de gato', 'Revisou 20 erros.', 'ofendida'],
    ['daily7', 'Hábito diário', 'Fez 7 Lições do Dia.', 'faminta'],
    ['night', 'Gato noturno', 'Estudou depois das 23h.', 'desconfiada']
  ];
  function unlock(id) { if (S.ach[id]) return null; S.ach[id] = Date.now(); save(); var a = ACH.filter(function (x) { return x[0] === id; })[0]; return a; }
  function evalAch() {
    var got = [];
    function c(cond, id) { if (cond) { var a = unlock(id); if (a) got.push(a); } }
    var nl = Object.keys(S.lessons).length;
    c(nl >= 1, 'first'); c(nl >= 5, 'five'); c(nl >= 20, 'twenty');
    c(S.stats.perfect >= 1, 'perfect');
    c(S.streak.n >= 3, 's3'); c(S.streak.n >= 7, 's7'); c(S.streak.n >= 30, 's30');
    c(S.xp >= 100, 'xp100'); c(S.xp >= 1000, 'xp1000'); c(S.xp >= 5000, 'xp5000');
    c(S.stats.labRuns >= 1, 'lab1'); c(S.stats.labRuns >= 50, 'lab50'); c(S.stats.queries >= 100, 'q100');
    c(S.timedMax >= 4, 't4'); c(S.timed[7] && S.timed[7].plays > 0, 't7');
    c(S.mystery.done, 'mystery');
    c(Object.keys(S.interviews).filter(function (k) { return S.interviews[k].ok; }).length >= 10, 'int10');
    c(Object.keys(S.bugs).filter(function (k) { return S.bugs[k].ok; }).length >= 10, 'bug10');
    c(['postgres', 'mysql', 'sqlserver', 'oracle', 'sqlite'].every(function (k) { return S.dialects[k] && S.dialects[k][0]; }), 'dial');
    c(Object.keys(S.tutorials).length >= 10, 'tut10');
    c(S.stats.reviewed >= 20, 'rev20');
    c(Object.keys(S.daily).length >= 7, 'daily7');
    c(new Date().getHours() >= 23, 'night');
    (FR.units || []).forEach(function (u) { if (u.lessons.every(function (l) { return S.lessons[l.id]; })) c(true, 'unit'); });
    c((FR.units || []).length && (FR.units || []).every(function (u) { return u.lessons.every(function (l) { return S.lessons[l.id]; }); }), 'allunits');
    return got;
  }

  function exportJSON() { return JSON.stringify(S); }
  function importJSON(txt) { var o = JSON.parse(txt); if (!o || o.v !== 1) throw new Error('Arquivo de progresso inválido'); localStorage.setItem(KEY, JSON.stringify(o)); load(); }
  function reset() { localStorage.removeItem(KEY); load(); }

  return {
    load: load, save: save, get s() { return S; }, today: today, daysBetween: daysBetween,
    PET_MAX: PET_MAX, refillPet: refillPet, petMsLeft: petMsLeft, losePet: losePet, gainPet: gainPet,
    addXP: addXP, xpToday: xpToday, level: level, LEVELS: LEVELS,
    markItem: markItem, dueKeys: dueKeys, ACH: ACH, evalAch: evalAch, unlock: unlock,
    exportJSON: exportJSON, importJSON: importJSON, reset: reset
  };
})();
