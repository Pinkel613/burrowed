/* Burrowed member app (mobile). One app for members; admin tools appear only in communities you admin.
   Tabs: Home (items and requests) · Communities (group chats and 1:1 chats) · + Post · Profile. */
(function () {
  const B = window.B, D = B.D, esc = B.esc;
  const $ = s => document.querySelector(s);
  const S = () => B.state;

  /* ---------- icons (line icons, iOS-like) ---------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    chat: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3.5 21l1.4-4.6A8.5 8.5 0 1 1 21 12z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
    send: '<path d="M4 12h14M12 5l7 7-7 7"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="currentColor" stroke="none"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    pin: '<path d="M12 16v6M8 3h8l-1 6 3 3H6l3-3z"/>',
    bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    flag: '<path d="M5 21V4h12l-2.5 4L17 12H5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.6 3.5 6"/>',
    location: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    record: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    hand: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5M10 11V4.5a1.5 1.5 0 0 1 3 0V11M13 11V5.5a1.5 1.5 0 0 1 3 0V12M16 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4.5 14a1.5 1.5 0 0 1 2.5-1.6L7 12"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  const I = (n, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
  P.burrow = '<path d="M2.5 19.5 C3 11 7 6 12 6 C17 6 21 11 21.5 19.5 Z"/><path d="M9 19.5 V15.5 a3 3 0 0 1 6 0 V19.5"/>';
  P.chats = '<path d="M14.5 4.5 H20 a2 2 0 0 1 2 2 V11 a2 2 0 0 1 -2 2 H19 V15.5 L16.5 13 H14.5"/><path d="M3.5 8 H13 a2 2 0 0 1 2 2 V15.5 a2 2 0 0 1 -2 2 H8 L5 20 V17.5 H3.5 a2 2 0 0 1 -2 -2 V10 a2 2 0 0 1 2 -2 Z"/>';
  P.reply = '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>';
  P.edit = '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>';
  P.trash = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';
  P.copy = '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>';
  P.mole = '<path d="M4.5 20 C4.5 11 7.5 5 12 5 C16.5 5 19.5 11 19.5 20 Z"/><circle cx="9.5" cy="11" r=".9" fill="currentColor"/><circle cx="14.5" cy="11" r=".9" fill="currentColor"/><ellipse cx="12" cy="14.2" rx="2" ry="1.5"/>';
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = I(el.dataset.icon); });

  /* ---------- UI state ---------- */
  const ui = { f: { types: [], cids: [], km: 5, price: 'any' }, sheet: false, q: '', req: null, np: null, profTab: 'active', ptype: null, stars: 0, reason: null, text: {}, mm: null, reply: null, edit: null, stk: false, pinOpen: false, ep: null };
  const newPost = () => ({ step: 1, kind: 'offer', deal: 'lend', photo: false, title: '', desc: '', cat: 'Tools', days: 3, price: '', swapFor: '', cond: '', big: false, badge: true, cids: B.myCommunities().map(c => c.id).slice(0, 1) });

  /* ---------- small builders ---------- */
  const u = id => B.user(id);
  const AVS = { sm: 30, lg: 84 };
  const av = (id, cls) => Burrowed.avatar(u(id).hue, AVS[cls] || 40, u(id).name);
  const mark = (c, cls) => '<span class="stone mark ' + (cls || '') + '" style="--stone:' + c.color + (c.color === '#A7C4F5' ? ';--stone-ink:#0B1A4A' : '') + '">' + esc(c.mark) + '</span>';
  function trustline(id, short) {
    const t = B.trust(id);
    if (t.isNew) return '<span class="trustline"><b>New member</b> · since ' + esc(t.since) + '</span>';
    return '<span class="trustline">' + (short ? '' : 'Since ') + '<b>' + esc(t.since) + '</b> · <b>' + t.loans + '</b> loans' + (t.stars ? ' · <span class="star">★</span><b>' + t.stars + '</b>' : '') + '</span>';
  }
  const DEAL = { lend: 'Lend', swap: 'Swap', sell: 'Sell', give: 'Free' };
  // each type has a colour and a small icon: shown on the corner of the picture and in the price line, instead of a pill
  const TYPE = { lend: ['#2C3794', '⇄'], swap: ['#6D3FD0', '↻'], sell: ['#1E6B3C', '₪'], give: ['#C2410C', '♥'], want: ['#0E7490', '?'] };
  const typeOf = p => TYPE[p.kind === 'request' ? 'want' : p.deal];
  const dealTag = p => { const [c, ic] = typeOf(p); return '<span class="tag dtype" style="color:' + c + '"><i style="background:' + c + '">' + ic + '</i>' + (p.kind === 'request' ? 'Looking for' : DEAL[p.deal]) + '</span>'; };
  function priceLine(p) {
    if (p.kind === 'request') return p.deal === 'lend' ? 'To borrow for ' + p.days + ' days' : 'Wants to ' + (p.deal === 'sell' ? 'buy' : p.deal === 'swap' ? 'swap' : 'get') + ' one';
    if (p.deal === 'lend') return 'Free to borrow · up to ' + p.days + ' days';
    if (p.deal === 'sell') return '₪' + p.price;
    if (p.deal === 'swap') return 'Swap' + (p.swapFor ? ' for ' + esc(p.swapFor) : '');
    return 'Free to take';
  }
  const art = (p, n) => Burrowed.pic(p, 56, n);
  const ph = (p, cls) => '<div class="' + (cls || 'ph') + '" style="background:' + p.tone + '">' + art(p) + '</div>';
  const cname = cid => B.community(cid).short;
  function dealStatus(d) {
    const who = u(d.owner === S().me ? d.borrower : d.owner).first;
    if (d.status === 'requested') return d.owner === S().me ? ['warn', 'Asks to borrow'] : ['grey', 'Waiting for ' + who];
    if (d.status === 'agreed') return ['lend', 'Pick-up ' + D.wd(d.pickup)];
    if (d.status === 'declined') return ['grey', 'Not this time'];
    if (d.status === 'returned') return ['ok', 'Returned'];
    if (B.isOverdue(d)) { const n = B.daysLate(d); return ['warn', n + (n === 1 ? ' day' : ' days') + ' late']; }
    const left = D.diff(d.due, S().today);
    return left === 0 ? ['warn', 'Due today'] : left === 1 ? ['warn', 'Due tomorrow'] : ['lend', 'Return by ' + D.wd(d.due)];
  }
  // the loan as a tunnel ring round the item picture: the mole digs round it as the days go by, and the tunnel turns orange when it's late
  const ST_COL = { warn: '#C2410C', ok: '#1E6B3C', grey: '#6B7280', lend: 'var(--cobalt)' };
  function loanRing(d, q) {
    const out = d.status === 'out', late = out && B.isOverdue(d), total = Math.max(1, D.diff(d.due, d.pickup));
    const frac = d.status === 'returned' ? 1 : out ? Math.min(1, Math.max(.04, D.diff(S().today, d.pickup) / total)) : 0;
    const r = 25, c = 29, C = 2 * Math.PI * r, col = late ? '#F97316' : d.status === 'returned' ? '#1E6B3C' : '#8A5A35';
    const a = (frac * 360 - 90) * Math.PI / 180, mx = c + r * Math.cos(a), my = c + r * Math.sin(a);
    return '<span class="lring" aria-hidden="true"><svg width="58" height="58" viewBox="0 0 58 58"><circle cx="29" cy="29" r="25" fill="none" stroke="#EFE3CF" stroke-width="5"/>' +
      (frac ? '<circle cx="29" cy="29" r="25" fill="none" stroke="' + col + '" stroke-width="5" stroke-linecap="round" transform="rotate(-90 29 29)" stroke-dasharray="' + (C * frac).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>' +
      '<span class="lring-pic" style="background:' + q.tone + '">' + art(q) + '</span>' +
      (out ? '<span class="lring-mole" style="left:' + (mx - 11).toFixed(1) + 'px;top:' + (my - 14).toFixed(1) + 'px">' + Burrowed.mole({ size: 22, pose: 'peek', mood: late ? 'sad' : 'happy', still: true }) + '</span>' : '') + '</span>';
  }
  const navbar = (title, back, right) => '<div class="navbar"><button class="back" data-href="' + back + '" aria-label="Back">' + I('back') + '</button><h2>' + esc(title) + '</h2>' + (right || '') + '</div>';
  function toast(t) {
    const el = $('#toast'); el.innerHTML = '<span class="toast-mole">' + Burrowed.mole({ size: 40, pose: 'carry', mood: 'wink' }) + '</span><span>' + esc(t) + '</span>'; el.classList.remove('hidden');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 2600);
  }
  const go = h => { location.hash = h; };
  const greeting = () => { const h = Math.floor(S().minute / 60); return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + ', ' + B.me().first; };

  /* ---------- Home: the only place for items and requests ---------- */
  function home() {
    const mine = B.myCommunities();
    const area = B.me().area;
    let hero = '';
    if (!mine.length) {
      hero = '<div class="stone pale hero">' + Burrowed.mole({ size: 84, pose: 'hello', emote: 'heart' }) +
        '<div><h3>Welcome to ' + esc(area) + '</h3><p>This is what neighbours near you lend and look for. Join a community to ask for something.</p>' +
        '<a class="stone btn small" href="#/communities">Find a community</a></div></div>';
    }
    return band('<div class="band-top">' + Burrowed.wordmark({ height: 26, color: '#fff' }) + '<span class="loc">' + I('location') + esc(area) + '</span></div>' +
      '<div class="glass"><div class="hi">' + greeting() + '</div><h1>' + (mine.length ? 'What are you after?' : 'Dig around ' + esc(area)) + '</h1></div>' +
      '<div class="search">' + I('search') + '<input id="q" type="search" placeholder="Drills, ladders, beds…" value="' + esc(ui.q) + '" autocomplete="off"></div>', 'peek') +
      filterLine() +
      attentionHtml() + hero + '<div id="feed"></div>';
  }
  function attention() {
    const out = [];
    B.dealsOf().forEach(d => {
      const p = B.post(d.postId), what = p.title.split(',')[0].toLowerCase(), c = d.chat;
      if (d.status === 'requested' && d.owner === S().me) out.push([c, u(d.borrower).first + ' asks to borrow your ' + what, 'Accept or decline in the chat.']);
      if (d.status === 'out' && d.borrower === S().me) {
        const left = D.diff(d.due, S().today);
        if (left < 0) out.push([c, 'Your ' + what + ' is ' + (-left) + (left === -1 ? ' day' : ' days') + ' late', 'Only you and ' + u(d.owner).first + ' see this. Bring it back or ask for more time.']);
        else if (left <= 1) out.push([c, 'Return the ' + what + ' ' + (left ? 'tomorrow' : 'today'), 'To ' + u(d.owner).first + '. Or ask for more time.']);
        else if (!d.confirmed) out.push([c, 'Check the condition record', 'Does the ' + what + ' match what you got?']);
      }
      if (d.status === 'out' && d.owner === S().me && d.extension && d.extension.status === 'pending') out.push([c, u(d.borrower).first + ' asks for more time', 'Until ' + D.short(d.extension.to) + '.']);
      if (d.status === 'returned' && !d.rated[S().me]) out.push([c, 'Rate ' + u(d.owner === S().me ? d.borrower : d.owner).first, 'It adds to their trust line.']);
    });
    B.adminOf().forEach(com => { const n = B.adminInbox(com.id).count; if (n) out.push(['admin:' + com.id, n + (n === 1 ? ' thing needs you' : ' things need you') + ' in ' + com.short, 'Reports and badge requests, in the Admin tab.']); });
    return out;
  }
  function attentionHtml() {
    const a = attention(); if (!a.length) return '';
    return '<div style="display:grid;gap:8px;margin:0 16px 12px">' + a.slice(0, 2).map(([c, t, sub]) =>
      '<a class="attn" href="' + (c.startsWith('admin:') ? '#/admin/' + c.slice(6) : '#/chat/' + c) + '"><span class="attn-ic">' + I(c.startsWith('admin:') ? 'shield' : 'bell') + '</span><div><b>' + esc(t) + '</b>' + esc(sub) + '</div>' + I('chev', 'attn-go') + '</a>').join('') + '</div>';
  }
  // the burrow: one drawing of tunnels, chambers and stars that fills the header (it is never tiled)
  // the burrow drawing lives in shared/mole.js, so the console uses the same one
  const burrowArt = (tall) => Burrowed.burrow({ tall });
  const soilEdge = () => '<svg class="mound" viewBox="0 0 390 30" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 30 V11 C30 1 60 1 90 9 C120 17 150 19 185 11 C220 3 250 1 285 9 C320 17 355 17 390 7 V30 Z" fill="#8A5A35"/><g fill="#5E3A1E" opacity=".55"><circle cx="52" cy="12" r="1.6"/><circle cx="150" cy="17" r="1.3"/><circle cx="262" cy="10" r="1.5"/><circle cx="340" cy="15" r="1.2"/></g>' +
    '<path d="M0 30 V18 C30 8 60 8 90 16 C120 24 150 26 185 18 C220 10 250 8 285 16 C320 24 355 24 390 14 V30 Z" fill="var(--bg)"/></svg>';
  // the burrow header used on the tab screens
  function band(inner, pose) {
    return '<div class="band"><div class="band-art" aria-hidden="true">' + burrowArt() + '</div>' + inner + (pose ? '<span class="band-mole">' + Burrowed.mole({ size: 86, pose: 'hello' }) + '</span>' : '') + soilEdge() + '</div>';
  }
  // + Post: which deal. A segmented control, and one line under it that says what the chosen one means
  function dealPicker(f) {
    const offer = f.kind === 'offer';
    const O = [['lend', offer ? 'Lend' : 'Borrow', offer ? 'They borrow it for a few days, then give it back.' : 'For a few days, then you give it back.'],
      ['swap', 'Swap', offer ? 'You trade it for something of theirs.' : 'You trade something of yours for it.'],
      ['sell', offer ? 'Sell' : 'Buy', offer ? 'They pay you for it.' : 'You pay the owner.'],
      ['give', offer ? 'Give away' : 'Get free', offer ? 'You give it away for free.' : 'Someone gives it to you for free.']];
    const on = O.find(o => o[0] === f.deal) || O[0];
    return '<div class="seg deal-seg" role="radiogroup">' + O.map(([k, l]) => '<button class="' + (f.deal === k ? 'on' : '') + '" role="radio" aria-checked="' + (f.deal === k) + '" data-act="np" data-k="deal" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
      '<div class="deal-hint">↳ <b>' + on[1] + ':</b> ' + on[2] + '</div>';
  }
  /* ---------- filters: a line under the header that says what's on, and a sheet with tick boxes ----------
     Type and community: tick as many as you like (none ticked = all). Distance: how far the pick-up is (the community's distance).
     Price: any, up to ₪100, or free only. */
  const FT = [['lend', 'Lend'], ['swap', 'Swap'], ['sell', 'Sell'], ['give', 'Free'], ['want', 'Wanted']];
  const kmOf = p => parseFloat(B.community(p.cids[0]).distance) || 0;
  const feedCommunities = () => [...new Set(B.feed().flatMap(p => p.cids))].map(id => B.community(id)).filter(Boolean);
  function passes(p) {
    const f = ui.f, type = p.kind === 'request' ? 'want' : p.deal;
    if (f.types.length && !f.types.includes(type)) return false;
    if (f.cids.length && !p.cids.some(c => f.cids.includes(c))) return false;
    if (f.km < 5 && kmOf(p) > f.km) return false;
    const cost = p.kind === 'offer' && p.deal === 'sell' ? p.price : p.kind === 'offer' && p.deal === 'swap' ? null : 0;
    if (f.price === 'free' && cost !== 0) return false;
    if (f.price === '100' && (cost === null || cost > 100)) return false;
    return true;
  }
  const filtersOn = () => { const f = ui.f; return (f.types.length ? 1 : 0) + (f.cids.length ? 1 : 0) + (f.km < 5 ? 1 : 0) + (f.price !== 'any' ? 1 : 0); };
  function filterSummary() {
    const f = ui.f, parts = [];
    if (f.types.length) parts.push(f.types.map(t => FT.find(x => x[0] === t)[1]).join(', '));
    if (f.cids.length) parts.push(f.cids.length === 1 ? B.community(f.cids[0]).short : f.cids.length + ' communities');
    if (f.km < 5) parts.push('within ' + f.km + ' km');
    if (f.price !== 'any') parts.push(f.price === 'free' ? 'free only' : 'up to ₪100');
    return parts.length ? parts.join(' · ') : 'Everything near you';
  }
  function filterLine() {
    const n = filtersOn();
    return '<div class="fline"><button class="fbtn" data-act="fopen" aria-haspopup="dialog">' + I('filter') + 'Filters' + (n ? ' · ' + n : '') + '</button>' +
      '<span class="fsum">' + esc(filterSummary()) + '</span>' + (n ? '<button class="fclear" data-act="fclear">Clear</button>' : '') + '</div>';
  }
  // after a filter changes: update the list, the filter line and the sheet, without redrawing (or re-animating) the screen
  function refreshHome() {
    const fl = $('.fline'); if (fl) { fl.outerHTML = filterLine(); $('.fline').style.animation = 'none'; } // no entry animation for a refresh
    feed();
    if (ui.sheet) { const r = $('#fsheet .frange'), focus = document.activeElement === r; drawSheet(); if (focus) $('#fsheet .frange').focus(); }
  }
  function drawSheet() {
    let el = $('#fsheet');
    if (!ui.sheet) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fsheet'; $('#phone').appendChild(el); }
    const f = ui.f, tick = (act, v, on, label) => '<button class="ftick' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-act="' + act + '" data-v="' + v + '"><i>' + (on ? '✓' : '') + '</i>' + esc(label) + '</button>';
    const count = B.feed().filter(passes).length;
    el.innerHTML = '<div class="fdim" data-act="fclose"></div><div class="fpanel" role="dialog" aria-label="Filters"><div class="fgrab"></div>' +
      '<div class="fhead"><b>Filters</b><button class="fclear" data-act="fclear">Clear</button></div>' +
      '<h4>Type</h4><div class="fticks">' + FT.map(([k, l]) => tick('ftype', k, f.types.includes(k), l)).join('') + '</div>' +
      '<h4>Community</h4><div class="fticks">' + feedCommunities().map(c => tick('fcom', c.id, f.cids.includes(c.id), c.short)).join('') + '</div>' +
      '<h4>Pick-up within <b>' + (f.km < 5 ? f.km + ' km' : 'any distance') + '</b></h4><input class="frange" type="range" min="0.5" max="5" step="0.5" value="' + f.km + '" data-act="fkm" aria-label="Pick-up distance">' +
      '<h4>Price</h4><div class="seg fprice">' + [['any', 'Any'], ['100', 'Up to ₪100'], ['free', 'Free only']].map(([k, l]) => '<button class="' + (f.price === k ? 'on' : '') + '" data-act="fprice" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
      '<button class="stone btn fshow" data-act="fclose">' + (count ? 'Show ' + count + (count === 1 ? ' item' : ' items') : 'Nothing matches yet') + '</button></div>';
  }
  function feed() {
    const q = ui.q.trim().toLowerCase(), f = filtersOn() ? 'these filters' : 'All';
    const items = B.feed().filter(p => (!q || (p.title + ' ' + p.desc + ' ' + p.cat).toLowerCase().includes(q)) && passes(p));
    const el = $('#feed'); if (!el) return;
    el.innerHTML = items.length ? '<div class="feed">' + items.map(card).join('') + '</div>' :
      '<div class="empty">' + Burrowed.mole({ size: 100, pose: 'dig', emote: '?' }) + '<h3>Nothing dug up for “' + esc(ui.q || f) + '” yet</h3>Post what you’re looking for, and neighbours can answer you privately.<div class="gap"></div><a class="stone btn small" href="#/new" data-act="wantNew">Post a request</a></div>';
  }
  function card(p) {
    const [col, ic] = typeOf(p);
    return '<a class="fcard' + (p.kind === 'request' ? ' want' : '') + '" href="#/post/' + p.id + '"><span class="phw">' + ph(p) + '<span class="corner" style="background:' + col + '" aria-hidden="true">' + ic + '</span></span>' +
      '<div class="m"><div class="t">' + esc(p.title) + (p.badge === 'checked' ? ' <span class="checked" title="Checked by an admin">' + I('shield').replace('<svg', '<svg width="13" height="13"') + '</span>' : '') + '</div>' +
      '<div class="price" style="color:' + col + '">' + priceLine(p) + '</div>' +
      '<div class="meta">' + esc(u(p.by).first) + (B.rating(p.by) ? ' · <span style="color:#D99A00">★</span>' + B.rating(p.by).toFixed(1) : '') + ' · ' + esc(cname(p.cids[0])) + ' · ' + D.rel(p.day) + '</div></div></a>';
  }

  /* ---------- post page ---------- */
  function post(id) {
    const p = B.post(id); if (!p) return navbar('Not found', '#/');
    const mine = p.by === S().me;
    const member = p.cids.some(c => B.community(c).members.includes(S().me));
    const owner = u(p.by);
    const verb = p.kind === 'request' ? 'I have one' : { lend: 'Ask to borrow', swap: 'Offer a swap', sell: 'I want it', give: 'I’d like it' }[p.deal];
    let cta;
    if (mine) cta = '<div class="cta"><button class="btn-plain" data-act="taken" data-v="' + id + '">' + (p.status === 'taken' ? 'Taken' : 'Mark as taken') + '</button><a class="stone btn" href="#/profile">My profile</a></div>';
    else if (!member) cta = '<div class="cta"><button class="stone btn" data-act="join" data-v="' + p.cids[0] + '" data-then="#/post/' + id + '">Join ' + esc(cname(p.cids[0])) + ' to ask</button></div>';
    else cta = '<div class="cta-wrap"><div class="cta"><button class="btn-plain" data-act="ask" data-v="' + id + '">' + I('chat') + 'Message</button>' +
      (p.kind === 'offer' && p.deal === 'lend' ? '<a class="stone btn" href="#/request/' + id + '">' + verb + '</a>' : '<button class="stone btn" data-act="ask" data-v="' + id + '" data-want="1">' + verb + '</button>') + '</div></div>';
    return navbar(p.cat, '#/', '') +
      gallery(p) +
      '<div class="pt">' + dealTag(p) + (p.status === 'taken' ? ' <span class="tag grey">Taken</span>' : '') + '<h1>' + esc(p.title) + '</h1><div class="price">' + priceLine(p) + '</div></div>' +
      '<div class="sec-title">' + (p.kind === 'request' ? 'Asked by' : 'From') + '</div>' +
      '<div class="group"><a class="owner" href="#/profile/' + p.by + '">' + av(p.by) + '<div class="m" style="flex:1"><div style="font-weight:600">' + esc(owner.name) + '</div>' + trustline(p.by) + '</div><span class="chev">' + I('chev') + '</span></a>' +
      ((ownMedals(owner) || p.badge === 'checked') ? '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:0 14px 12px">' +
        (p.badge === 'checked' ? '<span class="medal mist">' + I('shield') + 'Checked by an admin</span>' : '') +
        ownMedals(owner) + '</div>' : '') + '</div>' +
      '<div class="sec-title">About</div><div class="group"><div class="pad" style="font-size:15px;line-height:1.5">' + esc(p.desc) + '</div></div>' +
      (p.cond ? '<div class="sec-title">Condition</div><div class="group facts"><div class="f"><span class="k">Condition</span><span>' + esc(p.cond.text) + '</span></div>' +
        (p.cond.battery ? '<div class="f"><span class="k">Battery</span><span>' + (p.cond.battery === 'weak' ? '<span class="tag warn">Weak</span> lasts about 20 min' : '<span class="tag ok">Good</span>') + '</span></div>' : '') +
        '<div class="f"><span class="k">At pick-up</span><span class="muted">A condition record with photos is saved, so you both see the same thing.</span></div></div>' : '') +
      (p.includes.length ? '<div class="sec-title">What’s included</div><div class="group"><ul class="ul">' + p.includes.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
      (p.tips.length ? '<div class="sec-title">Before you use it</div><div class="group"><ul class="ul">' + p.tips.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
      adminStrip(p) +
      '<div class="sec-title">Posted in</div><div class="posted">' + p.cids.map(c => '<a href="#/community/' + c + '">' + esc(B.community(c).name) + '</a>').join('') + '</div>' +
      '<div class="gap"></div>' + cta;
  }

  // Real photos: swipe sideways (touch), or tap the photo / a dot (works with a mouse too). Drawn posts keep one picture.
  const ownMedals = o => Burrowed.medalState(o).filter(m => m.earned).slice(0, 3).map(m => '<span class="medal">' + Burrowed.medal(m.id, 24) + esc(m.name) + '</span>').join('');
  function gallery(p) {
    const mole = '<span class="gallery-mole">' + Burrowed.mole({ size: 64, pose: 'peek', mood: p.kind === 'request' ? 'wow' : 'happy', emote: p.kind === 'request' ? '?' : '' }) + '</span>';
    const n = p.photos ? p.photos.length : 0;
    if (n) return '<div class="gallery real"><div class="slides">' +
      p.photos.map((_, i) => '<div class="slide"' + (n > 1 ? ' data-act="gal" data-v="next" title="Next photo"' : '') + '>' + art(p, i) + (n > 1 ? '<span class="cnt">Photo ' + (i + 1) + ' of ' + n + '</span>' : '') + '</div>').join('') + '</div>' +
      (n > 1 ? '<div class="dots">' + p.photos.map((_, i) => '<button class="' + (i ? '' : 'on') + '" data-act="gal" data-v="' + i + '" aria-label="Photo ' + (i + 1) + '"></button>').join('') + '</div>' : '') + mole + '</div>';
    return '<div class="gallery" style="background:' + p.tone + '">' + art(p) + mole + (p.kind === 'offer' ? '<span class="cnt">Photo 1 of 3</span>' : '') + '</div>';
  }

  function adminStrip(p) {
    const cid = p.cids.find(c => B.isAdmin(c)); if (!cid || p.by === S().me) return '';
    return '<div class="sec-title" style="color:var(--burnt)">Admin · ' + esc(cname(cid)) + '</div><div class="acard calm" style="margin-bottom:0">' +
      '<div class="s" style="margin-top:0">Only admins see this. ' + (p.badge === 'requested' ? esc(u(p.by).first) + ' asked for a “checked” badge.' : p.badge === 'checked' ? 'This post has the “checked” badge.' : 'Nothing needs you here.') + '</div>' +
      '<div class="acts">' + (p.badge === 'requested' ? '<button class="stone butter btn small" data-act="badge" data-v="' + p.id + '">' + I('shield') + 'Give “checked”</button>' : '') +
      '<button class="btn-plain small" data-act="warnUser" data-v="' + p.by + '">' + I('lock') + 'Private word</button>' +
      (p.status === 'live' ? '<button class="btn-text danger" data-act="removePost" data-v="' + p.id + '">Remove post</button>' : '<span class="small muted">Removed from Home</span>') + '</div></div>';
  }

  /* ---------- request to borrow ---------- */
  function request(id) {
    const p = B.post(id); if (!p) return navbar('Not found', '#/');
    if (!ui.req || ui.req.id !== id) ui.req = { id, pick: S().today, days: Math.min(3, p.days || 3), note: 'Hi ' + u(p.by).first + ', could I borrow your ' + p.title.split(',')[0].toLowerCase() + '? I can pick it up today after 17:00.' };
    const r = ui.req, picks = [0, 1, 2, 3].map(n => D.add(S().today, n)), due = D.add(r.pick, r.days);
    const chip = (act, v, on, top, bot) => '<button class="chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '">' + top + '<small>' + bot + '</small></button>';
    return navbar('Ask to borrow', '#/post/' + id) +
      '<div class="group" style="margin-top:4px"><div class="cell">' + ph(p, 'ph').replace('class="ph"', 'class="ph" style="width:52px;height:52px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:28px;background:' + p.tone + '"') +
      '<div class="m"><div class="t">' + esc(p.title) + '</div><div class="s">From ' + esc(u(p.by).first) + ' · up to ' + p.days + ' days</div></div></div></div>' +
      '<div class="sec-title">Pick it up</div><div class="field"><div class="chips wrap">' + picks.map((d, i) => chip('pick', d, d === r.pick, i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : D.wd(d), D.dm(d))).join('') + '</div></div>' +
      '<div class="sec-title">For how long</div><div class="field"><div class="chips wrap">' + [1, 2, 3, 4, 5, 6, 7].filter(n => n <= p.days).map(n => chip('days', n, n === r.days, n + (n === 1 ? ' day' : ' days'), 'back ' + D.wd(D.add(r.pick, n)))).join('') + '</div>' +
      '<div class="hint">Return by <b>' + D.short(due) + '</b>. Burrowed reminds you the day before and on the day.</div></div>' +
      '<div class="sec-title">Message</div><div class="field"><textarea id="reqNote">' + esc(r.note) + '</textarea><div class="hint">A ready-made message you can change. It goes to ' + esc(u(p.by).first) + ' privately, never to the group.</div></div>' +
      '<div class="cta"><button class="stone btn" data-act="sendReq" data-v="' + id + '">Send request</button></div>';
  }

  /* ---------- Communities: mainly chats ---------- */
  function communities() {
    const mine = B.myCommunities();
    const head = band('<div class="band-top"><h1 style="margin:0">Communities</h1><a class="loc" href="#/find">' + I('search') + 'Find</a></div><div class="hi">Your group chats and private chats</div>', '');
    if (!mine.length) {
      return head + '<div class="empty" style="padding-bottom:8px">' + Burrowed.mole({ size: 96, pose: 'dig' }) + '<h3>No burrow yet</h3>Pick a community near ' + esc(B.me().area) + ' to chat, borrow and lend.</div>' + suggestionsList() +
        '<div class="stack"><a class="btn-plain" href="#/create">' + I('plus') + 'Start a community</a></div>';
    }
    const chats = B.myChats();
    return head + '<div class="group clist">' + chats.map(chatRow).join('') + '</div>' +
      '<div class="stack"><a class="btn-plain" href="#/find">' + I('people') + 'Find more communities</a></div>';
  }
  function mineCount() { return B.myCommunities().length; }
  function chatRow(c) {
    const last = c.msgs[c.msgs.length - 1], n = B.unread(c);
    const lastText = last ? (last.hidden ? 'Message hidden by the admins' : (last.from === 'system' ? '' : (last.from === S().me ? 'You: ' : (c.type === 'group' ? u(last.from).first + ': ' : ''))) + snip(last)) : 'No messages yet';
    if (c.type === 'group') {
      const com = B.community(c.cid), adm = B.isAdmin(c.cid);
      const inbox = adm ? B.adminInbox(c.cid).count : 0;
      return '<a class="cell" href="#/group/' + c.cid + '">' + mark(com) + '<div class="m"><div class="t">' + esc(com.name) + (adm ? ' <span class="tag admin" style="font-size:11px;padding:1px 6px">Admin' + (inbox ? ' · ' + inbox : '') + '</span>' : '') + '</div><div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(lastText) + '</div></div>' +
        '<div class="right"><span class="time">' + (last ? (last.day === S().today ? last.time : D.rel(last.day)) : '') + '</span>' + (n ? '<span class="cnt">' + n + '</span>' : '') + '</div></a>';
    }
    const other = c.members.find(x => x !== S().me), d = c.deal ? B.deal(c.deal) : null;
    const st = d ? dealStatus(d) : null;
    return '<a class="cell" href="#/chat/' + c.id + '">' + av(other) + '<div class="m"><div class="t">' + esc(u(other).name) + (st ? ' <span class="tag ' + st[0] + '" style="font-size:11px;padding:1px 6px">' + st[1] + '</span>' : '') + '</div><div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(lastText) + '</div></div>' +
      '<div class="right"><span class="time">' + (last ? (last.day === S().today ? last.time : D.rel(last.day)) : '') + '</span>' + (n ? '<span class="cnt">' + n + '</span>' : '') + '</div></a>';
  }
  function suggestionsList() {
    const list = B.suggestions();
    if (!list.length) return '<div class="empty">You’re in every community near you.</div>';
    return '<div class="sec-title">Near ' + esc(B.me().area) + '</div>' + list.map(c =>
      '<div class="group" style="margin-bottom:10px"><div class="cell">' + mark(c) + '<a class="m" href="#/community/' + c.id + '" style="text-decoration:none;color:inherit"><div class="t">' + esc(c.name) + '</div><div class="s">' + esc(c.area) + ' · ' + c.distance + ' · ' + c.size.toLocaleString() + ' members</div></a>' +
      '<button class="stone btn small" data-act="join" data-v="' + c.id + '">Join</button></div><div class="pad" style="padding-top:0;font-size:14px;color:var(--slate)">' + esc(c.about) + '</div></div>').join('');
  }
  function find() { return navbar('Find communities', '#/communities') + suggestionsList() + '<div class="stack"><a class="btn-plain" href="#/create">' + I('plus') + 'Start a community</a></div>'; }
  function create() {
    return navbar('Start a community', '#/communities') +
      '<div class="empty" style="padding:6px 30px 10px">' + Burrowed.mole({ size: 80, pose: 'admin' }) + 'You’ll be its admin. Admin tools only show in communities you run.</div>' +
      '<div class="field"><label>Name</label><input type="text" id="cName" placeholder="For example: Katznelson St. neighbours"></div>' +
      '<div class="field"><label>Area</label><input type="text" id="cArea" value="' + esc(B.me().area) + '"></div>' +
      '<div class="cta"><button class="stone btn" data-act="create">Start it</button></div>';
  }
  function communityPage(cid) {
    const c = B.community(cid); if (!c) return navbar('Not found', '#/communities');
    const member = c.members.includes(S().me);
    const posts = S().posts.filter(p => p.cids.includes(cid) && p.status === 'live').length;
    return navbar(member ? 'Community info' : '', member ? '#/group/' + cid : '#/find') +
      '<div class="prof">' + mark(c, 'lg').replace('class="stone mark lg"', 'class="stone mark lg" style="margin:0 auto;--stone:' + c.color + '"') + '<h1>' + esc(c.name) + '</h1><div class="muted">' + esc(c.area) + ' · ' + c.distance + ' away</div></div>' +
      '<div class="group" style="margin-top:16px"><div class="pad" style="font-size:15px;line-height:1.5">' + esc(c.about) + '</div></div>' +
      '<div class="sec-title">How it works here</div><div class="group facts">' +
      '<div class="f"><span class="k">Members</span><span>' + c.size.toLocaleString() + '</span></div>' +
      '<div class="f"><span class="k">Posts</span><span>' + posts + ' live now, on Home</span></div>' +
      '<div class="f"><span class="k">Group chat</span><span>Messages disappear after ' + c.keepDays + ' days. Up to ' + c.msgLimit + ' messages a day each.</span></div>' +
      '<div class="f"><span class="k">Admins</span><span>' + c.admins.map(a => esc(u(a).first)).join(' and ') + '</span></div></div>' +
      '<div class="gap"></div>' + (member ? '' : '<div class="cta"><button class="stone btn" data-act="join" data-v="' + cid + '">Join ' + esc(c.short) + '</button></div>');
  }

  /* ---------- group chat ---------- */
  function group(cid) {
    const c = B.community(cid), g = B.groupOf(cid); if (!c) return navbar('Not found', '#/communities');
    if (!c.members.includes(S().me)) return communityPage(cid);
    const adm = B.isAdmin(cid), inbox = adm ? B.adminInbox(cid).count : 0;
    const left = c.msgLimit - B.sentToday(cid);
    const right = adm ? '<a class="stone orange btn small" style="padding:7px 11px;font-size:13px" href="#/admin/' + cid + '">' + I('shield') + 'Admin' + (inbox ? ' · ' + inbox : '') + '</a>'
      : '';
    return '<div class="chat-top"><div class="navbar"><button class="back" data-href="#/communities" aria-label="Back">' + I('back') + '</button>' +
      '<a class="who" href="#/community/' + cid + '" style="text-decoration:none;color:inherit">' + mark(c, 'sm') + '<div style="min-width:0"><div class="t">' + esc(c.name) + '</div><div class="s">' + c.size.toLocaleString() + ' members · tap for info</div></div></a>' + right + '</div>' +
      (c.pinned ? '<button class="pin' + (ui.pinOpen ? ' open' : '') + '" data-act="pinToggle" aria-expanded="' + ui.pinOpen + '">' + I('pin') + '<span>' + esc(c.pinned) + '</span>' + I('chev', 'pchev') + '</button>' : '') + '</div>' +
      '<div class="msgs" id="msgs">' + thread(g, 'group', cid) + '</div>' +
      (adm ? '' : left <= 0 ? '<div class="limit" style="color:var(--burnt)">You’ve used today’s ' + c.msgLimit + ' messages. Post items with + Post instead.</div>' : left <= 2 ? '<div class="limit">' + left + ' of ' + c.msgLimit + ' messages left today</div>' : '') +
      composer('group', cid, 'Message ' + c.short, !adm && left <= 0);
  }
  function thread(chat, type, cid) {
    const com = cid ? B.community(cid) : null;
    let lastDay = '', out = com ? '<div class="sys rules">' + I('clock') + 'Messages disappear after ' + com.keepDays + ' days · ' + com.msgLimit + ' messages a day each · Tap a message to reply, react or report it privately</div>' : '';
    chat.msgs.forEach(m => {
      if (m.day !== lastDay) { out += '<div class="day-sep">' + D.rel(m.day) + '</div>'; lastDay = m.day; }
      if (m.from === 'system') { out += sysMsg(m, chat); return; }
      const me = m.from === S().me;
      if (m.hidden) { out += '<div class="bub hid ' + (me ? 'me' : 'them') + '">Message hidden by the admins</div>'; return; }
      const rx = m.reacts ? Object.values(m.reacts) : [], kinds = [...new Set(rx)].slice(0, 3);
      const q = m.replyTo && !m.deleted ? B.msgOf(chat.id, m.replyTo) : null;
      out += '<div class="bub ' + (me ? 'me' : 'them') + (m.sticker && !m.deleted ? ' stkb' : '') + (m.deleted ? ' del' : '') + (rx.length ? ' hasrx' : '') + '" data-msg="' + m.id + '" data-chat="' + chat.id + '"' + (m.deleted ? '' : ' tabindex="0"') + '>' +
        (!me && type === 'group' ? '<div class="n" style="color:' + u(m.from).hue + '">' + esc(u(m.from).first) + (B.isAdmin(cid, m.from) ? ' · admin' : '') + '</div>' : '') +
        (q ? '<button class="quote" data-act="jump" data-v="' + q.id + '"><b' + (q.from === S().me ? '' : ' style="color:' + u(q.from).hue + '"') + '>' + (q.from === S().me ? 'You' : esc(u(q.from).first)) + '</b><span>' + esc(snip(q)) + '</span></button>' : '') +
        (m.deleted ? '<span class="deltext">' + I('x') + (me ? 'You deleted this message' : 'This message was deleted') + '</span>'
          : m.sticker ? sticker(m.sticker, 96) : '<span class="txt">' + esc(m.text) + '</span>') +
        '<span class="tm">' + (m.edited && !m.deleted ? 'Edited · ' : '') + m.time + '</span>' +
        (rx.length ? '<span class="rx" aria-label="' + rx.length + (rx.length === 1 ? ' reaction' : ' reactions') + '">' + kinds.map(k => moleFace(k, 20)).join('') + (rx.length > 1 ? '<em>' + rx.length + '</em>' : '') + '</span>' : '') +
        '</div>';
    });
    return out;
  }

  /* ---------- chat extras: mole reactions, mole stickers, reply / edit / delete (like WhatsApp) ---------- */
  const { REACTS, STICKERS, stickerOf, sticker } = Burrowed, moleFace = Burrowed.face; // shared with the console (shared/mole.js)
  const snip = m => m.deleted ? 'Deleted message' : m.sticker ? 'Sticker: ' + stickerOf(m.sticker).label : m.text;
  function composer(kind, id, ph, off) {
    const chatId = kind === 'group' ? B.groupOf(id).id : id, tid = kind === 'group' ? 'gText' : 'dText';
    const r = ui.reply && ui.reply.chat === chatId ? B.msgOf(chatId, ui.reply.mid) : null;
    const ed = ui.edit && ui.edit.chat === chatId ? B.msgOf(chatId, ui.edit.mid) : null;
    const bar = ed ? '<div class="replybar edit">' + I('edit') + '<div><b>Editing your message</b><span>' + esc(ed.text) + '</span></div><button data-act="cancelReply" aria-label="Stop editing">' + I('x') + '</button></div>'
      : r ? '<div class="replybar">' + I('reply') + '<div><b>' + (r.from === S().me ? 'You' : esc(u(r.from).first)) + '</b><span>' + esc(snip(r)) + '</span></div><button data-act="cancelReply" aria-label="Cancel reply">' + I('x') + '</button></div>' : '';
    const tray = ui.stk && !off ? '<div class="stktray" role="group" aria-label="Mole stickers">' + STICKERS.map(t => '<button data-act="sendStk" data-v="' + t.k + '" data-kind="' + kind + '" data-id="' + id + '" aria-label="Send the ' + esc(t.label) + ' sticker">' + sticker(t.k, 62, true) + '</button>').join('') + '</div>' : '';
    return tray + bar + '<div class="composer"><button class="stkbtn' + (ui.stk ? ' on' : '') + '" data-act="stk" aria-label="Mole stickers" aria-expanded="' + ui.stk + '"' + (off ? ' disabled' : '') + '>' + I('mole') + '</button>' +
      '<textarea id="' + tid + '" rows="1" placeholder="' + esc(ph) + '" autocomplete="off"' + (off ? ' disabled' : '') + '>' + (ed ? esc(ed.text) : '') + '</textarea>' +
      '<button class="stone send" data-act="' + (kind === 'group' ? 'sendGroup' : 'sendDM') + '" data-v="' + id + '" aria-label="' + (ed ? 'Save the edit' : 'Send') + '">' + I(ed ? 'check' : 'send') + '</button></div>';
  }
  function drawMsgMenu() {
    let el = $('#msheet');
    const m = ui.mm ? B.msgOf(ui.mm.chat, ui.mm.mid) : null;
    if (!m) { ui.mm = null; if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'msheet'; $('#phone').appendChild(el); }
    const c = B.chat(ui.mm.chat), mine = m.from === S().me, mineR = (m.reacts || {})[S().me];
    const acts = [['mreply', 'Reply', 'reply']];
    if (mine && !m.sticker) acts.push(['medit', 'Edit', 'edit']);
    if (!m.sticker) acts.push(['mcopy', 'Copy', 'copy']);
    if (mine) acts.push(['mdel', 'Delete', 'trash', 'danger']);
    if (!mine && c.type === 'group') acts.push(['mreport', 'Report privately', 'flag', 'danger']);
    el.innerHTML = '<div class="fdim" data-act="mclose"></div><div class="mmenu" role="dialog" aria-label="Message options">' +
      '<div class="mreacts">' + REACTS.map(([k, l]) => '<button data-act="react" data-v="' + k + '" class="' + (mineR === k ? 'on' : '') + '" aria-label="' + l + '" aria-pressed="' + (mineR === k) + '">' + moleFace(k, 38) + '</button>').join('') + '</div>' +
      '<div class="mprev ' + (mine ? 'me' : 'them') + '">' + (m.sticker ? sticker(m.sticker, 70, true) : esc(m.text)) + '</div>' +
      '<div class="mlist">' + acts.map(([a, l, ic, cls]) => '<button data-act="' + a + '" class="' + (cls || '') + '">' + l + I(ic) + '</button>').join('') + '</div></div>';
  }
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  function sysMsg(m, chat) {
    const d = chat.deal ? B.deal(chat.deal) : null;
    if (/ asked to borrow /.test(m.text) && d) return '<div class="sysc sent">' + Burrowed.mole({ size: 54, pose: 'carry', mood: 'joy', emote: 'sparkle' }) + '<div><b>Request sent</b>' + esc(m.text) + ' Only ' + esc(u(d.owner).first) + ' sees it.</div></div>';
    if (m.card === 'cond' && d) return '<div class="sysc">' + I('record') + '<div>' + esc(m.text) + '<br><a href="#/record/' + d.id + '">Open the condition record</a></div></div>';
    if (m.card === 'record-check') return '<div class="sysc check">' + I('shield') + '<div><b>Checked against the record</b>' + esc(cap(m.text.replace(/^Checked against the condition record: /, ''))) + '</div></div>';
    if (m.card === 'reminder') return '<div class="sysc">' + I('bell') + '<div>' + esc(m.text) + '</div></div>';
    if (m.card === 'nudge') return '<div class="sysc nudge">' + I('lock') + '<div><b>Private nudge</b>' + esc(cap(m.text.replace(/^Private nudge sent to \w+: /, ''))) + '</div></div>';
    if (m.card === 'rate' && d) return '<div class="sysc rate">' + I('star') + '<div>' + esc(m.text) + (!d.rated[S().me] ? '<br><a href="#/rate/' + d.id + '">Rate ' + esc(u(d.owner === S().me ? d.borrower : d.owner).first) + '</a>' : '') + '</div></div>';
    if (m.pin) return '<div class="sysc rate">' + I('pin') + '<div>' + esc(m.text) + '</div></div>';
    return '<div class="sys">' + esc(m.text) + '</div>';
  }

  /* ---------- report a message (private) ---------- */
  function reportMsg(cid, mid) {
    const g = B.groupOf(cid), m = g.msgs.find(x => x.id === mid); if (!m) return navbar('Not found', '#/group/' + cid);
    const REASONS = ['Offensive or hurtful', 'Harassment', 'Spam or scam', 'Off-topic', 'Something else'];
    return navbar('Report privately', '#/group/' + cid) +
      '<div class="group" style="margin-top:4px"><div class="cell">' + av(m.from, 'sm') + '<div class="m"><div class="t">' + esc(u(m.from).first) + '</div><div class="s" style="color:var(--ink);font-size:14.5px">' + esc(m.text) + '</div></div></div></div>' +
      '<div class="sec-title">What’s wrong?</div><div class="field"><div class="chips wrap">' + REASONS.map(r => '<button class="chip' + (ui.reason === r ? ' on' : '') + '" data-act="reason" data-v="' + esc(r) + '">' + esc(r) + '</button>').join('') + '</div></div>' +
      '<div class="note info">' + I('lock') + '<div><b>Only the admins see this</b>Nobody in the group is told who reported. The admins start with a private word, not a public telling-off.</div></div>' +
      '<div class="cta"><button class="stone btn" data-act="sendReport" data-v="' + cid + '" data-m="' + mid + '"' + (ui.reason ? '' : ' disabled') + '>Report privately</button></div>';
  }

  /* ---------- 1:1 chat with the deal on top ---------- */
  function chat(id) {
    const c = B.chat(id); if (!c) return navbar('Not found', '#/communities');
    const other = c.members.find(x => x !== S().me), d = c.deal ? B.deal(c.deal) : null;
    return '<div class="chat-top"><div class="navbar"><button class="back" data-href="#/communities" aria-label="Back">' + I('back') + '</button>' +
      '<a class="who" href="#/profile/' + other + '" style="text-decoration:none;color:inherit">' + av(other, 'sm') + '<div style="min-width:0"><div class="t">' + esc(u(other).name) + '</div><div class="s">' + trustline(other, true).replace(/<[^>]+>/g, '') + '</div></div></a></div>' +
      (d ? dealCard(d) : '') + '</div>' +
      '<div class="msgs" id="msgs">' + thread(c, 'dm') + '</div>' + (ui.stk || ui.reply || ui.edit ? '' : readyMade(d, other)) +
      composer('dm', id, 'Message ' + u(other).first);
  }
  function track(d) {
    if (d.status === 'declined' || d.status === 'returned') return ''; // once it's back, the status word is enough
    const STOPS = ['Asked', 'Agreed', 'Picked up', 'Returned'];
    const at = { requested: 0, agreed: 1, out: 2, returned: 3 }[d.status];
    const late = B.isOverdue(d);
    return '<div class="track' + (late ? ' late' : '') + '"><div class="tunnel"><i style="width:' + (at / 3 * 100) + '%"></i></div>' +
      STOPS.map((t, i) => '<div class="stop' + (i <= at ? ' on' : '') + '" style="left:' + (i / 3 * 100) + '%">' +
        (i === at ? '<span class="here">' + Burrowed.mole({ size: 40, pose: 'peek', mood: late ? 'sad' : at === 3 ? 'joy' : 'happy' }) + '</span>' : '<b></b>') +
        '<small>' + (i === 2 && late ? 'Late' : t) + '</small></div>').join('') + '</div>';
  }
  function dealCard(d) {
    const p = B.post(d.postId), st = dealStatus(d), owner = d.owner === S().me;
    let acts = '';
    if (d.status === 'requested') acts = owner ? '<button class="btn-plain" data-act="decline" data-v="' + d.id + '">Not this time</button><button class="stone btn" data-act="accept" data-v="' + d.id + '">Accept</button>'
      : '<div class="small muted" style="text-align:center">' + esc(u(d.owner).first) + ' gets your request privately. No phone call.</div>';
    else if (d.status === 'agreed') acts = '<button class="stone btn" data-act="pickup" data-v="' + d.id + '">' + I('hand') + (owner ? 'Handed over' : 'Picked it up') + '</button>';
    else if (d.status === 'out') {
      // action verbs, not nouns (Lecture 4)
      acts = '<a class="btn-plain" href="#/record/' + d.id + '">' + I('record') + 'See record</a>';
      if (owner) {
        if (d.extension && d.extension.status === 'pending') acts += '<button class="stone btn" data-act="approveTime" data-v="' + d.id + '">Agree to ' + D.wd(d.extension.to) + '</button>';
        acts += '<button class="stone btn" data-act="returned" data-v="' + d.id + '">Got it back</button>';
      } else {
        acts += '<a class="btn-plain" href="#/problem/' + d.id + '">Report a problem</a>' + (d.extension && d.extension.status === 'pending' ? '' : '<a class="btn-plain" href="#/more-time/' + d.id + '">Ask for more time</a>');
      }
    } else if (d.status === 'returned' && !d.rated[S().me]) acts = '<a class="stone butter btn" href="#/rate/' + d.id + '">' + I('star') + 'Rate ' + esc(u(owner ? d.borrower : d.owner).first) + '</a>';
    const note = d.status === 'out' && !owner && !d.confirmed ? '<a class="note info" style="margin:10px 0 0;text-decoration:none" href="#/record/' + d.id + '">' + I('record') + '<div><b>Check the condition record</b>Does it match what you got? It protects you both.</div></a>' : '';
    return '<div class="deal"><a class="r" href="#/post/' + p.id + '" style="text-decoration:none;color:inherit">' + ph(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(p.title) + '</div><div class="s">' +
      D.wd(d.pickup) + ' ' + D.dm(d.pickup) + ' → ' + D.wd(d.due) + ' ' + D.dm(d.due) + '</div></div><span class="tag ' + st[0] + '">' + st[1] + '</span></a>' + track(d) + note +
      (acts ? '<div class="acts' + (d.status === 'out' ? ' tools' : '') + '">' + acts + '</div>' : '') + '</div>';
  }
  function readyMade(d, other) {
    let list = [];
    const owner = d && d.owner === S().me;
    if (!d) list = ['Is it still available?', 'Thanks!'];
    else if (d.status === 'requested') list = owner ? ['Sure, it’s yours!', 'Sorry, it’s out this week'] : ['Thanks!', 'Any time works for me'];
    else if (d.status === 'agreed') list = owner ? ['I’m home after 17:00', 'Ring the bell when you’re here'] : ['On my way', 'I’m outside', 'Can we do 18:00?'];
    else if (d.status === 'out') list = owner ? ['No rush, enjoy', 'When can you bring it back?'] : ['All good so far, thanks!', 'Bringing it back today', 'Can I keep it one more day?'];
    else list = ['Thanks again!', 'Happy to lend any time'];
    // a yes or no in words also accepts or declines, so the chat and the loan status never disagree
    const act = t => d && owner && d.status === 'requested' ? (t === list[0] ? 'data-act="accept" data-v="' + d.id + '"' : 'data-act="declineSay" data-v="' + d.id + '" data-t="' + esc(t) + '"') : 'data-act="ready" data-v="' + esc(t) + '"';
    return '<div class="ready">' + list.map(t => '<button ' + act(t) + '>' + esc(t) + '</button>').join('') + '</div>';
  }

  /* ---------- condition record (both sides see the same record) ---------- */
  function record(id) {
    const d = B.deal(id); if (!d) return navbar('Not found', '#/communities');
    const p = B.post(d.postId), c = d.cond, back = '#/chat/' + d.chat;
    if (!c) return navbar('Condition record', back) + '<div class="empty">' + Burrowed.mole({ size: 80 }) + '<h3>Saved at pick-up</h3>When you meet, tap “Picked it up”. The condition, photos and what’s included are saved for both of you.</div>' +
      '<div class="sec-title">What the post says</div><div class="group facts"><div class="f"><span class="k">Condition</span><span>' + esc(p.cond ? p.cond.text : 'As described') + '</span></div></div>';
    const borrower = d.borrower === S().me;
    return navbar('Condition record', back) +
      '<div class="note info rec-head">' + Burrowed.mole({ size: 56, pose: 'stand', mood: 'wink' }) + '<div><b>The same record for both of you</b>Saved by ' + esc(u(c.by).first) + ' at pick-up, ' + D.short(c.on) + '. If anything goes wrong later, this shows what was already there.</div></div>' +
      '<div class="group"><div class="photos">' + [1, 2, 3].map(n => '<div class="ph" style="background:' + p.tone + '">' + art(p, n - 1) + '<small>Photo ' + n + '</small></div>').join('') + '</div></div>' +
      '<div class="sec-title">At pick-up</div><div class="group facts"><div class="f"><span class="k">Condition</span><span>' + esc(c.text) + '</span></div>' +
      (c.battery ? '<div class="f"><span class="k">Battery</span><span>' + (c.battery === 'weak' ? '<span class="tag warn">Weak</span> about 20 min a charge' : '<span class="tag ok">Good</span>') + '</span></div>' : '') + '</div>' +
      '<div class="sec-title">What’s included</div><div class="group">' + c.items.map(x => '<label class="check"><input type="checkbox" data-chk ' + (d.confirmed || !borrower ? 'checked disabled' : '') + '>' + esc(x) + '</label>').join('') + '</div>' +
      (d.confirmed ? '<div class="note ok">' + I('check') + '<div><b>' + esc(u(d.borrower).first) + ' checked: it matches</b>If something goes wrong later, this record shows what was already there.</div></div>'
        : borrower ? '<div class="stack"><button class="stone btn" data-act="confirm" data-v="' + id + '">It matches</button><a class="btn-plain" href="#/problem/' + id + '">Something is different</a></div>'
          : '<div class="note info">' + I('clock') + '<div>Waiting for ' + esc(u(d.borrower).first) + ' to check it.</div></div>');
  }

  /* ---------- problem, more time, rating ---------- */
  function problem(id) {
    const d = B.deal(id); if (!d) return navbar('Not found', '#/communities');
    const TYPES = ['It stopped working', 'It’s damaged', 'Something is missing', 'Something else'];
    return navbar('Report a problem', '#/chat/' + d.chat) +
      '<div class="p muted small" style="margin-bottom:12px">' + esc(B.post(d.postId).title) + '. This goes to ' + esc(u(d.owner).first) + ' privately, with the condition record attached.</div>' +
      '<div class="field"><label>What happened?</label><div class="chips wrap">' + TYPES.map(t => '<button class="chip' + (ui.ptype === t ? ' on' : '') + '" data-act="ptype" data-v="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div></div>' +
      '<div class="field"><label>Tell ' + esc(u(d.owner).first) + ' more</label><textarea id="pText" placeholder="For example: the battery died after 15 minutes">' + esc(ui.text.p || '') + '</textarea></div>' +
      '<div class="note info">' + I('shield') + '<div><b>No guessing, no blame</b>Burrowed checks what you report against the record from pick-up, so you aren’t blamed for what was already there.</div></div>' +
      '<div class="cta"><button class="stone btn" data-act="sendProblem" data-v="' + id + '"' + (ui.ptype ? '' : ' disabled') + '>Send privately</button></div>';
  }
  function moreTime(id) {
    const d = B.deal(id); if (!d) return navbar('Not found', '#/communities');
    const opts = [1, 2, 3].map(n => D.add(d.due, n));
    if (!opts.includes(ui.text.to)) ui.text.to = opts[0];
    return navbar('Ask for more time', '#/chat/' + d.chat) +
      '<div class="p muted small" style="margin-bottom:12px">Due ' + D.short(d.due) + '. Only ' + esc(u(d.owner).first) + ' sees this.</div>' +
      '<div class="field"><label>Keep it until</label><div class="chips wrap">' + opts.map(o => '<button class="chip' + (o === ui.text.to ? ' on' : '') + '" data-act="to" data-v="' + o + '">' + D.wd(o) + '<small>' + D.dm(o) + '</small></button>').join('') + '</div></div>' +
      '<div class="cta"><button class="stone btn" data-act="sendTime" data-v="' + id + '">Ask ' + esc(u(d.owner).first) + '</button></div>';
  }
  function rate(id) {
    const d = B.deal(id); if (!d) return navbar('Not found', '#/communities');
    const other = d.owner === S().me ? d.borrower : d.owner;
    return navbar('Rate ' + u(other).first, '#/chat/' + d.chat) +
      '<div class="done">' + av(other, 'lg').replace('class="av lg"', 'class="av lg" style="margin:0 auto;background:' + u(other).hue + '"') + '<h1>How was it?</h1><p>Your rating adds to ' + esc(u(other).first) + '’s trust line. It’s optional.</p></div>' +
      '<div style="display:flex;justify-content:center;margin:-6px 0 -4px">' + Burrowed.mole({ size: 70, pose: 'stand', mood: ui.stars >= 5 ? 'love' : ui.stars >= 3 ? 'joy' : ui.stars ? 'sad' : 'happy', emote: ui.stars >= 5 ? 'heart' : '' }) + '</div>' +
      '<div class="stars">' + [1, 2, 3, 4, 5].map(n => '<button class="stone ' + (n <= ui.stars ? 'butter' : 'mist') + '" data-act="star" data-v="' + n + '" aria-label="' + n + ' stars">' + I('star') + '</button>').join('') + '</div>' +
      '<div class="field"><label>A word (optional)</label><input type="text" id="rNote" placeholder="' + (d.owner === S().me ? 'Brought it back, very careful' : 'Easy pick-up, thanks!') + '"></div>' +
      '<div class="cta"><button class="stone btn" data-act="sendRate" data-v="' + id + '"' + (ui.stars ? '' : ' disabled') + '>Send rating</button></div>';
  }

  /* ---------- + Post: a short wizard ---------- */
  function newPostScreen() {
    if (!B.myCommunities().length) return '<div class="large"><h1>Post</h1></div><div class="empty">' + Burrowed.mole({ size: 96, pose: 'dig' }) + '<h3>Join a community first</h3>Posts go to your communities, so neighbours can find them on Home.<div class="gap"></div><a class="stone btn small" href="#/communities">Find a community</a></div>';
    if (!ui.np) ui.np = newPost();
    const f = ui.np, STEP = ['What is it?', 'Photo and name', 'Details', 'Where to post'];
    // the button says what comes next (Lecture 4: "Next" is not a verb)
    const GO = [f.kind === 'offer' ? 'Add a photo' : 'Name it', 'Add details', 'Pick communities', f.kind === 'offer' ? 'Post it' : 'Post request'];
    let body = '';
    if (f.step === 1) {
      body = '<div class="choice"><button class="' + (f.kind === 'offer' ? 'on' : '') + '" data-act="np" data-k="kind" data-v="offer"><b>I have something</b><span>Lend, swap, sell or give it away</span></button>' +
        '<button class="' + (f.kind === 'request' ? 'on' : '') + '" data-act="np" data-k="kind" data-v="request"><b>I’m looking for</b><span>Ask neighbours for something you need</span></button></div>' +
        '<div class="sec-title">' + (f.kind === 'offer' ? 'I want to' : 'I’d like to') + '</div>' + dealPicker(f);
    } else if (f.step === 2) {
      body = (f.kind === 'offer' ? '<div class="field"><button class="photo-add' + (f.photo ? ' has' : '') + '" data-act="npPhoto">' + (f.photo ? Burrowed.item(Burrowed.catArt(f.cat), 80) : I('camera') + 'Add photos') + '</button><div class="hint">' + (f.photo ? '3 photos added. ' : '') + 'A photo and a short name is enough.</div></div>' : '') +
        '<div class="field"><label>Name</label><input type="text" id="npTitle" placeholder="' + (f.kind === 'offer' ? 'For example: Cordless drill, Bosch 18V' : 'For example: Sewing machine for a weekend') + '" value="' + esc(f.title) + '"></div>' +
        '<div class="field"><label>Category</label><select id="npCat">' + ['Tools', 'Home', 'Furniture', 'Kids', 'Outdoors', 'Books', 'Other'].map(c => '<option' + (c === f.cat ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>A few words</label><textarea id="npDesc" placeholder="' + (f.kind === 'offer' ? 'What’s it good for? Anything to know?' : 'What do you need it for, and when?') + '">' + esc(f.desc) + '</textarea></div>';
    } else if (f.step === 3) {
      body = (f.deal === 'lend' ? '<div class="sec-title">For how long</div><div class="field"><div class="chips wrap">' + [1, 2, 3, 7, 14].map(n => '<button class="chip' + (f.days === n ? ' on' : '') + '" data-act="np" data-k="days" data-v="' + n + '">' + (n === 7 ? '1 week' : n === 14 ? '2 weeks' : n + (n === 1 ? ' day' : ' days')) + '</button>').join('') + '</div></div>' : '') +
        (f.deal === 'sell' ? '<div class="field"><label>Price (₪)</label><input type="number" id="npPrice" inputmode="numeric" placeholder="60" value="' + esc(f.price) + '"></div>' : '') +
        (f.deal === 'swap' ? '<div class="field"><label>Swap for</label><input type="text" id="npSwap" placeholder="For example: a camping stove" value="' + esc(f.swapFor) + '"></div>' : '') +
        (f.kind === 'offer' ? '<div class="field"><label>Condition</label><input type="text" id="npCond" placeholder="For example: works well, battery a bit weak" value="' + esc(f.cond) + '"><div class="hint">Be honest: this goes into the condition record at pick-up.</div></div>' +
          '<div class="group" style="margin:0 16px 14px"><label class="check"><input type="checkbox" id="npBig"' + (f.big ? ' checked' : '') + '>It’s a big item (worth more than ₪500)</label>' +
          (f.big ? '<label class="check"><input type="checkbox" id="npBadge"' + (f.badge ? ' checked' : '') + '>Ask an admin for a “checked” badge</label>' : '') + '</div>' +
          (f.big ? '<div class="note trust">' + I('shield') + '<div>Big items get more trust with a “checked” badge. Your post goes live straight away; the badge is added when an admin has looked.</div></div>' : '') : '');
      if (!body) body = '<div class="empty">Nothing else needed.</div>';
    } else {
      const mine = B.myCommunities();
      body = '<div class="group">' + mine.map(c => '<label class="check"><input type="checkbox" data-cid="' + c.id + '"' + (f.cids.includes(c.id) ? ' checked' : '') + '>' + mark(c, 'sm') + '<span>' + esc(c.name) + '<div class="small muted">' + c.size.toLocaleString() + ' members</div></span></label>').join('') + '</div>' +
        '<div class="sec-title">Preview on Home</div><div class="feed">' + card(draftPost()).replace('href="#/post/draft"', 'href="javascript:void 0"') + '</div>';
    }
    return '<div class="navbar"><button class="btn-text" data-act="npCancel">Cancel</button><h2 style="padding-right:0">' + (f.kind === 'offer' ? 'New post' : 'New request') + '</h2><span style="width:64px"></span></div>' +
      '<div class="dig-bar"><div class="soil"><i style="width:' + (f.step / 4 * 100) + '%"></i></div><span class="digger" style="left:calc(' + (f.step / 4 * 100) + '% - 22px)">' + Burrowed.mole({ size: 44, pose: 'dig' }) + '</span></div>' +
      '<div class="large" style="padding-top:0"><div class="hi">Step ' + f.step + ' of 4</div><h1 style="font-size:26px">' + STEP[f.step - 1] + '</h1></div>' + body +
      '<div class="gap"></div><div class="cta">' + (f.step > 1 ? '<button class="btn-plain" data-act="npBack">Back</button>' : '') +
      '<button class="stone btn" data-act="npNext">' + GO[f.step - 1] + '</button></div>';
  }
  function catEmoji(cat) { return { Tools: '🧰', Home: '🏠', Furniture: '🪑', Kids: '🧸', Outdoors: '⛺', Books: '📚', Other: '📦' }[cat] || '📦'; }
  function draftPost() {
    const f = ui.np;
    return { id: 'draft', by: S().me, cids: f.cids.length ? f.cids : [B.myCommunities()[0].id], kind: f.kind, deal: f.deal, title: f.title || 'Your item', desc: f.desc, cat: f.cat, days: f.days, price: Number(f.price) || 0, swapFor: f.swapFor, art: Burrowed.catArt(f.cat), tone: '#E6EEFC', day: S().today, badge: null };
  }
  function syncNP() {
    const f = ui.np; if (!f) return;
    if ($('#npTitle')) { f.title = $('#npTitle').value; f.cat = $('#npCat').value; f.desc = $('#npDesc').value; }
    if ($('#npPrice')) f.price = $('#npPrice').value;
    if ($('#npSwap')) f.swapFor = $('#npSwap').value;
    if ($('#npCond')) f.cond = $('#npCond').value;
    if ($('#npBig')) f.big = $('#npBig').checked;
    if ($('#npBadge')) f.badge = $('#npBadge').checked;
    const boxes = document.querySelectorAll('[data-cid]'); if (boxes.length) f.cids = [...boxes].filter(b => b.checked).map(b => b.dataset.cid);
  }
  function posted(id) {
    const p = B.post(id);
    return '<div class="done" style="padding-top:40px">' + Burrowed.mole({ size: 130, pose: 'cheer', emote: 'sparkle' }) + '<h1>Burrowed! It’s live</h1><p>' + (p.kind === 'offer' ? 'Neighbours in ' + p.cids.map(cname).join(' and ') + ' can find it on Home. Requests come to you privately.' : 'Neighbours can answer you privately. Your request stays on Home, so it won’t get buried.') + '</p></div>' +
      (p.badge === 'requested' ? '<div class="note trust">' + I('shield') + '<div>An admin will look at it for the “checked” badge.</div></div>' : '') +
      '<div class="feed" style="margin-top:14px">' + card(p) + '</div><div class="stack"><a class="btn-plain" href="#/">Back to Home</a></div>';
  }

  /* ---------- Profile ---------- */
  function profile(uid) {
    uid = uid || S().me; const p = u(uid), me = uid === S().me, t = B.trust(uid);
    const deals = B.dealsOf(uid).filter(d => d.status !== 'declined');
    const active = deals.filter(d => d.status !== 'returned'), past = deals.filter(d => d.status === 'returned');
    const posts = S().posts.filter(x => x.by === uid);
    const tab = me ? ui.profTab : 'posts';
    let list = '';
    if (tab === 'active' || tab === 'past') {
      const L = tab === 'active' ? active : past;
      list = L.length ? '<div class="group">' + L.map(d => { const q = B.post(d.postId), st = dealStatus(d), other = d.owner === uid ? d.borrower : d.owner;
        return '<a class="cell loan" href="#/chat/' + d.chat + '">' + loanRing(d, q) +
          '<div class="m"><div class="t">' + esc(q.title) + '</div><div class="s">' + (d.owner === uid ? 'Lent to ' : 'Borrowed from ') + esc(u(other).first) + '</div><div class="lstat" style="color:' + ST_COL[st[0]] + '">' + st[1] + '</div></div></a>'; }).join('') + '</div>'
        : '<div class="empty" style="padding:6px 30px 16px">' + Burrowed.mole({ size: 76, pose: 'sleep', emote: 'zz' }) + (tab === 'active' ? 'Nothing borrowed or lent right now.' : 'No past loans yet.') + '</div>';
    } else if (tab === 'posts') {
      list = posts.length ? '<div class="feed">' + posts.map(card).join('') + '</div>' : '<div class="empty" style="padding:16px 30px">No posts yet.</div>';
    } else {
      list = '<div class="group">' + B.myCommunities(uid).map(c => '<a class="cell" href="#/group/' + c.id + '">' + mark(c, 'sm') + '<div class="m"><div class="t">' + esc(c.name) + '</div><div class="s">' + (B.isAdmin(c.id, uid) ? 'Admin · ' : '') + c.size.toLocaleString() + ' members</div></div><span class="chev">' + I('chev') + '</span></a>').join('') + '</div>';
    }
    const ms = Burrowed.medalState(p), got = ms.filter(m => m.earned);
    const medals = '<a class="medalrow" href="#/medals' + (me ? '' : '/' + uid) + '"><span class="mrow">' + (got.length ? got.slice(0, 5).map(m => Burrowed.medal(m.id, 40)).join('') : Burrowed.medal('first', 40, true)) + '</span>' +
      '<span class="mlabel"><b>' + got.length + ' of ' + ms.length + ' medals</b>' + (got.length || !me ? 'See them all' : 'Lend or borrow to earn your first') + '</span>' + I('chev') + '</a>';
    return (me ? band('<div class="band-top"><h1 style="margin:0">Profile</h1></div><div class="hi">How neighbours see you</div>', '') : navbar('', 'javascript:history.back()')) +
      '<div class="prof">' + av(uid, 'lg').replace('class="av lg"', 'class="av lg" style="margin:0 auto;background:' + p.hue + '"') + '<h1>' + esc(p.name) + '</h1><div class="muted">' + esc(p.area) + ' · member since ' + esc(p.since) + '</div>' + (p.bio ? '<p class="bio">' + esc(p.bio) + '</p>' : '') +
      (me ? '<a class="btn-plain small editp" href="#/edit">' + I('edit') + 'Edit profile</a>' : '') + '</div>' +
      '<div class="stone pale trustcard"><div><div class="v sm">' + esc(t.since) + '</div><div class="k">Member since</div></div><div><div class="v">' + t.loans + '</div><div class="k">Loans</div></div><div><div class="v">' + (t.stars ? '★ ' + t.stars : '–') + '</div><div class="k">' + (t.stars ? u(uid).ratings.length + (u(uid).ratings.length === 1 ? ' rating' : ' ratings') : 'No ratings yet') + '</div></div></div>' +
      medals +
      (me ? '<div class="seg">' + [['active', 'Now'], ['past', 'Past'], ['posts', 'Posts'], ['coms', 'Groups']].map(([k, l]) => '<button class="' + (tab === k ? 'on' : '') + '" data-act="ptab" data-v="' + k + '">' + l + '</button>').join('') + '</div>' : '<div class="sec-title">Posts</div>') +
      list + (!me ? adminMember(uid) : '') + '<div class="gap"></div>' +
      (!me ? '<div class="cta"><button class="stone btn" data-act="dmUser" data-v="' + uid + '">' + I('chat') + 'Message ' + esc(p.first) + '</button></div>' : '');
  }

  /* ---------- medals: 8-bit medals, earned by lending and borrowing, or given by an admin ---------- */
  function medalsPage(uid) {
    uid = uid || S().me; const p = u(uid), me = uid === S().me, ms = Burrowed.medalState(p), got = ms.filter(m => m.earned).length;
    const bar = pc => '<div class="mbar"><i style="width:' + pc + '%"></i></div>';
    return navbar(me ? 'Your medals' : p.first + '’s medals', me ? '#/profile' : '#/profile/' + uid) +
      '<div class="mhead">' + Burrowed.mole({ size: 66, pose: 'cheer', mood: 'joy', emote: 'sparkle' }) + '<div><b>' + got + ' of ' + ms.length + '</b> medals earned' + bar(Math.round(got / ms.length * 100)) + '</div></div>' +
      '<div class="mgrid">' + ms.map(m => '<div class="mtile' + (m.earned ? ' got' : '') + '">' + Burrowed.medal(m.id, 64, !m.earned) + '<b>' + esc(m.name) + '</b><span>' + esc(m.how) + '</span>' +
        (m.earned ? '<em class="ok">' + I('check') + 'Earned</em>' : m.given ? '<em>Given by an admin</em>' : bar(Math.round(m.n / m.goal * 100)) + '<em>' + m.n + ' of ' + m.goal + ' ' + m.unit + '</em>') + '</div>').join('') + '</div><div class="gap"></div>';
  }

  /* ---------- edit your profile: name, area, a line about you, your mole's colour ---------- */
  const HUES = ['#2563EB', '#1E3A8A', '#7C3AED', '#BE185D', '#C2410C', '#B45309', '#4D7C0F', '#0E7490'];
  function editProfile() {
    const me = B.me(); if (!ui.ep) ui.ep = { name: me.name, area: me.area, bio: me.bio || '', hue: me.hue };
    const e = ui.ep;
    return navbar('Edit profile', '#/profile') +
      '<div class="prof ep">' + Burrowed.avatar(e.hue, 84, e.name) + '<div class="swatches" role="radiogroup" aria-label="Your mole’s colour">' + HUES.map(h => '<button class="sw' + (h === e.hue ? ' on' : '') + '" role="radio" aria-checked="' + (h === e.hue) + '" style="background:' + h + '" data-act="epHue" data-v="' + h + '" aria-label="Colour ' + h + '"></button>').join('') + '</div></div>' +
      '<div class="field"><label for="epName">Name</label><input type="text" id="epName" data-ep="name" value="' + esc(e.name) + '" autocomplete="name"></div>' +
      '<div class="field"><label for="epArea">Neighbourhood</label><input type="text" id="epArea" data-ep="area" value="' + esc(e.area) + '"></div>' +
      '<div class="field"><label for="epBio">About you <span class="muted" style="font-weight:400">(optional)</span></label><textarea id="epBio" data-ep="bio" maxlength="140" placeholder="For example: Happy to lend tools. Usually home after 6.">' + esc(e.bio) + '</textarea></div>' +
      '<div class="note info">' + I('info') + '<div><b>Some things can’t be edited</b>Member since, loans and ratings come from your real loans, so neighbours can trust them.</div></div>' +
      '<div class="cta"><button class="stone btn" data-act="saveProf">Save</button></div>';
  }

  // who raised a report, the same on the Admin tab and the case: members privately (counted, not named), or an admin
  function raisedByOf(r) {
    const mem = r.by.filter(x => !B.isAdmin(r.cid, x)).length, mine = r.by.includes(B.me().id);
    return mem ? 'Reported privately by ' + mem + (mem === 1 ? ' member' : ' members') + (mine ? ', and spotted by you' : '') : mine ? 'You spotted it in the chat' : 'Spotted by an admin';
  }
  function adminMember(uid) {
    const coms = B.adminOf().filter(c => c.members.includes(uid) && !c.admins.includes(uid)); if (!coms.length) return '';
    const warned = S().reports.some(r => r.about === uid && r.steps.warned);
    return '<div class="sec-title" style="color:var(--burnt)">Admin · ' + coms.map(c => esc(c.short)).join(', ') + '</div><div class="acard calm"><div class="s" style="margin-top:0">Only admins see this. ' + (warned ? '1 warning on record.' : 'No warnings on record.') + '</div>' +
      '<div class="acts"><button class="btn-plain small" data-act="warnUser" data-v="' + uid + '">' + I('lock') + 'Private word</button></div></div>';
  }

  /* ---------- Admin: oranges and yellows lead ---------- */
  function admin(cid) {
    const c = B.community(cid); if (!c || !B.isAdmin(cid)) return navbar('Admin', '#/communities') + '<div class="empty">Only admins of this community see this.</div>';
    const box = B.adminInbox(cid), co = c.admins.filter(a => a !== S().me).map(a => u(a).first).join(', ');
    const n = box.reports.length + box.badges.length;
    return '<div class="band orange"><div class="band-art" aria-hidden="true">' + Burrowed.burrow({ line: '#8A5A35', op: .13, stars: false }) + '</div><div class="band-top"><button class="back light" data-href="#/group/' + cid + '" aria-label="Back">' + I('back') + '</button><span class="loc">' + I('shield') + 'Admin</span></div>' +
      '<div class="hi">' + esc(c.name) + '</div><h1>' + (n ? n + (n === 1 ? ' thing needs you' : ' things need you') : 'All calm today') + '</h1>' +
      '<div class="hi" style="max-width:230px">' + (n ? 'Private first: nothing here is shown to the group.' : 'Most of it runs itself. Reports and badge requests land here.') + '</div>' +
      '<span class="band-mole" style="top:44px">' + Burrowed.mole({ size: 92, pose: 'admin', mood: n ? 'wow' : 'joy', emote: n ? '!' : 'sparkle' }) + '</span>' +
      '<svg class="mound" viewBox="0 0 390 26" preserveAspectRatio="none"><path d="M0 26 V12 C30 2 60 2 90 10 C120 18 150 20 185 12 C220 4 250 2 285 10 C320 18 355 18 390 8 V26 Z" fill="var(--bg)"/></svg></div>' +
      '<div class="sec-title">Reports</div>' + (box.reports.length ? box.reports.map(r => '<a class="acard" href="#/case/' + r.id + '"><div class="t">' + esc(r.reason) + ' · ' + esc(u(r.about).first) + '</div><div class="s">' + raisedByOf(r) + ' · ' + D.rel(r.day) + ' ' + r.time + (r.status === 'in progress' ? ' · <b style="color:var(--burnt)">in progress</b>' : '') + '</div><div class="q">“' + esc(r.text) + '”</div></a>').join('')
        : '<div class="group"><div class="pad muted small">No open reports.</div></div>') +
      '<div class="sec-title">Badge requests</div>' + (box.badges.length ? box.badges.map(p => '<div class="acard calm"><div class="t">' + esc(p.title) + '</div><div class="s">' + esc(u(p.by).name) + ' · ' + priceLine(p) + ' · ' + trustline(p.by, true).replace(/<[^>]+>/g, '') + '</div><div class="acts"><a class="btn-plain small" href="#/post/' + p.id + '">View post</a><button class="stone butter btn small" data-act="badge" data-v="' + p.id + '">' + I('shield') + 'Give “checked”</button></div></div>').join('')
        : '<div class="group"><div class="pad muted small">No badge requests.</div></div>') +
      '<div class="sec-title">Overdue loans</div>' + (box.overdue.length ? box.overdue.map(d => { const p = B.post(d.postId);
        return '<div class="acard calm"><div class="t">' + esc(p.title) + ' · ' + B.daysLate(d) + (B.daysLate(d) === 1 ? ' day' : ' days') + ' late</div><div class="s">' + esc(u(d.borrower).first) + ' borrowed it from ' + esc(u(d.owner).first) + '. Burrowed already sent ' + esc(u(d.borrower).first) + ' a private nudge. Nothing for you to do unless ' + esc(u(d.owner).first) + ' asks.</div>' +
          (d.adminNudged ? '<div class="s" style="color:#1E6B3C;margin-top:6px">✓ You sent a friendly message</div>' : '<div class="acts"><button class="btn-plain small" data-act="nudge" data-v="' + d.id + '">Send a friendly message</button></div>') + '</div>'; }).join('')
        : '<div class="group"><div class="pad muted small">No overdue loans.</div></div>') +
      '<div class="sec-title">Group chat</div><div class="dial"><div class="row"><span class="lbl" style="margin:0">Messages a day, per member</span><span class="big" id="limitV">' + c.msgLimit + '</span></div>' +
      '<input type="range" min="1" max="20" value="' + c.msgLimit + '" data-act="limit" data-v="' + cid + '" aria-label="Messages a day per member">' +
      '<div class="hint">Keeps the chat calm, so posts don’t get buried. Messages disappear after ' + c.keepDays + ' days.</div></div>' +
      '<div class="sec-title">Co-admins</div><div class="group"><div class="pad small">' + (co ? esc(co) + ' · Reports not opened within 6 hours go to them too.' : 'Just you. Add a co-admin to share the load.') + '</div></div><div class="gap"></div>';
  }
  function caseScreen(rid) {
    const r = B.report(rid); if (!r) return navbar('Not found', '#/communities');
    const c = B.community(r.cid), g = B.groupOf(r.cid), who = u(r.about);
    const idx = g.msgs.findIndex(m => m.id === r.msgId), around = g.msgs.slice(Math.max(0, idx - 1), idx + 3).filter(m => m.from !== 'system');
    // the other side = members who reacted after the message, never whoever happened to write before it (same rule as the console)
    const others = [...new Set(g.msgs.slice(idx + 1, idx + 4).filter(m => m.from !== 'system' && m.from !== r.about && !B.isAdmin(r.cid, m.from)).map(m => m.from))];
    const T = ui.text;
    // the ready-made warning fits the report (same wording as the console)
    const spam = /spam|scam/i.test(r.reason), quote = '(“' + r.text.slice(0, 32) + '…”)';
    if (!T['w' + rid]) T['w' + rid] = spam ? 'Hi ' + who.first + ', a message from your account in ' + c.short + ' looks like spam ' + quote + '. If you didn’t send it, your account may have been hacked: please change your password. Thanks! – ' + B.me().first
      : r.reason === 'Spotted by an admin' ? 'Hi ' + who.first + ', your message in ' + c.short + ' ' + quote + ' doesn’t really fit the group. Please keep it for lending, swapping, selling and giving. Thanks! – ' + B.me().first
      : 'Hi ' + who.first + ', a few members found your message ' + quote + ' hurtful. Jokes are fine, but please keep the group for lending and swapping. Thanks! – ' + B.me().first;
    if (!T['o' + rid]) T['o' + rid] = 'Hi ' + (others[0] ? u(others[0]).first : '') + ', thanks for saying something. I’ve spoken to the poster privately.';
    if (!T['g' + rid]) T['g' + rid] = spam ? 'Reminder: no ads or money-making offers in the group. If you see one, tap the message to report it privately.' : 'Quick reminder: this group is for lending, swapping, selling and giving. Please keep jokes kind to everyone 🙂';
    const s = r.steps, closed = r.status === 'closed';
    const raisedBy = raisedByOf;
    const stepHead = (n, done, title, opt) => '<div class="h"><span class="stone ' + (done ? 'butter' : 'orange') + ' n">' + (done ? I('check') : n) + '</span><span class="t">' + title + '</span>' + (opt ? '<span class="opt">optional</span>' : '') + '</div>';
    return navbar('Report', '#/admin/' + r.cid) +
      '<div class="acard" style="margin-top:4px"><div class="t">' + esc(r.reason) + '</div><div class="s">' + raisedBy(r) + ' · ' + D.rel(r.day) + ' ' + r.time + '</div>' +
      '<div class="q">' + around.map(m => '<div style="margin:3px 0' + (m.id === r.msgId ? ';font-weight:600' : ';color:var(--slate)') + '"><b>' + esc(u(m.from).first) + ':</b> ' + esc(m.text) + '</div>').join('') + '</div></div>' +
      '<div class="group" style="margin-bottom:6px"><a class="cell" href="#/profile/' + r.about + '">' + av(r.about, 'sm') + '<div class="m"><div class="t">' + esc(who.name) + '</div><div class="s">' + trustline(r.about, true).replace(/<[^>]+>/g, '') + ' · ' + (s.warned ? '1 warning logged' : 'no warnings') + '</div></div><span class="chev">' + I('chev') + '</span></a></div>' +
      '<div class="sec-title">Step by step, private first</div>' +
      '<div class="step' + (s.warned ? ' done-step' : '') + '">' + stepHead(1, s.warned, 'A private word to ' + esc(who.first)) +
      (s.warned ? '<div class="s small muted" style="margin-top:6px">Sent and logged as warning 1.</div>' : '<textarea data-t="w' + rid + '">' + esc(T['w' + rid]) + '</textarea><div class="acts"><button class="stone orange btn small" data-act="warn" data-v="' + rid + '">' + I('lock') + 'Send privately</button><span class="small muted">Ready-made, edit freely</span></div>') + '</div>' +
      (others.length ? '<div class="step' + (s.otherSide ? ' done-step' : '') + '">' + stepHead(2, s.otherSide, 'Talk to ' + esc(u(others[0]).first), true) +
        (s.otherSide ? '<div class="small muted" style="margin-top:6px">Done.</div>' : '<textarea data-t="o' + rid + '">' + esc(T['o' + rid]) + '</textarea><div class="acts"><button class="btn-plain small" data-act="other" data-v="' + rid + '" data-u="' + others[0] + '">Send to ' + esc(u(others[0]).first) + '</button></div>') + '</div>' : '') +
      '<div class="step' + (s.reminded ? ' done-step' : '') + '">' + stepHead(others.length ? 3 : 2, s.reminded, 'Remind the whole group, no names', true) +
      (s.reminded ? '<div class="small muted" style="margin-top:6px">Pinned for 7 days.</div>' : '<textarea data-t="g' + rid + '">' + esc(T['g' + rid]) + '</textarea><div class="acts"><button class="btn-plain small" data-act="pin" data-v="' + rid + '">' + I('pin') + 'Pin for 7 days</button>' +
        (!s.hidden ? '<button class="btn-text" data-act="hide" data-v="' + rid + '">Hide the message</button>' : '<span class="small muted">Message hidden</span>') + '</div>') + '</div>' +
      '<div class="step' + (s.warned ? '' : ' locked') + '">' + stepHead(others.length ? 4 : 3, s.removed, 'Remove ' + esc(who.first), true) +
      '<div class="small muted" style="margin-top:6px">' + (s.removed ? 'Removed.' : s.warned ? 'Only if they carry on after the warning.' : 'Locked until a private warning is logged.') + '</div>' +
      (s.warned && !s.removed ? '<div class="acts"><button class="btn-text danger" data-act="remove" data-v="' + rid + '">Remove from ' + esc(c.short) + '</button></div>' : '') + '</div>' +
      (r.log.length ? '<div class="sec-title">On record</div><div class="group"><div class="pad log">' + r.log.map(l => '<div>' + D.rel(l.day) + ' ' + l.time + ' · ' + esc(u(l.by).first) + ': ' + esc(l.text) + '</div>').join('') + '</div></div>' : '') +
      '<div class="gap"></div><div class="cta">' + (closed ? '<a class="btn-plain" href="#/admin/' + r.cid + '">Back to the inbox</a>' : '<button class="stone btn" data-act="close" data-v="' + rid + '"' + (s.warned || s.reminded || s.hidden ? '' : ' disabled') + '>Close the case</button>') + '</div>';
  }

  /* ---------- router ---------- */
  function render() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    const r = parts[0] || '', a = parts[1], b = parts[2];
    if (r && ui.sheet) { ui.sheet = false; drawSheet(); }
    const scr = $('#screen'), keep = scr.scrollTop;
    let tab = 'home', html = '', chatMode = false;
    const ROUTES = {
      '': () => home(), post: () => post(a), request: () => request(a), posted: () => posted(a),
      communities: () => { tab = 'communities'; return communities(); }, find: () => { tab = 'communities'; return find(); },
      create: () => { tab = 'communities'; return create(); }, community: () => { tab = 'communities'; return communityPage(a); },
      group: () => { tab = 'communities'; chatMode = B.community(a) && B.community(a).members.includes(S().me); return group(a); },
      report: () => { tab = 'communities'; return reportMsg(a, b); },
      chat: () => { tab = 'communities'; chatMode = true; return chat(a); },
      record: () => { tab = 'communities'; return record(a); }, problem: () => { tab = 'communities'; return problem(a); },
      'more-time': () => { tab = 'communities'; return moreTime(a); }, rate: () => { tab = 'communities'; return rate(a); },
      admin: () => { tab = 'communities'; return admin(a); }, case: () => { tab = 'communities'; return caseScreen(a); },
      new: () => { tab = 'new'; return newPostScreen(); },
      profile: () => { tab = a && a !== S().me ? 'home' : 'profile'; return profile(a); },
      medals: () => { tab = a && a !== S().me ? 'home' : 'profile'; return medalsPage(a); },
      edit: () => { tab = 'profile'; return editProfile(); }
    };
    html = (ROUTES[r] || ROUTES[''])();
    scr.classList.toggle('chat-mode', chatMode);
    $('#phone').classList.toggle('banded', html.startsWith('<div class="band'));
    $('#phone').classList.remove('scrolled');
    $('#phone').classList.toggle('orange-top', html.startsWith('<div class="band orange'));
    scr.innerHTML = html;
    if (render.last !== location.hash) { scr.classList.remove('enter'); void scr.offsetWidth; scr.classList.add('enter'); }
    if (r === '') feed();
    if (chatMode) {
      const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight;
      if (r === 'chat') B.markRead(a); else B.markRead(B.groupOf(a).id);
    } else scr.scrollTop = render.last === location.hash ? keep : 0;
    render.last = location.hash;
    document.querySelectorAll('#tabbar a').forEach(x => { const was = x.classList.contains('on'); x.classList.toggle('on', x.dataset.tab === tab); if (!was && x.dataset.tab === tab) { x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); } });
    const n = B.totalUnread(), el = $('#unread'); el.textContent = n; el.classList.toggle('hidden', !n);
    $('#clock').textContent = Math.floor(S().minute / 60) + ':' + String(S().minute % 60).padStart(2, '0');
  }

  /* ---------- events ---------- */
  // the gallery dots follow the photo you're on, however you got there (swipe, tap or dot)
  document.addEventListener('scroll', e => {
    const s = e.target; if (!s.classList || !s.classList.contains('slides')) return;
    const cur = Math.round(s.scrollLeft / s.clientWidth);
    s.parentNode.querySelectorAll('.dots button').forEach((b, i) => b.classList.toggle('on', i === cur));
  }, true);
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-href]'); if (h) { e.preventDefault(); const t = h.dataset.href; if (t.startsWith('javascript')) history.back(); else go(t); return; }
    const bb = e.target.closest('.bub[data-msg]');
    if (bb && !e.target.closest('[data-act]') && !bb.classList.contains('del')) { ui.mm = { chat: bb.dataset.chat, mid: bb.dataset.msg }; drawMsgMenu(); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, v = el.dataset.v;
    const mmMsg = () => ui.mm && B.msgOf(ui.mm.chat, ui.mm.mid);
    const closeMM = () => { ui.mm = null; drawMsgMenu(); };
    const A = {
      gal: () => { const s = el.closest('.gallery').querySelector('.slides'), n = s.children.length, cur = Math.round(s.scrollLeft / s.clientWidth);
        s.scrollTo({ left: (v === 'next' ? (cur + 1) % n : Number(v)) * s.clientWidth, behavior: 'smooth' }); },
      fopen: () => { ui.sheet = true; drawSheet(); },
      fclose: () => { ui.sheet = false; drawSheet(); },
      fclear: () => { ui.f = { types: [], cids: [], km: 5, price: 'any' }; refreshHome(); },
      ftype: () => { const t = ui.f.types; ui.f.types = t.includes(v) ? t.filter(x => x !== v) : t.concat(v); refreshHome(); },
      fcom: () => { const t = ui.f.cids; ui.f.cids = t.includes(v) ? t.filter(x => x !== v) : t.concat(v); refreshHome(); },
      fprice: () => { ui.f.price = v; refreshHome(); },
      wantNew: () => { ui.np = newPost(); ui.np.kind = 'request'; },
      join: () => { B.join(v); toast('You joined ' + B.community(v).name); go(el.dataset.then || '#/group/' + v); },
      create: () => { const n = ($('#cName').value || '').trim(); if (!n) { toast('Give it a name first'); return; } const id = B.createCommunity(n, ($('#cArea').value || '').trim() || B.me().area); go('#/group/' + id); },
      ask: () => { const p = B.post(v); const c = B.ask(v, el.dataset.want ? (p.kind === 'request' ? 'Hi ' + u(p.by).first + ', I have one you can use!' : 'Hi ' + u(p.by).first + ', is the ' + p.title.split(',')[0].toLowerCase() + ' still available? I’d like it.') : 'Hi ' + u(p.by).first + ', a question about the ' + p.title.split(',')[0].toLowerCase() + ':'); go('#/chat/' + c.id); },
      taken: () => { B.markTaken(v); toast('Marked as taken. It’s off Home now.'); },
      pick: () => { ui.req.note = $('#reqNote').value; ui.req.pick = v; render(); },
      days: () => { ui.req.note = $('#reqNote').value; ui.req.days = Number(v); render(); },
      sendReq: () => { const r = ui.req, d = B.request(v, r.pick, D.add(r.pick, r.days), ($('#reqNote').value || '').trim()); ui.req = null; toast('Sent to ' + u(d.owner).first + ' privately'); go('#/chat/' + d.chat); },
      sendGroup: () => { const i = $('#gText'), t = i.value.trim(); if (!t) return; i.value = ''; i.blur();
        if (ui.edit) { const ed = ui.edit; ui.edit = null; B.editMsg(ed.chat, ed.mid, t); return; }
        const ex = ui.reply ? { replyTo: ui.reply.mid } : null; ui.reply = null;
        if (!B.sendGroup(v, t, ex)) { toast('Daily limit reached. Use + Post for items.'); render(); } },
      sendDM: () => { const i = $('#dText'), t = i.value.trim(); if (!t) return; i.value = ''; i.blur();
        if (ui.edit) { const ed = ui.edit; ui.edit = null; B.editMsg(ed.chat, ed.mid, t); return; }
        const ex = ui.reply ? { replyTo: ui.reply.mid } : null; ui.reply = null; B.sendDM(v, t, ex); },
      stk: () => { ui.stk = !ui.stk; render(); },
      sendStk: () => { const t = stickerOf(v), ex = { sticker: t.k }; if (ui.reply) ex.replyTo = ui.reply.mid; ui.reply = null; ui.stk = false;
        if (el.dataset.kind === 'group') { if (!B.sendGroup(el.dataset.id, t.label, ex)) { toast('Daily limit reached. Use + Post for items.'); render(); } } else B.sendDM(el.dataset.id, t.label, ex); },
      pinToggle: () => { ui.pinOpen = !ui.pinOpen; render(); },
      cancelReply: () => { ui.reply = null; ui.edit = null; render(); },
      jump: () => { const t = document.querySelector('.bub[data-msg="' + v + '"]'); if (!t) return; t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); },
      mclose: () => closeMM(),
      react: () => { const mm = ui.mm; closeMM(); B.react(mm.chat, mm.mid, v); },
      mreply: () => { ui.reply = ui.mm; ui.edit = null; ui.stk = false; closeMM(); render(); const i = $('#gText') || $('#dText'); if (i) i.focus(); },
      medit: () => { ui.edit = ui.mm; ui.reply = null; ui.stk = false; closeMM(); render(); const i = $('#gText') || $('#dText'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); grow(i); } },
      mcopy: () => { const m = mmMsg(); closeMM(); try { navigator.clipboard.writeText(m.text); } catch (x) { /* not allowed here */ } toast('Copied'); },
      mdel: () => { const mm = ui.mm; closeMM(); if (confirm('Delete this message for everyone?')) { B.deleteMsg(mm.chat, mm.mid); toast('Message deleted'); } },
      mreport: () => { const c = B.chat(ui.mm.chat), mid = ui.mm.mid; closeMM(); go('#/report/' + c.cid + '/' + mid); },
      epHue: () => { ui.ep.hue = v; render(); },
      saveProf: () => { const e = ui.ep; if (!e.name.trim()) { toast('Add your name'); return; } B.updateMe({ name: e.name.trim(), area: e.area.trim() || B.me().area, bio: e.bio.trim(), hue: e.hue }); ui.ep = null; toast('Profile saved'); go('#/profile'); },
      ready: () => { const i = $('#dText'); if (i) { i.value = v; i.focus(); } },
      reason: () => { ui.reason = v; render(); },
      sendReport: () => { B.reportMsg(v, el.dataset.m, ui.reason); ui.reason = null; toast('Reported privately. The admins are on it.'); go('#/group/' + v); },
      accept: () => { B.accept(v); toast('Accepted. ' + u(B.deal(v).borrower).first + ' can see the pick-up details.'); },
      decline: () => { B.decline(v); },
      declineSay: () => { B.sendDM(B.deal(v).chat, el.dataset.t); B.decline(v); },
      pickup: () => { B.pickUp(v); toast('Condition record saved for both of you'); },
      confirm: () => { if ([...document.querySelectorAll('[data-chk]')].some(c => !c.checked)) { toast('Tick what you got, or tap “Something is different”'); return; } B.confirmCond(v); toast('Thanks, it’s on record'); go('#/chat/' + B.deal(v).chat); },
      ptype: () => { ui.text.p = $('#pText') ? $('#pText').value : ''; ui.ptype = v; render(); },
      sendProblem: () => { const d = B.deal(v); B.problem(v, ui.ptype, ($('#pText').value || '').trim()); ui.ptype = null; ui.text.p = ''; go('#/chat/' + d.chat); },
      to: () => { ui.text.to = v; render(); },
      sendTime: () => { const d = B.deal(v); B.moreTime(v, ui.text.to); toast('Asked ' + u(d.owner).first + ' privately'); go('#/chat/' + d.chat); },
      approveTime: () => { B.approveTime(v); },
      returned: () => { B.returned(v); toast('Returned. The loan is closed.'); },
      star: () => { ui.stars = Number(v); const n = $('#rNote') ? $('#rNote').value : ''; render(); if ($('#rNote')) $('#rNote').value = n; },
      sendRate: () => { const d = B.deal(v); B.rate(v, ui.stars, ($('#rNote').value || '').trim()); ui.stars = 0; toast('Thanks! It’s on their trust line.'); go('#/chat/' + d.chat); },
      ptab: () => { ui.profTab = v; render(); },
      dmUser: () => { const c = B.openDM(v, null); go('#/chat/' + c.id); },
      np: () => { syncNP(); const k = el.dataset.k; ui.np[k] = k === 'days' ? Number(v) : v; render(); },
      npPhoto: () => { syncNP(); ui.np.photo = !ui.np.photo; render(); },
      npCancel: () => { ui.np = null; go('#/'); },
      npBack: () => { syncNP(); ui.np.step--; render(); },
      npNext: () => {
        syncNP(); const f = ui.np;
        if (f.step === 2 && !f.title.trim()) { toast('Give it a short name'); return; }
        if (f.step === 2 && f.kind === 'offer' && !f.photo) { toast('Add a photo, so people know what it is'); return; }
        if (f.step === 3 && f.deal === 'sell' && !Number(f.price)) { toast('Add a price'); return; }
        if (f.step < 4) { f.step++; render(); $('#screen').scrollTop = 0; return; }
        if (!f.cids.length) { toast('Pick at least one community'); return; }
        const id = B.newPost({ kind: f.kind, deal: f.deal, title: f.title.trim(), desc: f.desc.trim(), cat: f.cat, days: f.deal === 'lend' ? f.days : 0, price: Number(f.price) || 0, cond: f.cond.trim(), big: f.big, badge: f.badge, cids: f.cids, art: Burrowed.catArt(f.cat), includes: f.kind === 'offer' ? [f.title.trim()] : [] });
        if (f.deal === 'swap') B.post(id).swapFor = f.swapFor;
        ui.np = null; go('#/posted/' + id);
      },
      badge: () => { B.giveBadge(v); toast('“Checked” badge added'); },
      warnUser: () => { const c = B.openDM(v, null); go('#/chat/' + c.id); setTimeout(() => { const i = $('#dText'); if (i) { i.value = 'Hi ' + u(v).first + ', a quick private word from the admins: '; i.focus(); } }, 50); },
      removePost: () => { if (confirm('Remove this post from Home? The member is told privately.')) { B.removePost(v); toast('Post removed. ' + u(B.post(v).by).first + ' was told privately.'); } },
      nudge: () => { const d = B.deal(v); B.nudge(v, 'Hi ' + u(d.borrower).first + ', just a friendly check: could you bring back ' + u(d.owner).first + '’s ' + B.post(d.postId).title.split(',')[0].toLowerCase() + ' when you can? Thanks!'); toast('Sent privately to ' + u(d.borrower).first); },
      warn: () => { B.warn(v, ($('[data-t="w' + v + '"]').value || '').trim()); toast('Sent privately and logged'); },
      other: () => { B.otherSide(v, el.dataset.u, ($('[data-t="o' + v + '"]').value || '').trim()); toast('Sent privately'); },
      pin: () => { B.pinReminder(v, ($('[data-t="g' + v + '"]').value || '').trim()); toast('Pinned in the group, no names'); },
      hide: () => { B.hideMsg(v); toast('Message hidden from the group'); },
      remove: () => { if (confirm('Remove this member from the community? This is logged.')) { B.removeMember(v); toast('Removed and logged'); } },
      close: () => { const r = B.report(v); B.closeCase(v); toast('Case closed. The reporter is told it’s handled.'); go('#/admin/' + r.cid); }
    };
    if (A[act]) { if (el.tagName === 'A' && act !== 'wantNew') e.preventDefault(); A[act](); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'q') { ui.q = e.target.value; feed(); }
    if (e.target.id === 'gText' || e.target.id === 'dText') grow(e.target);
    if (e.target.dataset && e.target.dataset.ep && ui.ep) ui.ep[e.target.dataset.ep] = e.target.value;
    if (e.target.dataset && e.target.dataset.t) ui.text[e.target.dataset.t] = e.target.value;
    if (e.target.dataset && e.target.dataset.act === 'limit') $('#limitV').textContent = e.target.value;
  });
  document.addEventListener('change', e => {
    if (e.target.dataset && e.target.dataset.act === 'limit') { B.setLimit(e.target.dataset.v, Number(e.target.value)); toast('Daily limit set to ' + e.target.value); }
    if (e.target.id === 'npBig') { syncNP(); render(); }
  });
  // the message box grows downwards as you type (up to 5 lines), like WhatsApp; Enter sends, Shift+Enter starts a new line
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && ui.mm) { ui.mm = null; drawMsgMenu(); return; }
    if (e.key !== 'Enter') return;
    if ((e.target.id === 'gText' || e.target.id === 'dText') && !e.shiftKey) { e.preventDefault(); const b = e.target.parentElement.querySelector('.send'); b && b.click(); }
    else if (e.target.classList && e.target.classList.contains('bub')) e.target.click();
  });
  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#/report')) ui.reason = null;
    ui.mm = null; drawMsgMenu(); ui.reply = null; ui.edit = null; ui.stk = false; ui.pinOpen = false; ui.ep = null;
    render();
  });
  B.subscribe(() => {
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA') && ae.value && ae.type !== 'range') return; // don't wipe typing
    render();
  });
  window.showSplash = function () {
    // the loading screen: the opening animation (about 4.5 s). It plays through; it can't be skipped.
    // With "reduce motion" on, it shows the still logo for a moment instead.
    const sp = $('#splash'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sp.innerHTML = '<div class="splash-art" aria-hidden="true">' + burrowArt(true) + '</div><div class="splash-word"></div><div class="splash-tag">Lend, swap and give between neighbours</div>';
    sp.classList.remove('hidden', 'out', 'play'); void sp.offsetWidth;
    let wait;
    if (still) { sp.querySelector('.splash-word').innerHTML = Burrowed.wordmark({ height: 66, color: '#fff', mole: 'hole' }); sp.querySelector('.splash-tag').style.opacity = 1; wait = 1400; }
    else {
      const run = Burrowed.intro(sp.querySelector('.splash-word'), { height: 66, color: '#fff' });
      sp.querySelector('.splash-tag').animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { delay: run.duration - 400, duration: 400, fill: 'both' });
      wait = run.duration + 900;
    }
    clearTimeout(window.showSplash.t);
    window.showSplash.t = setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.classList.add('hidden'), 500); }, wait);
  };
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.act === 'fkm') { ui.f.km = Number(e.target.value); refreshHome(); } });
  // once the header has scrolled up under the status bar, give the status bar its own cream background
  $('#screen').addEventListener('scroll', e => { const b = e.target.querySelector('.band'); $('#phone').classList.toggle('scrolled', !!b && e.target.scrollTop > b.offsetHeight - 48); });
  window.mountDemoBar();
  render();
  try { if (!sessionStorage.getItem('burrowed.intro')) { sessionStorage.setItem('burrowed.intro', '1'); window.showSplash(); } } catch (e) { window.showSplash(); }
})();
