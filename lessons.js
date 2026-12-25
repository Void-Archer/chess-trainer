/* Lessons: idea-first opening guides (data in guides.js).
   Loaded before the main script; everything here runs only when called, so it can use the main script's helpers
   (Chess, buildBoard, drawBoard, wireDrag, review, cards, recall, sfx, sfxMove, saveData, go, esc, $id). */

function gSplit(s) { return s ? s.split(' ').filter(Boolean) : []; }
function sanBare(s) { return String(s).replace(/[+#!?]/g, ''); }
function sanIn(san, list) { var b = sanBare(san); return list.some(function (x) { return sanBare(x) === b; }); }
function guideById(id) { return GUIDES.filter(function (g) { return g.id === id; })[0]; }
function structById(id) { return STRUCTURES.filter(function (s) { return s.id === id; })[0]; }
// a Chess position after the given moves (null if any move is illegal)
function posAfter(moves) {
  var c = new Chess(), mv = Array.isArray(moves) ? moves : gSplit(moves);
  for (var i = 0; i < mv.length; i++) if (!c.move(mv[i], { sloppy: true })) return null;
  return c;
}

/* every move in guides.js must be legal: run at start, problems go to the console */
function checkGuides() {
  var errs = [];
  function line(where, moves) { var mv = gSplit(moves), c = new Chess(); for (var i = 0; i < mv.length; i++) if (!c.move(mv[i], { sloppy: true })) { errs.push(where + ': illegal ' + mv[i] + ' at ply ' + i); return null; } return c; }
  function cont(where, c, moves) { if (!c) return; var mv = gSplit(moves); for (var i = 0; i < mv.length; i++) if (!c.move(mv[i], { sloppy: true })) { errs.push(where + ': illegal ' + mv[i]); return; } }
  function legalAll(where, c, list) { if (!c) return; list.forEach(function (s) { if (!c.move(s, { sloppy: true })) errs.push(where + ': answer ' + s + ' is illegal'); else c.undo(); }); }
  function sideOk(where, c, colour) { if (c && c.turn() !== (colour === 'white' ? 'w' : 'b')) errs.push(where + ': not your move in this position'); }
  GUIDES.forEach(function (g) {
    g.idea.forEach(function (x, i) { line(g.id + ' idea ' + i, x.moves); });
    var s = line(g.id + ' setup', g.setup.moves);
    if (s) Object.keys(g.setup.target).forEach(function (sq) { var p = s.get(sq), t = g.setup.target[sq]; if (!p || p.color + p.type.toUpperCase() !== t) errs.push(g.id + ' setup: target ' + sq + ' ' + t + ' not reached by setup moves'); });
    g.replies.forEach(function (r, i) { var c = line(g.id + ' reply ' + i, r.moves); sideOk(g.id + ' reply ' + i, c, g.colour); legalAll(g.id + ' reply ' + i, c, r.answer); });
    g.traps.forEach(function (t, i) {
      var w = g.id + ' trap ' + i, c = line(w, t.moves);
      sideOk(w, c, g.colour);
      if (t.kind === 'spring') cont(w, c, t.line);
      else { legalAll(w, c, t.safe); cont(w, c, t.danger); }
    });
    g.quiz.forEach(function (q, i) {
      var w = g.id + ' quiz ' + i, c = line(w, q.moves);
      if (q.type === 'move') { sideOk(w, c, g.colour); legalAll(w, c, q.answer); }
    });
    if (g.structure && !structById(g.structure)) errs.push(g.id + ': unknown structure ' + g.structure);
  });
  STRUCTURES.forEach(function (st) { line('structure ' + st.id, st.moves); st.guides.forEach(function (id) { if (!guideById(id)) errs.push('structure ' + st.id + ': unknown guide ' + id); }); });
  errs.forEach(function (e) { console.error('Guide check: ' + e); });
  return errs;
}

/* ---------- progress ---------- */
var STEP_NAMES = ['The idea', 'Your setup', 'Their replies', 'Traps', 'Play it'];
var RECOMMEND = { attacking: ['italian', 'sicilian', 'kid'], solid: ['london', 'caro', 'qgd'] };
var PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function gData() { return data.guides || (data.guides = {}); }
function gProg(id) { var p = gData()[id]; return p && p.done ? p : { done: [false, false, false, false, false], t: 0 }; }
function gPct(id) { return Math.round(100 * gProg(id).done.filter(Boolean).length / 5); }
function gSave(id, si, done) {
  var p = gProg(id), d = p.done.slice();
  if (done) d[si] = true;
  gData()[id] = { done: d, t: Date.now(), last: si };
  data.lastGuide = { id: id, t: Date.now() };
  if (done) dayDone('next');
  saveData();
}
function ideaKey(g, qi) { return 'idea|' + g.id + '|' + qi; }
function dueIdeas(all) {
  var now = Date.now(), C = cards(), out = [];
  Object.keys(C).forEach(function (k) {
    if (k.indexOf('idea|') !== 0) return;
    var p = k.split('|'), g = guideById(p[1]), q = g && g.quiz[+p[2]];
    if (q && (all || C[k].due <= now)) out.push({ type: q.type, q: q, qi: +p[2], g: g, r: recall(C[k], now) });
  });
  return out.sort(function (a, b) { return a.r - b.r; });
}
function ringHtml(pct, size) {
  return '<span class="ring" style="--p:' + pct + ';--rs:' + (size || 44) + 'px"><b>' + pct + '%</b></span>';
}

/* ---------- small chess helpers ---------- */
// does the piece on sq hang? (the side to move is the opponent)
function hangs(chess, sq) {
  var me = chess.get(sq);
  if (!me || me.type === 'k') return false;
  var caps = chess.moves({ verbose: true }).filter(function (m) { return m.to === sq; });
  if (!caps.length) return false;
  if (caps.some(function (m) { return PVAL[m.piece] < PVAL[me.type]; })) return true;
  caps.sort(function (a, b) { return PVAL[a.piece] - PVAL[b.piece]; });
  var c2 = new Chess(chess.fen());
  c2.move(caps[0]);
  return !c2.moves({ verbose: true }).some(function (m) { return m.to === sq; });
}
function allowsMate(chess) {
  return chess.moves().some(function (s) { chess.move(s); var mt = chess.in_checkmate(); chess.undo(); return mt; });
}
// a sensible move when no book move fits: castle, develop safely, then a pawn move
function fallbackMove(chess) {
  var ms = chess.moves({ verbose: true }), safe = ms.filter(function (m) { chess.move(m); var h = hangs(chess, m.to); chess.undo(); return !h; });
  if (!safe.length) safe = ms;
  var pick = function (f) { var x = safe.filter(f); return x.length ? x[Math.floor(Math.random() * x.length)] : null; };
  var back = chess.turn() === 'w' ? '1' : '8';
  var m = pick(function (m) { return m.flags.indexOf('k') >= 0; }) ||
    pick(function (m) { return (m.piece === 'n' || m.piece === 'b') && m.from[1] === back; }) ||
    pick(function (m) { return m.captured && PVAL[m.captured] >= PVAL[m.piece]; }) ||
    pick(function (m) { return m.piece === 'p' && 'cdef'.indexOf(m.from[0]) >= 0; }) || pick(function () { return true; });
  return m ? chess.move(m) : null;
}
function moveSquares(chess, san) { var m = chess.move(san, { sloppy: true }); if (!m) return null; chess.undo(); return m; }
function prefixEq(line, hist) { if (line.length < hist.length) return false; for (var i = 0; i < hist.length; i++) if (sanBare(line[i]) !== sanBare(hist[i])) return false; return true; }

/* ---------- the lesson player ---------- */
var G = null;
function guideStop() { if (G) { clearTimeout(G.timer); G.timer = null; G.token = null; G.busy = false; } }
// leaving the lesson page: stop timers; an animation cut short restarts its card on return
function guideLeave() { if (G && (G.timer || G.busy)) G.interrupted = true; guideStop(); }
function curCard() { return G.steps[G.si][G.ci]; }
function buildSteps(g) {
  var qz = function (step) { return g.quiz.map(function (q, i) { return q.step === step ? { type: q.type, q: q, qi: i, g: g } : null; }).filter(Boolean); };
  var s3 = g.traps.map(function (t) { return { type: t.kind, t: t, g: g }; }).concat(qz(3));
  return [
    g.idea.map(function (x) { return { type: 'story', x: x, g: g }; }).concat([{ type: 'plans', g: g }], qz(0)),
    [{ type: 'setup', g: g }].concat(qz(1)),
    g.replies.map(function (r) { return { type: 'reply', r: r, g: g }; }).concat(qz(2)),
    s3.length ? s3 : [{ type: 'plans', g: g }],
    [{ type: 'play', g: g }, { type: 'finish', g: g }]
  ];
}
var guideCtl = {
  st: function () { return G; },
  can: function () { return !!(G && G.chess && G.live && G.live !== 'square' && !G.solved && !G.timer && !G.busy && G.view == null && G.chess.turn() === G.side); },
  chess: function () { return G.chess; },
  attempt: function (f, t) { guideAttempt(f, t); },
  render: function () { renderGuide(); }
};
function ensureGBoard() {
  var b = $id('gBoard');
  if (b.children.length) return;
  buildBoard(b, function (sq, ev) {
    if (G && G.live === 'square') { guideSquare(sq); return; }
    if (!ev || ev.detail === 0) tapOn(guideCtl, sq);
  });
  wireDrag(b, guideCtl);
}
function openGuide(id, si) {
  var g = guideById(id);
  if (!g) { goInstead('#/courses'); return; }
  if (!Chess) { $id('gPanel').innerHTML = '<div class="msg">Loading the chess rules…</div>'; return; }
  if (G && !G.review && G.steps[0][0].g.id === id && si == null) { if (G.interrupted) showCard(); else renderGuide(); return; } // coming back: carry on where you were
  guideStop();
  var p = gProg(id), first = si != null ? si : p.done.indexOf(false);
  G = { g: g, review: false, steps: buildSteps(g), si: first < 0 ? 0 : first, ci: 0, flip: false, lastMoves: [] };
  ensureGBoard();
  showCard();
}
function openReview(all) {
  guideStop();
  if (!Chess) { $id('gPanel').innerHTML = '<div class="msg">Loading the chess rules…</div>'; return; }
  var items = dueIdeas(all).slice(0, 15);
  G = { g: items[0] ? items[0].g : GUIDES[0], review: true, steps: [items.concat([{ type: 'rfinish', g: items[0] ? items[0].g : GUIDES[0] }])], si: 0, ci: 0, flip: false, lastMoves: [], ok: 0, bad: 0, empty: !items.length };
  ensureGBoard();
  showCard();
}
function resetCardState() {
  guideStop();
  G.sel = null; G.dots = []; G.wrongSq = []; G.hint = []; G.marks = []; G.arrows = []; G.ghost = null;
  G.status = ''; G.cls = ''; G.live = false; G.solved = false; G.fails = 0; G.shownHint = false;
  G.picked = null; G.wrong = []; G.watched = false; G.playing = false; G.interrupted = false;
}
// show a position: the last `n` moves are played out with animation, then `done` runs
function gShow(moves, n, done) {
  var mv = gSplit(moves), k = Math.min(n || 0, mv.length), i = mv.length - k, token = G.token = {};
  G.chess = posAfter(mv.slice(0, i));
  G.lastMoves = mv;
  G.busy = k > 0;
  var step = function () {
    if (!G || G.token !== token) return;
    if (i >= mv.length) { G.busy = false; G.timer = null; if (done) done(); renderGuide(); return; }
    G.timer = setTimeout(function () {
      if (!G || G.token !== token) return;
      var m = G.chess.move(mv[i++], { sloppy: true });
      $id('gBoard').anim = m; sfxMove(m.san); renderGuide(); step();
    }, i === mv.length - k ? 300 : 560);
  };
  step();
}
function extraMoves(moves) { // how many moves to animate from the position already shown
  var mv = gSplit(moves), prev = G.lastMoves || [];
  if (prev.length < mv.length && prefixEq(mv, prev)) return Math.min(mv.length - prev.length, 6);
  return Math.min(mv.length, 1);
}
function showCard() {
  resetCardState();
  var c = curCard();
  G.g = c.g;
  G.side = c.g.colour === 'white' ? 'w' : 'b';
  if (!G.review) gSave(c.g.id, G.si, false);
  window.scrollTo(0, 0);
  var t = c.type;
  if (t === 'story') gShow(c.x.moves, extraMoves(c.x.moves), function () { G.arrows = c.x.arrows || []; G.marks = c.x.marks || []; });
  else if (t === 'plans') gShow(c.g.setup.moves, 0);
  else if (t === 'setup') startSetup(c);
  else if (t === 'reply') { G.status = 'They play ' + gSplit(c.r.moves).slice(-1)[0] + '…'; gShow(c.r.moves, 1, function () { G.live = 'answer'; G.status = 'Your move: what fits the plan?'; }); }
  else if (t === 'spring') { G.lineIdx = 0; G.status = 'Find the winning idea.'; gShow(c.t.moves, 1, function () { G.live = 'spring'; }); }
  else if (t === 'avoid') { G.status = 'Your move. Stay safe.'; gShow(c.t.moves, 1, function () { G.live = 'safe'; }); }
  else if (t === 'choice') { G.opts = shuffleIdx(c.q.options.length); gShow(c.q.moves, 1, function () { G.arrows = c.q.arrows || []; }); }
  else if (t === 'square') { G.status = 'Tap a square on the board.'; gShow(c.q.moves, 1, function () { G.live = 'square'; }); }
  else if (t === 'move') { G.status = 'Your move.'; gShow(c.q.moves, 1, function () { G.live = 'qmove'; }); }
  else if (t === 'play') { G.chess = new Chess(); G.lastMoves = []; renderGuide(); }
  else if (t === 'finish') { G.chess = posAfter(c.g.setup.moves); gSave(c.g.id, 4, true); celebrate(); renderGuide(); }
  else if (t === 'rfinish') { dayDone('ideas'); G.chess = new Chess(); if (!G.empty) celebrate(); renderGuide(); }
  else renderGuide();
}
function shuffleIdx(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

/* setup: reach the target position; any sensible order counts */
function startSetup(c) {
  var mv = gSplit(c.g.setup.moves), par = c.g.colour === 'white' ? 0 : 1;
  G.userBook = mv.filter(function (m, i) { return i % 2 === par; });
  G.oppBook = mv.filter(function (m, i) { return i % 2 !== par; });
  G.chess = new Chess(); G.lastMoves = []; G.moves = 0;
  G.live = 'setup';
  setupGhost();
  G.status = 'Put your pieces on the faint squares. Any sensible order works.';
  if (G.side === 'b') setupOpp(); else renderGuide();
}
function setupGhost() {
  var tgt = G.g.setup.target, gh = {}, left = 0;
  Object.keys(tgt).forEach(function (sq) { var p = G.chess.get(sq); if (!p || p.color + p.type.toUpperCase() !== tgt[sq]) { gh[sq] = tgt[sq]; left++; } });
  G.ghost = gh;
  return left;
}
function oppBookMove() {
  // first book move that is legal here and doesn't just hang the piece (the user may have picked an unusual order)
  for (var i = 0; i < G.oppBook.length; i++) {
    var m = G.chess.move(G.oppBook[i], { sloppy: true });
    if (!m) continue;
    if (hangs(G.chess, m.to)) { G.chess.undo(); continue; }
    G.oppBook.splice(i, 1); return m;
  }
  return null;
}
function setupOpp() {
  var token = G.token = {};
  G.timer = setTimeout(function () {
    if (!G || G.token !== token) return;
    G.timer = null;
    var m = oppBookMove() || fallbackMove(G.chess);
    if (m) { $id('gBoard').anim = m; sfxMove(m.san); }
    setupGhost();
    renderGuide();
  }, 520);
}
// can a bishop/queen of this colour still reach `sq` in at most 2 moves? Only its own pieces block it
// (enemy pieces may move or be traded). Pieces already standing on one of their own target squares don't count.
var SLIDE = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]] };
function canReach(chess, sq, code, tgt) {
  var color = code[0], type = code[1].toLowerCase(), own = {}, starts = [];
  chess.board().forEach(function (row, r) { row.forEach(function (p, f) {
    if (!p || p.color !== color) return;
    var s2 = 'abcdefgh'[f] + (8 - r);
    own[s2] = true;
    if (p.type === type && tgt[s2] !== code) starts.push(s2);
  }); });
  var seen = {}, front = starts, step = function (from) {
    var out = [], f = from.charCodeAt(0) - 97, r = +from[1];
    SLIDE[type].forEach(function (d) {
      for (var x = f + d[0], y = r + d[1]; x >= 0 && x < 8 && y >= 1 && y <= 8; x += d[0], y += d[1]) {
        var t = 'abcdefgh'[x] + y;
        if (t === sq) { out.push(t); break; }
        if (own[t]) break;
        out.push(t);
      }
    });
    return out;
  };
  for (var depth = 0; depth < 2; depth++) {
    var next = [];
    for (var i = 0; i < front.length; i++) {
      var ns = step(front[i]);
      for (var j = 0; j < ns.length; j++) { if (ns[j] === sq) return true; if (!seen[ns[j]]) { seen[ns[j]] = 1; next.push(ns[j]); } }
    }
    front = next;
  }
  return false;
}
// the move just played (already on the board) cut off a bishop or queen that still has to reach its faint square?
function setupBlocked(chess, tgt) {
  var after = chess, m = after.undo();
  if (!m) return null;
  var hit = null;
  Object.keys(tgt).forEach(function (sq) {
    var code = tgt[sq], t = code[1];
    if (hit || (t !== 'B' && t !== 'Q')) return;
    var on = function () { var p = after.get(sq); return !!p && p.color + p.type.toUpperCase() === code; };
    if (on()) return;
    if (canReach(after, sq, code, tgt)) { after.move(m); if (!on() && !canReach(after, sq, code, tgt)) hit = { sq: sq, type: t }; after.undo(); }
  });
  after.move(m);
  return hit;
}
function setupAttempt(m, from, to) {
  var tgt = G.g.setup.target, pc = m.color + m.piece.toUpperCase(), bi = -1;
  G.userBook.forEach(function (s, i) { if (bi < 0 && sanBare(s) === sanBare(m.san)) bi = i; });
  var onTarget = tgt[m.to] === pc;
  if (bi < 0 && !onTarget) return gReject(from, to, m.san + " isn't part of this setup. Aim for the faint pieces.");
  if (bi < 0 && hangs(G.chess, m.to)) return gReject(from, to, 'Careful: ' + m.san + ' leaves your ' + PNAME[m.piece] + ' hanging. Try a different order.');
  var rule = setupOrderRule(m.san);
  if (rule) return gReject(from, to, rule[2]);
  var blk = setupBlocked(G.chess, tgt);
  if (blk) return gReject(from, to, m.san + ' blocks your ' + PNAME[blk.type.toLowerCase()] + ': it can\'t get to ' + blk.sq + ' any more. Bring the ' + PNAME[blk.type.toLowerCase()] + ' out first.');
  if (bi < 0) G.userBook.forEach(function (s, i) { if (bi < 0 && (sanBare(s).slice(-2) === m.to || (s[0] === 'O' && m.san[0] === 'O'))) bi = i; });
  if (bi >= 0) G.userBook.splice(bi, 1);
  sfxMove(m.san);
  G.moves++; G.wrongSq = []; G.hint = []; G.arrows = []; G.fails = 0;
  if (!setupGhost()) { G.solved = true; G.live = false; G.status = 'Setup complete!'; G.cls = 'ok'; sfx('done'); renderGuide(); return; }
  G.status = onTarget ? 'Good: that piece is on its best square.' : 'Good move.'; G.cls = 'ok';
  setupOpp();
  renderGuide();
}
// an order rule from the guide this move breaks: [first, then, why] where `first` hasn't been played yet
function setupOrderRule(san) {
  var rules = G.g.setup.order || [];
  for (var i = 0; i < rules.length; i++) if (sanBare(san) === rules[i][1] && sanIn(rules[i][0], G.userBook)) return rules[i];
  return null;
}
function setupHint() {
  var ch = G.chess, tgt = G.g.setup.target;
  var ok = function (m) { if (!m || setupOrderRule(m.san)) return false; ch.move(m); var b = setupBlocked(ch, tgt); ch.undo(); return !b; };
  for (var i = 0; i < G.userBook.length; i++) { var m = moveSquares(ch, G.userBook[i]); if (ok(m)) return m; }
  return ch.moves({ verbose: true }).filter(function (m) { return tgt[m.to] === m.color + m.piece.toUpperCase() && ok(m); })[0] || null;
}
function gReject(from, to, msg) {
  G.chess.undo();
  G.wrongSq = [from, to]; G.fails++;
  G.status = msg; G.cls = 'bad';
  sfx('wrong');
  if (G.fails >= 2) showHint();
  renderGuide();
}
function expectedNow() {
  var c = curCard();
  if (c.type === 'setup') return setupHint();
  if (c.type === 'reply') return moveSquares(G.chess, c.r.answer[0]);
  if (c.type === 'spring') return moveSquares(G.chess, gSplit(c.t.line)[G.lineIdx]);
  if (c.type === 'avoid') return moveSquares(G.chess, c.t.safe[0]);
  if (c.type === 'move') return moveSquares(G.chess, c.q.answer[0]);
  if (c.type === 'square') return { from: c.q.answer[0], to: c.q.answer[0] };
  if (c.type === 'play') return playSuggest();
  return null;
}
// first hint: which piece; second: the arrow
function showHint() {
  var c = curCard(), m = expectedNow();
  if (!m) return;
  if (c.type === 'square') { G.marks = [m.to]; }
  else if (G.shownHint) { G.hint = [m.from]; G.arrows = [[m.from, m.to, 'b']]; }
  else { G.hint = [m.from]; }
  G.shownHint = true;
}
function guideAttempt(from, to, piece) {
  if (G.live === 'play' && !piece) { // a free game: you choose what a pawn becomes
    var me = G, at = G.chess.fen();
    askPromo(G.chess, from, to, function (p) {
      if (G !== me || G.live !== 'play' || G.chess.fen() !== at) return;
      if (p) guideAttempt(from, to, p); else { G.sel = null; G.dots = []; renderGuide(); }
    });
    return;
  }
  var c = curCard(), fen = G.chess.fen();
  var m = G.chess.move({ from: from, to: to, promotion: piece || 'q' });
  G.sel = null; G.dots = [];
  if (!m) { renderGuide(); return; }
  var L = G.live;
  if (L === 'setup') return setupAttempt(m, from, to);
  if (L === 'answer') {
    if (sanIn(m.san, c.r.answer)) return gSolved(m, '✓ ' + m.san + (sanBare(m.san) === sanBare(c.r.answer[0]) ? '' : ' works too.'));
    return gReject(from, to, m.san + " isn't the idea here. Think about the plan and try again.");
  }
  if (L === 'spring') {
    var line = gSplit(c.t.line);
    if (sanBare(m.san) !== sanBare(line[G.lineIdx])) return gReject(from, to, 'Not quite. Look for something forcing: checks, captures, threats.');
    G.lineIdx++; sfxMove(m.san); G.wrongSq = []; G.hint = []; G.arrows = []; G.shownHint = false; G.fails = 0;
    if (G.lineIdx >= line.length) return gSolved(null, '✓ Got it!');
    G.status = 'Good. Keep going…'; G.cls = 'ok';
    var token = G.token = {};
    G.timer = setTimeout(function () {
      if (!G || G.token !== token) return;
      G.timer = null;
      var r = G.chess.move(line[G.lineIdx++], { sloppy: true });
      $id('gBoard').anim = r; sfxMove(r.san);
      if (G.lineIdx >= line.length) gSolved(null, '✓ Got it!'); else renderGuide();
    }, 650);
    renderGuide(); return;
  }
  if (L === 'safe') {
    if (sanIn(m.san, c.t.safe)) return gSolved(m, '✓ Safe. ' + m.san + ' avoids the trap.');
    var d = gSplit(c.t.danger);
    if (sanBare(m.san) === sanBare(d[0])) { G.chess.undo(); playDanger(true); return; }
    return safeJudge(m, from, to);
  }
  if (L === 'qmove') {
    var ok = sanIn(m.san, c.q.answer);
    gGrade(c, ok && !G.fails);
    if (ok) return gSolved(m, '✓ ' + m.san);
    return gReject(from, to, m.san + ' is not it. Try again.');
  }
  if (L === 'play') return playAttempt(m, from, to, fen);
  renderGuide();
}
function gSolved(m, msg) {
  if (m) sfxMove(m.san);
  G.solved = true; G.live = false; G.wrongSq = []; G.hint = []; G.arrows = [];
  G.status = msg; G.cls = 'ok';
  renderGuide();
}
// a safe move the course doesn't list: the engine decides, with the same limit as the game analysis
function safeJudge(m, from, to) {
  var token = G.token = {};
  G.chess.undo();
  var fen = G.chess.fen();
  G.busy = true; G.status = 'Checking ' + m.san + '…'; G.cls = '';
  renderGuide();
  sfFine(fen, from + to + (m.promotion || '')).then(function (ok) {
    if (!G || G.token !== token) return;
    G.busy = false;
    G.chess.move(m.san);
    if (ok) return gSolved(m, '✓ Safe. ' + m.san + ' avoids the trap too. The course plays ' + curCard().t.safe[0] + '.');
    gReject(from, to, ok === null ? m.san + ' could not be checked without the engine. Try one of the main moves.' : m.san + ' avoids this trap, but gives away too much. Look for a better move.');
  });
}
// the trap line plays out, then the board resets so the user can play a safe move
function playDanger(fromMistake) {
  var c = curCard(), base = gSplit(c.t.moves), d = gSplit(c.t.danger), i = 0, token = G.token = {};
  G.live = false; G.busy = true; G.arrows = []; G.hint = []; G.wrongSq = [];
  G.status = fromMistake ? "That's the trap! Watch what happens…" : 'Watch what happens if you fall for it…'; G.cls = 'bad';
  if (fromMistake) sfx('wrong');
  renderGuide();
  var step = function () {
    G.timer = setTimeout(function () {
      if (!G || G.token !== token) return;
      if (i < d.length) { var m = G.chess.move(d[i++], { sloppy: true }); $id('gBoard').anim = m; sfxMove(m.san); renderGuide(); step(); return; }
      G.timer = setTimeout(function () {
        if (!G || G.token !== token) return;
        G.chess = posAfter(base); G.busy = false; G.timer = null; G.live = 'safe'; G.watched = true;
        G.status = 'Now play a safe move instead.'; G.cls = '';
        renderGuide();
      }, 1600);
    }, 700);
  };
  step();
}
function guideSquare(sq) {
  var c = curCard();
  if (G.solved || G.busy) return;
  var ok = c.q.answer.indexOf(sq) >= 0;
  gGrade(c, ok && !G.fails);
  if (ok) { G.marks = [sq]; gSolved(null, '✓ ' + sq + ' is right.'); G.marks = [sq]; renderGuide(); return; }
  G.fails++; G.wrongSq = [sq]; G.status = 'Not ' + sq + '. Try again.'; G.cls = 'bad'; sfx('wrong');
  if (G.fails >= 2) G.marks = [c.q.answer[0]];
  renderGuide();
}
function gGrade(c, ok) {
  if (c.graded) return;
  c.graded = true;
  review(ideaKey(c.g, c.qi), ok ? 3 : 1);
  if (G.review) { if (ok) G.ok++; else G.bad++; }
  updateReviewBadge();
}
function guideChoice(i) {
  var c = curCard();
  if (G.solved) return;
  var ok = i === c.q.answer;
  gGrade(c, ok && !G.fails);
  if (ok) { G.picked = i; gSolved(null, '✓ Right.'); return; }
  G.fails++; G.wrong = G.wrong.concat([i]); G.status = 'Not that one. Try again.'; G.cls = 'bad'; sfx('wrong');
  renderGuide();
}
// "Show me": reveal the answer (no credit)
function guideShow() {
  var c = curCard(), t = c.type;
  if (t === 'choice') { gGrade(c, false); G.picked = c.q.answer; gSolved(null, 'The answer is highlighted.'); return; }
  if (t === 'square') { gGrade(c, false); gSolved(null, 'The square is highlighted.'); G.marks = c.q.answer.slice(0, 1); renderGuide(); return; }
  if (t === 'setup') { // play the rest of the setup for the user
    G.live = false; G.busy = true;
    var token = G.token = {}, run = function () {
      if (!G || G.token !== token) return;
      if (!setupGhost()) { G.busy = false; G.timer = null; gSolved(null, 'Here is the full setup. Press Retry to build it yourself.'); return; }
      var m = null;
      if (G.chess.turn() === G.side) { var h = setupHint(); m = h ? G.chess.move(h.san) : null; if (m) { var bi = G.userBook.indexOf(m.san); if (bi >= 0) G.userBook.splice(bi, 1); } }
      else m = oppBookMove() || fallbackMove(G.chess);
      if (!m) { G.busy = false; G.timer = null; gSolved(null, 'Here is the setup.'); return; }
      $id('gBoard').anim = m; sfxMove(m.san); setupGhost(); renderGuide();
      G.timer = setTimeout(run, 450);
    };
    run(); return;
  }
  if (t === 'move') gGrade(c, false);
  if (t === 'spring') { // play the whole remaining line
    var line = gSplit(c.t.line), token2 = G.token = {};
    G.live = false; G.busy = true;
    var go2 = function () {
      if (!G || G.token !== token2) return;
      if (G.lineIdx >= line.length) { G.busy = false; G.timer = null; gSolved(null, 'That is the winning line.'); return; }
      var r = G.chess.move(line[G.lineIdx++], { sloppy: true }); $id('gBoard').anim = r; sfxMove(r.san); renderGuide();
      G.timer = setTimeout(go2, 650);
    };
    go2(); return;
  }
  var m = expectedNow();
  if (!m) return;
  var r = G.chess.move(m.san);
  $id('gBoard').anim = r;
  gSolved(r, 'The move is ' + r.san + '.');
}

/* ---------- engine: Stockfish 10 (asm.js build, GPL) in a web worker, loaded at runtime like chess.js ---------- */
var SF_URL = 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.asm.js';
var sfWorker = null, sfLoading = null, sfChain = Promise.resolve();
function sfLoad() {
  if (sfWorker) return Promise.resolve(sfWorker);
  if (sfLoading) return sfLoading;
  sfLoading = fetch(SF_URL).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (txt) {
    return new Promise(function (resolve, reject) { // ready once it answers: compiling can take long on a phone and must not count as search time
      var w = new Worker(URL.createObjectURL(new Blob([txt], { type: 'application/javascript' })));
      var t = setTimeout(function () { w.terminate(); reject(new Error('The engine did not start.')); }, 40000);
      w.onerror = function () { clearTimeout(t); w.terminate(); if (sfWorker === w) sfWorker = null; sfLoading = null; reject(new Error('The engine stopped.')); };
      w.onmessage = function (e) { if (String(e.data).indexOf('uciok') === 0) { clearTimeout(t); sfWorker = w; resolve(w); } };
      w.postMessage('uci');
    });
  });
  sfLoading.catch(function () { sfLoading = null; }); // offline: try again next game
  return sfLoading;
}
// analyse a position: resolves to [{uci, score}] best first, score in centipawns for the side to move (mate = ±100000-ish)
function sfAnalyse(fen, depth, multipv, skill, movetime, searchmoves) {
  var job = sfChain.then(function () {
    return sfLoad().then(function (w) {
      return new Promise(function (resolve) {
        var best = {}, done = false;
        var bm = null;
        var finish = function () { if (done) return; done = true; clearTimeout(t); w.onmessage = null; var out = Object.keys(best).sort().map(function (k) { return best[k]; }); out.bestmove = bm; resolve(out); };
        // too slow: ask it to stop, and wait for its answer so that can't be taken for the next question's. No answer: start a fresh engine next time
        var t = setTimeout(function () { w.postMessage('stop'); t = setTimeout(function () { w.terminate(); sfWorker = sfLoading = null; finish(); }, 1500); }, 6000);
        w.onmessage = function (e) {
          var s = String(e.data);
          if (s.indexOf('bestmove') === 0) { bm = s.split(' ')[1]; finish(); return; }
          var m = /^info .*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (\S+)/.exec(s);
          if (m) { var v = +m[3], pv = / pv (.*)$/.exec(s); best[m[1]] = { uci: m[4], pv: pv ? pv[1].split(' ') : [m[4]], score: m[2] === 'mate' ? (v > 0 ? 100000 - v * 100 : -100000 - v * 100) : v }; }
        };
        w.postMessage('setoption name MultiPV value ' + (multipv || 1));
        w.postMessage('setoption name Skill Level value ' + (skill == null ? 20 : skill)); // every job sets it, so a weak bot never leaks into analysis
        w.postMessage('position fen ' + fen);
        w.postMessage((movetime ? 'go movetime ' + movetime : 'go depth ' + (depth || 11)) + (searchmoves ? ' searchmoves ' + searchmoves : ''));
      });
    });
  });
  sfChain = job.catch(function () {});
  return job;
}
function uciMove(chess, uci) { return uci ? moveSquares(chess, { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }) : null; }

