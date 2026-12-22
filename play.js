'use strict';
/* ---------- Play: bot games, live Lichess games, chess.com import, and game analysis ----------
   Uses the Stockfish worker from lessons.js (sfAnalyse). Chess.com is import only: its public API is read-only.
   No engine output is shown during a live Lichess game (fair play). */

/* ---------- move grades ---------- */
var GRADES = {
  brilliant: { sym: '!!', name: 'Brilliant', col: '#26c2a3', text: 'A sound sacrifice: you gave up material for a strong follow-up.' },
  great: { sym: '!', name: 'Great', col: '#5b9bf0', text: 'The only good move here. Everything else was clearly worse.' },
  best: { sym: '★', name: 'Best', col: '#8bc34a', text: "The engine's top move." },
  excellent: { sym: '✓', name: 'Excellent', col: '#8bc34a', text: 'Almost as good as the best move.' },
  good: { sym: '✓', name: 'Good', col: '#9aa889', text: 'A solid move that keeps the position.' },
  book: { sym: '≡', name: 'Book', col: '#b08d57', text: 'A known opening move.' },
  inaccuracy: { sym: '?!', name: 'Inaccuracy', col: '#f2c14e', text: 'Not a disaster, but a better move was there.' },
  mistake: { sym: '?', name: 'Mistake', col: '#ff9f43', text: 'This gives away a good part of your advantage.' },
  miss: { sym: '✕', name: 'Miss', col: '#ff7b54', text: 'Your opponent slipped up, and this move let the chance go.' },
  blunder: { sym: '??', name: 'Blunder', col: '#ff5252', text: 'A serious error that changes the game.' }
};
var GRADE_IS = { brilliant: 'is brilliant', great: 'is a great move', best: 'is the best move', excellent: 'is excellent', good: 'is a good move', book: 'is a book move',
  inaccuracy: 'is an inaccuracy', mistake: 'is a mistake', miss: 'is a miss', blunder: 'is a blunder' };
var GRADE_ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
function gradeBadge(g) { var x = GRADES[g]; return x ? '<b class="gb" style="background:' + x.col + '" title="' + x.name + '">' + x.sym + '</b>' : ''; }

/* ---------- analysis ---------- */
// winning chance in % for the side whose score this is (formula used by Lichess)
function winPct(cp) {
  if (cp > 50000) return 100;
  if (cp < -50000) return 0;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}
