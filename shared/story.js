/* "Follow the story": a guided demo of the prototype (not part of the product). It says what to tap, so it is not for
   user tests: those use shared/usertest.js, which shows only the task.
   index.html opens an app with #story=aaron, #story=john or #story=console. This file then resets the demo data,
   prepares the starting state and shows pop-ups that say what to tap. With no story running it does nothing.

   TO CHANGE THE WORDING, edit STORIES below. How a step works:
     why    one or two short sentences: what happens and why (part of the story)
     auto   something that happens by itself: { need, delay, wait, run }. It runs while need() is true
     parts  the ways to get there, DEEPEST FIRST. The first part that fits the current screen is shown, so a tester
            who wanders off gets directions back. A part has:
              at    the element to highlight (a selector or a function). The part is skipped if it isn't on the screen
              when  an extra condition
              say   the instruction. <b>…</b> is the exact name of a button
              read  a name: the tester only reads here, and taps Next
              why   replaces the step's own "why"
              help  { label, run }: a small extra button
     done   true once the tester has really done it. The story then moves on by itself */
(function () {
  const B = window.B, D = B.D;
  const KEY = 'burrowed.story', TAB = 'burrowed.storyTab'; // progress, and which browser tab the story runs in
  const $ = s => document.querySelector(s);
  const PHONE = !!$('#phone');

  /* ---------- what the steps can ask about ---------- */
  let prog = null; // { id, tab, step, depth, seen }
  const route = () => (location.hash || '#/').replace(/^#\/?/, '');
  const drill = () => B.state.deals.filter(d => d.postId === 'p1' && d.borrower === 'aaron' && d.status !== 'declined').pop();
  const cans = () => B.state.reports.find(r => r.msgId === 'm5' && r.by.includes('aaron'));
  const seen = k => !!prog.seen[k];
  const inGs = () => B.community('gs').members.includes('aaron');
  const on = s => { const el = $(s); return !!el && el.classList.contains('on'); };
  const dealChat = () => '#/chat/' + drill().chat;
  const daysAfter = () => { const n = B.daysLate(drill()); return n + (n === 1 ? ' day' : ' days'); };
  const WORDS = /batter|charge|power|died/i; // the words that make Burrowed check the record (B.problem)

  // ways back on the phone
  const toHome = { at: '#tabbar a[data-tab="home"]', say: 'Tap <b>Home</b> at the bottom.' };
  const toChats = { at: '#tabbar a[data-tab="communities"]', say: 'Tap <b>Communities</b> at the bottom.' };
  const toDeal = [{ at: () => $('.clist a[href="' + dealChat() + '"]'), say: 'Tap the chat with <b>Melanie Ross</b>.' }, toChats];
  const toGroup = [{ at: '.clist a[href="#/group/gs"]', say: 'Tap <b>Givat Shmuel Anglos</b>.' }, toChats];
  const toAdmin = [
    { at: '.attn[href="#/admin/gs"]', say: 'Tap the notice about <b>GS Anglos</b>.' },
    { at: '.navbar a[href="#/admin/gs"]', say: 'Tap the orange <b>Admin</b> button at the top.' }].concat(toGroup);
  // the way there in the console: the menu on the left. If a filter or the community switch hides the row, say so
  const nav = (k, name) => ({ at: '#side a[href="#/' + k + '"]', say: 'Click <b>' + name + '</b> in the menu on the left.' });
  const scope = { at: '#scope', when: () => !['all', 'gs'].includes($('#scope').value), say: 'Choose <b>All my communities</b> at the top.' };

  /* ---------- the stories ---------- */
  const STORIES = {
    aaron: {
      app: 'phone', me: 'aaron', look: 'member',
      ok: () => (prog.step < 1 || inGs()) && (prog.step < 3 || !!drill()),
      end: 'You were Aaron. You borrowed a drill, and you and Melanie can trust each other next time.',
      steps: [
        { why: 'You are Aaron. You just moved to Givat Shmuel, and you need a drill to hang your curtains. First, join a group of neighbours.',
          parts: [
            { at: '[data-act="join"][data-v="gs"]', say: 'Tap <b>Join</b> for Givat Shmuel Anglos.' },
            { at: '.stack a[href="#/find"]', say: 'Tap <b>Find more communities</b>.' }, toChats],
          done: inGs },

        { why: 'You are in the group. Now find a drill. Melanie, a neighbour, has one.',
          parts: [
            { at: '.facts', when: () => route() === 'post/p1' && seen('trust'), read: 'cond', why: 'This is what the drill is like now. Look at the battery.', say: 'Read the <b>Condition</b>, then tap Next.' },
            { at: '.owner', when: () => route() === 'post/p1', read: 'trust', why: 'You don’t know Melanie. This line shows how long she has been a member, how many loans she has made, and her stars.', say: 'Read the line under <b>Melanie Ross</b>, then tap Next.' },
            { at: '.fcard[href="#/post/p1"]', say: 'Tap <b>Cordless drill, GPT compact</b>.' },
            { at: '#q', when: () => $('#q').value, say: 'Clear the search box to see everything.' },
            { at: '.fline .fclear', say: 'Tap <b>Clear</b> to see everything.' }, toHome],
          done: () => seen('trust') && seen('cond') },

        { why: 'The drill looks right, and Melanie looks safe to borrow from. Ask her. Only she will see it.',
          parts: [
            { at: '[data-act="sendReq"][data-v="p1"]', when: () => on('[data-act="days"][data-v="2"]'), say: 'Tap <b>Send request</b>.' },
            { at: '[data-act="days"][data-v="2"]', when: () => route() === 'request/p1', say: 'Under “For how long”, tap <b>2 days</b>.' },
            { at: '.cta a[href="#/request/p1"]', say: 'Tap <b>Ask to borrow</b>.' },
            { at: '.fcard[href="#/post/p1"]', say: 'Tap <b>Cordless drill, GPT compact</b>.' }, toHome],
          done: () => !!drill() },

        { why: 'Melanie said yes. You went to her home, and she gave you the drill. This happened by itself in the story.',
          auto: { need: () => ['requested', 'agreed'].includes(drill().status), delay: 2800, wait: 'Your request went to Melanie. Wait a moment for her answer…',
            run: () => {
              const d = drill();
              if (d.status === 'requested') B.actAs('melanie', () => B.accept(d.id));
              while (B.state.today < drill().pickup) B.nextDay();
              B.actAs('melanie', () => B.pickUp(d.id));
            } },
          parts: [
            { at: '.deal .track', read: 'got', say: 'See that the drill is now <b>Picked up</b>, then tap Next.' },
            { read: 'got', say: 'Tap Next to go on.' }],
          done: () => seen('got') },

        { why: 'Burrowed saved a record of the drill: photos, condition and parts. It protects you both. It says the battery is weak.',
          parts: [
            { at: '[data-act="confirm"]', when: () => ![...document.querySelectorAll('[data-chk]')].some(x => !x.checked), say: 'Tap <b>It matches</b>.' },
            { at: () => { const x = $('.screen .check'); return x && x.parentNode; }, when: () => route() === 'record/' + drill().id,
              say: () => { const n = document.querySelectorAll('[data-chk]:not(:checked)').length; return 'You got everything. Tick all five items' + (n < 5 ? ' (<b>' + n + ' left</b>).' : '.'); } },
            { at: () => $('.deal a.note[href="#/record/' + drill().id + '"]'), say: 'Tap <b>Check the condition record</b>.' }].concat(toDeal),
          done: () => drill().confirmed },

        { why: 'In the group chat, Yoni made a joke about selling empty cans. It hurt people. You want to tell the admins, but not in front of everyone.',
          parts: [
            { at: '[data-act="sendReport"][data-m="m5"]', when: () => on('[data-act="reason"][data-v="Offensive or hurtful"]'), say: 'Tap <b>Report privately</b>.' },
            { at: '[data-act="reason"][data-v="Offensive or hurtful"]', when: () => route() === 'report/gs/m5', say: 'Tap <b>Offensive or hurtful</b>.' },
            { at: '#msheet [data-act="mreport"]', when: () => /drink cans/.test($('#msheet .mprev').textContent), say: 'Tap <b>Report privately</b>.' },
            { at: '.bub[data-msg="m5"]', say: 'Tap Yoni’s message about the <b>empty drink cans</b>.' }].concat(toGroup),
          done: () => !!cans() },

        { why: 'You use the drill, and after 15 minutes the battery dies. Did you break it? Tell Melanie.',
          parts: [
            { at: '.sysc.check', when: () => !!drill().problem, read: 'check', why: 'Burrowed compared your message with the record. The battery was already weak, so it isn’t your fault. Melanie sees this too.', say: 'Read <b>Checked against the record</b>, then tap Next.' },
            { when: () => !!drill().problem && '#/' + route() === dealChat(), read: 'check', why: 'Your message went to Melanie with the record. The record says the battery was already weak, so it isn’t your fault.', say: 'Tap Next to go on.' },
            { at: '[data-act="sendProblem"]', when: () => on('[data-act="ptype"][data-v="It stopped working"]') && WORDS.test($('#pText').value), say: 'Tap <b>Send privately</b>.' },
            { at: '#pText', when: () => on('[data-act="ptype"][data-v="It stopped working"]'), say: 'Write that <b>the battery died</b>.',
              help: { label: 'Write it for me', run: () => { $('#pText').value = 'The battery died after 15 minutes.'; } } },
            { at: '[data-act="ptype"][data-v="It stopped working"]', say: 'Tap <b>It stopped working</b>.' },
            { at: () => $('.deal a[href="#/problem/' + drill().id + '"]'), say: 'Tap <b>Report a problem</b>.' }].concat(toDeal),
          done: () => !!drill().problem && seen('check') },

        { why: () => 'A few days passed, and you forgot to return the drill. It is ' + daysAfter() + ' late. You open Burrowed again.',
          auto: { need: () => drill().status === 'out' && !B.isOverdue(drill()), delay: 0,
            run: () => { let n = 0; while (!B.isOverdue(drill()) && n++ < 40) B.nextDay(); location.hash = '#/'; } },
          parts: [
            { at: () => [...document.querySelectorAll('.sysc.nudge')].pop(), when: () => '#/' + route() === dealChat(), read: 'nudge', why: 'This is a private reminder. Only you and Melanie can see it. Nothing was posted in the group.', say: 'Read the <b>Private nudge</b>, then tap Next.' },
            { at: () => $('.attn[href="' + dealChat() + '"]'), say: 'Tap the notice about your <b>cordless drill</b>.' }, toHome],
          done: () => seen('nudge') },

        { why: 'You brought the drill back. Melanie marked it as returned and gave you 5 stars. Now it’s your turn.',
          auto: { need: () => drill().status === 'out' || !drill().rated.melanie, delay: 0,
            run: () => { const id = drill().id; B.actAs('melanie', () => { if (drill().status === 'out') B.returned(id); if (!drill().rated.melanie) B.rate(id, 5, 'Brought it back, very careful'); }); } },
          parts: [
            { at: '.trustcard', when: () => !!drill().rated.aaron && ['profile', 'profile/aaron'].includes(route()), read: 'me', why: 'This is what neighbours see about you. You have your first loan and your first stars.', say: 'Look at your profile, then tap Finish.' },
            { at: '#tabbar a[data-tab="profile"]', when: () => !!drill().rated.aaron, why: 'Thanks! Your stars are on Melanie’s profile. Now see how you look to your neighbours.', say: 'Tap <b>Profile</b> at the bottom.' },
            { at: '[data-act="sendRate"]', when: () => !!$('.stars .butter'), say: 'Tap <b>Send rating</b>.' },
            { at: '.stars', say: 'How was Melanie? Tap <b>1 to 5 stars</b>.' },
            { at: () => $('.deal a[href="#/rate/' + drill().id + '"]'), say: 'Tap <b>Rate Melanie</b>.' }].concat(toDeal),
          done: () => !!drill().rated.aaron && seen('me') }
      ]
    },

    john: {
      app: 'phone', me: 'john', look: 'admin', ok: () => !!drill() && !!cans(),
      end: 'You were John. You looked after your group from your phone, and nobody was shamed in public.',
      steps: [
        { why: 'You are John. You run the group Givat Shmuel Anglos, with 487 neighbours. See if the group needs you today.',
          parts: [
            { at: '.band.orange h1', when: () => route() === 'admin/gs', read: 'inbox', why: 'This is your Admin screen. Only admins see it. A report and a badge request are waiting for you.', say: 'See what is waiting, then tap Next.' }].concat(
            [Object.assign({}, toAdmin[0], { say: 'On Home, tap the notice about <b>GS Anglos</b>.' })], toAdmin.slice(1)),
          done: () => seen('inbox') },

        { why: 'A member told you privately that a joke by Yoni hurt people. First talk to Yoni alone. Then remind the group, with no names.',
          parts: [
            { at: '[data-act="close"]', when: () => cans().steps.warned && cans().steps.reminded, why: 'Yoni knows, and the group has a reminder. You are done here.', say: 'Tap <b>Close the case</b>.' },
            { at: '[data-act="pin"]', when: () => cans().steps.warned, why: 'Yoni got your private message. Now the group: the message is ready, and it has no names.', say: 'Read the message, then tap <b>Pin for 7 days</b>.' },
            { at: '[data-act="warn"]', when: () => route() === 'case/' + cans().id, why: 'The message to Yoni is ready. Read it, and change it if you want. Only Yoni will see it.', say: 'Tap <b>Send privately</b>.' },
            { at: () => $('a.acard[href="#/case/' + cans().id + '"]'), say: 'Tap the report <b>Offensive or hurtful · Yoni</b>.' }].concat(toAdmin),
          done: () => cans().status === 'closed' },

        { why: 'Eli wants to sell an electric bike. A “checked” badge tells buyers that an admin looked at the post.',
          parts: [
            { at: '[data-act="badge"][data-v="p10"]', when: () => route() === 'post/p10', say: 'Look at the bike, then tap <b>Give “checked”</b>.' },
            { at: '.acts a[href="#/post/p10"]', say: 'Tap <b>View post</b> under the electric bike.' }].concat(toAdmin),
          done: () => B.post('p10').badge === 'checked' },

        { why: 'People say there are too many messages in the group chat. Each member can now send 5 a day. Make it fewer.',
          parts: [{ at: '.dial', when: () => route() === 'admin/gs', say: 'Move the slider under <b>Messages a day, per member</b> to the left.' }].concat(toAdmin),
          done: () => B.community('gs').msgLimit < 5 },

        { why: 'One more thing. Aaron has not brought back Melanie’s drill.',
          parts: [
            { at: () => [...document.querySelectorAll('.acard.calm')].find(x => /Cordless drill/.test(x.textContent)), when: () => route() === 'admin/gs', read: 'late',
              why: 'The drill is late, but Burrowed already sent Aaron a private reminder. You don’t have to do anything.', say: 'Read about the <b>Cordless drill</b>, then tap Finish.' }].concat(toAdmin),
          done: () => seen('late') }
      ]
    },

    console: {
      app: 'console', me: 'john', look: 'admin', ok: () => !!drill() && !!cans(),
      end: 'You were John. You looked after your groups from your desk, and nobody was shamed in public.',
      steps: [
        { why: 'You are John. You run the group Givat Shmuel Anglos, with 487 neighbours. See if anything needs you today.',
          parts: [
            { at: '.col.need', read: 'inbox', why: 'You are John. You run the group Givat Shmuel Anglos, with 487 neighbours. This column shows what is waiting for you.', say: 'Look at <b>Needs you</b>, then click Next.' },
            nav('overview', 'Overview')],
          done: () => seen('inbox') },

        { why: 'A member told you privately that a joke by Yoni hurt people. First talk to Yoni alone. Then remind the group, with no names.',
          parts: [
            { at: '.pane [data-act="close"]', when: () => route() === 'reports/' + cans().id && cans().steps.warned && cans().steps.reminded, why: 'Yoni knows, and the group has a reminder. You are done here.', say: 'Click <b>Close the case</b>.' },
            { at: '.pane [data-act="pin"]', when: () => route() === 'reports/' + cans().id && cans().steps.warned, why: 'Yoni got your private message. Now the group: the message is ready, and it has no names.', say: 'Read the message, then click <b>Pin for 7 days</b>.' },
            { at: '.pane [data-act="warn"]', when: () => route() === 'reports/' + cans().id, why: 'The message to Yoni is ready. Read it, and change it if you want. Only Yoni will see it.', say: 'Click <b>Send privately</b>.' },
            { at: () => $('tr[data-href="#/reports/' + cans().id + '"], a.card[href="#/reports/' + cans().id + '"]'), say: 'Click the report <b>Offensive or hurtful</b> about Yoni.' },
            scope,
            { at: () => $('[data-act="repTab"][data-v="' + cans().status + '"]'), say: () => 'Click <b>' + (cans().status === 'open' ? 'Open' : 'In progress') + '</b> to see the report about Yoni.' },
            nav('reports', 'Reports')],
          done: () => cans().status === 'closed' },

        { why: 'Eli wants to sell an electric bike. A “checked” badge tells buyers that an admin looked at the post.',
          parts: [
            { at: '.pane [data-act="badge"][data-v="p10"]', say: 'Look at the bike, then click <b>Give “checked”</b>.' },
            { at: 'tr[data-href="#/posts/p10"], a.card[href="#/posts/p10"]', say: 'Click <b>Folding electric bike</b>.' },
            scope,
            { at: '[data-act="postF"][data-v="badge"]', say: 'Click <b>Badge requested</b>.' },
            nav('posts', 'Posts and badges')],
          done: () => B.post('p10').badge === 'checked' },

        { why: 'People say there are too many messages in the group chat. Each member can now send 5 a day. Make it fewer.',
          parts: [
            { at: () => { const x = $('#lim-gs'); return x && x.closest('.sec'); }, say: 'Under Givat Shmuel Anglos, move the slider <b>Messages a day, per member</b> to the left.' },
            scope, nav('settings', 'Settings')],
          done: () => B.community('gs').msgLimit < 5 },

        { why: 'One more thing. Aaron has not brought back Melanie’s drill.',
          parts: [
            { at: () => [...document.querySelectorAll('.pane .timeline li')].find(x => /Private nudge/.test(x.textContent)), when: () => route() === 'loans/' + drill().id, read: 'late',
              why: 'The drill is late, but Burrowed already sent Aaron a private reminder. You don’t have to do anything.', say: 'Read <b>Private nudge sent to Aaron</b>, then click Finish.' },
            { at: () => $('tr[data-href="#/loans/' + drill().id + '"], a.card[href="#/loans/' + drill().id + '"]'), say: 'Click <b>Cordless drill</b>.' },
            scope,
            { at: '[data-act="loanF"][data-v="active"]', say: 'Click <b>Active</b> to see all loans.' },
            nav('loans', 'Loans')],
          done: () => seen('late') }
      ]
    }
  };

  /* ---------- the starting state ---------- */
  function prepare(id) { prepareFor(STORIES[id].me); }
  function prepareFor(me) {
    B.reset();
    if (me === 'john') { // Aaron joined and borrowed the drill; it is one day late; today he reported the message
      B.actAs('aaron', () => B.join('gs'));
      const today = B.state.today, d = B.actAs('aaron', () => B.request('p1', today, D.add(today, 2), 'Hi Melanie, could I borrow your cordless drill? I can pick it up today after 17:00.'));
      B.actAs('melanie', () => { B.accept(d.id); B.pickUp(d.id); });
      B.actAs('aaron', () => B.confirmCond(d.id));
      while (!B.isOverdue(B.deal(d.id))) B.nextDay(); // one day at a time, so every reminder is sent
      B.actAs('aaron', () => B.reportMsg('gs', 'm5', 'Offensive or hurtful'));
    }
    B.setMe(me);
  }
  window.burrowedPrepare = prepareFor; // the user tests start from the same demo data

  /* ---------- progress: its own key, and only in the tab where the story was started ---------- */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* blocked */ } };
  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      if (p && STORIES[p.id] && STORIES[p.id].app === (PHONE ? 'phone' : 'console') && p.tab === sessionStorage.getItem(TAB)) return p;
    } catch (e) { /* blocked, or not ours */ }
    return null;
  }
  function start(id, again) {
    prog = { id, tab: String(Date.now()) + Math.random(), step: 0, depth: 99, seen: {} };
    try {
      sessionStorage.setItem(TAB, prog.tab);
      sessionStorage.removeItem('burrowed.testRun'); // a story ends a user test left open in this tab
      if (!again) { sessionStorage.removeItem('burrowed.intro'); sessionStorage.removeItem('burrowed.consoleIntro'); } // every tester sees the opening
    } catch (e) { /* blocked */ }
    prepare(id); save();
  }
  function restart() { location.hash = '#story=' + prog.id + '&again'; location.reload(); }
  function stop() {
    prog = null;
    try { localStorage.removeItem(KEY); sessionStorage.removeItem(TAB); } catch (e) { /* blocked */ }
    close();
  }
  function close() { // back to the normal demo
    document.body.classList.remove('story-on', 'story-admin');
    if (box) box.remove(); if (ring) ring.remove(); if (end) end.remove();
    box = ring = end = null;
    const app = $('.stage, .app'); if (app) app.inert = false;
  }

  /* ---------- the pop-up ---------- */
  let box, ring, end, ask = null, small = false, cur = null, target = null, since = 0, sinceStep = -1, side = null, roomFor = null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const val = x => typeof x === 'function' ? x() : x;
  const set = (sel, html) => { const el = box.querySelector(sel); if (el._h !== html) { el._h = html; el.innerHTML = html; } };
  function build() {
    const admin = STORIES[prog.id].look === 'admin';
    document.body.classList.add('story-on'); document.body.classList.toggle('story-admin', admin);
    ring = document.createElement('div'); ring.className = 'story-ring'; ring.setAttribute('aria-hidden', 'true'); ring.hidden = true;
    box = document.createElement('div'); box.className = 'story'; box.hidden = true; box.tabIndex = -1;
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Story guide');
    box.innerHTML = '<div class="story-head"><span class="story-mole">' + Burrowed.mole({ size: 42, pose: admin ? 'admin' : 'hello' }) + '</span><b class="story-n"></b>' +
      '<button class="story-min" data-story="min"></button></div><div class="story-bar" aria-hidden="true"><i></i></div>' +
      '<div class="story-text" aria-live="polite"></div><div class="story-acts"></div><div class="story-foot"></div>';
    document.body.prepend(ring); document.body.prepend(box); // first on the page, so it is the first stop with the Tab key
    box.addEventListener('click', click);
  }
  function click(e) {
    const b = e.target.closest('[data-story]'); if (!b) return;
    const k = b.dataset.story;
    if (k === 'next') { prog.seen[cur.read] = 1; save(); }
    if (k === 'help') cur.help.run();
    if (k === 'show') reveal(target, 'center');
    if (k === 'focus') focusTarget();
    if (k === 'menu') $('#msheet .fdim').click();
    if (k === 'min') small = !small;
    if (k === 'exit' || k === 'again') ask = k;
    if (k === 'stay') ask = null;
    if (k === 'yes') { if (ask === 'exit') return stop(); return restart(); }
    tick();
    if (box && !box.contains(document.activeElement) && k !== 'focus') box.focus({ preventScroll: true }); // the button was replaced: keep keyboard users here
  }
  function focusTarget() {
    if (!target) return;
    reveal(target, 'center');
    const F = 'a,button,input,select,textarea,[tabindex]', el = target.matches(F) ? target : target.querySelector(F) || target;
    if (!el.matches(F)) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
  const btn = (k, label, cls) => '<button class="' + (cls || 'story-link') + '" data-story="' + k + '">' + label + '</button>';
  const MAIN = 'stone story-btn';

  /* what is shown now: s = { why, say, back, buttons } */
  function draw(s) {
    const all = STORIES[prog.id].steps.length;
    set('.story-n', 'Step ' + (prog.step + 1) + ' of ' + all);
    box.querySelector('.story-bar i').style.width = ((prog.step + 1) / all * 100) + '%';
    set('.story-min', small ? 'Show' : 'Hide');
    box.classList.toggle('small', small);
    if (ask) s = { say: ask === 'exit' ? 'Leave the story? You can’t come back to this step.' : 'Start again from step 1? This resets the demo.',
      buttons: btn('yes', ask === 'exit' ? 'Exit story' : 'Start again', MAIN) + btn('stay', 'Keep going') };
    set('.story-text', (s.why && !s.back ? '<p class="story-why">' + s.why + '</p>' : '') + (s.back ? '<p class="story-back">You left this step. To go back:</p>' : '') + (s.say ? '<p class="story-say">' + s.say + '</p>' : ''));
    set('.story-acts', s.buttons || '');
    set('.story-foot', ask ? '' : btn('again', 'Start again') + btn('exit', 'Exit story'));
    box.hidden = false;
  }

  /* ---------- finding the element, again after every redraw ---------- */
  const shown = el => !!el && el.isConnected && el.getClientRects().length > 0;
  const find = p => { try { const el = typeof p.at === 'function' ? p.at() : $(p.at); return shown(el) ? el : null; } catch (e) { return null; } };
  const fits = p => { try { return !p.when || !!p.when(); } catch (e) { return false; } };
  const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  // the part of the window we can use (smaller while a phone's keyboard is open)
  function view() {
    const v = window.visualViewport;
    return v ? { left: v.offsetLeft, top: v.offsetTop, right: v.offsetLeft + v.width, bottom: v.offsetTop + v.height } : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  }
  const cut = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
  function visible(el) { // the part of the element that isn't scrolled away
    let r = cut(el.getBoundingClientRect(), view());
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowY !== 'visible') r = cut(r, p.getBoundingClientRect());
    return r;
  }
  function inView(el) {
    const r = visible(el), full = el.getBoundingClientRect();
    if (r.right - r.left < 8 || r.bottom - r.top < Math.min(full.height, 60) * .7) return false;
    const x = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    return !x || el.contains(x) || x.contains(el) || box.contains(x) || !!x.closest('.toast'); // e.g. not under a sticky button
  }
  const underToast = el => { const t = $('#toast'); return !!t && shown(t) && hit(t.getBoundingClientRect(), el.getBoundingClientRect()); };
  function reveal(el, block) {
    if (!el) return;
    el.style.scrollMargin = '64px 0 84px';
    el.scrollIntoView({ block, inline: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }

  /* ---------- the engine: look at the app, decide what to show ---------- */
  function tick() {
    if (!prog) return;
    if ($('.splash:not(.hidden)')) { since = Date.now(); return; } // wait for the opening animation
    if (!box && !end) build();
    const st = STORIES[prog.id];
    if (prog.step >= st.steps.length) return finish();
    if (PHONE && B.state.me !== st.me) B.setMe(st.me);
    if (!st.ok()) { target = null; return draw({ say: 'The demo data was changed in another window.', buttons: btn('again', 'Start again', MAIN) }); }
    const step = st.steps[prog.step];
    if (sinceStep !== prog.step) { sinceStep = prog.step; since = Date.now(); }
    if (step.auto && step.auto.need()) {
      if (Date.now() - since < step.auto.delay) { target = null; return draw({ why: step.auto.wait }); }
      step.auto.run();
    }
    if (step.done()) { prog.step++; prog.depth = 99; ask = null; small = false; cur = null; save(); return tick(); }

    let el = null, i, part;
    if ($('#fsheet')) { i = 98; part = { say: 'Close the filters first.' }; el = $('#fsheet .fshow'); }
    else {
      i = step.parts.findIndex(p => fits(p) && (!p.at || (el = find(p))));
      part = step.parts[i];
      if ($('#msheet') && (!el || !$('#msheet').contains(el))) { i = 98; part = { say: 'Close this menu first.', menu: true }; el = null; }
    }
    if (!part) { target = null; return draw({ why: val(step.why) }); } // the screen is changing
    const isNew = part !== cur, moved = el !== target;
    cur = part; target = el;
    if (i < prog.depth) { prog.depth = i; save(); }
    if (isNew) { side = null; small = false; }
    const why = val(part.why || step.why);
    if (el && underToast(el)) return draw({ why, say: 'One moment…' });
    const off = el && !inView(el);
    if (off && (isNew || moved || cur.wait)) { reveal(el, 'center'); roomFor = null; }
    cur.wait = !!el && off && (isNew || moved); // look once more after a redraw
    const last = prog.step === st.steps.length - 1;
    draw({ why, say: val(part.say), back: i > prog.depth,
      buttons: (part.read ? btn('next', last ? 'Finish' : 'Next', MAIN) : '') + (part.help ? btn('help', part.help.label, MAIN) : '') + (part.menu ? btn('menu', 'Close the menu', MAIN) : '') +
        (off && !cur.wait ? btn('show', 'Show me where', part.read ? '' : MAIN) : '') + (el ? btn('focus', 'Go to the highlighted item', 'story-focus') : '') });
  }

  /* ---------- where the ring and the pop-up go: beside the element, never on top of it ---------- */
  function place() {
    if (!box || box.hidden) return;
    const el = shown(target) && !ask ? target : null, vw = view();
    const held = el && underToast(el), r = el ? visible(el) : null, seenR = r && r.right - r.left > 4 && r.bottom - r.top > 4;
    ring.hidden = !seenR || held || !inView(el);
    if (!ring.hidden) {
      const pad = 4, a = cut({ left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad }, vw);
      Object.assign(ring.style, { left: a.left + 'px', top: a.top + 'px', width: (a.right - a.left) + 'px', height: (a.bottom - a.top) + 'px', borderRadius: 'calc(' + (parseFloat(getComputedStyle(el).borderRadius) || 10) + 'px + 4px)' });
    }
    const gap = 14, m = 8;
    let area = vw, w = 330;
    if (PHONE) {
      const f = $('#phone').getBoundingClientRect(), free = vw.right - f.right;
      if (free >= 286) { // room beside the phone
        w = Math.min(330, free - 28); size(w, vw.bottom - vw.top - 2 * m);
        const h = box.offsetHeight, y = seenR ? (r.top + r.bottom) / 2 - h / 2 : f.top + 120;
        return put(f.right + 16, Math.min(Math.max(y, vw.top + m), vw.bottom - h - m));
      }
      area = cut(vw, { left: f.left + 10, right: f.right - 10, top: f.top + 10, bottom: f.bottom - 10 });
      if (free < 1) area = vw;
      w = Math.min(360, area.right - area.left - 2 * m);
    }
    size(w, area.bottom - area.top - 2 * m);
    let h = box.offsetHeight;
    const mid = (area.left + area.right - w) / 2;
    if (!seenR) return put(PHONE ? mid : area.right - w - 24, area.bottom - h - (PHONE ? 90 : 24));
    const t = { left: r.left - 4, top: r.top - 4, right: r.right + 4, bottom: r.bottom + 4 };
    const room = { below: area.bottom - m - t.bottom - gap, above: t.top - gap - area.top - m, left: PHONE ? 0 : t.left - gap - area.left - m, right: PHONE ? 0 : area.right - m - t.right - gap };
    const ok = k => k === 'left' || k === 'right' ? room[k] >= w : room[k] >= h;
    if (!side || !ok(side)) side = (PHONE ? ['below', 'above'] : ['left', 'right', 'below', 'above']).find(ok) || null;
    let k = side;
    if (!k) { // no room: scroll the element up once, then use the bigger side and shorten the pop-up
      if (roomFor !== target) { roomFor = target; reveal(target, 'start'); }
      k = room.below >= room.above ? 'below' : 'above';
      size(w, Math.max(room[k], 60), true); h = box.offsetHeight;
    }
    const cx = PHONE ? mid : Math.min(Math.max((t.left + t.right - w) / 2, area.left + m), area.right - w - m);
    const cy = Math.min(Math.max((t.top + t.bottom - h) / 2, area.top + m), area.bottom - h - m);
    if (k === 'below') put(cx, t.bottom + gap); else if (k === 'above') put(cx, t.top - gap - h);
    else if (k === 'left') put(t.left - gap - w, cy); else put(t.right + gap, cy);
  }
  function size(w, max, tight) { box.classList.toggle('tight', !!tight); box.style.width = (small ? 'auto' : w + 'px'); box.style.maxHeight = max + 'px'; }
  function put(x, y) { box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(y) + 'px'; }

  /* ---------- the end ---------- */
  function finish() {
    if (end) return;
    if (box) { box.remove(); ring.remove(); box = ring = null; }
    const st = STORIES[prog.id];
    document.body.classList.add('story-on'); document.body.classList.toggle('story-admin', st.look === 'admin');
    const app = $('.stage, .app'); if (app) app.inert = true;
    end = document.createElement('div'); end.className = 'story-end'; end.setAttribute('role', 'dialog'); end.setAttribute('aria-modal', 'true'); end.setAttribute('aria-labelledby', 'storyEnd');
    end.innerHTML = '<div class="story-thanks">' + Burrowed.mole({ size: 120, pose: 'cheer', mood: 'joy', emote: 'sparkle' }) + '<h1 id="storyEnd" tabindex="-1">Thank you!</h1><p>' + st.end + '</p>' +
      '<p class="story-say">That’s the whole story. Close this to look around on your own.</p><div class="story-foot">' + btn('again', 'Start again') + btn('exit', 'Close') + '</div></div>';
    end.addEventListener('click', e => { const b = e.target.closest('[data-story]'); if (b) b.dataset.story === 'again' ? restart() : stop(); });
    document.body.prepend(end); $('#storyEnd').focus();
  }

  /* ---------- go ---------- */
  const m = location.hash.match(/^#story=(\w+)(&again)?/);
  if (m && STORIES[m[1]] && STORIES[m[1]].app === (PHONE ? 'phone' : 'console')) {
    start(m[1], !!m[2]);
    try { history.replaceState(null, '', PHONE ? '#/' : '#/overview'); } catch (e) { location.hash = '#/'; }
  } else {
    let test = /^#test=/.test(location.hash);
    try { test = test || !!sessionStorage.getItem('burrowed.testRun'); if (test) localStorage.removeItem(KEY); } catch (e) { /* blocked */ }
    prog = test ? null : load(); // never show hints during a user test (shared/usertest.js)
  }
  if (!prog) return;
  document.body.classList.add('story-on'); // hides the demo controls straight away
  let last = 0;
  function loop(t) {
    if (!prog) return;
    if (t - last > 140) { last = t; tick(); }
    place();
    requestAnimationFrame(loop);
  }
  document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(loop)); // once the app itself has started
  // the same story started in another tab: this tab goes back to the normal demo
  window.addEventListener('storage', e => { if (e.key === KEY && prog && !load()) { prog = null; close(); } });
})();
