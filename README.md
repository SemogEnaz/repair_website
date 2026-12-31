# iPhone Repair Clayton

Vue 3 and Vite build a static website with an interactive repair calculator. A Firebase HTTPS function handles enquiries and sends them to Telegram. Prices live in JavaScript and the calculator runs entirely in the browser.

## Where to make changes

| Change | Start here |
| --- | --- |
| Prices, bundle discounts and repair times | [src/utils/pricing.js](src/utils/pricing.js) |
| Supported models and service names | [functions/shared/repairs.mjs](functions/shared/repairs.mjs) |
| Business details and contact links | [src/data/business.js](src/data/business.js) |
| Repair page content and questions | [src/data/services.js](src/data/services.js) |
| Other page URLs, titles and descriptions | [src/data/pages.js](src/data/pages.js) |
| Calculator controls and layout | [src/components/quote/RepairCalculator.vue](src/components/quote/RepairCalculator.vue) |
| Phone number rules | [functions/shared/phone.mjs](functions/shared/phone.mjs) |
| Enquiry validation and Telegram message text | [functions/repairRequest.js](functions/repairRequest.js) |

### Editing a price

Edit `basePrices` for a change that applies to every model without an override. For example, the single `'charge port': 150` entry covers every current model. Screen and battery prices have separate `budget` and `premium` values. For a model-specific price, check its entry in `modelPrices` and the group it inherits from.

A missing service is unavailable. Leave it out of the model's rates. The price table, service pages, WhatsApp message and enquiry all use the same calculator. Run `npm run test:pricing` and update any test expectations affected by an intentional pricing change.

## Run locally

Use Node.js 24 to match Firebase. Run these commands from the project root.

```sh
npm ci
npm run dev:web
```

This starts the website on Vite's development server. For the website and the Functions emulator together, install the Firebase CLI, run `npm ci --prefix functions` and use `npm run dev`. Open `http://localhost:5173` when testing enquiries so the origin matches the local allowlist.

Vite reads `VITE_API_URL` and `VITE_QUOTE_CLIENT_KEY` from the mode's environment file. Both values are visible to visitors. The client key must match the function's legacy `FUNCTION_SECRET` value and provides no proof of a customer's identity. Keep `BOT_TOKEN` and `CHAT_ID` in the server environment or the ignored `functions/.env` for local development. The emulator can still contact Telegram with real credentials. Automated tests use test doubles.

## How a quote works

1. `RepairCalculator.vue` holds the model, selected services and parts quality. Service pages preselect their repair when the customer first picks a model.
2. [repairQuote.js](src/utils/repairQuote.js) handles selection changes, compares both tiers and prepares messages. [pricing.js](src/utils/pricing.js) calculates totals and repair time from the selection.
3. [RepairRequestForm.vue](src/components/quote/RepairRequestForm.vue) validates the phone number. [repairRequests.js](src/api/repairRequests.js) posts the enquiry and waits for confirmation.
4. [handlers.js](functions/handlers.js) checks the request, validates the submitted details and calls [telegram.js](functions/telegram.js). The browser and Firebase import the same rules from `functions/shared/` so the deployed function is self-contained.

See [enquiry validation](docs/quote-form-misuse-prevention.md) for the limits of those checks.

## Checks and release

| Command | What it does |
| --- | --- |
| `npm test` | Builds the production site and runs the calculator, enquiry, backend and generated HTML tests |
| `npm run lint` and `npm run format:check` | Report issues without changing files |
| `npm run fix` and `npm run format` | Apply lint fixes and formatting |
| `npm run build` | Renders page HTML, metadata, sitemap, robots file, redirects and the 404 page into `dist/` |
| `npm run preview` | Serves the most recent production build |
| `npm run verify:site -- http://localhost:4173` | Checks the local preview from a second terminal |

Use `npm run build` for releases. A direct `vite build` skips the page rendering step. When adding a page, register it in `src/data/pages.js` and map its name to a view in [src/router/index.js](src/router/index.js). Service pages automatically use the shared service view.

The website and Firebase functions deploy separately. See the [release checklist](docs/launch-checklist.md) and the [September 2026 SEO and marketing plan](docs/seo-and-marketing-plan.md).