function moveAccuracy(loss) { return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669)); }
var bookKeys = null;
function bookKeySet() {
  if (bookKeys && bookKeys.n === lines.length) return bookKeys.k;
  var k = {};
  var add = function (mv) { var c = new Chess(); for (var i = 0; i < mv.length; i++) { if (!c.move(mv[i], { sloppy: true })) break; k[posKey(c.fen())] = 1; } };
  lines.forEach(function (l) { add(l.moves); });
  GUIDES.forEach(function (g) { guidePool(g).forEach(add); });
  bookKeys = { n: lines.length, k: k };
  return k;
}
function materialFor(chess, color) {
  var n = 0;
  chess.board().forEach(function (row) { row.forEach(function (p) { if (p && p.type !== 'k') n += (p.color === color ? 1 : -1) * PVAL[p.type]; }); });
  return n;
}
/* ---------- why a move was weak: built from the engine's lines, in plain words ---------- */
var PIECE_WORD = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
// play an engine line from fen until the captures stop (at least 2 half-moves, at most 8); returns the moves and the final position
function playLine(fen, pv, full) {
  var c = new Chess(fen), sans = [];
  for (var i = 0; i < Math.min(full || 8, pv.length); i++) {
    var m = c.move({ from: pv[i].slice(0, 2), to: pv[i].slice(2, 4), promotion: pv[i][4] || undefined });
    if (!m) break;
    sans.push(m.san);
    var nx = pv[i + 1];
    if (!full && i >= 1 && (!nx || !c.get(nx.slice(2, 4))) && !c.in_check()) break; // quiet next move: the exchange is over
  }
  return { sans: sans, chess: c };
}
function lineText(fen, sans) {
  var f = fen.split(' '), n = +f[5] || 1, w = f[1] === 'w', out = '';
  sans.forEach(function (s, i) {
    if (w) out += n + '.' + s + ' ';
    else { out += (i === 0 ? n + '...' : '') + s + ' '; n++; }
    w = !w;
  });
  return '<b>' + esc(out.trim()) + '</b>';
}
function pieceCounts(chess) {
  var o = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  chess.board().forEach(function (row) { row.forEach(function (x) { if (x && x.type !== 'k') o[x.color][x.type]++; }); });
  return o;
}
// "a knight for a pawn", "the queen", "two pawns"
function tradeWords(start, end, me) {
  var opp = me === 'w' ? 'b' : 'w', a = start ? pieceCounts(start) : null, b = pieceCounts(end);
  var list = function (col) {
    var other = col === 'w' ? 'b' : 'w', parts = [];
    ['q', 'r', 'b', 'n', 'p'].forEach(function (t) {
      var d = (a[col][t] - b[col][t]) - (a[other][t] - b[other][t]); // same pieces traded cancel out
      if (d > 0) parts.push(d === 1 ? (t === 'q' ? 'the queen' : 'a ' + PIECE_WORD[t]) : (d === 2 ? 'two ' : d + ' ') + PIECE_WORD[t] + 's');
    });
    return parts.join(' and ');
  };
  var mine = list(me), theirs = list(opp);
  return mine ? mine + (theirs ? ' for ' + theirs : '') : '';
}
function evalStr(cp) {
  if (Math.abs(cp) > 50000) return (cp > 0 ? 'White' : 'Black') + ' mates';
  return (cp > 0 ? '+' : cp < 0 ? '−' : '') + (Math.abs(cp) / 100).toFixed(1);
}
function standWord(cp) { // from the mover's point of view
  return cp > 50000 ? 'winning (forced mate)' : cp >= 300 ? 'winning' : cp >= 100 ? 'better' : cp > -100 ? 'about equal' : cp > -300 ? 'worse' : cp >= -50000 ? 'losing' : 'lost (forced mate)';
}
function mateIn(score) { return Math.round((100000 - Math.abs(score)) / 100); }
function flipTurn(fen) { var f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; return f.join(' '); }
// did the move give up at least 2 points of material? Either a piece is left hanging, or the engine's main line wins material back from us
function isSacrifice(fenBefore, m, afterLine) {
  var c = new Chess(fenBefore), me = c.turn(), m0 = materialFor(c, me);
  var hangingBefore = {};
  var cb = new Chess(flipTurn(fenBefore));
  cb.board().forEach(function (row, r) { row.forEach(function (p, f) { var sq = 'abcdefgh'[f] + (8 - r); if (p && p.color === me && PVAL[p.type] >= 3 && p.type !== 'k' && hangs(cb, sq)) hangingBefore[sq] = 1; }); });
  c.move(m);
  var hangingNow = false;
  c.board().forEach(function (row, r) { row.forEach(function (p, f) {
    var sq = 'abcdefgh'[f] + (8 - r);
    if (p && p.color === me && PVAL[p.type] >= 3 && p.type !== 'k' && !hangingBefore[sq] && hangs(c, sq)) {
      var capVal = m.captured ? PVAL[m.captured] : 0;
      if (PVAL[p.type] - (sq === m.to ? capVal : 0) >= 2) hangingNow = true;
    }
  }); });
  if (hangingNow) return true;
  var pv = (afterLine && afterLine.pv) || [];
  for (var i = 0; i < Math.min(2, pv.length); i++) { var mm = c.move({ from: pv[i].slice(0, 2), to: pv[i].slice(2, 4), promotion: pv[i][4] || 'q' }); if (!mm) break; }
  return materialFor(c, me) <= m0 - 2;
}
function terminalLines(fen) {
  var c = new Chess(fen);
  if (c.in_checkmate()) return [{ score: -100000, uci: null, pv: [] }];
  return [{ score: 0, uci: null, pv: [] }];
}
// grade every move; onStep(i, total, partialResult) is called as positions finish. Resolves to the result, or null if stopped
function analyseGame(sans, onStep, isStopped) {
  var c = new Chess(), fens = [c.fen()], played = [];
  for (var i = 0; i < sans.length; i++) { var m = c.move(sans[i], { sloppy: true }); if (!m) break; played.push(m); fens.push(c.fen()); }
  var res = [], R = { grades: [], evals: [], best: [], loss: [], why: [], reply: [], acc: { w: null, b: null }, sans: played.map(function (x) { return x.san; }) };
  var keys = bookKeySet(), inBook = true;
  var playedScore = [];
  var step = function (i) {
    if (isStopped && isStopped()) return Promise.resolve(null);
    if (i >= fens.length) return Promise.resolve(finishAcc(R));
    var ch = new Chess(fens[i]);
    var job = ch.game_over() ? Promise.resolve(terminalLines(fens[i])) : sfAnalyse(fens[i], 13, 3);
    return job.then(function (lines) {
      if (!lines.length) throw new Error('The engine did not answer.'); // never grade a game from nothing
      res[i] = lines;
      R.evals[i] = Math.round(lines[0].score * (fens[i].split(' ')[1] === 'w' ? 1 : -1)); // white's point of view
      if (i === 0) return null;
      // score the move actually played in the same search as the best move, so the comparison is fair
      var m = played[i - 1], uci = m.from + m.to + (m.promotion || ''), hit = res[i - 1].filter(function (l) { return l.uci === uci; })[0];
      if (hit) { playedScore[i - 1] = hit.score; return null; }
      if (lines[0].uci === null) { playedScore[i - 1] = -lines[0].score; return null; } // the move ended the game
      return sfAnalyse(fens[i - 1], 13, 1, 20, null, uci).then(function (r) { playedScore[i - 1] = r[0] ? r[0].score : -lines[0].score; });
    }).then(function () {
      if (i > 0) gradePly(i - 1);
      if (onStep) onStep(i, fens.length, R);
      return step(i + 1);
    });
  };
  function gradePly(p) {
    var m = played[p], before = res[p], after = res[p + 1], mover = m.color;
    var bestScore = before[0].score, winBest = winPct(bestScore), winPlayed = winPct(playedScore[p] != null ? playedScore[p] : -after[0].score);
    var loss = Math.max(0, winBest - winPlayed), uci = m.from + m.to + (m.promotion || '');
    var isBest = before[0].uci === uci, legal = new Chess(fens[p]).moves().length;
    var second = before[1] ? winPct(before[1].score) : null, gap = second == null ? 0 : winBest - second;
    R.best[p] = before[0].uci && !isBest ? before[0].uci : null;
    R.loss[p] = loss; // accuracy uses the win-chance loss only
    // once a game is decided, win chances hardly move, so a dropped piece would still look "best". Count lost material too:
    // every 20 centipawns given away counts as 1 point of win-chance loss (a knight thrown away is a mistake even when winning)
    var ps = playedScore[p] != null ? playedScore[p] : -after[0].score, clampCp = function (x) { return Math.max(-2000, Math.min(2000, x)); };
    var cpLoss = bestScore > 50000 && ps > 500 ? 0 : Math.max(0, clampCp(bestScore) - clampCp(ps)); // still winning after missing a mate: judged by win chance alone
    loss = Math.max(loss, cpLoss / 20);
    inBook = inBook && p < 30 && !!keys[posKey(fens[p + 1])];
    var prev = R.grades[p - 1], g;
    if (inBook) g = 'book';
    else if (legal === 1) g = 'best';
    else if ((isBest || loss <= 2) && winBest < 90 && winPlayed >= 50 && isSacrifice(fens[p], m, after[0])) g = 'brilliant';
    // great: the one move that saves or keeps the game, found in a real choice. Not for taking a free piece, a recapture,
    // getting out of check, a mate in one, or a position that is already won or lost
    else if (isBest && gap >= 15 && winPlayed >= 45 && second <= 55 && legal > 2 && !obvious(p)) g = 'great';
    else if (isBest || loss <= 1) g = 'best';
    else if (loss <= 2) g = 'excellent';
    else if (loss <= 5) g = 'good';
    else if (winBest >= 70 && loss >= 10 && winPlayed >= 30 && (prev === 'mistake' || prev === 'blunder' || prev === 'miss')) g = 'miss';
    else if (loss <= 10) g = 'inaccuracy';
    else if (loss <= 20) g = 'mistake';
    else g = 'blunder';
    R.grades[p] = g;
    if (['inaccuracy', 'mistake', 'miss', 'blunder'].indexOf(g) >= 0) { R.why[p] = whyText(p); R.reply[p] = after[0] && after[0].uci || null; }
    void mover;
  }
  function obvious(p) {
    var m = played[p], c = new Chess(fens[p]), prevM = played[p - 1];
    if (c.in_check()) return true; // forced: getting out of check
    if (m.san.indexOf('#') >= 0) return true; // mate in one is just the best move
    if (m.captured && prevM && prevM.captured && prevM.to === m.to) return true; // a recapture
    if (m.captured && hangs(c, m.to)) return true; // taking a piece that was left hanging
    return false;
  }
  // plain-words reason for a weak move, from the engine's best line after it and the line it should have played
  function whyText(p) {
    var m = played[p], me = m.color, fb = fens[p], fa = fens[p + 1], before = res[p], after = res[p + 1], g = R.grades[p];
    var reply = after[0] || { pv: [] }, bestLine = before[0] || { pv: [] };
    var startC = new Chess(fb), base = materialFor(startC, me);
    var rl = playLine(fa, reply.pv || []), playedEnd = materialFor(rl.chess, me);
    var bl = playLine(fb, bestLine.pv && bestLine.pv.length ? bestLine.pv : (bestLine.uci ? [bestLine.uci] : [])), bestEnd = materialFor(bl.chess, me);
    var bestSan = bl.sans[0], sign = me === 'w' ? 1 : -1;
    var evB = R.evals[p] * sign, evA = R.evals[p + 1] * sign; // mover's point of view
    var out = [];
    if (g === 'miss' && p > 0) out.push('Your opponent\'s last move, <b>' + esc(played[p - 1].san) + '</b>, was a mistake, and this move doesn\'t punish it.');
    if (reply.score > 50000) {
      out.push('This allows a forced mate in ' + mateIn(reply.score) + ': ' + lineText(fa, playLine(fa, reply.pv || [], mateIn(reply.score) * 2 - 1).sans) + '.');
    } else if (bestLine.score > 50000 && evA < 50000) {
      out.push('You had a forced mate in ' + mateIn(bestLine.score) + ': ' + lineText(fb, playLine(fb, bestLine.pv || [], mateIn(bestLine.score) * 2 - 1).sans) + '. This move lets it slip.');
    } else if (base - playedEnd >= 1 && playedEnd < bestEnd) {
      var first = rl.chess.history({ verbose: true })[0], tw = tradeWords(startC, rl.chess, me);
      var takes = first && first.captured && first.color !== me ? ' Their reply ' + lineText(fa, [first.san]) + ' takes your ' + PIECE_WORD[first.captured] + ' on ' + first.to + '.' : '';
      out.push('This loses material.' + takes + ' After ' + lineText(fa, rl.sans) + ', you are down ' + (tw ? tw : (base - playedEnd) + ' point' + (base - playedEnd > 1 ? 's' : '')) + '.');
    } else if (bestEnd - base >= 1 && bestEnd > playedEnd) {
      var gain = tradeWords(startC, bl.chess, me === 'w' ? 'b' : 'w');
      out.push('You missed a chance to win material: ' + lineText(fb, bl.sans) + (gain ? ' wins ' + gain : ' wins ' + (bestEnd - base) + ' point' + (bestEnd - base > 1 ? 's' : '')) + '.');
    } else if (rl.sans.length) {
      out.push('No material is lost straight away, but it hands your opponent the initiative. Their best answer is ' + lineText(fa, rl.sans.slice(0, 1)) + '.');
    }
    if (bestSan && !/mate in/.test(out.join(' ')) && out.join(' ').indexOf('missed a chance') < 0) out.push('Better was <b>' + esc(bestSan) + '</b> (green arrow).');
    else if (bestSan) out.push('Green arrow: <b>' + esc(bestSan) + '</b>.');
    var w0 = standWord(evB), w1 = standWord(evA);
    out.push(w0 === w1 ? 'You were ' + w0 + ' and still are, but you lose ground: ' + evalStr(R.evals[p]) + ' → ' + evalStr(R.evals[p + 1]) + '.'
      : 'Your position goes from ' + w0 + ' to ' + w1 + ' (' + evalStr(R.evals[p]) + ' → ' + evalStr(R.evals[p + 1]) + ', White\'s view).');
    return out.join(' ');
  }
  function finishAcc(R) {
    ['w', 'b'].forEach(function (col, k) {
      var a = R.loss.filter(function (x, i) { return i % 2 === k; }).map(moveAccuracy);
      R.acc[col] = a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length * 10) / 10 : null;
    });
    return R;
  }
  return step(0);
}

/* ---------- saved games ---------- */
var MAX_GAMES = 30;
function gamesStore() { return data.games || (data.games = {}); }
function saveGame(g) {
  g.t = Date.now();
  var S = gamesStore();
  S[g.id] = g;
  var ids = Object.keys(S).sort(function (a, b) { return (S[b].t || 0) - (S[a].t || 0); });
  ids.slice(MAX_GAMES).forEach(function (id) { delete S[id]; });
  saveData();
  return g;
}
// the id is remembered, so a copy on another device or in the cloud can't bring the game back
function deleteGame(id) {
  delete gamesStore()[id];
  (data.gone || (data.gone = {}))[id] = Date.now();
  saveData();
}
function gameTitle(g) { return esc(g.white) + ' vs ' + esc(g.black); }
function resultText(g) {
  if (g.side && /^[01]-[01]$/.test(g.result)) return (g.result === '1-0') === (g.side === 'w') ? 'You won' : 'You lost';
  return g.result === '1-0' ? 'White won' : g.result === '0-1' ? 'Black won' : g.result === '1/2-1/2' ? 'Draw' : 'Unfinished';
}

