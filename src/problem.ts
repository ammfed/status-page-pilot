/** Something that a builder can correct. Its message is one sentence that says what is wrong and what to do. */
export class Problem extends Error {
  override name = "Problem";
}
