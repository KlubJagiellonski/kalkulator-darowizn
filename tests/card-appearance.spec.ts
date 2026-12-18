import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("card padding follows widget width independently of viewport and font size", async ({ page }) => {
  await page.goto("/");
  const widget = page.locator(".calculator-container");
  const header = widget.locator(".header-wrapper");
  const result = widget.locator(".result-card.active > *");
  await expect(header).toHaveCSS("padding", "32px 36px");

  for (const [width, base, expected] of [
    [280, 36, 20], [639, 36, 20], [640, 36, 28], [1023, 36, 28], [1024, 36, 36],
    [390, 24, 13], [640, 24, 19], [1240, 24, 24],
  ]) {
    await widget.evaluate((element, { width, base }) => {
      element.style.width = `${width}px`;
      element.style.setProperty("--dc-card-padding", `${base}px`);
      element.style.setProperty("--dc-text-size", "20px");
    }, { width, base });
    const px = `${expected}px`;
    await expect(header).toHaveCSS("padding", px);
    await expect(widget.locator(".stepper-count")).toHaveCSS("padding-left", px);
    await expect(widget.locator(".step.active")).toHaveCSS("padding-right", px);
    await expect(widget.locator(".stepper-wrapper .btns")).toHaveCSS("padding-left", px);
    await expect(result).toHaveCSS("padding", px);
  }
});

test("card border, shadow and corners leave internal dividers and choices unchanged", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".calculator-wrapper");
  await expect(card).toHaveCSS("box-shadow", "none");
  await expect(card).toHaveCSS("border-top-width", "1px");
  await page.locator(".calculator-container").evaluate(element => {
    element.style.setProperty("--dc-card-radius", "8px");
    element.style.setProperty("--dc-card-shadow", "0 6px 18px black");
    element.style.setProperty("--dc-card-border-width", "0px");
  });
  await expect(card).toHaveCSS("border-radius", "8px");
  await expect(card).not.toHaveCSS("box-shadow", "none");
  await expect(card).toHaveCSS("border-top-width", "0px");
  await expect(card.locator(".header-wrapper")).toHaveCSS("border-bottom-width", "1px");
  await expect(page.getByRole("button", { name: /Firma/ })).toHaveCSS("border-top-width", "1px");

  await card.evaluate(element => {
    element.style.setProperty("--dc-card-radius", "48px");
    element.style.setProperty("--dc-card-padding", "0px");
  });
  await expect(card.locator(".header-wrapper")).toHaveCSS("padding-top", "14.4px");
  await expect(card.locator(".step.active")).toHaveCSS("padding-left", "0px");
});