/* ---------- Play page ---------- */
var playView = 'menu', ccState = { user: '', months: [], idx: -1, games: [], msg: '', busy: false };
function renderPlay(sub) {
  playView = sub || 'menu';
  var el = $id('playBody');
  if (playView === 'bot') { el.innerHTML = botSetupHtml(); return; }
  if (playView === 'live') { if (li.user) liPlaying(); renderLive(); return; }
  if (playView === 'chesscom') { el.innerHTML = ccHtml(); return; }
  if (playView === 'people') { renderPeople(); return; }
  var S = gamesStore(), list = Object.keys(S).map(function (k) { return S[k]; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
  el.innerHTML = '<h1 class="ptitle">Play</h1><p class="muted">Play a game, then see every move graded: brilliant, great, best, good, inaccuracies, mistakes and blunders.</p>' +
    '<div class="pcards">' +
    '<button type="button" class="pcard" data-pl="people"><b>Play people</b><span>Add friends and challenge them, or get matched with another player.</span></button>' +
    '<button type="button" class="pcard" data-pl="tactics"><b>Puzzles</b><span>Endless puzzles at your level, from 1 (brand new) to 10.</span></button>' +
    '<button type="button" class="pcard" data-pl="bot"><b>Play a bot</b><span>Levels 1 to 10. Can play the openings you are learning.</span></button>' +
    '<button type="button" class="pcard" data-pl="live"><b>Play live on Lichess</b><span>Real opponents online, through your Lichess account.</span></button>' +
    '<button type="button" class="pcard" data-pl="chesscom"><b>Import from chess.com</b><span>Analyse the games you played on chess.com.</span></button>' +
    '</div>' +
    onlineResumeHtml() + (gameOn() ? '<section class="panel"><h3>Game in progress</h3><button type="button" class="primary" data-pl="resume">Back to your game</button></section>' :
      (botSaved() ? '<section class="panel"><h3>Unfinished bot game</h3><button type="button" class="primary" data-pl="resume">Carry on</button></section>' : '')) +
    '<section class="panel"><h3>My games</h3>' + (list.length ? '<div class="glist">' + list.map(function (g) {
      var acc = g.acc && g.side ? g.acc[g.side] : null;
      return '<button type="button" class="gitem" data-pl="open" data-id="' + esc(g.id) + '"><span class="gt">' + gameTitle(g) + '</span><span class="gm">' +
        esc(g.srcLabel || g.src) + ' · ' + resultText(g) + ' · ' + (g.moves.length ? Math.ceil(g.moves.length / 2) + ' moves' : 'no moves') +
        (acc != null ? ' · your accuracy ' + acc + '%' : g.grades ? '' : ' · not analysed yet') + '</span></button>';
    }).join('') + '</div>' : '<p class="muted">Your finished games appear here.</p>') + '</section>';
}
function onPlayClick(e) {
  var b = e.target.closest('button');
  if (!b) return;
  var a = b.dataset.pl;
  if (a && a.indexOf('pp-') === 0) { onPeopleClick(a.slice(3), b); return; }
  if (a === 'bot' || a === 'live' || a === 'chesscom' || a === 'people') go('#/play/' + a);
  else if (a === 'tactics') go('#/tactics');
  else if (a === 'menu') go('#/play');
  else if (a === 'open') go('#/analysis/' + encodeURIComponent(b.dataset.id));
  else if (a === 'resume') resumeGame();
  else if (a === 'botstart') botStart();
  else if (a === 'ccload') ccLoad(false);
  else if (a === 'ccolder') ccLoad(true);
  else if (a === 'ccgame') ccAnalyse(+b.dataset.i);
  else if (a === 'lisignin') liSignIn();
  else if (a === 'lisignout') liSignOut();
  else if (a === 'liseek') liSeek(b.dataset.tc);
  else if (a === 'licancel') liCancelSeek();
  else if (a === 'liresume') liOpenGame(b.dataset.id);
}

/* ---------- bot setup ---------- */
var BOT_NAMES = ['Beginner', 'Novice', 'Casual', 'Improver', 'Club player', 'Strong club', 'Advanced', 'Expert', 'Master', 'Engine'];
function botCfg() { try { return JSON.parse(lsGet('openingTrainer.bot') || '{}'); } catch (e) { return {}; } }
function myOpenings() {
  var out = GUIDES.map(function (g) { return { key: 'g:' + g.id, name: g.name + ' (course)' }; });
  if (libReady) families.forEach(function (f) { if (f.custom || studiedIn(f) > 0) out.push({ key: 'f:' + f.name, name: f.name + (f.custom ? ' (imported)' : ' (studied)') }); });
  return out;
}
function botSetupHtml() {
  var c = botCfg(), lvl = c.level || 3, col = c.colour || 'random', mode = c.mode || 'any', pick = c.pick || [];
  var ops = myOpenings();
  return '<div class="ghead"><button type="button" class="ghost" data-pl="menu">◀ Play</button></div><h1 class="ptitle">Play a bot</h1>' +
    '<section class="panel"><h3>Level</h3><div class="lvlrow"><input type="range" id="botLevel" min="1" max="10" value="' + lvl + '" aria-label="Bot level">' +
    '<span id="botLevelTxt" class="lvltxt">Level ' + lvl + ': ' + BOT_NAMES[lvl - 1] + '</span></div></section>' +
    '<section class="panel"><h3>Your colour</h3><div class="seg" role="group" aria-label="Your colour">' + ['white', 'random', 'black'].map(function (x) {
      return '<button type="button" data-colour="' + x + '" aria-pressed="' + (col === x) + '">' + x[0].toUpperCase() + x.slice(1) + '</button>'; }).join('') + '</div></section>' +
    '<section class="panel"><h3>Openings the bot plays</h3>' +
    ['any', 'all', 'pick'].map(function (x) {
      return '<label class="check"><input type="radio" name="botMode" value="' + x + '"' + (mode === x ? ' checked' : '') + '> ' +
        { any: 'Any opening (the engine chooses)', all: 'All my openings', pick: 'Only the ones I choose' }[x] + '</label>';
    }).join('<br>') +
    '<div id="botPick" class="pickgrid' + (mode === 'pick' ? '' : ' hidden') + '">' + ops.map(function (o) {
      return '<label class="check"><input type="checkbox" value="' + esc(o.key) + '"' + (pick.indexOf(o.key) >= 0 ? ' checked' : '') + '> ' + esc(o.name) + '</label>';
    }).join('') + (libReady ? '' : '<p class="muted">Your studied openings appear here once the library has loaded.</p>') + '</div>' +
    '<p class="muted">While the game is still in one of these openings, the bot plays their moves. After that it plays normally at its level.</p></section>' +
    '<button type="button" class="primary big" data-pl="botstart">Start game</button>';
}
function onBotSetupInput(e) {
  var t = e.target;
  var c = botCfg();
  if (t.id === 'botLevel') { c.level = +t.value; $id('botLevelTxt').textContent = 'Level ' + c.level + ': ' + BOT_NAMES[c.level - 1]; }
  if (t.name === 'botMode') { c.mode = t.value; $id('botPick').classList.toggle('hidden', t.value !== 'pick'); }
  if (t.closest && t.closest('#botPick')) c.pick = Array.prototype.map.call(document.querySelectorAll('#botPick input:checked'), function (x) { return x.value; });
  lsSet('openingTrainer.bot', JSON.stringify(c));
}
function onBotColour(e) {
  var b = e.target.closest('[data-colour]');
  if (!b) return;
  var c = botCfg(); c.colour = b.dataset.colour; lsSet('openingTrainer.bot', JSON.stringify(c));
  document.querySelectorAll('[data-colour]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
}
function botBook(cfg) {
  if (cfg.mode === 'any') return [];
  var keys = cfg.mode === 'all' ? myOpenings().map(function (o) { return o.key; }) : (cfg.pick || []);
  var out = [];
  keys.forEach(function (k) {
    if (k.indexOf('g:') === 0) { var g = guideById(k.slice(2)); if (g) out = out.concat(guidePool(g)); }
    else if (libReady && famByName[k.slice(2)]) famByName[k.slice(2)].lines.forEach(function (l) { out.push(l.moves.slice()); });
  });
  return out;
}

/* ---------- the game board (bot and Lichess) ---------- */
var P = null;
var playCtl = {
  st: function () { return P; },
  can: function () { return !!(P && !P.over && !P.busy && P.chess.turn() === P.side && P.view == null); },
  chess: function () { return P.chess; },
  attempt: function (f, t) { playUserMove(f, t); },
  render: function () { renderGame(); }
};
function ensurePBoard() {
  var b = $id('pBoard');
  if (b.children.length) return;
  buildBoard(b, function (sq, ev) { if (!ev || ev.detail === 0) tapOn(playCtl, sq); });
  wireDrag(b, playCtl);
}
function botStart() {
  if ((botSaved() || (gameOn() && P.live === 'bot' && P.chess.history().length > 1)) && !confirm('You have an unfinished bot game. Start a new one and lose it?')) return;
  if (P && P.live !== 'bot' && !P.over && !confirm('You are in a live game and your clock is running. Start a bot game anyway?')) return;
  var c = botCfg(), lvl = c.level || 3, col = c.colour || 'random';
  if (col === 'random') col = Math.random() < .5 ? 'white' : 'black';
  botGame('bot-' + Date.now(), lvl, col[0], []);
  go('#/game');
}
function botGame(id, lvl, side, moves) {
  P = { live: 'bot', level: lvl, side: side, chess: new Chess(), book: botBook(botCfg()), over: false, busy: false, sel: null, dots: [], wrongSq: [], flip: false, view: null, msg: '', id: id };
  moves.forEach(function (s) { P.chess.move(s); });
  P.white = side === 'w' ? 'You' : 'Bot (level ' + lvl + ')';
  P.black = side === 'b' ? 'You' : 'Bot (level ' + lvl + ')';
  sfLoad().catch(function () {});
  botKeep();
  if (P.chess.turn() !== P.side) botMove();
}
// an unfinished bot game is kept on this device, so a reload or a closed tab doesn't lose it
var BOT_KEY = 'openingTrainer.botgame';
function botKeep() { if (P.live === 'bot' && !P.drill) lsSet(BOT_KEY, JSON.stringify({ id: P.id, level: P.level, side: P.side, moves: P.chess.history() })); }
function botSaved() { try { var s = JSON.parse(lsGet(BOT_KEY)); return s && s.moves && s.moves.length > 1 ? s : null; } catch (e) { return null; } }
function botRestore() { var s = botSaved(); if (s) botGame(s.id, s.level, s.side, s.moves); return !!s; }
// a live game against a person started: a reload must not open the old bot game instead (it stays available on Home and Play)
function botAway() { var s = botSaved(); if (s) { s.away = true; lsSet(BOT_KEY, JSON.stringify(s)); } }
function gameOn() { return !!(P && P.live && !P.over && !P.drill); }
function resumeGame() { if (gameOn() || botRestore()) go('#/game'); }
// play a won endgame out against the engine (from the Learn endgame lessons); not saved with your games
function drillStart(id) {
  var L = basicsById(id), d = L && L.drill;
  if (!d || (P && P.live !== 'bot' && !P.over && !confirm('You are in a live game and your clock is running. Leave it for this exercise?'))) return;
  P = { live: 'bot', drill: L, level: 10, side: 'w', chess: new Chess(d.fen), book: [], over: false, busy: false, sel: null, dots: [], wrongSq: [], flip: false, view: null, msg: '', id: 'drill', white: 'You', black: 'Engine' };
  sfLoad().catch(function () {});
  go('#/game');
}
function openGame() {
  if (!P && !Chess) { $id('pPanel').innerHTML = '<div class="msg">Loading…</div>'; return; }
  if (!P && ((botSaved() || {}).away || !botRestore())) { goInstead('#/play'); return; }
  ensurePBoard();
  renderGame();
}
function playUserMove(from, to) {
  var me = P, at = P.chess.fen();
  askPromo(P.chess, from, to, function (piece) { // the game may have ended or changed while the choice was open
    if (P !== me || P.over || P.chess.fen() !== at) return;
    if (piece) playUserMoveAs(from, to, piece); else { P.sel = null; P.dots = []; renderGame(); }
  });
}
function playUserMoveAs(from, to, piece) {
  var m = P.chess.move({ from: from, to: to, promotion: piece });
  P.sel = null; P.dots = [];
  if (!m) { renderGame(); return; }
  P.msg = ''; P.msgCls = ''; // whatever was said about the last position is over
  sfxMove(m.san);
  $id('pBoard').anim = null;
  if (P.live === 'lichess') { liSendMove(m); renderGame(); return; }
  if (P.live === 'online') { onSendMove(m); renderGame(); return; }
  if (checkEnd()) return;
  botKeep();
  botMove();
  renderGame();
}
var BOT_DEPTH = [1, 2, 3, 5, 6, 8, 10, 12, 14, 16];
function botMove() {
  var me = P, token = P.token = {};
  P.busy = true;
  var t0 = Date.now(), ch = P.chess, hist = ch.history();
  var finish = function (mv) {
    if (P !== me || P.token !== token || P.over) return;
    setTimeout(function () {
      if (P !== me || P.token !== token || P.over) return; // resigned while it was thinking
      var m = mv && ch.move(mv);
      if (!m) { var ms = ch.moves({ verbose: true }); m = ms.length ? ch.move(ms[Math.floor(Math.random() * ms.length)]) : null; }
      P.busy = false;
      if (m) { $id('pBoard').anim = m; sfxMove(m.san); }
      if (!checkEnd()) { botKeep(); renderGame(); }
    }, Math.max(0, 450 - (Date.now() - t0)));
  };
  // 1) the chosen openings' moves while the game is in them
  var bk = bookNext(P.book, hist).map(function (s) { return moveSquares(ch, s); }).filter(Boolean);
  if (bk.length) { finish(bk[Math.floor(Math.random() * bk.length)].san); return; }
  // 2) weak levels sometimes play a random move (never one that walks into mate in one)
  var lvl = P.level;
  if ((lvl === 1 && Math.random() < .3) || (lvl === 2 && Math.random() < .15)) {
    var cands = ch.moves({ verbose: true }).filter(function (m) { ch.move(m); var bad = allowsMate(ch); ch.undo(); return !bad; });
    if (cands.length) { finish(cands[Math.floor(Math.random() * cands.length)].san); return; }
  }
  // 3) the engine at this level's skill and depth
  sfAnalyse(ch.fen(), BOT_DEPTH[lvl - 1], 1, Math.round((lvl - 1) * 20 / 9)).then(function (r) {
    var u = r.bestmove && r.bestmove !== '(none)' ? r.bestmove : r[0] && r[0].uci;
    var m = u ? moveSquares(ch, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }) : null;
    finish(m ? m.san : fallbackMove(new Chess(ch.fen())).san);
  }, function () { var c2 = new Chess(ch.fen()), m = fallbackMove(c2); finish(m && m.san); });
}
function checkEnd() {
  var c = P.chess;
  if (!c.game_over()) return false;
  var res = c.in_checkmate() ? (c.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2';
  var why = c.in_checkmate() ? 'Checkmate.' : c.in_stalemate() ? 'Stalemate.' : c.in_threefold_repetition() ? 'Draw by repetition.' : c.insufficient_material() ? 'Draw: not enough material.' : 'Draw (50-move rule).';
  endGame(res, why);
  return true;
}
function endGame(result, why) {
  if (P.over) return;
  P.over = true; P.busy = false; P.result = result; P.msg = why;
  clearInterval(P.clockTimer);
  var won = (result === '1-0' && P.side === 'w') || (result === '0-1' && P.side === 'b');
  sfx(won ? 'done' : 'tap');
  if (won && typeof celebrate === 'function') celebrate();
  histDay().lines++; // a finished game counts for the day streak
  if (P.drill) {
    P.msg = won ? 'Well done: that is how you win it.' : why + ' This position is winning, so try again.';
    saveData(); renderGame(); return;
  }
  if (P.live === 'bot') try { localStorage.removeItem(BOT_KEY); } catch (e) { /* storage off */ }
  keepGame(result);
  renderGame();
}
function keepGame(result) {
  P.savedId = saveGame({ id: P.id, src: P.live, srcLabel: P.srcLabel || (P.live === 'bot' ? 'Bot level ' + P.level : 'Lichess'), white: P.white, black: P.black, result: result, date: new Date().toISOString().slice(0, 10), moves: P.chess.history(), side: P.side, grades: null, url: P.url || null }).id;
}
function botResign() { if (P && !P.over) endGame(P.side === 'w' ? '0-1' : '1-0', 'You resigned.'); }
function botDrawOffer() {
  if (!P || P.over || P.busy) return;
  if (P.chess.history().length < 40) { P.msg = 'The bot declines: too early for a draw.'; renderGame(); return; }
  var me = P;
  P.busy = true; renderGame();
  sfAnalyse(P.chess.fen(), 10, 1).then(function (r) {
    if (P !== me || P.over) return;
    P.busy = false;
    if (r[0] && r[0].score > -50) endGame('1/2-1/2', 'Draw agreed.');
    else { P.msg = 'The bot declines the draw.'; renderGame(); }
  }, function () { if (P !== me || P.over) return; P.busy = false; P.msg = 'The bot declines the draw.'; renderGame(); });
}
// step through the game's moves like on chess.com; you can move again once you are back at the latest position
function gameStep(a) {
  if (!P) return;
  var n = P.chess.history().length, v = P.view == null ? n : P.view, was = v;
  v = a === 'start' ? 0 : a === 'prev' ? Math.max(0, v - 1) : a === 'next' ? Math.min(n, v + 1) : n;
  if (v === was) return;
  P.view = v >= n ? null : v; P.viewLen = n; P.sel = null; P.dots = [];
  if (a === 'next' && v > 0) { $id('pBoard').anim = chessAt(P.chess, v).history({ verbose: true }).pop(); sfxMove(P.chess.history()[v - 1]); }
  renderGame();
}
function fmtClock(ms) { if (ms == null) return ''; ms = Math.max(0, ms); var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
function renderGame() {
  if (!P) return;
  var orient = (P.side === 'w') !== P.flip ? 'white' : 'black';
  var c = P.chess, show = c;
  if (P.view != null && P.viewLen !== c.history().length) P.view = null; // a new move came in: back to the live position
  if (P.view != null) show = chessAt(c, P.view);
  $id('view-game').classList.toggle('viewing', P.view != null);
  drawBoard($id('pBoard'), show, orient, P.view != null ? { last: lastMove(show) } : { last: lastMove(show), sel: P.sel, dots: P.dots, wrong: P.wrongSq });
  var top = orient === 'white' ? 'b' : 'w', bot = top === 'w' ? 'b' : 'w';
  var name = function (col) { return esc(col === 'w' ? P.white : P.black) + (P.drill ? '' : ' ' + capturedHtml(show, col)); };
  var clock = function (col) { return P.clock ? '<span class="clk' + (c.turn() === col && !P.over ? ' run' : '') + '">' + fmtClock(P.clock[col]) + '</span>' : ''; };
  $id('pTop').innerHTML = '<span>' + name(top) + '</span>' + clock(top);
  $id('pBot').innerHTML = '<span>' + name(bot) + '</span>' + clock(bot);
  var hist = c.history(), mv = '';
  for (var i = 0; i < hist.length; i += 2) mv += '<span class="mn">' + (i / 2 + 1) + '.</span><button type="button" class="mvb' + (P.view === i + 1 ? ' cur' : '') + '" data-ply="' + (i + 1) + '">' + esc(hist[i]) + '</button>' + (hist[i + 1] ? '<button type="button" class="mvb' + (P.view === i + 2 ? ' cur' : '') + '" data-ply="' + (i + 2) + '">' + esc(hist[i + 1]) + '</button>' : '') + ' ';
  var turnTxt = P.view != null ? (P.view ? 'Looking at ' + Math.ceil(P.view / 2) + (P.view % 2 ? '. ' : '… ') + c.history()[P.view - 1] : 'Looking at the start position') + '. Press ▶ or ⏭ to go back to the game.' : P.over ? '' : P.busy && P.live === 'bot' ? 'The bot is thinking…' : c.turn() === P.side ? 'Your move.' : P.live !== 'bot' ? 'Waiting for your opponent…' : '';
  var on = P.live === 'online', saved = P.savedId != null;
  var html = '<span class="kicker">' + (P.drill ? 'Endgame practice' : P.live === 'bot' ? 'Bot level ' + P.level + ': ' + BOT_NAMES[P.level - 1] : on ? 'Online game · ' + esc(P.tc || '') : 'Live on Lichess' + (P.rated ? ' (rated)' : '')) + '</span>' +
    (P.drill && !P.over ? '<h2>' + esc(P.drill.drill.goal) + '</h2><p class="lead">' + esc(P.drill.drill.tip) + '</p>' : '') +
    (P.over ? '<h2>' + resultText({ result: P.result, side: P.side }) + '</h2><p class="lead">' + esc(P.msg) + '</p><div class="row">' +
      (P.rematchId ? '<button type="button" class="primary" data-gm="rematchyes">Accept rematch</button>' : '') +
      (saved ? '<button type="button" class="primary" data-gm="analyse">Analyse this game</button>' : '') +
      '<button type="button" data-gm="again">' + (P.drill ? 'Try again' : P.live === 'bot' ? 'Play again' : on ? 'Rematch' : 'New game') + '</button>' + (on ? '<button type="button" data-gm="people">Play people</button>' : '') + '<button type="button" data-gm="menu">' + (P.drill ? 'Back to Learn' : 'Play menu') + '</button></div>'
      : '<div class="gstat' + (P.msgCls ? ' ' + P.msgCls : '') + '">' + esc(P.msg || turnTxt) + '</div>' +
        (P.drawOffered ? '<div class="row"><span>Your opponent offers a draw.</span><button type="button" data-gm="drawyes">Accept</button><button type="button" data-gm="drawno">Decline</button></div>' : '') +
        '<div class="row">' + (P.drill ? '' : '<button type="button" data-gm="draw">Offer draw</button>') + '<button type="button" data-gm="resign">' + (P.drill ? 'Give up' : 'Resign') + '</button>' + (P.live !== 'bot' && hist.length < 2 ? '<button type="button" data-gm="abort">Abort</button>' : '') + '</div>') +
    '<div class="movelist">' + (mv || '<span class="muted">No moves yet.</span>') + '</div>';
  setPanel($id('pPanel'), html);
  var lm = lastMove(c);
  if (P.view == null) say((lm && lm.color !== P.side ? moveWords(lm) + '. ' : '') + (P.over ? resultText({ result: P.result, side: P.side }) + '. ' + P.msg : P.msg || turnTxt));
}
function onGameClick(e) {
  var b = e.target.closest('button');
  if (!b || !P) return;
  if (b.dataset.ply) { var v = +b.dataset.ply; P.view = v >= P.chess.history().length ? null : v; P.viewLen = P.chess.history().length; renderGame(); return; }
  var a = b.dataset.gm;
  P.msg = ''; P.msgCls = '';
  if (P.live === 'online' && ['resign', 'draw', 'drawyes', 'drawno', 'abort', 'again'].indexOf(a) >= 0) {
    if (a === 'resign' && !confirm('Resign this game?')) return;
    onGameAction(a); return;
  }
  if (a === 'rematchyes') { onPeopleClick('accept', { dataset: { id: P.rematchId } }); return; }
  if (a === 'people') { go('#/play/people'); return; }
  if (a === 'resign') { if (confirm(P.drill ? 'Stop this exercise?' : 'Resign this game?')) { if (P.live === 'lichess') liPost('/api/board/game/' + P.gameId + '/resign'); else botResign(); } }
  else if (a === 'draw') { if (P.live === 'lichess') { liPost('/api/board/game/' + P.gameId + '/draw/yes'); P.msg = 'Draw offered.'; renderGame(); } else botDrawOffer(); }
  else if (a === 'drawyes') liPost('/api/board/game/' + P.gameId + '/draw/yes');
  else if (a === 'drawno') { liPost('/api/board/game/' + P.gameId + '/draw/no'); P.drawOffered = false; renderGame(); }
  else if (a === 'abort') liPost('/api/board/game/' + P.gameId + '/abort');
  else if (a === 'analyse') go('#/analysis/' + encodeURIComponent(P.savedId));
  else if (a === 'again' && P.drill) drillStart(P.drill.id);
  else if (a === 'again') go(P.live === 'bot' ? '#/play/bot' : '#/play/live');
  else if (a === 'menu') go(P.drill ? '#/school' : '#/play');
  else renderGame();
}

/* ---------- Lichess (Board API: a person playing their own games from another site) ---------- */
var LI = 'https://lichess.org', LI_KEY = 'openingTrainer.lichessToken';
// play.js loads before the main script, so read storage directly here (lsGet isn't defined yet)
var li = { token: (function () { try { return localStorage.getItem(LI_KEY); } catch (e) { return null; } })(), user: null, events: null, seek: null, game: null, msg: '', seeking: false, playing: [], seen: {} };
function b64url(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function liRedirect() { return location.origin + location.pathname; }
function liSignIn() {
  var v = b64url(crypto.getRandomValues(new Uint8Array(48))), state = b64url(crypto.getRandomValues(new Uint8Array(12)));
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (h) {
    sessionStorage.setItem('liPkce', JSON.stringify({ v: v, state: state }));
    location.href = LI + '/oauth?' + new URLSearchParams({ response_type: 'code', client_id: location.host || 'opening-trainer', redirect_uri: liRedirect(),
      code_challenge_method: 'S256', code_challenge: b64url(h), scope: 'board:play', state: state }).toString();
  });
}
// called at start-up: finish a Lichess sign-in when we come back with ?code=
function liFinishSignIn() {
  var q = new URLSearchParams(location.search), code = q.get('code');
  if (!code && !q.get('error')) return false;
  if (!sessionStorage.getItem('liPkce')) return false; // not from Lichess: an account email link
  var saved = {}; try { saved = JSON.parse(sessionStorage.getItem('liPkce') || '{}'); } catch (e) {}
  sessionStorage.removeItem('liPkce');
  history.replaceState(null, '', location.pathname + '#/play/live');
  if (!code || q.get('state') !== saved.state) { li.msg = 'Lichess sign-in was cancelled or did not match. Try again.'; return true; }
  fetch(LI + '/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: code, code_verifier: saved.v, redirect_uri: liRedirect(), client_id: location.host || 'opening-trainer' }) })
    .then(function (r) { return r.json(); }).then(function (j) {
      if (!j.access_token) throw new Error(j.error_description || j.error || 'no token');
      li.token = j.access_token; lsSet(LI_KEY, li.token); li.msg = '';
      if (currentTab === 'play') renderLive();
    }).catch(function (e) { li.msg = 'Lichess sign-in failed (' + e.message + ').'; if (currentTab === 'play') renderLive(); });
  return true;
}
function liFetch(path, opts) {
  opts = opts || {};
  opts.headers = Object.assign({ Authorization: 'Bearer ' + li.token }, opts.headers || {});
  return fetch(LI + path, opts).then(function (r) {
    if (r.status === 401) { liForget('Your Lichess sign-in has expired. Sign in again.'); throw new Error('401'); }
    return r;
  });
}
function liPost(path) { return liFetch(path, { method: 'POST' }).then(function (r) { return r.json().catch(function () { return {}; }); }).catch(function () { return {}; }); }
function liForget(msg) {
  try { localStorage.removeItem(LI_KEY); } catch (e) {}
  li.token = null; li.user = null; li.msg = msg || '';
  if (li.events) { li.events.abort(); li.events = null; }
  if (currentTab === 'play') renderLive();
}
function liSignOut() {
  if (li.token) fetch(LI + '/api/token', { method: 'DELETE', headers: { Authorization: 'Bearer ' + li.token } }).catch(function () {});
  liForget('Signed out of Lichess.');
}
// read a newline-delimited JSON stream; returns an AbortController
function ndjson(path, opts, onObj, onEnd) {
  var ctl = new AbortController();
  opts = Object.assign({ signal: ctl.signal }, opts || {});
  liFetch(path, opts).then(function (r) {
    if (!r.ok) { return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || ('HTTP ' + r.status)); }); }
    var rd = r.body.getReader(), dec = new TextDecoder(), buf = '';
    var pump = function () {
      return rd.read().then(function (x) {
        if (x.done) { if (onEnd) onEnd(); return; }
        buf += dec.decode(x.value, { stream: true });
        var parts = buf.split('\n'); buf = parts.pop();
        parts.forEach(function (ln) { if (ln.trim()) { try { onObj(JSON.parse(ln)); } catch (e) { } } });
        return pump();
      });
    };
    return pump();
  }).catch(function (e) { if (e.name !== 'AbortError' && onEnd) onEnd(e); });
  return ctl;
}
var LI_TCS = [['10+0', 10, 0], ['10+5', 10, 5], ['15+10', 15, 10], ['30+0', 30, 0], ['30+20', 30, 20]];
function renderLive() {
  if (currentTab !== 'play' || playView !== 'live') return; // a late answer must not replace another page
  var el = $id('playBody');
  var head = '<div class="ghead"><button type="button" class="ghost" data-pl="menu">◀ Play</button></div><h1 class="ptitle">Play live on Lichess</h1>';
  if (!li.token) {
    el.innerHTML = head + (li.msg ? '<div class="gstat">' + esc(li.msg) + '</div>' : '') +
      '<section class="panel"><p class="lead">Play real opponents on Lichess, right here. Sign in on Lichess\'s own page: this site never sees your password, and the sign-in stays on this device.</p>' +
      '<p class="muted">Lichess allows rapid and classical games this way. Engine help during a game is not allowed, so the analysis opens when the game ends.</p>' +
      '<button type="button" class="primary big" data-pl="lisignin">Sign in with Lichess</button></section>';
    return;
  }
  if (!li.user) {
    el.innerHTML = head + '<div class="msg">Connecting to Lichess…</div>';
    liFetch('/api/account').then(function (r) { return r.json(); }).then(function (j) { li.user = { id: j.id, name: j.username }; liEvents(); liPlaying(); renderLive(); })
      .catch(function (e) { if (e.message !== '401' && currentTab === 'play' && playView === 'live') { el.innerHTML = head + '<div class="gstat bad">Could not reach Lichess. Check your connection and open this page again.</div>'; } });
    return;
  }
  var rated = lsGet('openingTrainer.liRated') === '1';
  el.innerHTML = head + (li.msg ? '<div class="gstat">' + esc(li.msg) + '</div>' : '') +
    '<p class="muted">Signed in as <b>' + esc(li.user.name) + '</b>. <button type="button" class="linkish" data-pl="lisignout">Sign out</button></p>' +
    (li.playing.length ? '<section class="panel"><h3>Your games in progress</h3><div class="row">' + li.playing.map(function (g) {
      return '<button type="button" class="primary" data-pl="liresume" data-id="' + esc(g.gameId) + '">vs ' + esc((g.opponent && g.opponent.username) || 'opponent') + '</button>'; }).join('') + '</div></section>' : '') +
    '<section class="panel"><h3>Find an opponent</h3>' +
    (li.seeking ? '<div class="gstat">Looking for an opponent (' + esc(li.seeking) + ')…</div><button type="button" data-pl="licancel">Cancel</button>'
      : '<label class="check"><input type="checkbox" id="liRated"' + (rated ? ' checked' : '') + '> Rated game</label><div class="row">' + LI_TCS.map(function (t) {
        return '<button type="button" class="primary" data-pl="liseek" data-tc="' + t[0] + '">' + t[0] + '</button>'; }).join('') + '</div><p class="muted">Minutes + seconds added per move.</p>') +
    '</section>';
}
function liPlaying() {
  liFetch('/api/account/playing').then(function (r) { return r.json(); }).then(function (j) {
    if (!li.seeking) (j.nowPlaying || []).forEach(function (g) { li.seen[g.gameId] = true; });
    li.playing = (j.nowPlaying || []).filter(function (g) { return !g.variant || g.variant.key === 'standard'; }); // other starting positions can't be shown here
    if (currentTab === 'play' && playView === 'live') renderLive();
  }).catch(function () {});
}
function liEvents() {
  if (li.events) return;
  li.events = ndjson('/api/stream/event', {}, function (ev) {
    if (ev.type === 'gameStart' && ev.game) {
      var gid = ev.game.gameId || ev.game.id, old = li.seen[gid];
      li.seen[gid] = true;
      if (li.seeking && old) return; // Lichess repeats the running games whenever the stream opens
      if (li.seeking) { // the game we were looking for; a game started elsewhere (phone, lichess.org) only shows in the list
        li.seeking = false;
        if (li.seek) { li.seek.abort(); li.seek = null; }
        liOpenGame(gid);
      } else liPlaying();
    }
  }, function () { li.events = null; if (li.seeking && li.token) setTimeout(liEvents, 3000); }); // still looking: listen again, or the game would start unnoticed
}
function liSeek(tc) {
  var t = LI_TCS.filter(function (x) { return x[0] === tc; })[0];
  if (!t) return;
  var rated = $id('liRated') && $id('liRated').checked;
  lsSet('openingTrainer.liRated', rated ? '1' : '0');
  liEvents();
  li.seeking = tc + (rated ? ', rated' : ', casual'); li.msg = '';
  renderLive();
  li.seek = ndjson('/api/board/seek', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ time: t[1], increment: t[2], rated: rated ? 'true' : 'false', color: 'random' }) }, function () {}, function (err) {
    li.seek = null;
    if (err) { li.seeking = false; li.msg = 'Lichess refused the seek (' + err.message + ').'; if (currentTab === 'play') renderLive(); }
  });
}
function liCancelSeek() { if (li.seek) li.seek.abort(); li.seek = null; li.seeking = false; renderLive(); }
function liOpenGame(id) {
  botAway();
  if (li.game) li.game.abort();
  P = { live: 'lichess', gameId: id, chess: new Chess(), side: 'w', over: false, busy: false, sel: null, dots: [], wrongSq: [], flip: false, view: null, msg: 'Connecting…', id: 'li-' + id, white: 'White', black: 'Black', url: LI + '/' + id, clock: null };
  P.busy = true; // no moves before the real position is here
  go('#/game');
  liConnect(P);
}
// the game's stream; when it drops (bad network, a sleeping phone) it is opened again
function liConnect(me) {
  var id = me.gameId, conn = me.conn = {};
  clearTimeout(me.retry);
  if (li.game) li.game.abort();
  li.game = ndjson('/api/board/game/stream/' + id, {}, function (o) {
    if (P !== me || me.conn !== conn) return;
    if (o.type === 'gameFull') {
      me.tries = 0; P.busy = false; P.msgCls = '';
      var wn = o.white || {}, bn = o.black || {};
      P.white = (wn.name || wn.id || 'White') + (wn.rating ? ' (' + wn.rating + ')' : '');
      P.black = (bn.name || bn.id || 'Black') + (bn.rating ? ' (' + bn.rating + ')' : '');
      P.side = li.user && bn.id === li.user.id ? 'b' : 'w';
      P.rated = o.rated;
      P.msg = '';
      liApplyState(o.state);
    } else if (o.type === 'gameState') liApplyState(o);
    else if (o.type === 'opponentGone') { P.msg = o.gone ? 'Your opponent left. You can claim victory on Lichess if they do not come back.' : ''; renderGame(); }
  }, function () {
    if (P !== me || me.conn !== conn || P.over) return;
    if (!li.token) { P.busy = true; P.msg = 'Your Lichess sign-in has ended. Open Play → Play live to sign in again; the game is still running on Lichess.'; P.msgCls = 'bad'; if (currentTab === 'game') renderGame(); return; }
    P.msg = 'Connection lost. Reconnecting…'; P.msgCls = 'bad'; if (currentTab === 'game') renderGame();
    me.tries = (me.tries || 0) + 1;
    me.retry = setTimeout(function () { if (P === me && !P.over) liConnect(me); }, Math.min(30000, 1500 * Math.pow(2, me.tries)));
  });
}
function liBack() { if (P && P.live === 'lichess' && !P.over) liConnect(P); }
var liHidden = 0;
document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') liHidden = Date.now(); else if (Date.now() - liHidden > 10000) liBack(); });
window.addEventListener('online', liBack);
function liApplyState(s) {
  var mv = (s.moves || '').split(' ').filter(Boolean), c = new Chess(), last = null;
  mv.forEach(function (u) { last = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }) || last; });
  var prevLen = P.chess.history().length;
  P.chess = c;
  if (mv.length > prevLen && last) { $id('pBoard').anim = mv.length === prevLen + 1 ? last : null; if (last.color !== P.side) sfxMove(last.san); }
  P.clock = { w: s.wtime, b: s.btime, at: Date.now() };
  P.drawOffered = (P.side === 'w' ? s.bdraw : s.wdraw) || false;
  clearInterval(P.clockTimer);
  if (s.status === 'started' || s.status === 'created') {
    var me = P, base = { w: s.wtime, b: s.btime }, t0 = Date.now();
    P.clockTimer = setInterval(function () {
      if (P !== me || P.over) return clearInterval(me.clockTimer);
      var col = P.chess.turn(); if (P.chess.history().length < 2) return;
      P.clock[col] = base[col] - (Date.now() - t0);
      var el = document.querySelector('#pTop .clk.run, #pBot .clk.run'); if (el) el.textContent = fmtClock(P.clock[col]);
    }, 500);
    renderGame();
  } else {
    var res = s.winner === 'white' ? '1-0' : s.winner === 'black' ? '0-1' : '1/2-1/2';
    var why = { mate: 'Checkmate.', resign: s.winner ? (s.winner[0] === P.side ? 'Your opponent resigned.' : 'You resigned.') : 'Resigned.', outoftime: 'Time ran out.', timeout: s.winner && s.winner[0] !== P.side ? 'You left the game.' : 'Your opponent left the game.',
      draw: 'Draw.', stalemate: 'Stalemate.', aborted: 'Game aborted.', noStart: 'The game never started.' }[s.status] || ('Game over (' + s.status + ').');
    if (s.status === 'aborted' || s.status === 'noStart') { P.over = true; P.msg = why; P.result = '*'; clearInterval(P.clockTimer); renderGame(); return; }
    endGame(res, why);
    liPlaying();
  }
}
function liSendMove(m) {
  var u = m.from + m.to + (m.promotion || '');
  var me = P, ch = P.chess, n = ch.history().length;
  var back = function (msg) {
    if (P !== me) return;
    if (P.chess !== ch) return; // Lichess has sent the position since, so that one is right
    if (ch.history().length === n) ch.undo(); // Lichess never got it: take it back so it can be played again
    P.msg = msg; P.msgCls = 'bad'; renderGame();
  };
  liFetch('/api/board/game/' + P.gameId + '/move/' + u, { method: 'POST' }).then(function (r) {
    if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { back('Lichess rejected the move: ' + (j.error || r.status)); });
  }).catch(function () { back('Could not reach Lichess. Check your connection.'); });
}

