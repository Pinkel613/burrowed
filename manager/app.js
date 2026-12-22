/* Burrowed admin console (desktop, 1440 x 900): the admin's bigger picture, for every community they run.
   Screens: Overview · Reports · Loans · Members · Posts · Settings · Stats (static, for the PDF).
   Same data as the phone app (shared/data.js): what Aaron does on the phone shows up here, and back.
   The console is always John. Actions run through B.actAs, so the phone in another tab keeps its own user.
   Plan and reasons: docs/console-plan.md */
(function () {
  const B = window.B, D = B.D, esc = B.esc;
  const $ = s => document.querySelector(s);
  const S = () => B.state;
  const ME = 'john';
  // who raised a report: members privately, or the admin who spotted it in the chat
  const raisedBy = r => { const mem = r.by.filter(x => !B.isAdmin(r.cid, x)), mine = r.by.includes(ME);
    return mem.length ? 'Reported privately by ' + mem.map(x => esc(u(x).first)).join(' and ') + (mine ? ', and spotted by you' : '') : mine ? 'You spotted it in the chat' : 'Spotted by an admin'; };
  const raisedShort = r => { const mem = r.by.filter(x => !B.isAdmin(r.cid, x)).length; return mem ? 'Reported by ' + plural(mem, 'member') : 'Spotted by you'; };
  const act = fn => B.actAs(ME, fn);

  /* ---------- icons (same line style as the phone app) ---------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    flag: '<path d="M5 21V4h12l-2.5 4L17 12H5"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.6 3.5 6"/>',
    posts: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    pin: '<path d="M12 16v6M8 3h8l-1 6 3 3H6l3-3z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="M4 12h14M12 5l7 7-7 7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    chat: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/>'
  };
  const I = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';

  /* ---------- UI state ---------- */
  const ui = { scope: 'all', loanF: 'active', memF: 'all', postF: null, repTab: 'open', checked: new Set(), text: {} };

  /* ---------- scope: which communities are shown ---------- */
  const mine = () => B.adminOf(ME);
  const scope = () => mine().filter(c => ui.scope === 'all' || c.id === ui.scope);
  const cids = () => scope().map(c => c.id);
  const inScope = ids => ids.some(id => cids().includes(id));
  const reports = () => S().reports.filter(r => cids().includes(r.cid));
  const openReports = () => reports().filter(r => r.status !== 'closed');
  const badgeReqs = () => S().posts.filter(p => p.status === 'live' && p.badge === 'requested' && inScope(p.cids));
  const deals = () => S().deals.filter(d => d.status !== 'declined' && inScope(B.post(d.postId).cids));
  const members = () => [...new Set(scope().flatMap(c => c.members))];

  /* ---------- small builders ---------- */
  const u = id => B.user(id);
  const av = (id, size) => Burrowed.avatar(u(id).hue, size || 30, u(id).name);
  const art = (p, size) => '<span class="thumb" style="background:' + p.tone + '">' + Burrowed.pic(p, size || 30) + '</span>';
  const ctags = ids => ids.filter(id => B.adminOf(ME).some(c => c.id === id)).map(id => '<span class="ctag">' + esc(B.community(id).short) + '</span>').join('');
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
  const what = p => p.title.split(',')[0];
  function trust(id) {
    const t = B.trust(id);
    return t.isNew ? 'New member · since ' + esc(t.since) : 'Since ' + esc(t.since) + ' · ' + plural(t.loans, 'loan') + (t.stars ? ' · ★ ' + t.stars : '');
  }
  const DEAL = { lend: 'Lend', swap: 'Swap', sell: 'Sell', give: 'Free' };
  const kind = p => p.kind === 'request' ? 'Looking for' : DEAL[p.deal];
  function status(d) {
    if (d.status === 'returned') { const late = D.diff(d.returnedOn, d.due); return late > 0 ? ['grey', 'Returned ' + plural(late, 'day') + ' late'] : ['ok', 'Returned on time']; }
    if (d.status === 'requested') return ['grey', 'Asked'];
    if (d.status === 'agreed') return ['grey', 'Pick-up ' + D.wd(d.pickup)];
    if (B.isOverdue(d)) return ['bad', plural(B.daysLate(d), 'day') + ' late'];
    if (d.problem) return ['warn', 'Problem reported'];
    if (d.extension && d.extension.status === 'pending') return ['warn', 'Asked for more time'];
    const left = D.diff(d.due, S().today);
    return left === 0 ? ['warn', 'Due today'] : left === 1 ? ['warn', 'Due tomorrow'] : ['blue', 'Out · back ' + D.wd(d.due)];
  }
  const pill = ([cls, txt]) => '<span class="pill ' + cls + '">' + esc(txt) + '</span>';
  const ta = (key, def, rows) => { if (ui.text[key] == null) ui.text[key] = def; return '<textarea data-t="' + key + '" rows="' + (rows || 3) + '">' + esc(ui.text[key]) + '</textarea>'; };
  function toast(t) {
    const el = $('#toast'); el.innerHTML = Burrowed.mole({ size: 34, pose: 'admin', mood: 'joy' }) + '<span>' + esc(t) + '</span>'; el.classList.remove('hidden');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 2600);
  }
  const go = h => { location.hash = h; };

  /* ---------- 1. Overview ---------- */
  function overview() {
    const reps = openReports(), badges = badgeReqs(), ds = deals();
    const late = ds.filter(d => B.isOverdue(d)), running = ds.filter(d => (d.status === 'out' && !B.isOverdue(d)) || d.status === 'agreed');
    const need = reps.length + badges.length;
    const week = reports().filter(r => D.diff(S().today, r.day) < 7).length;
    const col = (cls, title, sub, items, empty) => '<div class="col ' + cls + '"><h2>' + title + ' <small>' + items.length + '</small></h2><p class="sub">' + sub + '</p><div class="drop">' +
      (items.length ? items.join('') : '<div class="nothing">' + empty + '</div>') + '</div></div>';
    // each card leads with a picture, like the phone's feed: the person a report is about, or the item
    const repCard = r => '<a class="card pic urgent" href="#/reports/' + r.id + '">' + av(r.about, 44) + '<div class="m"><div class="t">' + esc(r.reason) + ' · ' + esc(u(r.about).first) + '</div><div class="s">' + ctags([r.cid]) + raisedShort(r) + ' · ' + D.rel(r.day) + ' ' + r.time + (r.status === 'in progress' ? ' · in progress' : '') + '</div><div class="q">“' + esc(r.text) + '”</div></div></a>';
    const badgeCard = p => '<a class="card pic badge" href="#/posts/' + p.id + '">' + art(p) + '<div class="m"><div class="t">Badge request · ' + esc(what(p)) + '</div><div class="s">' + ctags(p.cids) + esc(u(p.by).name) + ' · ' + trust(p.by) + '</div></div></a>';
    const lateCard = d => { const p = B.post(d.postId); return '<a class="card pic calm" href="#/loans/' + d.id + '">' + art(p) + '<div class="m"><div class="t">' + esc(what(p)) + '</div><div class="s">' + esc(u(d.borrower).first) + ' borrowed it from ' + esc(u(d.owner).first) + '. Reminders and a private nudge already went out.</div>' + pill(status(d)) + (d.adminNudged ? pill(['ok', 'You sent a friendly message']) : '') + '</div></a>'; };
    const runCard = d => { const p = B.post(d.postId); return '<a class="card pic calm" href="#/loans/' + d.id + '">' + art(p) + '<div class="m"><div class="t">' + esc(what(p)) + '</div><div class="s">' + esc(u(d.owner).first) + ' → ' + esc(u(d.borrower).first) + '</div>' + pill(status(d)) + '</div></a>'; };
    const where = ui.scope === 'all' ? 'All my communities' : B.community(ui.scope).name;
    // the same band as the phone's Admin tab: butter yellow, a soft earth edge, the hard-hat mole on the right
    return '<div class="hello"><div class="hello-art" aria-hidden="true">' + Burrowed.burrow({ wide: true, line: '#8A5A35', op: .13, stars: false }) + '</div><div class="m"><div class="who-for">' + esc(where) + '</div>' +
      '<h1>' + (need ? plural(need, 'thing needs', 'things need') + ' you' : 'All calm today') + '</h1><p>' + (need ? 'Private first: nothing here is shown to the group.' : 'Most of it runs itself. Reports and badge requests land here.') + '</p></div>' +
      '<span class="hello-mole">' + Burrowed.mole({ size: 104, pose: 'admin', mood: need ? 'wow' : 'joy', emote: need ? '!' : 'sparkle' }) + '</span>' +
      '<svg class="mound" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26 V9 C75 1 150 1 225 7 C300 14 375 16 460 9 C545 2 620 1 700 7 C780 14 860 14 940 8 C1020 2 1110 3 1200 8 V26 Z" fill="#8A5A35"/><path d="M0 26 V15 C75 7 150 7 225 13 C300 20 375 22 460 15 C545 8 620 7 700 13 C780 20 860 20 940 14 C1020 8 1110 9 1200 14 V26 Z" fill="var(--bg)"/></svg></div>' +
      '<div class="stats"><div class="stat' + (need ? ' hot' : '') + '"><b>' + need + '</b><span>Need you</span></div><div class="stat"><b>' + late.length + '</b><span>Overdue, being handled</span></div>' +
      '<div class="stat"><b>' + ds.filter(d => d.status === 'out').length + '</b><span>Out on loan</span></div><div class="stat"><b>' + week + '</b><span>Reports this week</span></div></div>' +
      '<div class="cols">' +
      col('need', 'Needs you', 'Reports and badge requests. Open one to act on it.', reps.map(repCard).concat(badges.map(badgeCard)), 'Nothing needs you right now.') +
      col('', 'Being handled', 'Late returns. Burrowed already nudged them privately.', late.map(lateCard), 'No late returns.') +
      col('', 'Running by itself', 'Loans that are out and on time.', running.map(runCard), Burrowed.mole({ size: 56, pose: 'sleep', emote: 'zz' }) + 'No loans out.') + '</div>';
  }

  /* ---------- 2. Reports: list + case ---------- */
  function reportsScreen(rid) {
    const all = reports(), tabs = [['open', 'Open'], ['in progress', 'In progress'], ['closed', 'Closed']];
    const r = rid && B.report(rid);
    if (r && ui.repTab !== r.status) ui.repTab = r.status;
    const list = all.filter(x => x.status === ui.repTab).sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
    return '<div class="head"><div><h1>Reports</h1><p class="lead">Private reports from members. Each case follows the same steps: private first.</p></div></div>' +
      '<div class="split wide"><div><div class="chips" role="tablist">' + tabs.map(([k, l]) => '<button class="chip' + (ui.repTab === k ? ' on' : '') + '" data-act="repTab" data-v="' + k + '">' + l + '<i>' + all.filter(x => x.status === k).length + '</i></button>').join('') + '</div>' +
      (list.length ? '<table class="t"><tr><th>Reason</th><th>About</th><th>Community</th><th>Reported by</th><th>When</th></tr>' + list.map(x =>
        '<tr class="row' + (x.id === rid ? ' sel' : '') + '" data-href="#/reports/' + x.id + '"><td><b>' + esc(x.reason) + '</b><div class="muted" style="font-size:13px;margin-top:2px">“' + esc(x.text.slice(0, 60)) + (x.text.length > 60 ? '…' : '') + '”</div></td>' +
        '<td><span class="person">' + av(x.about, 28) + esc(u(x.about).first) + '</span></td><td>' + ctags([x.cid]) + '</td><td>' + plural(x.by.length, 'member') + '</td><td class="muted">' + D.rel(x.day) + ' ' + x.time + '</td></tr>').join('') + '</table>'
        : '<div class="panel nothing">' + Burrowed.mole({ size: 64, pose: 'sleep', emote: 'zz' }) + 'No ' + ui.repTab + ' reports.</div>') +
      '</div><div class="pane">' + (r ? caseView(r) : '<div class="empty-pane">' + Burrowed.mole({ size: 80, pose: 'peek' }) + '<p>Open a report to see the message, the steps and the record.</p></div>') + '</div></div>';
  }
  function caseView(r) {
    const rid = r.id, c = B.community(r.cid), g = B.groupOf(r.cid), who = u(r.about), s = r.steps, closed = r.status === 'closed';
    const idx = g.msgs.findIndex(m => m.id === r.msgId), around = g.msgs.slice(Math.max(0, idx - 2), idx + 3).filter(m => m.from !== 'system');
    // the other side = members who reacted after the message, never whoever happened to write before it (same rule as the phone)
    const others = [...new Set(g.msgs.slice(idx + 1, idx + 4).filter(m => m.from !== 'system' && m.from !== r.about && !B.isAdmin(r.cid, m.from)).map(m => m.from))];
    const other = others[0];
    const spam = /spam|scam/i.test(r.reason);
    const W = spam ? 'Hi ' + who.first + ', a message from your account in ' + c.short + ' looks like spam (“' + r.text.slice(0, 32) + '…”). If you didn’t send it, your account may have been hacked: please change your password. Thanks! – John'
      : r.reason === 'Spotted by an admin' ? 'Hi ' + who.first + ', your message in ' + c.short + ' (“' + r.text.slice(0, 32) + '…”) doesn’t really fit the group. Please keep it for lending, swapping, selling and giving. Thanks! – John'
      : 'Hi ' + who.first + ', a few members found your message hurtful. Jokes are fine, but please keep the group for lending and swapping. Thanks! – John';
    const O = other ? 'Hi ' + u(other).first + ', thanks for saying something. I’ve spoken to ' + who.first + ' privately.' : '';
    const G = spam ? 'Reminder: no ads or money-making offers in the group. If you see one, report it: tap the message on your phone. It stays private.' : 'Quick reminder: this group is for lending, swapping, selling and giving. Please keep jokes kind to everyone 🙂';
    const n = (k, done) => '<span class="stone ' + (done ? 'butter' : 'orange') + ' n">' + (done ? I('check') : k) + '</span>';
    let k = 1;
    return '<button class="x" data-href="#/reports" aria-label="Close">' + I('x') + '</button><h2>' + esc(r.reason) + '</h2>' +
      '<div class="muted" style="margin-top:3px">' + ctags([r.cid]) + raisedBy(r) + ' · ' + D.rel(r.day) + ' ' + r.time + '</div>' +
      '<h3>The message, in the group chat <a href="#/chats/' + r.cid + '" style="float:right;text-transform:none;letter-spacing:0;font-size:13px;text-decoration:none">See the whole chat →</a></h3><div class="context">' + around.map(m => '<div' + (m.id === r.msgId ? ' class="hit"' : '') + '><b>' + esc(u(m.from).first) + ':</b> ' + esc(m.text) + (m.hidden ? ' <span class="pill grey">hidden</span>' : '') + '</div>').join('') + '</div>' +
      '<h3>About</h3><a class="card calm" href="#/members/' + r.about + '" style="display:flex;gap:10px;align-items:center">' + av(r.about, 36) + '<div><div class="t">' + esc(who.name) + '</div><div class="s">' + trust(r.about) + ' · ' + plural(B.warningsOf(r.about), 'warning') + ' on record</div></div></a>' +
      '<h3>Step by step, private first</h3>' +
      '<div class="step' + (s.warned ? ' done-step' : '') + '"><div class="h">' + n(k++, s.warned) + 'A private word to ' + esc(who.first) + '</div>' +
        (s.warned ? '<div class="muted" style="margin-top:6px">Sent and logged as a warning.</div>' : closed ? '' : ta('w' + rid, W, 5) + '<div class="acts"><button class="stone orange btn small" data-act="warn" data-v="' + rid + '">' + I('lock') + 'Send privately</button><span class="muted" style="font-size:13px">Ready-made, edit freely</span></div>') + '</div>' +
      (other ? '<div class="step' + (s.otherSide ? ' done-step' : '') + '"><div class="h">' + n(k++, s.otherSide) + 'Talk to ' + esc(u(other).first) + '<span class="opt">optional</span></div>' +
        (s.otherSide ? '<div class="muted" style="margin-top:6px">Done.</div>' : closed ? '' : ta('o' + rid, O, 2) + '<div class="acts"><button class="btn-plain" data-act="other" data-v="' + rid + '" data-u="' + other + '">' + I('send') + 'Send to ' + esc(u(other).first) + '</button></div>') + '</div>' : '') +
      '<div class="step' + (s.reminded ? ' done-step' : '') + '"><div class="h">' + n(k++, s.reminded) + 'Remind the whole group, no names<span class="opt">optional</span></div>' +
        (s.reminded ? '<div class="muted" style="margin-top:6px">Pinned for 7 days.</div>' : closed ? '' : ta('g' + rid, G, 2) + '<div class="acts"><button class="btn-plain" data-act="pin" data-v="' + rid + '">' + I('pin') + 'Pin for 7 days</button>' +
          (!s.hidden ? '<button class="btn-text" data-act="hide" data-v="' + rid + '">Hide the message</button>' : '<span class="muted">Message hidden</span>') + '</div>') + '</div>' +
      '<div class="step' + (s.warned ? '' : ' locked') + '"><div class="h">' + n(k++, s.removed) + 'Remove ' + esc(who.first) + ' from ' + esc(c.short) + '<span class="opt">last resort</span></div>' +
        '<div class="muted" style="margin-top:6px">' + (s.removed ? 'Removed.' : s.warned ? 'Only if they carry on after the warning.' : 'Locked until a private warning is logged.') + '</div>' +
        (s.warned && !s.removed && !closed ? '<div class="acts"><button class="btn-text danger" data-act="remove" data-v="' + rid + '">Remove from ' + esc(c.short) + '</button></div>' : '') + '</div>' +
      (r.log.length ? '<h3>On record</h3><div class="log">' + r.log.map(l => '<div>' + D.rel(l.day) + ' ' + l.time + ' · ' + esc(u(l.by).first) + ': ' + esc(l.text) + '</div>').join('') + '</div>' : '') +
      '<div class="acts" style="margin-top:16px">' + (closed ? pill(['ok', 'Case closed']) : '<button class="stone btn" data-act="close" data-v="' + rid + '"' + (s.warned || s.reminded || s.hidden ? '' : ' disabled') + '>Close the case</button><span class="muted" style="font-size:13px">The members who reported it are told privately.</span>') + '</div>';
  }

  /* ---------- 3. Loans: table + detail ---------- */
  const LOANF = [['active', 'Active', d => d.status !== 'returned'], ['late', 'Overdue', d => B.isOverdue(d)], ['problem', 'Problem reported', d => !!d.problem && d.status !== 'returned'],
    ['week', 'Due this week', d => d.status === 'out' && D.diff(d.due, S().today) >= 0 && D.diff(d.due, S().today) < 7], ['returned', 'Returned', d => d.status === 'returned']];
  function loans(did) {
    const all = deals(), f = LOANF.find(x => x[0] === ui.loanF), list = all.filter(f[2]).sort((a, b) => ui.loanF === 'returned' ? b.returnedOn.localeCompare(a.returnedOn) : a.due.localeCompare(b.due));
    const d = did && B.deal(did);
    return '<div class="head"><div><h1>Loans</h1><p class="lead">Every loan in your communities. Most need nothing: Burrowed sends the reminders.</p></div></div>' +
      '<div class="split"><div><div class="chips">' + LOANF.map(([k, l, fn]) => '<button class="chip' + (ui.loanF === k ? ' on' : '') + '" data-act="loanF" data-v="' + k + '">' + l + '<i>' + all.filter(fn).length + '</i></button>').join('') + '</div>' +
      (list.length ? '<table class="t"><tr><th>Item</th><th>Lender → borrower</th><th>Community</th><th>Pick-up</th><th>Return by</th><th>Status</th></tr>' + list.map(x => { const p = B.post(x.postId);
        return '<tr class="row' + (x.id === did ? ' sel' : '') + '" data-href="#/loans/' + x.id + '"><td><div class="it">' + art(p) + esc(what(p)) + '</div></td><td>' + esc(u(x.owner).first) + ' → ' + esc(u(x.borrower).first) + '</td><td>' + ctags(p.cids) + '</td>' +
          '<td class="muted">' + D.short(x.pickup) + '</td><td class="muted">' + D.short(x.due) + '</td><td>' + pill(status(x)) + '</td></tr>'; }).join('') + '</table>'
        : '<div class="panel nothing">No loans here.</div>') +
      '</div><div class="pane">' + (d ? loanView(d) : '<div class="empty-pane">' + Burrowed.mole({ size: 80, pose: 'carry' }) + '<p>Open a loan to see its condition record and timeline.</p></div>') + '</div></div>';
  }
  function loanView(d) {
    const p = B.post(d.postId), c = d.cond, chat = B.chat(d.chat), late = B.isOverdue(d);
    const N = 'Hi ' + u(d.borrower).first + ', John here from ' + B.community(p.cids[0]).short + '. Just a friendly check: the ' + what(p).toLowerCase() + ' was due ' + D.short(d.due) + '. Could you get it back to ' + u(d.owner).first + ' this week? No problem either way.';
    return '<button class="x" data-href="#/loans" aria-label="Close">' + I('x') + '</button><div style="display:flex;gap:12px;align-items:center"><span class="thumb" style="width:56px;height:56px;background:' + p.tone + '">' + Burrowed.pic(p, 44) + '</span>' +
      '<div><h2>' + esc(p.title) + '</h2><div style="margin-top:4px">' + pill(status(d)) + ctags(p.cids) + '</div></div></div>' +
      '<h3>People</h3><dl class="kv"><dt>Lender</dt><dd><span class="person">' + av(d.owner, 26) + esc(u(d.owner).name) + '</span><div class="muted" style="font-weight:500;font-size:13px">' + trust(d.owner) + '</div></dd>' +
      '<dt>Borrower</dt><dd><span class="person">' + av(d.borrower, 26) + esc(u(d.borrower).name) + '</span><div class="muted" style="font-weight:500;font-size:13px">' + trust(d.borrower) + '</div></dd>' +
      '<dt>Dates</dt><dd>' + D.short(d.pickup) + ' → ' + D.short(d.due) + (d.returnedOn ? ' · back ' + D.short(d.returnedOn) : '') + '</dd></dl>' +
      (c ? '<h3>Condition record</h3><div class="photos">' + Array.from({ length: Math.min(4, c.photos || 2) }, (_, i) => '<span class="thumb" style="background:' + p.tone + '" title="Photo ' + (i + 1) + '">' + Burrowed.pic(p, 36, i) + (p.photos ? '' : 'Photo ' + (i + 1)) + '</span>').join('') + '</div>' +
        '<dl class="kv"><dt>Condition</dt><dd style="font-weight:500">' + esc(c.text) + '</dd>' + (c.battery ? '<dt>Battery</dt><dd>' + esc(c.battery) + '</dd>' : '') +
        '<dt>Included</dt><dd style="font-weight:500">' + c.items.map(esc).join(', ') + '</dd><dt>Saved</dt><dd>' + D.short(c.on) + ' by ' + esc(u(c.by).first) + (d.confirmed ? ' · ✓ ' + esc(u(d.borrower).first) + ' confirmed' : ' · not confirmed yet') + '</dd></dl>' : '') +
      '<h3>Timeline</h3><ul class="timeline">' + (chat ? chat.msgs.filter(m => m.from === 'system').map(m => '<li>' + esc(m.text) + '<small>' + D.short(m.day) + ' · ' + m.time + '</small></li>').join('') : '') + '</ul>' +
      '<div class="private">' + I('lock') + 'Messages between ' + esc(u(d.owner).first) + ' and ' + esc(u(d.borrower).first) + ' stay private. You see the record and the timeline only.</div>' +
      '<h3>Your part</h3>' + (late ? (d.adminNudged ? pill(['ok', '✓ You sent a friendly message']) : '<div class="muted" style="font-size:13.5px">Burrowed already nudged ' + esc(u(d.borrower).first) + ' privately. A word from you is optional.</div>' + ta('n' + d.id, N) +
        '<div class="acts"><button class="btn-plain" data-act="nudge" data-v="' + d.id + '">' + I('send') + 'Send a friendly message</button></div>')
        : '<div class="muted" style="font-size:13.5px">Nothing to do. Burrowed reminds the borrower the day before and on the day.</div>');
  }

  /* ---------- 4. Members ---------- */
  const MEMF = [['all', 'All', () => true], ['new', 'New this month', id => u(id).since === 'Dec 2026'], ['warn', 'Has warnings', id => B.warningsOf(id, cids()) > 0], ['top', 'Top lenders', id => u(id).lent >= 10]];
  function membersScreen(uid) {
    const all = members(), f = MEMF.find(x => x[0] === ui.memF), list = all.filter(f[2]).sort((a, b) => u(a).name.localeCompare(u(b).name));
    return '<div class="head"><div><h1>Members</h1><p class="lead">Everyone in your communities, with their trust line. Compare before you act.</p></div></div>' +
      '<div class="split narrow"><div><div class="chips">' + MEMF.map(([k, l, fn]) => '<button class="chip' + (ui.memF === k ? ' on' : '') + '" data-act="memF" data-v="' + k + '">' + l + '<i>' + all.filter(fn).length + '</i></button>').join('') + '</div>' +
      '<table class="t compact"><tr><th>Name</th><th>Communities</th><th>Since</th><th class="num">Loans</th><th class="num">★</th><th>Badges</th><th class="num">Warnings</th><th>Active</th></tr>' + list.map(id => {
        const x = u(id), r = B.rating(id), w = B.warningsOf(id, cids()), last = B.lastActive(id), coms = scope().filter(c => c.members.includes(id));
        return '<tr class="row' + (id === uid ? ' sel' : '') + '" data-href="#/members/' + id + '"><td><span class="person">' + av(id, 28) + esc(x.name) + '</span></td><td>' + ctags(coms.map(c => c.id)) +
          (coms.some(c => c.admins.includes(id)) ? '<span class="pill gold">admin</span>' : '') + '</td><td class="muted">' + esc(x.since) + '</td><td class="num">' + (x.lent + x.borrowed) + '</td><td class="num">' + (r ? r.toFixed(1) : '–') + '</td>' +
          '<td class="wrap">' + (medalRow(x) || '<span class="muted">–</span>') + '</td><td class="num">' + (w ? '<span class="pill bad">' + w + '</span>' : '<span class="muted">0</span>') + '</td>' +
          '<td class="muted">' + (last ? D.rel(last) : '–') + '</td></tr>'; }).join('') + '</table>' +
      '</div><div class="pane">' + (uid && u(uid) ? memberView(uid) : '<div class="empty-pane">' + Burrowed.mole({ size: 80, pose: 'hello' }) + '<p>Open a member to see their posts, loans and record.</p></div>') + '</div></div>';
  }
  // medals: most are earned by lending (shared/medals.js); admins can only give the ones marked "given"
  const BADGES = Burrowed.MEDALS.filter(m => m.given).map(m => m.name);
  const medalsOf = x => Burrowed.medalState(x).filter(m => m.earned);
  const medalRow = (x, size) => { const ms = medalsOf(x); return ms.length ? '<span class="cmedals">' + ms.map(m => '<span title="' + esc(m.name) + '">' + Burrowed.medal(m.id, size || 22) + '</span>').join('') + '</span>' : ''; };
  function memberView(uid) {
    const x = u(uid), me = uid === ME, coms = scope().filter(c => c.members.includes(uid)), w = B.warningsOf(uid, cids());
    const posts = S().posts.filter(p => p.by === uid && p.status === 'live' && inScope(p.cids)), reps = reports().filter(r => r.about === uid);
    const ds = B.dealsOf(uid).filter(d => d.status !== 'declined');
    const can = coms.filter(c => !c.admins.includes(uid));
    const left = BADGES.filter(b => !x.badges.includes(b));
    return '<button class="x" data-href="#/members" aria-label="Close">' + I('x') + '</button><div style="display:flex;gap:14px;align-items:center">' + av(uid, 60) +
      '<div><h2>' + esc(x.name) + '</h2><div class="muted" style="margin-top:3px">' + trust(uid) + '</div><div class="cmedal-list">' + medalsOf(x).map(m => '<span class="cmedal">' + Burrowed.medal(m.id, 26) + esc(m.name) + '</span>').join('') + '</div></div></div>' +
      '<h3>In your communities</h3><dl class="kv"><dt>Communities</dt><dd>' + coms.map(c => esc(c.short) + (c.admins.includes(uid) ? ' (admin)' : '')).join(', ') + '</dd><dt>Area</dt><dd>' + esc(x.area) + '</dd>' +
      '<dt>Lent · borrowed</dt><dd>' + x.lent + ' · ' + x.borrowed + '</dd><dt>Warnings</dt><dd>' + (w ? '<span class="pill bad">' + w + '</span>' : 'None') + '</dd></dl>' +
      '<h3>Live posts (' + posts.length + ')</h3>' + (posts.length ? posts.map(p => '<div class="it" style="display:flex;gap:10px;align-items:center;margin-bottom:6px">' + art(p) + '<div><b>' + esc(p.title) + '</b><div class="muted" style="font-size:13px">' + kind(p) + ' · ' + D.rel(p.day) + '</div></div></div>').join('') : '<div class="muted">None.</div>') +
      '<h3>Loans (' + ds.length + ')</h3>' + (ds.length ? ds.map(d => '<a class="card calm" href="#/loans/' + d.id + '" style="margin-bottom:6px"><div class="t">' + esc(what(B.post(d.postId))) + '</div><div class="s">' + (d.owner === uid ? 'Lent to ' + esc(u(d.borrower).first) : 'Borrowed from ' + esc(u(d.owner).first)) + '</div>' + pill(status(d)) + '</a>').join('') : '<div class="muted">None yet.</div>') +
      (reps.length ? '<h3>Reports about ' + esc(x.first) + '</h3>' + reps.map(r => '<a class="card urgent" href="#/reports/' + r.id + '" style="margin-bottom:6px"><div class="t">' + esc(r.reason) + '</div><div class="s">' + ctags([r.cid]) + D.rel(r.day) + ' · ' + esc(r.status) + '</div></a>').join('') : '') +
      (me ? '<h3>Actions</h3><div class="muted">This is you.</div>' :
        '<h3>A private word</h3>' + ta('pw' + uid, 'Hi ' + x.first + ', a quick private word from the admins: ', 2) + '<div class="acts"><button class="btn-plain" data-act="word" data-v="' + uid + '">' + I('lock') + 'Send privately</button></div>' +
        (left.length ? '<h3>Give a medal</h3><div class="acts" style="margin-top:0"><select class="inline" id="badgeSel">' + left.map(b => '<option>' + esc(b) + '</option>').join('') + '</select><button class="stone butter btn small" data-act="ubadge" data-v="' + uid + '">' + I('shield') + 'Give badge</button></div>' : '') +
        (can.length ? '<h3>Remove</h3><div class="muted" style="font-size:13.5px">' + (w ? 'Only if they carry on after a warning.' : 'Locked until a private warning is logged in a report case.') + '</div>' +
          (w ? '<div class="acts">' + can.map(c => '<button class="btn-text danger" data-act="kick" data-v="' + uid + '" data-c="' + c.id + '">Remove from ' + esc(c.short) + '</button>').join('') + '</div>' : '') : ''));
  }

  /* ---------- 5. Posts and badges (bulk remove) ---------- */
  const POSTF = [['badge', 'Badge requested', p => p.status === 'live' && p.badge === 'requested'], ['live', 'All live', p => p.status === 'live'], ['req', 'Requests', p => p.status === 'live' && p.kind === 'request'],
    ['big', 'Big items', p => p.status === 'live' && p.big], ['removed', 'Removed', p => p.status === 'removed']];
  function postsScreen(pid) {
    const all = S().posts.filter(p => inScope(p.cids));
    if (!ui.postF) ui.postF = all.some(POSTF[0][2]) ? 'badge' : 'live';
    const f = POSTF.find(x => x[0] === ui.postF), list = all.filter(f[2]).sort((a, b) => b.day.localeCompare(a.day));
    [...ui.checked].forEach(id => { if (!list.some(p => p.id === id && p.status === 'live')) ui.checked.delete(id); });
    const n = ui.checked.size, live = list.filter(p => p.status === 'live'), sel = pid && B.post(pid);
    return '<div class="head"><div><h1>Posts and badges</h1><p class="lead">What’s on Home in your communities. Open a post to check it before you give the “checked” badge.</p></div></div>' +
      '<div class="split narrow"><div><div class="chips">' + POSTF.map(([k, l, fn]) => '<button class="chip' + (ui.postF === k ? ' on' : '') + '" data-act="postF" data-v="' + k + '">' + l + '<i>' + all.filter(fn).length + '</i></button>').join('') + '</div>' +
      (n ? '<div class="bulk"><b>' + plural(n, 'post') + ' selected</b><button class="stone burnt btn small" data-act="bulkRemove">' + I('trash') + 'Remove from Home</button><button class="btn-text" data-act="clearSel">Clear</button><span style="margin-left:auto;opacity:.75;font-size:13px">Each owner gets a private message.</span></div>' : '') +
      (list.length ? '<table class="t compact"><tr><th style="width:30px">' + (live.length ? '<input type="checkbox" data-act="selAll" aria-label="Select all"' + (n && n === live.length ? ' checked' : '') + '>' : '') + '</th><th>Post</th><th>Owner</th><th>Type</th><th>Community</th><th>Posted</th><th>Badge</th></tr>' + list.map(p =>
        '<tr class="row' + (p.id === pid ? ' sel' : '') + '" data-href="#/posts/' + p.id + '"><td>' + (p.status === 'live' ? '<input type="checkbox" data-act="sel" data-v="' + p.id + '" aria-label="Select ' + esc(p.title) + '"' + (ui.checked.has(p.id) ? ' checked' : '') + '>' : '') + '</td>' +
        '<td class="wrap"><div class="it">' + art(p) + '<div>' + esc(p.title) + (p.big ? ' <span class="pill grey">big item</span>' : '') + '</div></div></td><td><span class="person">' + av(p.by, 26) + esc(u(p.by).first) + '</span></td>' +
        '<td>' + kind(p) + (p.price ? ' · ₪' + p.price : '') + '</td><td>' + ctags(p.cids) + '</td><td class="muted">' + D.rel(p.day) + '</td>' +
        '<td>' + (p.status === 'removed' ? '<span class="pill grey">removed</span>' : p.badge === 'checked' ? '<span class="pill gold">✓ checked</span>' : p.badge === 'requested' ? '<span class="pill warn">requested</span>' : '<span class="muted">–</span>') + '</td></tr>').join('') + '</table>'
        : '<div class="panel nothing">' + Burrowed.mole({ size: 64, pose: 'sleep', emote: 'zz' }) + 'Nothing here.</div>') +
      '</div><div class="pane">' + (sel ? postView(sel) : '<div class="empty-pane">' + Burrowed.mole({ size: 80, pose: 'peek' }) + '<p>Open a post to see the item, its condition and the owner’s record.</p></div>') + '</div></div>';
  }
  function price(p) {
    if (p.kind === 'request') return p.deal === 'lend' ? 'Wants to borrow it for ' + p.days + ' days' : 'Wants to ' + (p.deal === 'sell' ? 'buy' : p.deal) + ' one';
    return p.deal === 'lend' ? 'Free to borrow · up to ' + p.days + ' days' : p.deal === 'sell' ? '₪' + p.price : p.deal === 'swap' ? 'Swap' : 'Free to take';
  }
  function postView(p) {
    const o = u(p.by), live = p.status === 'live';
    return '<button class="x" data-href="#/posts" aria-label="Close">' + I('x') + '</button>' +
      (p.photos ? '<div class="gallery real">' + Burrowed.pic(p, 120) + (p.photos.length > 1 ? '<span class="cnt">Photo 1 of ' + p.photos.length + '</span>' : '') + '</div>' +
        (p.photos.length > 1 ? '<div class="photos strip">' + p.photos.map((_, i) => '<span class="thumb" title="Photo ' + (i + 1) + '">' + Burrowed.pic(p, 36, i) + '</span>').join('') + '</div>' : '')
        : '<div class="gallery" style="background:' + p.tone + '">' + Burrowed.item(p.art || Burrowed.catArt(p.cat), 120) + '<span class="cnt">Photo 1 of 3</span></div>') +
      '<div style="margin-top:12px">' + pill(['blue', kind(p)]) + (p.big ? pill(['grey', 'Big item']) : '') +
        (p.badge === 'checked' ? pill(['gold', '✓ checked']) : p.badge === 'requested' ? pill(['warn', 'Badge requested']) : '') + (live ? '' : pill(['grey', 'Removed'])) + '</div>' +
      '<h2 style="margin-top:6px">' + esc(p.title) + '</h2><div style="font-weight:700;margin-top:2px">' + esc(price(p)) + '</div>' +
      '<div class="muted" style="font-size:13px;margin-top:4px">' + ctags(p.cids) + 'Posted ' + D.rel(p.day) + ' · ' + esc(p.cat) + '</div>' +
      '<h3>Owner</h3><a class="card calm" href="#/members/' + p.by + '" style="display:flex;gap:10px;align-items:center">' + av(p.by, 36) +
        '<div><div class="t">' + esc(o.name) + '</div><div class="s">' + trust(p.by) + ' · ' + plural(B.warningsOf(p.by), 'warning') + '</div><div>' + medalRow(o) + '</div></div></a>' +
      '<h3>About</h3><div style="font-size:14px;line-height:1.5">' + esc(p.desc) + '</div>' +
      (p.cond ? '<h3>Condition</h3><div style="font-size:14px;line-height:1.5">' + esc(p.cond.text) + (p.cond.battery ? ' Battery: ' + esc(p.cond.battery) + '.' : '') + '</div>' : '') +
      (p.includes.length ? '<h3>Included</h3><div style="font-size:14px">' + p.includes.map(esc).join(' · ') + '</div>' : '') +
      (p.tips.length ? '<h3>Tips from the owner</h3><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6">' + p.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') +
      '<div class="pane-foot">' +
      (p.badge === 'requested' && live ? '<div class="muted" style="font-size:13px">“Checked” tells members an admin looked at the photos, condition and owner’s record.</div><div class="acts"><button class="stone butter btn" data-act="badge" data-v="' + p.id + '">' + I('shield') + 'Give “checked”</button>'
        : '<div class="muted" style="font-size:13px">' + (p.badge === 'checked' ? 'Already checked.' : live ? 'Nothing to do.' : 'Removed from Home. The owner was told privately.') + '</div><div class="acts">') +
      '<a class="btn-text" href="../customer/index.html#/post/' + p.id + '" target="_blank" style="text-decoration:none;font-size:13.5px">On the phone ↗</a>' +
        (live ? '<button class="btn-text danger" style="margin-left:auto;font-size:13.5px" data-act="removeOne" data-v="' + p.id + '">Remove from Home</button>' : '') + '</div></div>';
  }

  /* ---------- Group chats: read-only ----------
     The admin is a member of the group anyway, so showing it breaks no privacy. It gives the mood around a case.
     There is no composer: writing in the group stays on the phone. Hiding a message goes through a case,
     the same as on the phone (private first). Members' 1:1 chats are never shown here. */
  const cmark = (c, s) => '<span class="stone cmark" style="--stone:' + c.color + ';width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .36) + 'px">' + esc(c.mark) + '</span>';
  // the group chat as members see it: replies, mole stickers, mole reactions, edited and deleted messages
  function cbody(g, m) {
    if (m.deleted) return '<i class="muted">' + esc(u(m.from).first) + ' deleted this message</i>';
    const q = m.replyTo ? g.msgs.find(x => x.id === m.replyTo) : null;
    return (q ? '<div class="cquote"><b>' + esc(u(q.from).first) + '</b>' + esc(q.deleted ? 'Deleted message' : q.sticker ? 'Sticker: ' + Burrowed.stickerOf(q.sticker).label : q.text) + '</div>' : '') +
      (m.sticker ? Burrowed.sticker(m.sticker, 72, true) : esc(m.text));
  }
  function creacts(m) {
    const rx = m.reacts ? Object.values(m.reacts) : []; if (!rx.length) return '';
    return '<span class="crx" title="' + rx.length + (rx.length === 1 ? ' reaction' : ' reactions') + '">' + [...new Set(rx)].slice(0, 3).map(k => Burrowed.face(k, 18)).join('') + (rx.length > 1 ? '<em>' + rx.length + '</em>' : '') + '</span>';
  }
  function chatsScreen(cid) {
    const list = scope(), c = list.find(x => x.id === cid) || list[0];
    const openRep = mid => S().reports.find(r => r.msgId === mid && r.status !== 'closed');
    const said = g => g.msgs.filter(m => m.from !== 'system');
    const row = x => {
      const g = B.groupOf(x.id), last = said(g).slice(-1)[0], reps = S().reports.filter(r => r.cid === x.id && r.status !== 'closed').length;
      return '<a class="crow' + (x.id === c.id ? ' sel' : '') + '" href="#/chats/' + x.id + '"' + (x.id === c.id ? ' aria-current="true"' : '') + '>' + cmark(x, 40) +
        '<div class="m"><div class="t">' + esc(x.name) + (reps ? '<i class="count" title="Open reports">' + reps + '</i>' : '') + '</div>' +
        '<div class="s">' + (last ? (last.hidden ? 'Message hidden by the admins' : esc(u(last.from).first) + ': ' + esc(last.deleted ? 'deleted a message' : last.sticker ? 'Sticker: ' + Burrowed.stickerOf(last.sticker).label : last.text)) : 'No messages yet') + '</div></div></a>';
    };
    const g = B.groupOf(c.id), today = said(g).filter(m => m.day === S().today).length;
    let day = null, out = '';
    g.msgs.forEach(m => {
      if (m.day !== day) { day = m.day; out += '<div class="day-sep">' + D.rel(m.day) + '</div>'; }
      if (m.from === 'system') { out += '<div class="sys">' + (m.pin ? I('pin') : '') + '<span>' + esc(m.text) + '</span></div>'; return; }
      const me = m.from === ME, adm = B.isAdmin(c.id, m.from) || m.deleted, r = openRep(m.id);
      const tools = r ? '<a class="flag-link" href="#/reports/' + r.id + '">' + I('flag') + raisedShort(r) + ' · open the case</a>'
        : m.hidden ? '<span class="pill grey">Hidden from the group</span>'
        : !adm ? '<button class="btn-text tool" data-act="startCase" data-v="' + c.id + '" data-m="' + m.id + '" aria-label="Start a case about ' + esc(u(m.from).first) + '’s message" title="Start a case">' + I('flag') + '<span class="lbl-h">Start a case</span></button>' : '';
      out += '<div class="msg' + (me ? ' me' : '') + (r ? ' flagged' : '') + (m.hidden ? ' hid' : '') + '">' + (me ? '' : av(m.from, 30)) +
        '<div class="bub">' + (me ? '' : '<div class="n" style="color:' + u(m.from).hue + '">' + esc(u(m.from).first) + (adm ? ' · admin' : '') + '</div>') +
        cbody(g, m) + '<span class="tm">' + (m.edited && !m.deleted ? 'Edited · ' : '') + m.time + '</span>' + creacts(m) + '</div>' + (tools ? '<div class="tools">' + tools + '</div>' : '') + '</div>';
    });
    return '<div class="head"><div><h1>Group chats</h1><p class="lead">Read the groups you run, to get the mood before you decide a case. Members’ private chats are never shown.</p></div></div>' +
      '<div class="chatview"><nav class="clist" aria-label="Group chats">' + list.map(row).join('') + '</nav>' +
      '<section class="chatbox" aria-label="' + esc(c.name) + ' group chat">' +
        '<div class="chat-head">' + cmark(c, 42) + '<div class="m"><h2>' + esc(c.name) + '</h2><div class="muted">' + c.size.toLocaleString() + ' members · ' + plural(today, 'message') + ' today · limit ' + c.msgLimit + ' a day each</div></div>' +
          '<a class="btn-plain" href="../customer/index.html#/group/' + c.id + '" target="_blank">' + I('phone') + 'Write on the phone ↗</a></div>' +
        (c.pinned ? '<div class="cpin">' + I('pin') + '<span>' + esc(c.pinned) + '</span></div>' : '') +
        '<div class="cmsgs">' + (out || '<div class="nothing">' + Burrowed.mole({ size: 64, pose: 'sleep', emote: 'zz' }) + 'No messages yet.</div>') + '</div>' +
        '<div class="ro">' + I('eye') + '<span>Read-only. To write in the group, use the phone. The daily limit and the pinned note are in <a href="#/settings">Settings</a>.</span></div>' +
      '</section></div>';
  }

  /* ---------- 6. Community settings ---------- */
  function settings() {
    return '<div class="head"><div><h1>Community settings</h1><p class="lead">Keep the group chat calm, so posts don’t get buried.</p></div></div><div class="settings">' + scope().map(c => {
      const co = c.admins.filter(a => a !== ME), cand = c.members.filter(m => !c.admins.includes(m));
      return '<div class="panel"><h2><span class="stone mark" style="--stone:' + c.color + ';width:32px;height:32px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800">' + esc(c.mark) + '</span>' + esc(c.name) + '</h2>' +
        '<div class="hint">' + esc(c.area) + ' · ' + c.size + ' members · ' + esc(c.about) + '</div>' +
        '<div class="sec"><label class="lbl" for="lim-' + c.id + '">Messages a day, per member</label><div class="dial"><input id="lim-' + c.id + '" type="range" min="1" max="20" value="' + c.msgLimit + '" data-act="limit" data-v="' + c.id + '"><span class="big" id="limV-' + c.id + '">' + c.msgLimit + '</span></div>' +
          '<div class="hint">Admins have no limit. 20–60 messages a day made phones “blow up” in the old WhatsApp group.</div></div>' +
        '<div class="sec"><span class="lbl">Messages disappear after</span><div class="seg">' + [3, 7, 14].map(n => '<button class="' + (c.keepDays === n ? 'on' : '') + '" data-act="keep" data-v="' + c.id + '" data-n="' + n + '">' + n + ' days</button>').join('') + '</div></div>' +
        '<div class="sec field"><label class="lbl" for="pin-' + c.id + '">Pinned note</label>' + ta('pin' + c.id, c.pinned, 2).replace('<textarea', '<textarea id="pin-' + c.id + '"') +
          '<div class="acts"><button class="btn-plain" data-act="savePin" data-v="' + c.id + '">' + I('pin') + 'Save the note</button></div></div>' +
        '<div class="sec"><span class="lbl">Co-admins</span><div class="hint">' + (co.length ? co.map(a => esc(u(a).name)).join(', ') + '. Reports not opened within 6 hours go to them too.' : 'Just you. Add a co-admin to share the load.') + '</div>' +
          (cand.length ? '<div class="acts"><select class="inline" id="co-' + c.id + '">' + cand.map(m => '<option value="' + m + '">' + esc(u(m).name) + '</option>').join('') + '</select><button class="btn-plain" data-act="addAdmin" data-v="' + c.id + '">Add as co-admin</button></div>' : '') + '</div></div>';
    }).join('') + '</div>';
  }

  /* ---------- 7. Stats: static sample numbers for the PDF ---------- */
  const WEEKS = [['19 Oct', 12], ['26 Oct', 15], ['2 Nov', 14], ['9 Nov', 18], ['16 Nov', 17], ['23 Nov', 21], ['30 Nov', 19], ['7 Dec', 24]];
  const REPW = [['16 Nov', 3, 3, '5.1 h'], ['23 Nov', 2, 2, '4.0 h'], ['30 Nov', 1, 1, '2.6 h'], ['7 Dec', 2, 2, '1.9 h']];
  function barChart() {
    const W = 560, H = 240, L = 34, Bm = 28, T = 14, max = 30, bw = 38, step = (W - L) / WEEKS.length;
    const y = v => T + (H - T - Bm) * (1 - v / max), base = y(0);
    const grid = [0, 10, 20, 30].map(v => '<line x1="' + L + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#E4E8F0" stroke-width="1"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#6B7280">' + v + '</text>').join('');
    const bars = WEEKS.map(([w, v], i) => {
      const x = L + i * step + (step - bw) / 2, top = y(v), r = 4;
      return '<rect class="hit" x="' + (L + i * step) + '" y="' + T + '" width="' + step + '" height="' + (base - T) + '" fill="transparent" data-tip="Week of ' + w + ': ' + v + ' loans"/>' +
        '<path class="bar" d="M' + x + ' ' + base + ' V' + (top + r) + ' Q' + x + ' ' + top + ' ' + (x + r) + ' ' + top + ' H' + (x + bw - r) + ' Q' + (x + bw) + ' ' + top + ' ' + (x + bw) + ' ' + (top + r) + ' V' + base + ' Z" fill="#2563EB" pointer-events="none"/>' +
        '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#6B7280">' + w + '</text>' +
        (i === WEEKS.length - 1 ? '<text x="' + (x + bw / 2) + '" y="' + (top - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0B1A4A">' + v + '</text>' : '');
    }).join('');
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Loans per week, 19 Oct to 7 Dec: ' + WEEKS.map(w => w[1]).join(', ') + '">' + grid + '<line x1="' + L + '" x2="' + W + '" y1="' + base + '" y2="' + base + '" stroke="#C9D3E6"/>' + bars + '</svg><div class="tip hidden" id="tip"></div></div>';
  }
  function stats() {
    return '<div class="head"><div><h1>Stats</h1><p class="lead">Is the group running itself? Loans, returns and reports over time.</p></div><div class="r"><span class="sample">' + I('eye') + 'Sample numbers for the PDF, not live data</span></div></div>' +
      '<div class="stats"><div class="stat"><b>' + WEEKS.reduce((n, w) => n + w[1], 0) + '</b><span>Loans in the last 8 weeks</span></div><div class="stat"><b>91%</b><span>Returned on time</span></div>' +
      '<div class="stat"><b>' + REPW.reduce((n, r) => n + r[2], 0) + '</b><span>Reports handled in 4 weeks</span></div><div class="stat"><b>1.9 h</b><span>Average time to close a report, last week (was 5.1 h)</span></div></div>' +
      '<div class="charts"><div class="panel"><h2 style="font-size:16px">Loans per week</h2><div class="hint" style="margin-bottom:10px">Up from 12 to 24 since the group moved to Burrowed.</div>' + barChart() + '</div>' +
      '<div class="panel"><h2 style="font-size:16px">Reports by week</h2><div class="hint" style="margin-bottom:10px">Every report was closed; cases close faster with the ready-made steps.</div>' +
      '<table class="t"><tr><th>Week of</th><th class="num">Opened</th><th class="num">Closed</th><th class="num">Avg. time to close</th></tr>' + REPW.map(r => '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td></tr>').join('') + '</table></div></div>';
  }

  /* ---------- frame: header, nav, demo controls ---------- */
  function frame(route) {
    const sel = $('#scope'), list = mine();
    sel.innerHTML = '<option value="all">All my communities (' + list.length + ')</option>' + list.map(c => '<option value="' + c.id + '"' + (ui.scope === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
    if (ui.scope === 'all') sel.value = 'all';
    const nav = [['overview', 'Overview', 'home', 0], ['reports', 'Reports', 'flag', openReports().length], ['chats', 'Group chats', 'chat', 0], ['loans', 'Loans', 'swap', deals().filter(d => B.isOverdue(d)).length],
      ['members', 'Members', 'people', 0], ['posts', 'Posts and badges', 'posts', badgeReqs().length], ['settings', 'Settings', 'settings', 0], ['stats', 'Stats', 'chart', 0]];
    $('#side').innerHTML = nav.map(([k, l, ic, n]) => '<a href="#/' + k + '"' + (route === k ? ' class="on stone butter" aria-current="page"' : '') + '>' + I(ic) + l + (n ? '<i class="count">' + n + '</i>' : '') + '</a>').join('') +
      '<div class="later">Quick jobs on the go: the Admin tab in the phone app.<br><a href="../customer/index.html" target="_blank">Open the phone app ↗</a></div>';
    $('#todayLabel').textContent = D.short(S().today);
  }
  function demoBar() {
    let el = $('#demoBar');
    if (!el) { el = document.createElement('div'); el.className = 'demo-bar'; el.id = 'demoBar'; document.body.appendChild(el); }
    el.innerHTML = '<div class="row"><b>Demo controls</b><span class="tag">(not part of the product)</span></div>' +
      '<div class="row">You are <b>John (admin)</b>. Today: <b>' + D.short(S().today) + '</b><button data-d="next">Next day</button><button data-d="skip">Skip 3 days</button><button data-d="reset">Reset</button></div>' +
      '<div class="row" style="color:#FDBA74">Open the phone app in another tab: what members do there shows up here.</div>';
  }

  /* ---------- router ---------- */
  function render() {
    const parts = (location.hash || '#/overview').replace(/^#\/?/, '').split('/');
    const route = parts[0] || 'overview', id = parts[1];
    const main = $('#main'), keep = main.scrollTop;
    const html = route === 'reports' ? reportsScreen(id) : route === 'chats' ? chatsScreen(id) : route === 'loans' ? loans(id) : route === 'members' ? membersScreen(id)
      : route === 'posts' ? postsScreen(id) : route === 'settings' ? settings() : route === 'stats' ? stats() : overview();
    frame(['reports', 'chats', 'loans', 'members', 'posts', 'settings', 'stats'].includes(route) ? route : 'overview');
    main.innerHTML = html;
    const msgs = main.querySelector('.cmsgs'); if (msgs) msgs.scrollTop = msgs.scrollHeight; // newest messages in view
    // animate only when the screen or the open item changes, not when an action re-draws the same view
    main.classList.toggle('enter', render.last !== route);
    const pane = main.querySelector('.pane');
    if (pane && render.last === route && render.lastId !== id) pane.classList.add('enter');
    main.scrollTop = render.last === route ? keep : 0; render.last = route; render.lastId = id;
    demoBar();
  }

  /* ---------- events ---------- */
  const val = k => (ui.text[k] || '').trim();
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-href]'); if (h && !e.target.closest('[data-act]')) { go(h.dataset.href); return; }
    const d = e.target.closest('[data-d]');
    if (d) {
      if (d.dataset.d === 'next') B.nextDay();
      if (d.dataset.d === 'skip') { B.nextDay(); B.nextDay(); B.nextDay(); }
      if (d.dataset.d === 'reset' && confirm('Reset all demo data (phone app too)?')) { B.reset(); ui.text = {}; ui.checked.clear(); go('#/overview'); }
      return;
    }
    const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT' && el.type === 'range') return;
    const a = el.dataset.act, v = el.dataset.v;
    const A = {
      repTab: () => { ui.repTab = v; go('#/reports'); render(); },
      loanF: () => { ui.loanF = v; render(); },
      memF: () => { ui.memF = v; render(); },
      postF: () => { ui.postF = v; ui.checked.clear(); render(); },
      warn: () => { if (!val('w' + v)) return toast('Write the message first'); act(() => B.warn(v, val('w' + v))); toast('Sent privately and logged'); },
      other: () => { act(() => B.otherSide(v, el.dataset.u, val('o' + v))); toast('Sent privately to ' + u(el.dataset.u).first); },
      pin: () => { act(() => B.pinReminder(v, val('g' + v))); toast('Pinned in the group for 7 days, no names'); },
      hide: () => { act(() => B.hideMsg(v)); toast('Message hidden from the group'); },
      remove: () => { const r = B.report(v); if (confirm('Remove ' + u(r.about).first + ' from ' + B.community(r.cid).short + '?')) { act(() => B.removeMember(v)); toast(u(r.about).first + ' removed'); } },
      close: () => { act(() => B.closeCase(v)); toast('Case closed. The reporters were told privately.'); },
      nudge: () => { act(() => B.nudge(v, val('n' + v))); toast('Sent privately'); },
      word: () => { if (!val('pw' + v)) return; act(() => B.privateWord(v, val('pw' + v))); ui.text['pw' + v] = null; toast('Sent privately to ' + u(v).first); },
      ubadge: () => { const b = $('#badgeSel').value; act(() => B.giveUserBadge(v, b)); toast('“' + b + '” given to ' + u(v).first); },
      kick: () => { const c = B.community(el.dataset.c); if (confirm('Remove ' + u(v).first + ' from ' + c.short + '?')) { act(() => B.removeFromCommunity(c.id, v)); toast(u(v).first + ' removed from ' + c.short); } },
      badge: () => { act(() => B.giveBadge(v)); toast('“Checked” badge given'); },
      startCase: () => { const r = act(() => B.reportMsg(v, el.dataset.m, 'Spotted by an admin')); go('#/reports/' + r.id); toast('Case opened. Same steps: private first.'); },
      sel: () => { el.checked ? ui.checked.add(v) : ui.checked.delete(v); render(); },
      selAll: () => { const all = [...document.querySelectorAll('input[data-act="sel"]')].map(x => x.dataset.v); if (el.checked) all.forEach(x => ui.checked.add(x)); else ui.checked.clear(); render(); },
      clearSel: () => { ui.checked.clear(); render(); },
      removeOne: () => { const p = B.post(v); if (!confirm('Remove “' + p.title + '” from Home? ' + u(p.by).first + ' gets a private message.')) return; act(() => B.removePost(v)); toast('Removed from Home'); },
      bulkRemove: () => { const ids = [...ui.checked]; if (!confirm('Remove ' + plural(ids.length, 'post') + ' from Home? Each owner gets a private message.')) return; act(() => ids.forEach(id => B.removePost(id))); ui.checked.clear(); toast(plural(ids.length, 'post') + ' removed'); },
      keep: () => { act(() => B.updateCommunity(v, { keepDays: Number(el.dataset.n) })); toast('Messages now disappear after ' + el.dataset.n + ' days'); },
      savePin: () => { act(() => B.updateCommunity(v, { pinned: val('pin' + v) })); toast('Pinned note saved'); },
      addAdmin: () => { const m = $('#co-' + v).value; act(() => B.addAdmin(v, m)); toast(u(m).first + ' is now a co-admin'); }
    };
    if (A[a]) A[a]();
  });
  document.addEventListener('input', e => {
    if (e.target.dataset.t) ui.text[e.target.dataset.t] = e.target.value;
    if (e.target.dataset.act === 'limit') $('#limV-' + e.target.dataset.v).textContent = e.target.value;
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'scope') { ui.scope = e.target.value; ui.checked.clear(); render(); }
    if (e.target.dataset.act === 'limit') { act(() => B.setLimit(e.target.dataset.v, Number(e.target.value))); toast('Daily limit set to ' + e.target.value); }
  });
  // chart tooltip (Stats)
  document.addEventListener('mousemove', e => {
    const tip = $('#tip'); if (!tip) return;
    const hit = e.target.closest && e.target.closest('.hit');
    if (!hit) { tip.classList.add('hidden'); return; }
    const box = tip.parentElement.getBoundingClientRect();
    tip.textContent = hit.dataset.tip; tip.style.left = (e.clientX - box.left) + 'px'; tip.style.top = (e.clientY - box.top) + 'px'; tip.classList.remove('hidden');
  });

  window.addEventListener('hashchange', render);
  B.subscribe(() => {
    const ae = document.activeElement;
    if (ae && ae.tagName === 'TEXTAREA') return; // don't redraw while someone is typing
    render();
  });
  $('#wordmark').innerHTML = Burrowed.wordmark({ height: 30, color: '#1B2262' });
  // the loading screen: the same opening animation as the phone, once per session (it plays through)
  (function splash() {
    try { if (sessionStorage.getItem('burrowed.consoleIntro')) return; sessionStorage.setItem('burrowed.consoleIntro', '1'); } catch (e) {}
    const sp = document.createElement('div'); sp.className = 'splash'; document.body.appendChild(sp);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sp.innerHTML = '<div class="splash-art" aria-hidden="true">' + Burrowed.burrow({ screen: true }) + '</div><div class="splash-word"></div><div class="splash-tag">Admin console</div>';
    let wait = 1400;
    if (still) sp.querySelector('.splash-word').innerHTML = Burrowed.wordmark({ height: 90, color: '#fff', mole: 'hole' });
    else { const run = Burrowed.intro(sp.querySelector('.splash-word'), { height: 90, color: '#fff' }); wait = run.duration + 700;
      sp.querySelector('.splash-tag').animate([{ opacity: 0 }, { opacity: 1 }], { delay: run.duration - 400, duration: 400, fill: 'both' }); }
    setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }, wait);
  })();
  $('#meAv').innerHTML = av(ME, 32);
  $('#meName').textContent = u(ME).name;
  render();
})();
