import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import App from "./App"

it("sends step information to the editor only in preview mode", async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(<App />)
  rerender(<App preview={{ onChange }} />)
  expect(onChange).toHaveBeenLastCalledWith({ step: 1, hasExampleData: false, skippedSteps: [] })

  await user.click(screen.getByRole("button", { name: /Osoba Prywatna/i }))
  await user.click(screen.getByTestId("step-2"))
  expect(onChange).toHaveBeenLastCalledWith({ step: 2, hasExampleData: false, skippedSteps: [] })
  await user.click(screen.getByRole("button", { name: /liniowy 19%/i }))
  expect(onChange).toHaveBeenLastCalledWith({ step: 2, hasExampleData: false, skippedSteps: [3] })

  rerender(<App />)
  onChange.mockClear()
  await user.click(screen.getByTestId("step-1"))
  expect(onChange).not.toHaveBeenCalled()
})

it("opens a requested step with temporary defaults and reports internal navigation", async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const { rerender } = render(<App preview={{ requestedStep: 4, onChange }} />)
  expect(onChange).toHaveBeenLastCalledWith({ step: 4, hasExampleData: true, skippedSteps: [] })
  await user.click(screen.getByRole("button", { name: /Wstecz/ }))
  expect(onChange).toHaveBeenLastCalledWith({ step: 3, hasExampleData: true, skippedSteps: [] })
  rerender(<App preview={{ requestedStep: 1, onChange }} />)
  expect(onChange).toHaveBeenLastCalledWith({ step: 1, hasExampleData: false, skippedSteps: [] })
  expect(screen.getByTestId("step-2")).toBeDisabled()
})

it.each([true, false])("preserves later answers only in preview (preview=%s)", async (preview) => {
  const user = userEvent.setup()
  render(<App preview={preview ? { onChange: vi.fn() } : undefined} />)
  const click = (name: RegExp) => user.click(screen.getByRole("button", { name }))
  const go = (step: number) => user.click(screen.getByTestId(`step-${step}`))
  await click(/Firma/)
  await go(2)
  await click(/CIT 9%/)
  await go(3)
  const income = screen.getByLabelText("Roczny dochód firmy")
  await user.type(income, "150000")
  await go(4)
  const amount = screen.getByLabelText("Kwota darowizny w złotych")
  await user.type(amount, "777")
  await click(/Wstecz/)
  expect(amount).toHaveValue(preview ? "777" : "")
  expect(income).toHaveValue("150 000")
  await click(/Wstecz/)
  expect(income).toHaveValue(preview ? "150 000" : "")
  await click(/Wstecz/)
  expect(screen.getByTestId("step-3").hasAttribute("disabled")).toBe(!preview)
})

it("tracks explicit choices separately from defaults and revalidates custom amounts", async () => {
  const user = userEvent.setup()
  const preview = { requestedStep: 4, onChange: vi.fn() }
  const list = { options: [200, 500, 1000], selected: 500, custom: { enabled: true, minimum: 10 } }
  const app = (once = list, monthly = list) => <App preview={preview} amounts={{ once, monthly }} />
  const { rerender } = render(app())
  const button = (name: string) => screen.getByRole("button", { name })
  const input = screen.getByLabelText("Kwota darowizny w złotych")
  const changed = { ...list, selected: 200 }
  rerender(app(changed))
  expect(button("200 zł")).toHaveClass("active")
  await user.click(button("200 zł"))
  rerender(app())
  expect(button("200 zł")).toHaveClass("active")
  await user.click(button("Co miesiąc"))
  await user.type(input, "20.50")
  const raised = { ...list, custom: { enabled: true, minimum: 30 } }
  rerender(app(list, raised))
  expect(input).toHaveAttribute("aria-invalid", "true")
  expect(screen.getByText("Popraw kwotę darowizny", { selector: '[role="status"]' })).toBeInTheDocument()
  await user.click(button("Jednorazowo"))
  expect(screen.getByText("Wszystko policzone", { selector: '[role="status"]' })).toBeInTheDocument()
  expect(button("200 zł")).toHaveClass("active")
  await user.click(button("Co miesiąc"))
  expect(input).toHaveValue("20.50")
  rerender(app(list, { ...raised, custom: { enabled: false, minimum: 30 } }))
  expect(button("500 zł")).toHaveClass("active")
  rerender(app())
  expect(screen.getByLabelText("Kwota darowizny w złotych")).toHaveValue("")
})

it("accepts input immediately after a local switch before the editor reflects it", async () => {
  const user = userEvent.setup()
  const preview = { requestedStep: 4, onChange: vi.fn() }
  const app = (previewPeriod: "once" | "monthly") =>
    <App preview={preview} previewPeriod={previewPeriod} onPeriodChange={vi.fn()} />
  const { rerender } = render(app("once"))
  const input = screen.getByLabelText("Kwota darowizny w złotych")
  await user.click(screen.getByRole("button", { name: "Co miesiąc" }))
  await user.type(input, "50.25")
  rerender(app("monthly"))
  expect(input).toHaveValue("50.25")
  rerender(app("once"))
  expect(input).toHaveValue("")
  rerender(app("monthly"))
  expect(input).toHaveValue("50.25")
})
