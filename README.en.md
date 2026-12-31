**English** · [Polski](README.md)

# Donation Calculator

A donation calculator for deductions from PIT and CIT.

The tool allows users to estimate what portion of a donation can be deducted from their taxable income and how this affects the amount of tax due. Based on the selected taxation method, income, and donation amount, the calculator provides an estimated deduction amount and the actual cost of the donation.

## Demo

The demo version is automatically deployed to GitHub Pages whenever changes are pushed to the `dev` branch.

To publish changes to the demo:

```bash
git add .
git commit -m "describe changes"
git push origin dev
```

After the push, GitHub Actions automatically builds and deploys the application.

The current demo version is available at:

https://klubjagiellonski.github.io/kalkulator-darowizn/

## Web Component

The calculator can be built as a **Web Component** and embedded on any website.

To build the Web Component version, run:

```bash
npm run build:web-component
```

The generated JavaScript and CSS files will be placed in the `web-component` folder.

Then include the generated files on the target website:

```html
<script src="path/to/donation-calculator.iife.js"></script>
```

and add the component wherever you want it to appear:

```html
<donation-calculator></donation-calculator>
```

## Calculator customization

The calculator can be customized to suit the needs and visual identity of the foundation or organization embedding it on its website. You can adjust the content, available donation amounts, and the overall appearance of the component.

### Calculator content

The following elements can be customized:
- **Foundation name** – displayed above the calculator title.
- **Title** – the main calculator heading.
- **Description** – text explaining how the calculator works, displayed below the title.
- **Button style** – choose between a filled button and an outlined button.

### Donation amounts

One-time and monthly donations can be configured independently. Available options include:
- Available donation amounts.
- The amount selected by default when the calculator is opened.
- Whether users can enter a custom donation amount.
- The minimum allowed custom donation amount.

This makes it possible to adjust the suggested amounts to the specific fundraising campaign and the organization's needs.

### Appearance and colors

The calculator's appearance can be adapted to match the organization's visual identity. The following elements can be customized:

- Primary color, used for buttons and active elements.
- Background color of the calculator and individual cards.
- Text and border colors.
- Font family and text size.
- Heading size.
- Border radius of buttons, form fields, and cards.
- Card border width and shadow.
- Internal card spacing and padding.

### Example

The following example shows how to customize the calculator's content, donation amounts, and color scheme:

```html
<donation-calculator
  data-foundation-name="Klub Jagielloński"
  data-header-title="Ile naprawdę kosztuje Cię darowizna?"
  data-header-description="Cztery pytania. Policzymy Twój limit odliczenia i pokażemy, ile z darowizny pokrywa niższy podatek."
  data-button-variant="filled"
  data-amounts='{
    "once": {
      "options": [200, 500, 1000, 2500],
      "selected": 500,
      "custom": {
        "enabled": true,
        "minimum": 10
      }
    },
    "monthly": {
      "options": [200, 500, 1000, 2500],
      "selected": 500,
      "custom": {
        "enabled": true,
        "minimum": 10
      }
    }
  }'
  style="
    display: block;
    width: 100%;
    --dc-color-accent: #1B6B3D;
    --dc-color-background: #F7F6F3;
    --dc-color-card: #FFFFFF;
    --dc-color-text: #1A1B22;
    --dc-color-border: #C9C6BF;
    --dc-button-radius: 16px;
    --dc-field-radius: 14px;
    --dc-card-radius: 28px;
    --dc-card-padding: 36px;
    --dc-card-shadow: none;
    --dc-font-family: 'Schibsted Grotesk', sans-serif;
    --dc-text-size: 15px;
    --dc-heading-size: 26px;
  "
></donation-calculator>
```

## Technologies

The calculator was built with **React + TypeScript**, using **Vite** and **SCSS**.

## Getting Started

### Requirements

* **Node.js** 24.19.0
* **npm**

### Installation

To install the required dependencies, run:

```bash
npm install
```

### Running in development mode

```bash
npm run dev
```

The application will be available at the address displayed by Vite.

### Production build

```bash
npm run build
```

## Tests

Unit and integration tests can be run using:

```bash
npm run test
```

E2E tests can be run using:

```bash
npm run test:e2e
```

## Calculation function

X = annual income/revenue Y = maximum amount of donations possible to deduct from tax Z = amount by which the tax payable (PIT or CIT) will be reduced as a result of deducting donations Z1 = tax without deducting donations Z2 = tax taking donations into account Z = Z1 - Z2

