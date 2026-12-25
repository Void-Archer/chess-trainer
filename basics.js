/* Chess basics: the "Start here" course for people who don't know the rules yet.
   Every task is something you do on the board (vault: Onboarding and FTUE: one verb, one goal, goal text of 8 words or fewer).
   Task types:
     tap    { goal, square }                                     tap the named square
     stars  { goal, fen, piece, stars: [sq], par }               move one piece onto every star; each move over par is a mistake
     move   { goal, fen | moves, answer: [SAN], hint, after }    find the move; after: 'mate' also accepts any other mating move
     choice { goal, fen | moves, options, correct, explain, marks, verify }
   Positions are checked by checkBasics() when the app starts. Loaded before the main script: no main-script calls at top level. */
var BASICS = [
  { id: 'board', title: 'The board', sub: '64 squares, each with a name.', tasks: [
    { type: 'tap', goal: 'Tap the square e4.', tip: 'Letters name the columns (files), numbers the rows (ranks).', square: 'e4' },
    { type: 'tap', goal: 'Tap the square a1.', square: 'a1' },
    { type: 'tap', goal: 'Tap the square h8.', square: 'h8' },
    { type: 'tap', goal: 'Tap the square d5.', square: 'd5' },
    { type: 'choice', goal: 'Who moves first?', moves: '', options: ['White', 'Black'], correct: 0, explain: 'White always makes the first move, then the players take turns.' }
  ] },
  { id: 'rook', title: 'The rook', sub: 'Moves in straight lines, as far as it likes.', tasks: [
    { type: 'stars', goal: 'Move the rook to the star.', tip: 'The rook slides up, down, left or right.', fen: '8/8/8/8/3R4/8/8/K6k w - - 0 1', piece: 'd4', stars: ['d8'], par: 1 },
    { type: 'stars', goal: 'Collect both stars.', fen: '8/8/8/8/3R4/8/8/K6k w - - 0 1', piece: 'd4', stars: ['d8', 'h8'], par: 2 },
    { type: 'stars', goal: 'Collect all three stars.', fen: '7k/8/8/8/8/8/8/R3K3 w - - 0 1', piece: 'a1', stars: ['a5', 'e5', 'e8'], par: 3 },
    { type: 'move', goal: 'Capture the black knight.', tip: 'You capture by moving onto the enemy piece.', fen: '7k/8/8/3n4/8/8/8/K2R4 w - - 0 1', answer: ['Rxd5'] }
  ] },
  { id: 'bishop', title: 'The bishop', sub: 'Moves diagonally and never changes colour.', tasks: [
    { type: 'stars', goal: 'Move the bishop to the star.', tip: 'The bishop slides along diagonals.', fen: 'k7/8/8/8/8/8/8/2B4K w - - 0 1', piece: 'c1', stars: ['h6'], par: 1 },
    { type: 'stars', goal: 'Collect both stars.', fen: 'k7/8/8/8/8/8/8/2B4K w - - 0 1', piece: 'c1', stars: ['a3', 'f8'], par: 2 },
    { type: 'choice', goal: 'Can this bishop ever reach e4?', fen: 'k7/8/8/8/8/8/8/2B4K w - - 0 1', marks: ['e4'], options: ['Yes', 'No'], correct: 1, explain: 'A bishop stays on its own colour forever. This one walks on dark squares, and e4 is light.' },
    { type: 'move', goal: 'Capture the rook with your bishop.', fen: 'k7/8/8/5r2/8/8/8/1B5K w - - 0 1', answer: ['Bxf5'] }
  ] },
  { id: 'queen', title: 'The queen', sub: 'Rook and bishop in one: the strongest piece.', tasks: [
    { type: 'stars', goal: 'Collect both stars.', tip: 'The queen moves in straight lines and diagonals.', fen: '7k/8/8/8/8/8/8/K2Q4 w - - 0 1', piece: 'd1', stars: ['d7', 'h3'], par: 2 },
    { type: 'stars', goal: 'Collect all three stars.', fen: '2k5/8/8/8/3Q4/8/7K/8 w - - 0 1', piece: 'd4', stars: ['a1', 'a7', 'g1'], par: 3 },
    { type: 'move', goal: 'Capture the black bishop.', fen: '7k/8/8/8/6b1/8/8/K2Q4 w - - 0 1', answer: ['Qxg4'] }
  ] },
  { id: 'knight', title: 'The knight', sub: 'Jumps in an L: two squares one way, one square to the side.', tasks: [
    { type: 'stars', goal: 'Collect both stars.', tip: 'Two squares straight, then one to the side.', fen: '7k/8/8/8/8/8/8/1N5K w - - 0 1', piece: 'b1', stars: ['c3', 'd5'], par: 2 },
    { type: 'stars', goal: 'Jump over the pawns to the star.', tip: 'Only the knight can jump over other pieces.', fen: '4k3/8/8/8/8/8/5PPP/4K1N1 w - - 0 1', piece: 'g1', stars: ['f3'], par: 1 },
    { type: 'stars', goal: 'Collect all three stars.', fen: 'k7/8/8/8/3N4/8/8/K7 w - - 0 1', piece: 'd4', stars: ['f5', 'h6', 'g8'], par: 3 },
    { type: 'move', goal: 'Capture the queen with your knight.', fen: 'k7/8/8/3q4/8/4N3/8/K7 w - - 0 1', answer: ['Nxd5'] }
  ] },
  { id: 'king', title: 'The king', sub: 'One square in any direction. Keep him safe.', tasks: [
    { type: 'stars', goal: 'Walk the king to every star.', tip: 'The king moves one square in any direction.', fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1', piece: 'e1', stars: ['d2', 'd3', 'e4'], par: 3 },
    { type: 'choice', goal: 'Can the king step to e2?', fen: '4k3/8/8/8/8/8/r7/4K3 w - - 0 1', marks: ['e2'], options: ['Yes', 'No'], correct: 1, explain: 'The rook on a2 guards e2. A king may never step onto a square that is attacked.' },
    { type: 'move', goal: 'Capture the pawn with your king.', fen: '4k3/8/8/8/8/8/4p3/4K3 w - - 0 1', answer: ['Kxe2'] }
  ] },
  { id: 'pawn', title: 'The pawn', sub: 'Moves forward, captures diagonally, becomes a queen.', tasks: [
    { type: 'stars', goal: 'Push the pawn two squares.', tip: 'On its first move a pawn may go one or two squares forward.', fen: '7k/8/8/8/8/8/4P3/K7 w - - 0 1', piece: 'e2', stars: ['e4'], par: 1 },
    { type: 'move', goal: 'Capture the knight with your pawn.', tip: 'Pawns capture one square diagonally forward.', fen: '7k/8/8/3n4/4P3/8/8/K7 w - - 0 1', answer: ['exd5'] },
    { type: 'choice', goal: 'Can the white pawn move?', fen: '7k/8/8/4p3/4P3/8/8/K7 w - - 0 1', marks: ['e5'], options: ['Yes', 'No'], correct: 1, explain: 'Pawns move straight but can\'t capture straight, so a piece in front blocks them.' },
    { type: 'move', goal: 'Reach the last rank and promote.', tip: 'A pawn that reaches the far side becomes a queen (or rook, bishop, knight).', fen: '7k/4P3/8/8/8/8/8/K7 w - - 0 1', answer: ['e8=Q'], after: 'promote' }
  ] },
  { id: 'values', title: 'Capturing and values', sub: 'Pawn 1, knight 3, bishop 3, rook 5, queen 9.', tasks: [
    { type: 'choice', goal: 'Which piece is worth the most?', moves: '', options: ['Rook', 'Queen', 'Knight'], correct: 1, explain: 'Queen 9, rook 5, bishop and knight 3, pawn 1. The king is never traded.' },
    { type: 'move', goal: 'Capture the most valuable piece.', fen: '7k/8/3p1r2/2b5/4N3/8/8/K7 w - - 0 1', answer: ['Nxf6'], hint: 'Your knight can take a pawn, a bishop or a rook. The rook is worth 5.' },
    { type: 'move', goal: 'Take the piece no one defends.', tip: 'A defended piece can take back: you might lose your own piece.', fen: 'k7/4p3/3n4/8/8/8/K7/3R3b w - - 0 1', answer: ['Rxh1'], hint: 'The knight on d6 is guarded by the e7 pawn. The bishop on h1 is alone.' }
  ] },
  { id: 'check', title: 'Check', sub: 'An attack on the king. You must deal with it at once.', tasks: [
    { type: 'choice', goal: 'Is the black king in check?', fen: '4k3/8/8/8/8/8/8/K3R3 b - - 0 1', options: ['Yes', 'No'], correct: 0, explain: 'The rook attacks the king along the e-file. That is check.' },
    { type: 'move', goal: 'Move your king out of check.', tip: 'Three ways out of check: move the king, block, or capture the attacker.', fen: 'k3r3/8/8/8/8/8/8/4K3 w - - 0 1', answer: ['Kd1', 'Kd2', 'Kf1', 'Kf2'] },
    { type: 'move', goal: 'Block the check with your rook.', fen: '4r2k/8/8/8/8/8/R7/4K3 w - - 0 1', answer: ['Re2'] },
    { type: 'move', goal: 'Capture the piece giving check.', fen: '7k/8/8/8/8/3n4/2B5/4K3 w - - 0 1', answer: ['Bxd3'] }
  ] },
  { id: 'mate', title: 'Checkmate', sub: 'Check with no way out: the game is over.', tasks: [
    { type: 'move', goal: 'Checkmate in one move.', tip: 'Checkmate: the king is in check and cannot escape. You win.', fen: '6k1/5ppp/8/8/8/8/8/K2R4 w - - 0 1', answer: ['Rd8'], after: 'mate', hint: 'The black king is trapped behind its own pawns.' },
    { type: 'move', goal: 'Checkmate in one move.', fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', answer: ['Ra8'], after: 'mate', hint: 'Your king already covers the squares in front of the black king.' },
    { type: 'move', goal: 'Checkmate in one move.', fen: '7k/8/6K1/8/8/8/Q7/8 w - - 0 1', answer: ['Qa8'], after: 'mate' },
    { type: 'move', goal: 'Checkmate in one move.', moves: 'e4 e5 Bc4 Nc6 Qh5 Nf6', answer: ['Qxf7'], after: 'mate', hint: 'f7 is only guarded by the black king, and your bishop helps.' }
  ] },
  { id: 'castle', title: 'Castling', sub: 'One special move to tuck your king away.', tasks: [
    { type: 'move', goal: 'Castle kingside.', tip: 'Move the king two squares toward the rook; the rook jumps over. Only if neither has moved and the squares between are empty.', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', answer: ['O-O'], hint: 'Drag the king from e1 to g1.' },
    { type: 'move', goal: 'Castle queenside.', fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', answer: ['O-O-O'], hint: 'Drag the king from e1 to c1.' },
    { type: 'choice', goal: 'Can White castle kingside here?', fen: '4k3/8/8/2b5/8/8/8/4K2R w K - 0 1', marks: ['g1'], options: ['Yes', 'No'], correct: 1, explain: 'You can\'t castle out of check, through check or into check. The bishop guards g1.' }
  ] },
  { id: 'enpassant', title: 'En passant', sub: 'A pawn can capture a pawn that just rushed past it.', tasks: [
    { type: 'move', goal: 'Capture en passant.', tip: 'Black\'s pawn just moved two squares, past your pawn.', moves: 'e4 a6 e5 d5', answer: ['exd6'], hint: 'Take as if the pawn had moved only one square: e5 to d6.' },
    { type: 'move', goal: 'Capture en passant again.', moves: 'd4 h6 d5 e5', answer: ['dxe6'] },
    { type: 'choice', goal: 'Can you still capture en passant now?', moves: 'e4 a6 e5 d5 Nf3 Nc6', options: ['Yes', 'No'], correct: 1, explain: 'Only on the very next move. Wait one move and the chance is gone.' }
  ] },
  { id: 'draws', title: 'Draws', sub: 'Not every game has a winner.', tasks: [
    { type: 'choice', goal: 'Black to move. Is it checkmate?', fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', options: ['Checkmate', 'Stalemate: a draw'], correct: 1, verify: 'stalemate', explain: 'Black is not in check but has no legal move. That is stalemate, and it is a draw.' },
    { type: 'move', goal: 'Checkmate, but don\'t stalemate!', fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', answer: ['Qf8'], after: 'mate', hint: 'Give check on the back rank. Moves like Qf7 leave Black no moves: stalemate.' },
    { type: 'choice', goal: 'Kings only. Can anyone win?', fen: '8/8/4k3/8/8/3K4/8/8 w - - 0 1', options: ['Yes', 'No'], correct: 1, explain: 'King against king can never checkmate, so it is a draw. So is king and one knight, or king and one bishop.' },
    { type: 'choice', goal: 'Same position three times is…', moves: '', options: ['A win for White', 'A draw'], correct: 1, explain: 'If the same position comes up three times, either player can claim a draw.' }
  ] },
  { id: 'opening', title: 'How to start a game', sub: 'Centre, develop, castle.', tasks: [
    { type: 'move', goal: 'Take the centre with a pawn.', tip: 'Pawns in the middle give your pieces room.', moves: '', answer: ['e4', 'd4'], hint: 'Push the e-pawn or the d-pawn two squares.' },
    { type: 'move', goal: 'Bring a knight toward the centre.', moves: 'e4 e5', answer: ['Nf3', 'Nc3'] },
    { type: 'move', goal: 'Develop your bishop.', moves: 'e4 e5 Nf3 Nc6', answer: ['Bc4', 'Bb5', 'Be2'] },
    { type: 'move', goal: 'Castle to keep your king safe.', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5', answer: ['O-O'] },
    { type: 'choice', goal: 'Bring the queen out early?', moves: 'e4 e5', options: ['Good idea', 'Usually not'], correct: 1, explain: 'An early queen gets chased by smaller pieces, and you lose time.' }
  ] }
];

function uciPlay(c, u) { return c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); }
// puzzle tasks: t.fen is before the opponent's move t.pre; t.line is the rest of the solution (player first)
function basicsFen(t) {
  if (t.fen && t.pre) { var c0 = new Chess(t.fen); uciPlay(c0, t.pre); return c0.fen(); }
  if (t.fen) return t.fen;
  if (t.type === 'tap') return '8/8/8/8/8/8/8/8 w - - 0 1';
  var c = new Chess();
  (t.moves || '').split(' ').filter(Boolean).forEach(function (m) { c.move(m); });
  return c.fen();
}
function basicsById(id) { return learnAll().filter(function (l) { return l.id === id; })[0]; }
function basicsData() { return data.basics || (data.basics = {}); }
function basicsStars(id) { var x = basicsData()[id]; return x && x.stars ? x.stars : 0; }
function basicsDone() { return BASICS.filter(function (l) { return basicsStars(l.id) > 0; }).length; }
function basicsNext() { return BASICS.filter(function (l) { return !basicsStars(l.id); })[0] || null; }
function starsText(n) { return '<span class="bstars" aria-label="' + n + ' of 3 stars">' + '★★★'.slice(0, n) + '<i>' + '★★★'.slice(n) + '</i></span>'; }
function basicsCard(l) {
  var C = learnCourseOf(l), i = C ? C.lessons.indexOf(l) : 0, s = basicsStars(l.id), t0 = l.tasks[0];
  var tt = l.tasks.filter(function (x) { return x.pre || x.fen || x.type === 'stars'; })[0] || (t0.type === 'tap' ? l.tasks[l.tasks.length - 1] : t0);
  var fen = Chess ? basicsFen(tt) : '';
  return '<button type="button" class="gcard" data-g="basics" data-id="' + l.id + '">' +
    (Chess ? '<span class="gmini mini">' + miniBoard(fen, tt.type === 'move' && fen.split(' ')[1] === 'b' ? 'black' : 'white') + '</span>' : '') +
    '<span class="gtext"><span class="gtitle">' + (i + 1) + '. ' + esc(l.title) + '</span><span class="gsub">' + esc(l.sub) + '</span>' +
    '<span class="gmeta">' + starsText(s) + '<span class="go">' + (s ? 'Replay' : 'Start') + '</span></span></span></button>';
}

// returns a list of problems; also logged to the console
function checkBasics() {
  var errs = [], seen = {};
  learnAll().forEach(function (l) {
    if (seen[l.id]) errs.push('duplicate lesson id ' + l.id);
    if (!l.tasks.length) errs.push(l.id + ': no tasks');
    seen[l.id] = 1;
    l.tasks.forEach(function (t, i) {
      var w = l.id + ' task ' + i, c = new Chess();
      if (t.goal.replace(/[.?!…]/g, '').split(/\s+/).length > 8) errs.push(w + ': goal over 8 words');
      if (t.type === 'tap') { if (!/^[a-h][1-8]$/.test(t.square)) errs.push(w + ': bad square'); return; }
      if (t.fen && !c.load(t.fen)) { errs.push(w + ': bad fen'); return; }
      if (t.line) {
        if (!uciPlay(c, t.pre)) { errs.push(w + ': illegal pre ' + t.pre); return; }
        for (var j = 0; j < t.line.length; j++) if (!uciPlay(c, t.line[j])) { errs.push(w + ': illegal ' + t.line[j]); return; }
        if (!t.line.length || t.line.length % 2 === 0) errs.push(w + ': line must end with the player\'s move');
        return;
      }
      if (!t.fen && t.moves) { var mv = t.moves.split(' '); for (var k = 0; k < mv.length; k++) if (!c.move(mv[k])) { errs.push(w + ': illegal ' + mv[k]); return; } }
      if (t.type === 'move') t.answer.forEach(function (a) {
        var m = c.move(a);
        if (!m) { errs.push(w + ': answer ' + a + ' is illegal'); return; }
        if (t.after === 'mate' && !c.in_checkmate()) errs.push(w + ': ' + a + ' is not mate');
        c.undo();
      });
      if (t.type === 'choice') {
        if (!(t.correct >= 0 && t.correct < t.options.length)) errs.push(w + ': bad correct index');
        if (t.verify === 'stalemate' && !c.in_stalemate()) errs.push(w + ': not stalemate');
      }
      if (t.type === 'stars') {
        var p = c.get(t.piece);
        if (!p || p.color !== 'w') { errs.push(w + ': no white piece on ' + t.piece); return; }
        // every star reachable by this piece alone (white to move each time), and par is achievable
        var reach = {}, q = [[t.fen, t.piece, 0]], best = {};
        reach[t.piece] = 0;
        while (q.length) {
          var x = q.shift(), cc = new Chess(x[0]);
          cc.moves({ square: x[1], verbose: true }).forEach(function (m) {
            if (reach[m.to] != null) return;
            reach[m.to] = x[2] + 1;
            cc.move(m); var f = cc.fen().split(' '); f[1] = 'w'; f[3] = '-'; cc.undo();
            q.push([f.join(' '), m.to, x[2] + 1]);
          });
        }
        t.stars.forEach(function (s) { if (reach[s] == null) errs.push(w + ': star ' + s + ' unreachable'); else best[s] = reach[s]; });
        if (t.stars.length === 1 && best[t.stars[0]] > t.par) errs.push(w + ': par ' + t.par + ' too low');
        if (t.par < t.stars.length) errs.push(w + ': par below star count');
      }
    });
  });
  errs.forEach(function (e) { console.error('Basics check: ' + e); });
  return errs;
}

/* ---------- the lesson player ---------- */
var B = null;
// stars tasks: only the lesson's piece can be picked up (the kings are only there because chess.js needs them)
var basicsCtl = {
  st: function () { return B; },
  can: function () { var t = B && bTask(); return !!(t && !B.solved && !B.over && !B.wait && (t.type === 'stars' || t.type === 'move')); },
  chess: function () {
    var c = B.chess, t = bTask();
    if (t.type !== 'stars') return c;
    return { turn: function () { return c.turn(); }, moves: function (o) { return c.moves(o); }, get: function (sq) { return sq === B.pieceSq ? c.get(sq) : null; } };
  },
  attempt: function (f, to) { basicsAttempt(f, to); },
  render: function () { renderBasics(); }
};
function bTask() { return B.L.tasks[B.ti]; }
function ensureBBoard() {
  var b = $id('bBoard');
  if (b.children.length) return;
  buildBoard(b, function (sq, ev) {
    if (B && !B.over && bTask().type === 'tap') { basicsTap(sq); return; }
    if (!ev || ev.detail === 0) tapOn(basicsCtl, sq);
  });
  wireDrag(b, basicsCtl);
  $id('bPanel').addEventListener('click', onBasicsClick);
  $id('bExit').addEventListener('click', function () { go('#/school'); });
  document.addEventListener('keydown', function (e) {
    if (currentTab !== 'basics' || e.key !== 'Enter' || enterIsForControl(e)) return;
    var nb = document.querySelector('#bPanel [data-b="next"]');
    if (nb && !nb.disabled) { e.preventDefault(); nb.click(); }
  });
}
function openBasics(id) {
  var L = basicsById(id) || BASICS[0];
  if (B) clearTimeout(B.timer);
  if (!Chess) { $id('bPanel').innerHTML = '<div class="msg">Loading the chess rules…</div>'; return; }
  ensureBBoard();
  if (B && B.L === L && !B.over) { renderBasics(); return; } // coming back: carry on
  B = { L: L, ti: 0, mistakes: 0, over: false };
  bLoadTask();
}
function bLoadTask() {
  var t = bTask();
  clearTimeout(B.timer);
  B.chess = new Chess(t.pre ? t.fen : basicsFen(t));
  B.last = t.pre ? uciPlay(B.chess, t.pre) : null;
  B.orient = t.type === 'move' && B.chess.turn() === 'b' ? 'black' : 'white';
  B.lp = 0; B.wait = false;
  B.sel = null; B.dots = []; B.wrongSq = []; B.hint = []; B.solved = false; B.fails = 0; B.hinted = false; B.status = ''; B.cls = '';
  B.opts = t.type === 'choice' ? shuffleIdx(t.options.length) : null; // a fixed order lets you pass by pattern
  B.left = t.stars ? t.stars.slice() : []; B.pieceSq = t.piece || null; B.moves = 0; B.picked = null; B.wrong = [];
  renderBasics();
}
function bMiss(msg) {
  var r = bTask().row;
  if (r && !B.fails) missAdd('p-' + r[0], r, 6e5); // comes back under Your mistakes; saved with the lesson
  B.mistakes++; B.fails++;
  sfx('wrong');
  B.status = msg; B.cls = 'bad';
  if (B.fails >= 2) bShowHint();
}
function bShowHint() {
  var t = bTask(), more = B.hinted || B.fails >= 3; // second hint: also show where it goes, so nobody gets stuck
  B.hinted = true;
  if (t.type === 'move' && t.line) { var u = t.line[B.lp]; B.hint = more ? [u.slice(0, 2), u.slice(2, 4)] : [u.slice(0, 2)]; B.status += more ? ' Hint: move the highlighted piece to ' + u.slice(2, 4) + '.' : ' Hint: move the highlighted piece.'; }
  else if (t.type === 'move') {
    var m = B.chess.move(t.answer[0]); if (m) { B.chess.undo(); B.hint = more ? [m.from, m.to] : [m.from]; }
    B.status += ' Hint: ' + (more && m ? 'play ' + m.san + '.' : t.hint || 'try the highlighted piece.');
  } else if (t.type === 'stars') { B.hint = [B.pieceSq]; B.status += ' Hint: tap your piece to see every square it can reach.'; }
  else if (t.type === 'tap') { B.hint = []; B.status += ' Hint: find column ' + t.square[0] + ' along the bottom, then row ' + t.square[1] + ' up the side.'; }
}
function basicsTap(sq) {
  var t = bTask();
  if (B.solved) return;
  if (sq === t.square) { B.solved = true; B.wrongSq = []; B.marks = [sq]; B.status = 'Yes, that is ' + sq + '.'; B.cls = 'ok'; sfx('move'); }
  else { B.wrongSq = [sq]; bMiss('That is ' + sq + '. Find ' + t.square + '.'); }
  renderBasics();
}
var WRONG_PROMO = 'Right move, but the pawn should become a different piece. Try again.'; // also used by tactics.js
function basicsAttempt(from, to) {
  var me = B, at = B.chess.fen();
  askPromo(B.chess, from, to, function (piece) {
    if (B !== me || B.solved || B.chess.fen() !== at) return;
    if (piece) basicsAttemptAs(from, to, piece); else { B.sel = null; B.dots = []; renderBasics(); }
  });
}
function basicsAttemptAs(from, to, piece) {
  var t = bTask(), c = B.chess;
  B.sel = null; B.dots = [];
  var m = c.move({ from: from, to: to, promotion: piece });
  if (!m) { renderBasics(); return; }
  if (t.type === 'stars') {
    B.moves++; B.pieceSq = m.to; B.last = m;
    var i = B.left.indexOf(m.to);
    if (i >= 0) { B.left.splice(i, 1); sfx('capture'); } else sfxMove(m.san);
    var f = c.fen().split(' '); f[1] = 'w'; f[3] = '-'; c.load(f.join(' ')); // the player keeps the move
    if (!B.left.length) {
      var over = Math.max(0, B.moves - t.par);
      B.mistakes += over; B.solved = true; B.cls = 'ok';
      B.status = over ? 'All stars! ' + over + ' move' + (over > 1 ? 's' : '') + ' more than needed.' : 'All stars, in the fewest moves!';
    } else { B.status = B.left.length + ' to go.'; B.cls = ''; }
    renderBasics();
    return;
  }
  if (t.line) { basicsLine(m, from, to); return; }
  var ok = sanIn(m.san, t.answer) || (t.after === 'mate' && c.in_checkmate());
  if (!ok) {
    var stale = c.in_stalemate();
    c.undo();
    B.wrongSq = [from, to];
    bMiss(stale ? 'Stalemate! Black has no moves but isn\'t in check: a draw.' : m.promotion && t.answer.some(function (a) { return a.split('=')[0] === m.san.split('=')[0]; }) ? WRONG_PROMO : 'Not that one. Try again.');
    renderBasics();
    return;
  }
  $id('bBoard').anim = m;
  sfxMove(m.san);
  B.last = m; B.wrongSq = []; B.hint = []; B.solved = true; B.cls = 'ok';
  B.status = c.in_checkmate() ? 'Checkmate! You win.' : t.after === 'promote' ? 'A new queen!' : ['Correct!', 'Well done!', 'Exactly!'][B.ti % 3];
  renderBasics();
}
// a puzzle task: the player's moves must follow t.line (any mate also counts); the opponent's replies play themselves
function basicsLine(m, from, to) {
  var t = bTask(), c = B.chess, want = t.line[B.lp];
  if (from + to + (m.promotion || '') !== want && !c.in_checkmate()) {
    c.undo();
    B.wrongSq = [from, to];
    bMiss(from + to === want.slice(0, 4) ? WRONG_PROMO : 'Not that one. Try again.');
    renderBasics();
    return;
  }
  B.lp++; B.last = m; B.wrongSq = []; B.hint = []; B.hinted = false; B.fails = 0;
  $id('bBoard').anim = m;
  sfxMove(m.san);
  if (B.lp >= t.line.length || c.in_checkmate()) {
    B.solved = true; B.cls = 'ok';
    B.status = c.in_checkmate() ? 'Checkmate!' : ['Correct!', 'Well done!', 'Exactly!'][B.ti % 3];
    renderBasics();
    return;
  }
  B.wait = true; B.status = 'Good. Keep going.'; B.cls = 'ok';
  renderBasics();
  var me = B;
  B.timer = setTimeout(function () {
    if (B !== me) return;
    var r = uciPlay(c, t.line[B.lp]);
    B.lp++; B.last = r; B.wait = false; B.status = 'Good. Now find the next move.';
    $id('bBoard').anim = r; sfxMove(r.san);
    renderBasics();
  }, 500);
}
function basicsChoice(i) {
  var t = bTask();
  if (B.solved) return;
  if (i === t.correct) { B.picked = i; B.solved = true; B.status = 'Correct!'; B.cls = 'ok'; sfx('move'); }
  else { B.wrong.push(i); B.mistakes++; sfx('wrong'); B.status = 'Not quite. Try again.'; B.cls = 'bad'; }
  renderBasics();
}
function basicsNextTask() {
  if (B.ti + 1 < B.L.tasks.length) { B.ti++; bLoadTask(); return; }
  var stars = B.mistakes === 0 ? 3 : B.mistakes <= 2 ? 2 : 1, prev = basicsStars(B.L.id);
  basicsData()[B.L.id] = { stars: Math.max(prev, stars), t: Date.now() };
  dayDone('next');
  histDay().lines++;
  B.over = true; B.earned = stars;
  saveData();
  sfx('done');
  celebrate();
  renderBasics();
}
function renderBasics() {
  if (!B) return;
  var t = bTask(), L = B.L, C = learnCourseOf(L), li = C.lessons.indexOf(L), nextL = C.lessons[li + 1], nextC = LEARN[LEARN.indexOf(C) + 1];
  $id('bName').textContent = (li + 1) + '. ' + L.title;
  var marks = (t.marks || []).concat(B.marks || []);
  drawBoard($id('bBoard'), B.chess, B.orient, { last: B.last, sel: B.sel, dots: B.dots, wrong: B.wrongSq, hint: B.hint, marks: B.over ? [] : marks });
  B.marks = [];
  if (!B.over) B.left.forEach(function (s) { var el = $id('bBoard').querySelector('[data-sq="' + s + '"]'); if (el) el.insertAdjacentHTML('beforeend', '<i class="star" aria-hidden="true">★</i>'); });
  var html;
  if (B.over) {
    var nx = schoolNext(), last = C.id === 'basics' && !nextL, after = nextL || (nextC && nextC.lessons[0]);
    html = '<div class="finish"><div class="medal">' + starsText(B.earned) + '</div><h2>' + esc(L.title) + ': done!</h2>' +
      '<p class="lead">' + (B.earned === 3 ? 'Perfect: no mistakes.' : B.earned === 2 ? 'Nearly perfect.' : 'Finished. Replay it any time for 3 stars.') + '</p><div class="row">' +
      (last ? '<button type="button" class="primary big" data-b="firstgame">Play your first game</button>' : '') +
      (after ? '<button type="button" class="' + (last ? '' : 'primary big') + '" data-b="lesson" data-id="' + after.id + '">' + (nextL ? 'Next: ' : 'Next course: ') + esc(nextL ? nextL.title : nextC.title) + '</button>' : '') +
      (L.theme && L.pos && L.pos.length ? '<button type="button" data-b="practice">Practice: more ' + esc(L.title.toLowerCase()) + '</button>' : '') +
      (L.drill ? '<button type="button" class="primary" data-b="drill">Now win it against the engine</button>' : '') +
      (nx && nx !== after ? '<button type="button" data-b="lesson" data-id="' + nx.id + '">Unfinished: ' + esc(nx.title) + '</button>' : '') +
      '<button type="button" data-b="replay">Replay</button></div></div>';
  } else {
    var dots = L.tasks.map(function (x, i) { return '<i class="' + (i < B.ti ? 'past' : i === B.ti ? 'now' : '') + '"></i>'; }).join('');
    html = '<div class="gprog">' + dots + '</div><span class="kicker">' + (t.pre ? (B.orient === 'black' ? 'Black' : 'White') + ' to move · ' : '') + esc(L.sub) + '</span>' +
      '<h2 class="goal">' + esc(t.goal) + '</h2>' + (t.tip ? '<p class="lead">' + esc(t.tip) + '</p>' : '') +
      (t.type === 'stars' && !B.solved ? '<div class="gcount">Stars left: ' + B.left.length + ' · moves: ' + B.moves + ' (best ' + t.par + ')</div>' : '');
    if (t.type === 'choice') html += '<div class="opts">' + B.opts.map(function (i) {
      var o = t.options[i];
      var cls = B.picked === i ? ' right' : B.wrong.indexOf(i) >= 0 ? ' wrongo' : '';
      return '<button type="button" class="opt' + cls + '" data-b="opt" data-i="' + i + '"' + (B.solved ? ' disabled' : '') + '>' + esc(o) + '</button>';
    }).join('') + '</div>';
    if (B.status) html += '<div class="gstat ' + B.cls + '">' + esc(B.status) + '</div>';
    if (B.solved && t.explain) html += '<p class="lead good">' + esc(t.explain) + '</p>';
    html += '<div class="gfoot">' +
      (t.type === 'stars' && !B.solved && B.moves ? '<button type="button" class="ghost" data-b="retry">↺ Start over</button>' : '') +
      (!B.solved && t.type !== 'choice' ? '<button type="button" data-b="hint">Hint</button>' : '') +
      '<button type="button" class="primary" data-b="next"' + (B.solved ? '' : ' disabled') + '>' + (B.ti + 1 < L.tasks.length ? 'Next ▶' : 'Finish') + '</button></div>';
  }
  setPanel($id('bPanel'), html);
  say(B.over ? L.title + ': done!' : B.status || t.goal);
}
function onBasicsClick(e) {
  var b = e.target.closest('button');
  if (!b || !B) return;
  var a = b.dataset.b;
  if (a === 'next') basicsNextTask();
  else if (a === 'opt') basicsChoice(+b.dataset.i);
  else if (a === 'hint') { B.fails = Math.max(B.fails, 1); B.status = ''; bShowHint(); B.cls = ''; renderBasics(); }
  else if (a === 'retry') { var keep = B.mistakes; bLoadTask(); B.mistakes = keep; renderBasics(); }
  else if (a === 'lesson') go('#/basics/' + b.dataset.id);
  else if (a === 'replay') { var id = B.L.id; B = null; openBasics(id); }
  else if (a === 'courses') go('#/courses');
  else if (a === 'drill') drillStart(B.L.id);
  else if (a === 'practice') go('#/tactics/t-' + B.L.theme);
  else if (a === 'firstgame') { var c = botCfg(); c.level = 1; c.mode = 'any'; c.colour = 'white'; lsSet('openingTrainer.bot', JSON.stringify(c)); botStart(); }
}
