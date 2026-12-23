/* Puzzles by level (#/tactics). Puzzles come from the Lichess puzzle database (CC0, database.lichess.org):
   1000 per level in puzzles/<level>.json, each [lichessId, fen, uciMoves, rating, goal]. The first move is the opponent's;
   the player finds every other one. goal is 'm1'..'m5' for mate in N, '' otherwise. Level 1 is one-move puzzles only. */
var TX_LEVELS = [
  ['First steps', 'under 650'], ['Beginner', '650–850'], ['Novice', '850–1050'], ['Casual', '1050–1250'], ['Club player', '1250–1450'],
  ['Improver', '1450–1650'], ['Strong club', '1650–1850'], ['Expert', '1850–2050'], ['Master', '2050–2250'], ['Grandmaster', '2250+']
];
var TX_FILE_V = '8584f48c'; // bump when the puzzle files change
var TX = { cache: {} }, T = null;

// synced per level (mergeData): shortcut: counts from two devices used on the same level don't add up, the copy that got further wins
function txData() {
  var d = data.tactics || (data.tactics = { level: 0, lv: {}, t: 0 });
  if (!d.lv) d.lv = {};
  return d;
}
function txLv(n) { var L = txData().lv; return L[n] || (L[n] = { i: 0, ok: 0, bad: 0, streak: 0, best: 0 }); }
function txGoal(p, side) {
  var who = side === 'w' ? 'White' : 'Black';
  if (p[6]) return who + ' to move: you played ' + p[5] + ' here. Find a better move.';
  if (p[4]) { var n = p[2].split(' ').length / 2; /* not the mN tag: m5 means 5 or more */ return who + ' to move: checkmate in ' + n + (n > 1 ? ' moves.' : '.'); }
  return who + ' to move: find the best move.';
}
function txFetch(name) {
  return fetch('puzzles/' + name + '.json?v=' + TX_FILE_V).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
}
function txLoadLevel(n) {
  if (TX.cache[n]) return Promise.resolve(TX.cache[n]);
  return txFetch(n).then(function (list) { TX.cache[n] = list; return list; });
}
// Learn tab practice: up to 40 puzzles per theme in puzzles/learn.json, easiest first; key 't-<theme>'
function txLoadTheme(theme) {
  var k = 't-' + theme;
  if (TX.cache[k]) return Promise.resolve(TX.cache[k]);
  return (TX.packs ? Promise.resolve(TX.packs) : txFetch('learn')).then(function (P) {
    TX.packs = P;
    if (!P[theme]) throw new Error('no theme');
    return (TX.cache[k] = P[theme]);
  });
}
function txTitle() { return T.mine ? 'Your mistakes' : T.theme ? 'Practice: ' + practiceLabel(T.theme) : 'Level ' + T.lvl + ': ' + TX_LEVELS[T.lvl - 1][0]; }

/* ---------- your mistakes: every move you got wrong comes back until you find it three times ----------
   data.miss[key] = {p, n, due, t}: p is a puzzle row ('p-<id>' from puzzles and lessons, 'g-<game>-<ply>' from your own games,
   with the move you played and the game id added), n = times found cleanly. Finished ones keep only {t}, so another device can't bring them back. */