### CIT

Y = 0.1 × X (10% of income possible to deduct)

Z = 0.09 × Y (for CIT "small taxpayers", below EUR 1,200,000, according to the exchange rate as of 1 October 2021]

= 0.19 × Y (standard CIT 19% above the above-mentioned amount)

***Notes:*** the standard CIT rate is 19%; 9% is the rate applicable to small taxpayers or taxpayers starting a business, on income (revenue) other than income from capital gains.

***small taxpayer*** - means a taxpayer whose sales revenue (including the amount of VAT due) did not exceed in the previous tax year the PLN equivalent of EUR 1,200,000; amounts expressed in euros are converted according to the average EUR exchange rate announced by the National Bank of Poland on the first business day of October of the preceding tax year, rounded to the nearest PLN 1,000; sources: https://www.podatki.gov.pl/cit/stawki-podatkowe/, https://www.podatki.gov.pl/cit/ulgi-i-odliczenia/darowizny/darowizny-cit-na-ppp/, https://ksiegowosc.infor.pl/podatki/cit/cit/podatnicy-i-zakres-opodatkowania/4703385,Limity-przychodow-uprawniajace-do-9-stawki-CIT-w-2021-r.html


### PIT

Y = 0.06 × X (6% of income can be deducted, provided that (X-Y) >= 30000, i.e. the tax-free allowance)  
= 0 (if the income does not exceed the tax-free allowance, the deduction does not reduce the tax)

**Note:** X represents income before deducting social security contributions (ZUS). For taxpayers using the progressive tax scale, social security contributions (S) are deducted from income before determining the taxable base and applicable tax rate.

P = X - S (taxable base after deducting social security contributions)

PIT amount (without donation): (variable Z1)  
if P [income reduced by social security contributions, treated as the taxable base] is  
<= 30000 PLN: Z1 = 0  
30,001 – 120,000 PLN: Z1 = 0.12 × P - KW1  
120,001 PLN and above: Z1 = 0.32 × P + 10800 PLN

PIT amount (with donation deduction): (variable Z2)  
if P-Y [taxable base reduced by the donation] is:  
<= 30000 PLN: Z2 = 0  
30,001 – 120,000 PLN: Z2 = 0.12 × (P-Y) - KW1  
120,001 PLN and above: Z2 = 0.32 × (P-Y) + 10800 PLN

***Where:***  
KW1 = 3600 PLN (tax reduction resulting from the tax-free allowance of 30,000 PLN)  
S = annual amount of social security contributions (ZUS)

***Notes:***  
(12% tax rate up to 120,000 PLN of taxable income, and 32% on the excess above this amount)  
1 PLN – 30,000 PLN – the tax-free allowance is 30,000 PLN;  
30,001 PLN – 120,000 PLN – the tax rate is 12%;  
above 120,000 PLN – the tax rate is 32% on the excess above 120,000 PLN;  
social security contributions reduce income before determining the taxable base and applicable tax rate;  
the donation deduction limit (6%) is calculated based on income before deducting social security contributions.

The calculator does not take into account other tax reliefs and deductions, such as IKZE contributions, or donations made earlier in the same tax year. These may affect the actual amount of tax due and the available deduction.

***Sources:*** https://poradnikprzedsiebiorcy.pl/-jak-obliczyc-podatek-dochodowy, https://poradnikprzedsiebiorcy.pl/-nowa-skala-podatkowa-od-2020-roku-obnizka-do-17


### Flat-rate PIT

Taxpayers settling their taxes according to the flat-rate PIT tax rate are generally not entitled to deduct donations from income.


### Lump-sum tax

Taxpayers using the lump-sum tax scheme (ryczałt) can deduct donations from their revenue, up to 6% of their annual revenue. To calculate the maximum deductible donation amount, multiply your annual revenue by 6%. To estimate how much less tax you will pay, multiply the deductible donation amount by the applicable lump-sum tax rate.

Private rental income is subject to two lump-sum tax rates:
- 8.5% – on revenue up to PLN 100,000;
- 12.5% – on the excess revenue above PLN 100,000.

The calculator provides a separate option, "8.5% / 12.5% (private rental)", which takes both tax rates into account when calculating the tax reduction resulting from the donation deduction.


***Do you see an error? Write to us:**

Bartosz Paszcza, bartosz.paszcza {at} klubjagiellonski.pl

