import { describe, expect, it } from "vitest";
import { belowCustomMinimum, defaultAmounts, readAmounts } from "./donationAmounts";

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

describe("custom donation amounts", () => {
  const amounts = {
    once: { ...once, custom: { enabled: true, minimum: 500 } },
    monthly: { ...monthly, custom: { enabled: true, minimum: 10 } },
  };
  const values = { pit: true, cit: false, amounts };

  it("applies the minimum only to typed amounts and compares grosze per payment", () => {
    expect(belowCustomMinimum({ ...values, donationAmount: 200 })).toBe(false);
    expect(belowCustomMinimum({ ...values, customAmountInput: "200", donationAmount: 200 })).toBe(true);
    const recurring = { ...values, donationPerid: "monthly" as const };
    for (const amount of [0, 9.99, 10, 10.01]) {
      expect(belowCustomMinimum({
        ...recurring, customAmountInput: String(amount), donationAmount: amount,
      })).toBe(amount < 10);
    }
  });

  it("updates custom settings independently of the preset options", () => {
    const changed = { ...once, custom: { enabled: false, minimum: 500 } };
    const next = readAmounts(JSON.stringify({ ...amounts, once: changed }), amounts);
    expect(next?.once.custom).toEqual(changed.custom);
    expect(next?.once.options).toBe(once.options);
    expect(next?.monthly).toBe(amounts.monthly);
  });

  it("keeps the previous configuration on an invalid minimum", () => {
    for (const minimum of [null, 0, -1, 1.5, 100000000]) {
      const raw = JSON.stringify({ once: { ...once, custom: { enabled: true, minimum } } });
      expect(readAmounts(raw, amounts)).toBe(amounts);
    }
  });
});