var MISS_DAYS = [1, 4], MISS_MAX = 100;
function missList(gid) {
  var M = data.miss || {};
  return Object.keys(M).filter(function (k) { return M[k].p && (!gid || M[k].p[6] === gid); }).sort(function (a, b) { return M[a].due - M[b].due; });
}
function missDue() { var now = Date.now(); return missList().filter(function (k) { return data.miss[k].due <= now; }); }
function missAdd(key, p, wait) {
  var M = data.miss || (data.miss = {}), now = Date.now();
  M[key] = { p: p, n: 0, due: now + (wait || 0), t: now };
  missList().sort(function (a, b) { return M[b].t - M[a].t; }).slice(MISS_MAX).forEach(function (k) { M[k] = { t: now }; });
  Object.keys(M).forEach(function (k) { if (!M[k].p && now - M[k].t > 90 * 864e5) delete M[k]; });
}
function missAnswer(key, ok) {
  var m = (data.miss || {})[key];
  if (!m || !m.p) return;
  var n = ok ? m.n + 1 : 0, now = Date.now();
  data.miss[key] = n > MISS_DAYS.length ? { t: now } : { p: m.p, n: n, due: now + (ok ? MISS_DAYS[n - 1] * 864e5 : 6e5), t: now };
}
// after an analysis: the worst six of your own mistakes become puzzles (once per game). Returns how many of them are still open
function missFromGame(g) {
  if (!g.side || !g.grades || !g.best) return 0;
  var c = new Chess(), fens = [], uci = [], sev = { blunder: 0, miss: 1, mistake: 2 }, found = [];
  g.moves.forEach(function (s, i) {
    fens.push(c.fen());
    var m = c.move(s, { sloppy: true });
    uci.push(m ? m.from + m.to + (m.promotion || '') : '');
    if (i > 0 && (i % 2 === 0) === (g.side === 'w') && sev[g.grades[i]] != null && g.best[i]) found.push(i);
  });
  var M = data.miss || (data.miss = {}), added = false;
  found.sort(function (a, b) { return sev[g.grades[a]] - sev[g.grades[b]] || a - b; }).slice(0, 6).forEach(function (i) {
    var key = 'g-' + g.id + '-' + i;
    if (M[key]) return;
    missAdd(key, [key, fens[i - 1], uci[i - 1] + ' ' + g.best[i], '', '', g.moves[i], g.id]);
    added = true;
  });
  if (added) { saveData(); updateReviewBadge(); }
  return missList(g.id).length;
}
function openMistakes(gid) { TX.mineGame = gid || null; if (T && T.mine) { clearTimeout(T.timer); T = null; } go('#/tactics/t-mine'); }
function startMistakes(all) {
  var due = missDue();
  T = { key: 't-mine', lvl: 0, theme: 'mine', mine: true, p: null, score: { i: 0, ok: 0, bad: 0, streak: 0, best: 0 },
    queue: TX.mineGame ? missList(TX.mineGame) : all ? missList() : due };
  TX.mineGame = null;
  txNext();
}
function txMissEnd() {
  var s = T.score, left = missList(), due = missDue().length;
  T.p = null; T.over = true;
  drawBoard($id('txBoard'), new Chess(), 'white', {});
  $id('txPanel').innerHTML = '<div class="finish"><div class="medal">★</div><h2>' + (s.i ? 'Mistakes practised' : left.length ? 'Nothing due right now' : 'No mistakes waiting') + '</h2><p class="lead">' +
    (s.i ? s.ok + ' found first try, ' + s.bad + ' to see again soon. ' : '') +
    (left.length ? left.length + ' still in your list. Each one comes back after a day, then after 4 days, until you have found it three times.'
      : 'Puzzles you miss, and mistakes from games you analyse, are collected here for you to try again.') + '</p><div class="row">' +
    (left.length ? '<button type="button" class="primary" data-tx="' + (due ? 'mine' : 'mineall') + '">' + (due ? 'Try the ' + due + ' due now' : 'Practise them anyway') + '</button>' : '') +
    '<button type="button"' + (left.length ? '' : ' class="primary"') + ' data-tx="levels">Puzzles</button><button type="button" data-tx="home">Home</button></div></div>';
}

