import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("buttons use default hover and pressed colors without a palette", async ({ page }) => {
  await page.goto("/");
  const chip = page.getByRole("button", { name: /Osoba Prywatna/i });
  await expect(chip).toHaveCSS("border-top-color", "rgb(201, 198, 191)");
  await chip.hover();
  await expect(chip).toHaveCSS("background-color", "rgb(241, 239, 234)");
  await page.mouse.down();
  await expect(chip).toHaveCSS("background-color", "rgb(239, 237, 232)");
  await page.mouse.up();

  const next = page.getByRole("button", { name: /Dalej: forma rozliczenia/i });
  await next.hover();
  await expect(next).toHaveCSS("background-color", "rgb(171, 35, 23)");
  await page.mouse.down();
  await expect(next).toHaveCSS("background-color", "rgb(171, 35, 23)");
  await page.mouse.up();
});

test("buttons update their colors when the palette changes", async ({ page }) => {
  await page.goto("/");
  const setAccent = (color: string) =>
    page.evaluate(value => document.documentElement.style.setProperty("--dc-color-accent", value), color);
  const chip = page.getByRole("button", { name: /Osoba Prywatna/i });

  await setAccent("blue");
  await chip.hover();
  await expect(chip).toHaveCSS("border-top-color", "rgb(201, 198, 191)");
  await expect(chip).toHaveCSS("background-color", "rgb(241, 239, 234)");
  await chip.click();
  await page.mouse.move(0, 0);
  await expect(chip).toHaveCSS("background-color", "rgb(0, 0, 255)");

  await chip.hover();
  await expect(chip).not.toHaveCSS("background-color", "rgb(0, 0, 255)");
  const blueHover = await chip.evaluate(button => getComputedStyle(button).backgroundColor);
  await setAccent("green");
  await expect(chip).not.toHaveCSS("background-color", blueHover);
  await expect(chip).not.toHaveCSS("background-color", "rgb(0, 128, 0)");

  await page.mouse.move(0, 0);
  await expect(chip).toHaveCSS("background-color", "rgb(0, 128, 0)");
});
