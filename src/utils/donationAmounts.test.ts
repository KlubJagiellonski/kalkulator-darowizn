import { describe, expect, it } from "vitest";
import { defaultAmounts, readAmounts } from "./donationAmounts";

const once = { options: [200, 400, 800], selected: 400 };
const monthly = { options: [25, 50], selected: 25 };

describe("donation amount configuration", () => {
  it("keeps the existing widget defaults without a configuration", () => {
    expect(readAmounts(null)).toBeUndefined();
    expect(readAmounts("{}")).toEqual({ once: defaultAmounts, monthly: defaultAmounts });
  });

  it("reads separate defaults and options for each period", () => {
    expect(readAmounts(JSON.stringify({ once, monthly }))).toEqual({ once, monthly });
  });

  it("preserves the last usable list while the other one changes", () => {
    const next = { options: [50, 100], selected: 100 };
    for (const options of [[400, null], [400, 400], [0, 400], [1, 2], [400, 12.5]]) {
      const raw = JSON.stringify({ once: { options, selected: 400 }, monthly: next });
      expect(readAmounts(raw, { once, monthly })).toEqual({ once, monthly: next });
    }
  });
});