/* play it: a short real game against the trainer. It plays the opening's main lines, then real engine moves.
   Your moves are judged by the engine (how much they lose), not by where the pieces land. */
function guidePool(g) { // real game lines only (trap lines are left out: they contain deliberate mistakes)
  return [g.setup.moves].concat(g.idea.map(function (x) { return x.moves; }), g.replies.map(function (r) { return r.moves; })).map(gSplit);
}
function bookNext(pool, hist) {
  var out = [];
  pool.forEach(function (l) { if (l.length > hist.length && prefixEq(l, hist) && out.indexOf(l[hist.length]) < 0) out.push(l[hist.length]); });
  return out;
}
function playStart() {
  var c = curCard();
  G.pool = guidePool(c.g);
  G.line = gSplit(c.g.replies[Math.floor(Math.random() * c.g.replies.length)].moves);
  G.chess = new Chess(); G.lastMoves = [];
  G.pl = { n: 0, book: 0, good: 0, inacc: 0, mistake: 0, blunder: 0 };
  G.playing = true; G.live = 'play'; G.solved = false; G.pre = null; G.evalNow = null; G.noEngine = false;
  G.status = 'Your move.'; G.cls = '';
  sfLoad().catch(function () { G.noEngine = true; });
  if (G.side === 'b') { G.status = 'The trainer moves first…'; playOpp(); } else { playPre(); renderGuide(); }
}
// start analysing the position as soon as it's the user's turn, so judging their move is quick
function playPre() { var fen = G.chess.fen(); G.pre = sfAnalyse(fen, 11, 3).then(function (r) { return r; }, function () { return null; }); G.preFen = fen; }
function playSuggest() { // for Hint: the opening's own move while still in theory, else the engine's best move
  var ch = G.chess, book = bookNext(G.pool, ch.history()), lines = G.preLines;
  for (var j = 0; j < book.length; j++) { var m = moveSquares(ch, book[j]); if (m) return m; }
  if (!lines || !lines.length) return null;
  // off book: among moves almost as good as the best (within 0.4), prefer one that builds the opening's setup
  var tgt = G.g.setup.target, near = lines.filter(function (l) { return lines[0].score - l.score <= 40; }).map(function (l) { return uciMove(ch, l.uci); }).filter(Boolean);
  return near.filter(function (m) { return tgt[m.to] === m.color + m.piece.toUpperCase(); })[0] || near[0] || uciMove(ch, lines[0].uci);
}
function playHint() {
  if (!G.pre || G.busy) return;
  G.busy = true; renderGuide();
  G.pre.then(function (lines) {
    G.busy = false;
    G.preLines = lines;
    var m = playSuggest();
    if (m) { G.hint = [m.from]; if (G.shownHint) G.arrows = [[m.from, m.to, 'b']]; G.shownHint = true; G.status = G.arrows.length ? 'Try ' + m.san + '.' : 'Look at the highlighted piece.'; G.cls = ''; }
    renderGuide();
  });
}
function playAttempt(m, from, to) {
  var hist = G.chess.history(), prev = hist.slice(0, -1), pc = m.color + m.piece.toUpperCase(), afterFen = G.chess.fen();
  var book = bookNext(G.pool, prev).some(function (s) { return sanBare(s) === sanBare(m.san); });
  var onPlan = G.g.setup.target[m.to] === pc, token = G.token = {};
  sfxMove(m.san);
  G.busy = true; G.wrongSq = []; G.hint = []; G.arrows = []; G.shownHint = false;
  G.status = 'Checking ' + m.san + '…'; G.cls = '';
  renderGuide();
  var pre = G.pre || Promise.resolve(null);
  pre.then(function (before) {
    if (!G || G.token !== token) return null;
    if (!before) return [null, null];
    return sfAnalyse(afterFen, 11, 1).then(function (after) { return [before, after]; }, function () { return [before, null]; });
  }).then(function (r) {
    if (!G || G.token !== token || !r) return;
    G.busy = false;
    var before = r[0], after = r[1];
    if (!before || !before.length || !after || !after.length) return playJudgeOffline(m, from, to, book);
    var best = before[0], got = -after[0].score, loss = Math.max(0, best.score - got);
    var bestMove = (function () { G.chess.undo(); G.preLines = before; var x = playSuggest(); G.chess.move(m.san); return x; })();
    var isBest = best.uci.slice(0, 4) === from + to;
    G.evalNow = got;
    if (loss > 300 && !book) { // blunder: take it back
      G.pl.blunder++;
      G.chess.undo(); G.wrongSq = [from, to]; G.fails++;
      G.status = m.san + (got < -50000 ? ' allows checkmate.' : ' loses material.') + ' Try another move.'; G.cls = 'bad';
      sfx('wrong'); G.preLines = before;
      renderGuide(); return;
    }
    G.pl.n++;
    if (book) { G.pl.book++; G.status = '✓ ' + m.san + ': book move.'; G.cls = 'ok'; }
    else if (loss <= 30 || isBest) { G.pl.good++; G.status = '✓ ' + m.san + (isBest ? ': the best move.' : ': excellent.'); G.cls = 'ok'; }
    else if (loss <= 80) { G.pl.good++; G.status = '✓ ' + m.san + ': good move.'; G.cls = 'ok'; }
    else if (loss <= 150) { G.pl.inacc++; G.status = m.san + ' is a bit inaccurate.' + (bestMove ? ' ' + bestMove.san + ' was stronger.' : ''); G.cls = 'warn'; }
    else { G.pl.mistake++; G.status = m.san + ' is a mistake.' + (bestMove ? ' ' + bestMove.san + ' was much better.' : ''); G.cls = 'bad'; }
    if (G.cls === 'ok' && onPlan && !book) G.status += ' It fits the plan too.';
    G.fails = 0;
    if (G.pl.n >= 10 || G.chess.game_over()) return playEnd();
    playOpp();
    renderGuide();
  });
}
// no engine (offline): only catch hanging pieces and mate-in-one, never push a move
function playJudgeOffline(m, from, to, book) {
  if (allowsMate(G.chess) || (!book && PVAL[m.piece] >= 3 && hangs(G.chess, m.to))) {
    G.pl.blunder++; G.chess.undo(); G.wrongSq = [from, to]; G.fails++;
    G.status = m.san + ' loses material. Try another move.'; G.cls = 'bad'; sfx('wrong'); renderGuide(); return;
  }
  G.pl.n++;
  if (book) { G.pl.book++; G.status = '✓ ' + m.san + ': book move.'; } else { G.pl.good++; G.status = '✓ ' + m.san + ' (offline: only safety is checked).'; }
  G.cls = 'ok';
  if (G.pl.n >= 10 || G.chess.game_over()) return playEnd();
  playOpp(); renderGuide();
}
function playOpp() {
  var token = G.token = {}, t0 = Date.now();
  G.busy = true;
  var finish = function (m) {
    if (!G || G.token !== token) return;
    var wait = Math.max(0, 500 - (Date.now() - t0));
    G.timer = setTimeout(function () {
      if (!G || G.token !== token) return;
      G.timer = null; G.busy = false;
      if (m) m = G.chess.move(m.san);
      if (m) { $id('gBoard').anim = m; sfxMove(m.san); }
      if (!m || G.chess.game_over()) return playEnd();
      if (!G.status || G.status.indexOf('moves first') >= 0) { G.status = 'Your move.'; G.cls = ''; }
      playPre();
      renderGuide();
    }, wait);
  };
  var ch = G.chess, hist = ch.history();
  // 1) the chosen main line, 2) another main line from here, 3) the engine, picking among near-equal top moves
  if (G.line.length > hist.length && prefixEq(G.line, hist)) { var lm = moveSquares(ch, G.line[hist.length]); if (lm) { finish(lm); return; } }
  var bk = bookNext(G.pool, hist).map(function (s) { return moveSquares(ch, s); }).filter(Boolean);
  if (bk.length) { finish(bk[Math.floor(Math.random() * bk.length)]); return; }
  sfAnalyse(ch.fen(), 10, 3).then(function (lines) {
    if (!G || G.token !== token) return;
    var ok = lines.filter(function (l) { return lines[0].score - l.score <= 35; });
    var pick = ok[Math.random() < .6 ? 0 : Math.floor(Math.random() * ok.length)] || lines[0];
    finish((pick && uciMove(ch, pick.uci)) || fallbackMove(new Chess(ch.fen())));
  }, function () {
    if (!G || G.token !== token) return;
    var c2 = new Chess(ch.fen()), fm = fallbackMove(c2);
    finish(fm);
  });
}
function playEvalText(cp, side) { // cp from the user's point of view
  if (cp == null) return '';
  if (cp > 50000) return 'You have a forced mate.';
  if (cp < -50000) return 'You are getting mated.';
  // a quick engine search overrates small edges in sharp openings, so only call out clear advantages
  if (Math.abs(cp) < 250) return 'The position is balanced: a normal game for both sides.';
  return cp > 0 ? 'You have a clear advantage.' : 'Your opponent has a clear advantage.';
}
function playEnd() {
  G.playing = false; G.live = false; G.solved = true; G.busy = false; G.timer = null;
  var p = G.pl, stars = !p.mistake && !p.blunder && p.inacc <= 1 ? 3 : p.mistake + p.blunder <= 1 ? 2 : 1;
  G.stars = stars;
  G.status = 'Game over: ' + '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars); G.cls = 'ok';
  sfx('done');
  renderGuide();
}

