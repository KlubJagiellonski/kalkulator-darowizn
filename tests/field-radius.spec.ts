import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("field radius affects chips and inputs but leaves period switches unchanged", async ({ page }) => {
  await page.goto("/");
  const setRadius = (radius: number) => page.locator(".calculator-container").evaluate(
    (container, value) => container.style.setProperty("--dc-field-radius", `${value}px`),
    radius,
  );
  const button = (name: RegExp) => page.getByRole("button", { name });

  await setRadius(7);
  await button(/Firma/).click();
  await expect(button(/Firma/)).toHaveCSS("border-radius", "7px");
  await expect(button(/Osoba Prywatna/i)).toHaveCSS("border-radius", "7px");
  const next = button(/Dalej: stawka CIT/i);
  await expect(next).toHaveCSS("border-radius", "16px");
  await next.click();

  await button(/CIT 9%/).click();
  await setRadius(0);
  await expect(button(/CIT 9%/)).toHaveCSS("border-radius", "0px");
  await expect(button(/CIT 19%/)).toHaveCSS("border-radius", "0px");
  await button(/Dalej: Dochód firmy/i).click();

  const step = page.locator(".step.active");
  await setRadius(10);
  await expect(step.locator(".toggle-wrapper")).toHaveCSS("border-radius", "14px");
  await expect(step.locator(".toggle-cover")).toHaveCSS("clip-path", /round 11px/);
  await expect(step.locator(".input-wrapper")).toHaveCSS("border-radius", "10px");
  await page.getByLabel("Roczny dochód firmy").fill("100000");
  await button(/Dalej: kwota darowizny/i).click();

  await button(/^Co miesiąc$/).click();
  await setRadius(22);
  await expect(button(/^500 zł$/)).toHaveCSS("border-radius", "22px");
  await expect(button(/^200 zł$/)).toHaveCSS("border-radius", "22px");
  await expect(step.locator(".input-wrapper")).toHaveCSS("border-radius", "22px");
  await expect(step.locator(".toggle-wrapper")).toHaveCSS("border-radius", "14px");
  await expect(step.locator(".toggle-cover")).toHaveCSS("clip-path", /round 11px/);
});
