import userEvent from "@testing-library/user-event"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import App from "./App"

const paths = [
  { path: "PIT scale", donor: /Osoba Prywatna/i, form: /skala/i, cost: "880 zł" },
  { path: "PIT lump sum", donor: /Osoba Prywatna/i, form: /^ryczałt$/i, cost: "915 zł" },
  { path: "PIT flat", donor: /Osoba Prywatna/i, form: /liniowy 19%/i, cost: "1 000 zł" },
  { path: "CIT 9%", donor: /Firma/, form: /CIT 9%/, cost: "910 zł" },
  { path: "CIT 19%", donor: /Firma/, form: /CIT 19%/, cost: "810 zł" },
]

function calculator(editor = true) {
  const onChange = vi.fn()
  const app = (requestedStep: number) => (
    <App preview={editor ? { requestedStep, onChange } : undefined} />
  )
  const { container, rerender } = render(app(1))
  const result = () => {
    const cards = container.querySelectorAll<HTMLElement>(".result-card.active")
    expect(cards).toHaveLength(1)
    return within(cards[0])
  }
  const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }))
  const next = () => fireEvent.click(result().getByRole("button", { name: /Dalej:|Przekaż darowiznę mimo to/i }))
  const go = (step: number) => fireEvent.click(screen.getByTestId(`step-${step}`))
  const jump = (step: number) => rerender(app(step))
  const income = () => screen.getByPlaceholderText("np. 96 000")
  const enterIncome = (value = "96000") => fireEvent.change(income(), { target: { value } })
  const checkCost = (cost: string) => {
    expect(result().getByText(/zł/, { selector: ".prec" })).toHaveTextContent(cost)
    expect(screen.getByRole("button", { name: "1000 zł" })).toHaveClass("active")
  }
  return { click, next, go, jump, income, enterIncome, checkCost, onChange, result }
}

describe.each([false, true])("tax paths (editor=%s)", editor => {
  it.each(paths)("$path reaches the expected result", ({ path, donor, form, cost }) => {
    const { click, next, go, jump, income, enterIncome, checkCost, onChange } = calculator(editor)
    const flat = path === "PIT flat"
    click(donor)
    next()
    click(form)
    if (path === "PIT lump sum") {
      expect(screen.getByTestId("step-3")).toBeDisabled()
      click(/^ryczałt 8,5%$/)
    }
    if (flat) expect(screen.getByTestId("step-3")).toBeDisabled()
    next()
    if (!flat) {
      enterIncome()
      next()
    }
    click(/^1000 zł$/)
    checkCost(cost)
    if (!editor) return

    const finalState = { step: 4, skippedSteps: flat ? [3] : [], hasExampleData: false }
    expect(onChange).toHaveBeenLastCalledWith(finalState)
    click(/Wstecz/)
    expect(onChange).toHaveBeenLastCalledWith({ ...finalState, step: flat ? 2 : 3 })
    if (!flat) expect(income()).toHaveValue("96 000")
    go(1)
    expect(screen.getByRole("button", { name: donor })).toHaveClass("active")
    jump(4)
    checkCost(cost)
    jump(2)
    expect(screen.getByRole("button", { name: form })).toHaveClass("active")
    if (flat) next()
    else go(4)
    checkCost(cost)
  })
})

describe("navigation instructions", () => {
  it.each(paths)("$path shows the instruction for the current choice", ({ path, donor, form }) => {
    const { click, next, enterIncome } = calculator(false)
    const instruction = (text: string) => expect(screen.getAllByRole("status")
      .some(status => status.textContent === text)).toBe(true)
    const proceed = "Aby przejść dalej, wybierz przycisk „Dalej”"

    instruction("Wybierz, kto przekazuje darowiznę, żeby przejść dalej")
    click(donor)
    instruction(proceed)
    next()
    instruction(path.startsWith("CIT") ? "Wybierz stawkę CIT, żeby przejść dalej" : "Wybierz formę rozliczenia, żeby przejść dalej")
    click(form)
    if (path === "PIT lump sum") {
      instruction("Wybierz stawkę ryczałtu, żeby przejść dalej")
      click(/^ryczałt 8,5%$/)
    }
    if (path === "PIT flat") {
      instruction("Odliczenie niedostępne. Możesz wybrać „Zmień formę rozliczenia” albo „Przekaż darowiznę mimo to”")
    } else {
      instruction(proceed)
      next()
      instruction("Podaj kwotę, żeby zobaczyć swój limit")
      enterIncome()
      instruction(proceed)
    }
    next()
    instruction("Wszystko policzone")
  })
})

