/* What ties the app together: where a game left your opening course, which kinds of puzzle you miss, and the short daily session.
   Loaded before the main script: nothing here calls its helpers at the top level. */

/* ---------- your game against the opening courses ---------- */
var CT = {}, CC = {}; // course trees by course id, answers by game id
function courseKey(c) { return c.fen().split(' ').slice(0, 3).join(' '); }
// every position a course shows -> the moves it plays there, main move first, and the course step that teaches it
function courseTree(g) {
  if (CT[g.id]) return CT[g.id];
  var T = { pos: {}, traps: {}, key: courseKey(posAfter(g.key)), setup: [] }, par = g.colour === 'white' ? 0 : 1;
  var add = function (moves, step) {
    var c = new Chess();
    gSplit(moves).forEach(function (s) {
      var n = T.pos[courseKey(c)] || (T.pos[courseKey(c)] = { step: step, moves: [] });
      if (!sanIn(s, n.moves)) n.moves.push(sanBare(s));
      c.move(s, { sloppy: true });
    });
    if (!T.pos[courseKey(c)]) T.pos[courseKey(c)] = { step: step, moves: [] };
  };
  g.replies.forEach(function (r) { r.answer.forEach(function (a) { add(r.moves + ' ' + a, 2); }); });
  add(g.setup.moves, 1);
  g.idea.forEach(function (x) { add(x.moves, 0); });
  g.quiz.forEach(function (q) { if (q.type === 'move') q.answer.forEach(function (a) { add(q.moves + ' ' + a, q.step); }); });
  g.traps.forEach(function (t) {
    if (t.kind === 'spring') { add(t.moves + ' ' + t.line, 3); return; }
    t.safe.forEach(function (a) { add(t.moves + ' ' + a, 3); });
    T.traps[courseKey(posAfter(t.moves))] = t;
  });
  T.setup = gSplit(g.setup.moves).filter(function (m, i) { return i % 2 === par; });
  return (CT[g.id] = T);
}
// {g, who: 'you' | 'them' | 'end' | 'trap' | 'early', ply: index of the move, played, plays: the course's moves, step}, or null when no course fits
function courseCheck(moves, side) {
  if (!side || moves.length < 2) return null;
  var c = new Chess(), keys = [courseKey(c)], best = null, early = null;
  for (var i = 0; i < moves.length && i < 40; i++) { if (!c.move(moves[i], { sloppy: true })) break; keys.push(courseKey(c)); }
  var mine = function (ply) { return (ply % 2 === 0) === (side === 'w'); }, n = keys.length - 1;
  GUIDES.filter(function (g) { return (g.colour === 'white') === (side === 'w'); }).forEach(function (g) {
    var T = courseTree(g), at = 0, out = null;
    keys.forEach(function (k, i) { if (T.pos[k]) at = i; });
    var node = T.pos[keys[at]], known = gProg(g.id).done.some(Boolean);
    if (keys.indexOf(T.key) < 0) { // it never became this opening: only worth a word when you have learnt it and it was your own move that left it
      if (known && at >= 2 && at < n && mine(at) && (!early || at > early.ply)) early = { g: g, who: 'early', ply: at, played: moves[at], plays: node.moves, step: 0 };
      return;
    }
    keys.slice(0, n).forEach(function (k, i) { var t = T.traps[k]; if (!out && t && mine(i) && sanBare(moves[i]) === sanBare(gSplit(t.danger)[0])) out = { g: g, who: 'trap', ply: i, played: moves[i], plays: t.safe, step: 3, trap: t }; });
    if (!out) {
      if (at === n || !node.moves.length) out = { g: g, who: 'end', ply: at, step: 4 };
      else if (!mine(at)) out = { g: g, who: 'them', ply: at, played: moves[at], step: 2 };
      else out = courseOrder(g, T, moves.slice(0, n), at) || { g: g, who: 'you', ply: at, played: moves[at], plays: node.moves, step: node.step };
    }
    if (!best || out.ply > best.ply || (out.ply === best.ply && (known && !best.known || known === best.known && g.key.length > best.g.key.length))) { best = out; best.known = known; }
  });
  return best || early;
}
// the setup may be reached in any sensible order: go on while you keep playing its moves. null when the first strange move is not one of them
function courseOrder(g, T, moves, at) {
  var left = T.setup.slice(), take = function (s) { var i = left.map(sanBare).indexOf(sanBare(s)); if (i >= 0) left.splice(i, 1); return i >= 0; };
  for (var i = at % 2; i < at; i += 2) take(moves[i]);
  if (!take(moves[at])) return null;
  for (i = at + 2; i < moves.length && take(moves[i]); i += 2);
  if (i >= moves.length || !left.length) return { g: g, who: 'end', ply: Math.min(i, moves.length), step: 4 };
  var legal = posAfter(moves.slice(0, i)).moves(), plays = left.map(sanBare).filter(function (s) { return sanIn(s, legal); });
  return plays.length ? { g: g, who: 'you', ply: i, played: moves[i], plays: plays, step: 1 } : { g: g, who: 'end', ply: i, step: 4 };
}
function courseOf(g) { // for a saved game; the answer is kept until you finish another course step
  var k = g.id + '|' + g.moves.length + '|' + GUIDES.map(function (x) { return gProg(x.id).done.some(Boolean) ? 1 : 0; }).join('');
  if (!(k in CC)) CC[k] = courseCheck(g.moves, g.side);
  return CC[k];
}
function moveNo(ply) { return Math.floor(ply / 2) + 1; }
function courseHtml(game, grades) {
  var x = courseOf(game);
  if (!x) return '';
  var name = '<b>' + esc(x.g.name) + '</b>', no = moveNo(x.ply), did = x.played ? '<b>' + (x.ply % 2 ? '…' : '') + esc(x.played) + '</b>' : '',
    plays = (x.plays || []).slice(0, 2).map(function (s) { return '<b>' + esc(s) + '</b>'; }).join(' or ');
  var fine = grades && ['brilliant', 'great', 'best', 'excellent', 'good', 'book'].indexOf(grades[x.ply]) >= 0;
  var text = x.who === 'trap' ? 'On move ' + no + ' you walked into the <b>' + esc(x.trap.name) + '</b> with ' + did + '. ' + esc(x.trap.after)
    : x.who === 'you' ? 'You played the ' + name + '. On move ' + no + ' you chose ' + did + '; the course plays ' + plays + '.' + (fine ? ' Your move was fine too, but it leads to a different plan.' : '')
    : x.who === 'early' ? 'Your ' + name + ' course plays ' + plays + ' on move ' + no + '. You chose ' + did + '.'
    : x.who === 'them' ? 'You followed the ' + name + ' course until your opponent played something else on move ' + no + ': ' + did + '. Your plan still helps: ' + esc(x.g.plans.you[0])
    : 'You followed the ' + name + ' course for ' + Math.ceil(x.ply / 2) + ' moves. Well played.';
  return '<section class="cnote"><h3>Your opening</h3><p>' + text + '</p><div class="row"><button type="button" data-an="course" data-id="' + x.g.id + '" data-step="' + x.step + '">' +
    (x.who === 'end' || x.who === 'them' ? 'Open the course' : 'Go to that part of the course') + '</button>' + (x.played ? '<button type="button" class="ghost" data-ply="' + (x.ply + 1) + '">Show the move</button>' : '') + '</div></section>';
}
// the newest game of the last three days that left a course, until you open that course again
function courseNudge() {
  if (!Chess) return null;
  var S = gamesStore(), g = Object.keys(S).map(function (k) { return S[k]; }).filter(function (x) { return x.side && Date.now() - x.t < 3 * 864e5; }).sort(function (a, b) { return b.t - a.t; })[0];
  var x = g && courseOf(g);
  return x && ['you', 'trap', 'early'].indexOf(x.who) >= 0 && gProg(x.g.id).t < g.t ? x : null;
}

