import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { readAmounts } from "./utils/donationAmounts";
import type { DonationAmounts, DonationPeriod, PreviewState } from "./types/type";
import { loadFonts } from "./utils/loadFonts";
import "./webComponent.scss";

const scriptUrl = (document.currentScript as HTMLScriptElement).src;

// Register shared fonts outside Shadow DOM.
loadFonts(new URL("./fonts/fonts.css", scriptUrl).href);

class DonationCalculator extends HTMLElement {
  static observedAttributes = [
    "data-foundation-name", "data-header-title", "data-header-description", "data-amounts",
    "data-preview-period", "data-preview-mode", "data-preview-step",
  ];

  private amounts?: DonationAmounts;
  private root?: ReactDOM.Root;
  private mountPoint: HTMLDivElement;

  constructor() {
    super();

    const shadow = this.attachShadow({
      mode: "open",
    });

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = new URL(
      "./donation-calculator.css",
      scriptUrl
    ).href;

    this.mountPoint = document.createElement("div");

    shadow.append(stylesheet, this.mountPoint);
  }

  connectedCallback() {
    if (this.root) return;

    this.root = ReactDOM.createRoot(this.mountPoint);
    this.renderCalculator();
  }

  attributeChangedCallback(name: string, _previous: string | null, value: string | null) {
    if (name === "data-amounts") this.amounts = readAmounts(value, this.amounts);
    this.renderCalculator();
  }

  private notifyPeriod = (period: DonationPeriod) => {
    this.dispatchEvent(new CustomEvent("donation-period-change", { detail: period }));
  };

  private notifyPreview = (detail: PreviewState) => {
    this.dispatchEvent(new CustomEvent("donation-preview-change", { detail }));
  };

  private getPreview() {
    if (this.getAttribute("data-preview-mode") !== "true") return undefined;
    const step = this.getAttribute("data-preview-step");
    return {
      requestedStep: step && /^[1-4]$/.test(step) ? Number(step) : undefined,
      onChange: this.notifyPreview,
    };
  }

  private renderCalculator() {
    const period = this.getAttribute("data-preview-period");
    this.root?.render(
      <React.StrictMode>
        <App
          preview={this.getPreview()}
          amounts={this.amounts}
          previewPeriod={period === "monthly" || period === "once" ? period : undefined}
          onPeriodChange={this.notifyPeriod}
          foundationName={this.getAttribute("data-foundation-name") ?? undefined}
          headerTitle={this.getAttribute("data-header-title") ?? undefined}
          headerDescription={this.getAttribute("data-header-description") ?? undefined}
        />
      </React.StrictMode>
    );
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = undefined;
  }
}

if (!customElements.get("donation-calculator")) {
  customElements.define(
    "donation-calculator",
    DonationCalculator
  );
}