describe("dependent answers in the editor", () => {
  it.each([
    { donor: /Firma/, form: /CIT 9%/, lump: false, change: /CIT 19%/, cost: "810 zł" },
    { donor: /Osoba Prywatna/i, form: /^ryczałt$/i, lump: true, change: /^ryczałt 14%$/, cost: "860 zł" },
  ])("recalculates after switching to $change without losing income", ({ donor, form, lump, change, cost }) => {
    const { click, jump, income, enterIncome, checkCost } = calculator()
    click(donor)
    jump(2)
    click(form)
    if (lump) click(/^ryczałt 12%$/)
    jump(3)
    enterIncome()
    jump(4)
    click(/^1000 zł$/)
    jump(2)
    click(form)
    expect(screen.getByTestId("step-3")).toBeEnabled()
    click(change)
    jump(3)
    expect(income()).toHaveValue("96 000")
    jump(4)
    checkCost(cost)
  })

  it("clears incompatible answers in both directions and unblocks income after flat PIT", () => {
    const { click, jump, income, enterIncome, checkCost } = calculator()
    click(/Osoba Prywatna/i)
    jump(2)
    click(/skala/i)
    jump(3)
    enterIncome()
    jump(4)
    click(/^1000 zł$/)
    for (const lump of [true, false]) {
      jump(2)
      click(lump ? /^ryczałt$/i : /skala/i)
      if (lump) click(/^ryczałt 12%$/)
      jump(3)
      expect(income()).toHaveValue("")
      enterIncome()
    }
    jump(2)
    click(/liniowy 19%/i)
    expect(screen.getByTestId("step-3")).toBeDisabled()
    jump(4)
    checkCost("1 000 zł")
    for (const company of [true, false]) {
      jump(1)
      click(company ? /Firma/ : /Osoba Prywatna/i)
      jump(2)
      expect(screen.getByTestId("step-3")).toBeDisabled()
      click(company ? /CIT 9%/ : /skala/i)
      expect(screen.getByTestId("step-3")).toBeEnabled()
      jump(3)
      expect(income()).toHaveValue("")
      enterIncome()
      jump(4)
      checkCost(company ? "910 zł" : "880 zł")
    }
  })
})

describe("consistent results across tax paths", () => {
  it.each([
    { path: "CIT", donor: /Firma/, form: /CIT 9%/, income: "96000", expected: "9 600 zł", lump: false },
    { path: "lump sum", donor: /Osoba Prywatna/i, form: /^ryczałt$/i, income: "24000", expected: "1 440 zł", lump: true },
  ])("$path uses the same limit in steps 3 and 4", ({ donor, form, income, expected, lump }) => {
    const { click, jump, enterIncome, result } = calculator()
    click(donor)
    jump(2)
    click(form)
    if (lump) click(/^ryczałt 12%$/)
    jump(3)
    enterIncome(income)
    const limit = result().getByText(/zł/, { selector: ".prec" }).textContent
    jump(4)
    fireEvent.change(screen.getByLabelText("Kwota darowizny w złotych"), { target: { value: "30000" } })
    const deduction = result().getByText("Kwota odliczenia").nextElementSibling
    expect(limit).toBe(expected)
    expect(deduction?.textContent).toBe(expected)
    click(/Szczegóły wyliczenia/)
    const details = screen.getByText(/Forma rozliczenia:/)
    expect(details).toHaveTextContent(`Limit odliczenia: ${expected}`)
    expect(details).toHaveTextContent(`Kwota odliczenia: ${expected}`)
  })

  it("labels the CIT rate separately from lump sum", () => {
    const { click, jump, result } = calculator()
    click(/Firma/)
    jump(4)
    expect(result().getByText("Stawka CIT")).toBeInTheDocument()
  })

  it("shows the same annual cost for 12 monthly payments and one equivalent payment", () => {
    const { click, jump, result } = calculator()
    jump(4)
    const input = screen.getByLabelText("Kwota darowizny w złotych")
    fireEvent.change(input, { target: { value: "1200" } })
    const cost = result().getByText(/zł/, { selector: ".prec" }).textContent
    click(/^Co miesiąc$/)
    fireEvent.change(input, { target: { value: "100" } })
    expect(result().getByText(/zł/, { selector: ".prec" }).textContent).toBe(cost)
  })

  it("displays the same scale rate for equivalent yearly and monthly income", () => {
    const { click, jump, enterIncome, result } = calculator()
    jump(3)
    enterIncome("180000")
    jump(4)
    const rate = result().getByText("Stawka podatku").nextElementSibling?.textContent
    jump(3)
    click(/^Miesięcznie$/)
    jump(4)
    expect(result().getByText("Stawka podatku").nextElementSibling?.textContent).toBe(rate)
  })

  it("keeps the previous lump sum rate when returning to income outside the editor", () => {
    const { click, next, enterIncome, result } = calculator(false)
    click(/Osoba Prywatna/i)
    next()
    click(/^ryczałt$/i)
    click(/^ryczałt 12%$/)
    next()
    enterIncome()
    next()
    click(/Wstecz/)
    next()
    expect(result().getByText("Stawka ryczałtu").nextElementSibling).toHaveTextContent("12%")
  })
})

