import { type Html, html } from "./html.ts";
import { widthOf } from "./letters.ts";

// The rule for the rooms of the floor plan: parts in the order of the spec become rooms, walls and
// doors. It is `docs/design/variants/k.rooms.mjs` with types, and `k.plan.md` beside it says why
// each number is what it is. Units are CSS pixels at the design width: 1200 on a laptop, 358 on a
// phone. The state of a part never changes a place or a size, but for one case: with many parts
// on a phone, the row of the part being made has one line more, for "Now".

export type InRoom = { title: string; text: string | null; state: "works" | "now" | "later" };

type Box = { x: number; y: number; w: number; h: number };

export type Room<Part> = Box & { part: Part };

/** The sizes of the words in a room, and the space round them. */
export type Type = {
  title: number;
  /** The sentence. A phone shows it half a pixel smaller than the rule counts its lines deep. */
  text: number;
  textShown: number;
  state: number;
  padY: number;
  padX: number;
};

export type Plan<Part> = {
  rooms: Room<Part>[];
  width: number;
  height: number;
  /** The outer wall, the wall between two rooms, the line round a floor, and the width of a door. */
  outer: number;
  inner: number;
  line: number;
  door: number;
  phone: boolean;
  /** More than 12 parts: a room holds its title and a short state, and the plan has no doors. */
  compact: boolean;
  type: Type;
};

/** The most parts that still show their sentences. */
export const ROOMY = 12;

const LAPTOP = { width: 1200, outer: 14, inner: 8, line: 3, door: 40 };
const PHONE = { width: 358, outer: 9, inner: 6, line: 2, door: 28 };

// The phone sizes stand in `styles.css` too, because a style sheet cannot read them from here.
function typeFor(count: number, phone: boolean): Type {
  const compact = count > ROOMY;
  if (phone)
    return compact ? type(16, 0, 14.5, 9, 13) : { ...type(18, 16, 15, 11, 13), textShown: 15.5 };
  if (count <= 3) return type(34, 21, 19, 26, 28);
  if (count <= 9) return type(24, 18.5, 16.5, 17, 20);
  return compact ? type(17.5, 0, 15, 8, 14) : type(22, 17, 16, 15, 18);
}

function type(title: number, text: number, state: number, padY: number, padX: number): Type {
  return { title, text, textShown: text, state, padY, padX };
}

/** The width of a text as the design estimated it, as a share of its size. */
function estimateOf(text: string): number {
  let width = 0;
  for (const letter of text) {
    width += /[iljtfrI.,:' ]/.test(letter) ? 0.3 : /[mwMW]/.test(letter) ? 0.76 : 0.505;
  }
  return width;
}

/**
 * The number of lines that a text takes at a width.
 *
 * The design estimated the width of a word from three kinds of letters. That estimate drew the
 * design, so it stays. But it can be too low, and then a title gets a line more than its room has.
 * So the real widths of the letters count the lines again, at the size that the page shows, and
 * the larger number holds. They leave out that letters of a title stand a little closer, which
 * keeps a title on the safe side.
 */
export function lines(text: string | null, width: number, size: number, shown = size): number {
  if (!text) return 0;
  const words = text.split(" ");
  const estimated = wrap(words.map(estimateOf), 0.27, width / size);
  return Math.max(estimated, wrap(words.map(widthOf), widthOf(" "), width / shown));
}

/** Puts words on lines as a browser does: a word that does not fit starts the next line. */
function wrap(words: number[], space: number, width: number): number {
  let count = 1;
  let used = 0;
  for (let wide of words) {
    if (used && used + wide > width) {
      count++;
      used = 0;
    }
    // A word that is longer than a line breaks inside, and a line can end one letter early.
    for (; wide > width && width > 1; wide -= width - 1) count++;
    used += wide + space;
  }
  return count;
}

const range = <Each>(count: number, make: (index: number) => Each) =>
  Array.from({ length: count }, (_, index) => make(index));

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));

/** Three parts make a block, one wide room and two narrow ones. What is left stands two by two. */
function blocks(count: number, rows: boolean): number[] {
  if (count <= 3 || rows) return range(count, () => 1);
  if (count % 3 === 0) return range(count / 3, () => 3);
  if (count % 3 === 2) return [...range((count - 2) / 3, () => 3), 2];
  return [...range((count - 4) / 3, () => 3), 2, 2];
}

/** A block of one band: the depth that its words need, and its rooms once the band has a depth. */
type Block<Part> = { depth: number; put: (depth: number) => Room<Part>[] };