/* ---------- level picker ---------- */
function renderTxMenu() {
  var d = txData(), cur = d.level || 0, miss = missList().length, due = missDue().length;
  if (!TX.wired) { TX.wired = true; $id('view-tactics').addEventListener('click', onTxClick); }
  $id('txMenu').classList.remove('hidden'); $id('txGame').classList.add('hidden');
  $id('txMenu').innerHTML = '<div class="ghead"><button type="button" class="ghost" data-tx="play">◀ Play</button><h2>Puzzles</h2></div>' +
    '<p class="muted">Endless puzzles from real games. Pick a level: 1 is for brand-new players, 10 is very hard. Each level has 1,000 puzzles.</p>' +
    (cur ? '<div class="row"><button type="button" class="primary big" data-tx="lvl" data-n="' + cur + '">Continue level ' + cur + '</button></div>' : '') +
    (miss ? '<section class="panel revbox"><div><h3>Your mistakes</h3><p class="muted">' + (due ? due + ' ready to try again.' : miss + ' in your list, none due right now.') + '</p></div><button type="button"' + (due ? ' class="primary"' : '') + ' data-tx="mine">Try them again</button></section>' : '') +
    '<div class="txgrid">' + TX_LEVELS.map(function (L, i) {
      var n = i + 1, s = d.lv[n], done = s ? s.ok + s.bad : 0;
      return '<button type="button" class="txlvl' + (n === cur ? ' on' : '') + '" data-tx="lvl" data-n="' + n + '"><b>' + n + '</b><span>' + esc(L[0]) +
        '</span><small>' + (n === 1 && !done ? 'New to chess? Start here' : done ? s.ok + ' solved' + (s.best ? ' · best streak ' + s.best : '') : 'Rated ' + L[1]) + '</small></button>';
    }).join('') + '</div><p class="muted">Puzzles from the Lichess puzzle database (free to use, CC0).</p>';
}

