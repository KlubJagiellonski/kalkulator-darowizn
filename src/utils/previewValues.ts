import { defaultAmounts } from "./donationAmounts"
import type { DonationAmounts, DonationPeriod, Values } from "../types/type"

// Supply only the prerequisites of the visible step, without saving them as answers.
export function previewDefaults(answers: Values, step: number): Partial<Values> {
  const defaults: Partial<Values> = {}
  if (step > 1 && !answers.pit && !answers.cit) defaults.pit = true
  if (step > 2) {
    if (answers.cit) {
      if (!answers.citType) defaults.citType = "cit19"
    } else if (!answers.pitType) {
      defaults.pitType = "scale"
    } else if (answers.pitType === "lumpSum" && !answers.lumpSum) {
      defaults.lumpSum =  { rates: [8.5] }
    }
  }
  if (step === 4 && answers.pitType !== "flat19" && !answers.income) {
    defaults.income = answers.incomePeriod === "monthly" ? 100000 / 12 : 100000
  }
  return defaults
}

// Copy only fields belonging to the edited step. Earlier steps may be displaying examples.
export function getPreviewAnswers(answers: Values, next: Values, step: number): Values {
  switch (step) {
    case 1: {
      const updated = { ...answers, pit: next.pit, cit: next.cit }
      // An unanswered first step uses PIT in the preview.
      if (next.cit === answers.cit) return updated
      return {
        ...updated, pitType: undefined, citType: undefined, lumpSum: undefined,
        income: undefined, incomePeriod: "yearly",
      }
    }
    case 2: {
      if (answers.cit) return { ...answers, citType: next.citType }
      const changed = (answers.pitType ?? "scale") !== next.pitType
      return {
        ...answers,
        pitType: next.pitType,
        lumpSum: next.pitType === "lumpSum" ? next.lumpSum ?? answers.lumpSum : undefined,
        income: changed ? undefined : answers.income,
        incomePeriod: changed ? "yearly" : answers.incomePeriod,
      }
    }
    case 3:
      return { ...answers, income: next.income, incomePeriod: next.incomePeriod }
    default:
      return { ...answers, donationPerid: next.donationPerid }
  }
}

export type PreviewChoices = Partial<Record<DonationPeriod, { amount: number; input?: string }>>

// Forget removed choices in both periods, so re-enabling an option cannot resurrect it.
export function validChoices(choices: PreviewChoices, amounts?: DonationAmounts) {
  let valid = choices
  for (const period of ["once", "monthly"] as const) {
    const choice = choices[period]
    if (!choice) continue
    const list = amounts?.[period] ?? defaultAmounts
    const available = choice.input ? list.custom?.enabled !== false : list.options.includes(choice.amount)
    if (!available) valid = { ...valid, [period]: undefined }
  }
  return valid
}
