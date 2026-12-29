import { describe, expect, it } from "vitest"
import type { Values } from "../types/type"
import { getPreviewAnswers, previewDefaults, validChoices } from "./previewValues"

const empty: Values = { pit: false, cit: false }
const individual: Values = { pit: true, cit: false, pitType: "scale", income: 150000 }

describe("preview prerequisites", () => {
  it("only fills earlier steps and never copies their examples into real answers", () => {
    expect(previewDefaults(empty, 1)).toEqual({})
    expect(previewDefaults(empty, 2)).toEqual({ pit: true })
    expect(previewDefaults(empty, 3)).toEqual({ pit: true, pitType: "scale" })
    const examples = previewDefaults(empty, 4)
    expect(examples).toEqual({ pit: true, pitType: "scale", income: 100000 })
    const next = getPreviewAnswers(empty, { ...empty, ...examples, donationPerid: "monthly" }, 4)
    expect(next).toEqual({ ...empty, donationPerid: "monthly" })
  })

  it("uses the chosen tax path and income period", () => {
    expect(previewDefaults(individual, 4)).toEqual({})
    expect(previewDefaults({ ...empty, cit: true }, 4)).toEqual({ citType: "cit19", income: 100000 })
    expect(previewDefaults({ ...individual, pitType: "flat19", income: undefined }, 4)).toEqual({})
    expect(previewDefaults({ ...individual, pitType: "lumpSum", incomePeriod: "monthly", income: undefined }, 4))
      .toEqual({ lumpSum: {rates: [8.5]}, income: 100000 / 12 })
  })

  it("clears incompatible answers when the donor or PIT form changes", () => {
    const changed = getPreviewAnswers(individual, { ...individual, cit: true, pit: false }, 1)
    expect(changed.pitType).toBeUndefined()
    expect(changed.income).toBeUndefined()
    const lump = getPreviewAnswers(individual, { ...individual, pitType: "lumpSum" }, 2)
    expect(lump.income).toBeUndefined()
    const flat = getPreviewAnswers({ ...lump, income: 25000, lumpSum: {rates: [12]} }, { ...lump, pitType: "flat19" }, 2)
    expect(flat.lumpSum).toBeUndefined()
    expect(flat.income).toBeUndefined()
  })

  it("keeps compatible income and a reselected lump sum rate", () => {
    const company: Values = { pit: false, cit: true, citType: "cit9", income: 140000 }
    expect(getPreviewAnswers(company, { ...company, citType: "cit19" }, 2).income).toBe(140000)
    const lump: Values = { ...individual, pitType: "lumpSum", lumpSum: {rates: [12]} }
    expect(getPreviewAnswers(lump, { ...lump, lumpSum: undefined }, 2)).toEqual(lump)
    expect(getPreviewAnswers(lump, { ...lump, lumpSum: {rates: [14]} }, 2).income).toBe(150000)
    expect(getPreviewAnswers(individual, individual, 1)).toEqual(individual)
  })

  it("drops removed choices independently, even in an inactive period", () => {
    const choices = { once: { amount: 500 }, monthly: { amount: 25, input: "25" } }
    const list = { options: [200, 500], selected: 200, custom: { enabled: true, minimum: 50 } }
    expect(validChoices(choices, { once: list, monthly: list })).toBe(choices)
    expect(validChoices(choices, { once: { ...list, options: [100, 200] }, monthly: list }))
      .toEqual({ monthly: choices.monthly })
    expect(validChoices(choices, { once: list, monthly: { ...list, custom: { enabled: false, minimum: 10 } } }))
      .toEqual({ once: choices.once })
  })
})
