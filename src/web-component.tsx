import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { loadFonts } from "./utils/loadFonts";
import "./webComponent.scss";

const scriptUrl = (document.currentScript as HTMLScriptElement).src;

// Register shared fonts outside Shadow DOM.
loadFonts(new URL("./fonts/fonts.css", scriptUrl).href);

class DonationCalculator extends HTMLElement {
  static observedAttributes = ["data-foundation-name", "data-header-title", "data-header-description"];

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

  attributeChangedCallback() {
    this.renderCalculator();
  }

  private renderCalculator() {
    this.root?.render(
      <React.StrictMode>
        <App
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
