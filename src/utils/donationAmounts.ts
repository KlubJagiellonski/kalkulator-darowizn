import type { AmountList, DonationAmounts } from "../types/type";

export const defaultAmounts: AmountList = { options: [200, 500, 1000, 2500], selected: 500 };

function validList(value: unknown): value is AmountList {
  if (!value || typeof value !== "object" || !("options" in value) || !("selected" in value)) return false;
  const { options, selected } = value;
  return Array.isArray(options) && options.length >= 2 && options.length <= 6
    && options.every(amount => Number.isInteger(amount) && amount > 0 && amount < 100000000)
    && new Set(options).size === options.length && options.includes(selected);
}

function readList(value: unknown, previous: AmountList = defaultAmounts): AmountList {
  if (!validList(value)) return previous;
  const unchanged = value.selected === previous.selected
    && value.options.length === previous.options.length
    && value.options.every((amount, index) => amount === previous.options[index]);
  return unchanged ? previous : value;
}

// A list may temporarily contain an empty field while the editor is open.
export function readAmounts(raw: string | null, previous?: DonationAmounts): DonationAmounts | undefined {
  if (raw === null) return undefined;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return previous;
  }
  const once = readList(data?.once, previous?.once);
  const monthly = readList(data?.monthly, previous?.monthly);
  if (previous?.once === once && previous.monthly === monthly) return previous;
  return { once, monthly };
}
