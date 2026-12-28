// How wide the letters of the page's typeface are. The rule for the rooms counts lines with them.
// Each number is the widest advance of one letter in the weights 400, 600 and 650 of Sofia Sans,
// in thousandths of the type size. `tests/browser/see-the-parts.spec.ts` measures the typeface
// in a browser and fails when a number here is not the one of the file in `fonts/`.

/** The first letter of a row, and the widths of the letters from there on. */
export const WIDTHS: [first: number, widths: number[]][] = [
  // From the space to the tilde.
  [
    0x20,
    [
      210, 249, 362, 610, 630, 945, 676, 200, 276, 276, 414, 600, 255, 490, 255, 387, 590, 473, 548,
      558, 562, 537, 581, 543, 586, 591, 252, 260, 600, 600, 600, 484, 1000, 579, 584, 641, 647,
      538, 513, 658, 666, 264, 274, 610, 484, 781, 667, 649, 555, 649, 610, 571, 542, 649, 600, 865,
      570, 555, 553, 277, 387, 277, 519, 543, 234, 502, 539, 524, 545, 527, 377, 519, 558, 242, 243,
      509, 242, 845, 558, 542, 540, 544, 363, 469, 392, 545, 509, 734, 497, 508, 470, 283, 260, 283,
      600,
    ],
  ],
  // Latin letters with marks, from the space that does not break to U+017F.
  [
    0xa0,
    [
      210, 249, 630, 630, 633, 633, 260, 492, 363, 716, 399, 509, 600, 0, 598, 288, 391, 600, 425,
      425, 234, 556, 619, 266, 220, 425, 403, 509, 969, 1014, 956, 480, 579, 579, 579, 579, 579,
      579, 843, 641, 538, 538, 538, 538, 264, 264, 264, 264, 647, 667, 649, 649, 649, 649, 649, 600,
      649, 649, 649, 649, 649, 555, 555, 555, 502, 502, 502, 502, 502, 502, 786, 524, 527, 527, 527,
      527, 242, 242, 242, 242, 534, 558, 542, 542, 542, 542, 542, 600, 542, 545, 545, 545, 545, 508,
      540, 508, 579, 502, 579, 502, 579, 502, 641, 524, 722, 444, 641, 524, 641, 524, 647, 545, 647,
      547, 538, 527, 667, 444, 538, 527, 538, 527, 538, 527, 778, 500, 658, 519, 658, 519, 658, 519,
      778, 556, 666, 560, 389, 278, 264, 242, 389, 278, 264, 242, 264, 242, 538, 485, 500, 333, 610,
      509, 509, 484, 242, 484, 242, 484, 243, 667, 396, 484, 245, 667, 558, 667, 558, 667, 558, 729,
      667, 558, 649, 542, 778, 500, 649, 542, 882, 844, 610, 363, 610, 363, 610, 363, 571, 469, 556,
      389, 571, 469, 571, 469, 542, 392, 542, 403, 542, 392, 722, 556, 649, 545, 722, 556, 649, 545,
      649, 545, 649, 545, 865, 734, 555, 508, 555, 553, 470, 553, 470, 553, 470, 278,
    ],
  ],
];

// A letter that the typeface does not hold comes from another one. Most are narrower than this.
const UNKNOWN = 1000;

/** The width of a text on one line, as a share of its size. Never less than a browser needs. */
export function widthOf(text: string): number {
  let width = 0;
  for (const letter of text) width += widthOfLetter(letter.codePointAt(0) ?? 0);
  return width / 1000;
}

function widthOfLetter(code: number): number {
  for (const [first, widths] of WIDTHS) {
    const width = widths[code - first];
    if (width !== undefined) return width;
  }
  return UNKNOWN;
}
