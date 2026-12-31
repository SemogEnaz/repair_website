# Repair website release checklist

## Publish the changes

Run `npm run lint`, `npm run format:check` and `npm test` from the project root. Check the
price table against `src/utils/pricing.js`. Current examples include $150 for every charging
port, $120 for supported back glass repairs and $100 Budget / $120 Premium batteries for
iPhone 11–15.

Commit and push the reviewed changes to the branch connected to the existing Render static site.
Check the following settings in Render.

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

See [Render redirects and rewrites](https://render.com/docs/redirects-rewrites).

## Deploy the enquiry function

Changes to `functions/shared/` affect the website and Firebase. Run `npm ci` and
`npm ci --prefix functions` from the project root before deploying. Firebase runs the
repository's lint tools as a predeploy check.

Confirm that `VITE_API_URL` points to the repair-request function and that the public
`VITE_QUOTE_CLIENT_KEY` matches the existing `FUNCTION_SECRET` setting. Keep the Telegram
`BOT_TOKEN` and `CHAT_ID` on the server. The function accepts older enquiries without
`isPremium` and prompts the repairer to confirm the parts quality.

To release the enquiry function independently, run the following from the project root.

```sh
firebase deploy --only functions:sendRepairRequest
```

For a live check after both releases, submit one test enquiry using your own number.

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
