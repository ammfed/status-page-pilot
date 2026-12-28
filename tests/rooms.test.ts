import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { draw, type InRoom, layout, lines, type Room } from "../src/page/rooms.ts";

const STATES = ["works", "now", "later"] as const;
const LONG = "See what works and what comes next in each part of the whole programme";
const COUNTS = [1, 2, 3, 8, 9, 12, 13, 30];
const WIDTHS = [
  ["a laptop", false, 1200, 14, 8],
  ["a phone", true, 358, 9, 6],
] as const;

/** Parts with titles of 70 letters and all three states in turn. */
const parts = (count: number, state?: InRoom["state"]): InRoom[] =>
  Array.from({ length: count }, (_, index) => ({
    title: `${LONG.slice(0, -2)}${String(index + 1).padStart(2, "0")}`,
    text: index % 4 === 3 ? null : "The time of the last reading, and a warning when it is old.",
    state: state ?? STATES[index % 3] ?? "later",
  }));

const box = ({ x, y, w, h }: Room<InRoom>) => [x, y, w, h];
const right = (room: Room<InRoom>) => room.x + room.w;
const bottom = (room: Room<InRoom>) => room.y + room.h;

for (const count of COUNTS) {
  for (const [where, phone, width, outer, inner] of WIDTHS) {
    const plan = layout(parts(count), phone);
    const { rooms, height } = plan;

    test(`${count} parts on ${where} have one room each, in the order of the spec`, () => {
      assert.equal(LONG.length, 70);
      assert.deepEqual(
        rooms.map((room) => room.part),
        parts(count),
      );
    });

    test(`${count} rooms on ${where} fill the plan, with one wall between two rooms`, () => {
      const floor = rooms.reduce((sum, room) => sum + room.w * room.h, 0);
      for (const [index, room] of rooms.entries()) {
        const edges = [room.x - outer, room.y - outer, width - outer - right(room)];
        assert.ok(Math.min(...edges, height - outer - bottom(room)) >= 0, `room ${index + 1}`);
        // Each side ends at the outer wall or one wall away from another room.
        for (const [side, end, next] of [
          [right(room), width - outer, (other: Room<InRoom>) => other.x],
          [bottom(room), height - outer, (other: Room<InRoom>) => other.y],
        ] as const) {
          const follows = rooms.some((other) => next(other) === side + inner);
          assert.ok(side === end || follows, `room ${index + 1} ends at ${side}`);
        }
        for (const other of rooms.slice(index + 1)) {
          const apart =
            other.x >= right(room) + inner ||
            room.x >= right(other) + inner ||
            other.y >= bottom(room) + inner ||
            room.y >= bottom(other) + inner;
          assert.ok(apart, `rooms ${index + 1} and ${rooms.indexOf(other) + 1} touch`);
        }
      }
      // Nothing but walls is left over: no hole stays between the rooms.
      const walls = (width * height - floor) / (width * height);
      assert.ok(walls < (phone ? 0.32 : 0.22), `${Math.round(walls * 100)} percent is wall`);
    });

    test(`${count} rooms on ${where} stay where they are when a state changes`, () => {
      const [works, later] = [layout(parts(count, "works"), phone), parts(count, "later")];
      assert.deepEqual(works.rooms.map(box), layout(later, phone).rooms.map(box));
      // The one exception: many parts on a phone, where "Now" needs a line of its own.
      if (!(phone && count > 12)) assert.deepEqual(works.rooms.map(box), rooms.map(box));
    });

    test(`the drawing of ${count} parts on ${where} has a wall for each room that is built`, () => {
      const drawing = draw(plan).markup;
      const built = rooms.filter((room) => room.part.state !== "later").length;
      assert.equal(drawing.split('class="wall"').length - 1, built);
      assert.equal(drawing.split('class="floor now"').length - 1, Math.floor((count + 1) / 3));
      assert.match(drawing, new RegExp(`^<svg class="\\w+" viewBox="0 0 ${width} ${height}" `));
      assert.match(drawing, /aria-hidden="true"/);
    });
  }
}

const bands: [count: number, shape: string, rooms: number[]][] = [
  [1, "one band", [1]],
  [2, "one band", [2]],
  [3, "one band", [3]],
  [8, "one band", [8]],
  [9, "one band", [9]],
  [12, "two bands", [6, 6]],
  [13, "two bands, the first with one part more", [7, 6]],
  [30, "four bands", [8, 8, 7, 7]],
];

/** The number of rooms in each band, read from the places alone: a band starts below all rooms above it. */
function roomsInBands(rooms: Room<InRoom>[]): number[] {
  const counts: number[] = [];
  let ends = 0;
  for (const room of rooms.toSorted((one, other) => one.y - other.y)) {
    if (room.y > ends) counts.push(0);
    counts[counts.length - 1] = (counts.at(-1) ?? 0) + 1;
    ends = Math.max(ends, bottom(room));
  }
  return counts;
}

