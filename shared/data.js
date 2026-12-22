/* Burrowed: one shared data store for the community app.
   Saved in the browser (localStorage), so what one person does shows for everyone
   (switch who you are with the demo bar). The seed follows the demo story in docs/demo-stories.md. */
(function () {
  const KEY = 'burrowed.v4'; // v4: chat reactions and replies; v3: real photos for the drill and the e-bike; v2: John co-admins GS Parents, more loan history
  const listeners = [];
  let quiet = 0; // while > 0, save() waits (see actAs)

  /* ---------- seed ---------- */
  function seed() {
    return {
      today: '2026-12-14', // Monday
      minute: 9 * 60 + 20,
      me: 'aaron',
      seq: 200,
      users: {
        aaron:   { id: 'aaron', name: 'Aaron Levi', first: 'Aaron', area: 'Givat Shmuel', since: 'Dec 2026', lent: 0, borrowed: 0, ratings: [], badges: [], hue: '#2563EB' },
        melanie: { id: 'melanie', name: 'Melanie Ross', first: 'Melanie', area: 'Givat Shmuel', since: 'Mar 2022', lent: 23, borrowed: 6, ratings: [5, 5, 5, 4, 5, 5, 5, 5, 5, 4], badges: ['Top lender', 'Pro lender'], hue: '#C2410C' },
        john:    { id: 'john', name: 'John Carter', first: 'John', area: 'Givat Shmuel', since: 'May 2020', lent: 11, borrowed: 8, ratings: [5, 5, 4, 5, 5], badges: ['Founder'], hue: '#1E3A8A' },
        rachel:  { id: 'rachel', name: 'Rachel Stein', first: 'Rachel', area: 'Givat Shmuel', since: 'May 2020', lent: 15, borrowed: 3, ratings: [5, 5, 5, 5], badges: ['Pro lender'], hue: '#7C3AED' },
        yoni:    { id: 'yoni', name: 'Yoni Ben-David', first: 'Yoni', area: 'Givat Shmuel', since: 'Aug 2025', lent: 1, borrowed: 4, ratings: [4, 5, 3], badges: [], hue: '#0E7490' },
        david:   { id: 'david', name: 'David Klein', first: 'David', area: 'Givat Shmuel', since: 'Jun 2021', lent: 9, borrowed: 2, ratings: [5, 5, 5], badges: [], hue: '#4D7C0F' },
        sarah:   { id: 'sarah', name: 'Sarah Cohen', first: 'Sarah', area: 'Givat Shmuel', since: 'Feb 2023', lent: 5, borrowed: 7, ratings: [5, 4, 5], badges: [], hue: '#BE185D' },
        eli:     { id: 'eli', name: 'Eli Mizrahi', first: 'Eli', area: 'Givat Shmuel', since: 'Oct 2024', lent: 12, borrowed: 1, ratings: [5, 5, 4, 5], badges: ['Pro lender'], hue: '#B45309' },
        tamar:   { id: 'tamar', name: 'Tamar Gold', first: 'Tamar', area: 'Ramat Gan', since: 'Sep 2024', lent: 4, borrowed: 2, ratings: [5, 5], badges: [], hue: '#0F766E' }
      },
      communities: [
        { id: 'gs', name: 'Givat Shmuel Anglos', short: 'GS Anglos', area: 'Givat Shmuel', distance: '0.3 km', size: 487,
          about: 'Lend, swap, sell and give between English speakers in Givat Shmuel.',
          admins: ['john', 'rachel'], members: ['john', 'rachel', 'melanie', 'yoni', 'david', 'sarah', 'eli', 'tamar'],
          msgLimit: 5, keepDays: 7, pinned: 'Post items with + Post so they don’t get buried. Arrange deals in private chats.', color: '#2563EB', mark: 'GS' },
        { id: 'biu', name: 'Bar-Ilan Student Swap', short: 'BIU Swap', area: 'Ramat Gan · Bar-Ilan', distance: '1.2 km', size: 1240,
          about: 'Textbooks, desks and dorm stuff between students.', admins: ['tamar'], members: ['tamar', 'yoni'],
          msgLimit: 3, keepDays: 7, pinned: 'Textbooks first: tag the course number.', color: '#5B7FE8', mark: 'BI' },
        { id: 'gsp', name: 'Givat Shmuel Parents', short: 'GS Parents', area: 'Givat Shmuel', distance: '0.6 km', size: 312,
          about: 'Baby and kids’ things that are only needed for a while.', admins: ['sarah', 'john'], members: ['sarah', 'rachel', 'john', 'david', 'eli'],
          msgLimit: 5, keepDays: 7, pinned: 'Car seats: say the expiry date.', color: '#1E3A8A', mark: 'GP' },
        { id: 'rgo', name: 'Ramat Gan Olim Exchange', short: 'RG Olim', area: 'Ramat Gan', distance: '2.1 km', size: 655,
          about: 'For new immigrants setting up a home: furniture, tools, kitchen.', admins: ['david'], members: ['david'],
          msgLimit: 5, keepDays: 7, pinned: 'Welcome to Israel! Ask for what you need.', color: '#A7C4F5', mark: 'RG' }
      ],
      posts: [
        { id: 'p1', art: 'drill', photos: ['drill-1.jpeg', 'drill-2.jpeg', 'drill-3.jpeg'], by: 'melanie', cids: ['gs'], kind: 'offer', deal: 'lend', title: 'Cordless drill, GPT compact', cat: 'Tools',
          desc: 'Small and light. Good for curtain rods, shelves and flat-pack furniture. The bits are stored inside the head, so nothing gets lost.',
          days: 3, price: 0, emoji: '🛠️', tone: '#E6EEFC',
          cond: { text: 'Works well. The battery is weak: it lasts about 20 minutes per charge.', battery: 'weak' },
          includes: ['Drill (built-in battery)', 'USB charging cable', '6 bits, stored in the head', '1 drill bit', 'The original box'],
          tips: ['Make the hole first with the drill bit, then switch to a screw bit.', 'To change bits, turn the clear drum in the head.', 'Charge it with the USB cable the night before.'],
          big: false, badge: null, day: '2026-12-11', status: 'live' },
        { id: 'p2', art: 'bed', by: 'sarah', cids: ['gs'], kind: 'offer', deal: 'sell', title: 'IKEA Malm double bed frame', cat: 'Furniture',
          desc: 'White, 160 × 200, no mattress. Already taken apart, all screws in a bag. You collect.', days: 0, price: 250,
          emoji: '🛏️', tone: '#FFF1C9', cond: { text: 'Good. One small scratch on the headboard.', battery: null },
          includes: ['Frame', 'Slats', 'Screws and instructions'], tips: ['Needs two people to carry.'], big: true, badge: 'checked', day: '2026-12-12', status: 'live' },
        { id: 'p3', art: 'sewing', by: 'david', cids: ['gs'], kind: 'request', deal: 'lend', title: 'Sewing machine for a weekend', cat: 'Home',
          desc: 'Hemming curtains for my daughter’s flat. Happy to return it on Sunday.', days: 3, price: 0, emoji: '🧵', tone: '#E6EEFC',
          cond: null, includes: [], tips: [], big: false, badge: null, day: '2026-12-13', status: 'live' },
        { id: 'p4', art: 'tent', by: 'yoni', cids: ['gs', 'biu'], kind: 'offer', deal: 'swap', title: 'Camping tent for 4', cat: 'Outdoors',
          desc: 'Swap for a camping stove or a cool box. Used twice.', days: 0, price: 0, emoji: '⛺', tone: '#E6F5EC',
          cond: { text: 'Like new. Packed dry.', battery: null }, includes: ['Tent', 'Fly sheet', '8 pegs', 'Bag'], tips: ['Dry it fully before packing.'],
          big: false, badge: null, day: '2026-12-10', status: 'live' },
        { id: 'p5', art: 'lamp', by: 'rachel', cids: ['gs'], kind: 'offer', deal: 'give', title: 'Desk lamp, warm light', cat: 'Home',
          desc: 'Free to a good home. Pick up from Katznelson St.', days: 0, price: 0, emoji: '💡', tone: '#FFF1C9',
          cond: { text: 'Works, bulb included.', battery: null }, includes: ['Lamp', 'Bulb'], tips: [], big: false, badge: null, day: '2026-12-13', status: 'live' },
        { id: 'p6', art: 'ladder', by: 'eli', cids: ['gs'], kind: 'offer', deal: 'lend', title: 'Step ladder, 6 steps', cat: 'Tools',
          desc: 'Aluminium, 1.8 m. Fits in a small car.', days: 4, price: 0, emoji: '🪜', tone: '#E6EEFC',
          cond: { text: 'Good. Feet pads replaced in October.', battery: null }, includes: ['Ladder'], tips: ['Open it until both braces click.'],
          big: false, badge: null, day: '2026-12-08', status: 'live' },
        { id: 'p7', art: 'carseat', by: 'sarah', cids: ['gs', 'gsp'], kind: 'request', deal: 'lend', title: 'Toddler car seat for the weekend', cat: 'Kids',
          desc: 'Grandparents visiting. Thu to Sun. For a 2 year old.', days: 4, price: 0, emoji: '🚗', tone: '#FFF1C9',
          cond: null, includes: [], tips: [], big: false, badge: null, day: '2026-12-14', status: 'live' },
        { id: 'p8', art: 'fan', by: 'eli', cids: ['gs'], kind: 'offer', deal: 'sell', title: 'Standing fan, 3 speeds', cat: 'Home',
          desc: 'Quiet. Moving to a place with air conditioning.', days: 0, price: 60, emoji: '🌀', tone: '#E6EEFC',
          cond: { text: 'Works well.', battery: null }, includes: ['Fan', 'Remote'], tips: [], big: false, badge: null, day: '2026-12-09', status: 'live' },
        { id: 'p9', art: 'washer', by: 'john', cids: ['gs'], kind: 'offer', deal: 'lend', title: 'Pressure washer, Kärcher K2', cat: 'Tools',
          desc: 'For balconies and bikes. Lend for a weekend.', days: 2, price: 0, emoji: '🚿', tone: '#E6EEFC',
          cond: { text: 'Good. Hose checked for leaks.', battery: null }, includes: ['Washer', '6 m hose', 'Spray gun'], tips: ['Never point it at people or pets.'],
          big: true, badge: 'checked', day: '2026-12-05', status: 'live' },
        { id: 'p10', art: 'bike', photos: ['ebike.png'], by: 'eli', cids: ['gs'], kind: 'offer', deal: 'sell', title: 'Folding electric bike, 14"', cat: 'Outdoors',
          desc: 'Folds to fit in a car boot. Has a passenger seat. Battery holds 40 km. Selling because I got a new one.', days: 0, price: 1900, emoji: '🚲', tone: '#E6F5EC',
          cond: { text: 'Good. New brake pads.', battery: 'good' }, includes: ['Bike', 'Charger', 'Lock'], tips: [], big: true, badge: 'requested', day: '2026-12-14', status: 'live' },
        { id: 'p11', art: 'book', by: 'tamar', cids: ['biu'], kind: 'offer', deal: 'give', title: 'Intro to Psychology textbook', cat: 'Books',
          desc: 'Course 61-101. Some highlighting.', days: 0, price: 0, emoji: '📘', tone: '#E6EEFC',
          cond: { text: 'Fine.', battery: null }, includes: ['Book'], tips: [], big: false, badge: null, day: '2026-12-12', status: 'live' },
        { id: 'p12', art: 'carseat', by: 'rachel', cids: ['gsp'], kind: 'offer', deal: 'sell', title: 'Bugaboo Fox stroller, grey', cat: 'Kids',
          desc: 'Two years old, from birth to 4 years. Bassinet and seat both included. Smoke-free home.', days: 0, price: 1400, emoji: '👶', tone: '#FFF1C9',
          cond: { text: 'Very good. Light wear on the handlebar foam.', battery: null }, includes: ['Frame', 'Bassinet', 'Seat', 'Rain cover'],
          tips: ['Folds in one piece with the seat on.'], big: true, badge: 'requested', day: '2026-12-13', status: 'live' },
        { id: 'p13', art: 'chairs', by: 'david', cids: ['gs'], kind: 'offer', deal: 'lend', title: 'Folding camping chairs (pair)', cat: 'Outdoors',
          desc: 'Two light chairs with cup holders. Good for the beach or a picnic.', days: 5, price: 0, emoji: '🪑', tone: '#E6F5EC',
          cond: { text: 'Good. One strap is a bit faded.', battery: null }, includes: ['2 chairs', 'Carry bags'], tips: [],
          big: false, badge: null, day: '2026-12-06', status: 'live' }
      ],
      deals: [
        // history, so trust lines and the admin overdue list have something real in them
        { id: 'd0', postId: 'p6', owner: 'eli', borrower: 'yoni', status: 'out', pickup: '2026-12-08', due: '2026-12-12', chat: 'dm0',
          cond: { text: 'Good. Feet pads replaced in October.', battery: null, photos: 2, by: 'eli', on: '2026-12-08', items: ['Ladder'] },
          confirmed: true, reminded: { d1: 1, d0: 1, late: 1 }, overdueSeen: false, problem: null, rated: {} },
        { id: 'dh1', postId: 'p1', owner: 'melanie', borrower: 'eli', status: 'returned', pickup: '2026-12-04', due: '2026-12-07', returnedOn: '2026-12-07', chat: 'dmh1',
          cond: { text: 'Works well. The battery is weak: it lasts about 20 minutes per charge.', battery: 'weak', photos: 3, by: 'melanie', on: '2026-12-04', items: ['Drill (built-in battery)', 'USB charging cable', '6 bits, stored in the head', '1 drill bit', 'The original box'] },
          confirmed: true, reminded: { d1: 1, d0: 1 }, problem: null, rated: { eli: 5, melanie: 5 } },
        { id: 'dh2', postId: 'p9', owner: 'john', borrower: 'david', status: 'returned', pickup: '2026-12-05', due: '2026-12-07', returnedOn: '2026-12-07', chat: 'dmh2',
          cond: { text: 'Good. Hose checked for leaks.', battery: null, photos: 3, by: 'john', on: '2026-12-05', items: ['Washer', '6 m hose', 'Spray gun'] },
          confirmed: true, reminded: { d1: 1, d0: 1 }, problem: null, rated: { david: 5, john: 5 } },
        { id: 'dh3', postId: 'p13', owner: 'david', borrower: 'sarah', status: 'out', pickup: '2026-12-12', due: '2026-12-17', chat: 'dmh3',
          cond: { text: 'Good. One strap is a bit faded.', battery: null, photos: 2, by: 'david', on: '2026-12-12', items: ['2 chairs', 'Carry bags'] },
          confirmed: true, reminded: {}, problem: null, rated: {} }
      ],
      chats: [
        { id: 'g-gs', type: 'group', cid: 'gs', read: { aaron: 0, john: 3, melanie: 6, rachel: 6 }, msgs: [
          { id: 'm1', from: 'john', day: '2026-12-12', time: '10:02', text: 'Reminder: post things with + Post so they stay findable. Chat about deals in private.' },
          { id: 'm2', from: 'eli', day: '2026-12-12', time: '18:40', text: 'Thanks Melanie for the drill last week, shelves are up!', reacts: { melanie: 'love', john: 'happy', rachel: 'joy' } },
          { id: 'm3', from: 'melanie', day: '2026-12-12', time: '18:44', text: 'Any time 🙂', replyTo: 'm2' },
          { id: 'm4', from: 'sarah', day: '2026-12-13', time: '20:15', text: 'Does anyone have a toddler car seat to lend Thu–Sun? Posted it too.' },
          { id: 'm5', from: 'yoni', day: '2026-12-14', time: '08:12', text: 'SELLING: 40 empty drink cans, ₪0.30 each, perfect condition, barely used 😂 (deposit not included)' },
          { id: 'm6', from: 'david', day: '2026-12-14', time: '08:20', text: 'Is this a joke? Some of us use this group for real things.' },
          { id: 'm7', from: 'tamar', day: '2026-12-14', time: '08:31', text: 'Honestly not funny. My parents collect cans to get by.' }
        ] },
        { id: 'g-biu', type: 'group', cid: 'biu', read: {}, msgs: [
          { id: 'm20', from: 'tamar', day: '2026-12-13', time: '12:00', text: 'Exam season: lots of textbooks being given away, check Home.' }
        ] },
        { id: 'g-gsp', type: 'group', cid: 'gsp', read: {}, msgs: [
          { id: 'm30', from: 'sarah', day: '2026-12-13', time: '09:10', text: 'Winter coats swap this Friday at the park, 10:00.' },
          { id: 'm31', from: 'eli', day: '2026-12-13', time: '18:52', text: '🔥 Make ₪3000 a week from home!! Message me for the link, only 5 places left 🔥' },
          { id: 'm32', from: 'rachel', day: '2026-12-13', time: '19:01', text: 'Eli, is that really you? Looks like your account was hacked.' }
        ] },
        { id: 'g-rgo', type: 'group', cid: 'rgo', read: {}, msgs: [
          { id: 'm40', from: 'david', day: '2026-12-11', time: '16:30', text: 'Welcome to everyone who arrived this month!' }
        ] },
        { id: 'dm0', type: 'dm', members: ['eli', 'yoni'], deal: 'd0', read: { eli: 5, yoni: 4 }, msgs: [
          { id: 'm50', from: 'system', day: '2026-12-08', time: '17:00', text: 'Picked up. Condition record saved: both of you can see it.' },
          { id: 'm51', from: 'system', day: '2026-12-11', time: '09:00', text: 'Reminder sent to Yoni: return the ladder tomorrow.' },
          { id: 'm52', from: 'system', day: '2026-12-12', time: '09:00', text: 'Reminder sent to Yoni: the ladder is due today.' },
          { id: 'm53', from: 'system', day: '2026-12-13', time: '09:00', text: 'Private nudge sent to Yoni. Nothing was posted in the group.' },
          { id: 'm54', from: 'yoni', day: '2026-12-13', time: '21:12', text: 'Sorry Eli! Bringing it back tomorrow evening.' }
        ] },
        { id: 'dmh1', type: 'dm', members: ['melanie', 'eli'], deal: 'dh1', read: { melanie: 4, eli: 4 }, msgs: [
          { id: 'm70', from: 'system', day: '2026-12-03', time: '20:10', text: 'Eli asked to borrow the cordless drill, Fri 4 Dec to Mon 7 Dec.' },
          { id: 'm71', from: 'system', day: '2026-12-04', time: '17:30', text: 'Picked up. Condition record saved with 3 photos: both of you can see it.' },
          { id: 'm72', from: 'system', day: '2026-12-07', time: '19:05', text: 'Returned, on time. You can now rate each other.' },
          { id: 'm73', from: 'system', day: '2026-12-07', time: '19:20', text: 'Eli rated Melanie ★★★★★. Melanie rated Eli ★★★★★.' }
        ] },
        { id: 'dmh2', type: 'dm', members: ['john', 'david'], deal: 'dh2', read: { john: 3, david: 3 }, msgs: [
          { id: 'm74', from: 'system', day: '2026-12-04', time: '21:40', text: 'David asked to borrow the pressure washer, Sat 5 Dec to Mon 7 Dec.' },
          { id: 'm75', from: 'system', day: '2026-12-05', time: '10:15', text: 'Picked up. Condition record saved with 3 photos: both of you can see it.' },
          { id: 'm76', from: 'system', day: '2026-12-07', time: '18:00', text: 'Returned, on time. You can now rate each other.' }
        ] },
        { id: 'dmh3', type: 'dm', members: ['david', 'sarah'], deal: 'dh3', read: { david: 2, sarah: 2 }, msgs: [
          { id: 'm77', from: 'system', day: '2026-12-11', time: '08:30', text: 'Sarah asked to borrow the folding camping chairs, Sat 12 Dec to Thu 17 Dec.' },
          { id: 'm78', from: 'system', day: '2026-12-12', time: '11:00', text: 'Picked up. Condition record saved with 2 photos: both of you can see it.' }
        ] },
        { id: 'dm1', type: 'dm', members: ['john', 'rachel'], read: { john: 2, rachel: 2 }, msgs: [
          { id: 'm60', from: 'rachel', day: '2026-12-13', time: '22:05', text: 'I’m away Tue–Thu, can you cover the admin inbox?' },
          { id: 'm61', from: 'john', day: '2026-12-13', time: '22:09', text: 'Sure, no problem.' }
        ] }
      ],
      reports: [
        { id: 'r1', cid: 'gsp', msgId: 'm31', about: 'eli', text: '🔥 Make ₪3000 a week from home!! Message me for the link, only 5 places left 🔥',
          by: ['rachel', 'sarah'], reason: 'Spam or scam', day: '2026-12-13', time: '19:03', status: 'open', steps: {}, log: [] }
      ],
      log: []
    };
  }

  /* ---------- persistence ---------- */
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); return; } } catch (e) { /* blocked */ }
    S = seed();
  }
  function save() {
    if (quiet) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    listeners.forEach(f => f());
  }
  load();
  window.addEventListener('storage', e => { if (e.key === KEY) { load(); listeners.forEach(f => f()); } });

  /* ---------- dates ---------- */
  const D = {
    parse: s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); },
    iso: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
    add: (s, n) => { const d = D.parse(s); d.setDate(d.getDate() + n); return D.iso(d); },
    diff: (a, b) => Math.round((D.parse(a) - D.parse(b)) / 86400000),
    short: s => D.parse(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
    dm: s => D.parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    wd: s => D.parse(s).toLocaleDateString('en-GB', { weekday: 'short' }),
    rel: s => { const n = D.diff(S.today, s); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? D.wd(s) : D.dm(s); }
  };
  function now() { S.minute += 3; const h = Math.floor(S.minute / 60) % 24, m = S.minute % 60; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }

  /* ---------- queries ---------- */
  const B = {
    D, get state() { return S; }, subscribe(f) { listeners.push(f); },
    reset() { S = seed(); save(); },
    me() { return S.users[S.me]; },
    user(id) { return S.users[id]; },
    community(id) { return S.communities.find(c => c.id === id); },
    post(id) { return S.posts.find(p => p.id === id); },
    deal(id) { return S.deals.find(d => d.id === id); },
    chat(id) { return S.chats.find(c => c.id === id); },
    report(id) { return S.reports.find(r => r.id === id); },
    groupOf(cid) { return S.chats.find(c => c.type === 'group' && c.cid === cid); },
    myCommunities(uid) { uid = uid || S.me; return S.communities.filter(c => c.members.includes(uid)); },
    isAdmin(cid, uid) { const c = B.community(cid); return !!c && c.admins.includes(uid || S.me); },
    adminOf(uid) { uid = uid || S.me; return S.communities.filter(c => c.admins.includes(uid)); },
    suggestions() { return S.communities.filter(c => !c.members.includes(S.me)); },
    rating(uid) { const r = S.users[uid].ratings; return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; },
    trust(uid) {
      const u = S.users[uid], r = B.rating(uid);
      return { since: u.since, loans: u.lent + u.borrowed, stars: r ? r.toFixed(1) : null, isNew: !r && u.lent + u.borrowed === 0 };
    },
    feed(opts) {
      opts = opts || {};
      const mine = B.myCommunities().map(c => c.id);
      const pool = mine.length ? S.posts.filter(p => p.cids.some(c => mine.includes(c))) : S.posts.filter(p => p.cids.includes('gs') || p.cids.includes('gsp'));
      return pool.filter(p => p.status === 'live').sort((a, b) => D.diff(b.day, a.day) || (b.id > a.id ? 1 : -1));
    },
    myChats() {
      const mine = B.myCommunities().map(c => c.id);
      return S.chats.filter(c => (c.type === 'group' && mine.includes(c.cid)) || (c.type === 'dm' && c.members.includes(S.me)))
        .sort((a, b) => { const la = a.msgs[a.msgs.length - 1], lb = b.msgs[b.msgs.length - 1]; return (lb ? lb.day + lb.time : '') > (la ? la.day + la.time : '') ? 1 : -1; });
    },
    unread(chat, uid) { uid = uid || S.me; return Math.max(0, chat.msgs.length - ((chat.read || {})[uid] || 0)); },
    totalUnread() { return B.myChats().reduce((n, c) => n + B.unread(c), 0); },
    dmWith(other, dealId) {
      return S.chats.find(c => c.type === 'dm' && c.members.includes(S.me) && c.members.includes(other) && (!dealId || c.deal === dealId));
    },
    dealsOf(uid) { uid = uid || S.me; return S.deals.filter(d => d.owner === uid || d.borrower === uid); },
    isOverdue(d) { return d.status === 'out' && D.diff(S.today, d.due) > 0; },
    daysLate(d) { return Math.max(0, D.diff(S.today, d.due)); },
    sentToday(cid, uid) { const g = B.groupOf(cid); return g.msgs.filter(m => m.from === (uid || S.me) && m.day === S.today).length; },
    adminInbox(cid) {
      const c = B.community(cid);
      const reports = S.reports.filter(r => r.cid === cid && r.status !== 'closed');
      const overdue = S.deals.filter(d => B.isOverdue(d) && c.members.includes(d.owner));
      const badges = S.posts.filter(p => p.cids.includes(cid) && p.badge === 'requested');
      return { reports, overdue, badges, count: reports.length + badges.length };
    },

    /* ---------- actions ---------- */
    setMe(uid) { S.me = uid; save(); },
    markRead(chatId) { const c = B.chat(chatId); if (!c) return; c.read = c.read || {}; if (c.read[S.me] !== c.msgs.length) { c.read[S.me] = c.msgs.length; save(); } },
    push(chat, from, text, extra) {
      const m = Object.assign({ id: 'm' + (++S.seq), from, day: S.today, time: now(), text }, extra || {});
      chat.msgs.push(m);
      if (from !== 'system') { chat.read = chat.read || {}; chat.read[from] = chat.msgs.length; }
      return m;
    },
    join(cid) {
      const c = B.community(cid); if (!c.members.includes(S.me)) c.members.push(S.me);
      const g = B.groupOf(cid);
      B.push(g, 'system', B.me().first + ' joined the community.');
      g.read = g.read || {}; g.read[S.me] = Math.max(0, g.msgs.length - 5); // the last few messages show as new
      save();
    },
    createCommunity(name, area) {
      const id = 'c' + (++S.seq);
      S.communities.push({ id, name, short: name, area, distance: '0 km', size: 1, about: 'A new community.', admins: [S.me], members: [S.me], msgLimit: 5, keepDays: 7, pinned: 'Welcome! Say what this group is for.', color: '#2563EB', mark: name.slice(0, 2).toUpperCase() });
      S.chats.push({ id: 'g-' + id, type: 'group', cid: id, read: {}, msgs: [] });
      B.push(B.groupOf(id), 'system', B.me().first + ' created the community.');
      if (!B.me().badges.includes('Founder')) B.me().badges.push('Founder');
      save(); return id;
    },
    sendGroup(cid, text, extra) {
      const c = B.community(cid);
      if (!B.isAdmin(cid) && B.sentToday(cid) >= c.msgLimit) return false;
      B.push(B.groupOf(cid), S.me, text, extra); save(); return true;
    },
    sendDM(chatId, text, extra) { B.push(B.chat(chatId), S.me, text, extra); save(); },
    // WhatsApp-style message actions: react (one reaction each, tap again to take it back), edit and delete your own
    msgOf(chatId, mid) { const c = B.chat(chatId); return c ? c.msgs.find(m => m.id === mid) : null; },
    react(chatId, mid, r) { const m = B.msgOf(chatId, mid); if (!m) return; m.reacts = m.reacts || {}; if (m.reacts[S.me] === r) delete m.reacts[S.me]; else m.reacts[S.me] = r; save(); },
    editMsg(chatId, mid, text) { const m = B.msgOf(chatId, mid); if (!m || m.from !== S.me || !text) return; m.text = text; m.edited = true; save(); },
    deleteMsg(chatId, mid) { const m = B.msgOf(chatId, mid); if (!m || m.from !== S.me) return; m.deleted = true; m.text = ''; delete m.reacts; delete m.sticker; save(); },
    updateMe(f) { const u = S.users[S.me]; Object.assign(u, f); u.first = u.name.trim().split(/\s+/)[0]; save(); },
    openDM(other, dealId) {
      let c = B.dmWith(other, dealId);
      if (!c) { c = { id: 'dm' + (++S.seq), type: 'dm', members: [S.me, other], deal: dealId || null, read: {}, msgs: [] }; S.chats.push(c); }
      return c;
    },
    request(postId, pickup, due, note) {
      const p = B.post(postId);
      const d = { id: 'd' + (++S.seq), postId, owner: p.by, borrower: S.me, status: 'requested', pickup, due, chat: null,
        cond: null, confirmed: false, reminded: {}, problem: null, rated: {}, extension: null };
      const c = B.openDM(p.by, d.id); d.chat = c.id; c.deal = d.id;
      S.deals.push(d);
      B.push(c, 'system', B.me().first + ' asked to borrow the ' + p.title.split(',')[0].toLowerCase() + ', ' + D.short(pickup) + ' to ' + D.short(due) + '.');
      if (note) B.push(c, S.me, note);
      save(); return d;
    },
    ask(postId, text) { const p = B.post(postId); const c = B.openDM(p.by, null); B.push(c, S.me, text); save(); return c; },
    accept(dealId) {
      const d = B.deal(dealId), c = B.chat(d.chat), p = B.post(d.postId);
      d.status = 'agreed';
      B.push(c, 'system', 'Agreed. Pick-up ' + D.short(d.pickup) + '. The condition record opens at pick-up.');
      B.push(c, d.owner, 'Hi ' + S.users[d.borrower].first + '! It’s yours ' + D.wd(d.pickup) + ' to ' + D.wd(d.due) + '. I’m at Katznelson 14, 2nd floor. Come any time after 17:00.');
      save();
    },
    decline(dealId) { const d = B.deal(dealId); d.status = 'declined'; B.push(B.chat(d.chat), 'system', 'Not this time. The request was closed.'); save(); },
    pickUp(dealId) {
      const d = B.deal(dealId), p = B.post(d.postId), c = B.chat(d.chat);
      d.status = 'out';
      d.cond = { text: p.cond ? p.cond.text : 'As described.', battery: p.cond ? p.cond.battery : null, photos: 3, by: d.owner, on: S.today, items: p.includes.length ? p.includes.slice() : [p.title] };
      B.push(c, 'system', 'Picked up. Condition record saved with 3 photos: both of you can see it.', { card: 'cond' });
      save();
    },
    confirmCond(dealId) { const d = B.deal(dealId); d.confirmed = true; B.push(B.chat(d.chat), 'system', S.users[d.borrower].first + ' checked the record: it matches.'); save(); },
    problem(dealId, type, text) {
      const d = B.deal(dealId), c = B.chat(d.chat);
      d.problem = { type, text, day: S.today };
      B.push(c, S.me, type + (text ? ': ' + text : ''));
      const batteryIssue = /batter|charge|power|died/i.test(type + ' ' + text);
      if (batteryIssue && d.cond && d.cond.battery === 'weak') {
        B.push(c, 'system', 'Checked against the condition record: at pick-up the battery was already noted as weak (“' + d.cond.text + '”). This isn’t on ' + S.users[d.borrower].first + '.', { card: 'record-check' });
      } else {
        B.push(c, 'system', 'Sent privately to ' + S.users[d.owner].first + '. The condition record is attached, so nobody has to guess.');
      }
      save();
    },
    moreTime(dealId, to) { const d = B.deal(dealId); d.extension = { to, status: 'pending' }; B.push(B.chat(d.chat), S.me, 'Could I keep it until ' + D.short(to) + '?'); save(); },
    approveTime(dealId) { const d = B.deal(dealId); d.due = d.extension.to; d.extension.status = 'approved'; d.reminded = {}; B.push(B.chat(d.chat), 'system', 'More time agreed. New return date: ' + D.short(d.due) + '.'); save(); },
    returned(dealId) {
      const d = B.deal(dealId), c = B.chat(d.chat), late = B.daysLate(d);
      d.status = 'returned'; d.returnedOn = S.today;
      S.users[d.owner].lent++; S.users[d.borrower].borrowed++;
      B.push(c, 'system', 'Returned' + (late ? ', ' + late + (late === 1 ? ' day' : ' days') + ' late. No penalty, nothing public.' : ', on time.') + ' You can now rate each other.', { card: 'rate' });
      save();
    },
    rate(dealId, stars, note) {
      const d = B.deal(dealId), other = d.owner === S.me ? d.borrower : d.owner;
      d.rated[S.me] = stars; S.users[other].ratings.push(stars);
      B.push(B.chat(d.chat), 'system', B.me().first + ' rated ' + S.users[other].first + ' ' + '★'.repeat(stars) + (note ? ': “' + note + '”' : '') + '.');
      save();
    },
    newPost(f) {
      const id = 'p' + (++S.seq);
      S.posts.unshift({ id, by: S.me, cids: f.cids, kind: f.kind, deal: f.deal, title: f.title, cat: f.cat, desc: f.desc, days: f.days || 0, price: f.price || 0,
        emoji: f.emoji || '📦', art: f.art || null, tone: '#E6EEFC', cond: f.kind === 'offer' ? { text: f.cond || 'As described.', battery: null } : null,
        includes: f.includes || [], tips: [], big: !!f.big, badge: f.big && f.badge ? 'requested' : null, day: S.today, status: 'live' });
      save(); return id;
    },
    markTaken(postId) { B.post(postId).status = 'taken'; save(); },

    /* reports and admin */
    reportMsg(cid, msgId, reason) {
      const g = B.groupOf(cid), m = g.msgs.find(x => x.id === msgId);
      let r = S.reports.find(x => x.msgId === msgId && x.status !== 'closed');
      if (r) { if (!r.by.includes(S.me)) r.by.push(S.me); }
      else { r = { id: 'r' + (++S.seq), cid, msgId, about: m.from, text: m.text, by: [S.me], reason, day: S.today, time: now(), status: 'open', steps: {}, log: [] }; S.reports.push(r); }
      save(); return r;
    },
    caseLog(r, text) { r.log.push({ day: S.today, time: now(), by: S.me, text }); },
    warn(reportId, text) {
      const r = B.report(reportId), c = B.openDM(r.about, null);
      B.push(c, S.me, text); r.steps.warned = true; r.status = 'in progress';
      B.caseLog(r, 'Private warning sent to ' + S.users[r.about].first + '. Logged as warning 1.'); save();
    },
    otherSide(reportId, uid, text) {
      const r = B.report(reportId), c = B.openDM(uid, null);
      B.push(c, S.me, text); r.steps.otherSide = true; B.caseLog(r, 'Talked to ' + S.users[uid].first + ' privately.'); save();
    },
    pinReminder(reportId, text) {
      const r = B.report(reportId), com = B.community(r.cid);
      com.pinned = text; B.push(B.groupOf(r.cid), 'system', 'Pinned by the admins: ' + text, { pin: true });
      r.steps.reminded = true; B.caseLog(r, 'Group reminder pinned for 7 days. No names.'); save();
    },
    hideMsg(reportId) {
      const r = B.report(reportId), g = B.groupOf(r.cid), m = g.msgs.find(x => x.id === r.msgId);
      if (m) { m.hidden = true; } r.steps.hidden = true; B.caseLog(r, 'Message hidden from the group.'); save();
    },
    removeMember(reportId) {
      const r = B.report(reportId); if (!r.steps.warned) return false;
      const c = B.community(r.cid); c.members = c.members.filter(x => x !== r.about);
      r.steps.removed = true; B.caseLog(r, S.users[r.about].first + ' removed after a logged warning.'); save(); return true;
    },
    closeCase(reportId) {
      const r = B.report(reportId); r.status = 'closed'; B.caseLog(r, 'Case closed.');
      r.by.forEach(u => { const c = B.openDM(u, null); B.push(c, 'system', 'Your report in ' + B.community(r.cid).short + ' was handled by the admins. Thanks for telling us privately.'); });
      save();
    },
    giveBadge(postId) { B.post(postId).badge = 'checked'; save(); },
    removePost(postId) {
      const p = B.post(postId); p.status = 'removed';
      const c = B.openDM(p.by, null); B.push(c, 'system', 'An admin removed your post “' + p.title + '” from Home. Ask them in this chat if you’re not sure why.');
      save();
    },
    setLimit(cid, n) { B.community(cid).msgLimit = n; save(); },

    /* ---------- for the desktop console ---------- */
    // Run actions as one person (the console is always John) without changing who "me" is
    // in the phone app open in another tab: S.me is swapped back before anything is saved.
    actAs(uid, fn) {
      const prev = S.me; quiet++; S.me = uid;
      try { return fn(); } finally { S.me = prev; quiet--; save(); }
    },
    communityOfDeal(d) { return B.post(d.postId).cids; },
    warningsOf(uid, cids) { return S.reports.filter(r => r.about === uid && r.steps.warned && (!cids || cids.includes(r.cid))).length; },
    lastActive(uid) {
      let last = null;
      S.chats.forEach(c => c.msgs.forEach(m => { if (m.from === uid && (!last || m.day + m.time > last.day + last.time)) last = m; }));
      return last ? last.day : null;
    },
    giveUserBadge(uid, badge) { const u = S.users[uid]; if (!u.badges.includes(badge)) u.badges.push(badge); save(); },
    privateWord(uid, text) { B.push(B.openDM(uid, null), S.me, text); save(); },
    removeFromCommunity(cid, uid) { const c = B.community(cid); c.members = c.members.filter(x => x !== uid); c.admins = c.admins.filter(x => x !== uid); save(); },
    updateCommunity(cid, patch) { Object.assign(B.community(cid), patch); save(); },
    addAdmin(cid, uid) { const c = B.community(cid); if (!c.admins.includes(uid)) c.admins.push(uid); save(); },
    nudge(dealId, text) { const d = B.deal(dealId), c = B.openDM(d.borrower, null); B.push(c, S.me, text); d.adminNudged = true; save(); },

    /* ---------- demo clock ---------- */
    advanceTo(day) {
      S.today = day; S.minute = 9 * 60;
      S.deals.forEach(d => {
        if (d.status !== 'out') return;
        const c = B.chat(d.chat), left = D.diff(d.due, S.today), who = S.users[d.borrower].first, what = B.post(d.postId).title.split(',')[0].toLowerCase();
        if (left === 1 && !d.reminded.d1) { d.reminded.d1 = 1; B.push(c, 'system', 'Reminder sent to ' + who + ': return the ' + what + ' tomorrow.', { card: 'reminder' }); }
        if (left === 0 && !d.reminded.d0) { d.reminded.d0 = 1; B.push(c, 'system', 'Reminder sent to ' + who + ': the ' + what + ' is due today.', { card: 'reminder' }); }
        if (left < 0 && !d.reminded.late) { d.reminded.late = 1; B.push(c, 'system', 'Private nudge sent to ' + who + ': the ' + what + ' was due ' + D.wd(d.due) + '. Nothing was posted in the group.', { card: 'nudge' }); }
      });
      save();
    },
    nextDay() { B.advanceTo(D.add(S.today, 1)); },
    activeDeal() { return S.deals.filter(d => d.status === 'out' && (d.borrower === 'aaron')).pop() || S.deals.filter(d => d.status === 'out').pop(); }
  };

  B.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.B = B;
})();
