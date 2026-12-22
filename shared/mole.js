/* The Burrowed mole: a cute orange chibi mole.
   Burrowed.mole({ size, pose, mood, emote, color, still, look, label })
   label: what a screen reader says; without one the mole is decorative and skipped
   pose:  'hello' (waves) · 'stand' · 'peek' (head over an edge) · 'hole' (popping out of a hole)
          'dig' · 'carry' · 'admin' (hard hat) · 'sleep' · 'cheer'
   mood:  'happy' · 'joy' (^ ^) · 'wink' · 'love' (heart eyes) · 'wow' · 'sad' · 'sleepy'   (each pose has its own default)
   emote: a little bubble that floats up: 'heart' · 'sparkle' · '!' · '?' · 'zz' · 'note'
   Movement is slow and eased, and the whole body moves as one piece (breathing and a gentle sway),
   so nothing jitters. Respects "reduce motion"; still: true turns movement off. */
(function () {
  let n = 0;
  const C = {
    body: '#FB8A3C', bodyDark: '#EE7022', line: '#DE6E26', belly: '#FFF1D6', nose: '#FF6F91', noseHi: '#FFC2D1',
    paw: '#FFD0D8', eye: '#2B1B12', cheek: '#FF8FA8', hat: '#FFD166', hatHi: '#FFF1C9', heart: '#FF4D7A', tear: '#7FB3FF'
  };
  /* two looks for the outline and the hands:
     bold: the first version (a darker, thicker outline and big chunky hands)
     soft: a thinner, lighter outline and smaller, neater hands
     Burrowed.setLook('bold' | 'soft') sets it for the whole app; { look } on one drawing overrides it. */
  const LOOKS = {
    bold: { k: 1, line: '#C9560C', paw: [12.5, 8.5], claw: [[-7.5, -2.5, 2.5, 7.5], 7, 3, 4.2, 1.8], shine: [3, 2.5, 4, 2], arm: [14, 9] },
    soft: { k: .62, line: '#DE6E26', paw: [9, 6.2], claw: [[-5.4, -1.8, 1.8, 5.4], 5.2, 1.9, 2.6, 1.6], shine: [2.2, 1.8, 2.8, 1.4], arm: [10.6, 8] }
  };
  let base = 'bold', K = LOOKS[base];
  C.line = K.line;
  function withLook(look, fn) {
    if (!look || !LOOKS[look] || LOOKS[look] === K) return fn();
    const pk = K, pl = C.line; K = LOOKS[look]; C.line = K.line;
    try { return fn(); } finally { K = pk; C.line = pl; }
  }
  function setLook(look) { if (LOOKS[look]) { base = look; K = LOOKS[look]; C.line = K.line; } }
  const line = (w) => 'stroke="' + C.line + '" stroke-width="' + ((w || 2.6) * K.k) + '" stroke-linejoin="round" stroke-linecap="round"';
  const lighten = (hex, t) => { const v = parseInt(hex.slice(1), 16), m = c => Math.round(c + (255 - c) * t); return '#' + [m(v >> 16), m((v >> 8) & 255), m(v & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); };
  function shade(hex) { const v = parseInt(hex.slice(1), 16), f = c => Math.round(c * .82); return '#' + [f(v >> 16), f((v >> 8) & 255), f(v & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); }

  /* ---------- face and expressions ---------- */
  const heart = (x, y, s) => '<path transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" d="M0 4 C-6 -1 -7 -6 -3.4 -7.2 C-1.6 -7.8 0 -6.6 0 -5 C0 -6.6 1.6 -7.8 3.4 -7.2 C7 -6 6 -1 0 4 Z" fill="' + C.heart + '"/>';
  function eyes(y, mood) {
    const open = (r) => '<g class="look"><ellipse cx="45" cy="' + y + '" rx="' + (5 * r) + '" ry="' + (6 * r) + '" fill="' + C.eye + '"/><ellipse cx="75" cy="' + y + '" rx="' + (5 * r) + '" ry="' + (6 * r) + '" fill="' + C.eye + '"/>' +
      '<circle cx="' + (45 + 2 * r) + '" cy="' + (y - 2.4 * r) + '" r="' + (2.1 * r) + '" fill="#fff"/><circle cx="' + (75 + 2 * r) + '" cy="' + (y - 2.4 * r) + '" r="' + (2.1 * r) + '" fill="#fff"/>' +
      '<circle cx="' + (43.6) + '" cy="' + (y + 2.2 * r) + '" r=".9" fill="#fff"/><circle cx="' + (73.6) + '" cy="' + (y + 2.2 * r) + '" r=".9" fill="#fff"/></g>';
    const arcUp = (x) => '<path d="M' + (x - 5.5) + ' ' + (y + 2) + ' q5.5 -7 11 0" stroke="' + C.eye + '" stroke-width="3" stroke-linecap="round" fill="none"/>';
    const arcDown = (x) => '<path d="M' + (x - 5.5) + ' ' + y + ' q5.5 4.5 11 0" stroke="' + C.eye + '" stroke-width="3" stroke-linecap="round" fill="none"/>';
    if (mood === 'joy') return arcUp(45) + arcUp(75);
    if (mood === 'sleepy') return arcDown(45) + arcDown(75);
    if (mood === 'wink') return '<g class="blink"><ellipse cx="45" cy="' + y + '" rx="5" ry="6" fill="' + C.eye + '"/><circle cx="47" cy="' + (y - 2.4) + '" r="2.1" fill="#fff"/></g>' + arcUp(75);
    if (mood === 'love') return '<g class="pulse">' + heart(45, y + 1, 1.15) + heart(75, y + 1, 1.15) + '</g>';
    if (mood === 'wow') return '<g class="blink">' + open(1.25) + '</g>' +
      '<path d="M39 ' + (y - 11) + ' q6 -4 12 0 M69 ' + (y - 11) + ' q6 -4 12 0" stroke="' + C.line + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
    if (mood === 'sad') return '<g class="blink">' + open(.9) + '</g>' +
      '<path d="M38 ' + (y - 8) + ' l10 -3 M82 ' + (y - 8) + ' l-10 -3" stroke="' + C.line + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path class="tear" d="M40 ' + (y + 6) + ' c-2.5 4 -2.5 6.5 0 6.5 c2.5 0 2.5 -2.5 0 -6.5 z" fill="' + C.tear + '"/>';
    return '<g class="blink">' + open(1) + '</g>';
  }
  // bare: no whiskers, for tiny sizes where they would only blur
  function face(y, mood, bare) {
    const blush = mood === 'love' || mood === 'joy' || mood === 'smile' ? .85 : .6;
    const mouth = mood === 'joy' || mood === 'love' || mood === 'smile' ? '<path d="M54.5 ' + (y + 29.5) + ' q5.5 7 11 0 z" fill="#B23A5A" ' + line(1.6) + '/><path d="M57.5 ' + (y + 32.6) + ' q2.5 1.6 5 0" stroke="#FF8FA8" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      : mood === 'wow' ? '<ellipse cx="60" cy="' + (y + 30) + '" rx="2.6" ry="3.2" fill="#B23A5A" ' + line(1.4) + '/>'
      : mood === 'sad' ? '<path d="M56.5 ' + (y + 31) + ' q3.5 -3 7 0" stroke="' + C.eye + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : '';
    return '<ellipse cx="31" cy="' + (y + 10) + '" rx="6.5" ry="4" fill="' + C.cheek + '" opacity="' + blush + '"/><ellipse cx="89" cy="' + (y + 10) + '" rx="6.5" ry="4" fill="' + C.cheek + '" opacity="' + blush + '"/>' +
      eyes(y, mood) +
      // a long soft snout that ends in a big pink nose
      '<path d="M47 ' + (y + 9) + ' C47 ' + (y + 19) + ' 52 ' + (y + 24) + ' 60 ' + (y + 24) + ' C68 ' + (y + 24) + ' 73 ' + (y + 19) + ' 73 ' + (y + 9) + ' C73 ' + (y + 3) + ' 47 ' + (y + 3) + ' 47 ' + (y + 9) + ' Z" fill="' + lighten(C.body, .38) + '" ' + line(2) + '/>' +
      mouth +
      '<g class="sniff"><ellipse cx="60" cy="' + (y + 21) + '" rx="10" ry="7" fill="' + C.nose + '" ' + line(2) + '/><ellipse cx="57.2" cy="' + (y + 19) + '" rx="3" ry="1.7" fill="' + C.noseHi + '"/>' +
      '<circle cx="56.8" cy="' + (y + 22.5) + '" r="1.1" fill="' + C.line + '" opacity=".6"/><circle cx="63.2" cy="' + (y + 22.5) + '" r="1.1" fill="' + C.line + '" opacity=".6"/></g>' +
      (bare ? '' : '<path d="M44 ' + (y + 16) + ' l-10 -2 M44 ' + (y + 20) + ' l-9 3 M76 ' + (y + 16) + ' l10 -2 M76 ' + (y + 20) + ' l9 3" stroke="' + C.line + '" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>');
  }

  /* ---------- body parts ---------- */
  // big pink digging hands with four round claws
  const paw = (x, y, rot, cls) => '<g transform="rotate(' + rot + ' ' + x + ' ' + y + ')"><g class="' + (cls || '') + '">' +
    K.claw[0].map(d => '<ellipse cx="' + (x + d) + '" cy="' + (y + K.claw[1]) + '" rx="' + K.claw[2] + '" ry="' + K.claw[3] + '" fill="#FFF8F2" ' + line(K.claw[4]) + '/>').join('') +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + K.paw[0] + '" ry="' + K.paw[1] + '" fill="' + C.paw + '" ' + line() + '/>' +
    '<ellipse cx="' + (x - K.shine[0]) + '" cy="' + (y - K.shine[1]) + '" rx="' + K.shine[2] + '" ry="' + K.shine[3] + '" fill="#fff" opacity=".5"/></g></g>';
  const arm = (sx, sy, px, py) => '<path d="M' + sx + ' ' + sy + ' L' + px + ' ' + py + '" stroke="' + C.line + '" stroke-width="' + K.arm[0] + '" stroke-linecap="round"/>' +
    '<path d="M' + sx + ' ' + sy + ' L' + px + ' ' + py + '" stroke="' + C.body + '" stroke-width="' + K.arm[1] + '" stroke-linecap="round"/>';
  // a whole limb (arm and hand) that moves around the shoulder
  const limb = (sx, sy, px, py, rot, cls) => '<g class="' + (cls || '') + '" style="transform-box:view-box;transform-origin:' + sx + 'px ' + sy + 'px">' + arm(sx, sy, px, py) + paw(px, py, rot, '') + '</g>';
  // a soft curved arm in front of the body, reaching up, the hand turned so the fingers point up
  const reach = (sx, sy, cx, cy, px, py, rot, cls) => { const d = 'M' + sx + ' ' + sy + ' Q' + cx + ' ' + cy + ' ' + px + ' ' + py;
    return '<g class="' + cls + '" style="transform-box:view-box;transform-origin:' + sx + 'px ' + sy + 'px"><path d="' + d + '" stroke="' + C.line + '" stroke-width="' + K.arm[0] + '" fill="none" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="' + C.body + '" stroke-width="' + K.arm[1] + '" fill="none" stroke-linecap="round"/>' + paw(px, py, rot, '') + '</g>'; };
  const tuft = (y) => '<path class="tuft" d="M55 ' + (y + 2) + ' C52 ' + (y - 7) + ' 59 ' + (y - 9) + ' 60 ' + (y - 1) + ' C61 ' + (y - 9) + ' 69 ' + (y - 6) + ' 65 ' + (y + 2) + '" fill="' + C.body + '" ' + line() + '/>';
  const BODY = 'M60 18 C84 18 98 38 101 62 C106 92 92 112 60 112 C28 112 14 92 19 62 C22 38 36 18 60 18 Z';
  const body = (id, bare) => (bare ? '' : tuft(19)) + '<path d="' + BODY + '" fill="' + C.body + '"/>' +
    '<clipPath id="' + id + 'b"><path d="' + BODY + '"/></clipPath>' +
    '<g clip-path="url(#' + id + 'b)"><ellipse cx="94" cy="100" rx="40" ry="38" fill="' + C.bodyDark + '" opacity=".45"/><ellipse cx="40" cy="34" rx="13" ry="7" fill="#fff" opacity=".35" transform="rotate(-28 40 34)"/></g>' +
    '<ellipse cx="60" cy="94" rx="25" ry="16" fill="' + C.belly + '"/>' +
    '<path d="' + BODY + '" fill="none" ' + line() + '/>';
  const feet = '<ellipse cx="45" cy="111" rx="9" ry="5" fill="' + C.paw + '" ' + line() + '/><ellipse cx="75" cy="111" rx="9" ry="5" fill="' + C.paw + '" ' + line() + '/>';
  const HEAD = 'M18 92 C18 52 36 28 60 28 C84 28 102 52 102 92 Z';
  const peekHead = (mood, bare) => tuft(29) + '<path d="' + HEAD + '" fill="' + C.body + '" ' + line() + '/>' +
    '<ellipse cx="40" cy="42" rx="11" ry="6" fill="#fff" opacity=".35" transform="rotate(-28 40 42)"/>' + face(58, mood, bare);
  const peekPaws = () => paw(30, 92, -10, '') + paw(90, 92, 10, '');
  // coming up out of a hole: the body is hidden below the rim, the hands rest on the rim
  const SOIL = '#4A2C17', RIM = '#8A5A35';
  const bigPaw = (sx, sy, px, py, rot, cls) => '<g class="' + (cls || '') + '" style="transform-box:view-box;transform-origin:' + sx + 'px ' + sy + 'px">' + arm(sx, sy, px, py) + '<g transform="translate(' + px + ' ' + py + ') scale(1.3) translate(' + (-px) + ' ' + (-py) + ')">' + paw(px, py, rot, '') + '</g></g>';
  // just a hand (no arm), a bit bigger, for holding on to things
  const hand = (px, py, rot, cls, sc) => '<g class="' + (cls || '') + '"><g transform="translate(' + px + ' ' + py + ') scale(' + (sc || 1) + ') translate(' + (-px) + ' ' + (-py) + ')">' + paw(px, py, rot, '') + '</g></g>';
  function holeParts(id, mood) {
    // the opening is an ellipse; the mole is cut off along its front edge, so it really comes up out of it
    const cx = 60, cy = 100, rx = 50, ry = 12;
    const cut = '<clipPath id="' + id + 'h"><path d="M-20 -40 H140 V' + cy + ' H' + (cx + rx) + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + cy + ' H-20 Z"/></clipPath>';
    return {
      back: '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="' + (rx + 6) + '" ry="' + (ry + 4) + '" fill="' + RIM + '"/>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + SOIL + '"/>' + cut +
        '<g clip-path="url(#' + id + 'h)"><g class="popup"><g class="breathe"><g transform="translate(0 12)">' + body(id) + face(54, mood) + '</g></g></g></g>',
      front: '<path d="M' + (cx - rx - 3) + ' ' + cy + ' A' + (rx + 3) + ' ' + (ry + 2) + ' 0 0 0 ' + (cx + rx + 3) + ' ' + cy + '" fill="none" stroke="' + RIM + '" stroke-width="6" stroke-linecap="round"/>' +
        '<g class="popup">' + hand(30, 107, 0, 'pat', 1.15) + hand(90, 107, 0, 'pat2', 1.15) + '</g>' };
  }
  function hole(id, mood) { const h = holeParts(id, mood); return h.back + h.front; }

  const EMOTE = {
    heart: () => heart(0, 0, 1.6),
    sparkle: () => '<path d="M0 -9 C1 -2 2 -1 9 0 C2 1 1 2 0 9 C-1 2 -2 1 -9 0 C-2 -1 -1 -2 0 -9 Z" fill="#FFD166" ' + line(1.4) + '/>',
    '!': () => '<circle r="9" fill="#fff" ' + line(1.8) + '/><path d="M0 -5 V1.5" stroke="#F97316" stroke-width="3" stroke-linecap="round"/><circle cy="5" r="1.7" fill="#F97316"/>',
    '?': () => '<circle r="9" fill="#fff" ' + line(1.8) + '/><path d="M-3 -2.5 C-3 -7 4 -7 3.5 -2.5 C3 0 0 0 0 2.5" stroke="#2563EB" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cy="5.6" r="1.5" fill="#2563EB"/>',
    zz: () => '<text font-family="Arial Rounded MT Bold, Arial" font-weight="700" font-size="15" fill="' + C.line + '">z</text><text x="9" y="-9" font-family="Arial Rounded MT Bold, Arial" font-size="11" fill="' + C.line + '">z</text>',
    note: () => '<path d="M-3 4 V-8 L6 -10 V2" stroke="#2563EB" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-5" cy="4.5" r="3" fill="#2563EB"/><circle cx="4" cy="2.5" r="3" fill="#2563EB"/>'
  };
  const emote = (k) => k && EMOTE[k] ? '<g transform="translate(100 18)"><g class="emote">' + EMOTE[k]() + '</g></g>' : '';

  const DEFAULT_MOOD = { hole: 'happy', cheer: 'joy', sleep: 'sleepy', admin: 'happy' };
  function soft(pose, id, mood) {
    mood = mood || DEFAULT_MOOD[pose] || 'happy';
    if (pose === 'peek') return '<g class="breathe">' + peekHead(mood) + '</g>' + peekPaws();
    let back = '', front, extra = '';
    if (pose === 'hole') return hole(id, mood);
    if (pose === 'hello') front = paw(44, 90, -10) + reach(91, 76, 116, 70, 106, 45, 154, 'wave');
    else if (pose === 'dig') {
      const shovel = '<path d="M0 -42 V20" stroke="' + C.line + '" stroke-width="6" stroke-linecap="round"/><path d="M0 -42 V20" stroke="#C98A55" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-7 -42 H7" stroke="' + C.line + '" stroke-width="6" stroke-linecap="round"/><path d="M-7 -42 H7" stroke="#C98A55" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-9 17 H9 V29 C9 37 3 41 0 43 C-3 41 -9 37 -9 29 Z" fill="#FFD166" ' + line() + '/>';
      const fist = '<ellipse cx="1" cy="-10" rx="7.2" ry="8.2" fill="' + C.paw + '" ' + line() + '/><ellipse cx="3.4" cy="-13" rx="2.4" ry="1.4" fill="#fff" opacity=".5"/>' +
        [-15.2, -11.6, -8, -4.4].map(y => '<ellipse cx="-5.4" cy="' + y + '" rx="2.5" ry="1.8" fill="#FFF8F2" ' + line(1.6) + '/>').join('');
      front = paw(44, 90, -10) + '<g class="dig"><g transform="translate(104 70) rotate(8)">' + shovel + fist + '</g></g>';
    } else if (pose === 'carry') {
      front = '<rect x="38" y="72" width="44" height="30" rx="6" fill="#FFD166" ' + line() + '/><path d="M38 82 H82 M60 72 V102" stroke="' + C.line + '" stroke-width="2" opacity=".35"/>' + paw(38, 84, -30) + paw(82, 84, 30);
    } else if (pose === 'admin') {
      front = paw(44, 90, -10) + paw(76, 90, 10);
      // the hard hat
      extra = '<g><path d="M30 34 C30 10 90 10 90 34 Z" fill="' + C.hat + '" ' + line() + '/><path d="M24 35 H96" stroke="' + C.line + '" stroke-width="6" stroke-linecap="round"/><path d="M24 35 H96" stroke="' + C.hat + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M53 13 C55 22 55 28 55 32 M67 13 C65 22 65 28 65 32" stroke="' + C.hatHi + '" stroke-width="3" fill="none"/><circle cx="60" cy="23" r="5" fill="#2563EB" stroke="' + C.line + '" stroke-width="2"/></g>';
    } else if (pose === 'sleep') {
      front = paw(48, 92, 0) + paw(72, 92, 0);
      extra = [[0, 13, 82, 34], [1.2, 10.5, 91, 23], [2.4, 8, 99, 13]].map(([dl, fs, x, y]) => '<text class="zf" x="' + x + '" y="' + y + '" font-family="Arial Rounded MT Bold, Arial" font-weight="700" font-size="' + fs + '" fill="' + C.line + '" style="animation-delay:' + dl + 's">z</text>').join('');
    }
    else if (pose === 'cheer') front = reach(29, 76, 4, 70, 14, 45, 206, 'reach') + reach(91, 76, 116, 70, 106, 45, 154, 'reach2');
    else front = paw(44, 90, -10) + paw(76, 90, 10);
    return '<g class="sway"><g class="breathe">' + back + feet + body(id) + face(pose === 'admin' ? 56 : 54, mood) + extra + front + '</g></g>';
  }

  /* ---------- movement: slow, eased, one piece ---------- */
  const E = 'cubic-bezier(.45,0,.55,1)';
  const CSS =
    '.mole .breathe{animation:mBreathe 3.8s ' + E + ' infinite;transform-origin:50% 100%;transform-box:fill-box}' +
    '.mole .sway{animation:mSway 7s ' + E + ' infinite;transform-origin:50% 100%;transform-box:fill-box}' +
    '.mole .blink{animation:mBlink 5.2s linear infinite;transform-origin:center;transform-box:fill-box}' +
    '.mole .look{animation:mLook 9s ' + E + ' infinite}' +
    '.mole .sniff{animation:mSniff 4.6s ' + E + ' infinite;transform-origin:center;transform-box:fill-box}' +
    '.mole .wave{animation:mWave 3.4s ' + E + ' infinite}' +
    '.mole .wave2{animation:mWave2 3.4s ' + E + ' infinite .25s}' +
    '.mole .reach{animation:mReach 2.6s ' + E + ' infinite}.mole .reach2{animation:mReach2 2.6s ' + E + ' infinite .15s}' +
    '.mole .pat{animation:mPat 3.8s ' + E + ' infinite}.mole .pat2{animation:mPat 3.8s ' + E + ' infinite .5s}' +
    '.mole .dig{animation:mDig 1.6s ' + E + ' infinite;transform-origin:50% 80%;transform-box:fill-box}' +
    '.mole .kick{animation:mKick 2.8s ' + E + ' infinite;transform-origin:20% 80%;transform-box:fill-box}' +
    '.mole .pulse{animation:mPulse 1.6s ' + E + ' infinite;transform-origin:center;transform-box:fill-box}' +
    '.mole .zf{animation:mZ 3.6s ' + E + ' infinite both;transform-box:fill-box;transform-origin:center}' +
    '.mole .tear{animation:mTear 2.6s ease-in infinite}' +
    '.mole .emote{animation:mEmote 2.8s ' + E + ' infinite;transform-origin:center;transform-box:fill-box}' +
    '@keyframes mBreathe{0%,100%{transform:scale(1,1)}50%{transform:scale(.988,1.018)}}' +
    '@keyframes mSway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}' +
    '@keyframes mBlink{0%,94%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.08)}}' +
    '@keyframes mLook{0%,30%{transform:translateX(0)}38%,55%{transform:translateX(1.4px)}63%,80%{transform:translateX(-1.4px)}88%,100%{transform:translateX(0)}}' +
    '@keyframes mSniff{0%,70%,100%{transform:scale(1)}76%{transform:scale(1.08,.94)}82%{transform:scale(1)}88%{transform:scale(1.06,.96)}}' +
    '@keyframes mWave{0%,55%,100%{transform:rotate(0)}12%,36%{transform:rotate(-16deg)}24%,48%{transform:rotate(6deg)}}' +
    '@keyframes mWave2{0%,55%,100%{transform:rotate(0)}12%,36%{transform:rotate(16deg)}24%,48%{transform:rotate(-6deg)}}' +
    '@keyframes mReach{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}' +
    '@keyframes mReach2{0%,100%{transform:rotate(0)}50%{transform:rotate(-7deg)}}' +
    '@keyframes mPat{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-2px)}80%{transform:translateY(0)}}' +
    '@keyframes mDig{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg) translateY(1.5px)}}' +
    '@keyframes mKick{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}}' +
    '@keyframes mPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}' +
    '@keyframes mZ{0%{transform:translate(-6px,10px) scale(.5);opacity:0}15%{opacity:1}40%{transform:translate(3px,0) scale(.85)}65%{transform:translate(-3px,-9px) scale(1)}85%{opacity:.85}100%{transform:translate(3px,-18px) scale(1.1);opacity:0}}' +
    '@keyframes mTear{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(7px);opacity:0}}' +
    '@keyframes mEmote{0%{transform:translateY(6px) scale(.6);opacity:0}20%{transform:translateY(0) scale(1);opacity:1}70%{transform:translateY(-4px) scale(1);opacity:1}100%{transform:translateY(-9px) scale(.9);opacity:0}}' +
    '.mole.still *{animation:none!important}' +
    '@media (prefers-reduced-motion:reduce){.mole *{animation:none!important}}';

  function mole(opts) {
    opts = opts || {};
    if (opts.look && LOOKS[opts.look] !== K) return withLook(opts.look, () => mole(opts));
    const size = opts.size || 120, pose = opts.pose || 'hello', id = 'mole' + (++n);
    const keep = [C.body, C.bodyDark, C.line];
    if (opts.color) { C.body = opts.color; C.bodyDark = shade(opts.color); C.line = shade(shade(opts.color)); }
    const vb = '0 0 120 120';
    const h = size;
    const out = '<svg class="mole' + (opts.still ? ' still' : '') + '" viewBox="' + vb + '" width="' + size + '" height="' + h + '"' + (opts.label ? ' role="img" aria-label="' + opts.label.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true" focusable="false"') + '>' +
      '<style>' + CSS + '</style>' +
      (pose === 'peek' || pose === 'hole' ? '' : '<ellipse cx="60" cy="116" rx="34" ry="4" fill="#0B1A4A" opacity=".10"/>') +
      soft(pose, id, opts.mood) + emote(opts.emote) + '</svg>';
    [C.body, C.bodyDark, C.line] = keep;
    return out;
  }
  /* a person's avatar: a little mole in their colour. With a name, screen readers say the name. */
  function avatar(color, size, name, look) {
    if (look && LOOKS[look] !== K) return withLook(look, () => avatar(color, size, name));
    return '<span class="mole-av"' + (name ? ' role="img" aria-label="' + String(name).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + ' style="display:inline-flex;align-items:flex-end;justify-content:center;width:' + size + 'px;height:' + size + 'px;border-radius:50%;overflow:hidden;background:' + color + '26;flex:none">' +
      mole({ size: Math.round(size * 1.05), pose: 'peek', color, still: true }).replace('<svg ', '<svg style="margin-bottom:-' + Math.round(size * .16) + 'px" ') + '</span>';
  }

  /* ---------- the wordmark: chunky rounded letters drawn as strokes, so no font file is needed ----------
     Burrowed.wordmark({ height, color, mole: 'hole' | null, only: 'u', stroke })
     With the mole, the u is wider and the mole sits inside it, holding on to the U with its paws (no hole, no arms). */
  const L = { // each letter: [width, path] on a 0..100 height grid, x from 0
    b: [52, 'M10 4 V80 M10 52 C10 30 46 28 46 54 C46 82 10 82 10 64'],
    u: [52, 'M10 34 V58 C10 84 42 84 42 58 V34'],
    U: [96, 'M10 30 V54 C10 98 86 98 86 54 V30'],
    T: [96, 'M10 4 V54 C10 98 86 98 86 54 V4'],   // the tall U for the app icon
    r: [40, 'M10 34 V80 M10 52 C12 38 22 33 34 35'],
    o: [56, 'M28 34 C8 34 8 80 28 80 C48 80 48 34 28 34 Z'],
    w: [74, 'M8 36 L20 78 L36 46 L52 78 L64 36'],
    e: [54, 'M10 56 H44 C44 32 10 30 10 57 C10 80 36 84 44 72'],
    d: [52, 'M42 4 V80 M42 52 C42 30 6 28 6 54 C6 82 42 82 42 64']
  };
  function wordmark(opts) {
    opts = opts || {};
    if (opts.look && LOOKS[opts.look] !== K) return withLook(opts.look, () => wordmark(opts));
    const wide = opts.mole === 'hole' || opts.mole === 'peek';
    const word = opts.only === 'u' ? 'u' : 'burrowed', color = opts.color || '#1E3A8A', h = opts.height || 60, sw = opts.stroke || 15;
    let x = 4, before = '', uPath = '', ux = 0, uw = 0;
    for (const ch of word) {
      const key = ch === 'u' && wide ? (opts.only === 'u' ? 'T' : 'U') : ch, [w, d] = L[key], p = '<path transform="translate(' + x + ' 0)" d="' + d + '"/>';
      if (ch === 'u' && !uPath) { ux = x; uw = w; uPath = p; } else before += p;
      x += w;
    }
    const W = x + 4, g = (s, cls) => '<g' + (cls ? ' class="' + cls + '"' : '') + ' fill="none" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + s + '</g>';
    let back = '', front = '', top = 0, defs = '';
    if (wide) {
      // the mole sits inside the U: its body disappears behind the bottom of the letter and its paws hold on to the U
      const id = 'wm' + (++n), k = opts.k || 0.52, cx = ux + uw / 2, tx = cx - 60 * k, ty = (opts.y || 40) - 18 * k;
      const L0 = ux + 17.5, R0 = ux + uw - 17.5;   // inner edges of the U's sides
      defs = '<clipPath id="' + id + 'c"><path d="M' + L0 + ' -60 V54 C' + L0 + ' 89 ' + R0 + ' 89 ' + R0 + ' 54 V-60 Z"/></clipPath>';
      const T = '<g transform="translate(' + tx + ' ' + ty + ') scale(' + k + ')">';
      // each hand sits level across the inner edge of the U: top above the edge, bottom over the letter
      const px = 18.5 / k, py = (opts.pawY || 75.8) - ty;
      back = '<g clip-path="url(#' + id + 'c)"><g class="popup">' + T + '<g class="breathe">' + body(id) + face(54, opts.mood || 'smile') + '</g></g></g></g>';
      front = '<g class="popup">' + T + hand(60 - px, py / k, 0, 'pat', 1.25 * 9 / K.paw[0]) + hand(60 + px, py / k, 0, 'pat2', 1.25 * 9 / K.paw[0]) + '</g></g>';
    }
    top = Math.min(0, top);
    return '<svg class="mole wordmark" viewBox="0 ' + top + ' ' + W + ' ' + (100 - top) + '" height="' + h + '" width="' + Math.round(h * W / (100 - top)) + '" role="img" aria-label="burrowed"><style>' + CSS + '</style><defs>' + defs + '</defs>' +
      back + g(before, 'wm-rest') + g(uPath, 'wm-u') + front + '</svg>';
  }
  /* app icon: just the u with the mole, on a cobalt tile.
     Below 96 px the full drawing is too small to read, so small icons get a simpler one:
     only the head and paws, much bigger, over the bottom of the U (no arms, no whiskers). */
  function icon(opts) {
    opts = opts || {};
    if (opts.look && LOOKS[opts.look] !== K) return withLook(opts.look, () => icon(opts));
    const size = opts.size || 120;
    const inner = size >= 96 ? wordmark(Object.assign({ only: 'u', mole: 'hole', color: '#fff', height: 100, stroke: 16 }, opts.logo || {}))
      : '<svg class="mole wordmark" viewBox="0 0 104 100" height="100" role="img" aria-label="burrowed">' +
        '<path transform="translate(4 0)" d="' + L.T[1] + '" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g transform="translate(10 13.6) scale(.7)">' + peekHead('happy', true) + peekPaws() + '</g></svg>';
    return '<div class="app-icon" style="width:' + size + 'px;height:' + size + 'px;border-radius:' + Math.round(size * .23) + 'px;background:linear-gradient(160deg,#3442A8,#1B2262);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 2px 3px rgba(255,255,255,.3),0 6px 16px rgba(11,26,74,.25);overflow:hidden">' +
      inner.replace('height="100"', 'height="' + Math.round(size * .8) + '"').replace(/\swidth="\d+"/, '') + '</div>';
  }

  /* ---------- the opening animation ----------
     1 earth is thrown up while the mole digs underneath · 2 the earth falls through and leaves a hole
     3 the mole pops his head up and looks around · 4 he's shocked: something is rumbling below
     5 the letters fly up out of the hole, the mole with them · 6 the letters fall into place, then the mole pops up in the U
     Burrowed.intro(el, { height, color, look, speed }) draws it into el and plays it (speed 1 = about 7 s; default .8 = about 5.5 s). It is one timeline of
     Web Animations, so it can be paused, sped up or jumped to any moment: it returns { animations, duration }. */
  function intro(el, opts) {
    opts = opts || {};
    return withLook(opts.look, () => {
      const color = opts.color || '#1E3A8A', id = 'in' + (++n), hgt = opts.height || 74;
      let x = 4; const letters = [];
      for (const ch of 'burrowed') { const key = ch === 'u' && !letters.some(l => l.ch === 'u') ? 'U' : ch, [w, d] = L[key]; letters.push({ ch, x, w, d }); x += w; }
      const W = x + 4, U = letters.find(l => l.ch === 'u'), hx = U.x + U.w / 2, hy = 84, top = -130, H = 230;
      const stroke = 'fill="none" stroke="' + color + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"';
      // "at" places a drawing made on the mole's 120 x 120 grid at the hole, half size
      const hs = .5, at = (inner) => '<g transform="translate(' + (hx - 60 * hs) + ' ' + (hy - 100 * hs) + ') scale(' + hs + ')">' + inner + '</g>';
      // ONE hole: the rim and the dark opening behind, and the front lip drawn over the mole
      const holeBack = '<ellipse cx="60" cy="101" rx="56" ry="16" fill="' + RIM + '"/><ellipse cx="60" cy="100" rx="50" ry="12" fill="' + SOIL + '"/>';
      const lip = '<path d="M7 100 A53 14 0 0 0 113 100" fill="none" stroke="' + RIM + '" stroke-width="6" stroke-linecap="round"/>';
      // ONE mole in the hole. His face starts calm; the shock is added on top of it gradually (bigger eyes, brows, an "o" mouth)
      const calm = face(54, 'happy').replace(/class="look"/g, 'class="lk"');
      const shock = '<g class="brows" opacity="0"><path d="M39 43 q6 -4 12 0 M69 43 q6 -4 12 0" stroke="' + C.line + '" stroke-width="2.2" stroke-linecap="round" fill="none"/></g>' +
        '<ellipse class="omouth" cx="60" cy="84" rx="2.6" ry="3.2" fill="#B23A5A" ' + line(1.4) + ' opacity="0"/>';
      // his body is hidden below the hole's front edge, so nothing shows underneath the hole as he comes up
      const holeClip = '<clipPath id="' + id + 'h"><path d="M-60 -300 H180 V100 H110 A50 12 0 0 1 10 100 H-60 Z"/></clipPath>';
      const peekBody = '<g clip-path="url(#' + id + 'h)"><g class="pkb"><g transform="translate(0 12)">' + body(id + 'p') + calm + shock + '</g></g></g>';
      const peekPaws = '<g class="pkp" opacity="0">' + hand(30, 107, 0, '', 1.15) + hand(90, 107, 0, '', 1.15) + '</g>';
      // the earth: a mound that heaves, then breaks in two and falls away to the sides
      let clods = '';
      for (let i = 0; i < 21; i++) clods += '<ellipse class="clod" cx="' + hx + '" cy="' + (hy - 10) + '" rx="' + (2.2 + (i % 3) * .8) + '" ry="' + (1.8 + (i % 2) * .7) + '" fill="' + (i % 3 ? '#8A5A35' : '#5E3A1E') + '" opacity="0"/>';
      const moundShape = '<path d="M' + (hx - 28) + ' ' + (hy + 5) + ' C' + (hx - 22) + ' ' + (hy - 6) + ' ' + (hx - 12) + ' ' + (hy - 13) + ' ' + hx + ' ' + (hy - 13) + ' C' + (hx + 12) + ' ' + (hy - 13) + ' ' + (hx + 22) + ' ' + (hy - 6) + ' ' + (hx + 28) + ' ' + (hy + 5) + ' Z" fill="#8A5A35"/>' +
        '<path d="M' + (hx - 14) + ' ' + (hy - 7) + ' C' + (hx - 8) + ' ' + (hy - 11) + ' ' + (hx - 2) + ' ' + (hy - 11.5) + ' ' + (hx + 3) + ' ' + (hy - 11) + '" stroke="#A8754A" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<circle cx="' + (hx - 8) + '" cy="' + (hy - 2) + '" r="1.4" fill="#5E3A1E"/><circle cx="' + (hx + 9) + '" cy="' + (hy - 5) + '" r="1.1" fill="#5E3A1E"/><circle cx="' + (hx + 3) + '" cy="' + (hy + 1) + '" r="1.2" fill="#5E3A1E"/>';
      // three layers (top, middle, bottom), so it can cave in layer by layer
      const bands = [[hy - 30, hy - 7], [hy - 7, hy - 1], [hy - 1, hy + 8]];
      const halves = bands.map(([y0, y1], i) => '<clipPath id="' + id + 'B' + i + '"><rect x="' + (hx - 40) + '" y="' + y0 + '" width="80" height="' + (y1 - y0) + '"/></clipPath>').join('');
      const mound = '<g clip-path="url(#' + id + 'c)"><g class="mound" opacity="0">' + bands.map((b, i) => '<g class="mb mb' + i + '"><g clip-path="url(#' + id + 'B' + i + ')">' + moundShape + '</g></g>').join('') + '</g></g>';
      const rumble = (side) => '<path class="rumble" d="M' + (hx + side * 34) + ' ' + (hy - 30) + ' q' + (side * 6) + ' 4 0 8 q' + (side * -6) + ' 4 0 8 q' + (side * 6) + ' 4 0 8" fill="none" stroke="' + color + '" stroke-width="2.4" stroke-linecap="round" opacity="0"/>';
      const exclaim = '<g transform="translate(' + (hx + 17) + ' ' + (hy - 44) + ') scale(.55)"><g class="ex" opacity="0">' + EMOTE['!']() + '</g></g>';
      // the flying mole starts exactly where the peeking one is, so there's no jump at the launch
      const flyMole = '<g class="flymole" opacity="0"><g transform="translate(' + (hx - 30) + ' ' + (hy - 44) + ') scale(.5)">' + soft('cheer', id + 'f', 'wow') + '</g></g>';
      const lettersSvg = letters.map((l, i) => '<g class="lt" opacity="0"><path transform="translate(' + l.x + ' 0)" d="' + l.d + '" ' + stroke + '/></g>').join('');
      const final = wordmark({ height: 100, color, mole: 'hole' }).replace(/class="popup"/g, 'class="rise2"').replace('class="wm-rest"', 'class="wm-all"').replace('<svg ', '<svg x="0" y="0" ').replace(/ height="100" width="\d+"/, ' height="100" width="' + W + '"');
      el.innerHTML = '<svg class="mole intro" viewBox="0 ' + top + ' ' + W + ' ' + H + '" width="' + Math.round(hgt * W / 100) + '" height="' + Math.round(hgt * H / 100) + '" style="overflow:visible;display:block" aria-hidden="true">' +
        '<style>' + CSS + '</style><defs>' + halves + '<clipPath id="' + id + 'c"><path d="M-400 -600 H900 V' + hy + ' H' + (hx + 25) + ' A25 6 0 0 1 ' + (hx - 25) + ' ' + hy + ' H-400 Z"/></clipPath></defs>' +
        '<g class="cam"><g class="quake"><g class="hole" opacity="0">' + at(holeBack) + '</g>' +
        '<g class="pk">' + at(holeClip + peekBody) + '</g>' +
        '<g clip-path="url(#' + id + 'c)">' + flyMole + '</g>' +
        '<g class="lip" opacity="0">' + at(lip) + '</g>' +
        '<g class="pkpw">' + at(peekPaws) + '</g>' + exclaim +
        '<g class="dirt">' + mound + clods + '</g></g>' + rumble(-1) + rumble(1) +
        lettersSvg + '<g class="final" opacity="0">' + final + '</g></g></svg>';
      const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)], all = [];
      const box = (node, origin) => { node.style.transformBox = origin ? 'view-box' : 'fill-box'; node.style.transformOrigin = origin || 'center'; return node; };
      // the whole timeline runs at one speed (default .8), keeping every beat in step
      const SP = opts.speed || .8;
      const A = (node, frames, o) => { o = Object.assign({ fill: 'both', easing: 'cubic-bezier(.45,0,.55,1)' }, o); o.duration *= SP; if (o.delay) o.delay *= SP;
        const a = node.animate(frames, o); all.push(a); return a; };
      // a fade-in holds its start before it runs; a fade-out only holds its end, so it never shows something early
      const fade = (node, from, to, at, dur, easing) => A(node, [{ opacity: from }, { opacity: to }], { delay: at, duration: dur || 1, easing: easing || 'linear', fill: from > to ? 'forwards' : 'both' });

      // ---- timeline (ms, before the speed) ----
      const tBreak = 1150, tRise = 1250, tQuake = 2200, tShock = 2800, tLaunch = 3950, tFall = 5000;
      // the camera: close up on the hole, then a quick pull back as everything bursts out
      const Z = 2.6, cx0 = W / 2 - hx, cy0 = (top + H / 2) - hy + 12, close = (z) => 'translate(' + cx0 + 'px,' + cy0 + 'px) scale(' + z + ')';
      const camEnd = tLaunch + 520;
      A(box($('.cam'), hx + 'px ' + hy + 'px'), [{ transform: close(Z) }, { transform: close(Z + .25), offset: (tLaunch - 80) / camEnd, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: 'translate(0px,0px) scale(1)' }],
        { duration: camEnd, easing: 'linear' });

      // 1. the earth heaves and clods fly up while he digs underneath
      const md = $('.mound'); md.style.transformBox = 'fill-box'; md.style.transformOrigin = '50% 100%';
      A(md, [{ opacity: 0, transform: 'scale(.3,.1)' }, { opacity: 1, transform: 'scale(.8,.7)', offset: .15 }, { opacity: 1, transform: 'scale(1.05,.95)', offset: .32 }, { opacity: 1, transform: 'scale(.96,1.12)', offset: .5 },
        { opacity: 1, transform: 'scale(1.06,.94)', offset: .68 }, { opacity: 1, transform: 'scale(.98,1.14)', offset: .9 }, { opacity: 1, transform: 'scale(1,1.16)' }], { duration: tBreak, easing: 'ease-in-out' });
      $$('.clod').forEach((c, i) => {
        const burst = i % 3, a = (i * 47 % 120 + 30) * Math.PI / 180, dist = 10 + (i * 13 % 16), dx = Math.cos(a) * dist, up = 14 + (i * 17 % 16);
        A(c, [{ transform: 'translate(0px,0px) scale(.6)', opacity: 0 }, { transform: 'translate(0px,-2px) scale(1)', opacity: 1, offset: .08 }, { transform: 'translate(' + dx * .55 + 'px,' + (-up) + 'px) scale(1)', opacity: 1, offset: .45 }, { transform: 'translate(' + dx + 'px,4px) scale(.9)', opacity: 0 }],
          { duration: 700, delay: 150 + burst * 330 + (i % 5) * 25, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'forwards' });
      });

      // 2. the mound caves into the hole, layer by layer (top first), while he comes up through it
      $$('.mb').forEach((g, i) => {
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
        A(g, [{ transform: 'translateY(0px) scale(1,1)' }, { transform: 'translateY(3px) scale(.96,.9)', offset: .3 }, { transform: 'translateY(' + (16 - i * 3) + 'px) scale(.55,.7)' }],
          { delay: tBreak + i * 110, duration: 520, easing: 'cubic-bezier(.55,0,.85,.45)', fill: 'forwards' });
      });
      A(box($('.hole')), [{ transform: 'scale(.55,.45)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { delay: tBreak - 50, duration: 380, easing: 'cubic-bezier(.3,.9,.4,1)' });
      fade($('.lip'), 0, 1, tBreak - 50, 250);

      // 3. he rises out of the hole as the earth falls away, slowly and smoothly, and his paws land on the rim
      A($('.pkb'), [{ transform: 'translateY(95px)' }, { transform: 'translateY(-3px)', offset: .78 }, { transform: 'translateY(0px)' }], { delay: tRise, duration: 900, easing: 'cubic-bezier(.22,.75,.3,1)' });
      const paws = $('.pkp');
      A(paws, [{ transform: 'translateY(9px)', opacity: 0 }, { transform: 'translateY(-1.5px)', opacity: 1, offset: .7 }, { transform: 'translateY(0px)', opacity: 1 }], { delay: tRise + 520, duration: 380, easing: 'cubic-bezier(.3,.8,.4,1)' });

      // 4. first the ground starts to rumble (wavy lines and a small up-and-down tremor), then slowly he realises
      $$('.rumble').forEach((r, i) => A(r, [{ opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: .45, offset: .3 }, { opacity: .9, offset: .48 }, { opacity: .45, offset: .66 }, { opacity: .95, offset: .84 }, { opacity: 0 }],
        { delay: tQuake + i * 60, duration: tLaunch - tQuake }));
      const tremor = []; for (let k = 0; k <= 28; k++) tremor.push({ transform: 'translateY(' + (k % 2 ? -1 : .7) * (k < 20 ? .7 : 1.1) + 'px)', offset: k / 28 });
      tremor[0].transform = tremor[28].transform = 'translateY(0px)';
      A($('.quake'), tremor, { delay: tQuake, duration: tLaunch - tQuake, easing: 'linear', fill: 'none' });
      // each eye gets a touch taller on its own (the face doesn't grow), the brows lift, the mouth opens, then the "!"
      $$('.pkb .lk ellipse').forEach(e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
        A(e, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.04,1.16)' }], { delay: tShock, duration: 700, easing: 'ease-in-out' }); });
      A($('.pkb .brows'), [{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0px)' }], { delay: tShock + 150, duration: 650, easing: 'ease-out' });
      fade($('.pkb .omouth'), 0, 1, tShock + 350, 500, 'ease-out');
      A(box($('.ex')), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: .65 }, { opacity: 1, transform: 'scale(1)' }], { delay: tShock + 700, duration: 320, easing: 'ease-out' });
      // he braces (squashes down a little) just before the burst
      const pk = box($('.pk'), (hx) + 'px ' + (hy + 4) + 'px'), pw = box($('.pkpw'), (hx) + 'px ' + (hy + 4) + 'px');
      [pk, pw].forEach(g => A(g, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.9)' }], { delay: tLaunch - 320, duration: 320, easing: 'ease-in', fill: 'none' }));

      // 5. launch: the peeking mole becomes the flying one (same spot), and the letters fountain out after him
      [pk, pw, $('.ex')].forEach(g => fade(g, 1, 0, tLaunch, 1));
      const fm = box($('.flymole'));
      fade(fm, 0, 1, tLaunch, 1);
      A(fm, [{ transform: 'translate(0px,0px) rotate(0deg) scale(1.05,.9)' }, { transform: 'translate(4px,-70px) rotate(120deg) scale(1)', offset: .3 }, { transform: 'translate(10px,-112px) rotate(250deg)', offset: .5 },
        { transform: 'translate(12px,-108px) rotate(310deg)', offset: .6 }, { transform: 'translate(2px,80px) rotate(360deg)' }], { delay: tLaunch, duration: 1350, easing: 'cubic-bezier(.25,.55,.5,1)', fill: 'both' });
      $$('.lt').forEach((g, i) => {
        const l = letters[i], sx = hx - (l.x + l.w / 2), jx = ((i * 29) % 13) - 6, py = -78 + (i % 2 ? -16 : 6) - (i * 7 % 9), rot = (i % 2 ? 1 : -1) * (8 + i * 11 % 18);
        const peak = 'translate(' + jx + 'px,' + py + 'px) scale(.92) rotate(' + rot + 'deg)', hang = 'translate(' + jx + 'px,' + (py - 5) + 'px) scale(.92) rotate(' + (rot * .7) + 'deg)';
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
        const t0 = tLaunch + 90 + i * 55, t1 = tFall + i * 85;
        A(g, [{ opacity: 0 }, { opacity: 1 }], { delay: t0, duration: 60, fill: 'backwards' });
        A(g, [{ opacity: 1 }, { opacity: 1 }], { delay: t0 + 60, duration: 4000, fill: 'forwards' });
        // out of the hole in an arc, overshooting a little, then a gentle float while they hang
        A(g, [{ transform: 'translate(' + sx + 'px,' + (hy - 80) + 'px) scale(.15) rotate(0deg)' }, { transform: peak.replace(/translate\([^)]*\)/, 'translate(' + (jx + sx * .25) + 'px,' + (py - 12) + 'px)'), offset: .7 }, { transform: peak }],
          { delay: t0, duration: 640, easing: 'cubic-bezier(.2,.75,.35,1)', fill: 'backwards' });
        A(g, [{ transform: peak }, { transform: hang }], { delay: t0 + 640, duration: Math.max(60, t1 - t0 - 640), easing: 'ease-in-out', fill: 'none' });
        // 6. each letter drops straight down into its place and lands with a little squash
        A(g, [{ transform: hang }, { transform: 'translate(0px,0px) scale(1.1,.82) rotate(0deg)', offset: .72 }, { transform: 'translate(0px,-3px) scale(.96,1.05) rotate(0deg)', offset: .86 }, { transform: 'translate(0px,0px) scale(1,1) rotate(0deg)' }],
          { delay: t1, duration: 520, easing: 'cubic-bezier(.55,0,.7,.4)', fill: 'forwards' });
      });
      // the hole closes once he's fallen back in, before the U lands on it
      A($('.hole'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6,.4)' }], { delay: tLaunch + 1350, duration: 300, fill: 'forwards' });
      fade($('.lip'), 1, 0, tLaunch + 1350, 200);
      // the last letter lands; the real logo takes over, the word gives a happy little bounce and the mole pops up and grabs the U
      const land = tFall + 7 * 85 + 520;
      fade($('.final'), 0, 1, land, 1);
      $$('.lt').forEach(g => fade(g, 1, 0, land, 1));
      const fin = $('.final'); fin.style.transformBox = 'fill-box'; fin.style.transformOrigin = '50% 100%';
      A(fin, [{ transform: 'scale(1)' }, { transform: 'scale(1.03,.97)', offset: .3 }, { transform: 'scale(.99,1.02)', offset: .65 }, { transform: 'scale(1)' }], { delay: land + 260, duration: 420, easing: 'ease-out' });
      $$('.final .rise2').forEach(r => A(r, [{ transform: 'translateY(55px)' }, { transform: 'translateY(-4px)', offset: .7 }, { transform: 'translateY(1px)', offset: .87 }, { transform: 'translateY(0px)' }], { delay: land - 40, duration: 620, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'both' }));
      return { animations: all, duration: Math.round((land + 800) * SP) };
    });
  }

  function burrow(o) {
    o = o || {};
    const L = o.line || '#FFE7B8', OP = o.op || .18, STAR = o.stars === false ? null : (o.star || '#FFF3D6');
    const st = 'fill="none" stroke="' + L + '" stroke-opacity="' + OP + '" stroke-linecap="round" stroke-linejoin="round"';
    if (o.tall) return burrowTall(st, L, OP, STAR);
    if (o.wide) return burrowWide(st, L, OP, STAR);
    if (o.screen) return burrowScreen(st, L, OP, STAR);
    const ch = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + L + '" fill-opacity="' + (OP * 1.1) + '"/>';
    const S = [[22, 18, 1.1], [64, 12, .8], [96, 30, 1.4], [142, 16, .9], [176, 34, 1.1], [214, 20, .8], [238, 70, 1.2], [282, 44, 1], [30, 120, .9], [58, 146, 1.2], [126, 132, .8], [150, 160, 1.1], [206, 140, .9], [228, 104, .7], [286, 120, 1.3], [270, 200, .9], [16, 176, .8], [118, 204, 1]];
    return '<svg viewBox="0 0 300 218" preserveAspectRatio="xMidYMid slice">' +
      (STAR ? S.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + STAR + '" fill-opacity="' + (i % 3 ? .45 : .8) + '"/>').join('') : '') +
      '<path d="M-12 52 C18 50 34 66 52 84 C66 98 84 104 104 98 C126 92 138 74 160 66 C184 58 204 66 222 52 C238 40 242 22 256 8 C264 0 272 -8 282 -16" ' + st + ' stroke-width="10"/>' +
      '<path d="M104 98 C110 118 104 136 92 152 C82 166 88 180 106 186 C132 194 156 184 176 178 C204 170 222 182 246 186 C268 190 284 178 312 172" ' + st + ' stroke-width="9"/>' +
      '<path d="M160 66 C166 86 178 100 194 112" ' + st + ' stroke-width="7"/><path d="M246 186 C252 168 250 150 262 136" ' + st + ' stroke-width="7"/>' +
      '<path d="M-10 200 C12 194 28 206 46 212 C58 216 66 214 74 226" ' + st + ' stroke-width="8"/><path d="M120 -6 C118 10 126 20 122 32 C120 40 124 46 130 50" ' + st + ' stroke-width="4"/>' +
      ch(104, 98, 15, 10) + ch(194, 112, 12, 8) + ch(262, 134, 10, 7) + ch(52, 84, 8, 6) + ch(176, 178, 9, 6) + '</svg>';
  }
  // the splash: one burrow that runs the full height of the screen (tunnels weave down both sides and meet at the bottom)
  // wide bands on the desktop (about 6 : 1): a longer tunnel that winds the whole width, with chambers along it
  function burrowWide(st, L, OP, STAR) {
    const ch = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + L + '" fill-opacity="' + (OP * 1.1) + '"/>';
    const S = [[40, 30, 1.2], [130, 20, .9], [250, 40, 1.3], [350, 24, .9], [470, 140, 1.1], [540, 30, .8], [660, 40, 1.2], [760, 130, .9], [880, 110, 1.1], [90, 120, .9], [320, 150, 1], [620, 160, .8]];
    return '<svg viewBox="0 0 900 180" preserveAspectRatio="xMidYMid slice">' +
      (STAR ? S.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + STAR + '" fill-opacity="' + (i % 3 ? .45 : .8) + '"/>').join('') : '') +
      '<path d="M-20 62 C80 52 120 102 200 112 C280 122 320 72 400 66 C480 60 520 102 600 110 C680 118 740 72 820 62 C860 57 890 42 920 32" ' + st + ' stroke-width="11"/>' +
      '<path d="M200 112 C210 140 190 162 214 196" ' + st + ' stroke-width="8"/><path d="M400 66 C410 42 432 20 444 -12" ' + st + ' stroke-width="8"/>' +
      '<path d="M600 110 C622 140 660 150 700 168 C720 178 742 196 762 212" ' + st + ' stroke-width="9"/><path d="M820 62 C830 90 850 102 872 112" ' + st + ' stroke-width="7"/>' +
      '<path d="M300 -10 C298 10 306 22 300 40" ' + st + ' stroke-width="4"/><path d="M-10 150 C30 140 60 160 92 176" ' + st + ' stroke-width="8"/>' +
      ch(200, 112, 16, 10) + ch(400, 66, 14, 9) + ch(600, 110, 15, 10) + ch(820, 62, 12, 8) + ch(700, 168, 11, 7) + ch(872, 112, 9, 6) + '</svg>';
  }
  // a whole desktop screen (16 : 10) for the console's loading screen: tunnels round the edges, the middle left calm for the logo
  function burrowScreen(st, L, OP, STAR) {
    const ch = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + L + '" fill-opacity="' + (OP * 1.1) + '"/>';
    const S = [[40, 30, 1.4], [150, 24, 1], [300, 50, 1.6], [380, 20, 1], [560, 40, 1.4], [700, 26, 1], [760, 70, 1.3], [60, 200, 1.1], [330, 200, 1], [520, 190, 1.2], [760, 230, 1],
      [90, 380, 1.3], [320, 350, .9], [560, 360, 1.1], [760, 360, 1.3], [40, 470, 1], [200, 480, 1.2], [520, 480, 1], [680, 470, 1.3]];
    return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">' +
      (STAR ? S.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + STAR + '" fill-opacity="' + (i % 3 ? .45 : .8) + '"/>').join('') : '') +
      '<path d="M-20 90 C80 80 130 140 220 150 C310 160 350 100 440 92 C530 84 580 140 660 150 C720 156 770 120 820 100" ' + st + ' stroke-width="11"/>' +
      '<path d="M220 150 C230 210 180 250 170 310 C160 370 210 400 260 420 C320 444 380 430 440 440 C520 452 560 480 600 520" ' + st + ' stroke-width="10"/>' +
      '<path d="M660 150 C670 200 710 230 720 280 C728 320 700 350 720 390 C736 420 780 430 820 440" ' + st + ' stroke-width="10"/>' +
      '<path d="M440 92 C450 60 470 40 480 -10" ' + st + ' stroke-width="8"/><path d="M260 420 C250 450 230 470 240 510" ' + st + ' stroke-width="8"/>' +
      '<path d="M720 280 C690 290 660 300 642 328" ' + st + ' stroke-width="7"/><path d="M120 -10 C118 10 126 24 120 40" ' + st + ' stroke-width="5"/>' +
      '<path d="M-10 420 C30 410 60 430 92 446" ' + st + ' stroke-width="8"/>' +
      ch(220, 150, 18, 12) + ch(440, 92, 15, 10) + ch(660, 150, 17, 11) + ch(170, 310, 13, 9) + ch(642, 330, 13, 9) + ch(440, 440, 15, 10) + '</svg>';
  }
  function burrowTall(st, L, OP, STAR) {
    const ch = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + L + '" fill-opacity="' + (OP * 1.1) + '"/>';
    const S = [[24, 20, 1.1], [70, 14, .8], [132, 30, 1.3], [180, 18, .9], [240, 34, 1.1], [286, 22, .8], [30, 130, 1], [150, 150, .8], [198, 128, 1.2], [282, 160, .9],
      [20, 250, .8], [96, 236, 1.2], [276, 250, 1], [40, 330, 1.1], [270, 340, .8], [130, 430, .9], [282, 420, 1.2], [20, 420, .9], [56, 560, 1], [150, 560, .8], [262, 580, 1.2], [110, 600, .9], [228, 612, .8]];
    return '<svg viewBox="0 0 300 620" preserveAspectRatio="xMidYMid slice">' +
      (STAR ? S.map(([x, y, r], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + STAR + '" fill-opacity="' + (i % 3 ? .45 : .8) + '"/>').join('') : '') +
      '<path d="M-12 44 C40 32 70 72 110 82 C150 92 170 62 210 72 C250 82 270 122 312 120" ' + st + ' stroke-width="10"/>' +
      '<path d="M110 82 C100 122 60 142 50 190 C42 230 70 252 60 292 C52 332 20 350 -12 362" ' + st + ' stroke-width="9"/>' +
      '<path d="M210 72 C222 122 260 150 262 200 C264 242 240 262 250 302 C258 342 286 360 312 372" ' + st + ' stroke-width="9"/>' +
      '<path d="M-12 472 C30 460 60 482 90 502 C120 522 160 512 190 492 C220 472 250 482 280 502 C296 512 304 520 312 524" ' + st + ' stroke-width="10"/>' +
      '<path d="M190 492 C196 532 180 562 190 600 C194 616 200 628 206 640" ' + st + ' stroke-width="8"/>' +
      '<path d="M90 502 C96 462 120 432 110 402" ' + st + ' stroke-width="7"/><path d="M250 302 C236 344 206 380 222 420" ' + st + ' stroke-width="7"/>' +
      '<path d="M150 -6 C148 10 156 22 150 36" ' + st + ' stroke-width="4"/><path d="M-10 590 C20 580 40 600 62 612" ' + st + ' stroke-width="8"/>' +
      ch(110, 82, 15, 10) + ch(50, 190, 11, 8) + ch(262, 200, 12, 8) + ch(110, 402, 11, 8) + ch(222, 420, 11, 7) + ch(190, 492, 13, 9) + ch(90, 502, 10, 7) + '</svg>';
  }

  // chat: mole stickers, and reactions as the mole's face only (cropped in, so six moods read even when small)
  const STICKERS = [
    { k: 'hi', pose: 'hello', mood: 'happy', label: 'Hi!' },
    { k: 'thanks', pose: 'carry', mood: 'joy', emote: 'heart', label: 'Thanks!' },
    { k: 'yay', pose: 'cheer', mood: 'joy', emote: 'sparkle', label: 'Yay!' },
    { k: 'omw', pose: 'dig', mood: 'happy', label: 'On my way' },
    { k: 'love', pose: 'stand', mood: 'love', emote: 'heart', label: 'Love it' },
    { k: 'whoa', pose: 'hole', mood: 'wow', emote: '!', label: 'Whoa' },
    { k: 'hmm', pose: 'peek', mood: 'happy', emote: '?', label: 'Hmm?' },
    { k: 'night', pose: 'sleep', emote: 'zz', label: 'Night!' }
  ];
  const REACTS = [['happy', 'Like'], ['love', 'Love'], ['joy', 'Haha'], ['wow', 'Wow'], ['sad', 'Sad'], ['wink', 'Wink']];
  const stickerOf = k => STICKERS.find(x => x.k === k) || STICKERS[0];
  const reactFace = (k, size) => mole({ size, pose: 'peek', mood: k === 'cheer' ? 'joy' : k, still: true }).replace('viewBox="0 0 120 120"', 'viewBox="25 22 70 70"');
  function sticker(k, size, still) { const t = stickerOf(k); return '<span class="stk">' + mole({ size, pose: t.pose, mood: t.mood, emote: t.emote, still }) + '<b>' + t.label + '</b></span>'; }
  window.Burrowed = Object.assign(window.Burrowed || {}, { mole, wordmark, icon, avatar, intro, burrow, setLook, moleColors: C, STICKERS, REACTS, stickerOf, face: reactFace, sticker });
})();
