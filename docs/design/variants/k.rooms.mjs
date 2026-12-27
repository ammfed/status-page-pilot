// The rule for the rooms: parts in the order of the plan -> rooms, walls, doors, windows.
// A part is { title, text?, state: 'works' | 'now' | 'later' }. The state never changes a place or a size.
// Units are CSS px at the design width: 1200 on a laptop, 358 on a phone.
const em = s => [...s].reduce((w, c) => w + (/[iljtfrI.,:' ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.76 : 0.505), 0);
export const lines = (text, width, size) => {
  let n = 1, used = 0;
  for (const word of (text || '').split(' ')) {
    const w = em(word) * size;
    if (used && used + w > width) { n++; used = 0; }
    used += w + 0.27 * size;
  }
  return text ? n : 0;
};
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

export function layout(parts, phone) {
  const n = parts.length, compact = n > 12, W = phone ? 358 : 1200;   // many parts: title and state only
  const [T, t, gap, D, off] = phone ? [9, 6, 2, 28, 12] : [14, 8, 3, compact ? 28 : 40, compact ? 12 : 20]; // outer wall, inner wall, line of light, door, door to corner
  const type = phone ? (compact ? [16, 0, 14.5, 9, 13] : [18, 15.5, 15, 11, 13])          // title, sentence, state, padding
    : n <= 3 ? [34, 21, 19, 26, 28] : n <= 9 ? [24, 17, 16.5, 17, 20] : compact ? [17.5, 0, 15, 9, 14] : [22, 16.5, 16, 15, 18];
  const [fs, fx, fw, py, px] = type;
  const need = (p, w) => {                                   // the height that the words of a part take
    const inner = w - 2 * px, head = lines(p.title, inner - (phone && compact ? 48 : 0), fs) * fs * 1.14;
    if (compact) return 2 * py + head + (phone ? 0 : fw * 1.25 + 3);
    return 2 * py + head + lines(p.text, inner, fx) * fx * 1.28 + 5 + lines('Works since 28.September.2026', inner, fw) * fw * 1.25 + 10;
  };
  // Blocks: three parts make a block, one wide room and two narrow ones. What is left stands two by two.
  const blocks = k => k <= 3 || (phone && compact) ? range(k, () => 1) : k % 3 === 0 ? range(k / 3, () => 3) : k % 3 === 2 ? [...range((k - 2) / 3, () => 3), 2] : [...range((k - 4) / 3, () => 3), 2, 2];
  // Bands: on a laptop up to nine parts stand side by side, on a phone each block is a band.
  const m = Math.ceil(n / 9), bands = phone ? (n <= 3 ? range(n, () => [1]) : blocks(n).map(b => [b])) : range(m, i => blocks(Math.ceil((n - i) / m)));
  const rooms = []; let i = 0, y = T, turn = 0;
  for (const band of bands) {
    const count = band.reduce((a, b) => a + b), free = W - 2 * T - (band.length - 1) * t; let x = T;
    const made = band.map(k => {                             // each part gets the same share of the floor
      const w = free * k / count, half = (w - t) / 2, ps = parts.slice(i, i += k), x0 = x; x += w + t;
      if (k === 1) return { h: need(ps[0], w), put: h => [[ps[0], x0, 0, w, h]] };
      if (k === 2) { const [a, b] = ps.map(p => need(p, w)); return { h: a + t + b, put: h => { const c = clamp((h - t) / 2, a, h - t - b); return [[ps[0], x0, 0, w, c], [ps[1], x0, c + t, w, h - t - c]]; } }; }
      const first = turn++ % 2 === 0, wide = first ? ps[0] : ps[2], pair = first ? ps.slice(1) : ps.slice(0, 2);   // the wide room is above, then below
      const a = need(wide, w), b = Math.max(...pair.map(p => need(p, half)));
      return { h: a + t + b, put: h => {
        const c = clamp((h - t) / 3, a, h - t - b), d = h - t - c, W3 = [wide, x0, first ? 0 : d + t, w, c];
        const two = pair.map((p, j) => [p, x0 + j * (half + t), first ? c + t : 0, half, d]);
        return first ? [W3, ...two] : [...two, W3];
      } };
    });
    const h = Math.max(phone ? 0 : n <= 3 ? 270 : n <= 9 ? 436 : compact ? 0 : 270, ...made.map(b => b.h));
    made.forEach(b => b.put(h).forEach(([p, rx, ry, w, rh]) => rooms.push({ ...p, x: rx, y: y + ry, w, h: rh })));
    y += h + t;
  }
  return { rooms, W, H: y - t + T, T, t, gap, D, off, phone, compact, type };
}

export function draw({ rooms, W, H, T, t, gap, D, off, phone }) {
  const o = [], f = v => +v.toFixed(1), near = (a, b) => Math.abs(a - b) < 1;
  const rect = (c, x0, y0, x1, y1) => o.push(`<rect class="${c}" x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}"/>`);
  const line = (c, x0, y0, x1, y1, more = '') => o.push(`<path class="${c}" d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}"${more}/>`);
  const dashed = (x0, y0, x1, y1) => [[x0, y0, x1, y0], [x0, y1, x1, y1], [x0, y0, x0, y1], [x1, y0, x1, y1]].forEach(([a, b, c, d]) => {
    const len = c - a + d - b, dash = phone ? 5 : 9, k = Math.max(2, Math.round((len + dash * 0.7) / (dash * 1.7)));
    line('dash', a, b, c, d, ` stroke-dasharray="${dash} ${((len - k * dash) / (k - 1)).toFixed(2)}"`);   // a whole dash at both ends
  });
  const of = s => rooms.filter(r => r.state === s), X = r => r.x + r.w, Y = r => r.y + r.h;
  const wall = (c, r, s) => rect(c, near(r.x, T) ? s : r.x - t + s, near(r.y, T) ? s : r.y - t + s, near(X(r), W - T) ? W - s : X(r) + t - s, near(Y(r), H - T) ? H - s : Y(r) + t - s);
  const floor = (c, r) => rect(c, r.x + gap, r.y + gap, X(r) - gap, Y(r) - gap);
  // Later: dashed lines. Now: a wall in outline, not yet solid. Works: a solid wall, drawn last, so it wins a shared wall.
  if (!rooms.length) dashed(T, T, W - T, H - T);
  if (!rooms.length || of('later').length) dashed(1, 1, W - 1, H - 1);
  of('later').forEach(r => dashed(r.x + gap, r.y + gap, X(r) - gap, Y(r) - gap));
  of('now').forEach(r => { wall('hollow', r, 0.7); rect('hollow', r.x, r.y, X(r), Y(r)); floor('floor now', r); });
  of('works').forEach(r => wall('wall', r, 0));
  of('works').forEach(r => { rect('ground', r.x, r.y, X(r), Y(r)); floor('floor works', r); });
  // Doors: the same gap everywhere. Each room opens to the last room before it that it touches; room 1 opens to the street.
  const door = (up, a, p, q, A, B) => {                      // up: the wall runs up and down; a: start of the gap; p..q: the wall
    const box = (c, m, g, h) => up ? rect(c, p - g, a + m, q + h, a + D - m) : rect(c, a + m, p - g, a + D - m, q + h);
    box('ground', 0, !A ? 1 : A.state === 'later' ? gap + 1 : gap, B.state === 'later' ? gap + 1 : gap);
    if (A?.state === 'works' && B.state === 'works') return box('floor works', gap, gap + 1, gap + 1);
    const c = A?.state === B.state && B.state === 'later' || (!A && B.state === 'later') ? 'thin pale' : 'thin';
    const s = A?.state === 'later' ? p - gap : p, e = B.state === 'later' ? q + gap : q;
    [a, a + D].forEach(k => up ? line(c, s, k, e, k) : line(c, k, s, k, e));
  };
  rooms.forEach((B, i) => {
    for (let j = i - 1; j >= 0; j--) {
      const A = rooms[j], up = near(X(A) + t, B.x), room = up ? Math.min(Y(A), Y(B)) - Math.max(A.y, B.y) : near(Y(A) + t, B.y) ? Math.min(X(A), X(B)) - Math.max(A.x, B.x) : 0;
      if (room >= D + 8) return door(up, (up ? Math.min(Y(A), Y(B)) : Math.min(X(A), X(B))) - Math.min(off, (room - D) / 2) - D, up ? X(A) : Y(A), up ? B.x : B.y, A, B);
    }
    if (i === 0) phone ? door(false, W - T - off - D, 0, T, null, B) : door(true, Y(B) - off - D, 0, T, null, B);
  });
  // Windows: one for each room that works and touches a long outer wall.
  of('works').forEach(r => {
    const p = phone ? (near(X(r), W - T) ? W - T : near(r.x, T) ? 0 : null) : near(r.y, T) ? 0 : near(Y(r), H - T) ? H - T : null;
    if (p === null) return;
    const [s, l] = phone ? [r.y, r.h] : [r.x, r.w], len = Math.min(phone ? 44 : 110, l * 0.44), a = s + (l - len) / 2, b = a + len;
    phone ? rect('glass', p + 0.7, a, p + T - 0.7, b) : rect('glass', a, p + 0.7, b, p + T - 0.7);
    phone ? line('thin', p + T / 2, a, p + T / 2, b) : line('thin', a, p + T / 2, b, p + T / 2);
  });
  return `<svg class="${phone ? 'p' : 'w'}" viewBox="0 0 ${f(W)} ${f(H)}" aria-hidden="true" focusable="false">${o.join('')}</svg>`;
}
