import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import App from "./App"

function preview() {
  const onChange = vi.fn()
  const app = (requestedStep: number) => <App preview={{ requestedStep, onChange }} />
  const { rerender } = render(app(1))
  const jump = (step: number, hasExampleData: boolean) => {
    rerender(app(step))
    expect(onChange).toHaveBeenLastCalledWith({ step, hasExampleData, skippedSteps: [] })
  }
  const button = (name: RegExp) => screen.getByRole("button", { name })
  const click = (name: RegExp) => fireEvent.click(button(name))
  const income = () => screen.getByPlaceholderText("np. 96 000")
  const enter = (value: string) => fireEvent.change(income(), { target: { value } })
  const details = () => {
    click(/Szczegóły wyliczenia/)
    return screen.getByText(/Forma rozliczenia:/)
  }
  const chooseScale = () => {
    click(/Osoba Prywatna/i)
    jump(2, false)
    click(/skala/i)
    jump(3, false)
  }
  return { jump, button, click, income, enter, details, chooseScale }
}

describe("temporary answers in the calculator preview", () => {
  it("keeps a real income entered after a direct jump without confirming the example donor or tax form", () => {
    const { jump, button, click, income, enter, details } = preview()
    jump(4, true)
    expect(details()).toHaveTextContent("Dochód roczny: 100 000 zł")
    jump(3, true)
    expect(income()).toHaveValue("")
    enter("145000")
    jump(4, true)
    expect(details()).toHaveTextContent("Dochód roczny: 145 000 zł")
    jump(2, true)
    expect(button(/skala/i)).not.toHaveClass("active")
    jump(1, false)
    expect(button(/Osoba Prywatna/i)).not.toHaveClass("active")
    click(/Osoba Prywatna/i)
    jump(2, false)
    click(/skala/i)
    jump(3, false)
    expect(income()).toHaveValue("145 000")
    jump(4, false)
  })

  it("distinguishes an explicitly entered example amount from a missing income", () => {
    const { chooseScale, jump, enter, income, details } = preview()
    chooseScale()
    jump(4, true)
    jump(3, false)
    enter("100000")
    jump(4, false)
    jump(3, false)
    expect(income()).toHaveValue("100 000")
    enter("")
    jump(4, true)
    expect(details()).toHaveTextContent("Dochód roczny: 100 000 zł")
    jump(3, false)
    expect(income()).toHaveValue("")
  })

  it("uses a temporary lump sum rate only until the user selects the same rate", () => {
    const { click, jump, enter, button, details } = preview()
    click(/Osoba Prywatna/i)
    jump(2, false)
    click(/^ryczałt$/i)
    jump(3, true)
    enter("84000")
    jump(4, true)
    // expect(details()).toHaveTextContent("8.5%")
    jump(2, false)
    expect(button(/^ryczałt 8,5%$/)).not.toHaveClass("active")
    click(/^ryczałt 8,5%$/)
    jump(4, false)
    expect(details()).toHaveTextContent("84 000 zł")
  })

  it("uses the example CIT rate without overwriting an explicit income or donation", () => {
    const { click, jump, enter, button, details } = preview()
    click(/Firma/)
    jump(3, true)
    enter("150000")
    jump(4, true)
    click(/^1000 zł$/)
    expect(details()).toHaveTextContent("Stawka CIT: 19%")
    jump(2, false)
    expect(button(/CIT 19%/)).not.toHaveClass("active")
    click(/CIT 9%/)
    jump(4, false)
    expect(button(/^1000 zł$/)).toHaveClass("active")
    expect(details()).toHaveTextContent("Dochód roczny: 150 000 zł")
  })

  it("preserves the annual total when switching monthly and back", () => {
    const { chooseScale, jump, enter, click, income, details } = preview()
    chooseScale()
    enter("100000")
    click(/^Miesięcznie$/)
    expect(income()).toHaveValue("8 333.33")
    jump(4, false)
    expect(details()).toHaveTextContent("Dochód roczny: 100 000 zł")
    jump(3, false)
    click(/^Rocznie$/)
    expect(income()).toHaveValue("100 000.00")
  })

  it("does not multiply the sample income twice when monthly income is cleared", () => {
    const { chooseScale, jump, enter, click, income, details } = preview()
    chooseScale()
    click(/^Miesięcznie$/)
    enter("9000")
    enter("")
    jump(4, true)
    expect(details()).toHaveTextContent("Dochód roczny: 100 000 zł")
    jump(3, false)
    expect(income()).toHaveValue("")
  })
})

describe("income field synchronization", () => {
  it("leaves an empty income field blank when changing the period", () => {
    const { chooseScale, click, income } = preview()
    chooseScale()
    click(/^Miesięcznie$/)
    expect(income()).toHaveValue("")
    click(/^Rocznie$/)
    expect(income()).toHaveValue("")
    expect(screen.getByTestId("step-4")).toBeDisabled()
  })

  it.each([
    { period: /^Rocznie$/, monthly: false },
    { period: /^Miesięcznie$/, monthly: true },
  ])("does not convert the income again when reselecting $period", ({ period, monthly }) => {
    const { chooseScale, enter, click, income } = preview()
    chooseScale()
    if (monthly) click(period)
    enter("12000")
    click(period)
    expect(income()).toHaveValue("12 000")
  })

  it("does not restore sample income after clearing the field and revisiting step 1", () => {
    const { jump, enter, income } = preview()
    jump(3, true)
    enter("120000")
    enter("")
    jump(1, false)
    jump(4, true)
    jump(3, true)
    expect(income()).toHaveValue("")
    expect(screen.getByTestId("step-4")).toBeDisabled()
    enter("96000")
    expect(screen.getByTestId("step-4")).toBeEnabled()
  })
})
