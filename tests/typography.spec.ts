import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const width of [1240, 640, 280]) {
  test(`large text keeps the back button and CIT choices visible at ${width}px`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Firma/ }).click();
    await page.getByRole("button", { name: /Dalej: stawka CIT/ }).click();

    // Simulate changing the typography while the second step is open in the editor.
    await page.locator(".calculator-container").evaluate((container, width) => {
      container.style.width = `${width}px`;
      container.style.setProperty("--dc-text-size", "24px");
      container.style.setProperty("--dc-heading-size", "48px");
    }, width);
    await page.evaluate(() => document.fonts.ready);

    const back = page.getByRole("button", { name: /Wstecz/ });
    await back.scrollIntoViewIfNeeded();
    await expect(back).toBeInViewport({ ratio: 0.99 });
    await expect.poll(() => back.evaluate(button => {
      const range = document.createRange();
      range.selectNodeContents(button);
      return range.getClientRects().length;
    })).toBe(1);

    const rate = page.getByRole("button", { name: /CIT 9%/ });
    await rate.scrollIntoViewIfNeeded();
    await expect(rate).toBeInViewport({ ratio: 0.99 });
    await back.click();
    await expect(page.getByText("KROK 1 Z 4")).toBeVisible();
  });
}
