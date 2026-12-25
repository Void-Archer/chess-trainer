# Opening Trainer

## 1. What this is

A chess opening trainer in a web page, built to teach openings through **ideas, not memorised move lists**. You learn what each side wants, where your pieces belong and which traps to know, so you can find good moves yourself when your opponent leaves the book.

**Learn** (its own tab, so it never gets in the way of opening training) is a path of 7 courses and 61 lessons, from the rules to about 1300: 1. Chess basics (~400), 2. Keep your pieces safe (~600), 3. Checkmate patterns (~800), 4. Tactics (~1000), 5. Opening principles (~1100), 6. Endgames (~1200), 7. Think like a 1300 player (~1300). On the first visit, Home asks whether you know the rules; "Teach me chess" opens Learn. After the basics, most lessons are a concept question, then real positions from the Lichess puzzle database (CC0, in `learnpos.js`) where the opponent's move plays first and you find the rest, then **Practice** opens up to 40 more puzzles on the same theme (`puzzles/learn.json`). Each course also links to the matching puzzle level. Courses are in `learn.js`, the lesson player in `basics.js`, and every lesson is checked by the chess rules when the app starts.

**Chess basics** is 14 short hands-on lessons: the board, each piece (collect stars by moving it), capturing and piece values, check, checkmate, castling, en passant, draws, and how to start a game. Every task is something you do on the board; a wrong move buzzes and goes back, and after two misses a hint shows. Each lesson gives 1 to 3 stars (3 for no mistakes; in star tasks, each move more than needed counts as a mistake), counts toward your day streak and syncs with your account. The last lesson ends with your first game against the level 1 bot. Lessons live in `basics.js`; every position is checked by the chess rules when the app starts.

**Choosing openings (Home):** choose how you like to play, attacking or solid. The app suggests three openings that work together: one as White, one against 1.e4 and one against 1.d4.

**Courses:** 12 short courses (about 10 minutes each).
- As White: Italian Game, Ruy Lopez, Vienna Game, London System, Queen's Gambit, English Opening.
- As Black against 1.e4: Sicilian, French, Caro-Kann, Scandinavian.
- As Black against 1.d4: King's Indian, Queen's Gambit Declined.

Each course has five steps, shown at the top with a tick for each one you finish:
1. **The idea:** a short animated story with arrows on the board, then both sides' plans.
2. **Your setup:** faint pieces show where your pieces belong. Put them there in any sensible order; the trainer replies with normal moves. A move that hangs a piece is taken back with a warning.
3. **Their replies:** the most common answers from your opponent, and what fits your plan against each.
4. **Traps:** spring the traps you can win with, and see (then avoid) the ones aimed at you.
5. **Play it:** a real 10-move game against the trainer. It starts with one of the opening's common replies, then plays real engine moves. Every move you make is checked by a chess engine (Stockfish), not against a fixed plan: book moves and good moves score, inaccurate moves and mistakes are pointed out with the stronger move, and a move that loses material is taken back. **Hint** suggests the opening's own move while you are still in theory, and otherwise a strong engine move, preferring one that builds the opening's setup.

Every step has **Hint** (first the piece, then an arrow) and **Show me**. Short quiz questions in the courses come back later in **Review**, timed by spaced repetition, so the plans stay fresh. **Pawn structures** has 8 lessons (open centre, Carlsbad, isolated queen's pawn, French chain, Caro-Kann, open Sicilian, King's Indian, London) that explain the plans behind many openings at once.

**My lines and Library** (under Openings) are the move-by-move tools for going deeper: the Lichess library of about 3,800 named lines, Learn a line, From memory, Single moves, Line puzzles and PGN import/export. These are described below.

