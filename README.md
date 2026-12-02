# Asset Location Helper (Canada)

Which ETF goes in your TFSA, RRSP or taxable account? A clear placement plan.

**Live demo: [essa-shakeel.github.io/asset-location-helper/](https://essa-shakeel.github.io/asset-location-helper/)**

[![Asset Location Helper (Canada) screenshot](assets/preview.png)](https://essa-shakeel.github.io/asset-location-helper/)

[![tests](https://github.com/Essa-Shakeel/asset-location-helper/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/asset-location-helper/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #40 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Places each asset class in the TFSA, RRSP or non-registered account, with a reason for every placement
- Puts bonds and REITs in the RRSP, US equity in the RRSP for the treaty withholding exemption, and Canadian equity in the non-registered account for the dividend tax credit
- Marks any placement that spills to a second-choice account because the first was full
- Places every dollar to the cent, and flags any balance or target left over
- Stacked chart of dollars by asset class in each account, all calculated in your browser

## How it works

Asset classes are placed in a fixed priority order, each taking room in its first-choice account before its second. Bonds and REITs prefer the RRSP, US equity the RRSP, international equity the TFSA, Canadian equity the non-registered account, and cash whatever room is left. Placements in each account sum to its balance when the targets match the balances.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/asset-location-helper.git
cd asset-location-helper
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