/* navigation inside a lesson */
function guideNext() {
  if (!G || G.busy) return;
  var step = G.steps[G.si];
  if (G.ci + 1 < step.length) { G.ci++; showCard(); return; }
  if (G.review) return;
  gSave(G.g.id, G.si, true);
  if (G.si + 1 < G.steps.length) { G.si++; G.ci = 0; toast('✓ ' + STEP_NAMES[G.si - 1] + ' complete'); showCard(); }
}
function guideBack() {
  if (!G) return;
  if (G.ci > 0) { G.ci--; showCard(); return; }
  if (!G.review && G.si > 0) { G.si--; G.ci = G.steps[G.si].length - 1; showCard(); }
}
function guideJump(si) { if (G && !G.review) { G.si = si; G.ci = 0; showCard(); } }
function needsSolve(c) { return ['setup', 'reply', 'spring', 'avoid', 'choice', 'square', 'move', 'play'].indexOf(c.type) >= 0; }
function liHtml(a) { return a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }

function renderGuide() {
  if (!G || !G.chess) return;
  var c = curCard(), g = G.g, orient = (G.side === 'w') !== G.flip ? 'white' : 'black';
  if (G.view != null && (G.viewChess !== G.chess || G.viewLen !== G.chess.history().length)) G.view = null; // new card or a new move: back to the live position
  $id('view-guide').classList.toggle('viewing', G.view != null);
  if (G.view != null) { var vc = chessAt(G.chess, G.view); drawBoard($id('gBoard'), vc, orient, { last: lastMove(vc) }); }
  else drawBoard($id('gBoard'), G.chess, orient, { last: lastMove(G.chess), sel: G.sel, dots: G.dots, wrong: G.wrongSq, hint: G.hint, marks: G.marks, arrows: G.busy ? [] : G.arrows, ghost: G.ghost });
  $id('view-guide').classList.toggle('reviewing', G.review);
  $id('gExit').textContent = G.review ? '◀ Home' : '◀ Courses';
  $id('gName').innerHTML = G.review ? 'Review your ideas' + (c.type !== 'rfinish' ? ' <span class="chip">' + esc(g.name) + '</span>' : '') : esc(g.name) + ' <span class="chip ' + g.colour + '">' + (g.colour === 'white' ? 'as White' : 'as Black') + '</span>';
  $id('gSteps').innerHTML = G.review ? '' : STEP_NAMES.map(function (n, i) {
    var done = gProg(g.id).done[i];
    return '<button type="button" class="pill' + (i === G.si ? ' cur' : '') + (done ? ' done' : '') + '" data-step="' + i + '"><i>' + (done ? '✓' : i + 1) + '</i><span>' + n + '</span></button>';
  }).join('');
  var step = G.steps[G.si], dots = step.map(function (x, i) { return '<i class="' + (i < G.ci ? 'past' : i === G.ci ? 'now' : '') + '"></i>'; }).join('');
  var html = step.length > 1 ? '<div class="gprog">' + dots + '</div>' : '', canNext = !needsSolve(c) || G.solved, last = G.ci + 1 >= step.length;
  var stat = G.status ? '<div class="gstat ' + G.cls + '">' + esc(G.status) + '</div>' : '';
  var t = c.type, nextLabel = G.review ? 'Next ▶' : last ? (G.si + 1 < G.steps.length ? 'Next step ▶' : 'Finish') : 'Next ▶';
  if (t === 'story') html += '<span class="kicker">' + STEP_NAMES[0] + '</span><h2>' + esc(c.x.title) + '</h2><p class="lead">' + esc(c.x.text) + '</p>';
  else if (t === 'plans') {
    var st = structById(g.structure);
    html += '<span class="kicker">The plans</span><h2>' + esc(g.tagline) + '</h2>' +
      '<div class="plans"><div><h4>Your plans</h4><ul>' + liHtml(g.plans.you) + '</ul></div><div><h4>What they want</h4><ul>' + liHtml(g.plans.them) + '</ul></div></div>' +
      (st ? '<button type="button" class="linkish" data-g="struct" data-id="' + st.id + '">Pawn structure: ' + esc(st.name) + '</button>' : '');
  }
  else if (t === 'setup') html += '<span class="kicker">' + STEP_NAMES[1] + '</span><h2>Build your setup</h2><p class="lead">Play your moves so your pieces land on the faint squares. The trainer answers with typical moves. The order is up to you, as long as nothing hangs.</p>' + stat +
    '<div class="gcount">' + (G.solved ? 'All pieces placed' : Object.keys(G.ghost || {}).length + ' left to place') + '</div>';
  else if (t === 'reply') html += '<span class="kicker">' + STEP_NAMES[2] + '</span><h2>' + esc(c.r.name) + '</h2>' + stat +
    (G.solved ? '<p class="lead good">' + esc(c.r.text) + '</p>' : (G.shownHint ? '<p class="lead hintp">Hint: ' + esc(c.r.text) + '</p>' : ''));
  else if (t === 'spring' || t === 'avoid') html += '<span class="kicker">' + (t === 'spring' ? 'Trap to spring' : 'Trap to avoid') + '</span><h2>' + esc(c.t.name) + '</h2><p class="lead">' + esc(c.t.text) + '</p>' + stat +
    (G.solved ? '<p class="lead good">' + esc(c.t.after) + '</p>' : '') +
    (t === 'avoid' && !G.solved && !G.busy && !G.watched ? '<button type="button" data-g="danger">Show me the trap</button>' : '');
  else if (t === 'choice') html += '<span class="kicker">Quick check</span><h2>' + esc(c.q.q) + '</h2><div class="opts">' + G.opts.map(function (i) {
      var cls = G.picked === i ? ' right' : G.wrong.indexOf(i) >= 0 ? ' wrongo' : '';
      return '<button type="button" class="opt' + cls + '" data-g="opt" data-i="' + i + '"' + (G.solved || G.busy ? ' disabled' : '') + '>' + esc(c.q.options[i]) + '</button>';
    }).join('') + '</div>' + stat + (G.solved ? '<p class="lead good">' + esc(c.q.why) + '</p>' : '');
  else if (t === 'square' || t === 'move') html += '<span class="kicker">Quick check</span><h2>' + esc(c.q.q) + '</h2>' + stat + (G.solved ? '<p class="lead good">' + esc(c.q.why) + '</p>' : '');
  else if (t === 'play') {
    html += '<span class="kicker">' + STEP_NAMES[4] + '</span><h2>Play the opening</h2>';
    if (!G.playing && !G.solved) html += '<p class="lead">Play a real game: 10 moves against the trainer. It starts with one of the common replies, then plays real engine moves. Every move you make is checked by the engine, so there is no single right answer: play the opening\'s ideas and good chess.</p><button type="button" class="primary big" data-g="playstart">Start the game</button>';
    else {
      var P = G.pl;
      html += stat + '<div class="gcount">' + (G.solved ? 'Finished' : 'Move ' + Math.min(P.n + 1, 10) + ' of 10') + ': ' + P.book + ' book, ' + P.good + ' good, ' + P.inacc + ' inaccurate, ' + P.mistake + (P.mistake === 1 ? ' mistake' : ' mistakes') + (P.blunder ? ', ' + P.blunder + ' taken back' : '') + '</div>';
      if (G.solved) html += '<p class="lead good">' + (G.stars === 3 ? 'Excellent: clean, strong opening play.' : G.stars === 2 ? 'Nice game: one slip, otherwise solid.' : 'Good practice. Play again and look for the stronger moves.') + (G.evalNow != null ? ' ' + playEvalText(G.evalNow) : '') + '</p><button type="button" data-g="playstart">Play again</button>';
    }
  }
  else if (t === 'finish') {
    var nx = nextGuideId(g.id), fam = libFamilyFor(g), due = dueIdeas(false).length;
    html += '<div class="finish"><div class="medal">♛</div><h2>You know the ' + esc(g.name) + '!</h2><p class="lead">' + esc(g.tagline) + '</p>' +
      '<div class="row">' + (due ? '<button type="button" class="primary" data-g="review">Review ideas (' + due + ')</button>' : '') +
      (nx ? '<button type="button" class="primary" data-g="guide" data-id="' + nx + '">Next: ' + esc(guideById(nx).name) + '</button>' : '') +
      (fam ? '<button type="button" data-g="lines" data-fam="' + esc(fam) + '">Go deeper: all lines</button>' : '') +
      '<button type="button" data-g="courses">All courses</button></div></div>';
  }
  else if (t === 'rfinish') html += G.empty && missDue().length
    ? '<h2>' + missDue().length + ' of your mistakes to retry</h2><p class="lead">Puzzles you missed and moves from your own games. Find the right move this time.</p><div class="row"><button type="button" class="primary" data-g="mine">Try them again</button></div>'
    : G.empty
    ? (dueIdeas(true).length
      ? '<h2>All caught up</h2><p class="lead">Nothing is due right now. Each idea comes back here when it\'s time to refresh it.</p><div class="row"><button type="button" class="primary" data-g="reviewall">Practise all ideas anyway</button><button type="button" data-g="courses">Courses</button></div>'
      : '<h2>Nothing to review yet</h2><p class="lead">Questions from the opening courses, puzzles you miss and mistakes from your games come back here when it\'s time to try them again.</p><button type="button" class="primary" data-g="courses">Start a lesson</button>')
    : '<div class="finish"><div class="medal">★</div><h2>Review done</h2><p class="lead">' + G.ok + ' right, ' + G.bad + ' to look at again soon.</p><div class="row">' + (missDue().length ? '<button type="button" class="primary" data-g="mine">Now your mistakes (' + missDue().length + ')</button>' : '') + '<button type="button"' + (missDue().length ? '' : ' class="primary"') + ' data-g="home">Home</button><button type="button" data-g="courses">Courses</button></div></div>';
  var foot = '';
  if (t !== 'finish' && t !== 'rfinish') {
    foot += '<button type="button" class="ghost" data-g="back"' + (G.ci === 0 && (G.si === 0 || G.review) ? ' disabled' : '') + '>◀ Back</button>';
    if (needsSolve(c) && !G.solved && (t !== 'play' || G.playing) && t !== 'choice') foot += '<button type="button" data-g="hint"' + (G.busy ? ' disabled' : '') + '>Hint</button>';
    if (needsSolve(c) && !G.solved && t !== 'play') foot += '<button type="button" data-g="show"' + (G.busy ? ' disabled' : '') + '>Show me</button>';
    if (G.solved && (t === 'setup' || t === 'spring' || t === 'avoid')) foot += '<button type="button" data-g="retry">Retry</button>';
    foot += '<button type="button" class="primary" data-g="next"' + (canNext && !G.busy ? '' : ' disabled') + '>' + nextLabel + '</button>';
  }
  setPanel($id('gPanel'), html + (foot ? '<div class="gfoot">' + foot + '</div>' : ''));
  var lm = lastMove(G.chess);
  say((lm && lm.color !== G.side && !G.solved && needsSolve(c) ? moveWords(lm) + '. ' : '') + (G.status || (c.x && c.x.title) || (c.q && c.q.q) || (c.r && c.r.name) || (c.t && c.t.name) || ''));
  $id('gReplay').disabled = t !== 'story' || G.busy;
}
function onGuideClick(e) {
  var b = e.target.closest('button');
  if (!b || !G) return;
  if (b.dataset.step) { guideJump(+b.dataset.step); return; }
  var a = b.dataset.g;
  if (a === 'next') guideNext();
  else if (a === 'back') guideBack();
  else if (a === 'hint') { if (curCard().type === 'play') playHint(); else { showHint(); renderGuide(); } }
  else if (a === 'show') guideShow();
  else if (a === 'retry') showCard();
  else if (a === 'opt') guideChoice(+b.dataset.i);
  else if (a === 'danger') playDanger(false);
  else if (a === 'playstart') playStart();
  else if (a === 'struct') go('#/structure/' + b.dataset.id);
  else if (a === 'guide') go('#/guide/' + b.dataset.id);
  else if (a === 'review') go('#/review');
  else if (a === 'mine') openMistakes();
  else if (a === 'reviewall') openReview(true);
  else if (a === 'courses') go('#/courses');
  else if (a === 'home') go('#/');
  else if (a === 'lines') go(famHash(b.dataset.fam));
}
// ← and → step through the moves on the board; past the ends they go to the previous or next card
function guideStep(a) {
  if (!G || !G.chess || G.busy || G.timer) return false;
  var n = G.chess.history().length, v = G.view == null ? n : G.view, was = v;
  v = a === 'start' ? 0 : a === 'prev' ? Math.max(0, v - 1) : a === 'next' ? Math.min(n, v + 1) : n;
  if (v === was) return false;
  G.view = v >= n ? null : v; G.viewLen = n; G.viewChess = G.chess; G.sel = null; G.dots = [];
  if (a === 'next' && v > 0) { $id('gBoard').anim = chessAt(G.chess, v).history({ verbose: true }).pop(); sfxMove(G.chess.history()[v - 1]); }
  renderGuide();
  return true;
}
function guideKey(e) {
  if (!G) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); if (!guideStep('prev')) guideBack(); return; }
  if (e.key === 'ArrowRight' && G.view != null) { e.preventDefault(); guideStep('next'); return; }
  if (e.key === 'Enter' || e.key === 'ArrowRight') { var nb = document.querySelector('#gPanel [data-g="next"]'); if (nb && !nb.disabled) { e.preventDefault(); guideNext(); } }
}
function nextGuideId(id) {
  var style = (data.onboard && data.onboard.style) || 'solid', rec = RECOMMEND[style] || [];
  var order = rec.concat(GUIDES.map(function (g) { return g.id; }).filter(function (x) { return rec.indexOf(x) < 0; }));
  return order.filter(function (x) { return x !== id && !gProg(x).done[4]; })[0] || null;
}
function libFamilyFor(g) {
  if (!libReady || !lines.length) return null;
  var key = gSplit(g.key).join(' '), best = null;
  lines.forEach(function (l) { if (!best && !l.custom && l.moves.join(' ') === key) best = l.fam; });
  return best;
}
function toast(msg) {
  var t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add('out'); }, 1400);
  setTimeout(function () { t.remove(); }, 1900);
}
function celebrate() {
  sfx('done');
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, ps = [], t0 = performance.now();
  cv.className = 'confetti';
  document.body.appendChild(cv);
  var cols = ['#e0b25c', '#58c76b', '#5b9bf0', '#ff7a7a', '#f2f2f2'];
  for (var i = 0; i < 140; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 120, y: H * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 3, c: cols[i % cols.length], a: Math.random() * 6 });
  (function frame(now) {
    var dt = now - t0;
    ctx.clearRect(0, 0, W, H);
    ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - dt / 1800); ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); ctx.restore(); });
    if (dt < 1800) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}

