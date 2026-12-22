/* User test mode: for running the usability tests in docs/test-plan.md (not part of the product).
   index.html opens an app with #test=member, #test=phone or #test=console. The tester sees only the task, as a
   mini story: no button names, no highlights, no "well done" (Lecture 5: don't guide, don't hint).
   Behind the scenes it sets up each task (Melanie answers, days pass), times it and counts taps.
   For the guided demo with pop-ups, see shared/story.js.

   TO CHANGE THE WORDING, edit TESTS below. A task has:
     say    what the tester reads
     setup  puts the demo data in the right state, whatever happened in the task before
     done   true once the task has really been done (null = the person running the test decides)
     note   a short remark for the results, for example what they did instead */
(function () {
  const B = window.B, D = B.D, RUN = 'burrowed.testRun', SAVED = 'burrowed.testResults';
  const $ = s => document.querySelector(s), esc = B.esc;
  const PHONE = !!$('#phone');
  const route = () => (location.hash || '#/').replace(/^#\/?/, '');
  const drill = () => B.state.deals.filter(d => d.postId === 'p1' && d.borrower === 'aaron' && d.status !== 'declined').pop();
  const cans = () => B.state.reports.find(r => r.msgId === 'm5');
  const as = (who, f) => B.actAs(who, f);
  const inGs = () => { if (!B.community('gs').members.includes('aaron')) as('aaron', () => B.join('gs')); };
  const drillOut = () => { // Aaron has the drill, whether or not he managed to ask for it himself
    inGs();
    if (!drill()) as('aaron', () => B.request('p1', B.state.today, D.add(B.state.today, 2), ''));
    if (drill().status === 'requested') as('melanie', () => B.accept(drill().id));
    while (drill().status === 'agreed' && B.state.today < drill().pickup) B.nextDay();
    if (drill().status === 'agreed') as('melanie', () => B.pickUp(drill().id));
  };
  const joined = () => B.state.communities.filter(c => c.members.includes('aaron'));
  const said = () => B.state.chats.some(c => c.type !== 'group' && c.members.includes('melanie') && c.msgs.slice(run.msgs[c.id] || 0).some(m => m.from === 'aaron'));

  const ADMIN = needs => [
    needs,
    { id: 'A2', say: 'A member reported a joke that upset people in your group. Deal with it the way you think is fair.',
      done: () => { const s = cans().steps; return !!s.warned && (!!s.reminded || cans().status === 'closed'); },
      note: () => { const s = cans().steps; return [s.warned && 'warned privately', s.otherSide && 'spoke to the other side', s.reminded && 'reminded the group', s.hidden && 'hid the message', cans().status === 'closed' && 'closed the case'].filter(Boolean).join(', ') || 'did nothing with the report'; } },
    { id: 'A3', say: 'Eli is selling an electric bike. He wants his post to look more trustworthy. Help him.',
      done: () => B.post('p10').badge === 'checked' },
    { id: 'A4', say: 'Members say there are too many messages in the group chat. Find a way to cut them down.',
      done: () => B.community('gs').msgLimit < 5, note: () => 'limit is now ' + B.community('gs').msgLimit + ' a day' }
  ];
  const TESTS = {
    member: { app: 'phone', me: 'aaron', name: 'Member, on the phone', who: 'You are Aaron, 24. You just moved to Givat Shmuel.',
      tasks: [
        { id: 'M1', say: 'A friend told you that neighbours use this app to lend each other things. Get into a group near where you live.',
          done: () => joined().length > 0, note: () => joined().map(c => c.name).join(', ') },
        { id: 'M2', say: 'You are now in the group Givat Shmuel Anglos. You need a drill to hang your curtains. Find one, and ask to borrow it for two days.', setup: inGs,
          done: () => !!drill() && D.diff(drill().due, drill().pickup) === 2, note: () => drill() ? 'asked for ' + D.diff(drill().due, drill().pickup) + ' days' : '' },
        { id: 'M3', say: 'Melanie said yes, and you now have her drill. Everything she promised is there, and it looks fine. Confirm that in the app.', setup: drillOut,
          done: () => !!drill().confirmed },
        { id: 'M4', say: 'Someone in your group chat made a joke about selling empty drink cans. It upset you. Get it dealt with, without starting an argument in the group.', setup: inGs,
          done: () => B.state.reports.some(r => r.by.includes('aaron')) },
        { id: 'M5', say: 'You used the drill, and its battery died after 15 minutes. Let Melanie know.', setup: drillOut,
          done: () => !!drill().problem, note: () => !drill().problem && said() ? 'told her in the chat instead' : '' },
        { id: 'M6', say: 'You have camping chairs that you hardly use. Offer them to your neighbours to borrow.', setup: inGs,
          done: () => B.state.posts.some(p => p.by === 'aaron' && p.kind === 'offer' && p.deal === 'lend'),
          note: () => { const p = B.state.posts.find(x => x.by === 'aaron'); return p && p.deal !== 'lend' ? 'posted, but not to lend' : ''; } }
      ] },
    phone: { app: 'phone', me: 'john', admin: true, name: 'Admin, on the phone', who: 'You are John. You run a group of neighbours called Givat Shmuel Anglos.',
      tasks: ADMIN({ id: 'A1', say: 'Check if anything in your group needs you today. Say out loud what you find.', done: () => !!run.seen, watch: () => route() === 'admin/gs' }) },
    console: { app: 'console', me: 'john', admin: true, name: 'Admin, on the desktop', who: 'You are John. You run a group of neighbours called Givat Shmuel Anglos.',
      tasks: ADMIN({ id: 'A1', say: 'Check if anything in your group needs you today. Say out loud what you find.', done: null }) }
  };

  /* ---------- the session: kept in this tab, so a refresh doesn't lose it ---------- */
  let run = null; // { id, who, step, on, from, taps, at, msgs, seen, log }
  const save = () => { try { sessionStorage.setItem(RUN, JSON.stringify(run)); } catch (e) { /* blocked */ } };
  const T = () => TESTS[run.id], task = () => T().tasks[run.step];
  const isDone = () => !!task().done && !!task().done();
  function begin(id) { run = { id, who: '', step: -1, on: false, log: [] }; window.burrowedPrepare(TESTS[id].me); save(); }
  function ready(step) { // set up the next task while its text is on the screen
    run.step = step; run.on = false; run.at = 0; run.taps = 0; run.seen = false;
    if (step < T().tasks.length) {
      if (task().setup) task().setup();
      if (PHONE) B.setMe(T().me);
      location.hash = PHONE ? '#/' : '#/overview';
    } else keep();
    save(); draw();
  }
  function go() {
    if (PHONE) { // no search or filter left over from the task before
      const f = $('.fline .fclear'), s = $('#q'); if (f) f.click();
      if (s && s.value) { s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    run.on = true; run.from = Date.now(); run.taps = 0; run.at = 0;
    run.msgs = {}; B.state.chats.forEach(c => { run.msgs[c.id] = c.msgs.length; });
    save(); draw();
  }
  function stop(gaveUp) {
    const t = task(), ok = isDone();
    run.log.push({ id: t.id, say: t.say, secs: Math.round(((run.at || Date.now()) - run.from) / 1000), taps: run.at ? run.tapsAt : run.taps,
      seen: !t.done ? 'you decide' : ok ? 'done' : gaveUp ? 'gave up' : 'thought it was done', result: !t.done ? '' : ok ? 'Pass' : 'Fail', note: (t.note && t.note()) || '' });
    ready(run.step + 1);
  }
  function tick() { // notes the moment the task is really done, without telling the tester
    if (!run || !run.on) return;
    if (task().watch && !run.seen && task().watch()) { run.seen = true; save(); }
    if (!run.at && isDone()) { run.at = Date.now(); run.tapsAt = run.taps; save(); }
  }
  document.addEventListener('click', e => { if (run && run.on && e.isTrusted && !e.target.closest('.ut, .ut-card')) { run.taps++; save(); } }, true);

  /* ---------- results: kept in this browser until you delete them ---------- */
  const all = () => { try { return JSON.parse(localStorage.getItem(SAVED)) || []; } catch (e) { return []; } };
  function keep() {
    if (!run.key) run.key = run.who + '-' + Date.now();
    const rest = all().filter(x => x.key !== run.key);
    try { localStorage.setItem(SAVED, JSON.stringify(rest.concat({ key: run.key, who: run.who, test: T().name, day: new Date().toLocaleString('en-GB'), log: run.log }))); } catch (e) { /* blocked */ }
  }
  function csv() {
    const q = x => '"' + String(x).replace(/"/g, '""') + '"';
    return '\ufeff' + [['Tester', 'Test', 'When', 'Task', 'What they were asked', 'Result', 'Seconds', 'Taps', 'What the app saw', 'Note']]
      .concat(all().flatMap(s => s.log.map(r => [s.who, s.test, s.day, r.id, r.say, r.result, r.secs, r.taps, r.seen, r.note]))).map(r => r.map(q).join(',')).join('\r\n');
  }
  function download() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = 'burrowed-user-tests.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- what is on the screen ---------- */
  let screen, card, results = false, small = false;
  const btn = (k, label, cls) => '<button class="' + (cls || 'ut-link') + '" data-ut="' + k + '">' + label + '</button>', MAIN = 'stone ut-btn';
  function draw() {
    if (!screen) {
      screen = document.createElement('div'); screen.className = 'ut'; card = document.createElement('div'); card.className = 'ut-card';
      document.body.append(screen, card); [screen, card].forEach(el => el.addEventListener('click', click));
      screen.addEventListener('change', e => { if (e.target.dataset.row) { run.log[e.target.dataset.row].result = e.target.value; keep(); save(); } });
    }
    document.body.classList.add('test-on'); document.body.classList.toggle('test-admin', !!T().admin); document.body.classList.toggle('test-console', !PHONE);
    const app = $('.stage, .app'), n = T().tasks.length; app.inert = !run.on;
    screen.hidden = run.on; card.hidden = !run.on;
    if (run.on) {
      card.classList.toggle('small', small);
      card.innerHTML = '<div class="ut-n"><b>Task ' + (run.step + 1) + ' of ' + n + '</b>' + btn('size', small ? 'Show' : 'Hide') + '</div>' + (small ? '' : '<p>' + esc(task().say) + '</p>' + btn('done', 'Done with this task', MAIN) + btn('skip', 'I’m stuck, skip it') + '<p class="ut-small">The app won’t say if you got it right. Press Done when you think you have.</p>');
      return;
    }
    let h;
    if (run.step < 0) h = '<h1>' + T().name + '</h1><p>For the person running the test. Which tester is this?</p><div class="ut-who">' + ['P1', 'P2', 'P3', 'P4', 'P5', 'Practice'].map(p => btn('who:' + p, p, MAIN)).join('') + '</div>' + btn('exit', 'Cancel');
    else if (run.step >= n) h = results ? table() : Burrowed.mole({ size: 110, pose: 'cheer', mood: 'joy' }) + '<h1>Thank you!</h1><p>That was the last task. Please tell the person running the test that you’ve finished.</p>' + btn('results', 'Results (for the person running the test)');
    else h = '<div class="ut-n"><b>Task ' + (run.step + 1) + ' of ' + n + '</b></div>' + (run.step ? '' : '<p>' + T().who + '</p>') + '<p class="ut-say">' + esc(task().say) + '</p><p class="ut-small">' + (run.step ? 'Say what you’re thinking as you go.' : 'Say what you’re thinking as you go. This box won’t tell you if you got it right: when you think you’ve done it, press <b>Done with this task</b>. We’re testing the app, not you.') + '</p>' + btn('go', 'Start', MAIN);
    screen.innerHTML = '<div class="ut-box' + (results ? ' wide' : '') + '" role="dialog" aria-modal="true">' + h + '</div>';
    const f = screen.querySelector('.ut-btn'); if (f) f.focus({ preventScroll: true });
  }
  function table() {
    return '<h1>' + esc(run.who) + ': results</h1><table><tr><th>Task</th><th>Result</th><th>Time</th><th>Taps</th><th>What the app saw</th></tr>' + run.log.map((r, i) =>
      '<tr><td><b>' + r.id + '</b> ' + esc(r.say) + '</td><td><select data-row="' + i + '" aria-label="Result of ' + r.id + '">' + ['', 'Pass', 'Close call', 'Fail'].map(o => '<option' + (o === r.result ? ' selected' : '') + ' value="' + o + '">' + (o || 'You decide') + '</option>').join('') + '</select></td><td>' + Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0') + '</td><td>' + r.taps + '</td><td>' + esc(r.seen + (r.note ? ': ' + r.note : '')) + '</td></tr>').join('') +
      '</table><p class="ut-small">Change Pass to Close call if they got there with difficulty. The file has every tester saved in this browser.</p>' + btn('csv', 'Download all results', MAIN) + btn('exit', 'Close');
  }
  function click(e) {
    const b = e.target.closest('[data-ut]'); if (!b) return;
    const [k, v] = b.dataset.ut.split(':');
    if (k === 'who') { run.who = v; ready(0); }
    if (k === 'go') go();
    if (k === 'done') { tick(); stop(false); }
    if (k === 'skip') { tick(); stop(true); }
    if (k === 'size') { small = !small; draw(); }
    if (k === 'results') { results = true; draw(); }
    if (k === 'csv') download();
    if (k === 'exit') { try { sessionStorage.removeItem(RUN); } catch (x) { /* blocked */ } location.href = '../index.html'; }
  }

  /* ---------- go ---------- */
  const m = location.hash.match(/^#test=(\w+)/), here = id => TESTS[id] && TESTS[id].app === (PHONE ? 'phone' : 'console');
  if (m && here(m[1])) {
    begin(m[1]);
    try { history.replaceState(null, '', PHONE ? '#/' : '#/overview'); } catch (e) { location.hash = '#/'; }
  } else { try { run = JSON.parse(sessionStorage.getItem(RUN)); } catch (e) { /* blocked */ } if (run && !here(run.id)) run = null; }
  if (!run) return;
  document.body.classList.add('test-on');
  const wait = setInterval(() => { // the opening animation plays first, as for any new member
    if (document.readyState !== 'complete' || $('.splash:not(.hidden)')) return;
    clearInterval(wait); draw(); setInterval(tick, 150);
  }, 150);
})();