/* ---------- the puzzle player ---------- */
var txCtl = {
  st: function () { return T; },
  can: function () { return !!(T && T.ready && !T.done && T.chess.turn() === T.side); },
  chess: function () { return T.chess; },
  attempt: function (f, to) { txAttempt(f, to); },
  render: function () { renderTx(); }
};
function ensureTxBoard() {
  var b = $id('txBoard');
  if (b.children.length) return;
  buildBoard(b, function (sq, ev) { if (!ev || ev.detail === 0) tapOn(txCtl, sq); });
  wireDrag(b, txCtl);
  document.addEventListener('keydown', function (e) {
    if (currentTab !== 'tactics' || e.key !== 'Enter' || enterIsForControl(e)) return;
    var nb = document.querySelector('#txPanel [data-tx="next"]');
    if (nb) { e.preventDefault(); nb.click(); }
  });
}
function openTactics(mode) {
  var n = parseInt(mode, 10), theme = /^t-\w+$/.test(mode || '') ? mode.slice(2) : null, key = theme ? mode : n;
  if (!theme && !(n >= 1 && n <= 10)) { if (T) { clearTimeout(T.timer); if (!T.ready && !T.done) T = null; } renderTxMenu(); return; } // a puzzle stopped mid-move starts afresh
  if (!Chess) { renderTxMenu(); $id('txMenu').insertAdjacentHTML('beforeend', '<div class="msg">Loading the chess rules…</div>'); return; }
  ensureTxBoard();
  if (!TX.wired) renderTxMenu();
  $id('txMenu').classList.add('hidden'); $id('txGame').classList.remove('hidden');
  $id('txGame').querySelector('.ghead [data-tx="menu"]').textContent = theme && theme !== 'mine' ? '◀ Learn' : '◀ Levels';
  if (T && T.key === key && T.p) { renderTx(); return; } // coming back: same puzzle
  if (theme === 'mine') { if (T) clearTimeout(T.timer); startMistakes(false); return; }
  if (!theme) { var d = txData(); d.level = n; d.t = Date.now(); saveData(); }
  T = { key: key, lvl: theme ? 0 : n, theme: theme, p: null };
  $id('txName').textContent = txTitle();
  $id('txPanel').innerHTML = '<div class="msg">Loading puzzles…</div>';
  (theme ? txLoadTheme(theme) : txLoadLevel(n)).then(function () { if (T && T.key === key) txNext(); }, function () {
    if (T && T.key === key) $id('txPanel').innerHTML = '<div class="gstat bad">Couldn\'t load the puzzles. Check your connection, then try again.</div><div class="gfoot"><button type="button" class="primary" data-tx="lvl" data-n="' + key + '">Try again</button></div>';
  });
}
function txMove(c, uci) { return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); }
function txScore() { return T.mine ? T.score : txLv(T.key); }
function txNext() {
  var list = TX.cache[T.key], s = txScore(), p;
  clearTimeout(T.timer);
  if (T.mine) {
    T.mkey = T.queue.shift();
    p = T.mkey && data.miss[T.mkey] && data.miss[T.mkey].p;
    if (!p) { if (T.queue.length) txNext(); else txMissEnd(); return; }
  } else p = list[s.i % list.length];
  T.p = p; T.sol = p[2].split(' '); T.ply = 0; T.chess = new Chess(p[1]);
  T.side = T.chess.turn() === 'w' ? 'b' : 'w'; // the first move is the opponent's
  T.ready = false; T.done = false; T.failed = false; T.recorded = false; T.fails = 0; T.shown = false;
  T.sel = null; T.dots = []; T.wrongSq = []; T.hint = []; T.last = null; T.status = ''; T.cls = ''; T.levelUp = false; T.also = false;
  $id('txName').textContent = txTitle();
  renderTx();
  T.timer = setTimeout(function () { txReply(); T.ready = true; renderTx(); }, 700);
}
function txReply() { // the opponent's move from the solution
  var m = txMove(T.chess, T.sol[T.ply]);
  if (!m) return;
  T.ply++; T.last = m; $id('txBoard').anim = m; sfxMove(m.san);
}
function txRecord(ok) {
  if (T.recorded) return;
  T.recorded = true;
  var s = txScore(), h = histDay();
  s.i++;
  if (ok) { s.ok++; s.streak++; s.best = Math.max(s.best, s.streak); s.lost = 0; h.ok++; } else { s.bad++; s.streak = 0; s.lost = (s.lost || 0) + 1; h.bad++; }
  if (T.mine) missAnswer(T.mkey, ok); else if (!ok) missAdd('p-' + T.p[0], T.p.slice(0, 5), 6e5);
  updateReviewBadge();
  T.levelUp = ok && T.lvl && T.lvl < 10 && s.streak > 0 && s.streak % 10 === 0;
  if (!T.mine) txData().t = Date.now();
  saveData();
}
function txAttempt(from, to) {
  var me = T, at = T.chess.fen();
  askPromo(T.chess, from, to, function (piece) {
    if (T !== me || T.done || T.chess.fen() !== at) return;
    if (piece) txAttemptAs(from, to, piece); else { T.sel = null; T.dots = []; renderTx(); }
  });
}
function txAttemptAs(from, to, piece) {
  var c = T.chess, want = T.sol[T.ply];
  T.sel = null; T.dots = [];
  var m = c.move({ from: from, to: to, promotion: piece });
  if (!m) { renderTx(); return; }
  var right = from + to + (m.promotion || '') === want;
  if (!right && !c.in_checkmate()) { // any mate also solves it, as on Lichess
    if (T.p[6]) { txJudge(m); return; } // from your own game: another move may be just as good
    c.undo();
    txWrong(from, to, from + to === want.slice(0, 4) ? WRONG_PROMO : '');
    return;
  }
  txRight(m);
}
function txWrong(from, to, msg) {
  T.failed = true; T.fails++; T.wrongSq = [from, to];
  sfx('wrong');
  T.status = msg || 'Not that one. Try again.'; T.cls = 'bad';
  if (T.fails >= 2) txHint();
  renderTx();
}
// ask the engine whether the move is nearly as good as its favourite (the same "good or better" limit as the game analysis)
function txJudge(m) {
  var me = T, p = T.p, c = T.chess, uci = m.from + m.to + (m.promotion || '');
  c.undo();
  if (m.san === p[5]) { txWrong(m.from, m.to); T.status = 'That is the move you played in the game. Look for something better.' + (T.fails >= 2 ? ' Hint: move the highlighted piece.' : ''); renderTx(); return; }
  var fen = c.fen(), on = function () { return T === me && T.p === p && !T.done; };
  T.ready = false; T.status = 'Checking your move…'; T.cls = '';
  renderTx();
  sfAnalyse(fen, 13, 1).then(function (best) {
    return sfAnalyse(fen, 13, 1, 20, null, uci).then(function (mine) {
      if (!best[0] || !mine[0]) return null; // no answer: not counted either way
      var a = best[0].score, b = mine[0].score;
      return winPct(a) - winPct(b) <= 5 && (a > 50000 && b > 500 || a - b <= 100);
    });
  }).catch(function () { return null; }).then(function (ok) {
    if (!on()) return;
    T.ready = true;
    if (ok === null) { T.status = 'That move could not be checked without the engine. Try another, or press Show solution.'; renderTx(); return; } // not counted as a miss
    if (!ok) { txWrong(m.from, m.to); return; }
    T.sol = [T.sol[0], uci];
    T.also = true;
    txRight(txMove(c, uci));
  });
}
function txRight(m) {
  var c = T.chess;
  T.ply++; T.last = m; T.wrongSq = []; T.hint = [];
  $id('txBoard').anim = m;
  sfxMove(m.san);
  if (T.ply >= T.sol.length || c.in_checkmate()) { txSolved(); return; }
  T.status = 'Good. Keep going.'; T.cls = 'ok'; T.ready = false;
  renderTx();
  T.timer = setTimeout(function () { txReply(); T.ready = true; T.status = 'Good. Now find the next move.'; renderTx(); }, 500);
}
function txHint() {
  T.failed = true;
  T.hint = [T.sol[T.ply].slice(0, 2)];
  T.status = (T.cls === 'bad' ? T.status + ' ' : '') + 'Hint: move the highlighted piece.';
}
function txSolved() {
  T.done = true;
  txRecord(!T.failed);
  var s = txScore();
  T.cls = 'ok';
  T.status = T.also ? 'Good move: about as strong as the engine\'s choice.' : T.failed ? 'Solved.' : s.streak > 1 ? 'Solved! ' + s.streak + ' in a row.' : 'Solved first try!';
  sfx('done');
  if (T.levelUp) celebrate();
  renderTx();
}
function txShow() { // play out the rest of the solution
  txRecord(false);
  T.failed = true; T.shown = true; T.ready = false; T.done = true; T.hint = []; T.wrongSq = [];
  T.status = 'Here is the solution.'; T.cls = '';
  var step = function () {
    if (!T || T.ply >= T.sol.length) { renderTx(); return; }
    var m = txMove(T.chess, T.sol[T.ply]);
    if (!m) return;
    T.ply++; T.last = m; $id('txBoard').anim = m; sfxMove(m.san);
    renderTx();
    T.timer = setTimeout(step, 700);
  };
  clearTimeout(T.timer);
  step();
}
function renderTx() {
  if (!T || !T.p) return;
  var s = txScore(), lvl = T.lvl;
  drawBoard($id('txBoard'), T.chess, T.side === 'w' ? 'white' : 'black', { last: T.last, sel: T.sel, dots: T.dots, wrong: T.wrongSq, hint: T.hint });
  var html = '<span class="kicker">' + (T.mine ? txFrom() : 'Puzzle ' + (s.i + (T.recorded ? 0 : 1)) + ' · rated ' + esc(T.p[3])) + '</span>' +
    '<h2 class="goal">' + esc(txGoal(T.p, T.side)) + '</h2>' +
    (!T.ready && !T.done && !T.status ? '<p class="lead">Watch your opponent\'s move…</p>' : '') +
    (lvl === 1 && !T.done && !T.failed ? '<p class="lead">' + (T.p[4] ? 'Find a check the king can\'t escape.' : 'Look for a piece you can take for free.') + '</p>' : '') +
    '<div class="gcount">' + (T.mine ? T.queue.length + ' more after this one' : 'Streak: ' + s.streak + ' · best ' + s.best + ' · solved ' + s.ok) + '</div>';
  if (T.status) html += '<div class="gstat ' + T.cls + '">' + esc(T.status) + '</div>';
  if (T.levelUp) html += '<div class="gstat ok">' + s.streak + ' in a row! Ready for level ' + (lvl + 1) + '?</div>';
  var down = T.done && lvl > 1 && s.lost >= 3;
  if (down) html += '<div class="gstat">Three missed in a row. Level ' + (lvl - 1) + ' may teach you more right now.</div>';
  if (T.done && T.failed && !T.mine) html += '<p class="muted">Saved to your mistakes, so you can try it again later.</p>';
  if (T.done && T.p[6]) html += txGameWhy();
  html += '<div class="gfoot">';
  if (T.done) {
    if (down) html += '<button type="button" data-tx="lvl" data-n="' + (lvl - 1) + '">Try level ' + (lvl - 1) + '</button>';
    if (T.levelUp) html += '<button type="button" data-tx="lvl" data-n="' + (lvl + 1) + '">Try level ' + (lvl + 1) + '</button>';
    if (T.p[6]) html += gamesStore()[T.p[6]] ? '<button type="button" data-tx="game">See the game</button>' : '';
    else html += '<a class="txlink" href="https://lichess.org/training/' + encodeURIComponent(T.p[0]) + '" target="_blank" rel="noopener">On Lichess</a>';
    html += '<button type="button" class="primary" data-tx="next">' + (T.mine && !T.queue.length ? 'Finish' : 'Next puzzle ▶') + '</button>';
  } else {
    html += '<button type="button" data-tx="hint"' + (T.ready ? '' : ' disabled') + '>Hint</button>' +
      '<button type="button" data-tx="show"' + (T.ready ? '' : ' disabled') + '>Show solution</button>';
  }
  html += '</div><div class="row"><button type="button" class="ghost" data-tx="menu">' + (T.mine ? 'All puzzles' : T.theme ? 'Back to Learn' : 'Change level') + '</button></div>';
  setPanel($id('txPanel'), html);
  say(T.status || (T.last ? moveWords(T.last) + '. ' : '') + txGoal(T.p, T.side));
}
function txFrom() {
  var g = T.p[6] && gamesStore()[T.p[6]];
  return T.p[6] ? 'From your game' + (g ? ': ' + gameTitle(g) : '') : 'Missed puzzle · rated ' + esc(T.p[3]); // may come from a backup file
}
function txGameWhy() { // the analysis text for the move that was played
  var g = gamesStore()[T.p[6]], w = g && g.why && g.why[+T.p[0].split('-').pop()];
  return w ? '<p class="why">In the game you played <b>' + esc(T.p[5]) + '</b>. ' + w.replace(' (green arrow)', '').replace('Green arrow:', 'Better was') + '</p>' : '';
}
// Enter means "next", unless the keyboard is on another button or link (board squares don't count)
function enterIsForControl(e) {
  var f = e.target.closest && e.target.closest('button, a, input');
  return !!(f && !f.classList.contains('sq'));
}
function onTxClick(e) {
  var b = e.target.closest('button');
  if (!b || !b.dataset.tx) return;
  var a = b.dataset.tx;
  if (a === 'lvl') { var n = b.dataset.n; if (T && (String(T.key) !== n || T.done || !T.p)) { clearTimeout(T.timer); T = null; } go('#/tactics/' + n); }
  else if (a === 'mine') openMistakes();
  else if (a === 'mineall') { clearTimeout(T && T.timer); startMistakes(true); }
  else if (a === 'levels') go('#/tactics');
  else if (a === 'home') go('#/');
  else if (a === 'menu') go(T && T.theme && !T.mine ? '#/school' : '#/tactics');
  else if (a === 'play') go('#/play');
  else if (!T || !T.p) return;
  else if (a === 'game') go('#/analysis/' + encodeURIComponent(T.p[6]));
  else if (a === 'next') txNext();
  else if (a === 'hint') { txHint(); T.cls = ''; renderTx(); }
  else if (a === 'show') txShow();
}
// self-check (console): every puzzle in a loaded level replays legally
function checkTactics(n) {
  return txLoadLevel(n).then(function (list) {
    var bad = list.filter(function (p) { var c = new Chess(p[1]); return !p[2].split(' ').every(function (u) { return txMove(c, u); }); });
    console.log('level ' + n + ': ' + list.length + ' puzzles, ' + bad.length + ' bad');
    return bad.length;
  });
}
