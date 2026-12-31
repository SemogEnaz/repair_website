# Repair website release checklist

## Publish the changes

Commit and push the reviewed changes to the branch connected to the existing Render static site.
Edit repair prices in `src/utils/pricing.js` before building. Verify back glass is $120 where available
and iPhone 11–15 batteries are $100 Budget / $120 Premium.

In Render, confirm:

| Setting | Value |
| --- | --- |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |

The site links to directory URLs such as `/iphone-screen-repair-clayton/`. Each has its own
`index.html`, canonical URL and sitemap entry. The build also emits matching flat HTML files.

In the existing Render static site, open **Redirects/Rewrites**. Replace the old page rules with
the exact redirects in `dist/render-routing.md` (also in `dist/render-routes.json`). Remove the
`/* → /index.html` rewrite so that missing URLs can return the built 404 page. Preserve unrelated rules.
The generated files do not automatically change the Render dashboard.

After publishing, run `npm run verify:site` to check the HTML returned for both URL forms,
titles, canonical URLs, sitemap and robots.txt without JavaScript. For a local check, start
`npm run preview` and pass its URL to `npm run verify:site -- http://localhost:4173`.

Render reference: https://render.com/docs/redirects-rewrites

## Deploy the enquiry function

From the project root, deploy only the updated repair-request function:

```sh
firebase deploy --only functions:sendRepairRequest
```

The frontend now sends `isPremium`; the function must also be deployed for that quality choice
to appear in Telegram. Requests from an older frontend remain accepted and show quality as
“Not specified — confirm with customer” instead of guessing Budget.

Confirm that the frontend's existing `VITE_API_URL` still points to the repair-request function.
Keep the existing backend environment configuration; no new environment variables are needed.

After both releases, submit one real test enquiry using your own number. Confirm that:

- Telegram shows the chosen iPhone, services, Budget/Premium quality and correct estimate.
- The button shows “Sending…” during the request and the page confirms receipt afterwards.
- The WhatsApp alternative contains the same model, services, quality and estimate.

## Supply verified trust material

- Current Google star rating and review count, with the date checked.
- Two or three genuine reviews you want displayed, with their source links and public reviewer names.
- A real photo of you or the repair workspace that you are comfortable publishing.
- The exact battery-health and diagnostic features supported by your Premium batteries for each model.

The homepage already has an early Google reviews link and the 12-month repair warranty.
No rating, testimonial, photograph or extra diagnostics guarantee has been invented.