export function layout<Part extends InRoom>(parts: Part[], phone: boolean): Plan<Part> {
  const count = parts.length;
  const compact = count > ROOMY;
  const { width, outer, inner, line, door } = phone ? PHONE : LAPTOP;
  const sizes = typeFor(count, phone);

  /** The depth that the words of a part take in a room of this width. */
  const need = (part: Part, wide: number) => {
    const text = wide - 2 * sizes.padX;
    const head = lines(part.title, text - (phone && compact ? 48 : 0), sizes.title) * sizes.title;
    const title = 2 * sizes.padY + head * 1.14;
    if (compact) return title + (phone && part.state !== "now" ? 0 : sizes.state * 1.25 + 3);
    const sentence = lines(part.text, text, sizes.text, sizes.textShown) * sizes.text * 1.28;
    // The longest state, with a date that does not break, so that a room keeps its depth.
    const state = lines("Works since 28.September.2026", text, sizes.state) * sizes.state * 1.25;
    return title + sentence + 5 + state + 10;
  };

  // Bands: on a laptop up to nine parts stand side by side, on a phone each block is a band.
  const bandCount = Math.ceil(count / 9);
  const bands = phone
    ? count <= 3
      ? range(count, () => [1])
      : blocks(count, compact).map((block) => [block])
    : range(bandCount, (band) => blocks(Math.ceil((count - band) / bandCount), false));
  const least = phone ? 0 : count <= 3 ? 270 : count <= 9 ? 400 : compact ? 0 : 240;

  const rooms: Room<Part>[] = [];
  let next = 0;
  let y = outer;
  let turn = 0;
  for (const band of bands) {
    const shares = band.reduce((sum, block) => sum + block);
    const free = width - 2 * outer - (band.length - 1) * inner;
    let x = outer;
    const made = band.map((size): Block<Part> => {
      // Each part gets the same share of the floor.
      const wide = (free * size) / shares;
      const half = (wide - inner) / 2;
      const own = parts.slice(next, next + size);
      const start = x;
      next += size;
      x += wide + inner;
      const [first, second, third] = own;
      if (!first) return { depth: 0, put: () => [] };
      if (!second) {
        return {
          depth: need(first, wide),
          put: (depth) => [{ part: first, x: start, y: 0, w: wide, h: depth }],
        };
      }
      if (!third) {
        const [above, below] = [need(first, wide), need(second, wide)];
        return {
          depth: above + inner + below,
          put: (depth) => {
            const cut = clamp((depth - inner) / 2, above, depth - inner - below);
            return [
              { part: first, x: start, y: 0, w: wide, h: cut },
              { part: second, x: start, y: cut + inner, w: wide, h: depth - inner - cut },
            ];
          },
        };
      }
      // The wide room is above in one block and below in the next.
      const top = turn++ % 2 === 0;
      const broad = top ? first : third;
      const pair = top ? [second, third] : [first, second];
      const forBroad = need(broad, wide);
      const forPair = Math.max(...pair.map((part) => need(part, half)));
      return {
        depth: forBroad + inner + forPair,
        put: (depth) => {
          const cut = clamp((depth - inner) / 3, forBroad, depth - inner - forPair);
          const rest = depth - inner - cut;
          const one = { part: broad, x: start, y: top ? 0 : rest + inner, w: wide, h: cut };
          const two = pair.map((part, place) => ({
            part,
            x: start + place * (half + inner),
            y: top ? cut + inner : 0,
            w: half,
            h: rest,
          }));
          return top ? [one, ...two] : [...two, one];
        },
      };
    });
    const depth = Math.max(least, ...made.map((block) => block.depth));
    for (const block of made) {
      for (const room of block.put(depth)) {
        // Whole pixels, so that lines are sharp.
        const [left, top, right, bottom] = [
          room.x,
          y + room.y,
          room.x + room.w,
          y + room.y + room.h,
        ].map(Math.round) as [number, number, number, number];
        rooms.push({ part: room.part, x: left, y: top, w: right - left, h: bottom - top });
      }
    }
    y = Math.round(y + depth) + inner;
  }
  const height = y - inner + outer;
  return { rooms, width, height, outer, inner, line, door, phone, compact, type: sizes };
}

type Sides = [left: number, top: number, right: number, bottom: number];

type Stretch = { up: boolean; at: number; from: number; to: number };