Course content (lines, plans, traps) lives in `guides.js`; the lesson code is in `lessons.js`. Every move in the courses and lessons is checked by the chess rules when the app runs on your own computer (localhost), and any problem is reported in the browser console. The engine is Stockfish 10 (GPL), loaded at runtime from jsDelivr and run in the page; without internet, Play it only checks that you don't hang pieces. Piece images: the cburnett set from the Lichess project, by Colin M.L. Burnett (CC BY-SA 3.0), loaded from jsDelivr. Without internet the app falls back to plain piece symbols.

**Home** starts with **Today, about 10 minutes**: one button that takes you through opening ideas that are due, your mistakes, five puzzles and your next lesson or course step. A strip under the menu shows how far you are and leads to the next part; ✕ stops it. Below it is what else is waiting: a running game or challenge comes first, then your last game, a course step your last game missed, or your weak spot.

**Your opening in your own games:** the analysis of every game says whether you followed one of the courses, on which move you left it and what the course plays there, or that you walked into one of its traps. A button opens that step of the course. Another sensible move order does not count as leaving.

**Your mistakes** collects puzzles you miss (in Puzzles and in Learn lessons) and the worst mistakes from games you analyse. Each one comes back later that day, after a day and after 4 days, until you have found the right move three times. Open it from Home, Review, Puzzles or the end of an analysis.

### Arrows, highlights and stepping through moves

