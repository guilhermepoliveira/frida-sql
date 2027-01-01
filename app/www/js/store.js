/* Progresso, XP, ofensiva, petiscos, revisão espaçada e conquistas. Tudo salvo no aparelho. */
var Store = (function () {
  var KEY = 'frida.v1';
  var S;
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /** Data local daqui a n dias (n negativo = dias atrás), contando no calendário para não errar em horário de verão. */
  function dayShift(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  function blank() {
    return {
      v: 1, name: '', goal: 30, onboarded: false, created: Date.now(),
      xp: 0, xpDay: {}, streak: { n: 0, last: null, best: 0, freezes: 1 },
      pet: { n: 5, t: Date.now() },
      lessons: {}, skipTo: 0, timed: {}, timedMax: 1, daily: {}, quickBest: 0,
      dialects: {}, interviews: {}, bugs: {}, mystery: { step: 0, done: false, answers: {} }, project: { step: 0, done: false }, tutorials: {}, tutQuiz: {},
      review: {}, ach: {}, stats: { answered: 0, correct: 0, queries: 0, labRuns: 0, perfect: 0, reviewed: 0, minutes: 0, sessions: 0, persist: 0 },
      settings: { sound: true, vibrate: true, dark: false, zen: false },
      lab: { db: 'gatos', saved: [], history: [] }, placement: null
    };
  }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  /* Conserta estados antigos, incompletos ou corrompidos (e backups colados à mão) sem perder o que é válido. */
  function sanitize(o) {
    var b = blank();
    if (!isObj(o)) return b;
    Object.keys(b).forEach(function (k) {
      var bv = b[k], v = o[k];
      if (v === undefined || (v === null && bv !== null)) o[k] = bv;
      else if (isObj(bv) && !isObj(v)) o[k] = bv;
      else if (typeof bv === 'number' && (typeof v !== 'number' || !isFinite(v))) o[k] = bv;
      else if (typeof bv === 'string' && typeof v !== 'string') o[k] = bv;
      else if (typeof bv === 'boolean' && typeof v !== 'boolean') o[k] = !!v;
    });
    // nomes antigos das estatísticas
    if (o.stats.queries === undefined && typeof o.stats.q === 'number') o.stats.queries = o.stats.q;
    if (o.stats.labRuns === undefined && typeof o.stats.lab === 'number') o.stats.labRuns = o.stats.lab;
    ['stats', 'settings', 'streak', 'lab', 'mystery', 'project', 'pet'].forEach(function (k) {
      Object.keys(b[k]).forEach(function (j) {
        var bv = b[k][j], v = o[k][j];
        if (v === undefined || (typeof bv === 'number' && (typeof v !== 'number' || !isFinite(v)))) o[k][j] = bv;
        else if (typeof bv === 'boolean' && typeof v !== 'boolean') o[k][j] = !!v;
      });
    });
    Object.keys(o.lessons).forEach(function (id) {
      var l = o.lessons[id];
      if (!isObj(l)) { delete o.lessons[id]; return; }
      // versões antigas guardavam { done, best }: sem isso, refazer a lição gravava estrelas NaN
      if (typeof l.stars !== 'number' || !isFinite(l.stars)) l.stars = Math.max(1, Math.min(3, Math.round(Number(l.best) || 1)));
      if (typeof l.acc !== 'number' || !isFinite(l.acc)) l.acc = 0;
    });
    Object.keys(o.review).forEach(function (k) {
      var r = o.review[k];
      if (!isObj(r)) { delete o.review[k]; return; }
      // versões antigas guardavam a data como 'AAAA-MM-DD': comparada com Date.now() ela nunca vencia
      if (typeof r.due === 'string') { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(r.due); r.due = m ? new Date(+m[1], +m[2] - 1, +m[3], DAY_START, 0, 0, 0).getTime() : Date.now(); }
      if (typeof r.due !== 'number' || !isFinite(r.due)) r.due = Date.now();
      r.box = Math.max(1, Math.min(4, Math.round(Number(r.box) || 1)));
    });
    if (!Array.isArray(o.lab.saved)) o.lab.saved = [];
    if (!Array.isArray(o.lab.history)) o.lab.history = [];
    if (!isObj(o.mystery.answers)) o.mystery.answers = {};
    o.project.step = Math.max(0, Math.round(o.project.step));
    if (o.streak.last !== null && !/^\d{4}-\d{2}-\d{2}$/.test(String(o.streak.last))) o.streak.last = null;
    if (o.goal <= 0) o.goal = b.goal;
    if (o.pet.t > Date.now()) o.pet.t = Date.now();
    o.pet.n = Math.max(0, Math.min(PET_MAX, Math.round(o.pet.n)));
    o.v = 1;
    return o;
  }
  function load() {
    var raw = null, o = null;
    try { raw = localStorage.getItem(KEY); o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (raw && !isObj(o)) { try { localStorage.setItem(KEY + '.estragado', raw); } catch (e) { } }
    S = sanitize(o);
    refillPet();
    checkStreakBreak();
    return S;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn(e); } }

  // ---------- Petiscos (vidas) ----------
  var PET_MAX = 5, PET_MS = 25 * 60 * 1000;
  function refillPet() {
    if (S.pet.t > Date.now()) S.pet.t = Date.now(); // relógio voltou
    if (S.pet.n >= PET_MAX) { S.pet.t = Date.now(); return; }
    var gained = Math.floor((Date.now() - S.pet.t) / PET_MS);
    if (gained > 0) { S.pet.n = Math.min(PET_MAX, S.pet.n + gained); S.pet.t += gained * PET_MS; if (S.pet.n >= PET_MAX) S.pet.t = Date.now(); }
  }
  function petMsLeft() { refillPet(); return S.pet.n >= PET_MAX ? 0 : PET_MS - (Date.now() - S.pet.t); }
  function losePet() { if (S.settings.zen) return; refillPet(); if (S.pet.n > 0) { if (S.pet.n === PET_MAX) S.pet.t = Date.now(); S.pet.n--; } save(); }
  function gainPet(k) { S.pet.n = Math.min(PET_MAX, S.pet.n + (k || 1)); save(); }

  // ---------- XP e ofensiva ----------
  /* Uma sessão começada antes da meia-noite conta para o dia em que começou (quem estudava às 23h50 não perde a ofensiva). */
  var sessDay = null;
  function refDay() { var t = today(); return sessDay && daysBetween(sessDay, t) === 1 ? sessDay : t; }
  function beginSession() { sessDay = today(); }
  function endSession() { sessDay = null; }
  function checkStreakBreak(t) {
    t = t || refDay();
    if (!S.streak.last || !S.streak.n) return false;
    var gap = daysBetween(S.streak.last, t);
    if (gap > 1) {
      var miss = gap - 1;
      if (S.streak.freezes >= miss && miss <= 2) { S.streak.freezes -= miss; S.streak.last = today(dayShift(-1)); S.streakSaved = miss; }
      else { S.streak.lostAt = S.streak.n; S.streak.n = 0; }
      return true;
    }
    return false;
  }
  function addXP(n, why) {
    n = Math.max(0, Math.round(n));
    var t = refDay();
    S.xp += n;
    S.xpDay[t] = (S.xpDay[t] || 0) + n;
    var res = { xp: n, streakUp: false };
    checkStreakBreak(t); // o app pode ter ficado aberto de um dia para o outro
    var gap = S.streak.last ? daysBetween(S.streak.last, t) : 99;
    if (S.streak.last !== t && gap > 0) { // gap < 0: fuso mudou e "hoje" ficou antes do último dia; mantém a ofensiva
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
  // Os prazos contam em dias do calendário: o item vence às 4h do dia marcado (o "dia de estudo" vira às 4h, então quem
  // erra às 23h50 ou à 0h30 revê na manhã seguinte), e nunca antes de MIN_GAP: um erro não volta na mesma hora.
  var DAY_START = 4, MIN_GAP = 6 * 3600 * 1000;
  function dueIn(days) {
    var d = new Date(Date.now() - DAY_START * 3600000);
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, DAY_START, 0, 0, 0);
    return Math.max(d.getTime(), Date.now() + MIN_GAP);
  }
  function markItem(key, ok) {
    if (!key) return;
    var r = S.review[key];
    if (!ok) { S.review[key] = { box: 1, due: dueIn(BOX_DAYS[1]), miss: (r ? r.miss || 0 : 0) + 1 }; }
    else if (r && r.due <= Date.now()) {
      // só sobe de caixa quando estava na hora de revisar; acertar logo depois de ver a resposta não conta como lembrar
      r.box = Math.min(5, r.box + 1);
      r.due = dueIn(BOX_DAYS[r.box]);
      if (r.box >= 5) delete S.review[key];
    }
  }
  function dueKeys() { var now = Date.now(); return Object.keys(S.review).filter(function (k) { return S.review[k].due <= now; }); }

  // ---------- Conquistas ----------
  var ACH = [
    ['first', 'Primeira patinha', 'Concluiu a primeira lição.', 'inocente'],
    ['five', 'Ritmo de gato', 'Concluiu 5 lições.', 'cacadora'],
    ['twenty', 'Trilha felina', 'Concluiu 20 lições.', 'cacadora'],
    ['allunits', 'Sete vidas, dezessete unidades', 'Concluiu a trilha inteira.', 'derretida'],
    ['unit', 'Unidade completa', 'Terminou todas as lições de uma unidade.', 'derretida'],
    ['perfect', 'Sem um arranhão', 'Fez uma lição sem errar.', 'derretida'],
    ['s3', 'Três dias seguidos', 'Ofensiva de 3 dias.', 'faminta'],
    ['s7', 'Uma semana de ronrom', 'Ofensiva de 7 dias.', 'faminta'],
    ['s30', 'Mês felino', 'Ofensiva de 30 dias.', 'faminta'],
    ['xp100', '100 XP', 'Juntou 100 XP.', 'inocente'],
    ['xp1000', '1.000 XP', 'Juntou 1.000 XP.', 'cacadora'],
    ['xp5000', '5.000 XP', 'Juntou 5.000 XP.', 'derretida'],
    ['lab1', 'Mãos no teclado', 'Rodou a primeira consulta no Laboratório.', 'desconfiada'],
    ['lab50', 'Cientista de dados', 'Rodou 50 consultas diferentes, sem erro, no Laboratório.', 'cacadora'],
    ['q100', 'Cem consultas certas', 'Acertou 100 exercícios de escrever SQL.', 'cacadora'],
    ['t4', 'Relógio domado', 'Chegou ao nível Médio no Contra o Tempo.', 'desconfiada'],
    ['t7', 'Cérebro derretido', 'Fez 5 acertos numa rodada do Derrete Cérebro.', 'derretida'],
    ['mystery', 'Detetive felina', 'Resolveu O Caso do Vaso Quebrado.', 'desconfiada'],
    ['project', 'Hotel cinco estrelas', 'Entregou o Projeto final do Hotel de Gatos.', 'derretida'],
    ['int10', 'Contratável', 'Resolveu 10 desafios de entrevista.', 'cacadora'],
    ['bug10', 'Caçadora de bugs', 'Corrigiu 10 consultas com defeito.', 'cacadora'],
    ['dial', 'Poliglota', 'Completou o nível 1 dos cinco bancos.', 'inocente'],
    ['tut10', 'Rata de biblioteca', 'Passou no quiz de 10 tutoriais.', 'desconfiada'],
    ['rev20', 'Memória de gato', 'Revisou 20 erros.', 'ofendida'],
    ['daily7', 'Hábito diário', 'Fez 7 Lições do Dia.', 'faminta'],
    ['persist', 'Não desisto fácil', 'Acertou 5 consultas depois de errar, sem ver a solução.', 'cacadora']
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
    c(S.timedMax >= 4, 't4'); c(S.timed[7] && (S.timed[7].bestCorrect || 0) >= 5, 't7');
    c(S.mystery.done, 'mystery');
    c(S.project.done, 'project');
    c(Object.keys(S.interviews).filter(function (k) { return S.interviews[k].ok; }).length >= 10, 'int10');
    c(Object.keys(S.bugs).filter(function (k) { return S.bugs[k].ok; }).length >= 10, 'bug10');
    c(['postgres', 'mysql', 'sqlserver', 'oracle', 'sqlite'].every(function (k) { return S.dialects[k] && S.dialects[k][0]; }), 'dial');
    c(Object.keys(S.tutQuiz).filter(function (k) { return S.tutQuiz[k] >= 0.6; }).length >= 10, 'tut10');
    c(S.stats.reviewed >= 20, 'rev20');
    c(Object.keys(S.daily).length >= 7, 'daily7');
    c(S.stats.persist >= 5, 'persist');
    (FR.units || []).forEach(function (u) { if (u.lessons.every(function (l) { return S.lessons[l.id]; })) c(true, 'unit'); });
    c((FR.units || []).length && (FR.units || []).every(function (u) { return u.lessons.every(function (l) { return S.lessons[l.id]; }); }), 'allunits');
    return got;
  }

  function exportJSON() { return JSON.stringify(S); }
  function importJSON(txt) {
    var o = JSON.parse(String(txt || '').trim());
    if (!isObj(o) || o.v !== 1 || !isObj(o.lessons) || typeof o.xp !== 'number') throw new Error('Arquivo de progresso inválido');
    localStorage.setItem(KEY, JSON.stringify(sanitize(o)));
    load();
  }
  function reset() { localStorage.removeItem(KEY); load(); }

  return {
    load: load, save: save, get s() { return S; }, today: today, dayShift: dayShift, daysBetween: daysBetween,
    checkDay: function () { var changed = checkStreakBreak(); if (changed) save(); return changed; },
    beginSession: beginSession, endSession: endSession, sessionDay: refDay,
    PET_MAX: PET_MAX, refillPet: refillPet, petMsLeft: petMsLeft, losePet: losePet, gainPet: gainPet,
    addXP: addXP, xpToday: xpToday, level: level, LEVELS: LEVELS,
    markItem: markItem, dueKeys: dueKeys, ACH: ACH, evalAch: evalAch, unlock: unlock,
    exportJSON: exportJSON, importJSON: importJSON, reset: reset
  };
})();
