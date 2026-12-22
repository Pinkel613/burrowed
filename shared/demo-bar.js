/* Demo controls for Burrowed (not part of the product).
   Switch who you are, move the clock, reset the data, and see the next step of the demo story. */
(function () {
  const B = window.B;
  const PEOPLE = [['aaron', 'Aaron (member)'], ['melanie', 'Melanie (lender)'], ['john', 'John (admin)']];

  function storyDeal() { return B.state.deals.filter(d => d.postId === 'p1' && d.borrower === 'aaron' && d.status !== 'declined').pop(); }
  function nextStep() {
    const S = B.state, d = storyDeal(), gs = B.community('gs'), rep = S.reports.find(r => r.msgId === 'm5');
    if (!gs.members.includes('aaron')) return ['aaron', 'Aaron: open Communities and join Givat Shmuel Anglos.'];
    if (!d) return ['aaron', 'Aaron: find the drill on Home and request it.'];
    if (d.status === 'requested') return ['melanie', 'Melanie: open the chat with Aaron and accept.'];
    if (d.status === 'agreed') return ['aaron', 'Aaron: in the chat with Melanie, tap “Picked it up”.'];
    if (d.status === 'out' && !d.confirmed) return ['aaron', 'Aaron: open the condition record and check it matches.'];
    if (!rep) return ['aaron', 'Aaron: in the Givat Shmuel Anglos chat, report the drink cans message.'];
    if (rep.status !== 'closed') return ['john', 'John: open the Admin tab in the group chat and handle the report.'];
    if (d.status === 'out' && !d.problem) return ['aaron', 'Aaron: in the chat with Melanie, report that the battery died.'];
    if (d.status === 'out' && !B.isOverdue(d)) return [null, 'Skip past the due day (button below) to see the reminders.'];
    if (d.status === 'out') return ['melanie', 'Melanie: Aaron is back with the drill. Tap “Got it back”.'];
    if (d.status === 'returned' && (!d.rated.aaron || !d.rated.melanie)) return [d.rated.aaron ? 'melanie' : 'aaron', (d.rated.aaron ? 'Melanie' : 'Aaron') + ': rate the other person.'];
    return [null, 'Story done. Check Aaron’s profile: his trust line has his first loan and rating.'];
  }

  function draw(el) {
    const S = B.state, [who, text] = nextStep();
    el.innerHTML =
      '<div class="row"><b>Demo controls</b><span class="tag">(not part of the product)</span></div>' +
      '<div class="row">You are: ' + PEOPLE.map(([id, label]) => '<button data-me="' + id + '"' + (S.me === id ? ' style="background:#2563EB"' : '') + '>' + label + '</button>').join('') + '</div>' +
      '<div class="row">Today: <b>' + B.D.short(S.today) + '</b><button data-d="next">Next day</button><button data-d="late">Skip past due</button><button data-d="reset">Reset</button><button data-d="intro">Replay intro</button></div>' +
      '<div class="row" style="color:#FDBA74">Next in the story: ' + text + (who && who !== S.me ? ' <button data-me="' + who + '">Switch</button>' : '') + '</div>';
  }

  window.mountDemoBar = function () {
    const el = document.createElement('div');
    el.className = 'demo-bar'; el.id = 'demoBar';
    document.body.appendChild(el);
    draw(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.me) { B.setMe(b.dataset.me); location.hash = '#/'; }
      const d = storyDeal();
      if (b.dataset.d === 'next') B.nextDay();
      if (b.dataset.d === 'late') {
        const target = d && d.status === 'out' ? B.D.add(d.due, 1) : B.D.add(B.state.today, 1);
        let guard = 0; while (B.state.today < target && guard++ < 30) B.nextDay();
      }
      if (b.dataset.d === 'intro' && window.showSplash) window.showSplash();
      if (b.dataset.d === 'reset') { if (confirm('Reset all demo data?')) { B.reset(); location.hash = '#/'; } }
    });
    B.subscribe(() => draw(el));
  };
})();