for (const [count, shape, expected] of bands) {
  test(`${count} parts make ${shape} on a laptop`, () => {
    assert.deepEqual(roomsInBands(layout(parts(count), false).rooms), expected);
  });
}

const [WIDE, HALF] = [340, 167];
const rows: [count: number, shape: string, widths: number[]][] = [
  [1, "one room", [WIDE]],
  [2, "a row for each part", [WIDE, WIDE]],
  [3, "a row for each part", [WIDE, WIDE, WIDE]],
  [8, "two blocks of three and one of two", [WIDE, HALF, HALF, HALF, HALF, WIDE, WIDE, WIDE]],
  [9, "three blocks of three", [WIDE, HALF, HALF, HALF, HALF, WIDE, WIDE, HALF, HALF]],
  [13, "a row for each part", Array.from({ length: 13 }, () => WIDE)],
  [30, "a row for each part", Array.from({ length: 30 }, () => WIDE)],
];

for (const [count, shape, widths] of rows) {
  test(`${count} parts make ${shape} on a phone`, () => {
    const { rooms } = layout(parts(count), true);
    assert.deepEqual(
      rooms.map((room) => room.w),
      widths,
    );
    const tops = rooms.map((room) => room.y);
    assert.deepEqual(
      tops,
      tops.toSorted((one, other) => one - other),
    );
  });
}

test("each part has the same share of the floor: a block is as wide as its number of parts", () => {
  const { rooms } = layout(parts(8), false);
  const widths = [0, 3, 6].map((first) => {
    const block = rooms.slice(first, first + 3);
    return Math.max(...block.map(right)) - Math.min(...block.map((room) => room.x));
  });
  // 1156 of floor for 8 parts: 433.5 for three and 289 for two.
  assert.deepEqual(widths, [434, 433, 289]);
});

test("the wide room of a block is above in one block and below in the next", () => {
  const { rooms } = layout(parts(9), false);
  const wide = rooms.filter((room) => room.w > 300).map((room) => rooms.indexOf(room) + 1);
  assert.deepEqual(wide, [1, 6, 7]);
  assert.equal(rooms[0]?.y, 14);
  assert.ok((rooms[5]?.y ?? 0) > (rooms[3]?.y ?? 0));
});

const sizes: [count: number, title: number, text: number, compact: boolean][] = [
  [1, 34, 21, false],
  [3, 34, 21, false],
  [8, 24, 18.5, false],
  [9, 24, 18.5, false],
  [12, 22, 17, false],
  [13, 17.5, 0, true],
  [30, 17.5, 0, true],
];

for (const [count, title, text, compact] of sizes) {
  test(`${count} parts have titles of ${title} pixels on a laptop${compact ? ", and no sentences" : ""}`, () => {
    const plan = layout(parts(count), false);
    assert.deepEqual([plan.type.title, plan.type.text, plan.compact], [title, text, compact]);
    assert.equal(layout(parts(count), true).type.title, compact ? 16 : 18);
  });
}

test("a band is deeper when a title needs more lines, and never lower than its words", () => {
  const short = parts(8).map((part) => ({ ...part, title: "Open the newest release" }));
  assert.equal(layout(short, false).height, 428);
  assert.ok(layout(parts(8), false).height > 428);
  const one = layout([{ title: "Open", text: null, state: "works" }], true);
  assert.deepEqual(one.rooms.map(box), [[9, 9, 340, 76]]);
});

test("a wall is dashed only where the rooms on both of its sides come later", () => {
  const all = (state: InRoom["state"]) => draw(layout(parts(9, state), false)).markup;
  assert.doesNotMatch(all("works"), /class="dash"/);
  assert.doesNotMatch(all("later"), /class="(wall|floor \w+|ground|edge)"/);
  assert.match(all("later"), /class="dash"/);
  // Two rooms that come later beside a room that works: only the wall between those two is dashed.
  const mixed: InRoom[] = parts(3, "later").map((part, index) =>
    index ? part : { ...part, state: "works" },
  );
  assert.equal(draw(layout(mixed, true)).markup.split('class="dash"').length - 1, 6);
});

test("doors join rooms that work, the first room has the front door, and many parts have none", () => {
  const doors = (count: number, phone: boolean, state: InRoom["state"] = "works") =>
    draw(layout(parts(count, state), phone)).markup.split('class="ground"').length - 1 - count;
  // Each room after the first opens to one room before it, and the first opens to the street.
  assert.equal(doors(8, false), 8);
  assert.equal(doors(12, false), 12);
  assert.equal(doors(8, true), 1);
  assert.equal(doors(13, false), 0);
  assert.equal(doors(13, true), 0);
  assert.equal(doors(8, false, "now") + 8, 0);
});

