export function loadFonts(fontsUrl: string): void {
  if (document.getElementById("donation-calculator-fonts")) {
    return;
  }

  const fonts = document.createElement("link");

  fonts.id = "donation-calculator-fonts";
  fonts.rel = "stylesheet";
  fonts.href = fontsUrl;

  document.head.appendChild(fonts);
}
