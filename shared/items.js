/* Item pictures in the mole's sticker style (navy outline, soft fills), used instead of emoji.
   Burrowed.item(key, size) returns an SVG; Burrowed.pic(post, size, n) returns the post's real photo n if it has one. Keys: drill, bed, sewing, tent, lamp, ladder, carseat, fan, washer, bike, book, chairs, box. */
(function () {
  const K = '#1E2F6E', W = 'stroke="' + K + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const ART = {
    drill: '<path d="M14 20 H44 C49 20 50 24 50 27 C50 30 49 34 44 34 H28 L24 52 H14 L18 34 H14 Z" fill="#5B7FE8" ' + W + '/><path d="M50 25 H58" ' + W + ' stroke-width="4"/><rect x="12" y="50" width="16" height="7" rx="2" fill="#FFD166" ' + W + '/><circle cx="35" cy="27" r="3" fill="#fff" ' + W + ' stroke-width="1.8"/>',
    bed: '<rect x="8" y="30" width="48" height="14" rx="3" fill="#E3EBFF" ' + W + '/><path d="M8 18 V52 M56 30 V52" ' + W + ' stroke-width="4"/><rect x="11" y="24" width="14" height="8" rx="3" fill="#fff" ' + W + '/><path d="M8 44 H56" ' + W + '/>',
    sewing: '<path d="M10 50 H54 V44 H44 V22 C44 16 40 14 34 14 H16 C12 14 10 16 10 20 V28 H34 V44 H10 Z" fill="#E3EBFF" ' + W + '/><path d="M18 28 V40" ' + W + '/><circle cx="48" cy="18" r="6" fill="#FF8F70" ' + W + '/><path d="M8 50 H56" ' + W + ' stroke-width="3"/>',
    tent: '<path d="M8 52 L32 14 L56 52 Z" fill="#FFD166" ' + W + '/><path d="M32 14 L32 52 M24 52 L32 34 L40 52" fill="#F97316" ' + W + '/><path d="M4 52 H60" ' + W + '/>',
    lamp: '<path d="M22 10 H42 L48 28 H16 Z" fill="#FFD166" ' + W + '/><path d="M32 28 V50 M22 52 H42" ' + W + ' stroke-width="3"/><path d="M24 34 C28 38 36 38 40 34" stroke="#FFD166" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>',
    ladder: '<path d="M20 8 L14 56 M44 8 L50 56" ' + W + ' stroke-width="3.4"/><path d="M19 18 H45 M18 28 H46 M17 38 H47 M16 48 H48" ' + W + '/><rect x="18" y="6" width="28" height="6" rx="2" fill="#5B7FE8" ' + W + '/>',
    carseat: '<path d="M18 50 C10 50 8 42 10 34 L14 16 C15 11 21 10 24 14 L30 30 H44 C50 30 54 34 54 40 V44 C54 48 51 50 47 50 Z" fill="#5B7FE8" ' + W + '/><path d="M18 22 L22 40 H44" fill="none" stroke="#E3EBFF" stroke-width="3" stroke-linecap="round"/><path d="M14 50 C16 56 48 56 50 50" fill="none" ' + W + '/><path d="M26 30 C26 22 44 18 50 28" fill="none" ' + W + ' stroke-width="3.4"/><circle cx="21" cy="18" r="2.4" fill="#FFD166"/>',
    fan: '<circle cx="32" cy="24" r="16" fill="#E3EBFF" ' + W + '/><path d="M32 24 C30 14 38 12 38 18 Z M32 24 C42 24 42 32 36 31 Z M32 24 C28 32 22 30 24 26 Z" fill="#5B7FE8" ' + W + ' stroke-width="1.8"/><path d="M32 40 V52 M22 54 H42" ' + W + ' stroke-width="3"/>',
    washer: '<rect x="12" y="20" width="24" height="30" rx="5" fill="#FFD166" ' + W + '/><circle cx="18" cy="52" r="4" fill="#fff" ' + W + '/><circle cx="32" cy="52" r="4" fill="#fff" ' + W + '/><path d="M36 30 C46 30 44 18 52 16 L56 14" fill="none" ' + W + '/><path d="M56 10 L60 18" ' + W + '/>',
    bike: '<circle cx="16" cy="40" r="10" fill="none" ' + W + '/><circle cx="48" cy="40" r="10" fill="none" ' + W + '/><path d="M16 40 L26 22 H40 L48 40 M26 22 L32 40 L40 22 M24 16 H30" fill="none" ' + W + '/><rect x="26" y="26" width="8" height="6" rx="1.5" fill="#FFD166" ' + W + ' stroke-width="1.8"/>',
    book: '<path d="M12 12 H44 C48 12 50 14 50 18 V52 H18 C14 52 12 50 12 46 Z" fill="#5B7FE8" ' + W + '/><path d="M18 46 H50" ' + W + '/><path d="M20 22 H42 M20 28 H36" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
    chairs: '<path d="M14 54 L26 30 M30 54 L18 30 M14 30 H30 M16 20 H28 V30" fill="none" ' + W + '/><path d="M36 54 L48 30 M52 54 L40 30 M36 30 H52 M38 20 H50 V30" fill="none" ' + W + '/><rect x="16" y="18" width="12" height="8" rx="2" fill="#F97316" ' + W + '/><rect x="38" y="18" width="12" height="8" rx="2" fill="#F97316" ' + W + '/>',
    box: '<path d="M10 22 L32 12 L54 22 V44 L32 54 L10 44 Z" fill="#FFD166" ' + W + '/><path d="M10 22 L32 32 L54 22 M32 32 V54" fill="none" ' + W + '/>'
  };
  function item(key, size) {
    size = size || 56;
    return '<svg class="item-art" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">' + (ART[key] || ART.box) + '</svg>';
  }
  const CAT = { Tools: 'drill', Home: 'lamp', Furniture: 'bed', Kids: 'carseat', Outdoors: 'tent', Books: 'book', Other: 'box' };
  const catArt = c => CAT[c] || 'box';
  /* A post's picture: its real photo n (from shared/img) if it has one, otherwise the drawing.
     Only a few demo posts have real photos; the rest stay drawn on purpose. */
  function pic(p, size, n) {
    const f = p.photos && p.photos.length ? p.photos[Math.min(n || 0, p.photos.length - 1)] : null;
    if (f) return '<img class="item-photo" src="../shared/img/' + f + '" alt="' + String(p.title).replace(/"/g, '&quot;') + '">';
    return item(p.art || catArt(p.cat), size);
  }
  window.Burrowed = Object.assign(window.Burrowed || {}, { item, pic, itemKeys: Object.keys(ART), catArt });
})();
