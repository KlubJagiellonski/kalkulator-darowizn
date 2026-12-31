import { formatInputValue } from "./formatInputValues";
import type { AmountList, DonationAmounts, Values } from "../types/type";

export const defaultAmounts: AmountList = { options: [200, 500, 1000, 2500], selected: 500 };

const amountCeiling = 100_000_000;
const formatLimit = (maximum: number) => formatInputValue(maximum.toFixed(2)).replace(".", ",");

export function incomeLimitError({ income, incomePeriod }: Values) {
  const monthly = incomePeriod === "monthly";
  const ceiling = amountCeiling / (monthly ? 12 : 1);
  if (income === undefined || income < ceiling) return undefined;
  const maximum = (Math.ceil(ceiling * 100) - 1) / 100;
  return `Maksymalna kwota ${monthly ? "miesięczna" : "roczna"} to ${formatLimit(maximum)} zł.`;
}

export function donationAmountError(values: Values) {
  if ((values.donationAmount ?? 0) >= amountCeiling) {
    return `Maksymalna kwota darowizny to ${formatLimit(amountCeiling - 0.01)} zł.`;
  }
  const custom = values.amounts?.[values.donationPerid ?? "once"].custom;
  if (custom && belowCustomMinimum(values)) {
    return `Minimalna kwota darowizny to ${formatInputValue(String(custom.minimum))} zł.`;
  }
}

export function belowCustomMinimum(values: Values) {
  const custom = values.amounts?.[values.donationPerid ?? "once"].custom;
  return !!custom?.enabled && !!values.customAmountInput && (values.donationAmount ?? 0) < custom.minimum;
}

function validList(value: unknown): value is AmountList {
  if (!value || typeof value !== "object" || !("options" in value) || !("selected" in value)) return false;
  if ("custom" in value) {
    const { custom } = value;
    if (!custom || typeof custom !== "object"
      || !("enabled" in custom) || typeof custom.enabled !== "boolean"
      || !("minimum" in custom) || typeof custom.minimum !== "number"
      || !Number.isInteger(custom.minimum) || custom.minimum < 1 || custom.minimum >= amountCeiling) return false;
  }
  const { options, selected } = value;
  return Array.isArray(options) && options.length >= 2 && options.length <= 6
    && options.every(amount => Number.isInteger(amount) && amount > 0 && amount < amountCeiling)
    && new Set(options).size === options.length && options.includes(selected);
}

function readList(value: unknown, previous: AmountList = defaultAmounts): AmountList {
  if (!validList(value)) return previous;
  const sameOptions = value.options.length === previous.options.length
    && value.options.every((amount, index) => amount === previous.options[index]);
  if (!sameOptions) return value;
  const unchanged = value.selected === previous.selected
    && value.custom?.enabled === previous.custom?.enabled
    && value.custom?.minimum === previous.custom?.minimum;
  return unchanged ? previous : { ...value, options: previous.options };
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
