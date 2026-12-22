/* Play people: usernames, friends, challenges, quick match and live games between players of this site.
   Server side: chess-trainer-notes/multiplayer.sql (tables, row level security, functions). Every change goes through
   a Supabase function (sb.rpc); live updates come from Realtime (postgres_changes) and who is online from Presence.
   Moves are checked for legality here in the browser; the server checks players, turn order and clocks.
   Loaded before the main script: no main-script calls at top level. */
var ON = { uid: null, me: undefined, friends: [], challenges: [], active: [], online: {}, queue: null, form: null, msg: '', msgCls: '', chans: [], gameChan: null, offset: 0, busy: false };
var ON_TCS = [[3, 2], [5, 0], [10, 0], [15, 10]];
var ON_REASON = { checkmate: 'Checkmate.', time: 'Time ran out.', agreement: 'Draw agreed.', stalemate: 'Stalemate.', repetition: 'Draw by repetition.',
  insufficient: 'Draw: not enough material.', fifty: 'Draw (50-move rule).' };

function onRpc(name, args) {
  return sb.rpc(name, args || {}).then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; });
}
function tcText(m, i) { return m + '+' + i; }
function onFail(e) { ON.msg = netMsg(e); ON.msgCls = 'bad'; onRefresh(); }
function onIncoming() { return ON.challenges.filter(function (c) { return c.to_id === ON.uid && Date.now() - Date.parse(c.created_at) < 6e5; }); }
function onRefresh() {
  var n = onIncoming().length;
  $id('tab-play').innerHTML = 'Play' + (n ? ' <span class="badge" aria-label="' + n + ' waiting">' + n + '</span>' : '');
  if (currentTab === 'hub') renderHub();
  if (currentTab === 'play' && playView === 'people') renderPeople(); if (currentTab === 'play' && playView === 'menu') renderPlay('menu');
}

// called (deferred) on every sign-in change
function onlineAuth() {
  var uid = sbUser ? sbUser.id : null;
  if (uid === ON.uid) return;
  ON.chans.forEach(function (c) { sb.removeChannel(c); });
  if (ON.gameChan) { sb.removeChannel(ON.gameChan); ON.gameChan = null; }
  if (ON.queue) clearInterval(ON.queue.timer);
  if (P && P.live === 'online') { clearInterval(P.clockTimer); P = null; if (currentTab === 'game') go('#/play'); } // signed out or switched account
  ON.chans = []; ON.uid = uid; ON.me = undefined; ON.friends = []; ON.challenges = []; ON.active = []; ON.online = {}; ON.queue = null;
  if (!uid) { onRefresh(); return; }
  var mine = sb.channel('mine-' + uid)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'challenges', filter: 'to_id=eq.' + uid }, onChallengeEvent)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'challenges', filter: 'from_id=eq.' + uid }, onChallengeEvent)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'a=eq.' + uid }, onLoadFriends)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships', filter: 'b=eq.' + uid }, onLoadFriends)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'games', filter: 'white=eq.' + uid }, onNewGame)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'games', filter: 'black=eq.' + uid }, onNewGame)
    .subscribe();
  ON.chans.push(mine);
  onLoadAll();
}
function onLoadAll() {
  var uid = ON.uid;
  return sb.from('profiles').select('username').eq('id', uid).maybeSingle().then(function (r) {
    if (uid !== ON.uid) return;
    if (r.error) throw new Error(/does not exist|could not find/i.test(r.error.message) ? 'Online play is not set up on the server yet.' : 'Online play is not available: ' + r.error.message + '.');
    ON.me = r.data ? r.data.username : null;
    if (ON.me) { onPresence(); return Promise.all([onLoadFriends(), onLoadChallenges(), onLoadActive()]); }
  }).then(onRefresh).catch(function (e) { if (uid !== ON.uid) return; ON.setupErr = e.message; if (ON.me === undefined) ON.me = null; onRefresh(); });
}
function onPresence() {
  if (ON.chans.some(function (c) { return c.topic === 'realtime:online'; })) return;
  var ch = sb.channel('online', { config: { presence: { key: ON.uid } } });
  ch.on('presence', { event: 'sync' }, function () {
    var st = ch.presenceState(), on = {};
    Object.keys(st).forEach(function (k) { on[k] = true; });
    ON.online = on;
    if (currentTab === 'play' && playView === 'people') renderPeople();
    if (P && P.live === 'online' && !P.over && currentTab === 'game') onPresenceNote();
  }).subscribe(function (s) { if (s === 'SUBSCRIBED') ch.track({ username: ON.me }); });
  ON.chans.push(ch);
}
function onLoadFriends() {
  if (!ON.uid) return Promise.resolve();
  return onRpc('my_friends').then(function (d) { ON.friends = d || []; onRefresh(); }).catch(function () {});
}
function onLoadChallenges() {
  var since = new Date(Date.now() - 10 * 60000).toISOString();
  return sb.from('challenges').select('*').eq('status', 'pending').gt('created_at', since).order('created_at').then(function (r) {
    if (!r.error) { ON.challenges = r.data || []; onRefresh(); }
  });
}
function onLoadActive() {
  return sb.from('games').select('*').eq('status', 'active').then(function (r) {
    if (r.error) return;
    ON.active = r.data || [];
    ON.active.forEach(function (g) { onRpc('check_game', { p_game: g.id }).catch(function () {}); }); // ends ones whose clock ran out
    onRefresh();
  });
}
function onChallengeEvent(p) {
  var c = p.new || {};
  if (c.to_id === ON.uid && c.status === 'pending' && p.eventType === 'INSERT') { toast(c.from_name + ' challenges you'); sfx('check'); }
  if (c.from_id === ON.uid && c.status === 'declined') { ON.msg = c.to_name + ' declined your challenge.'; ON.msgCls = ''; if (P && P.live === 'online' && P.over) { P.msg = ON.msg; renderGame(); } }
  if (P && P.live === 'online' && P.over && P.row && c.from_id === (P.side === 'w' ? P.row.black : P.row.white) && c.to_id === ON.uid) { // a rematch offer from the last opponent
    P.rematchId = c.status === 'pending' ? c.id : null;
    if (currentTab === 'game') renderGame();
  }
  onLoadChallenges();
}
function onNewGame(p) {
  var g = p.new;
  if (!g || g.status !== 'active' || (P && P.gameId === g.id)) return;
  if (ON.queue) onStopSeek(true);
  onOpenGame(g.id, g);
}