/* ---------- chess.com import (Published-Data API, read only) ---------- */
function ccHtml() {
  var s = ccState, u = s.user || lsGet('openingTrainer.ccUser') || '';
  var list = s.games.slice().sort(function (a, b) { return b.end_time - a.end_time; });
  return '<div class="ghead"><button type="button" class="ghost" data-pl="menu">◀ Play</button></div><h1 class="ptitle">Import from chess.com</h1>' +
    '<section class="panel"><p class="muted">Enter a chess.com username to load its finished games. Only the username is sent to chess.com.</p>' +
    '<div class="row"><input type="search" id="ccUser" aria-label="chess.com username" placeholder="chess.com username" value="' + esc(u) + '" autocomplete="off" spellcheck="false" style="max-width:280px">' +
    '<button type="button" class="primary" data-pl="ccload"' + (s.busy ? ' disabled' : '') + '>Load games</button></div>' +
    (s.msg ? '<div class="gstat">' + esc(s.msg) + '</div>' : '') + '</section>' +
    (list.length ? '<section class="panel"><h3>Games (' + list.length + ')</h3><div class="glist">' + list.map(function (g) {
      var i = s.games.indexOf(g), me = s.user.toLowerCase(), w = g.white || {}, b = g.black || {};
      var mine = w.username && w.username.toLowerCase() === me ? w : b, res = mine.result === 'win' ? 'Won' : ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'].indexOf(mine.result) >= 0 ? 'Draw' : 'Lost';
      return '<button type="button" class="gitem" data-pl="ccgame" data-i="' + i + '"><span class="gt">' + esc(w.username) + ' (' + w.rating + ') vs ' + esc(b.username) + ' (' + b.rating + ')</span>' +
        '<span class="gm">' + res + ' · ' + esc(g.time_class || '') + ' · ' + new Date(g.end_time * 1000).toLocaleDateString() + '</span></button>';
    }).join('') + '</div>' + (s.idx > 0 ? '<button type="button" data-pl="ccolder"' + (s.busy ? ' disabled' : '') + '>Load older games</button>' : '') + '</section>' : '');
}
function ccLoad(older) {
  var s = ccState;
  if (!older) {
    var u = ($id('ccUser').value || '').trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,30}$/.test(u)) { s.msg = 'Enter a valid chess.com username.'; renderPlay('chesscom'); return; }
    s.user = u; s.months = []; s.idx = -1; s.games = [];
    lsSet('openingTrainer.ccUser', u);
  }
  s.busy = true; s.msg = 'Loading…'; renderPlay('chesscom');
  var monthsP = s.months.length ? Promise.resolve(s.months) : fetch('https://api.chess.com/pub/player/' + encodeURIComponent(s.user) + '/games/archives').then(function (r) {
    if (r.status === 404) throw new Error('No chess.com player called "' + s.user + '".');
    if (!r.ok) throw new Error('chess.com answered ' + r.status + '.');
    return r.json();
  }).then(function (j) { s.months = j.archives || []; s.idx = s.months.length; return s.months; });
  monthsP.then(function (months) {
    if (!months.length) throw new Error('This player has no games yet.');
    s.idx--;
    if (s.idx < 0) throw new Error('No older games.');
    return fetch(months[s.idx]).then(function (r) { if (!r.ok) throw new Error('chess.com answered ' + r.status + '.'); return r.json(); });
  }).then(function (j) {
    var add = (j.games || []).filter(function (g) { return g.rules === 'chess' && g.pgn; });
    s.games = s.games.concat(add);
    s.busy = false; s.msg = add.length ? '' : 'No standard games that month.' + (s.idx > 0 ? ' Try older games.' : '');
    ccShow();
  }).catch(function (e) { s.busy = false; if (s.idx >= 0 && s.months.length && e.message !== 'No older games.') s.idx++; s.msg = netMsg(e); ccShow(); }); // idx: that month is tried again next time
}
function ccShow() { if (currentTab === 'play' && playView === 'chesscom') renderPlay('chesscom'); }
function ccAnalyse(i) {
  var g = ccState.games[i];
  if (!g) return;
  var id = 'cc-' + (g.uuid || g.end_time), had = gamesStore()[id];
  if (had && had.grades) { go('#/analysis/' + encodeURIComponent(id)); return; }
  var c = new Chess();
  var pgn = g.pgn.replace(/\{[^}]*\}/g, '').replace(/\$\d+/g, '');
  if (!c.load_pgn(pgn, { sloppy: true })) { ccState.msg = 'Could not read that game.'; renderPlay('chesscom'); return; }
  var me = ccState.user, w = g.white || {}, b = g.black || {};
  var hdr = c.header ? c.header() : {};
  if (hdr.FEN && hdr.FEN.split(' ')[0] !== new Chess().fen().split(' ')[0]) { ccState.msg = 'That game started from a special position, which this page cannot analyse.'; renderPlay('chesscom'); return; }
  var saved = saveGame({ id: id, src: 'chess.com', srcLabel: 'chess.com ' + (g.time_class || ''), white: w.username + ' (' + w.rating + ')', black: b.username + ' (' + b.rating + ')',
    result: hdr.Result || '*', date: new Date(g.end_time * 1000).toISOString().slice(0, 10), moves: c.history(),
    side: w.username && w.username.toLowerCase() === me ? 'w' : b.username && b.username.toLowerCase() === me ? 'b' : null, grades: null, url: g.url || null });
  go('#/analysis/' + encodeURIComponent(saved.id));
}