/* ---------- structures ---------- */
function openStruct(id) {
  var st = structById(id);
  if (!st) { goInstead('#/courses'); return; }
  if (!Chess) { $id('sPanel').innerHTML = '<div class="msg">Loading…</div>'; return; }
  var b = $id('sBoard');
  if (!b.children.length) buildBoard(b, null);
  drawBoard(b, posAfter(st.moves), st.orient, { arrows: st.arrows, marks: st.marks || [] });
  $id('sPanel').innerHTML = '<span class="kicker">Pawn structure</span><h2>' + esc(st.name) + '</h2><p class="lead">' + esc(st.summary) + '</p>' +
    '<h4>What to notice</h4><ul>' + liHtml(st.features) + '</ul>' +
    '<div class="plans"><div><h4>White\'s plans</h4><ul>' + liHtml(st.plans.white) + '</ul></div><div><h4>Black\'s plans</h4><ul>' + liHtml(st.plans.black) + '</ul></div></div>' +
    '<h4>Openings with this structure</h4><div class="row">' + st.guides.map(function (gid) { return '<button type="button" data-g="guide" data-id="' + gid + '">' + esc(guideById(gid).name) + '</button>'; }).join('') + '</div>';
}

/* ---------- home and courses ---------- */
function guideCard(g, extra) {
  var pct = gPct(g.id), fen = Chess ? posAfter(g.key).fen() : null, st = pct === 100 ? 'Review' : pct ? 'Continue' : 'Start';
  return '<button type="button" class="gcard" data-g="guide" data-id="' + g.id + '">' +
    (fen ? '<span class="gmini mini">' + miniBoard(fen, g.colour) + '</span>' : '') +
    '<span class="gtext"><span class="gtitle">' + esc(g.name) + '</span><span class="gsub">' + esc(g.tagline) + '</span>' +
    '<span class="gmeta"><span class="chip ' + g.style + '">' + (g.style === 'attacking' ? 'Attacking' : 'Solid') + '</span>' + (extra || '') + '<span class="go">' + st + '</span></span></span>' +
    ringHtml(pct, 46) + '</button>';
}
function structCard(st) {
  var fen = Chess ? posAfter(st.moves).fen() : null;
  return '<button type="button" class="scard" data-g="struct" data-id="' + st.id + '">' + (fen ? '<span class="gmini mini">' + miniBoard(fen, st.orient) + '</span>' : '') +
    '<span class="gtitle">' + esc(st.name) + '</span></button>';
}
// what to do next, most useful first: finish a game, learn from the last one, retry mistakes, refresh ideas, then new material
function nextSteps() {
  var out = [], S = gamesStore(), nl = schoolNext(), lg = data.lastGuide && guideById(data.lastGuide.id), lvl = data.tactics && data.tactics.level;
  var add = function (kick, title, sub, btn, hash) { out.push({ kick: kick, title: title, sub: sub, btn: btn, hash: hash }); };
  if (ON.active[0] && !(gameOn() && P.live === 'online')) add('Online game in progress', 'Your clock may be running', 'Go back to your game against another player.', 'Open Play', '#/play');
  var ch = onIncoming()[0];
  if (ch) add('Challenge', ch.from_name + ' wants to play you', 'It waits 10 minutes.', 'Answer', '#/play/people');
  if (gameOn() || botSaved()) add('Game in progress', 'Finish your game', 'It is waiting where you left it.', 'Back to the game', '#/game');
  var g = Object.keys(S).map(function (k) { return S[k]; }).filter(function (x) { return !x.grades && x.side && x.moves.length >= 10 && Date.now() - x.t < 7 * 864e5; }).sort(function (a, b) { return b.t - a.t; })[0];
  if (g) add('Your last game', 'See where the game turned', g.white + ' vs ' + g.black + ': every move graded, and your mistakes become practice.', 'Analyse it', '#/analysis/' + encodeURIComponent(g.id));
  var cn = courseNudge();
  if (cn) add('From your last game', cn.g.name + (cn.who === 'trap' ? ': the trap you fell for' : ': the move you missed'), 'Move ' + moveNo(cn.ply) + ': you played ' + cn.played + ', the course plays ' + sanBare(cn.plays[0]) + '.', 'See why', '#/guide/' + cn.g.id + '/' + cn.step);
  var ms = missDue().length;
  if (ms) add('Your mistakes', ms === 1 ? '1 move to get right' : ms + ' moves to get right', 'Positions you missed before. Find the move this time.', 'Try again', '#/tactics/t-mine');
  var due = Chess ? dueIdeas(false).length : 0;
  if (due) add('Keep it fresh', due + ' opening idea' + (due === 1 ? '' : 's') + ' to review', 'A minute of quick questions so the plans stick.', 'Review now', '#/review');
  if (nl && (data.onboard.newbie || Object.keys(data.basics || {}).length)) add('Learn · ' + learnCourseOf(nl).title, nl.title, nl.sub, Object.keys(data.basics || {}).length ? 'Continue' : 'Start', '#/basics/' + nl.id);
  if (lg && gPct(lg.id) < 100) add('Opening course', lg.name, STEP_NAMES[Math.max(0, gProg(lg.id).done.indexOf(false))] + ' is next.', 'Continue', '#/guide/' + lg.id);
  var wk = skillWeak();
  if (wk) add('Weak spot', 'Practise ' + skillName(wk.th), 'You found ' + wk.ok + ' of the last ' + wk.n + '.', 'Practise', '#/tactics/t-' + wk.th);
  if (data.tactics && data.tactics.you) add('Puzzles', 'Puzzles at your level', 'Your puzzle rating is ' + txYou().r + '.', 'Solve puzzles', '#/tactics/t-you');
  else if (lvl) add('Puzzles', 'Level ' + lvl + ': ' + TX_LEVELS[lvl - 1][0], 'Carry on where you stopped.', 'Solve puzzles', '#/tactics/' + lvl);
  return out;
}
function nextHtml() {
  var s = nextSteps(), D = dayGet(), day = dayHtml();
  // a game or challenge that is waiting comes first; otherwise today's session is the one big button, and the rest is a list
  var first = s[0] && (/progress|^Challenge/.test(s[0].kick) || D && !dayLeft(D).length);
  if (!s.length) return day;
  var inDay = D ? D.items : dayPlan();
  if (!first) return day + nextList(s.filter(function (x) { return !inDay.some(function (y) { return y.hash === x.hash; }); }).slice(0, 4));
  var n = s[0];
  return '<section class="panel revbox"><div><span class="kicker">Next step · ' + esc(n.kick) + '</span><h3>' + esc(n.title) + '</h3><p class="muted">' + esc(n.sub) + '</p></div><button type="button" class="primary big" data-go="' + esc(n.hash) + '">' + esc(n.btn) + '</button></section>' +
    day + nextList(s.slice(1, 5));
}
function nextList(s) {
  return s.length ? '<div class="glist alsolist">' + s.map(function (x) { return '<button type="button" class="gitem" data-go="' + esc(x.hash) + '"><span class="gt">' + esc(x.title) + '</span><span class="gm">' + esc(x.kick) + '</span></button>'; }).join('') + '</div>' : '';
}
function styleCards() {
  return '<div class="styles"><button type="button" class="stylecard" data-hub="style" data-style="attacking"><b>⚔ Attacking</b><span>Sharp positions, quick attacks, tactics.</span></button>' +
    '<button type="button" class="stylecard" data-hub="style" data-style="solid"><b>🛡 Solid</b><span>Safe setups, clear plans, fewer surprises.</span></button></div>';
}
function renderHub() {
  var el = $id('hubBody');
  if (!data.onboard) { // first visit: new to chess, or straight to openings
    el.innerHTML = '<section class="hero"><h1>New to chess?</h1><p class="lead">Learn the rules in short, hands-on lessons, or jump straight into openings.</p><div class="newbie">' +
      '<button type="button" class="stylecard" data-hub="newbie"><b>♟ Teach me chess</b><span>Short hands-on lessons, from the rules to about 1300.</span></button>' +
      '<button type="button" class="stylecard" data-hub="knows"><b>♞ I know how the pieces move</b><span>Pick your style and learn openings.</span></button></div></section>';
    return;
  }
  if (!data.onboard.style && data.onboard.newbie) { // still learning the game: lessons first, openings when they feel ready
    el.innerHTML = '<section class="hero small"><h1>Your chess path</h1><div class="kpis"><span><b>' + learnAll().filter(function (l) { return basicsStars(l.id); }).length + '</b> of ' + learnAll().length + ' lessons done</span><span><b>' + dayStreak() + '</b> day streak</span></div></section>' + nextHtml() +
      '<section class="panel"><h3>Ready for openings?</h3><p class="muted">Once you know how the pieces move, learn a first opening by its ideas. How do you like to play?</p>' + styleCards() + '</section>';
    return;
  }
  if (!data.onboard.style) {
    el.innerHTML = '<section class="hero"><h1>Learn openings by understanding them.</h1>' +
      '<p class="lead">No endless move lists. Each lesson shows you the big idea, where your pieces go, the plans for both sides and the traps, in about 10 minutes.</p>' +
      '<h3>How do you like to play?</h3>' + styleCards() + '<button type="button" class="linkish" data-g="courses">Just show me all the openings</button></section>';
    return;
  }
  var style = data.onboard.style, rec = RECOMMEND[style] || RECOMMEND.solid;
  var due = Chess ? dueIdeas(false).length + missDue().length : 0, learned = GUIDES.filter(function (g) { return gProg(g.id).done[4]; }).length;
  var labels = ['As White', 'Against 1.e4', 'Against 1.d4'];
  el.innerHTML = '<section class="hero small"><h1>' + (learned ? 'Welcome back.' : 'Your opening path') + '</h1>' +
    '<div class="kpis"><span><b>' + learned + '</b> of ' + GUIDES.length + ' openings learned</span><span><b>' + due + '</b> to review</span><span><b>' + dayStreak() + '</b> day streak</span></div></section>' +
    nextHtml() +
    '<section class="panel"><div class="phead"><h3>Your ' + (style === 'attacking' ? 'attacking' : 'solid') + ' repertoire</h3><button type="button" class="linkish" data-hub="restyle">Change style</button></div><div class="gcards">' +
    rec.map(function (id, i) { return guideCard(guideById(id), '<span class="chip">' + labels[i] + '</span>'); }).join('') + '</div></section>' +
    '<section class="panel"><div class="phead"><h3>Pawn structures</h3><button type="button" class="linkish" data-g="courses">All courses</button></div><div class="scards">' +
    STRUCTURES.slice(0, 4).map(structCard).join('') + '</div></section>';
}
function renderCourses() {
  var sec = function (title, list) { return '<section class="panel"><h3>' + title + '</h3><div class="gcards">' + list.map(function (g) { return guideCard(g); }).join('') + '</div></section>'; };
  $id('coursesBody').innerHTML = '<h1 class="ptitle">Courses</h1>' +
    '<p class="muted">New to chess? The <a href="#/school">Learn</a> tab teaches the rules and takes you to about 1300.</p>' +
    '<p class="muted">Each opening course takes about 10 minutes: the idea, your setup, their replies, traps, then a practice game.</p>' +
    sec('Play as White', GUIDES.filter(function (g) { return g.colour === 'white'; })) +
    sec('As Black against 1.e4', GUIDES.filter(function (g) { return g.vs === 'e4'; })) +
    sec('As Black against 1.d4', GUIDES.filter(function (g) { return g.vs === 'd4'; })) +
    '<section class="panel"><h3>Pawn structures</h3><p class="muted">Learn one structure and you understand many openings at once.</p><div class="scards">' + STRUCTURES.map(structCard).join('') + '</div></section>';
}
function onHubClick(e) {
  var b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.go === '#/game') { resumeGame(); return; }
  if (b.dataset.go) { go(b.dataset.go); return; }
  if (b.dataset.hub === 'day') { dayGo(); return; }
  if (b.dataset.hub === 'style') { data.onboard = Object.assign({}, data.onboard, { style: b.dataset.style, t: Date.now() }); saveData(); renderHub(); window.scrollTo(0, 0); return; }
  if (b.dataset.hub === 'newbie') { data.onboard = { newbie: true, style: null, t: Date.now() }; saveData(); go('#/school'); return; }
  if (b.dataset.hub === 'knows') { data.onboard = { newbie: !!(data.onboard && data.onboard.newbie), style: null, knows: true, t: Date.now() }; saveData(); renderHub(); window.scrollTo(0, 0); return; }
  if (b.dataset.hub === 'restyle') { data.onboard = Object.assign({}, data.onboard, { style: null, newbie: false, t: Date.now() }); saveData(); renderHub(); return; }
  var a = b.dataset.g;
  if (a === 'guide') go('#/guide/' + b.dataset.id);
  else if (a === 'struct') go('#/structure/' + b.dataset.id);
  else if (a === 'basics') go('#/basics/' + b.dataset.id);
  else if (a === 'review') go('#/review');
  else if (a === 'courses') go('#/courses');
}
function updateReviewBadge() {
  var n = Chess ? dueIdeas(false).length + missDue().length : 0, t = $id('tab-review');
  if (t) t.innerHTML = 'Review' + (n ? ' <span class="badge">' + n + '</span>' : '');
  $id('hubBadge').innerHTML = n ? '<span class="badge" aria-label="' + n + ' to review">' + n + '</span>' : '';
}
