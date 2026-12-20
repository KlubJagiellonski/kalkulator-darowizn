import type { Values } from "../types/type"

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
      defaults.lumpSum = 8.5
    }
  }
  if (step === 4 && answers.pitType !== "flat19" && !answers.income) {
    defaults.income = answers.incomePeriod === "monthly" ? 100000 / 12 : 100000
  }
  return defaults
}

// Inputs return all displayed values, including examples that should stay temporary.
export function getPreviewAnswers(answers: Values, next: Values, defaults: Partial<Values>): Values {
  const updated = { ...next }
  if (defaults.pit !== undefined) updated.pit = answers.pit
  if (defaults.pitType !== undefined) updated.pitType = answers.pitType
  if (defaults.citType !== undefined) updated.citType = answers.citType
  if (defaults.lumpSum !== undefined) updated.lumpSum = answers.lumpSum
  if (defaults.income !== undefined) updated.income = answers.income

  if (updated.cit !== answers.cit) {
    updated.pitType = undefined
    updated.citType = undefined
    updated.lumpSum = undefined
    updated.income = undefined
    updated.incomePeriod = "yearly"
  }
  return updated
}