On every board you can mark things up like on chess.com: **right-click** a square to highlight it, and **right-drag** to draw an arrow. You can also **left-drag** from an empty square (or a piece you can't move) to draw an arrow, which works on phones too. Hold Shift for green, Ctrl for blue, Alt for yellow. Doing the same again removes it; a left click on the board, or a new move, clears them all. In games, lessons and the analysis, **⏮ ◀ ▶ ⏭** (or ← and →) step back and forth through the moves; you can move again once you are back at the latest position. In lessons, ← at the first move goes back a card. Every board shows its coordinates (ranks on the left edge, files along the bottom). In games and the analysis, each player's name shows the pieces they have captured and, for the player ahead, how many points up they are (pawn 1, knight and bishop 3, rook 5, queen 9).

### Play and game analysis

**Puzzles** (its own tab) starts with **Find your level**: 10 puzzles, one try each. After that, **Puzzles at your level** follows your results: every puzzle moves your puzzle rating, and the next one is chosen to fit it. **What you find and what you miss** keeps your last 20 answers per kind (forks, back-rank mates, free pieces, rook endgames and so on) and links the weakest kind to its practice pack. The app works out the kind from the solution; when it is not sure, the puzzle is not counted. This code is in `coach.js`.

You can also pick a level yourself, 1 to 10. Level 1 is for brand-new players: one move to find, either a free piece or a mate in one. Level 10 is puzzles rated 2250 and up. Each level has 1,000 puzzles from the Lichess puzzle database (free to use, CC0), stored in `puzzles/1.json` to `puzzles/10.json` and loaded only when you pick that level. Your opponent makes the first move; you find the rest. Any checkmate counts. Hint lights up the piece to move; Show solution plays it out. A puzzle solved with no wrong move and no hint adds to your streak, and 10 in a row suggests the next level. Each level remembers where you are, and puzzles count toward your day streak. Code lives in `tactics.js`.

The **Play** tab has four ways to get a game, and every finished game gets a full analysis:

- **Play people:** play other people on this site. You need an account and a username (only the username is ever shown to others, never your email). **Add friends** by username; they accept your request. Friends show a green dot when online. **Challenge** a friend with a time control (3+2, 5+0, 10+0 or 15+10) and a colour; challenges expire after 10 minutes. **Quick match** pairs you with anyone looking for the same time control; after 30 seconds with nobody found it offers a bot game meanwhile. Each player has 30 seconds for their first move, or the game is aborted, and the clocks start after both first moves. Resign, draw offers, abort (before both sides have moved) and **Rematch** work as usual. A refresh, or opening the site on another device, takes you back to a running game. If your opponent leaves, their clock keeps running and the game ends when it runs out. One game at a time. No engine help during a game. Code lives in `online.js`; the server side is a one-time SQL file (see section 8).
- **Play a bot:** levels 1 to 10 (level 1 makes loose and sometimes random moves; level 10 is full-strength Stockfish). Pick your colour, and choose which openings the bot plays: any opening, all your openings, or only the courses and studied or imported Repertoire openings you tick. While the game is still in one of them the bot plays its moves, then it plays normally at its level. You can resign or offer a draw (the bot accepts only after move 20 in a level position).
- **Play live on Lichess:** real opponents through your own Lichess account. Chess.com does not let other sites play games for you, so live play uses Lichess's Board API, which is made for this. Sign in on Lichess's own page (this site never sees your password; the sign-in is kept only on this device and never synced). Rapid and classical time controls only (10+0, 10+5, 15+10, 30+0, 30+20), rated or casual. Moves, clocks, draw offers, resign and abort work like on Lichess. No engine help is shown during a live game.
- **Import from chess.com:** type a chess.com username to list its finished games (newest month first; "Load older games" goes back further) and pick one to analyse. Only the username is sent to chess.com.

**Analysis** runs Stockfish on every position (about 0.5 s a move). Each move gets a grade: Brilliant (!!, a sound sacrifice), Great (!, the only good move), Best (★), Excellent, Good, Book (a known opening move), Inaccuracy (?!), Mistake (?), Miss (letting an opponent's error go) and Blunder (??). You see an accuracy score for each side, the counts of each grade, a graph of who was better (tap it to jump), and for weak moves a green arrow with the better move. Every inaccuracy, mistake, miss and blunder comes with a reason in plain words, worked out from the engine's lines: whether it allows a forced mate (with the mating line), loses material (which piece, and the line that wins it), misses a chance to win material or a mate, or simply hands over the initiative, plus how the position changes (for example "from about equal to losing"). A red arrow shows the opponent's best reply. Great (!) is kept for real only-moves: taking a piece that was left hanging, recapturing, getting out of check and mate in one count as Best. Once a game is decided, throwing away material still counts as a mistake or blunder. Use ← and → to step through the game, and **Next mistake** to jump between your errors. The last 30 games are kept and sync with your account. Play code lives in `play.js`.

### The repertoire tools

The app downloads the full Lichess library of named openings by itself (about 3,800 lines), so you can search for any opening, step through it move by move in **Learn a line**, play it in **From memory**, test single positions in **Single moves**, and solve **Line puzzles** taken from your own lines. The **My lines** page shows what is due and how well you know each opening. Spaced repetition decides when lines and moves come back. You can also bring your own repertoire as PGN (see **My repertoire** below); without one you never need to type in any moves. The Lichess library names each line only up to the move that gives it its name, so most lines are about 5 moves each. To let you practise what happens next (how to punish a trap, or how the play goes on), the app adds a **follow-up** to every line: up to 14 more half-moves from the Lichess cloud engine's main line from the line's last position. Follow-ups download the first time you open an opening or a line, need internet that one time, and are then saved on the device. They are shown in italic gold on line cards and in the move lists, and each line ends on your own move. In a drill of several lines, a line whose full moves were already covered by a line you just drilled clean is skipped.

## 2. Run on Windows

Keep everything in this folder together, including the `puzzles` folder. (Puzzles and the engine need the internet, and puzzles only load from a website, not from a double-clicked file.) Double-click `index.html`. It opens in your browser (Edge or Chrome). The first start needs the internet to download the opening library. After that it works offline in the same browser.

## 3. Put it on your iPhone

1. Put the **whole folder** in a public GitHub repository. Leaving any file out breaks the app.
2. Turn on GitHub Pages: in the repository go to **Settings → Pages**, and deploy from the **main** branch.
3. Open the page URL (it looks like `https://your-name.github.io/your-repository/`) in **Safari**.
4. Tap **Share → Add to Home Screen**.

Open it once from the Home Screen while you have internet. After that it also opens without internet: lessons, courses, the library and the puzzle levels you have opened before all work, and so does the engine if you have used it once. Signing in, playing people and Lichess always need internet.

## 4. Using it

- **My lines** (under Openings): what is due today (From memory, Single moves, Line puzzles, and the line you were last learning), today's stats (moves trained, % right first time, lines completed, day streak), a 14-day history chart, and a table for your White repertoire and one for your Black repertoire: lines learned, % memorised, right and wrong answers, lines to revise, and a **Practise** button for each opening.
- **Library:** every opening has one entry in the list, grouped by first move (1. e4, 1. d4, 1. c4, 1. Nf3, other). Tap an opening to open its page. The page shows **Main lines** first (the opening and its named variations), then **Advanced lines** (deeper sub-variations, grouped under the main line they come from), all on one page. Every line shows its moves and final position, so you never need to open a line to read it. Grey moves are shared with an earlier line; bold moves are what is new. Search by opening, variation or ECO code (for example "Vienna", "Najdorf" or "B12"). The menu next to the search shows all openings, only lines you study, your White or Black repertoire, your favourite openings (tap ☆ next to an opening's name), or your imported lines. Tick **Study** on the lines you want to learn. Choose **White** or **Black** for each line, or **Play every line as** for the whole opening: that is the side you play in Learn and Single moves. Tap a line's board or **Learn** to step through it, or **From memory** to test it straight away.
- **Study all main lines** / **Study all advanced lines** on an opening's page tick **Study** on every line in that section at once, so they all go into the From memory and Single moves queues. Press the same button again (it then reads **✓ Studying all … lines · undo**) to untick them all.
- **Learn a line** walks through a line. On your turn the move to play is highlighted: play it on the board yourself (drag, or tap then tap), and the trainer answers with the opponent's move. Play a different move and it is flagged and taken back. Under the note, **Other moves here** lists the other moves the opening's lines play from this position; tap one to switch to that line. On an opening's page, **Learn all main lines** or **Learn all advanced lines** starts a run through every line in that section: keep pressing **Next** and it moves on to the next line by itself. **Back** takes one move back, **Reset** goes to the start, **Flip** turns the board round, **Previous line** / **Next line** jump between lines, and **Skip to new moves** jumps past the moves a line shares with an earlier one. Tap any move in the move list to jump there. On a keyboard: ← → step through moves, ↑ ↓ change line. Every move comes with a note that explains it: what it develops or attacks, pins, defences, centre control, gambits, and which named opening the position is. Next to the note is a short analysis of the position: material, development, centre, kings and loose pieces. The app works these notes out from the position itself. Above the note is an **engine box** with the Lichess cloud evaluation of the position (for example +0.25: positive numbers favour White), a bar showing who stands better, whether the move just played was the engine's top choice or what it preferred instead, and its best move now. The engine box needs internet. Evals you have already seen are saved, so they still show offline. Lichess only stores evals for common positions, so a very rare position may show none. Learn never changes your progress.
- **From memory** (used to be called Practice) tests you on whole lines.
  It gives you every studied line that is due today (or one line, from a line's **From memory** button or **Play it from memory** in Learn a line). On an opening's page, **Practise all main lines** and **Practise all advanced lines** go through every line in that section, one after another; in Learn, **Practise all … lines** does the set you are learning. Drag a piece, or tap it and then tap a square with a grey dot. The opponent's moves play by themselves. A wrong move is flagged in red and taken back, and you try again. **Hint** shows which piece to move (press it twice to see the square too); **Show move** plays the right move and explains it. Wrong moves, hints and shown moves all count as mistakes. **Branch points:** sometimes two of your lines reach the same position but play different moves there (for example the Brooklyn line plays 2. e5 and the Krejcik line 2. Bc4). The board can't tell you which line you are in, so From memory says **Branch point**, names the line, and highlights its move; this does not count as a mistake. If you play the other line's move anyway, it says so and lets you play this line's move, also with no mistake. Single moves and Line puzzles accept a move from any of your lines. **Flip** turns the board. When you reach the end of the line with any mistakes, you get a list of them and **Play it again**: the line repeats until you play it with no mistakes. Only then is it marked **✓ Learned** and you can go on to the next line. Use ◀ ▶ to step back and forward through the moves played so far. On a keyboard: ← → step, H hint, Enter play again or next line.
- **Single moves** (used to be called Drill) shows single positions from the lines you have practised, in mixed order, and asks for your move: one try, no hints. Moves you forgot come first, then the least well remembered, then new positions from early moves to later ones. While your streak is under 5, the last two moves are played out first so you can see how the position came about; after that, positions appear straight away. A wrong answer shows the right move, which you then play, and the position comes back in 10 minutes. A right answer moves on by itself. **Show answer** counts as wrong. If your repertoire plays two different moves in the same position (a transposition), either counts as right. A round is 20 positions.
- **Line puzzles** are positions from your own lines where your move captures or gives check. Find the move, then read why it works (the move's explanation, any PGN comment and the engine eval if it has been loaded). A round is 10 puzzles.
- **My repertoire (PGN):** **Import PGN** in the Library takes pasted PGN or .pgn files, for example a Lichess study, a ChessBase or ChessReps export, or lines you typed in yourself. Each variation in brackets becomes its own line, and {comments} become notes shown in Learn, From memory, Single moves and Line puzzles. Moves are imported exactly as written: the app adds no engine follow-ups to them and never changes them. Choose the repertoire's name and the side you play (or let the PGN's Orientation header decide). Importing into the same name again adds only new lines. Illegal moves are skipped and reported. Each imported repertoire is an opening under **My repertoire (imported)** with **+ Add lines**, **Export as PGN** and **Delete this repertoire**; each line has **Remove**. **Account → Download my repertoire (PGN)** saves every line you study, one game for White and one for Black.

**Sounds:** moves click like wood, captures click harder, check rings, castling clicks twice, a wrong move buzzes, a clean run chimes, and buttons tick softly. Turn them off under **Account → Sound**. On a phone, sound starts after your first tap and follows the silent switch.

## 5. How progress works

**Lines (From memory):** Every line has a level, called a box, from 0 to 8. When you practise a line with no mistakes, it moves up one box and comes back after 1, 3, 7, 14, 30, 60, 120 or 240 days (box 1 to box 8). Gaps of a week or more vary by about 10% so lines learned together don't all return on one day. A mistake moves the line back one box (never below box 1 once it has reached it) and makes it due tomorrow. Only your first run of a line in a From memory session counts for this; the extra runs until you get it clean are practice. Practising a line before it is due does not move it further away.

From memory gives you due reviews first (most overdue first), then new lines, shorter ones first so a line comes before its branches. Openings are mixed together. **Daily limits** (under **Account**) cap how many lines you get a day: 30 lines and 5 new ones unless you change them. When you reach the limit, **Keep going anyway** carries on. If a line branches off a line you have already learned, the shared moves are played for you and you start where it branches. **Reset progress** in the Library sets every line back to the start, on every device you are signed in on. It keeps your Study ticks, imported repertoires and favourites.

**Moves (memory %, Single moves, Line puzzles):** every position where you must find a move has its own memory card, shared by all lines that reach that position. Cards use FSRS-4.5 spaced repetition with its standard weights. A move played right first time counts as good, a move found after a hint counts as hard, and a wrong move or a shown answer counts as forgotten. The card then comes back when your chance of remembering it should have fallen to about 90%; a forgotten move comes back in 10 minutes. From memory, Single moves and Line puzzles all update the same cards. An opening's **% memorised** is the share of its positions you should still remember right now (a recall chance of 85% or more), so it slowly falls if you stop training.

## 6. Where your data lives

Without an account, progress lives only in this browser on this device. Clearing the browser's site data deletes it. Imported repertoires, favourites, memory cards and training history are saved with your progress. Use **Account → Download backup** to keep a copy, and **Load backup** to bring it back or move it to another device (it is merged, newest change wins).

With an account, progress is also saved to the app's Supabase database and synced to every device where you sign in. It syncs when you sign in, a second or two after each change, and when you come back to the tab. Only your email, your password (stored hashed by Supabase) and your progress are stored. Each person can read and change only their own progress. **Account → Delete my account** removes the account and everything stored with it (it needs the SQL in section 8). The page **Privacy and credits**, linked at the bottom of every page, says the same in plain words. If someone else signs in on the same device, they get their own progress; yours comes back when you sign in again.

The app also sends the board position (never anything about you) to Lichess for engine evaluations and follow-up moves, and downloads the engine, piece images and the Supabase sign-in code from jsDelivr. The opening library and the chess rules are part of the app (folders `openings` and `lib`). **Never replace the files in `openings`**: progress is stored by row number, so newer files would move people's progress to other lines.

## 7. Accounts: one-time setup (for whoever hosts the app)

Accounts are off until the app is connected to a free Supabase project. Do this once:

1. Sign up at https://supabase.com and create a new project (any name, a strong database password, the nearest region).
2. In the project, open **SQL Editor**, paste this and press **Run**:

   ```sql
   create table public.progress (
     user_id uuid primary key references auth.users (id) on delete cascade,
     data jsonb not null default '{}'::jsonb,
     updated_at timestamptz not null default now()
   );
   alter table public.progress enable row level security;
   grant usage on schema public to authenticated;
   grant select, insert, update on public.progress to authenticated;
   create policy "read own progress" on public.progress for select to authenticated
     using ((select auth.uid()) = user_id);
   create policy "add own progress" on public.progress for insert to authenticated
     with check ((select auth.uid()) = user_id);
   create policy "change own progress" on public.progress for update to authenticated
     using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
   ```

   Row level security is what stops one person reading another's progress. Do not skip it.
3. Open **Authentication → URL Configuration**. Set **Site URL** to the address where the app is hosted (for example `https://your-name.github.io/your-repository/`), and add the same address under **Redirect URLs**. The confirm-your-email and reset-password links go there.
4. Open **Project Settings → API** and copy the **Project URL** and the **anon / publishable key**. Put them in `index.html` near the top of the script:

   ```js
   var SUPABASE_URL = 'https://abcdefgh.supabase.co';
   var SUPABASE_ANON_KEY = 'eyJ...';
   ```

   The anon key is meant to be public. Never put the **service_role** / secret key in the page: it bypasses row level security.
5. Upload the updated `index.html` to your host again. The **Account** button now offers **Create account**, **Sign in** and **Forgot password**.

Supabase sends confirmation emails itself, with a low hourly limit on the free plan. If many people sign up, set up your own email sender under **Authentication → Emails → SMTP**, or turn off **Confirm email** under **Authentication → Sign In / Providers → Email**.

## 8. Play people: one-time setup

Playing people needs the accounts setup above, plus one more SQL script. In Supabase open **SQL Editor → New query**, paste the whole of `multiplayer.sql` (kept next to the design notes, in `chess-trainer-notes/`, not in the app folder) and press **Run**. It is safe to run again. Then run `multiplayer-update-1.sql` from the same folder in the same way: it adds account deletion and fixes draw offers. The first script creates the tables for usernames, friends, challenges, the quick-match queue and games, turns on row level security (players can only read their own friends, challenges and games; all changes go through functions that check who is calling), and turns on live updates for those tables.

Limits: move legality is checked in the players' browsers, not on the server, and the browser of the player who delivers mate reports it. That is fine while there are no ratings; add a server-side check before adding ratings.
