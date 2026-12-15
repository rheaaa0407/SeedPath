import { describe, expect, it } from "vitest";
import { withoutInventedNumbers } from "./ai";

describe("withoutInventedNumbers", () => {
  const source = "I sold 60 cakes. 1,200 people follow me.";

  it("removes sentences with numbers the founder did not write", () => {
    expect(
      withoutInventedNumbers("Start small. You could earn $5,000 a month. Keep going!", source),
    ).toBe("Start small. Keep going!");
  });

  it("keeps the founder's own numbers", () => {
    const text = "You already sold 60 cakes. You have 1200 followers.";
    expect(withoutInventedNumbers(text, source)).toBe(text);
  });

  it("returns an empty string when nothing is left", () => {
    expect(withoutInventedNumbers("Expect 35% growth.", source)).toBe("");
  });
});