/* ---------- the People screen ---------- */
function onlineResumeHtml() {
  if (!ON.uid || (P && P.live === 'online' && !P.over)) return '';
  var g = ON.active[0];
  return g ? '<section class="panel cont"><h3>Game in progress</h3><button type="button" class="primary" data-pl="pp-resume" data-id="' + g.id + '">Back to your game vs ' + esc(g.white === ON.uid ? g.black_name : g.white_name) + '</button></section>' : '';
}
function renderPeople() {
  var typing = document.activeElement, keep = typing && /^pp(Add|Name)$/.test(typing.id) ? { id: typing.id, a: typing.selectionStart, b: typing.selectionEnd } : null;
  var vals = ['ppAdd', 'ppName'].map(function (i) { return $id(i) ? $id(i).value : ''; });
  drawPeople();
  ['ppAdd', 'ppName'].forEach(function (i, k) { if ($id(i) && vals[k]) $id(i).value = vals[k]; }); // a friend coming online must not wipe what you are typing
  if (keep && $id(keep.id)) { $id(keep.id).focus(); $id(keep.id).setSelectionRange(keep.a, keep.b); }
}
function drawPeople() {
  var el = $id('playBody');
  var head = '<div class="ghead"><button type="button" class="ghost" data-pl="menu">◀ Play</button></div><h1 class="ptitle">Play people</h1>';
  var msg = ON.msg ? '<div class="gstat ' + ON.msgCls + '" role="status">' + esc(ON.msg) + '</div>' : '';
  if (!cloudOn() || !sb) { el.innerHTML = head + '<div class="gstat">Playing people needs an internet connection. Reload the page once you are online.</div>'; return; }
  if (!sbUser) {
    el.innerHTML = head + '<section class="panel"><p class="lead">Add friends, challenge them, or get matched with another player for a quick game.</p>' +
      '<p class="muted">You need a free account so other players can find you. Only your username is shown, never your email.</p>' +
      '<button type="button" class="primary big" data-pl="pp-signin">Sign in or create an account</button></section>';
    return;
  }
  if (ON.me === undefined) { el.innerHTML = head + '<div class="msg">Loading…</div>'; return; }
  if (ON.setupErr && !ON.me) { el.innerHTML = head + '<div class="gstat bad">' + esc(ON.setupErr) + ' Reload the page to try again.</div>'; return; }
  if (!ON.me) {
    el.innerHTML = head + msg + '<section class="panel"><h3>Choose a username</h3><p class="muted">This is how friends find you and what opponents see. 3 to 20 letters, digits or _.</p>' +
      '<div class="row"><input id="ppName" class="field" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Username" placeholder="Username">' +
      '<button type="button" class="primary" data-pl="pp-setname">Save</button></div></section>';
    return;
  }
  var inC = ON.challenges.filter(function (c) { return c.to_id === ON.uid; }), outC = ON.challenges.filter(function (c) { return c.from_id === ON.uid; });
  var friends = ON.friends.filter(function (f) { return f.status === 'accepted'; }), inReq = ON.friends.filter(function (f) { return f.status === 'pending' && f.incoming; }),
    outReq = ON.friends.filter(function (f) { return f.status === 'pending' && !f.incoming; });
  friends.sort(function (a, b) { return (ON.online[b.id] ? 1 : 0) - (ON.online[a.id] ? 1 : 0); });
  var colLabel = function (c) { return c.colour === 'random' ? 'random colours' : c.colour === 'white' ? 'they play White' : 'they play Black'; };
  var html = head + '<p class="muted">You are <b>' + esc(ON.me) + '</b>.</p>' + msg + onlineResumeHtml() +
    (inC.length ? '<section class="panel"><h3>Challenges for you</h3>' + inC.map(function (c) {
      return '<div class="pprow"><span><b>' + esc(c.from_name) + '</b> · ' + tcText(c.tc_min, c.tc_inc) + ', ' + colLabel(c) + '</span><span class="row">' +
        '<button type="button" class="primary" data-pl="pp-accept" data-id="' + c.id + '">Accept</button><button type="button" data-pl="pp-decline" data-id="' + c.id + '">Decline</button></span></div>';
    }).join('') + '</section>' : '') +
    '<section class="panel"><h3>Quick match</h3>' + (ON.queue
      ? '<div class="gstat" role="status">Looking for an opponent (' + ON.queue.tc + ')…</div>' +
        (Date.now() - ON.queue.since > 30000 ? '<p class="lead">No one found yet. Keep waiting, or play a bot meanwhile?</p><div class="row"><button type="button" data-pl="pp-cancel">Cancel</button><button type="button" class="primary" data-pl="pp-bot">Play a bot</button></div>'
          : '<button type="button" data-pl="pp-cancel">Cancel</button>')
      : '<p class="muted">Play anyone who is looking for the same time control. Minutes + seconds added per move.</p><div class="row">' + ON_TCS.map(function (t) {
        return '<button type="button" class="primary" data-pl="pp-seek" data-tc="' + t[0] + ',' + t[1] + '">' + tcText(t[0], t[1]) + '</button>';
      }).join('') + '</div>') + '</section>' +
    '<section class="panel"><h3>Friends</h3>' +
    (inReq.length ? inReq.map(function (f) {
      return '<div class="pprow"><span><b>' + esc(f.username) + '</b> wants to be friends</span><span class="row"><button type="button" class="primary" data-pl="pp-fyes" data-id="' + f.id + '">Accept</button><button type="button" data-pl="pp-fno" data-id="' + f.id + '">Decline</button></span></div>';
    }).join('') : '') +
    (friends.length ? friends.map(function (f) {
      var sent = outC.filter(function (c) { return c.to_id === f.id; })[0], on = !!ON.online[f.id];
      var row = '<div class="pprow"><span><i class="dot' + (on ? ' on' : '') + '" aria-hidden="true"></i><b>' + esc(f.username) + '</b> <span class="muted">' + (on ? 'online' : 'offline') + '</span></span><span class="row">' +
        (sent ? '<span class="muted">Waiting for answer…</span><button type="button" data-pl="pp-cancelc" data-id="' + sent.id + '">Cancel</button>'
          : '<button type="button" class="primary" data-pl="pp-form" data-id="' + f.id + '">Challenge</button>') +
        '<button type="button" class="ghost" data-pl="pp-unfriend" data-id="' + f.id + '" aria-label="Remove ' + esc(f.username) + ' from friends">✕</button></span></div>';
      if (ON.form && ON.form.to === f.id && !sent) row += '<div class="ppform"><div class="seg" role="group" aria-label="Time control">' + ON_TCS.map(function (t) {
          var k = t[0] + ',' + t[1]; return '<button type="button" data-pl="pp-ftc" data-tc="' + k + '" aria-pressed="' + (ON.form.tc === k) + '">' + tcText(t[0], t[1]) + '</button>'; }).join('') + '</div>' +
        '<div class="seg" role="group" aria-label="Your colour">' + ['white', 'random', 'black'].map(function (x) {
          return '<button type="button" data-pl="pp-fcol" data-col="' + x + '" aria-pressed="' + (ON.form.colour === x) + '">' + (x === 'random' ? 'Random' : 'I play ' + x[0].toUpperCase() + x.slice(1)) + '</button>'; }).join('') + '</div>' +
        '<div class="row"><button type="button" class="primary" data-pl="pp-send">Send challenge</button><button type="button" class="ghost" data-pl="pp-formx">Cancel</button></div></div>';
      return row;
    }).join('') : '<p class="muted">No friends yet. Add someone by their username.</p>') +
    (outReq.length ? '<p class="muted">Requests sent: ' + outReq.map(function (f) { return esc(f.username) + ' <button type="button" class="linkish" data-pl="pp-unfriend" data-id="' + f.id + '">cancel</button>'; }).join(', ') + '</p>' : '') +
    '<div class="row"><input id="ppAdd" class="field" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Friend\'s username" placeholder="Friend\'s username">' +
    '<button type="button" data-pl="pp-add">Add friend</button></div></section>';
  el.innerHTML = html;
}
function onPeopleClick(a, b) {
  ON.msg = ''; ON.msgCls = '';
  var id = b.dataset.id;
  if (a === 'signin') { $id('tab-account').click(); return; }
  if (a === 'resume') { onOpenGame(id); return; }
  if (a === 'setname') {
    var n = ($id('ppName').value || '').trim();
    onRpc('set_username', { p_name: n }).then(function () { ON.me = n; onPresence(); return Promise.all([onLoadFriends(), onLoadChallenges(), onLoadActive()]); }).then(onRefresh, onFail);
    return;
  }
  if (a === 'add') {
    var u = ($id('ppAdd').value || '').trim();
    if (!u) return;
    onRpc('send_friend_request', { p_username: u }).then(function (r) {
      if ($id('ppAdd')) $id('ppAdd').value = '';
      ON.msg = r === 'accepted' ? 'You and ' + u + ' are now friends.' : r === 'friends' ? 'You are already friends with ' + u + '.' : r === 'pending' ? 'Request already sent.' : 'Friend request sent to ' + u + '.';
      ON.msgCls = 'ok';
      return onLoadFriends();
    }).catch(onFail);
    return;
  }
  if (a === 'fyes' || a === 'fno') { onRpc('respond_friend_request', { p_other: id, p_accept: a === 'fyes' }).then(onLoadFriends, onFail); return; }
  if (a === 'unfriend') {
    var f = ON.friends.filter(function (x) { return x.id === id; })[0];
    if (f && f.status === 'accepted' && !confirm('Remove ' + f.username + ' from your friends?')) return;
    onRpc('remove_friend', { p_other: id }).then(onLoadFriends, onFail);
    return;
  }
  if (a === 'form') { ON.form = { to: id, tc: '10,0', colour: 'random' }; renderPeople(); return; }
  if (a === 'formx') { ON.form = null; renderPeople(); return; }
  if (a === 'ftc') { ON.form.tc = b.dataset.tc; renderPeople(); return; }
  if (a === 'fcol') { ON.form.colour = b.dataset.col; renderPeople(); return; }
  if (a === 'send') {
    var t = ON.form.tc.split(',');
    onRpc('send_challenge', { p_to: ON.form.to, p_tc_min: +t[0], p_tc_inc: +t[1], p_colour: ON.form.colour }).then(function () { ON.form = null; return onLoadChallenges(); }).catch(onFail);
    return;
  }
  if (a === 'cancelc') { onRpc('cancel_challenge', { p_id: id }).then(onLoadChallenges, onFail); return; }
  if (a === 'accept') {
    onRpc('accept_challenge', { p_id: id }).then(function (gid) {
      if (!gid) { ON.msg = 'That challenge has expired.'; onLoadChallenges(); return; }
      if (!P || P.gameId !== gid) onOpenGame(gid);
    }).catch(onFail);
    return;
  }
  if (a === 'decline') { onRpc('decline_challenge', { p_id: id }).then(onLoadChallenges, onFail); return; }
  if (a === 'seek') { onSeek(b.dataset.tc); return; }
  if (a === 'cancel') { onStopSeek(); renderPeople(); return; }
  if (a === 'bot') { onStopSeek(); go('#/play/bot'); }
}
function onSeek(tc) {
  var t = tc.split(','), q = ON.queue = { tc: tcText(t[0], t[1]), since: Date.now(), timer: null };
  renderPeople();
  var got = function (gid) { if (ON.queue === q && gid) { onStopSeek(true); if (!P || P.gameId !== gid) onOpenGame(gid); } };
  onRpc('join_queue', { p_tc_min: +t[0], p_tc_inc: +t[1] }).then(function (gid) {
    if (ON.queue !== q) { onRpc('leave_queue').catch(function () {}); return; }
    if (gid) { got(gid); return; }
    q.timer = setInterval(function () {
      if (ON.queue !== q) return clearInterval(q.timer);
      onRpc('queue_ping').then(function (gid) {
        if (gid) { got(gid); return; }
        return sb.from('match_queue').select('user_id').maybeSingle().then(function (r) { // still in the queue? if not (a throttled tab), join again
          if (ON.queue === q && !r.error && !r.data) return onRpc('join_queue', { p_tc_min: +t[0], p_tc_inc: +t[1] }).then(got);
        });
      }).catch(function () {});
      if (currentTab === 'play' && playView === 'people') renderPeople(); // shows the bot offer after 30 s
    }, 10000);
  }).catch(function (e) { if (ON.queue === q) ON.queue = null; onFail(e); });
}
function onStopSeek(matched) {
  if (ON.queue) clearInterval(ON.queue.timer);
  ON.queue = null;
  if (!matched) onRpc('leave_queue').catch(function () {});
}