/* ---------- which kinds of puzzle you miss ----------
   data.skill[theme] = {r: the last 20 answers as '1' (found) and '0', t}. The names match the practice packs in puzzles/learn.json. */
var SKILL_NAMES = { mateIn1: 'mates in one', mateIn2: 'longer mates', backRankMate: 'back-rank mates', promotion: 'pawn promotions', pawnEndgame: 'pawn endgames',
  rookEndgame: 'rook endgames', hangingPiece: 'free pieces', fork: 'forks', discoveredAttack: 'discovered attacks' };
function skillName(th) { return SKILL_NAMES[th] || practiceLabel(th).toLowerCase(); }
var STEPS = { n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], k: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
STEPS.q = STEPS.k;
var SQS = []; 'abcdefgh'.split('').forEach(function (f) { for (var r = 1; r < 9; r++) SQS.push(f + r); });
function attackedBy(c, sq) { // the squares the piece on sq attacks
  var p = c.get(sq), out = [], f = sq.charCodeAt(0) - 97, r = +sq[1];
  (p.type === 'p' ? [[1, p.color === 'w' ? 1 : -1], [-1, p.color === 'w' ? 1 : -1]] : STEPS[p.type]).forEach(function (d) {
    for (var x = f + d[0], y = r + d[1]; x >= 0 && x < 8 && y >= 1 && y <= 8; x += d[0], y += d[1]) {
      var t = 'abcdefgh'[x] + y;
      out.push(t);
      if (c.get(t) || 'pnk'.indexOf(p.type) >= 0) break;
    }
  });
  return out;
}
function guarded(c, sq, col) { // does a piece of this colour protect sq?
  return SQS.some(function (s) { var p = c.get(s); return p && p.color === col && s !== sq && attackedBy(c, s).indexOf(sq) >= 0; });
}
// the main idea of a level puzzle, '' when it is none of the kinds above (level files carry no themes)
function motif(p) {
  var c = new Chess(p[1]), u = p[2].split(' '), first = txMove(c, u[0]), me = c.turn(), foe = me === 'w' ? 'b' : 'w', out = '', kinds = {};
  SQS.forEach(function (s) { var x = c.get(s); if (x) kinds[x.type] = 1; });
  for (var i = 1; i < u.length; i++) {
    var m = txMove(c, u[i]);
    if (!m) return '';
    if (i % 2 === 0) continue;
    if (c.in_checkmate()) {
      var k = SQS.filter(function (s) { var x = c.get(s); return x && x.type === 'k' && x.color === foe; })[0];
      return k[1] === (foe === 'w' ? '1' : '8') && m.to[1] === k[1] && 'rq'.indexOf(m.promotion || m.piece) >= 0 && attackedBy(c, m.to).indexOf(k) >= 0 ? 'backRankMate' : i === 1 ? 'mateIn1' : 'mateIn2';
    }
    if (out) continue;
    if (i === 1 && m.captured && PVAL[m.captured] >= 3 && !(first.captured && first.to === m.to) && !guarded(c, m.to, foe)) out = 'hangingPiece';
    else if (i < u.length - 1 && m.piece !== 'k') {
      var hit = attackedBy(c, m.to), aims = hit.filter(function (s) { var x = c.get(s); return x && x.color === foe && x.type !== 'p' && (PVAL[x.type] > PVAL[m.piece] || !guarded(c, s, foe)); });
      if (c.in_check() && !hit.some(function (s) { var x = c.get(s); return x && x.type === 'k' && x.color === foe; })) out = 'discoveredAttack';
      else if (aims.length > 1) out = 'fork';
    }
  }
  if (!kinds.n && !kinds.b && !kinds.q) return kinds.r ? 'rookEndgame' : 'pawnEndgame';
  return u.some(function (x, i) { return i % 2 && x.length > 4; }) ? 'promotion' : out;
}
function skillAdd(theme, ok) {
  if (!theme) return;
  var S = data.skill || (data.skill = {}), o = S[theme];
  S[theme] = { r: (String(o && o.r || '') + (ok ? '1' : '0')).slice(-20), t: Date.now() };
}
function skillList() { // weakest first; a kind counts from five answers on
  return Object.keys(data.skill || {}).map(function (th) { var r = String((data.skill[th] || {}).r || '').replace(/[^01]/g, ''); return { th: th, n: r.length, ok: r.replace(/0/g, '').length }; })
    .filter(function (x) { return x.n >= 5 && /^\w+$/.test(x.th); }).sort(function (a, b) { return a.ok / a.n - b.ok / b.n || b.n - a.n; });
}
function skillWeak() { var w = skillList()[0]; return w && w.ok / w.n < .7 ? w : null; }
function skillHtml() {
  var l = skillList(), w = skillWeak();
  if (!l.length) return '';
  return '<section class="panel"><h3>What you find and what you miss</h3>' + (w ? '<p>You miss <b>' + esc(skillName(w.th)) + '</b> most: ' + w.ok + ' of the last ' + w.n + ' found.</p><div class="row"><button type="button" class="primary" data-tx="pack" data-th="' + w.th + '">Practise ' + esc(skillName(w.th)) + '</button></div>'
    : '<p>No weak spot right now: you find at least 7 in 10 of every kind.</p>') +
    '<div class="skills">' + l.map(function (x) { var pct = Math.round(100 * x.ok / x.n); return '<div><span>' + esc(skillName(x.th)) + '</span><span class="pctw"><i style="width:' + pct + '%"></i><b>' + x.ok + ' of ' + x.n + '</b></span></div>'; }).join('') + '</div></section>';
}