describe("annual amounts in the result and details", () => {
  it.each([
  { donor: /Osoba Prywatna/i, form: /skala/i, cost: "1 056 zł" },
  { donor: /Osoba Prywatna/i, form: /^ryczałt$/i, rate: /^ryczałt 8,5%$/, cost: "1 098 zł" },
  { donor: /Osoba Prywatna/i, form: /liniowy 19%/i, cost: "1 200 zł" },
  { donor: /Firma/, form: /CIT 9%/, cost: "1 092 zł" },
  { donor: /Firma/, form: /CIT 19%/, cost: "972 zł" },
])("uses twelve monthly donations for $form", ({ donor, form, rate, cost }) => {
  const { click, jump, result } = calculator()
  click(donor)
  jump(2)
  click(form)
  if (rate) click(rate)
  jump(4)
  click(/^Co miesiąc$/)
  fireEvent.change(screen.getByLabelText("Kwota darowizny w złotych"), { target: { value: "100" } })
  expect(result().getByText(/zł/, { selector: ".prec" }).textContent).toBe(cost)
  click(/Szczegóły wyliczenia/)
  const equation = screen.getByText(/zł darowizny −/)
  expect(equation).toHaveTextContent("1 200 zł darowizny")
  expect(equation).toHaveTextContent(`= ${cost} realnego kosztu`)
})
})

describe("amount limits", () => {
  it("keeps a pasted income visible and restores the result after correction", async () => {
    const user = userEvent.setup()
    const { click, next, enterIncome, income, result } = calculator(false)
    const resultAmount = () => result().queryByText(/zł/, { selector: ".prec" })
    click(/Osoba Prywatna/i)
    next()
    click(/skala/i)
    next()
    enterIncome("96000")
    expect(resultAmount()).toHaveTextContent("5 760 zł")
    const field = income() as HTMLInputElement
    await user.click(field)
    field.select()
    await user.paste("100000000")
    expect(field).toHaveFocus()
    expect(field).toHaveValue("100 000 000")
    expect(field).toHaveAccessibleDescription("Maksymalna kwota roczna to 99 999 999,99 zł.")
    expect(field).toBeInvalid()
    expect(resultAmount()).toBeNull()
    expect(screen.getByTestId("step-4")).toBeDisabled()
    enterIncome("99999999,99")
    expect(field).toBeValid()
    expect(screen.getByTestId("step-4")).toBeEnabled()
    enterIncome("100000")
    expect(resultAmount()).toHaveTextContent("6 000 zł")
    click(/^Miesięcznie$/)
    enterIncome("8333333,34")
    expect(field).toHaveAccessibleDescription("Maksymalna kwota miesięczna to 8 333 333,33 zł.")
    expect(resultAmount()).toBeNull()
    enterIncome("8333333,33")
    expect(field).toBeValid()
    expect(resultAmount()).toBeVisible()
    next()
    const donation = screen.getByLabelText("Kwota darowizny w złotych")
    const enterDonation = (value: string) => fireEvent.change(donation, { target: { value } })
    enterDonation("100000000")
    expect(donation).toHaveValue("100 000 000")
    expect(donation).toHaveAccessibleDescription("Maksymalna kwota darowizny to 99 999 999,99 zł.")
    expect(resultAmount()).toBeNull()
    enterDonation("1000")
    expect(donation).toBeValid()
    expect(resultAmount()).toHaveTextContent("680 zł")
    enterDonation("100000000")
    click(/^500 zł$/)
    expect(donation).toBeValid()
    expect(resultAmount()).toHaveTextContent("340 zł")
  })
})
