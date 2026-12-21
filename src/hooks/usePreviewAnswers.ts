import { useState } from "react"
import type { DonationAmounts, DonationPeriod, Values } from "../types/type"
import { defaultAmounts } from "../utils/donationAmounts"
import { getPreviewAnswers, previewDefaults, validChoices, type PreviewChoices } from "../utils/previewValues"

export function usePreviewAnswers(
  answers: Values, step: number, period: DonationPeriod, amounts?: DonationAmounts,
) {
  // Remember one-time and monthly amounts separately.
  // Use the editor's current default until the user picks or enters an amount.
  const [choices, setChoices] = useState<PreviewChoices>({})
  const valid = validChoices(choices, amounts)
  if (valid !== choices) setChoices(valid)

  const defaults = previewDefaults(answers, step)
  const choice = valid[period]
  const values: Values = {
    ...answers,
    ...defaults,
    amounts,
    donationPerid: period,
    donationAmount: choice?.amount ?? (amounts?.[period] ?? defaultAmounts).selected,
    customAmountInput: choice?.input,
  }

  function record(next: Values) {
    if (step === 4 && next.donationPerid === period) {
      // Clearing the input restores the default amount.
      // Remember any amount the user clicks, even if it's already the default.
      const selection = next.customAmountInput === "" || next.donationAmount === undefined
        ? undefined
        : { amount: next.donationAmount, input: next.customAmountInput }
      setChoices({ ...valid, [period]: selection })
    }
    return getPreviewAnswers(answers, next, step)
  }

  return { values, record, hasExampleData: Object.keys(defaults).length > 0 }
}