/* ---------- today: one short session ----------
   data.day = {d: date, t, on, items: [{k, title, hash}], done: {k: 1}, puz: puzzles answered today}. Items are chosen once a day, when you press Start. */
var DAY_PUZ = 5;
function dayGet() { return data.day && data.day.d === today() && Array.isArray(data.day.items) ? data.day : null; }
function dayPlan() {
  var out = [], d = txData(), g = data.lastGuide && guideById(data.lastGuide.id), nl = schoolNext(), learner = data.onboard && data.onboard.newbie && !data.onboard.style;
  if (dueIdeas(false).length) out.push({ k: 'ideas', title: 'Refresh your opening ideas', hash: '#/review' });
  if (missDue().length) out.push({ k: 'miss', title: 'Try your mistakes again', hash: '#/tactics/t-mine' });
  if (d.you) out.push({ k: 'puz', title: DAY_PUZ + ' puzzles at your level', hash: '#/tactics/t-you' });
  else if (d.level || !learner) out.push({ k: 'puz', title: 'Find your puzzle level', hash: '#/tactics/t-place' });
  else out.push({ k: 'puz', title: DAY_PUZ + ' first puzzles', hash: '#/tactics/1' });
  if (!learner && !(g && gPct(g.id) < 100)) g = (RECOMMEND[(data.onboard || {}).style] || RECOMMEND.solid).map(guideById).filter(function (x) { return gPct(x.id) < 100; })[0];
  if (!learner && g && gPct(g.id) < 100) out.push({ k: 'next', title: g.name + ': ' + STEP_NAMES[Math.max(0, gProg(g.id).done.indexOf(false))].toLowerCase(), hash: '#/guide/' + g.id });
  else if (nl) out.push({ k: 'next', title: 'Lesson: ' + nl.title, hash: '#/basics/' + nl.id });
  return out;
}
function dayLeft(D) { // reviews and mistakes also count as done when none is waiting any more
  if (!dueIdeas(false).length) D.done.ideas = 1;
  if (!missDue().length) D.done.miss = 1;
  return D.items.filter(function (x) { return !D.done[x.k]; });
}
function dayDone(k) {
  var D = dayGet();
  if (!D || D.done[k]) return;
  D.done[k] = 1; D.t = Date.now();
  if (!dayLeft(D).length) { D.on = false; toast('✓ Done for today'); celebrate(); }
  saveData(); dayBar();
}
function dayPuzzle() { var D = dayGet(); if (!D) return; D.puz = (D.puz || 0) + 1; if (D.puz >= DAY_PUZ && T.key !== 't-place') dayDone('puz'); else dayBar(); }
function dayGo() { // start, or go to the next open item
  var D = dayGet();
  if (!D) D = data.day = { d: today(), items: dayPlan(), done: {}, puz: 0 };
  D.on = true; D.t = Date.now();
  var l = dayLeft(D);
  saveData();
  if (l.length) go(l[0].hash); else { D.on = false; renderHub(); dayBar(); }
}
function dayHtml() {
  if (!Chess) return '';
  var D = dayGet(), items = D ? D.items : dayPlan(), left = D ? dayLeft(D) : items;
  if (!left.length) return '<section class="panel daybox"><h3>Done for today ✓</h3><p class="muted">Everything on today\'s list is finished. Come back tomorrow, or carry on with anything you like.</p></section>';
  return '<section class="panel daybox"><h3>Today, about 10 minutes</h3><ol>' + items.map(function (x) { var ok = left.indexOf(x) < 0; return '<li' + (ok ? ' class="ok"' : '') + '>' + (ok ? '✓ ' : '') + esc(x.title) + '</li>'; }).join('') +
    '</ol><button type="button" class="primary big" data-hub="day">' + (left.length < items.length ? 'Carry on' : 'Start') + '</button></section>';
}
// the strip under the menu while a session is running
function dayBar() {
  var el = $id('dayBar'), D = dayGet(), show = !!(D && D.on && Chess && currentTab !== 'hub');
  if (show) {
    var left = dayLeft(D), h = location.hash, here = D.items.filter(function (x) { return x.hash === h; })[0], n = D.items.length;
    var fin = here && D.done[here.k];
    el.innerHTML = '<span>Today: ' + (n - left.length) + ' of ' + n + ' done' + (here && here.k === 'puz' && !fin && h !== '#/tactics/t-place' ? ' · puzzle ' + Math.min(DAY_PUZ, (D.puz || 0) + 1) + ' of ' + DAY_PUZ : '') + '</span>' +
      (here && !fin ? '' : '<button type="button" class="primary" data-day="go">' + (left.length ? 'Next: ' + esc(left[0].title) : 'Finish') + '</button>') + '<button type="button" class="ghost" data-day="stop" aria-label="Stop today\'s session">✕</button>';
  }
  el.classList.toggle('hidden', !show);
  measureHeader();
}
