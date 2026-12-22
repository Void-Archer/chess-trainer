/* The Learn tab (#/school): a path of courses from the rules to about 1300.
   Course 1 is BASICS (basics.js). The rest are built here: each lesson has a concept question or two, then real positions
   from the Lichess puzzle database (CC0, learnpos.js: LEARN_POS[theme] = [[id, fen, uciMoves, rating, goal], ...]),
   then "Practice" opens endless puzzles on the same theme (puzzles/learn.json, see tactics.js). The lesson player is in basics.js. */
// hand-picked positions that show the idea better than the generated ones (same source and format); a string in pos points here
var LEARN_EXTRA = {
  '003o0': ["003o0", "r1bqk2r/pp1nbppp/3p4/1B1p4/3P1B2/8/PPP2PPP/R2QK1NR w KQkq - 2 9", "g1f3 d8a5 d1d2 a5b5", 1026, ""],
  '004nd': ["004nd", "3q2k1/2r5/pp3p1Q/2b1n3/P3N3/2P5/1P4PP/R6K b - - 0 24", "c7d7 e4f6 d8f6 h6f6", 898, ""],
  '008tL': ["008tL", "8/7k/pR5p/3p4/5r2/2P1p2P/P5P1/6K1 w - - 0 40", "b6a6 e3e2 a6e6 f4f1", 1041, ""],
  '00GuD': ["00GuD", "1n5k/4r1p1/p2q1rPp/1ppB4/8/3P4/PPP1RPQ1/2K4R b - - 4 25", "e7e2 h1h6 g7h6 g6g7 h8h7 g7g8q", 1109, "m3"],
  '00PZo': ["00PZo", "7r/8/3b4/3p4/5PR1/2kN4/4KP2/8 w - - 1 67", "f4f5 h8e8 e2f3 c3d3", 1143, ""],
  '00Sz9': ["00Sz9", "1r4k1/p4ppp/4p3/p5n1/4P3/1P1N1PPq/QB3b1P/R5K1 w - - 0 30", "d3f2 g5f3 g1h1 h3h2", 1005, "m2"],
  '00aCb': ["00aCb", "r2q1rk1/pp2bpp1/2p1b2p/3nP3/3PN3/1P1Q3P/P4BP1/1BR2RK1 b - - 4 25", "d5f4 e4f6 g7f6 d3h7", 1179, "m2"],
  '00vjg': ["00vjg", "2r3k1/5ppp/p3nb2/2Bq4/1Q6/P6P/2R2PP1/2R3K1 w - - 3 30", "c5e3 c8c2 c1c2 d5d1 g1h2 d1c2", 1092, ""],
  '00yIS': ["00yIS", "3r3k/p5p1/5q1p/8/P1b5/4Q1RP/6BK/8 b - - 6 42", "d8d3 e3e8 c4g8 g3d3", 1050, ""],
  '0109N': ["0109N", "r2qkbnr/1p2pppp/p1n5/4N3/2BP2b1/8/PP3PPP/RNBQ1RK1 b kq - 3 8", "g4d1 c4f7", 1214, "m1"],
  '01OYe': ["01OYe", "3Q4/p5k1/1p2p1pn/1P1p1p1R/3P1P2/qN2r3/P1r3PP/R5K1 w - - 2 40", "d8d7 h6f7 h5h7 g7h7", 1098, ""],
  '01c3W': ["01c3W", "3r1rk1/ppp1qp1p/6p1/8/4p1b1/3BP3/PPP2RPP/RN3QK1 w - - 0 17", "d3c4 d8d1 f1d1 g4d1", 1144, ""],
  '01xk5': ["01xk5", "r3k2r/pp1n1pp1/4p3/3pPnPp/2pP1Q1P/2B2N2/qPPK1P2/3R3R b kq - 5 19", "g7g6 d1a1 a2a1 h1a1", 1164, ""],
  '02KOG': ["02KOG", "r7/pp5p/7k/2N1B1p1/2B4n/P6P/1PP3r1/3RR1K1 w - - 2 32", "g1f1 a8f8 c4f7 f8f7 e5f4 f7f4", 958, "m3"],
  '02tM3': ["02tM3", "6k1/5p2/5P2/K5p1/P7/8/8/8 w - - 0 56", "a5b6 g5g4 b6c5 g4g3 c5d4 g3g2", 546, ""],
  '034yb': ["034yb", "3r1r1k/p1p2p1P/4p1p1/4P3/2n4Q/P3BK2/q5P1/nR6 b - - 2 26", "c4e3 h4f6 h8h7 b1h1 h7g8 h1h8", 1185, "m3"],
  '03mv2': ["03mv2", "8/8/6p1/8/5KPk/8/8/8 b - - 5 80", "g6g5 f4f5 h4h3 f5g5", 771, ""],
  '05mhB': ["05mhB", "6k1/2B1bp2/4pn1p/p1p3p1/P1P5/1P3RNP/5PPK/3r4 b - - 1 34", "e7d8 c7d8 d1d8 f3f6", 926, ""],
  '06Eew': ["06Eew", "6k1/1p4r1/p1p2P1p/3pr1qP/1P3RP1/P3p2Q/8/5R1K b - - 0 37", "g7f7 f4f5 e3e2 f5g5", 1009, ""],
  '09FRI': ["09FRI", "r4rk1/pp1bqppp/2p2n2/6B1/8/2PQ2P1/P3PPBP/R2R2K1 b - - 1 13", "h7h6 g5f6 e7f6 d3d7", 1094, ""],
  '0iWJY': ["0iWJY", "2kr3r/p3bppp/2p1bn2/3p4/3N1B2/3B4/PPP2PPP/2KR3R b - - 5 14", "e6d7 d3a6", 773, "m1"]
};
var LEARN_DEFS = [
  { id: 'safety', title: 'Keep your pieces safe', sub: 'Stop losing pieces, and take the ones they leave.', elo: 600, practice: 2, lessons: [
    { id: 's-free', title: 'Free pieces', sub: 'Take what nobody defends.', theme: 'hangingPiece', pos: [0, 1], goal: 'Take the free piece.',
      tip: 'A piece is free when you can take it and nothing takes back.',
      q: [{ goal: 'Before every move, ask what?', options: ['What does my opponent threaten?', 'Which of my pieces can attack?'], correct: 0, explain: 'Many beginner games are lost by missing a simple threat. Look before you move.' }],
      why: 'Always check for free pieces: yours and theirs.' },
    { id: 's-count', title: 'Attackers and defenders', sub: 'Count before you capture.', theme: 'hangingPiece', pos: ['004nd', 3], goal: 'Count, then win the piece.',
      tip: 'Count attackers and defenders, then check the values. Take with your cheapest piece first.',
      q: [{ goal: 'Two attackers, one defender: always take?', options: ['Yes', 'Only if the values work'], correct: 1, explain: 'Rook takes pawn, pawn takes rook, queen takes pawn: you gave 5 and won 2.' },
          { goal: 'Attacked once, defended once by a pawn?', options: ['Usually safe', 'Lost'], correct: 0, explain: 'If they take, the pawn takes back. But if the attacker is worth less than your piece, move it.' }],
      why: 'Count attackers and defenders every time.' },
    { id: 's-trade', title: 'Good and bad trades', sub: 'Know what each trade is worth.', theme: 'hangingPiece', pos: [],
      tip: 'Pawn 1, knight 3, bishop 3, rook 5, queen 9.',
      q: [{ goal: 'Your bishop for their knight?', options: ['Fair trade', 'You lose a lot'], correct: 0, explain: 'Bishop and knight are both worth about 3.' },
          { goal: 'Your rook for their bishop?', options: ['Good trade', 'Bad trade'], correct: 1, explain: 'A rook (5) for a bishop (3): you lose about two pawns of value.' },
          { goal: 'Their two minor pieces for your rook?', options: ['Usually good', 'Usually bad'], correct: 0, explain: 'You get about 6 and give 5: usually good for you.' },
          { goal: 'Your queen for their rook?', options: ['Fair trade', 'Bad trade'], correct: 1, explain: 'The queen is worth 9: never give it for a rook unless it wins the game.' }],
      why: '' },
    { id: 's-trapped', title: 'Trapped pieces', sub: 'A piece with no safe square can be won.', theme: 'trappedPiece', pos: [0, 1, 2], goal: 'Win the trapped piece.',
      tip: 'Look for an enemy piece whose escape squares are all covered.',
      q: [{ goal: 'Which piece gets trapped most?', options: ['A bishop deep in enemy land', 'A knight in the centre'], correct: 0, explain: 'Pieces that go too deep (like a bishop grabbing a pawn on a7 or h7) often have no way back.' }],
      why: 'Before grabbing a pawn deep in their camp, check your way back.' },
    { id: 's-defend', title: 'Defend your pieces', sub: 'Find the one move that saves you.', theme: 'defensiveMove', pos: [0, 1, '01OYe'], goal: 'Find the move that saves you.',
      tip: 'Take the attacker, move away, defend, or block.',
      q: [{ goal: 'A knight attacks your rook. What cannot help?', options: ['Taking the knight', 'Blocking the attack', 'Moving the rook'], correct: 1, explain: 'Knights jump, so you can\'t block them. Take the knight or move. Defending isn\'t enough: a rook is worth more.' }],
      why: 'When attacked, list every way out before choosing.' },
    { id: 's-check', title: 'The blunder check', sub: 'Three questions before every move.', theme: 'hangingPiece', pos: [],
      tip: 'Checks, captures, threats: for both sides.',
      q: [{ goal: 'What is White threatening?', moves: 'e4 e5 Qh5 Nc6 Bc4', options: ['Qxf7, checkmate', 'Qxh7, winning a pawn', 'Nothing yet'], correct: 0, explain: 'The queen and bishop both aim at f7, and only the king guards it.' },
          { goal: 'What did ...a6 just threaten?', moves: 'e4 e5 Nf3 Nc6 Bb5 a6', options: ['To take the bishop', 'To castle', 'To trade queens'], correct: 0, explain: 'The pawn on a6 attacks the bishop on b5. Move it or trade it.' },
          { goal: 'White to move: which move is a blunder?', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5', options: ['Nxe5', 'Nc3', 'd3'], correct: 0, explain: 'The c6 knight guards e5: Nxe5 Nxe5 gives a knight for a pawn.' },
          { goal: 'What should you look at first?', options: ['Checks, captures and threats', 'Which piece to develop'], correct: 0, explain: 'Forcing moves come first. They decide most games.' },
          { goal: 'You chose a move. Now what?', options: ['Check what it leaves undefended', 'Plan the move after it'], correct: 0, explain: 'Before you let go, ask: what can they take or attack after this move?' },
          { goal: 'Their last move: what to ask?', options: ['Why did they play it?', 'Can I continue my plan?'], correct: 0, explain: 'Every move does something. Find their threat before you make yours.' }],
      why: '' },
    { id: 's-threat', title: 'Spot the threat', sub: 'What does their last move want?', tip: 'After every move they make, ask: what would they play if I passed?',
      tasks: [
        { type: 'choice', goal: 'White played Ng5. What is the threat?', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', options: ['Nxf7, hitting queen and rook', 'Nxh7, winning a pawn', 'No threat'], correct: 0, explain: 'The knight and the c4 bishop both hit f7, and only the king guards it.' },
        { type: 'move', goal: 'Block the bishop with a pawn.', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', answer: ['d5'], hint: 'Put a pawn between c4 and f7.', explain: 'd5 shuts the bishop\'s line to f7 and attacks it too.' },
        { type: 'choice', goal: 'White played Qf3. What is the threat?', moves: 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3', options: ['Qxa8, taking the rook', 'Qxf7, checkmate', 'No threat'], correct: 0, explain: 'The long diagonal is open, and nothing guards the a8 rook.' },
        { type: 'choice', goal: 'Black played ...h6. What does it threaten?', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6', options: ['To win a knight', 'Nothing, it stops Ng5'], correct: 1, explain: 'Not every move is a threat. Check, then go on with your plan.' }
      ] }
  ] },
  { id: 'mates', title: 'Checkmate patterns', sub: 'The mates that win most games.', elo: 800, practice: 3, lessons: [
    { id: 'm-one', title: 'Mate in one', sub: 'Spot the finishing blow.', theme: 'mateIn1', pos: [0, 1, 2], tip: 'Look at every check. One of them may be mate.',
      q: [{ goal: 'Checkmate means the king is…', options: ['In check with no escape', 'Just in check'], correct: 0, explain: 'Check plus no way out: no escape square, no block, no capture.' }],
      why: 'Always look at every check first.' },
    { id: 'm-back', title: 'Back-rank mate', sub: 'A king stuck behind its own pawns.', theme: 'backRankMate', pos: [0, 1, 2], tip: 'A rook or queen on the back rank, the king boxed in by pawns.',
      q: [{ goal: 'How do you avoid back-rank mates?', options: ['Give your king a square', 'Move all three pawns forward'], correct: 0, explain: 'A pawn move like h3 (h6 for Black) gives the king air.' }],
      why: 'Check whether their king has an escape square.' },
    { id: 'm-smother', title: 'Smothered mate', sub: 'A knight mates a king trapped by its own pieces.', theme: 'smotheredMate', pos: [0, 1, 2], tip: 'The king is surrounded by its own pieces. Only a knight can reach it.',
      q: [{ goal: 'Which piece gives smothered mate?', options: ['A knight', 'A rook'], correct: 0, explain: 'Knights jump, so blocking pieces don\'t stop them.' }],
      why: 'Crowded kings are open to knight checks.' },
    { id: 'm-anastasia', title: 'Anastasia\'s mate', sub: 'Knight and rook against a king on the edge.', theme: 'anastasiaMate', pos: [0, 1, 2], tip: 'A knight covers the escape squares. A rook or queen checks along the edge.',
      q: [{ goal: 'Where is the king in this pattern?', options: ['On the edge', 'In the middle'], correct: 0, explain: 'Kings on the edge have fewer squares, so fewer pieces are needed.' }],
      why: 'Knight takes the escape squares, the heavy piece checks.' },
    { id: 'm-arabian', title: 'Arabian mate', sub: 'Rook and knight in the corner.', theme: 'arabianMate', pos: [0, 1, 2], tip: 'The knight guards the rook and the escape square.',
      q: [{ goal: 'Where does the Arabian mate happen?', options: ['In a corner', 'On the centre'], correct: 0, explain: 'A cornered king has only three squares. A rook and knight can cover them all.' }],
      why: 'Corner kings fall to rook plus knight.' },
    { id: 'm-hook', title: 'Hook mate', sub: 'Rook, knight and pawn work together.', theme: 'hookMate', pos: [0, 1, 2], tip: 'A pawn protects the knight, the knight protects the rook.',
      q: [{ goal: 'In a hook mate, who guards the rook?', options: ['The knight', 'The king'], correct: 0, explain: 'A chain: pawn defends knight, knight defends rook.' }],
      why: 'Chains of defended pieces close the net.' },
    { id: 'm-boden', title: 'Boden\'s mate', sub: 'Two bishops on crossing diagonals.', theme: 'bodenMate', pos: ['0iWJY', 1, 2], tip: 'Two bishops criss-cross around a king hemmed in by its own pieces.',
      q: [{ goal: 'Which pieces give Boden\'s mate?', options: ['Two bishops', 'Two knights'], correct: 0, explain: 'The bishops cover crossing diagonals, often after a sacrifice opens the way.' }],
      why: 'Long diagonals at a castled king are dangerous.' },
    { id: 'm-dovetail', title: 'Dovetail mate', sub: 'A queen next to the king, its own pieces in the way.', theme: 'dovetailMate', pos: [0, 1, 2], tip: 'The queen touches the king, defended. The king\'s pieces block its escape.',
      q: [{ goal: 'What blocks the king in a dovetail?', options: ['Its own pieces', 'The board edge only'], correct: 0, explain: 'The king\'s own pieces stand on its escape squares.' }],
      why: 'A defended queen next to a blocked-in king can be mate.' },
    { id: 'm-two', title: 'Mate in two', sub: 'One move to set it up, one to finish.', theme: 'mateIn2', pos: [0, 1, 2], tip: 'Start with checks. Forcing moves leave them few choices.',
      q: [{ goal: 'Best first move to look at?', options: ['Checks', 'Quiet pawn moves'], correct: 0, explain: 'Checks force a reply, so you can calculate them.' }],
      why: 'Forcing moves let you see two moves ahead.' }
  ] },
  { id: 'tactics', title: 'Tactics', sub: 'Tricks that win material.', elo: 1000, practice: 4, lessons: [
    { id: 't-fork', title: 'Forks', sub: 'One piece attacks two.', theme: 'fork', pos: [0, 1, 2], goal: 'Find the fork.', tip: 'Look for a square that attacks two pieces at once.',
      q: [{ goal: 'Which fork can their queen not hit back?', options: ['A bishop fork', 'A knight fork'], correct: 1, explain: 'A queen that is a knight\'s jump away can never take that knight. She can take a forking bishop or rook if nothing protects it.' }],
      why: 'Unprotected pieces and the king are fork targets.' },
    { id: 't-pin', title: 'Pins', sub: 'A piece can\'t move without exposing a bigger one.', theme: 'pin', pos: [0, '01c3W', 2], goal: 'Use the pin.', tip: 'Line up your bishop, rook or queen with two of their pieces.',
      q: [{ goal: 'A rook pinned by a rook can…', options: ['Move only along the pin line', 'Never move', 'Move anywhere'], correct: 0, explain: 'It may slide between the attacker and its king, or take the attacker. Leaving the line is illegal. A pinned knight can never move.' }],
      why: 'Attack a pinned piece again: it can\'t run.' },
    { id: 't-skewer', title: 'Skewers', sub: 'Attack the big piece, win the one behind.', theme: 'skewer', pos: [0, 1, 2], goal: 'Find the skewer.', tip: 'Like a pin, but the more valuable piece is in front.',
      q: [{ goal: 'In a skewer, which piece is in front?', options: ['The more valuable one', 'The less valuable one'], correct: 0, explain: 'The front piece must move, and you take the one behind.' }],
      why: 'Pieces on one line, king or queen in front: skewer.' },
    { id: 't-disc', title: 'Discovered attacks', sub: 'Move one piece, unleash another.', theme: 'discoveredAttack', pos: [0, 1, 2], goal: 'Find the discovered attack.', tip: 'Moving a piece can open a line for the piece behind it.',
      q: [{ goal: 'Why are discovered attacks strong?', options: ['Two pieces attack at once', 'They are always checks'], correct: 0, explain: 'The moving piece makes its own threat while the hidden one attacks too.' }],
      why: 'Look for your pieces lined up behind each other.' },
    { id: 't-double', title: 'Double check', sub: 'Two checks at once: the king must move.', theme: 'doubleCheck', pos: [0, 1, 2], goal: 'Give double check.', tip: 'A discovered check where the moving piece also checks.',
      q: [{ goal: 'Against double check, the king must…', options: ['Move', 'Block'], correct: 0, explain: 'You can\'t block or capture two checkers at once.' }],
      why: 'Double check is the strongest check there is.' },
    { id: 't-deflect', title: 'Deflection', sub: 'Pull a defender away from its job.', theme: 'deflection', pos: ['00PZo', '00yIS', 2], goal: 'Deflect the defender.', tip: 'Find the piece doing a key job. Force it away with a check, capture or sacrifice.',
      q: [{ goal: 'How do you deflect a defender?', options: ['Defend your own pieces', 'Force it to leave its job'], correct: 1, explain: 'A check or sacrifice it must answer pulls it away. A piece with two jobs is overloaded: the easiest target.' }],
      why: 'Ask what each defender guards.' },
    { id: 't-attract', title: 'Attraction', sub: 'Lure a piece onto a bad square.', theme: 'attraction', pos: [0, '00vjg', 2], goal: 'Lure the piece in.', tip: 'A sacrifice can drag the king or queen onto a square where it gets hit.',
      q: [{ goal: 'Attraction usually starts with…', options: ['A sacrifice', 'A retreat'], correct: 0, explain: 'You give something to pull their piece where you want it.' }],
      why: 'Sometimes giving a piece wins more.' },
    { id: 't-remove', title: 'Remove the defender', sub: 'Take the guard, then take what it guarded.', theme: 'capturingDefender', pos: ['09FRI', '05mhB', 2], goal: 'Remove the defender.', tip: 'Capture the piece that defends your real target.',
      q: [{ goal: 'Their knight guards a bishop you attack. Then?', options: ['Attack something else', 'Look at taking the knight'], correct: 1, explain: 'If they take back, the bishop has lost its guard and you can win it.' }],
      why: 'Find what holds their position together, then take it.' },
    { id: 't-xray', title: 'X-ray attacks', sub: 'Attack through another piece.', theme: 'xRayAttack', pos: [0, 1, 2], goal: 'Find the x-ray.', tip: 'Your rook or bishop can defend or attack through a piece in the way.',
      q: [{ goal: 'An x-ray works through…', options: ['A piece in the line', 'Empty squares only'], correct: 0, explain: 'When the piece in between moves or is taken, the line comes alive.' }],
      why: 'Look through the first piece: what stands behind it?' }
  ] },
  { id: 'openings', title: 'Opening principles', sub: 'Start every game well, whatever you play.', elo: 1100, practice: 5, lessons: [
    { id: 'o-centre', title: 'Take the centre', sub: 'Pawns on e4, d4, e5 or d5.', tip: 'Centre pawns give your pieces room and space.',
      tasks: [
        { type: 'move', goal: 'Take the centre with a pawn.', moves: '', answer: ['e4', 'd4'] },
        { type: 'move', goal: 'Fight for the centre with a pawn.', moves: 'e4', answer: ['e5', 'd5', 'c5', 'e6', 'c6'] },
        { type: 'choice', goal: 'Why control the centre?', moves: 'e4 e5', options: ['Pieces reach both sides from there', 'Edge squares are safer'], correct: 0, explain: 'From the centre, pieces reach both sides of the board.' }
      ] },
    { id: 'o-develop', title: 'Develop your pieces', sub: 'Knights and bishops out early.', tip: 'Knights before bishops, toward the centre.',
      tasks: [
        { type: 'move', goal: 'Bring a knight toward the centre.', moves: 'e4 e5', answer: ['Nf3', 'Nc3'] },
        { type: 'move', goal: 'Develop a knight.', moves: 'd4 d5 c4 e6', answer: ['Nc3', 'Nf3'] },
        { type: 'choice', goal: 'Knight on f3 or h3?', moves: 'e4 e5', options: ['f3', 'h3'], correct: 0, explain: 'From f3 a knight controls 8 squares, from h3 only 4.' }
      ] },
    { id: 'o-castle', title: 'Castle early', sub: 'King safe, rook in play.', tip: 'Castle in the first 10 moves in most games.',
      tasks: [
        { type: 'move', goal: 'Castle your king to safety.', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6', answer: ['O-O'] },
        { type: 'move', goal: 'Black: castle now.', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O', answer: ['O-O'] },
        { type: 'choice', goal: 'Why castle early?', moves: '', options: ['Safer king, active rook', 'It wins a pawn'], correct: 0, explain: 'The centre opens fast. A castled king is out of the way.' }
      ] },
    { id: 'o-queen', title: 'Don\'t rush the queen', sub: 'Early queens get chased.', tip: 'Smaller pieces attack the queen and gain time.',
      tasks: [
        { type: 'choice', goal: 'Which reply is safe here?', moves: 'e4 e5 Qh5', options: ['g6, attacking the queen', 'Nc6, guarding e5'], correct: 1, explain: 'g6 loses to Qxe5+, which hits the king and the h8 rook. Guard e5 first, then chase the queen.' },
        { type: 'move', goal: 'Stop the mate on f7.', moves: 'e4 e5 Qh5 Nc6 Bc4', answer: ['g6', 'Qe7', 'Qf6', 'Nh6'], hint: 'The queen and bishop both hit f7.' }
      ] },
    { id: 'o-twice', title: 'One move per piece', sub: 'Don\'t move a piece twice without a good reason.', tip: 'Every move should bring a new piece into the game.',
      tasks: [
        { type: 'choice', goal: 'Move the same knight again?', moves: 'e4 e5 Nf3 Nc6', options: ['Better to develop another piece', 'Yes, knights love moving'], correct: 0, explain: 'Develop, unless the piece is attacked or can win something. Here Nxe5 just loses the knight for a pawn.' },
        { type: 'move', goal: 'Develop a new piece.', moves: 'e4 e5 Nf3 Nc6', answer: ['Bc4', 'Bb5', 'Nc3', 'Be2'] },
        { type: 'choice', goal: 'Which is the better opening rule?', moves: '', options: ['Develop, castle, then attack', 'Win a pawn before developing'], correct: 0, explain: 'Attacks work when all your pieces join in.' }
      ] },
    { id: 'o-punish', title: 'Punish opening mistakes', sub: 'Win material when they slip early.', theme: 'opening', pos: ['003o0', 1, '0109N'], goal: 'Punish the mistake.',
      tip: 'In the opening, look for free pieces and weak f7 or f2 squares.',
      q: [{ goal: 'f7 is weak early because…', options: ['Only the king defends it', 'It is in the centre'], correct: 0, explain: 'At the start f7 (f2 for White) is defended only by the king.' }],
      why: 'Early mistakes are often free pieces or f7 attacks.' }
  ] },
  { id: 'endgames', title: 'Endgames', sub: 'Turn an extra piece or pawn into a win.', elo: 1200, practice: 5, lessons: [
    { id: 'e-kq', drill: { fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', goal: 'Mate with king and queen', tip: 'Use the queen to shrink the king\'s box, walk your king up, then mate at the edge. Never leave it without a move unless it is in check.' },
      title: 'King and queen mate', sub: 'Push the king to the edge, then mate.', tip: 'Use your king too. The queen alone can\'t mate.',
      tasks: [
        { type: 'move', goal: 'Checkmate in one move.', fen: '7k/1Q6/6K1/8/8/8/8/8 w - - 0 1', answer: ['Qb8', 'Qg7'], after: 'mate' },
        { type: 'move', goal: 'Checkmate in one move.', fen: '8/8/8/8/8/6Q1/5K2/7k w - - 0 1', answer: ['Qg2', 'Qh3'], after: 'mate' },
        { type: 'choice', goal: 'Black to move here: what is it?', fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', options: ['Stalemate: a draw', 'Checkmate'], correct: 0, verify: 'stalemate', explain: 'Black is not in check but has no legal move. Always leave the king a square until you mate.' }
      ] },
    { id: 'e-kr', drill: { fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', goal: 'Mate with king and rook', tip: 'Cut the king off with the rook, bring your king opposite theirs, then check to push it back a row.' },
      title: 'King and rook mate', sub: 'Box the king in, then check on the edge.', tip: 'Usually your king faces theirs, then the rook checks along the edge. In a corner, your king can stand a step to the side.',
      tasks: [
        { type: 'move', goal: 'Checkmate in one move.', fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', answer: ['Ra8'], after: 'mate' },
        { type: 'move', goal: 'Checkmate in one move.', fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1', answer: ['Rh8'], after: 'mate' },
        { type: 'choice', goal: 'Where can king and rook give mate?', moves: '', options: ['Anywhere', 'Only at the edge'], correct: 1, explain: 'Drive the king to an edge first. Your king takes its escape squares, then the rook checks along the edge.' }
      ] },
    { id: 'e-promote', title: 'Promote a pawn', sub: 'A new queen usually wins.', theme: 'promotion', pos: [0, 1, 2], goal: 'Push for a new queen.', tip: 'Clear the way, then push.',
      q: [{ goal: 'A passed pawn has…', options: ['No enemy pawns blocking its way', 'No pieces attacking it'], correct: 0, explain: 'No enemy pawn ahead or on the files beside it: push it!' }],
      why: 'Push passed pawns when it is safe; support them with king or rook.' },
    { id: 'e-oppose', title: 'The opposition', sub: 'Make the other king step aside.', tip: 'Kings face to face with one square between: the side that must move gives way.',
      tasks: [
        { type: 'move', goal: 'Take the opposition: face the black king.', fen: '8/4k3/8/3K4/8/4P3/8/8 w - - 0 1', answer: ['Ke5'], hint: 'Same file, one square between the kings.', explain: 'Now Black must step aside, and your king goes forward. Any other move only draws.' },
        { type: 'choice', goal: 'White must move. What is the result?', fen: '8/4k3/8/4K3/4P3/8/8/8 w - - 0 1', options: ['White wins', 'Draw'], correct: 1, explain: 'White has to give way, so Black holds. If it were Black\'s move, White would win.', marks: ['e5', 'e7'] },
        { type: 'move', goal: 'King first: lead your pawn.', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', answer: ['Kd6', 'Kf6'], hint: 'Step sideways, but stay on the sixth rank.', explain: 'Your king guards the squares in front of the pawn, so it will promote.' },
        { type: 'move', goal: 'Now defend: find the only draw.', fen: '8/4k3/4P3/3K4/8/8/8/8 b - - 0 1', answer: ['Ke8'], hint: 'Step straight back, so you can face the white king next.', explain: 'After Kd6 Kd8 you have the opposition, and e7+ Ke8 Ke6 is stalemate.' }
      ] },
    { id: 'e-square', title: 'The square of the pawn', sub: 'Can the king catch it? No counting.', tip: 'Draw a square from the pawn to its last rank. A king that can step inside catches the pawn.',
      tasks: [
        { type: 'choice', goal: 'Black to move. Can Black catch it?', fen: '8/8/8/5k2/P7/8/8/7K b - - 0 1', options: ['Yes', 'No'], correct: 0, explain: 'The square is a4, e4, e8, a8. The king steps onto the e-file and is inside.', marks: ['a4', 'e4', 'e8', 'a8'] },
        { type: 'move', goal: 'Step into the square.', fen: '8/8/8/5k2/P7/8/8/7K b - - 0 1', answer: ['Ke4', 'Ke5', 'Ke6'], hint: 'The square\'s edge is the e-file.', explain: 'Inside the square, the king reaches the pawn in time.' },
        { type: 'choice', goal: 'White to move. Can Black catch it?', fen: '8/8/8/5k2/P7/8/8/7K w - - 0 1', options: ['Yes', 'No'], correct: 1, explain: 'After a5 the square shrinks to a5, d5, d8, a8. The king is too far away.' },
        { type: 'move', goal: 'Win the race.', fen: '8/8/8/8/6k1/8/P7/7K w - - 0 1', answer: ['a4'], hint: 'A pawn on its first square can move two.', explain: 'a4 leaves the king outside the square. After a3 it would get inside.' }
      ] },
    { id: 'e-simplify', title: 'Trade when ahead', sub: 'Fewer pieces make your extra one count.', tip: 'Ahead: trade pieces, keep pawns.',
      tasks: [
        { type: 'move', goal: 'You are a rook ahead. Trade queens.', fen: 'r5k1/pp3ppp/2p2q2/8/8/2P2Q2/PP3PPP/3RR1K1 w - - 0 1', answer: ['Qxf6'], hint: 'Take the queen. A pawn takes back.', explain: 'After gxf6 you have two rooks against one, and Black has no attack left.' },
        { type: 'choice', goal: 'You are ahead. What should you trade?', options: ['Pieces, and keep pawns', 'Pawns, and keep pieces'], correct: 0, explain: 'You often need a pawn to make a new queen. Without pawns, one extra knight or bishop can\'t win.' },
        { type: 'choice', goal: 'White has an extra bishop. Can White win?', fen: '8/8/4k3/8/8/3BK3/8/8 w - - 0 1', options: ['Yes', 'No, it is a draw'], correct: 1, explain: 'A king and one bishop can never give checkmate. That is why you keep pawns.' },
        { type: 'move', goal: 'Trade rooks into a won pawn ending.', fen: '3rk3/8/4K3/4P3/8/8/8/3R4 w - - 0 1', answer: ['Rxd8+'], hint: 'Take the rook, then lead with your king.', explain: 'After Kxd8, Kf7 guards the pawn\'s path and it promotes.' }
      ] },
    { id: 'e-pawn', drill: { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', goal: 'Promote the pawn and win', tip: 'Keep your king in front of the pawn: step aside with the king first, then push.' },
      title: 'Pawn endgames', sub: 'Kings and pawns only: every tempo counts.', theme: 'pawnEndgame', pos: [0, 1, '02tM3'], goal: 'Find the winning move.', tip: 'Activate your king. In pawn endings the king is a fighting piece.',
      q: [{ goal: 'In the endgame the king should…', options: ['Come to the centre and fight', 'Hide in the corner'], correct: 0, explain: 'With queens off there are few checks, so the king becomes a strong piece.' }],
      why: 'Count moves: who promotes first?' },
    { id: 'e-rook', title: 'Rook endgames', sub: 'The most common endgame.', theme: 'rookEndgame', pos: [0, 1, '008tL'], goal: 'Find the winning move.', tip: 'Active rooks win. Rooks belong behind passed pawns.',
      q: [{ goal: 'Best rook square for a passed pawn?', options: ['Behind it', 'In front of it'], correct: 0, explain: 'Behind the pawn, the rook gains power as the pawn advances.' }],
      why: 'Keep your rook active, and behind passed pawns.' },
    { id: 'e-zug', title: 'Zugzwang', sub: 'When moving hurts.', theme: 'zugzwang', pos: [0, 1, '03mv2'], goal: 'Put them in zugzwang.', tip: 'Sometimes the best move makes them move and ruin their position.',
      q: [{ goal: 'Zugzwang means…', options: ['Any move makes it worse', 'Checkmate'], correct: 0, explain: 'The player to move would love to pass, but must move.' }],
      why: 'In endgames, a waiting move can win.' }
  ] },
  { id: 'thinking', title: 'Think like a 1300 player', sub: 'Calculate, defend, and attack the king.', elo: 1300, practice: 6, lessons: [
    { id: 'th-cct', title: 'Checks, captures, threats', sub: 'The order to look at moves.', theme: 'mateIn2', pos: [],
      tip: 'Look at forcing moves first, for both sides.',
      q: [{ goal: 'Why look at checks first?', options: ['They force a reply', 'They always win'], correct: 0, explain: 'A forced reply means less to calculate.' },
          { goal: 'Found a good move? Then…', options: ['Look for a better one', 'Play it at once'], correct: 0, explain: 'When you see a good move, look for a better one.' },
          { goal: 'Calculating: whose moves count?', options: ['Both sides\' best replies', 'Only yours'], correct: 0, explain: 'Assume your opponent finds their best reply.' }],
      why: '' },
    { id: 'th-plan', title: 'No tactic? Make a plan', sub: 'Three easy plans for quiet positions.', tip: 'Open file for a rook, a better square for your worst piece, or a weak pawn to attack.',
      tasks: [
        { type: 'move', goal: 'Put a rook on the open file.', fen: 'r4rk1/ppp2ppp/2n2n2/4p3/4P3/2N2N2/PPP2PPP/R4RK1 w - - 0 1', answer: ['Rad1', 'Rfd1'], hint: 'Which file has no pawns?', explain: 'The d-file is open. A rook there can enter Black\'s side of the board.' },
        { type: 'choice', goal: 'Which white piece does the least?', fen: '6k1/pp3ppp/2n2n2/3p4/3P4/2P2N2/PP3PPP/N5K1 w - - 0 1', options: ['The knight on a1', 'The knight on f3'], correct: 0, explain: 'In the corner it has two moves. The f3 knight has five.' },
        { type: 'move', goal: 'Bring the corner knight back.', fen: '6k1/pp3ppp/2n2n2/3p4/3P4/2P2N2/PP3PPP/N5K1 w - - 0 1', answer: ['Nb3', 'Nc2'], hint: 'It has only two moves.', explain: 'With no tactic, improve your worst piece.' },
        { type: 'choice', goal: 'Which black pawn is the best target?', fen: '3r2k1/pp3ppp/2n2n2/3p4/8/2N1PN2/PP3PPP/3R2K1 w - - 0 1', options: ['The pawn on d5', 'The pawn on g7', 'The pawn on a7'], correct: 0, explain: 'No pawn can ever guard d5, so pieces must. Attack it again and again.' }
      ] },
    { id: 'th-quiet', title: 'Quiet moves', sub: 'The strongest move isn\'t always a capture.', theme: 'quietMove', pos: [0, '01xk5', '06Eew'], goal: 'Find the quiet winning move.', tip: 'A move with no check or capture can set up a threat they can\'t stop.',
      q: [{ goal: 'A quiet move is…', options: ['No check and no capture', 'A pawn move only'], correct: 0, explain: 'It makes a threat without being forcing.' }],
      why: 'If forcing moves fail, look for a quiet threat.' },
    { id: 'th-zwisch', title: 'In-between moves', sub: 'Don\'t recapture on autopilot.', theme: 'intermezzo', pos: [0, 1, 2], goal: 'Find the in-between move.', tip: 'Before taking back, look for a check or bigger threat first.',
      q: [{ goal: 'They took your piece. First…', options: ['Look for a stronger move', 'Always take back'], correct: 0, explain: 'A check or a bigger threat first can win more.' }],
      why: 'Always ask: is there something better than recapturing?' },
    { id: 'th-king', title: 'Attack the open king', sub: 'An exposed king is a target.', theme: 'exposedKing', pos: ['034yb', 1, '02KOG'], goal: 'Attack the exposed king.', tip: 'Bring more pieces than they can defend with.',
      q: [{ goal: 'Their king is exposed. What now?', options: ['Bring pieces to attack', 'Trade queens'], correct: 0, explain: 'Keep queens on and attack while the king is open.' }],
      why: 'Open king: attack with everything.' },
    { id: 'th-attack', title: 'Kingside attack', sub: 'Break open the castled king.', theme: 'kingsideAttack', pos: [0, '00Sz9', '00GuD'], goal: 'Find the attacking move.', tip: 'Look at sacrifices on h7, g7, f7 and their pawn shield.',
      q: [{ goal: 'Attack works best when…', options: ['Your pieces point at their king', 'Your king is in the centre'], correct: 0, explain: 'More attackers than defenders near the king.' }],
      why: 'Count attackers against defenders around the king.' },
    { id: 'th-clear', title: 'Clear the way', sub: 'Move a piece to open a line.', theme: 'clearance', pos: [0, '00aCb', 2], goal: 'Clear the line.', tip: 'Sometimes your own piece is blocking the winning line.',
      q: [{ goal: 'A clearance move…', options: ['Opens a line or square for another piece', 'Trades queens'], correct: 0, explain: 'Get your own piece out of the way, with tempo if you can.' }],
      why: 'Ask which of your pieces is in the way.' }
  ] }
];

function learnMoveTask(p, L, i) {
  var line = p[2].split(' ');
  var goal = p[4] ? (p[4] === 'm1' ? 'Checkmate in one move.' : 'Checkmate in ' + line.length / 2 + ' moves.') : L.goal;
  return { type: 'move', goal: goal, fen: p[1], pre: line[0], line: line.slice(1), src: p[0], row: p, explain: L.why || '' };
}
var LEARN = (function () {
  var out = [{ id: 'basics', title: 'Chess basics', sub: 'How the pieces move, check, mate and the special rules.', elo: 400, practice: 1, lessons: BASICS }];
  LEARN_DEFS.forEach(function (C) {
    C.lessons.forEach(function (L) {
      if (L.tasks) { L.tasks[0].tip = L.tasks[0].tip || L.tip; return; }
      var qs = (L.q || []).map(function (q) { return { type: 'choice', goal: q.goal, moves: q.moves || '', options: q.options, correct: q.correct, explain: q.explain }; });
      var ps = (L.pos || []).map(function (k) { var p = typeof k === 'string' ? LEARN_EXTRA[k] : (typeof LEARN_POS !== 'undefined' && LEARN_POS[L.theme] || [])[k]; return p ? learnMoveTask(p, L, k) : null; }).filter(Boolean);
      L.tasks = qs.slice(0, 1).concat(ps, qs.slice(1));
      if (L.tip && L.tasks[0]) L.tasks[0].tip = L.tasks[0].tip || L.tip;
    });
    out.push(C);
  });
  return out;
})();
function learnAll() { return LEARN.reduce(function (a, C) { return a.concat(C.lessons); }, []); }
function learnCourseOf(L) { return LEARN.filter(function (C) { return C.lessons.indexOf(L) >= 0; })[0]; }
function learnDone(C) { return C.lessons.filter(function (l) { return basicsStars(l.id) > 0; }).length; }
function schoolNext() { // someone who already knows the rules is not sent through the rules course
  var skip = data.onboard && data.onboard.knows && !data.onboard.newbie ? BASICS : [];
  return learnAll().filter(function (l) { return !basicsStars(l.id) && skip.indexOf(l) < 0; })[0] || null;
}
function learnLevel() { // the strength of the last course finished
  var e = 0;
  var skip = data.onboard && data.onboard.knows && !data.onboard.newbie;
  LEARN.every(function (C, i) { if (learnDone(C) < C.lessons.length) return i === 0 && skip; e = C.elo; return true; }); // courses count in order
  return e;
}
function practiceLabel(theme) {
  var L = learnAll().filter(function (l) { return l.theme === theme; })[0];
  return L ? L.title : theme;
}

/* ---------- the Learn tab ---------- */
function renderSchool() {
  var el = $id('schoolBody'), all = learnAll(), done = all.filter(function (l) { return basicsStars(l.id) > 0; }).length, nx = schoolNext(), lv = learnLevel();
  if (!el.dataset.wired) { el.dataset.wired = '1'; el.addEventListener('click', onSchoolClick); }
  var was = [].map.call(el.querySelectorAll('details'), function (x) { return x.open; }), cur = nx ? LEARN.indexOf(learnCourseOf(nx)) : 0; // a redraw keeps open what you opened
  if (el.dataset.cur !== String(cur)) was = [];
  el.dataset.cur = cur;
  el.innerHTML = '<section class="hero small"><h1>Learn chess</h1><p class="lead">From the rules to about 1300: short lessons with real positions, then endless practice puzzles.</p>' +
    '<div class="kpis"><span><b>' + done + '</b> of ' + all.length + ' lessons done</span><span><b>' + (lv ? '~' + lv : '–') + '</b> course level</span><span><b>' + dayStreak() + '</b> day streak</span></div></section>' +
    (nx ? '<section class="panel cont"><span class="kicker">' + (done ? 'Continue' : 'Start here') + ' · ' + esc(learnCourseOf(nx).title) + '</span>' + basicsCard(nx) + '</section>' : '<section class="panel"><h3>Every lesson done!</h3><p class="muted">Keep sharp with puzzles, or learn openings in Courses.</p></section>') +
    LEARN.map(function (C, ci) {
      var d = learnDone(C);
      return '<details class="panel course"' + ((was.length ? was[ci] : ci === cur) ? ' open' : '') + '><summary><div class="phead"><h3>' + (ci + 1) + '. ' + esc(C.title) + ' <span class="muted">(' + d + ' of ' + C.lessons.length + ')</span></h3>' +
        '<span class="chip">to ~' + C.elo + '</span></div><p class="muted">' + esc(C.sub) + '</p></summary><div class="gcards">' + C.lessons.map(basicsCard).join('') + '</div>' +
        '<div class="row"><button type="button" data-s="puz" data-n="' + C.practice + '">Practice: puzzles level ' + C.practice + '</button>' +
        C.lessons.filter(function (l) { return l.drill; }).map(function (l) { return '<button type="button" data-s="drill" data-id="' + l.id + '">Play it out: ' + esc(l.title.toLowerCase()) + '</button>'; }).join('') + '</div></details>';
    }).join('');
}
function onSchoolClick(e) {
  var b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.g === 'basics') go('#/basics/' + b.dataset.id);
  else if (b.dataset.s === 'drill') drillStart(b.dataset.id);
  else if (b.dataset.s === 'puz') go('#/tactics/' + b.dataset.n);
}
