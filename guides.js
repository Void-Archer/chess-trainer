/* Opening guides: ideas first, few moves.
   Moves are space-separated SAN from the start position. Arrows: [from, to, colour] with g = your idea, r = their threat, b = support.
   Every line here is checked by checkGuides() in index.html when the app starts. */
var GUIDES = [
{
  id: "italian", name: "Italian Game", colour: "white", style: "attacking", vs: "", eco: "C50–C54", key: "e4 e5 Nf3 Nc6 Bc4", structure: "open-e5",
  tagline: "Aim your bishop at f7, castle fast, then build up for the d4 break.",
  idea: [
    { moves: "e4 e5", title: "Grab the centre", text: "Your e-pawn takes a central square and opens lines for your queen and bishop.", marks: ["d5", "f5"] },
    { moves: "e4 e5 Nf3", title: "Develop with a threat", text: "The knight comes out and attacks Black's e5 pawn. Every move develops a piece and asks a question.", arrows: [["f3", "e5", "g"]] },
    { moves: "e4 e5 Nf3 Nc6 Bc4", title: "Point at f7", text: "f7 is Black's weakest square: only the king defends it. Your bishop stares straight at it, which makes tactics like Ng5 and Bxf7+ possible later.", arrows: [["c4", "f7", "g"]], marks: ["f7"] },
    { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3", title: "Prepare d4", text: "c3 gets ready to push d4 and take the whole centre. It also gives your bishop a safe retreat on c2 later.", arrows: [["d2", "d4", "g"]] },
    { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1", title: "Castle, then build slowly", text: "Modern players keep e4 solid with d3, castle, put a rook on e1, and only push d4 when it works. The queen's knight travels b1–d2–f1–g3 towards the kingside.", arrows: [["b1", "d2", "b"], ["d3", "d4", "g"]] }
  ],
  setup: { moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Nbd2", target: { e4: "wP", d3: "wP", c3: "wP", f3: "wN", d2: "wN", c4: "wB", g1: "wK", e1: "wR" } },
  plans: {
    you: ["Build with d3, O-O, Re1 and Nbd2–f1–g3, then break with d3–d4.", "Keep your bishop: after a4 it can hide on a2, and from b3 it can answer ...Na5 with Bc2.", "Grab queenside space with a4 and b4 to chase Black's bishop."],
    them: ["Break in the centre with ...d5.", "Trade your strong bishop with ...Na5 or ...Be6.", "Kick your pieces with ...h6 and ...a6."]
  },
  replies: [
    { name: "Giuoco Piano: 3...Bc5", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5", answer: ["c3", "d3", "O-O"], text: "Black copies you. Play c3 to prepare d4. d3 and castling are fine too." },
    { name: "Two Knights: 3...Nf6", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6", answer: ["d3", "Nc3"], text: "Black attacks e4. Calmly defend it with d3 and keep the same setup. Nc3 is playable too, but allows ...Nxe4 and ...d5. (4.Ng5 is a sharper, different story.)" },
    { name: "Hungarian: 3...Be7", moves: "e4 e5 Nf3 Nc6 Bc4 Be7", answer: ["d4", "c3", "d3", "O-O"], text: "Black is passive. Take the centre straight away with d4." }
  ],
  traps: [
    { kind: "avoid", name: "Blackburne Shilling Gambit", moves: "e4 e5 Nf3 Nc6 Bc4 Nd4", danger: "Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#", safe: ["O-O", "c3", "Nc3", "d3", "Nxd4"], text: "Black just left the e5 pawn hanging. Taking it looks free…", after: "Don't grab e5 here: ...Qg5 hits your knight and g2, and the natural Nxf7 ends in mate. Just castle, or play c3 or Nxd4." },
    { kind: "spring", name: "Légal's Mate", moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6", line: "Nxe5 Bxd1 Bxf7+ Ke7 Nd5#", text: "Black's bishop pins your knight to your queen… or does it? Find the knockout.", after: "Nxe5! gives up the queen, but Bxf7+ and Nd5 is checkmate. A pin against the queen is not absolute: the knight may legally move. Do it only when you get mate or more back." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 e5 Nf3 Nc6 Bc4", q: "Why is the bishop on c4?", options: ["It aims at f7, which only Black's king defends", "It protects the e4 pawn", "It prepares queenside castling"], answer: 0, why: "f7 is the weak spot. Many Italian tactics hit it." },
    { step: 1, type: "square", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6", q: "Your b1 knight wants to join the game without blocking the c-pawn. Tap the square it goes to first.", answer: ["d2"], why: "Nbd2 keeps c3 free. Later the knight goes f1 and g3." },
    { step: 2, type: "move", moves: "e4 e5 Nf3 Nc6 Bc4 Be7", q: "Black played the passive 3...Be7. Play the most direct move.", answer: ["d4"], why: "d4 grabs the centre while Black is slow." },
    { step: 2, type: "choice", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1", q: "What is White's main central break in this setup?", options: ["d3–d4", "f2–f4", "g2–g4"], answer: 0, why: "Everything (c3, Re1) prepares d4." }
  ]
},
{
  id: "ruy", name: "Ruy Lopez", colour: "white", style: "solid", vs: "", eco: "C60–C99", key: "e4 e5 Nf3 Nc6 Bb5", structure: "open-e5",
  tagline: "Pressure the knight that defends e5, then squeeze Black slowly.",
  idea: [
    { moves: "e4 e5 Nf3 Nc6", title: "Find the defender", text: "Black's knight on c6 is the only piece guarding e5.", arrows: [["f3", "e5", "g"], ["c6", "e5", "b"]], marks: ["e5"] },
    { moves: "e4 e5 Nf3 Nc6 Bb5", title: "Attack the defender", text: "Bb5 hits that knight. It isn't an immediate threat, but the pressure on e5 lasts all game.", arrows: [["b5", "c6", "g"], ["c6", "e5", "b"]] },
    { moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3", title: "The bishop finds its diagonal", text: "Black chases the bishop, but from b3 it aims at f7 and d5, just like in the Italian.", arrows: [["b3", "f7", "g"]] },
    { moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3", title: "c3, h3, then d4", text: "c3 prepares d4. h3 stops ...Bg4 pinning your knight. Then d4 gives you a big centre.", arrows: [["d2", "d4", "g"]], marks: ["g4"] },
    { moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2", title: "Keep the bishop", text: "If Black hunts the bishop with ...Na5, step back to c2. From there it supports e4 and will aim at Black's king if the e-pawn moves, and your knight goes b1–d2–f1–g3.", arrows: [["c2", "e4", "g"], ["b1", "d2", "b"]] }
  ],
  setup: { moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3", target: { e4: "wP", c3: "wP", h3: "wP", f3: "wN", b3: "wB", e1: "wR", g1: "wK" } },
  plans: {
    you: ["Play c3 and d4 for a big centre.", "Reroute the b1 knight via d2 and f1 to g3, towards Black's king.", "Hit the b5 pawn with a4 when Black's queenside is loose."],
    them: ["Chase your bishop with ...Na5 and expand with ...c5.", "Pressure e4 with ...Bb7 and ...Re8.", "Gambit a pawn with ...d5 for a kingside attack (the Marshall, advanced)."]
  },
  replies: [
    { name: "Morphy: 3...a6", moves: "e4 e5 Nf3 Nc6 Bb5 a6", answer: ["Ba4", "Bxc6"], text: "Keep the bishop with Ba4 so the pressure stays. (Bxc6, the Exchange Variation, is also good.)" },
    { name: "Berlin: 3...Nf6", moves: "e4 e5 Nf3 Nc6 Bb5 Nf6", answer: ["O-O", "d3"], text: "Castle. If Black grabs e4 with ...Nxe4, Re1 or d4 wins the pawn back with a good game." },
    { name: "Steinitz: 3...d6", moves: "e4 e5 Nf3 Nc6 Bb5 d6", answer: ["d4", "c3", "O-O"], text: "Black is solid but cramped. Strike the centre with d4." }
  ],
  traps: [
    { kind: "avoid", name: "Noah's Ark Trap", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4", danger: "Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4", safe: ["Bd5", "c3"], text: "Black gave up the d-pawn. Taking with the queen looks natural…", after: "After Qxd4?? ...c5 and ...c4, Black's pawns trap your bishop on b3: the 'ark'. Play Bd5 (or c3) instead." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 e5 Nf3 Nc6 Bb5", q: "What does Bb5 really attack?", options: ["The knight that defends e5", "Black's queen", "The pawn on d7"], answer: 0, why: "The whole Ruy is about pressure on e5 through its defender." },
    { step: 1, type: "choice", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O", q: "Why play h3 here?", options: ["To stop ...Bg4 pinning your knight", "To start a pawn storm", "To make room for your king on h2"], answer: 0, why: "Without the pin, your knight can support d4." },
    { step: 2, type: "square", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5", q: "Black's knight attacks your bishop. Tap where the bishop should go.", answer: ["c2"], why: "On c2 it is safe and supports e4." }
  ]
},
{
  id: "vienna", name: "Vienna Game", colour: "white", style: "attacking", vs: "", eco: "C25–C29", key: "e4 e5 Nc3", structure: "open-e5",
  tagline: "Support e4 with Nc3, then hit Black with f4 and open the f-file.",
  idea: [
    { moves: "e4 e5 Nc3", title: "A flexible knight", text: "Nc3 guards e4 and keeps your f-pawn free to move. That is the whole secret of the Vienna.", arrows: [["c3", "e4", "b"], ["f2", "f4", "g"]] },
    { moves: "e4 e5 Nc3 Nf6 f4", title: "Strike with f4", text: "Like a King's Gambit with extra support: f4 hits e5, and if pawns are traded, your rook gets the open f-file.", arrows: [["f4", "e5", "g"]] },
    { moves: "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3", title: "Space and a target", text: "In the main line your e5 pawn cramps Black, you develop quickly (d3, Be2, castle), and the f-file points at f7.", arrows: [["e5", "f6", "g"], ["e5", "d6", "g"]], marks: ["f7"] },
    { moves: "e4 e5 Nc3 Nc6 Bc4", title: "The quieter setup", text: "Against ...Nc6 you can play Bc4, d3 and then f4: the same f4 idea, with the bishop aiming at f7.", arrows: [["c4", "f7", "g"]] }
  ],
  setup: { moves: "e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3", target: { e4: "wP", d3: "wP", f4: "wP", c3: "wN", f3: "wN", c4: "wB" } },
  plans: {
    you: ["Push f4 to open the f-file and attack on the kingside.", "Keep e4 solid with Nc3 and d3.", "Castle short, then bring the queen over via e1 to g3."],
    them: ["Hit back in the centre with ...d5.", "Use the a7–g1 diagonal with ...Bc5 so you can't castle easily.", "Trade your c4 bishop with ...Na5."]
  },
  replies: [
    { name: "2...Nf6", moves: "e4 e5 Nc3 Nf6", answer: ["f4", "Bc4", "g3"], text: "Play the Vienna Gambit, f4! If ...exf4, push e5 and kick the knight. Black's best is ...d5." },
    { name: "2...Nc6", moves: "e4 e5 Nc3 Nc6", answer: ["Bc4", "f4", "g3", "Nf3"], text: "Bc4 aims at f7. Follow with d3 and f4." },
    { name: "2...Bc5", moves: "e4 e5 Nc3 Bc5", answer: ["Nf3", "Bc4", "Qg4", "Na4"], text: "Develop with Nf3 and aim for d4 to blunt the bishop." }
  ],
  traps: [
    { kind: "spring", name: "The loose g7 pawn", moves: "e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Nf6", line: "Qxg7", text: "Your queen hit g7 and Black's knight now hits your queen. Find the move that solves both.", after: "Qxg7 escapes, wins a pawn and attacks the rook on h8. Black's dark bishop left f8, so g7 had no defender." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 e5 Nc3", q: "Why does the knight go to c3 instead of f3?", options: ["So the f-pawn can push to f4", "To defend d4", "To prepare queenside castling"], answer: 0, why: "With the knight off f3, f2–f4 is the Vienna's big idea." },
    { step: 2, type: "move", moves: "e4 e5 Nc3 Nf6", q: "Black played the natural 2...Nf6. Play the Vienna's signature move.", answer: ["f4"], why: "The Vienna Gambit: f4 hits e5 and opens the f-file." },
    { step: 3, type: "square", moves: "e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3", q: "Which pawn is the weakest point in Black's camp? Tap it.", answer: ["f7"], why: "Your c4 bishop already aims at f7, and the f-file will too once it opens." }
  ]
},
{
  id: "london", name: "London System", colour: "white", style: "solid", vs: "", eco: "D02, A46", key: "d4 d5 Bf4", structure: "london",
  tagline: "The same setup against almost everything: d4, Bf4, e3, c3, then attack.",
  idea: [
    { moves: "d4 d5 Bf4", title: "Bishop out first", text: "Get the dark bishop out to f4 before you play e3, so it doesn't get locked in behind your pawns.", arrows: [["f4", "c7", "g"]] },
    { moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3", title: "The pyramid", text: "Pawns on c3, d4 and e3 form a rock-solid triangle. Black can't easily attack d4.", marks: ["c3", "d4", "e3"] },
    { moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3", title: "Aim at the king", text: "Your bishops on d3 and g3 point at Black's kingside. A typical attack: Ne5, then Qf3 or Qh5, sometimes h4–h5.", arrows: [["d3", "h7", "g"], ["f3", "e5", "g"]] },
    { moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3", title: "Don't fear the swap", text: "When Black offers ...Bd6, step back to g3. If Black takes on g3, hxg3 opens the h-file for your rook.", arrows: [["d6", "g3", "r"]] }
  ],
  setup: { moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3", target: { d4: "wP", e3: "wP", c3: "wP", f3: "wN", d2: "wN", g3: "wB", d3: "wB" } },
  plans: {
    you: ["Keep the c3–d4–e3 pyramid and develop the same way every game.", "Put a knight on e5, then attack with Qf3, Qh5 or g4.", "Break with e3–e4 when your pieces are ready."],
    them: ["Hit d4 and b2 with ...c5 and ...Qb6.", "Swap your strong bishop with ...Bd6 or ...Nh5.", "Grab queenside space with ...c4 and ...b5."]
  },
  replies: [
    { name: "2...Nf6", moves: "d4 d5 Bf4 Nf6", answer: ["e3", "Nf3"], text: "Keep going: e3, then Nf3, c3, Bd3 and Nbd2." },
    { name: "2...c5", moves: "d4 d5 Bf4 c5", answer: ["e3", "c3"], text: "e3 keeps d4 protected. If ...Qb6 comes, guard b2 with Qc1, or with Qb3 once c3 is played." },
    { name: "2...Bf5", moves: "d4 d5 Bf4 Bf5", answer: ["e3", "c4", "Nf3"], text: "Black copies you. Play e3 and develop; c4 to pressure d5 is a good option." }
  ],
  traps: [
    { kind: "avoid", name: "The b2 pawn", moves: "d4 d5 Bf4 c5 e3 Nc6 c3 Qb6", danger: "Nf3 Qxb2", safe: ["Qb3", "Qc2", "Qc1", "b3"], text: "Black's queen is eyeing your b2 pawn…", after: "Ignore it and b2 just falls. Qb3 guards it and offers a queen trade, and Qc1 also holds. Qc2 does too, but after ...Bf5 don't take the bishop: ...Qxb2 follows." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "d4 d5 Bf4", q: "Why does the bishop come out before e3?", options: ["After e3 it would be stuck behind the pawn", "To attack Black's queen", "To prepare castling queenside"], answer: 0, why: "Bishop first, then e3: it stays outside the pawn chain." },
    { step: 1, type: "square", moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5", q: "Which square does your c-pawn go to, to complete the pyramid? Tap it.", answer: ["c3"], why: "c3 backs up d4 and completes the c3–d4–e3 triangle." },
    { step: 2, type: "square", moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qc7", q: "Your king's knight is ready to jump forward. Tap its best attacking square.", answer: ["e5"], why: "A knight on e5 is the heart of the London attack." }
  ]
},
{
  id: "qg", name: "Queen's Gambit", colour: "white", style: "solid", vs: "", eco: "D06–D69", key: "d4 d5 c4", structure: "carlsbad",
  tagline: "Challenge d5 with c4, develop fast, and use your extra space.",
  idea: [
    { moves: "d4 d5 c4", title: "Trade a wing pawn for the centre", text: "c4 attacks d5. If Black takes, you build a centre with e4 and win the pawn back later, so it isn't a real gambit.", arrows: [["c4", "d5", "g"]] },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5", title: "Pressure d5", text: "Your pieces team up: Nc3 hits d5, and Bg5 pins the knight that defends it.", arrows: [["g5", "f6", "g"], ["c3", "d5", "g"], ["f6", "d5", "b"]] },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3", title: "Develop, then choose", text: "After e3 and Nf3 you castle and pick a plan: the minority attack on the queenside, or a central push with e4." },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5", title: "The Carlsbad structure", text: "Trading on d5 gives this structure. Classic plan: push b4–b5 (the minority attack) to leave Black a weak c-pawn.", arrows: [["b2", "b4", "g"], ["b4", "b5", "g"]], marks: ["c7"] }
  ],
  setup: { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4", target: { d4: "wP", c4: "wP", e3: "wP", c3: "wN", f3: "wN", h4: "wB" } },
  plans: {
    you: ["Pressure d5 with c4, Nc3 and Bg5.", "In the Carlsbad structure, minority attack with b4–b5.", "Or build up and push e3–e4 for a big centre."],
    them: ["Free the game with ...c5 or ...e5.", "Ease the pressure by trading with ...Ne4 or ...dxc4.", "Kingside play with ...Ne4 and ...f5."]
  },
  replies: [
    { name: "Declined: 2...e6", moves: "d4 d5 c4 e6", answer: ["Nc3", "Nf3"], text: "Develop with Nc3 to add pressure on d5." },
    { name: "Accepted: 2...dxc4", moves: "d4 d5 c4 dxc4", answer: ["e3", "e4", "Nf3"], text: "Don't chase the pawn. e3 frees your bishop to take on c4 next." },
    { name: "Slav: 2...c6", moves: "d4 d5 c4 c6", answer: ["Nf3", "Nc3", "e3"], text: "Black keeps d5 solid. Develop with Nf3 and Nc3." }
  ],
  traps: [
    { kind: "avoid", name: "The Elephant Trap", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5", danger: "Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8", safe: ["e3", "Nf3", "Qc2"], text: "Black's f6 knight looks pinned, so the d5 pawn looks free to take…", after: "It's a trap: after Nxd5?? Nxd5! Bxd8 Bb4+, Black wins back the queen and comes out a piece for a pawn ahead. Play e3 instead." },
    { kind: "spring", name: "The hanging rook on a8", moves: "d4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5", line: "Qf3", text: "Black clung to the extra pawn. Find the move that wins material.", after: "Qf3 hits the rook on a8 down the long diagonal. Black's best block is ...Nc6, but Qxc6+ wins that knight." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "d4 d5 c4", q: "If Black takes on c4, what does White get?", options: ["A strong centre with e4, and usually the pawn back", "Nothing: White is just a pawn down", "A quick checkmate"], answer: 0, why: "That's why it's called a gambit, but it isn't really one." },
    { step: 1, type: "choice", moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 c6 Nf3", q: "In this Carlsbad structure, what is White's classic plan?", options: ["Minority attack: b4–b5", "Push g4–g5 at once", "Trade queens immediately"], answer: 0, why: "b4–b5 leaves Black with a weak c-pawn." },
    { step: 2, type: "move", moves: "d4 d5 c4 dxc4", q: "Black took the pawn. Play the calm move that prepares to win it back.", answer: ["e3", "e4", "Nf3"], why: "e3 opens the f1 bishop's path to c4." }
  ]
},
{
  id: "english", name: "English Opening", colour: "white", style: "solid", vs: "", eco: "A10–A39", key: "c4", structure: "",
  tagline: "Control d5 from the side, fianchetto, and play on the queenside.",
  idea: [
    { moves: "c4", title: "Centre from the side", text: "c4 controls d5 without putting a pawn in the middle yet. It's like a Sicilian with an extra move.", arrows: [["c4", "d5", "g"]] },
    { moves: "c4 e5 Nc3", title: "Knight on c3", text: "Nc3 adds a second attacker on d5 and watches e4.", arrows: [["c3", "d5", "g"], ["c3", "e4", "g"]] },
    { moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2", title: "The long-diagonal bishop", text: "Fianchetto: the g2 bishop sweeps the long diagonal, hitting d5 and Black's c6 knight.", arrows: [["g2", "c6", "g"]] },
    { moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Rb1", title: "Queenside push", text: "Rb1, then b4–b5 kicks the c6 knight and opens lines on the queenside, where you're stronger.", arrows: [["b2", "b4", "g"], ["b4", "b5", "g"]] }
  ],
  setup: { moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Rb1", target: { c4: "wP", g3: "wP", d3: "wP", c3: "wN", g2: "wB", b1: "wR" } },
  plans: {
    you: ["Fianchetto on g2 and control d5.", "Push b4–b5 with the rook on b1 to attack on the queenside.", "Later e3 and Nge2, or a well-timed d3–d4."],
    them: ["Grab central space with ...e5 and ...f5.", "Kingside attack with ...f5–f4.", "Trade your g2 bishop with ...Be6 and ...Bh3."]
  },
  replies: [
    { name: "1...e5", moves: "c4 e5", answer: ["Nc3", "g3"], text: "A reversed Sicilian. Nc3 and g3." },
    { name: "1...c5", moves: "c4 c5", answer: ["Nc3", "g3", "Nf3"], text: "Symmetrical. Same plan: Nc3, g3, Bg2." },
    { name: "1...Nf6", moves: "c4 Nf6", answer: ["Nc3", "g3", "Nf3"], text: "Keep it flexible: Nc3 and g3." }
  ],
  traps: [],
  quiz: [
    { step: 0, type: "square", moves: "c4", q: "Which central square does c4 fight for most? Tap it.", answer: ["d5"], why: "The English is built around control of d5." },
    { step: 3, type: "move", moves: "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5", q: "Black's knight landed on d5. Add pressure to it with your fianchetto plan.", answer: ["Bg2"], why: "Bg2 attacks the d5 knight a second time, along the long diagonal." },
    { step: 3, type: "choice", moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Rb1", q: "Why put the rook on b1?", options: ["To support b4–b5", "To defend the king", "To prepare queenside castling"], answer: 0, why: "The rook backs up the queenside pawn push." }
  ]
},
{
  id: "sicilian", name: "Sicilian Defence", colour: "black", style: "attacking", vs: "e4", eco: "B20–B99", key: "e4 c5", structure: "open-sicilian",
  tagline: "Trade your c-pawn for White's d-pawn and fight back on the queenside.",
  idea: [
    { moves: "e4 c5", title: "Fight for d4 from the side", text: "c5 controls d4 and makes the game unbalanced right away.", arrows: [["c5", "d4", "g"]] },
    { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4", title: "A trade that helps you", text: "You swapped a wing pawn for White's centre pawn. Now you have two centre pawns (d and e) against one, plus the half-open c-file.", marks: ["d6", "e7"], arrows: [["c7", "c2", "g"]] },
    { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", title: "The Najdorf move ...a6", text: "A tiny move with big ideas: it keeps White's pieces off b5 and prepares ...b5 to attack on the queenside.", arrows: [["b7", "b5", "g"]], marks: ["b5"] },
    { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e6 O-O Be7", title: "A compact centre", text: "Pawns on d6 and e6 form a solid wall. Castle, then play ...Qc7, ...b5 and ...Bb7 to hit e4.", marks: ["d6", "e6"], arrows: [["b7", "b5", "g"]] }
  ],
  setup: { moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e6 O-O Be7 f4 O-O", target: { d6: "bP", e6: "bP", a6: "bP", f6: "bN", e7: "bB", g8: "bK", f8: "bR" } },
  plans: {
    you: ["Use the half-open c-file: rook to c8, pressure on c3 and c2.", "Attack on the queenside with ...b5, ...Bb7 and ...Nbd7.", "Break in the centre with ...d5 when it works."],
    them: ["Attack your king with f4, g4–g5 or f4–f5.", "Plant a knight on d5.", "Use extra space to cramp you."]
  },
  replies: [
    { name: "Open: 2.Nf3", moves: "e4 c5 Nf3", answer: ["d6", "Nc6", "e6"], text: "Play ...d6 and meet d4 with ...cxd4." },
    { name: "Closed: 2.Nc3", moves: "e4 c5 Nc3", answer: ["Nc6", "d6", "e6", "g6"], text: "White avoids the main lines. ...Nc6 with ...g6 and ...Bg7 is a simple setup." },
    { name: "Alapin: 2.c3", moves: "e4 c5 c3", answer: ["Nf6", "d5"], text: "White wants d4 next. Hit e4 at once with ...Nf6 or ...d5." }
  ],
  traps: [
    { kind: "spring", name: "The Siberian Trap", moves: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3", line: "Nd4", text: "White just played h3 to kick your knight. Look at h2 instead.", after: "...Nd4! attacks the queen. If Nxd4, ...Qh2 is mate, so White has to give up the queen." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4", q: "What did Black gain from the pawn trade on d4?", options: ["An extra centre pawn and the half-open c-file", "A material advantage", "Faster development"], answer: 0, why: "Wing pawn for centre pawn: a good trade." },
    { step: 1, type: "square", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e6 O-O Be7 f4 O-O Kh1", q: "Your light bishop wants the long diagonal after ...b5. Tap the square it heads to.", answer: ["b7"], why: "From b7 the bishop hits e4." },
    { step: 2, type: "move", moves: "e4 c5 c3", q: "White played the Alapin (2.c3) to prepare d4. Hit e4 straight away.", answer: ["Nf6", "d5"], why: "Attack e4 before White's centre is complete." }
  ]
},
{
  id: "french", name: "French Defence", colour: "black", style: "solid", vs: "e4", eco: "C00–C19", key: "e4 e6 d4 d5", structure: "french",
  tagline: "Build a pawn chain on e6 and d5, then attack its base with ...c5 and ...f6.",
  idea: [
    { moves: "e4 e6", title: "Prepare ...d5", text: "e6 gets ready to challenge e4 with ...d5, with the d5 pawn already supported.", arrows: [["e6", "d5", "b"]] },
    { moves: "e4 e6 d4 d5 e5", title: "The chains lock", text: "After e5 the pawns lock. White's chain points at your kingside; yours points at White's queenside, so that's where you play.", marks: ["d4", "e5", "d5", "e6"] },
    { moves: "e4 e6 d4 d5 e5 c5", title: "Hit the base", text: "Attack a pawn chain at its base. ...c5 hits d4, the pawn holding up e5.", arrows: [["c5", "d4", "g"]] },
    { moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6", title: "Pile up on d4", text: "Knight and pawn hit d4, and the queen eyes b2 (and d4 once the c-pawns swap). Later ...Nh6–f5 adds another attacker.", arrows: [["c6", "d4", "g"], ["c5", "d4", "g"], ["b6", "b2", "g"]] },
    { moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6", title: "The problem bishop", text: "Your c8 bishop is stuck behind e6. Plan to bring it out via d7. When your queen is not on b6, you can also trade it with ...b6 and ...Ba6.", arrows: [["c8", "d7", "b"]], marks: ["c8"] }
  ],
  setup: { moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6", target: { e6: "bP", d5: "bP", c6: "bN", b6: "bQ", h6: "bN" } },
  plans: {
    you: ["Attack d4 with ...c5, ...Nc6, ...Qb6 and ...Nf5.", "Break with ...f6 to hit the head of the chain.", "Trade or reroute your c8 bishop."],
    them: ["Use kingside space for an attack.", "Hold d4 with c3, Nf3 and Be3 or Bd3.", "Cramp your pieces."]
  },
  replies: [
    { name: "Advance: 3.e5", moves: "e4 e6 d4 d5 e5", answer: ["c5"], text: "Hit the base immediately with ...c5." },
    { name: "3.Nc3", moves: "e4 e6 d4 d5 Nc3", answer: ["Nf6", "Bb4", "dxe4"], text: "...Nf6 (Classical) pressures e4. ...Bb4 (Winawer) is sharper." },
    { name: "Exchange: 3.exd5", moves: "e4 e6 d4 d5 exd5", answer: ["exd5"], text: "Recapture. The position is symmetrical and your c8 bishop is free." }
  ],
  traps: [
    { kind: "avoid", name: "The queen trap on d4", moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4", danger: "Nxd4 Nxd4 Qxd4 Bb5+", safe: ["Bd7", "Nge7", "Nh6"], text: "The d4 pawn looks loose…", after: "After ...Nxd4 Nxd4 Qxd4??, Bb5+ uncovers White's queen on your queen. Play ...Bd7 first." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 e6 d4 d5 e5", q: "On which side of the board should Black play?", options: ["The queenside, where Black's chain points", "The kingside, to attack White's king", "Nowhere: just wait"], answer: 0, why: "Play where your pawn chain points." },
    { step: 1, type: "square", moves: "e4 e6 d4 d5 e5", q: "Tap the base of White's pawn chain: the pawn to attack.", answer: ["d4"], why: "d4 holds up e5. Attack it with ...c5." },
    { step: 2, type: "move", moves: "e4 e6 d4 d5 e5", q: "White pushed e5. Strike the base right away.", answer: ["c5"], why: "...c5 is the French's main counterattack." }
  ]
},
{
  id: "caro", name: "Caro-Kann Defence", colour: "black", style: "solid", vs: "e4", eco: "B10–B19", key: "e4 c6 d4 d5", structure: "caro",
  tagline: "Solid like the French, but your light bishop gets out first.",
  idea: [
    { moves: "e4 c6", title: "Support ...d5", text: "c6 prepares ...d5 and, unlike the French, keeps the c8 bishop free.", arrows: [["c6", "d5", "b"]] },
    { moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5", title: "Bishop out, then ...e6", text: "Develop the light bishop outside your pawns before playing ...e6.", arrows: [["f5", "e4", "g"]] },
    { moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3 Bxd3 Qxd3 e6", title: "The solid shell", text: "Pawns on c6 and e6, pieces on good squares, no weaknesses. Next: ...Ngf6, ...Be7 or ...Bd6, and castle.", marks: ["c6", "e6"] },
    { moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3 Bxd3 Qxd3 e6", title: "Break later", text: "Your counterplay comes with ...c5 (hitting d4) or ...e5, once your pieces are out.", arrows: [["c6", "c5", "g"], ["e6", "e5", "g"]] }
  ],
  setup: { moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3 Bxd3 Qxd3 e6 O-O Ngf6 c4 Be7", target: { c6: "bP", e6: "bP", d7: "bN", f6: "bN", e7: "bB" },
    // move-order rules the faint squares can't show: [first, then, why]
    order: [["Bf5", "e6", "Play ...Bf5 before ...e6. Once e6 is in, your light-squared bishop is locked behind your pawns: getting it out first is the whole point of the Caro-Kann."]] },
  plans: {
    you: ["Develop the c8 bishop before ...e6.", "Keep a solid structure with ...c6 and ...e6.", "Free your game with ...c5 or ...e5."],
    them: ["Use the extra space from d4.", "Push h4–h5 to harass your bishop.", "Castle long and attack."]
  },
  replies: [
    { name: "3.Nc3", moves: "e4 c6 d4 d5 Nc3", answer: ["dxe4"], text: "Take on e4, then develop with ...Bf5." },
    { name: "Advance: 3.e5", moves: "e4 c6 d4 d5 e5", answer: ["Bf5", "c5"], text: "Get the bishop out with ...Bf5 before ...e6. Then ...e6 and ...c5." },
    { name: "Exchange: 3.exd5", moves: "e4 c6 d4 d5 exd5", answer: ["cxd5"], text: "Recapture with the c-pawn. Then ...Nc6, ...Nf6 and ...Bf5 or ...Bg4." }
  ],
  traps: [
    { kind: "avoid", name: "Smothered mate on d6", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2", danger: "Ngf6 Nd6#", safe: ["Ndf6", "e6", "Nb6"], text: "White's queen moved to e2. It looks harmless…", after: "...Ngf6?? allows Nd6 mate: the e7 pawn is pinned to your king by the queen. Play ...Ndf6 instead." }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5", q: "Why play ...Bf5 before ...e6?", options: ["After ...e6 the bishop would be stuck behind the pawn", "To attack White's king", "To prepare queenside castling"], answer: 0, why: "That's the Caro-Kann's big advantage over the French." },
    { step: 2, type: "square", moves: "e4 c6 d4 d5 e5", q: "White pushed e5. Tap the square your light bishop should go to now.", answer: ["f5"], why: "Bishop out first, then ...e6." },
    { step: 3, type: "move", moves: "e4 c6 d4 d5 exd5", q: "White traded on d5. Recapture the right way.", answer: ["cxd5"], why: "...cxd5 keeps a pawn in the centre." }
  ]
},
{
  id: "scandi", name: "Scandinavian Defence", colour: "black", style: "attacking", vs: "e4", eco: "B01", key: "e4 d5", structure: "caro",
  tagline: "Challenge e4 on move one, then build a solid c6–e6 shell.",
  idea: [
    { moves: "e4 d5", title: "Hit e4 at once", text: "Black challenges e4 on move one, so White can't build a big centre.", arrows: [["d5", "e4", "g"]] },
    { moves: "e4 d5 exd5 Qxd5 Nc3 Qa5", title: "Queen to safety", text: "Nc3 kicks your queen, so put it on a5. It's safe there and eyes the c3 knight.", arrows: [["a5", "c3", "g"]] },
    { moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5", title: "Bishop out, safe house", text: "...c6 gives the queen a retreat to c7, and your bishop comes out to f5 before ...e6, just like the Caro-Kann.", arrows: [["a5", "c7", "b"]], marks: ["c6"] },
    { moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6", title: "Finish development", text: "...e6, ...Bb4 or ...Be7, ...Nbd7 and castle. Solid and easy to play." }
  ],
  setup: { moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6", target: { c6: "bP", e6: "bP", a5: "bQ", f6: "bN", f5: "bB" } },
  plans: {
    you: ["Recapture on d5 with the queen and put it on a5.", "Develop the c8 bishop to f5 or g4 before ...e6.", "Build the c6–e6 shell, then castle."],
    them: ["Gain time by attacking your queen.", "Use the d4 pawn and extra space.", "Attack with Ne5 and Qf3 ideas."]
  },
  replies: [
    { name: "3.Nc3", moves: "e4 d5 exd5 Qxd5 Nc3", answer: ["Qa5", "Qd6", "Qd8"], text: "...Qa5 is the main move: safe and active." },
    { name: "3.Nf3", moves: "e4 d5 exd5 Qxd5 Nf3", answer: ["Bg4", "Nf6"], text: "Pin the knight with ...Bg4, or develop with ...Nf6." },
    { name: "3.d4", moves: "e4 d5 exd5 Qxd5 d4", answer: ["Nf6", "e5", "Nc6"], text: "Develop with ...Nf6; your queen is fine on d5 for now." }
  ],
  traps: [],
  quiz: [
    { step: 0, type: "square", moves: "e4 d5 exd5 Qxd5 Nc3", q: "Your queen is attacked. Tap the main square for it.", answer: ["a5"], why: "...Qa5 is safe and keeps an eye on c3 and the a5–e1 diagonal." },
    { step: 1, type: "choice", moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6", q: "What is ...c6 for?", options: ["A retreat square for the queen and firm control of d5", "To attack d4 right now", "To prepare ...c5 next move"], answer: 0, why: "The queen can step back to c7 when it's chased." },
    { step: 3, type: "move", moves: "e4 d5 exd5 Qxd5 Nf3", q: "White played 3.Nf3. Pin that knight.", answer: ["Bg4"], why: "...Bg4 develops with a pin." }
  ]
},
{
  id: "kid", name: "King's Indian Defence", colour: "black", style: "attacking", vs: "d4", eco: "E60–E99", key: "d4 Nf6 c4 g6", structure: "kid",
  tagline: "Let White take the centre, then strike with ...e5 and attack the king.",
  idea: [
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7", title: "Fianchetto, then castle", text: "Your bishop sits on the long diagonal and comes alive once the f6 knight moves. Castle fast: your king is very safe here.", marks: ["g7"] },
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2", title: "Let White have the centre", text: "White's pawns on c4, d4 and e4 look scary, but they can become targets.", marks: ["c4", "d4", "e4"] },
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5", title: "Strike with ...e5", text: "Hit the centre with ...e5. If White pushes d5, the centre locks.", arrows: [["e5", "d4", "g"]] },
    { moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7", title: "Attack where your chain points", text: "With the centre locked, your pawns point at the kingside: ...Ne8 or ...Nd7, then ...f5–f4 and ...g5 to attack. White attacks on the queenside.", arrows: [["f7", "f5", "g"], ["f5", "f4", "g"]] }
  ],
  setup: { moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7", target: { g6: "bP", d6: "bP", e5: "bP", g7: "bB", f6: "bN", e7: "bN", g8: "bK", f8: "bR" } },
  plans: {
    you: ["Fianchetto, castle, then strike with ...e5 (or ...c5).", "After d5, attack on the kingside with ...f5, ...f4 and ...g5.", "Your g7 bishop wakes up once the f-pawn and knight move."],
    them: ["Gain queenside space with b4 and c5.", "Hold the centre and the d5 pawn.", "Open the c-file to reach c7."]
  },
  replies: [
    { name: "2.c4", moves: "d4 Nf6 c4", answer: ["g6"], text: "Fianchetto: ...g6, ...Bg7, ...d6 and castle." },
    { name: "2.Nf3", moves: "d4 Nf6 Nf3", answer: ["g6"], text: "The same setup." },
    { name: "2.Bf4 (London)", moves: "d4 Nf6 Bf4", answer: ["g6", "d6", "c5"], text: "The same setup; ...d6 and ...e5 later hits the bishop." }
  ],
  traps: [],
  quiz: [
    { step: 0, type: "choice", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", q: "Why let White build a big centre?", options: ["You plan to attack it later with ...e5 or ...c5", "Because you can't stop it", "To win a pawn"], answer: 0, why: "Hypermodern idea: let them build it, then hit it." },
    { step: 2, type: "move", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2", q: "Your king is safe. Strike the centre.", answer: ["e5", "c5"], why: "...e5 is the King's Indian's main break." },
    { step: 3, type: "choice", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7", q: "The centre is locked. Where does Black attack?", options: ["The kingside, with ...f5", "The queenside, with ...b5", "In the centre, with ...d5"], answer: 0, why: "Attack where your pawns point." }
  ]
},
{
  id: "qgd", name: "Queen's Gambit Declined", colour: "black", style: "solid", vs: "d4", eco: "D30–D69", key: "d4 d5 c4 e6", structure: "carlsbad",
  tagline: "Hold d5 with ...e6, develop calmly, then free yourself with ...c5 or ...e5.",
  idea: [
    { moves: "d4 d5 c4 e6", title: "Hold the centre", text: "e6 supports d5, so you never have to give up the centre.", arrows: [["e6", "d5", "b"]] },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7", title: "Unpin calmly", text: "Bg5 pins your knight. ...Be7 simply breaks the pin.", arrows: [["g5", "f6", "r"]] },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6", title: "Solve the bishop problem", text: "Your c8 bishop is boxed in by e6. ...b6 and ...Bb7 gives it the long diagonal.", arrows: [["c8", "b7", "b"]] },
    { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6", title: "Free yourself", text: "Later, ...c5 (or ...dxc4 followed by ...c5) opens lines and ends White's pressure.", arrows: [["c7", "c5", "g"]] }
  ],
  setup: { moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6", target: { d5: "bP", e6: "bP", h6: "bP", b6: "bP", f6: "bN", e7: "bB", g8: "bK", f8: "bR" } },
  plans: {
    you: ["Hold d5 with ...e6 and ...Nf6.", "Develop the c8 bishop with ...b6 and ...Bb7.", "Free your game with ...c5 or ...e5."],
    them: ["Pressure d5 with Nc3, Bg5 and Qc2.", "Minority attack (b4–b5) after cxd5.", "A central push with e4."]
  },
  replies: [
    { name: "3.Nc3", moves: "d4 d5 c4 e6 Nc3", answer: ["Nf6", "Be7"], text: "Develop with ...Nf6 and ...Be7." },
    { name: "3.Nf3", moves: "d4 d5 c4 e6 Nf3", answer: ["Nf6"], text: "...Nf6: the same setup." },
    { name: "Exchange: 3.cxd5", moves: "d4 d5 c4 e6 cxd5", answer: ["exd5"], text: "Recapture with the e-pawn: your c8 bishop is now free. This is the Carlsbad structure." }
  ],
  traps: [
    { kind: "spring", name: "The Elephant Trap", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5", line: "Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8", text: "White grabbed your d5 pawn, thinking your knight is pinned. Punish it.", after: "...Nxd5! gives up the queen, but ...Bb4+ wins it back and you come out a piece for a pawn ahead. (4...Nbd7 is what sets this trap.)" }
  ],
  quiz: [
    { step: 0, type: "choice", moves: "d4 d5 c4 e6", q: "What is the downside of ...e6?", options: ["It blocks the c8 bishop", "It weakens your king", "It loses a pawn"], answer: 0, why: "That's why Black plans ...b6 and ...Bb7, or ...dxc4 and ...c5." },
    { step: 1, type: "square", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5", q: "Where does your c8 bishop go after ...b6? Tap it.", answer: ["b7"], why: "On b7 it gets the long diagonal." },
    { step: 2, type: "move", moves: "d4 d5 c4 e6 cxd5", q: "White traded on d5. Recapture the right way.", answer: ["exd5"], why: "...exd5 frees your c8 bishop." }
  ]
}
];

var STRUCTURES = [
  { id: "open-e5", name: "Open centre (e4 vs e5)", orient: "white", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5",
    summary: "Both sides have a pawn in the centre and the game opens quickly. Pieces move fast and tactics come early.",
    features: ["Quick development wins: every move counts.", "f7 and f2 are weak until you castle.", "The d-pawn break (d4 for White, ...d5 for Black) opens the game."],
    plans: { white: ["Develop fast and castle.", "Prepare d4 with c3.", "Aim pieces at f7."], black: ["Challenge with ...d5 when possible.", "Trade White's c4 bishop.", "Keep e5 defended."] },
    arrows: [["c4", "f7", "g"], ["c5", "f2", "r"], ["d2", "d4", "g"]], guides: ["italian", "ruy", "vienna"] },
  { id: "carlsbad", name: "Carlsbad structure", orient: "white", moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5",
    summary: "White has traded the c-pawn for Black's e-pawn. White's a and b pawns face Black's a, b and c pawns.",
    features: ["Minority attack: White's two queenside pawns attack Black's three to leave a weak pawn.", "Black has a strong pawn on d5 and play on the kingside.", "The e4 square is a great post for a black knight."],
    plans: { white: ["Minority attack: b4–b5.", "Rooks to b1 and c1.", "Or f3 and e4 for a central push."], black: ["Kingside attack with ...Ne4 and ...f5.", "Trade White's light bishop with ...Bf5.", "Meet b5 so you don't get a weak c-pawn."] },
    arrows: [["b2", "b4", "g"], ["b4", "b5", "g"], ["f6", "e4", "r"]], guides: ["qg", "qgd"] },
  { id: "iqp", name: "Isolated queen's pawn", orient: "white", moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 Nxd5 e3 Nc6 Bc4 cxd4 exd4",
    summary: "White's d4 pawn has no pawn neighbours. It gives space and open lines now, but it can become weak later.",
    features: ["Great squares for White's knights on e5 and c5.", "d5, in front of the pawn, is a perfect blockade square for Black.", "Middlegame: good for the pawn's owner. Endgame: good for the other side."],
    plans: { white: ["Attack the king while pieces are on: Bd3, Qe2, Rd1, Ne5.", "Break with d4–d5 at the right moment.", "Avoid piece trades."], black: ["Blockade d5 with a knight.", "Trade pieces to reach an endgame.", "Pile up on the d4 pawn."] },
    arrows: [["f3", "e5", "g"], ["d4", "d5", "g"]], marks: ["d5", "d4"], guides: ["qg", "qgd"] },
  { id: "french", name: "French chain", orient: "white", moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3",
    summary: "Locked pawn chains: White's d4–e5 against Black's e6–d5.",
    features: ["Play on the side your chain points to.", "Attack the other chain at its base.", "Black's c8 bishop is the problem piece."],
    plans: { white: ["Kingside space and attack (Bd3, Qg4, h4).", "Hold d4 with c3, Nf3 and Be3."], black: ["Hit d4 with ...c5, ...Nc6, ...Qb6 and ...Nf5.", "Break with ...f6.", "Trade the bad bishop."] },
    arrows: [["c5", "d4", "g"], ["f7", "f6", "g"]], guides: ["french"] },
  { id: "caro", name: "Caro-Kann structure", orient: "black", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6",
    summary: "White has a pawn on d4 against Black's c6 and e6: space against solidity.",
    features: ["Black has no weaknesses.", "White has more space in the centre.", "Black's breaks are ...c5 and ...e5."],
    plans: { white: ["Use the space; push h4–h5 to harass the g6 bishop.", "Put a knight on e5."], black: ["Develop calmly: ...Nd7, ...Ngf6 and ...e6.", "Free the game with ...c5 or ...e5."] },
    arrows: [["h2", "h4", "r"], ["c6", "c5", "g"]], guides: ["caro", "scandi"] },
  { id: "open-sicilian", name: "Open Sicilian", orient: "black", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
    summary: "White has the e-pawn and space. Black has two central pawns and the half-open c-file.",
    features: ["Opposite plans: White attacks the king, Black attacks the queenside.", "The d5 square and Black's ...d5 break are key.", "Black's c-file pressure on c3."],
    plans: { white: ["Kingside pawn storm: f4, g4–g5.", "A knight on d5."], black: ["...b5, ...Bb7 and a rook on c8.", "Break with ...d5.", "Sometimes give up the exchange on c3 (advanced)."] },
    arrows: [["b7", "b5", "g"], ["g2", "g4", "r"]], guides: ["sicilian"] },
  { id: "kid", name: "King's Indian locked centre", orient: "black", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7",
    summary: "The centre is locked by White's d5 and e4 against Black's d6 and e5. It becomes a race on opposite wings.",
    features: ["Each side attacks where its pawns point.", "White plays on the queenside with c5; Black on the kingside with ...f5.", "Speed matters: it's a race."],
    plans: { white: ["Push c4–c5 and b4.", "Open the c-file and land on c7."], black: ["...Ne8 or ...Nd7, then ...f5–f4 and ...g5.", "Bring every piece to the kingside."] },
    arrows: [["f7", "f5", "g"], ["c4", "c5", "r"]], guides: ["kid"] },
  { id: "london", name: "London pyramid", orient: "white", moves: "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2",
    summary: "White's pawns on c3, d4 and e3 form a pyramid, with the dark bishop outside it on f4.",
    features: ["Very solid: d4 is hard to attack.", "White's plan is the same every game.", "b2 can be a target for ...Qb6."],
    plans: { white: ["Ne5, Bd3 and a kingside attack.", "The e3–e4 break when ready."], black: ["...Qb6 hitting b2.", "...c4 to grab queenside space.", "Trade White's dark bishop."] },
    arrows: [["f3", "e5", "g"], ["d8", "b6", "r"]], guides: ["london"] }
];