test("a door stands only in a wall that has room for it: else it goes to a room further back", () => {
  const all = parts(9, "works").map((part): InRoom => ({ ...part, title: "Open", text: null }));
  const [first] = all;
  assert.ok(first);
  first.text = "A long sentence makes this room deep. ".repeat(12).trim();
  const plan = layout(all, false);
  const [wide, , beside, next] = plan.rooms;
  assert.ok(wide && beside && next);
  // The fourth room touches the third for a few pixels, and the first for most of its depth.
  assert.ok(bottom(next) - beside.y < plan.door);
  const door = new RegExp(`class="ground" x="${next.x - plan.inner - plan.line}" y="(\\d+)"`);
  const top = Number(door.exec(draw(plan).markup)?.[1]);
  assert.ok(top > wide.y && top + plan.door < bottom(wide), `the door at ${top} is in no wall`);
});

// The design drew its own examples with this rule. So the same parts must give the same drawing.
const DESIGN = new URL("../docs/design/variants/", import.meta.url);

async function drawnPlans(file: string) {
  const page = await readFile(new URL(file, DESIGN), "utf8");
  const text = (markup: string) => markup.replaceAll("&nbsp;", " ");
  return [...page.matchAll(/<section class="screen" aria-label="([^"]+)">(.*?)<\/section>/gs)]
    .filter(([, , screen = ""]) => screen.includes('<li class="room'))
    .map(([, name = "", screen = ""]) => ({
      name,
      drawings: [...screen.matchAll(/<svg class="[wp]".*?<\/svg>/g)].map(([svg]) => svg),
      rooms: [...screen.matchAll(/<li class="room (\w+)" style="([^"]+)">(.*?)<\/li>/g)].map(
        ([, state, style = "", words = ""]) => ({
          part: {
            title: text(/<p class="t">(.*?)<\/p>/.exec(words)?.[1] ?? ""),
            text: text(/<p class="g">(.*?)<\/p>/.exec(words)?.[1] ?? "") || null,
            state: state as InRoom["state"],
          },
          places: [...style.matchAll(/--q?[xywd]:(\d+)/g)].map(([, number]) => Number(number)),
        }),
      ),
    }));
}

const drawn = [...(await drawnPlans("k.html")), ...(await drawnPlans("k-states.html"))];

test("the design shows the plan in five states", () => {
  assert.deepEqual(
    drawn.map(({ name, rooms }) => [name, rooms.length]),
    [
      ["Where the project stands", 8],
      ["Finished", 8],
      ["Trouble", 8],
      ["Many parts", 23],
      ["Few parts", 3],
    ],
  );
});

// One room of the design differs. Its estimate let "Set the page up for another project" stand on
// one line with a quarter of a pixel to spare. The real letters ask for two lines, so that room is
// 10 deeper on a laptop, and the room above it 10 lower.
const SAFER: Record<string, Record<number, number[]>> = {
  "Many parts": { 7: [897, 14, 289, 58], 8: [897, 80, 289, 77] },
};

for (const { name, rooms, drawings } of drawn) {
  test(`the ${rooms.length} parts of the design's state "${name}" get the rooms and the drawing of the design`, () => {
    const given = rooms.map((room) => room.part);
    const [laptop, phone] = [layout(given, false), layout(given, true)];
    const safer = SAFER[name] ?? {};
    assert.deepEqual(
      laptop.rooms.map((room, index) => [...box(room), ...box(phone.rooms[index] ?? room)]),
      rooms.map(({ places }, index) => [
        ...(safer[index + 1] ?? places.slice(0, 4)),
        ...places.slice(4),
      ]),
    );
    const named = (svg: string) =>
      svg.replace('class="w"', 'class="laptop"').replace('class="p"', 'class="phone"');
    const [onLaptop = "", onPhone = ""] = drawings.map(named);
    assert.equal(draw(phone).markup, onPhone);
    if (!SAFER[name]) assert.equal(draw(laptop).markup, onLaptop);
  });
}

test("a title gets the lines that its real letters need, also where the design's estimate is too low", () => {
  // 558 wide at 17.5 pixels, in a room with 554 for it. The estimate of the design says 553.
  const title = "See what works and what comes next in each part of the whole programme";
  assert.equal(lines(title, 554, 17.5), 2);
  assert.equal(lines(title, 580, 17.5), 1);
  assert.equal(lines("WWW MMM WWW MMM", 180, 17.5), 2);
});

test("a word that is longer than a line takes the lines that it breaks into", () => {
  assert.equal(lines("Internationalisation", 141, 18), 2);
  assert.equal(lines("See AbstractSingletonProxyFactoryBean", 141, 18), 4);
  const long: InRoom = { title: "Internationalisation", text: null, state: "later" };
  const short = { ...long, title: "Translation" };
  const others: InRoom[] = parts(8).map((part) => ({ ...part, title: "Open", text: null }));
  const depth = (part: InRoom) => layout(others.with(1, part), true).rooms[1]?.h ?? 0;
  // One line more of 18 pixels, with the line height of a title.
  assert.equal(depth(long) - depth(short), 21);
});

test("a letter that the typeface does not hold counts as wide as it is high", () => {
  assert.equal(lines("状态页面显示项目进展", 141, 18), 2);
});
