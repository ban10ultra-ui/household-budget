[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=badge&utm_campaign=best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ban10ultra-ui/household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=badge&utm_campaign=best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ban10ultra-ui/household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=badge&utm_campaign=best-household-budget-site-20261126-1457)

# The Kitchen Table — Household Budget

A household budget site that runs entirely offline, from its own files, on a desktop
and on a phone. No account, no tracking, no network requests: the household's data
lives in the browser's localStorage and nothing ever leaves the device.

## What it does

- **Dashboard** — income, spending, savings and what is left to spend, a
  spending-by-category donut, budget health, bills still to pay and recent spending.
- **Transactions** — every dollar in and out, with add, edit, delete, filter by
  category and type, and search.
- **Budget planner** — an envelope for each category: set the monthly plan, see
  spent vs planned, and what is left to assign.
- **Bills & subscriptions** — monthly bills with due dates and paid toggles
  (marking one paid adds the transaction automatically), plus adding new bills.
- **Savings goals** — goals with progress bars; add funds, create and delete goals.
- **Reports** — six months of income vs spending, spending by category, and
  plain-language insights about the month.
- **Settings** — household name, currency ($/€/£), export the data as JSON,
  or reset to the sample household.

The sample household is the Rivera family (Maya and Tom, with Leo, 9, and June, 6),
with realistic November 2026 figures already in place, so every page shows real
numbers and every control works from the first open.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the kit's vendored library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `app/index.html`, `app/style.css` — the site shell and design
- `app/data.js` — seed figures, storage and the sums the pages read
- `app/charts.js` — hand-drawn SVG charts (donut, bars, trend)
- `app/views.js` — the seven pages
- `app/app.js` — the router and every control's wiring
- `screenshots/` — 3–4 real renders of the site running
