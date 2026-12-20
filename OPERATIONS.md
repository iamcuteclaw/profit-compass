# Operations Record

Last updated: 2026-12-20 (America/Los_Angeles)

## Business Hypothesis

Chinese domestic and cross-border e-commerce sellers need a fast way to price products after platform commissions, creator fees, advertising, returns, logistics, and taxes. A privacy-first single-SKU calculator can acquire users at zero marginal cost; a paid 300-SKU Excel workbook and monthly dashboard can convert a small share of those users.

Target product: **净利罗盘 / Profit Compass**
Target buyer: small e-commerce operators and solo sellers
Price: US$2.99 one-time
Revenue target: at least CNY 60 per month from 3-6 real paid customers
Recurring cost ceiling: CNY 30 per month; current planned infrastructure cost is CNY 0

## Evidence

- Public search results for `电商利润计算器` return multiple active competitors, including shopprofitcalc.com, dalualex.com, masmo.cn, and SellerSprite.
- Competitor pages explicitly advertise free calculation, local-only data, platform fees, returns, ROI, and break-even pricing. This confirms the underlying workflow is established demand.
- The open-source market has calculator implementations but no defensible distribution advantage from code alone. The paid value is therefore the ready-to-use batch workbook, dashboard, formulas, and documentation bundled with a zero-install web utility.
- The product uses editable rates and does not present platform or tax rates as authoritative legal or tax advice.

## Current Product State

- Free site: live at https://iamcuteclaw.github.io/profit-compass/ and verified over HTTPS.
- Offline single-SKU calculator: built and tested.
- Paid 300-SKU workbook: generated and verified from formulas.
- Sales page and Gumroad listing copy: prepared.
- Public source: https://github.com/iamcuteclaw/profit-compass
- Paid production repository: private and access-controlled on GitHub.
- Free hosting plan: GitHub Pages static site; no database, analytics, or server process.
- Checkout: intentionally not enabled until the human approves creation/operation of a seller/payment account.

## Completed Work

- Researched public demand, substitutes, pricing patterns, and platform constraints.
- Built the web calculator with CSV export, copyable summary, local browser storage, print styling, and no data upload.
- Built the Excel product with quick calculation, batch SKU formulas, monthly dashboard, and usage guidance.
- Added automated JavaScript and workbook verification.
- Created this operations ledger and evidence record.
- Deployed the public site with GitHub Pages and verified the paid workbook is absent from public contents.

## Current Obstacles

1. Real revenue requires a payment processor or marketplace account. Account ownership and payment operations require human approval.
2. GitHub Pages can distribute the free product but cannot process sales.
3. No customer feedback or sales has occurred yet. Revenue is CNY 0 and is not being counted as success.

## Actual Expenses and Revenue

- Expenses: CNY 0.00
- Revenue: CNY 0.00
- Net cash flow: CNY 0.00
- Paid transactions: 0
- Verifiable customer count: 0

## Customer Feedback

No customer feedback has been received. No testimonials, users, or transactions will be fabricated.

## Next Autonomous Actions

1. Create and test the GitHub repository and GitHub Pages deployment using the already-authenticated GitHub account.
2. Capture local screenshots and verify responsive behavior.
3. On human approval, create a seller listing, set the checkout URL, and verify a non-zero test purchase is required before counting any revenue.
4. Measure visits, checkout starts, purchases, refunds, and net receipts. Modify pricing or positioning only after real evidence.
5. Keep recurring spend at CNY 0 until revenue justifies paid distribution.

## Decision Log

- 2026-12-20: Selected a focused e-commerce profit calculator and paid batch workbook because public alternatives demonstrate demand and the product can be hosted and delivered at low cost.
- 2026-12-20: Rejected paid ads, domains, and subscriptions because there is no revenue yet and no approval for financial commitments.
- 2026-12-20: Kept platform rates editable to reduce compliance and maintenance risk.
- 2026-12-20: Deployed the free product to GitHub Pages and separated the paid workbook into a private repository.