/* ---------- analysis screen ---------- */
var A = null;
var anaCtl = { st: function () { return A; }, can: function () { return false; }, chess: function () { return A.chess; }, attempt: function () {}, render: function () {} };
function openAnalysis(id) {
  var g = gamesStore()[id];
  if (!g) { goInstead('#/play'); return; }
  if (!Chess) { $id('aPanel').innerHTML = '<div class="msg">Loading…</div>'; return; }
  var b = $id('aBoard');
  if (!b.children.length) buildBoard(b, null);
  if (A && A.g.id === id) { renderAnalysis(); return; }
  if (A) A.stopped = true;
  A = { g: g, ply: g.moves.length, flip: false, stopped: false, R: g.grades ? { grades: g.grades, evals: g.evals, best: g.best || [], why: g.why || [], reply: g.reply || [], acc: g.acc, sans: g.moves } : null, prog: 0 };
  if (A.R) anaFirstMistake();
  renderAnalysis();
  if (!g.grades || !g.why) runAnalysis(); // games analysed before explanations existed get them now
}
function anaFirstMistake() { // open on the first move worth looking at, unless the player is already stepping through
  if (A.moved) return;
  A.open = missFromGame(A.g);
  var n = A.ply; A.ply = 0; anaBad();
  if (!A.ply) A.ply = n;
}
function runAnalysis() {
  var me = A;
  sfLoad().catch(function () {});
  analyseGame(me.g.moves, function (i, n, R) { if (A !== me) return; me.R = R; me.prog = Math.round(100 * (i + 1) / n); if (currentTab === 'analysis') renderAnalysis(); },
    function () { return A !== me || me.stopped; }).then(function (R) {
    if (!R || A !== me) return;
    me.R = R; me.prog = 100;
    var g = me.g;
    g.grades = R.grades; g.evals = R.evals; g.best = R.best; g.acc = R.acc; g.why = R.why; g.reply = R.reply;
    saveGame(g);
    me.open = missFromGame(g);
    anaFirstMistake();
    if (currentTab === 'analysis') renderAnalysis();
  }, function () {
    if (A === me) { me.err = 'The engine did not load or did not answer. Check your internet, then open the game again.'; if (currentTab === 'analysis') renderAnalysis(); }
  });
}
function analysisLeave() { if (A && A.err) A = null; } // a running analysis carries on; a failed one is tried again next time
function evalGraph(evals, ply) {
  var n = evals.length, W = 600, H = 90;
  if (n < 2) return '';
  var x = function (i) { return (i / (n - 1)) * W; }, y = function (cp) { return H - winPct(cp) / 100 * H; };
  var pts = evals.map(function (e, i) { return x(i).toFixed(1) + ',' + y(e).toFixed(1); }).join(' ');
  return '<svg class="egraph" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Evaluation graph: tap to jump to a move">' +
    '<polygon points="0,' + H + ' ' + pts + ' ' + W + ',' + H + '" fill="#e9e4d8"/><line x1="0" y1="' + H / 2 + '" x2="' + W + '" y2="' + H / 2 + '" stroke="#777" stroke-dasharray="4 4"/>' +
    (ply != null ? '<line x1="' + x(ply) + '" y1="0" x2="' + x(ply) + '" y2="' + H + '" stroke="#e0b25c" stroke-width="2"/>' : '') + '</svg>';
}
function renderAnalysis() {
  if (!A) return;
  var g = A.g, R = A.R, ply = A.ply, c = new Chess();
  g.moves.slice(0, ply).forEach(function (s) { c.move(s); });
  A.chess = c;
  var orient = ((g.side || 'w') === 'w') !== A.flip ? 'white' : 'black';
  var grade = R && ply > 0 ? R.grades[ply - 1] : null, best = R && ply > 0 ? R.best[ply - 1] : null;
  var bad = grade && ['inaccuracy', 'mistake', 'miss', 'blunder'].indexOf(grade) >= 0;
  var arrows = [];
  var reply = R && ply > 0 && R.reply ? R.reply[ply - 1] : null;
  if (bad && reply) arrows.push([reply.slice(0, 2), reply.slice(2, 4), 'r']); // their best answer to your move
  if (bad && best) arrows.push([best.slice(0, 2), best.slice(2, 4), 'g']);
  drawBoard($id('aBoard'), c, orient, { last: lastMove(c), arrows: arrows });
  var topC = orient === 'white' ? 'b' : 'w', botC = topC === 'w' ? 'b' : 'w';
  [['aTop', topC], ['aBot', botC]].forEach(function (x) { $id(x[0]).innerHTML = '<span>' + esc(x[1] === 'w' ? g.white : g.black) + ' ' + capturedHtml(c, x[1]) + '</span>'; });
  // badge on the moved piece's square
  var lm = lastMove(c), old = document.querySelector('#aBoard .gbsq'); if (old) old.remove();
  if (grade && lm) { var sqEl = document.querySelector('#aBoard [data-sq="' + lm.to + '"]'); if (sqEl) sqEl.insertAdjacentHTML('beforeend', '<span class="gbsq" style="background:' + GRADES[grade].col + '">' + GRADES[grade].sym + '</span>'); }
  $id('aGraph').innerHTML = R && R.evals.length > 1 ? evalGraph(R.evals, ply) : '';
  var counts = function (col) { var o = {}; (R ? R.grades : []).forEach(function (x, i) { if ((i % 2 === 0) === (col === 'w') && x) o[x] = (o[x] || 0) + 1; }); return o; };
  var cw = counts('w'), cb = counts('b');
  var html = '<span class="kicker">' + esc(g.srcLabel || g.src) + ' · ' + esc(g.date || '') + '</span><h2>' + gameTitle(g) + '</h2><p class="muted">' + resultText(g) + (/^https?:/.test(g.url) ? ' · <a href="' + esc(g.url) + '" target="_blank" rel="noopener">view original</a>' : '') + '</p>';
  if (A.err) html += '<div class="gstat bad">' + esc(A.err) + '</div>';
  else if (!g.grades || !g.why) html += '<div class="aprog"><i style="width:' + A.prog + '%"></i></div><p class="muted">Analysing with Stockfish… ' + A.prog + '%. Grades fill in as it goes, and it carries on if you open another page.</p>';
  var table = '';
  if (R) {
    table = '<table class="atable"><thead><tr><th></th><th>White</th><th>Black</th></tr></thead><tbody>' +
      '<tr><td>Accuracy</td><td><b>' + (R.acc && R.acc.w != null ? R.acc.w + '%' : '…') + '</b></td><td><b>' + (R.acc && R.acc.b != null ? R.acc.b + '%' : '…') + '</b></td></tr>' +
      GRADE_ORDER.map(function (k) { return (cw[k] || cb[k]) ? '<tr><td>' + gradeBadge(k) + ' ' + GRADES[k].name + '</td><td>' + (cw[k] || 0) + '</td><td>' + (cb[k] || 0) + '</td></tr>' : ''; }).join('') + '</tbody></table>';
  }
  if (ply > 0) {
    var san = g.moves[ply - 1], num = Math.ceil(ply / 2) + (ply % 2 ? '. ' : '… ');
    var why = bad && R.why ? R.why[ply - 1] : null;
    html += '<div class="amove">' + (grade ? gradeBadge(grade) : '') + '<b>' + num + esc(san) + '</b>' + (grade ? ' ' + GRADE_IS[grade] + '.' : '') +
      (grade ? '<p class="muted">' + GRADES[grade].text + '</p>' : '') +
      (why ? '<p class="why">' + why + (reply ? ' <span class="muted">Red arrow: their best reply.</span>' : '') + '</p>'
        : bad && best ? '<p>Better was <b>' + esc(uciToSan(posAfter(g.moves.slice(0, ply - 1)).fen(), best)) + '</b> (green arrow).</p>' : '') + '</div>';
  }
  if (A.open) html += '<div class="row"><button type="button" class="primary" data-an="practise">Practise your ' + (A.open === 1 ? 'mistake' : A.open + ' mistakes') + '</button></div>';
  html += table + '<div class="movelist">';
  for (var i = 0; i < g.moves.length; i += 2) {
    html += '<span class="mn">' + (i / 2 + 1) + '.</span>';
    [i, i + 1].forEach(function (k) { if (k < g.moves.length) html += '<button type="button" class="mvb' + (ply === k + 1 ? ' cur' : '') + '" data-ply="' + (k + 1) + '">' + esc(g.moves[k]) + (R && R.grades[k] ? ' ' + gradeBadge(R.grades[k]) : '') + '</button>'; });
    html += ' ';
  }
  html += '</div><div class="row"><button type="button" class="ghost" data-an="delete">Delete this game</button></div>';
  setPanel($id('aPanel'), html);
  if (ply > 0) say(num + san + (grade ? ' ' + GRADE_IS[grade] : ''));
}
function anaStep(a) {
  if (!A) return;
  var n = A.g.moves.length;
  if (a === 'start') A.ply = 0; else if (a === 'prev') A.ply = Math.max(0, A.ply - 1); else if (a === 'next') A.ply = Math.min(n, A.ply + 1); else if (a === 'end') A.ply = n;
  else if (a === 'flip') A.flip = !A.flip;
  else if (a === 'bad' && A.R) anaBad();
  A.moved = true;
  if (a !== 'flip' && A.ply > 0) { var lm = new Chess(); A.g.moves.slice(0, A.ply).forEach(function (s) { lm.move(s); }); var h = lm.history({ verbose: true }); $id('aBoard').anim = h[h.length - 1]; sfxMove(A.g.moves[A.ply - 1]); }
  renderAnalysis();
}
function anaBad() { // jump to the next weak move (yours, when we know which side you were)
  var n = A.g.moves.length, side = A.g.side, bads = ['inaccuracy', 'mistake', 'miss', 'blunder'];
  for (var k = 1; k <= n; k++) { var p = (A.ply + k - 1) % n; if (bads.indexOf(A.R.grades[p]) >= 0 && (!side || (p % 2 === 0) === (side === 'w'))) { A.ply = p + 1; break; } }
}
function onAnalysisClick(e) {
  var b = e.target.closest('button');
  if (b && b.dataset.ply) { A.ply = +b.dataset.ply; A.moved = true; renderAnalysis(); return; }
  if (b && b.dataset.an === 'delete') {
    if (!confirm('Delete this game from My games? This cannot be undone.')) return;
    var gone = A.g.id;
    A.stopped = true; A = null;
    deleteGame(gone); go('#/play'); return;
  }
  if (b && b.dataset.an === 'practise') { openMistakes(A.g.id); return; }
  if (b && b.dataset.an) anaStep(b.dataset.an);
}
function onGraphClick(e) {
  if (!A || !A.R) return;
  var r = e.currentTarget.getBoundingClientRect(), n = A.R.evals.length;
  A.ply = Math.max(0, Math.min(A.g.moves.length, Math.round((e.clientX - r.left) / r.width * (n - 1))));
  A.moved = true;
  renderAnalysis();
}
function analysisKey(e) {
  var k = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'start', End: 'end' }[e.key];
  if (k) { e.preventDefault(); anaStep(k); }
}