/** The drawing of a plan: dashed lines, solid walls, floors and doors. It holds no text. */
export function draw({
  rooms,
  width,
  height,
  outer,
  inner,
  line,
  door,
  phone,
  compact,
}: Plan<InRoom>): Html {
  const shapes: Html[] = [];
  const right = (room: Box) => room.x + room.w;
  const bottom = (room: Box) => room.y + room.h;
  const works = (room: Room<InRoom>) => room.part.state === "works";
  const built = rooms.filter((room) => room.part.state !== "later");
  const rect = (kind: string, x0: number, y0: number, x1: number, y1: number) =>
    shapes.push(
      html`<rect class="${kind}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`,
    );
  // The four sides of a room, moved out by `by` where another room follows and to `edge` at the outer wall.
  const sides = (room: Box, by: number, edge: number): Sides => [
    room.x === outer ? edge : room.x - by,
    room.y === outer ? edge : room.y - by,
    right(room) === width - outer ? width - edge : right(room) + by,
    bottom(room) === height - outer ? height - edge : bottom(room) + by,
  ];
  const shells = built.map((room) => sides(room, inner, 0));
  const solid = (x: number, y: number) =>
    shells.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);

  // 1. Dashed walls, where both sides come later. Each piece between two corners is drawn once.
  const walls = new Map<string, Stretch[]>();
  const half = phone ? 0.75 : 1; // half of the line, so that corners close
  const whole = { x: outer, y: outer, w: width - 2 * outer, h: height - 2 * outer };
  for (const room of rooms.length ? rooms : [whole]) {
    const [x0, y0, x1, y1] = sides(room, inner / 2, 1);
    const four: Stretch[] = [
      { up: true, at: x0, from: y0, to: y1 },
      { up: true, at: x1, from: y0, to: y1 },
      { up: false, at: y0, from: x0, to: x1 },
      { up: false, at: y1, from: x0, to: x1 },
    ];
    for (const stretch of four) {
      const key = `${stretch.up ? "v" : "h"}${stretch.at}`;
      walls.set(key, [...(walls.get(key) ?? []), stretch]);
    }
  }
  const dash = phone ? 5 : 8;
  for (const [first, ...others] of walls.values()) {
    if (!first) continue;
    const { up, at } = first;
    const inside = (place: number) => (up ? solid(at, place) : solid(place, at));
    const all = [first, ...others];
    const cuts = [...new Set(all.flatMap((stretch) => [stretch.from, stretch.to]))].sort(
      (one, other) => one - other,
    );
    for (const [index, end] of cuts.slice(1).entries()) {
      let from = cuts[index] ?? end;
      let to = end;
      const drawn = all.some((stretch) => stretch.from <= from && stretch.to >= to);
      if (!drawn || inside((from + to) / 2)) continue; // a solid wall stands here
      // Start at the face of a solid wall.
      if (inside(from)) while (inside(from + 1)) from++;
      else from -= half;
      if (inside(to)) while (inside(to - 1)) to--;
      else to += half;
      // A whole dash at both ends.
      const dashes = Math.max(2, Math.round((to - from + dash * 0.7) / (dash * 1.7)));
      const space = ((to - from - dashes * dash) / (dashes - 1)).toFixed(2);
      const path = up ? `M${at} ${from}V${to}` : `M${from} ${at}H${to}`;
      shapes.push(html`<path class="dash" d="${path}" stroke-dasharray="${dash} ${space}"/>`);
    }
  }

  // 2. Rooms that work or are being made: one solid wall, the line round the floor, the floor.
  for (const shell of shells) rect("wall", ...shell);
  for (const room of built) {
    rect(works(room) ? "ground" : "edge", room.x, room.y, right(room), bottom(room));
    rect(
      `floor ${room.part.state}`,
      room.x + line,
      room.y + line,
      right(room) - line,
      bottom(room) - line,
    );
  }

  // 3. Doors: only between two rooms that work, and one front door. None with many parts.
  // On a phone only the front door.
  const opening = (up: boolean, start: number, from: number, to: number) => {
    const box = (kind: string, less: number, more: number) =>
      up
        ? rect(kind, from - more, start + less, to + more, start + door - less)
        : rect(kind, start + less, from - more, start + door - less, to + more);
    box("ground", 0, line);
    box("floor works", line, line + 1);
  };
  for (const [index, room] of compact || phone ? [] : rooms.entries()) {
    if (!works(room)) continue;
    // To the last room before it that works and that it touches.
    for (const before of rooms.slice(0, index).reverse()) {
      const beside = right(before) + inner === room.x;
      const low = beside
        ? Math.min(bottom(before), bottom(room))
        : Math.min(right(before), right(room));
      const shared = beside
        ? low - Math.max(before.y, room.y)
        : bottom(before) + inner === room.y
          ? low - Math.max(before.x, room.x)
          : 0;
      if (!works(before) || shared < door + 30) continue;
      const back = beside ? Math.min(70, Math.round((shared - door) / 2)) : 20;
      opening(
        beside,
        low - door - back,
        beside ? right(before) : bottom(before),
        beside ? room.x : room.y,
      );
      break;
    }
  }
  const [entrance] = rooms;
  if (!compact && entrance && works(entrance)) {
    // The front door is open: the floor runs through to the street.
    const start = bottom(entrance) - (phone ? 14 : 20) - door;
    rect("ground", 0, start, outer + line, start + door);
    rect("floor works", 0, start + line, outer + line + 1, start + door - line);
  }
  return html`<svg class="${phone ? "phone" : "laptop"}" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${shapes}</svg>`;
}