/* ---------- a live game (P.live === 'online') ---------- */
function onOpenGame(gid, row) {
  botAway();
  if (ON.gameChan) { sb.removeChannel(ON.gameChan); ON.gameChan = null; }
  if (P && P.clockTimer) clearInterval(P.clockTimer);
  P = { live: 'online', gameId: gid, chess: new Chess(), side: 'w', over: false, busy: true, /* no moves before the real position is here */ sel: null, dots: [], wrongSq: [], flip: false, view: null, msg: 'Connecting…', id: 'on-' + gid, white: 'White', black: 'Black', clock: null };
  ensurePBoard();
  go('#/game');
  var me = P;
  ON.gameChan = sb.channel('game-' + gid)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'games', filter: 'id=eq.' + gid }, function (p) { if (P === me) onApplyRow(p.new, true); })
    .subscribe(function (s) { if (s === 'SUBSCRIBED' && P === me) onFetchGame(); }); // fetch after subscribing so no move is missed
  if (row) onApplyRow(row, false);
}
function onFetchGame() {
  var me = P;
  return sb.from('games').select('*').eq('id', P.gameId).maybeSingle().then(function (r) {
    if (P !== me) return;
    if (r.error || !r.data) {
      P.msg = 'Could not load the game. Check your connection. Trying again…'; P.msgCls = 'bad'; renderGame();
      clearTimeout(ON.retry); ON.retry = setTimeout(function () { if (P === me && !P.over) onFetchGame(); }, 4000);
      return;
    }
    if (!/^Move not sent/.test(P.msg)) { P.msg = ''; P.msgCls = ''; } // the server's copy is current again
    onApplyRow(r.data, false);
  });
}
function onApplyRow(g, live) {
  if (!P || P.live !== 'online' || P.gameId !== g.id) return;
  if (P.row && g.moves.length < P.row.moves.length && g.status === P.row.status) return; // an older copy arriving late
  P.row = g;
  ON.active = ON.active.filter(function (x) { return x.id !== g.id; }).concat(g.status === 'active' ? [g] : []); // so the Play page can lead back to it
  P.side = g.black === ON.uid ? 'b' : 'w';
  P.white = g.white_name; P.black = g.black_name;
  P.tc = tcText(g.tc_min, g.tc_inc);
  P.srcLabel = 'Online ' + P.tc;
  var c = new Chess(), last = null, bad = null;
  for (var i = 0; i < g.moves.length; i++) { last = c.move(g.moves[i]); if (!last) { bad = g.moves[i]; break; } }
  if (bad) {
    if (g.status === 'active') onRpc('finish_game', { p_game: g.id, p_result: null, p_reason: 'invalid' }).catch(function () {});
    onGameOver('invalid'); return;
  }
  P.busy = false;
  var prevLen = P.chess.history().length, sending = P.sending && g.status === 'active' && g.moves.length === P.sending - 1; // my move is on its way: keep showing it
  if (g.moves.length >= P.sending) P.sending = 0;
  if (sending) c = P.chess; else P.chess = c;
  if (g.moves.length > prevLen && last) { $id('pBoard').anim = g.moves.length === prevLen + 1 ? last : null; if (last.color !== P.side) sfxMove(last.san); }
  if (live && g.moves.length > prevLen) ON.offset = Date.now() - Date.parse(g.turn_started_at); // device clock vs server clock, from a fresh update
  P.drawOffered = !!g.draw_offer_by && g.draw_offer_by !== ON.uid;
  P.clock = { w: g.white_ms, b: g.black_ms };
  if (g.status === 'over') { onGameOver(g.reason, g.result); return; }
  if (g.moves.length > prevLen || P.msgCls !== 'bad') { P.msg = ''; P.msgCls = ''; }
  if (g.moves.length < 2) P.msg = c.turn() === P.side ? 'Make your first move: you have 30 seconds.' : 'Waiting for your opponent\'s first move.';
  else if (g.draw_offer_by === ON.uid && !P.msg) P.msg = 'Draw offered. Waiting for an answer.';
  onPresenceNote();
  if (!sending) onReportEnd();
  onClockRun();
  renderGame();
}
// the game ended on the board: the player who made the last move reports it (a second report is ignored by the server)
function onReportEnd() {
  var c = P.chess, last = lastMove(c);
  if (P.over || !c.game_over() || !last || last.color !== P.side) return;
  var res = c.in_checkmate() ? (P.side === 'w' ? '1-0' : '0-1') : '1/2-1/2';
  var why = c.in_checkmate() ? 'checkmate' : c.in_stalemate() ? 'stalemate' : c.in_threefold_repetition() ? 'repetition' : c.insufficient_material() ? 'insufficient' : 'fifty';
  var me = P;
  onRpc('finish_game', { p_game: P.gameId, p_result: res, p_reason: why }).catch(function (e) {
    if (P !== me || P.over) return;
    P.msg = netMsg(e); renderGame();
    setTimeout(function () { if (P === me) onReportEnd(); }, 3000); // the other player can't report it, and their clock is running
  });
}
// shortcut: clock shown from the server's numbers plus a device-clock offset measured on the last live move (0 after a reload); the server's clock is what counts. Upgrade: seed the offset from the response Date header.
function onClockRun() {
  clearInterval(P.clockTimer);
  var me = P, g = P.row, asked = 0;
  if (g.moves.length < 2) { // nobody's clock runs yet: just watch the first-move deadline
    P.clockTimer = setInterval(function () {
      if (P !== me || P.over) return clearInterval(me.clockTimer);
      if (Date.now() > Date.parse(g.first_move_deadline) + ON.offset + 1000 && Date.now() - asked > 3000) { asked = Date.now(); onRpc('check_game', { p_game: g.id }).catch(function () {}); }
    }, 1000);
    return;
  }
  P.clockTimer = setInterval(function () {
    if (P !== me || P.over) return clearInterval(me.clockTimer);
    var col = P.chess.turn(), start = Date.parse(g.turn_started_at) + ON.offset;
    P.clock[col] = (col === 'w' ? g.white_ms : g.black_ms) - (Date.now() - start);
    var el = document.querySelector('#pTop .clk.run, #pBot .clk.run'); if (el) el.textContent = fmtClock(P.clock[col]);
    if (P.clock[col] <= 0 && Date.now() - asked > 3000) { asked = Date.now(); onRpc('check_game', { p_game: g.id }).catch(function () {}); }
  }, 250);
}
function onPresenceNote() {
  if (!P || P.live !== 'online' || P.over || !P.row || !Object.keys(ON.online).length) return;
  var opp = P.side === 'w' ? P.row.black : P.row.white, gone = !ON.online[opp], note = 'Your opponent is offline. Their clock keeps running.';
  if (gone && !P.msg) P.msg = note; else if (!gone && P.msg === note) P.msg = '';
  if (currentTab === 'game') renderGame();
}
function onGameOver(reason, result) {
  clearInterval(P.clockTimer);
  ON.active = ON.active.filter(function (x) { return x.id !== P.gameId; });
  if (P.over) return;
  if (reason === 'aborted' || reason === 'invalid' || !result) {
    var tc = new Chess(), legal = P.row && P.row.moves.every(function (s) { return tc.move(s); });
    P.over = true; P.result = '*';
    P.msg = reason !== 'invalid' ? 'Game aborted: nobody loses.' : legal ? 'Your opponent\'s page stopped the game. It counts for no one.' : 'Your opponent\'s move was invalid. The game was stopped and counts for no one.';
    if (reason === 'invalid' && P.chess.history().length > 1) keepGame('*');
    renderGame(); return;
  }
  var won = (result === '1-0') === (P.side === 'w');
  var why = reason === 'resign' ? (won ? 'Your opponent resigned.' : 'You resigned.') : reason === 'time' ? (won ? 'Your opponent ran out of time.' : 'You ran out of time.') : ON_REASON[reason] || 'Game over.';
  endGame(result, why);
}
function onSendMove(m) {
  var me = P, ply = P.chess.history().length;
  P.sending = ply;
  onRpc('make_move', { p_game: P.gameId, p_san: m.san, p_ply: ply }).then(function () { if (P === me) onReportEnd(); }, function (e) {
    if (P !== me) return;
    P.sending = 0;
    onApplyRow(P.row, false); // take the move back: the server never got it
    P.msg = e.message === 'Out of sync.' ? 'Reconnecting…' : 'Move not sent: ' + e.message + ' Play it again.'; P.msgCls = 'bad';
    renderGame();
    onFetchGame().then(function () { if (P === me && P.msg === 'Reconnecting…') { P.msg = ''; P.msgCls = ''; renderGame(); } });
  });
}
function onGameAction(a) {
  var gid = P.gameId;
  if (a === 'resign') onRpc('resign', { p_game: gid }).catch(onGameErr);
  else if (a === 'draw') onRpc('offer_draw', { p_game: gid }).then(function () { P.msg = 'Draw offered.'; renderGame(); }, onGameErr);
  else if (a === 'drawyes') onRpc('respond_draw', { p_game: gid, p_accept: true }).catch(onGameErr);
  else if (a === 'drawno') { P.drawOffered = false; renderGame(); onRpc('respond_draw', { p_game: gid, p_accept: false }).catch(onGameErr); }
  else if (a === 'abort') onRpc('abort_game', { p_game: gid }).catch(onGameErr);
  else if (a === 'again') {
    var opp = P.side === 'w' ? P.row.black : P.row.white, col = P.side === 'w' ? 'black' : 'white'; // swap colours
    onRpc('send_challenge', { p_to: opp, p_tc_min: P.row.tc_min, p_tc_inc: P.row.tc_inc, p_colour: col, p_rematch: gid })
      .then(function () { P.msg = 'Rematch offered. It opens when they accept.'; renderGame(); onLoadChallenges(); }, onGameErr);
  }
}
function onGameErr(e) { if (P) { P.msg = e.message; P.msgCls = 'bad'; renderGame(); } }
// back from the background or offline: the live channel may have missed updates
function onResync() { if (P && P.live === 'online' && !P.over && sb) onFetchGame(); }
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') onResync(); });
window.addEventListener('online', onResync);
