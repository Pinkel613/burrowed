/* Burrowed medals: small 8-bit (pixel) medals, a ribbon and a round disc with a symbol.
   Burrowed.medal(id, size, locked) draws one; Burrowed.MEDALS lists them all;
   Burrowed.medalState(user) says which are earned and how far along the rest are.
   Some are earned by doing things (lending, ratings); others are given by an admin. */
(function () {
  // [outline, main, highlight, shade, symbol]
  const PAL = {
    bronze: ['#5A2D0C', '#C9772F', '#F0B27A', '#94511C', '#5A2D0C'],
    silver: ['#3B4357', '#AEB8CB', '#EEF2F8', '#7E899E', '#3B4357'],
    gold:   ['#6B4100', '#F2B705', '#FFE58A', '#C68A00', '#6B4100'],
    blue:   ['#141B5C', '#4F63D9', '#9FB0FF', '#2C3794', '#FFFFFF'],
    green:  ['#0F4527', '#3FA35F', '#9BDDAF', '#24713F', '#FFFFFF'],
    purple: ['#3A1670', '#8B5CF6', '#C9B2FF', '#6236C4', '#FFFFFF'],
    locked: ['#B9B0A0', '#E4DCCD', '#F1EBDF', '#D2C8B6', '#C9BFAE']
  };
  const RIBBON = ['..oooo....oooo..', '..oaao....obbo..', '...oaao..obbo...', '....oaaoobbo....', '.....oaabbo.....'];
  const SYM = {
    shovel: ['.....x', '....x.', '...x..', '.xxx..', 'xxx...', 'xx....'],
    heart:  ['xx..xx', 'xxxxxx', 'xxxxxx', '.xxxx.', '..xx..', '......'],
    swap:   ['...x..', 'xxxxx.', '...x..', '..x...', '.xxxxx', '..x...'],
    crown:  ['......', 'x.xx.x', 'xxxxxx', 'xxxxxx', '.xxxx.', '......'],
    star:   ['..xx..', '..xx..', 'xxxxxx', '.xxxx.', '.xxxx.', 'xx..xx'],
    check:  ['......', '.....x', '....xx', 'x..xx.', 'xxxx..', '.xx...'],
    plus:   ['..xx..', '..xx..', 'xxxxxx', 'xxxxxx', '..xx..', '..xx..'],
    house:  ['..xx..', '.xxxx.', 'xxxxxx', '.x..x.', '.x..x.', '.xxxx.']
  };
  const avg = u => u.ratings.length ? u.ratings.reduce((a, b) => a + b, 0) / u.ratings.length : 0;
  const MEDALS = [
    { id: 'first', name: 'First dig', how: 'Lend or borrow your first thing', pal: 'bronze', rib: ['#2C3794', '#F2B705'], sym: 'shovel', goal: 1, n: u => u.lent + u.borrowed, unit: 'loans' },
    { id: 'good', name: 'Good neighbour', how: 'Lend 3 things', pal: 'silver', rib: ['#2C3794', '#8A5A35'], sym: 'heart', goal: 3, n: u => u.lent, unit: 'lent' },
    { id: 'pro', name: 'Pro lender', how: 'Lend 10 things', pal: 'gold', rib: ['#2C3794', '#4F63D9'], sym: 'swap', goal: 10, n: u => u.lent, unit: 'lent' },
    { id: 'top', name: 'Top lender', how: 'Lend 20 things and keep 4.8 ★ or more', pal: 'gold', rib: ['#6236C4', '#C2410C'], sym: 'crown', goal: 20, n: u => u.lent, unit: 'lent', also: u => avg(u) >= 4.8 },
    { id: 'stars', name: 'Five-star friend', how: 'Get five 5 ★ ratings', pal: 'blue', rib: ['#F2B705', '#C2410C'], sym: 'star', goal: 5, n: u => u.ratings.filter(r => r === 5).length, unit: '5 ★ ratings' },
    { id: 'borrow', name: 'Careful borrower', how: 'Borrow 5 things and bring them back', pal: 'green', rib: ['#8A5A35', '#F2B705'], sym: 'check', goal: 5, n: u => u.borrowed, unit: 'borrowed' },
    { id: 'helpful', name: 'Helpful neighbour', how: 'Given by an admin for going out of your way', pal: 'green', rib: ['#C2410C', '#F2B705'], sym: 'plus', given: true },
    { id: 'founder', name: 'Founder', how: 'Start a community', pal: 'purple', rib: ['#F2B705', '#2C3794'], sym: 'house', given: true }
  ];

  function medal(id, size, locked) {
    const m = MEDALS.find(x => x.id === id || x.name === id); if (!m) return '';
    const p = PAL[locked ? 'locked' : m.pal], rib = locked ? ['#D9D0C0', '#CFC5B3'] : m.rib;
    const col = { o: p[0], g: p[1], h: p[2], d: p[3], x: p[4], a: rib[0], b: rib[1] };
    const g = [];
    for (let y = 0; y < 16; y++) {
      const row = [];
      for (let x = 0; x < 16; x++) {
        let c = '.';
        if (y < 5) c = RIBBON[y][x];
        else {
          const dx = x - 7.5, dy = y - 10, d = Math.hypot(dx, dy);
          if (d <= 5.6) c = d > 4.6 ? 'o' : dx + dy < -3.2 ? 'h' : dx + dy > 3.2 ? 'd' : 'g';
        }
        if (!locked && y >= 7 && y <= 12 && x >= 5 && x <= 10 && SYM[m.sym][y - 7][x - 5] === 'x') c = 'x';
        row.push(c);
      }
      g.push(row);
    }
    // one rect per run of same-coloured pixels in a row
    let rects = '';
    g.forEach((row, y) => {
      for (let x = 0; x < 16;) {
        const c = row[x]; let w = 1;
        while (x + w < 16 && row[x + w] === c) w++;
        if (c !== '.') rects += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + col[c] + '"/>';
        x += w;
      }
    });
    return '<svg class="pxmedal" width="' + size + '" height="' + size + '" viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="' + m.name + (locked ? ' (not earned yet)' : ' medal') + '">' + rects + '</svg>';
  }

  function medalState(u) {
    return MEDALS.map(m => {
      const have = u.badges.includes(m.name);
      const n = m.n ? Math.min(m.n(u), m.goal) : 0;
      const earned = have || (!m.given && n >= m.goal && (!m.also || m.also(u)));
      return Object.assign({}, m, { earned, n });
    });
  }

  window.Burrowed = Object.assign(window.Burrowed || {}, { medal, MEDALS, medalState });
})();
