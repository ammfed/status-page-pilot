// The rule for the rooms: parts in the order of the plan -> rooms, walls, doors.
// A part is { title, text?, state: 'works' | 'now' | 'later' }. The state never changes a place or a size,
// but for one case: with many parts on a phone, the row of the part being made has one line more, for "Now".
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
  const [T, t, gap, D] = phone ? [9, 6, 2, 28] : [14, 8, 3, 40];   // outer wall, inner wall, line of light, door
  const type = phone ? (compact ? [16, 0, 14.5, 9, 13] : [18, 16, 15, 11, 13])          // title, sentence, state, padding
    : n <= 3 ? [34, 21, 19, 26, 28] : n <= 9 ? [24, 18.5, 16.5, 17, 20] : compact ? [17.5, 0, 15, 8, 14] : [22, 17, 16, 15, 18];
  const [fs, fx, fw, py, px] = type;
  const need = (p, w) => {                                   // the height that the words of a part take
    const inner = w - 2 * px, head = lines(p.title, inner - (phone && compact ? 48 : 0), fs) * fs * 1.14;
    if (compact) return 2 * py + head + (phone && p.state !== 'now' ? 0 : fw * 1.25 + 3);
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
    const h = Math.max(phone ? 0 : n <= 3 ? 270 : n <= 9 ? 400 : compact ? 0 : 240, ...made.map(b => b.h));
    made.forEach(b => b.put(h).forEach(([p, rx, ry, w, rh]) => {
      const [a, b, c, d] = [rx, y + ry, rx + w, y + ry + rh].map(Math.round);   // whole pixels, so that lines are sharp
      rooms.push({ ...p, x: a, y: b, w: c - a, h: d - b });
    }));
    y = Math.round(y + h) + t;
  }
  return { rooms, W, H: y - t + T, T, t, gap, D, phone, compact, type };
}

export function draw({ rooms, W, H, T, t, gap, D, phone, compact }) {
  const o = [], X = r => r.x + r.w, Y = r => r.y + r.h, works = r => r?.state === 'works', built = r => r.state !== 'later';
  const rect = (c, x0, y0, x1, y1) => o.push(`<rect class="${c}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`);
  // The four sides of a room, moved out by `inner` where another room follows and to `edge` at the outer wall.
  const sides = (r, inner, edge) => [r.x === T ? edge : r.x - inner, r.y === T ? edge : r.y - inner, X(r) === W - T ? W - edge : X(r) + inner, Y(r) === H - T ? H - edge : Y(r) + inner];
  const shells = rooms.filter(built).map(r => sides(r, t, 0));
  const solid = (x, y) => shells.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
  // 1. Dashed walls, where both sides come later. Each piece between two corners is drawn once.
  const walls = {}, half = phone ? 0.75 : 1;   // half of the line, so that corners close
  (rooms.length ? rooms : [{ x: T, y: T, w: W - 2 * T, h: H - 2 * T }]).forEach(r => {
    const [a, b, c, d] = sides(r, t / 2, 1);
    [['v', a, b, d], ['v', c, b, d], ['h', b, a, c], ['h', d, a, c]].forEach(([k, at, from, to]) => (walls[k + at] ??= []).push({ up: k === 'v', at, from, to }));
  });
  Object.values(walls).forEach(list => {
    const cuts = [...new Set(list.flatMap(s => [s.from, s.to]))].sort((a, b) => a - b), { up, at } = list[0];
    cuts.slice(1).forEach((end, i) => {
      const on = list.filter(s => s.from <= cuts[i] && s.to >= end), inside = v => up ? solid(at, v) : solid(v, at);
      let a = cuts[i], b = end;
      if (!on.length || inside((a + b) / 2)) return;          // a solid wall stands here
      if (inside(a)) { while (inside(a + 1)) a++; } else a -= half;   // start at the face of a solid wall
      if (inside(b)) { while (inside(b - 1)) b--; } else b += half;
      const dash = phone ? 5 : 8, k = Math.max(2, Math.round((b - a + dash * 0.7) / (dash * 1.7))), space = ((b - a - k * dash) / (k - 1)).toFixed(2);   // a whole dash at both ends
      o.push(`<path class="dash" d="${up ? `M${at} ${a}V${b}` : `M${a} ${at}H${b}`}" stroke-dasharray="${dash} ${space}"/>`);
    });
  });
  // 2. Rooms that work or are being made: one solid wall, the line round the floor (light, or orange), the floor.
  shells.forEach(s => rect('wall', ...s));
  rooms.filter(built).forEach(r => { rect(works(r) ? 'ground' : 'edge', r.x, r.y, X(r), Y(r)); rect('floor ' + r.state, r.x + gap, r.y + gap, X(r) - gap, Y(r) - gap); });
  // 3. Doors: only between two rooms that work, and one front door. None with many parts. On a phone only the front door.
  if (compact) return svg();
  const opening = (up, a, p, q) => {
    const box = (c, m, g) => up ? rect(c, p - g, a + m, q + g, a + D - m) : rect(c, a + m, p - g, a + D - m, q + g);
    box('ground', 0, gap); box('floor works', gap, gap + 1);
  };
  rooms.forEach((B, i) => {
    if (phone || !works(B)) return;
    for (let j = i - 1; j >= 0; j--) {                       // to the last room before it that works and that it touches
      const A = rooms[j], up = X(A) + t === B.x, low = up ? Math.min(Y(A), Y(B)) : Math.min(X(A), X(B)), room = up ? low - Math.max(A.y, B.y) : Y(A) + t === B.y ? low - Math.max(A.x, B.x) : 0;
      if (works(A) && room >= D + 30) return opening(up, low - D - (up ? Math.min(70, Math.round((room - D) / 2)) : 20), up ? X(A) : Y(A), up ? B.x : B.y);
    }
  });
  const r = rooms[0];
  if (works(r)) {                                            // the front door is open: the floor runs through to the street
    const a = Y(r) - (phone ? 14 : 20) - D;
    rect('ground', 0, a, T + gap, a + D); rect('floor works', 0, a + gap, T + gap + 1, a + D - gap);
  }
  return svg();
  function svg() { return `<svg class="${phone ? 'p' : 'w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${o.join('')}</svg>`; }
}
