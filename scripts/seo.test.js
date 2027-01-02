import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { pages, pageForPath } from '../src/data/pages.js'
import { renderHead } from '../src/utils/seo.js'
import { services } from '../src/data/services.js'
import { modelsForService } from '../src/utils/repairQuote.js'
import { formatRepairTime, getRepairPriceRange, REPAIR_TIME_MINUTES } from '../src/utils/pricing.js'
import { business } from '../src/data/business.js'

const htmlFor = (page) => readFile(`dist${page.path}index.html`, 'utf8')

test('built pages expose unique metadata, visible content and consistent local schema without JavaScript', async () => {
	const titles = new Set()
	const descriptions = new Set()
	for (const page of pages) {
		const html = await htmlFor(page)
		assert.match(html, /<html lang="en-AU">/)
		assert.equal((html.match(/<title>/g) || []).length, 1, page.path)
		assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page.path} has one main heading`)
		assert.equal((html.match(/<main\b/g) || []).length, 1, page.path)
		assert.equal((html.match(/rel="canonical"/g) || []).length, 1, page.path)
		assert.ok(html.includes(`rel="canonical" href="${business.url}${page.path}"`), page.path)
		assert.ok(html.includes('data-prerendered'), page.path)
		assert.ok(!html.includes('<!--seo-head-->'), page.path)
		const title = html.match(/<title>(.*?)<\/title>/)[1]
		const description = html.match(/name="description" content="([^"]+)"/)[1]
		assert.ok(!titles.has(title), `Duplicate title on ${page.path}`)
		assert.ok(!descriptions.has(description), `Duplicate description on ${page.path}`)
		titles.add(title)
		descriptions.add(description)
		const schema = JSON.parse(
			html.match(
				/<script id="structured-data" type="application\/ld\+json">(.*?)<\/script>/s,
			)[1],
		)
		const local = schema['@graph'].find((item) => item['@type'] === 'LocalBusiness')
		assert.equal(local.telephone, business.phone)
		assert.equal(local.address.postalCode, '3168')
		assert.ok(!local.aggregateRating, 'Do not add self-serving review rich-result markup')
		const body = html.split('<body>')[1]
		assert.ok(body.includes('By appointment') || body.includes('by appointment'), page.path)
		if (page.key) assert.ok(body.includes(page.heading), page.path)
		for (const [, href] of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
			if (href.startsWith('/assets/') || href === '/Logo.png') {
				await access(`dist${href}`)
			} else {
				assert.ok(
					pages.some((item) => item.path === href),
					`Broken internal link ${href} on ${page.path}`,
				)
			}
		}
	}
	const about = await htmlFor({ path: '/about/' })
	assert.match(
		about,
		/<link rel="stylesheet" href="\/assets\/AboutView-[^"]+\.css">/,
		'Route CSS is available before hydration',
	)
})

test('sitemap lists exactly the real, indexable routes', async () => {
	const xml = await readFile('dist/sitemap.xml', 'utf8')
	const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
	assert.deepEqual(urls.sort(), pages.map((page) => business.url + page.path).sort())
	assert.ok(!xml.includes('/calculator'))
	assert.ok(!xml.includes('/404'))
	assert.ok(!xml.includes('<lastmod>'), 'Do not invent content modification dates')
	assert.match(
		await readFile('dist/robots.txt', 'utf8'),
		/Sitemap: https:\/\/iphonerepairclayton\.com\/sitemap\.xml/,
	)
})

test('unknown routes are noindex, with no canonical or local-business markup', async () => {
	const html = await readFile('dist/404.html', 'utf8')
	assert.match(html, /name="robots" content="noindex, follow"/)
	assert.ok(!html.includes('rel="canonical"'))
	assert.ok(!html.includes('id="structured-data"'))
	assert.match(html, /Page not found/)
	assert.equal(pageForPath('/does-not-exist').noindex, true)
	assert.equal(pageForPath('/contact/?utm_source=google#details').path, '/contact/')
})

test('metadata escapes markup and JSON-LD cannot terminate its script', () => {
	const head = renderHead({
		path: '/',
		title: '</title><script>alert(1)</script>',
		description: '" onload="bad',
		label: 'Home',
	})
	assert.ok(!head.includes('<script>alert(1)</script>'))
	assert.ok(head.includes('&lt;/title&gt;'))
	assert.ok(!head.includes('content="" onload='))
})

test('price page never advertises unavailable back-glass repairs as free and shows both battery options', async () => {
	const html = await htmlFor({ path: '/repair-prices/' })
	const table = html.split('<tbody>')[1].split('</tbody>')[0]
	assert.ok(
		!table.includes('$0'),
		'Public price table must not quote an unavailable repair at zero',
	)
	assert.match(table, /iPhone back glass repair[\s\S]*?\$120/)
	assert.match(
		table,
		/iPhone battery replacement[\s\S]*?\$100–\$110 budget \/ \$120–\$170 premium/,
	)
	assert.ok(table.includes('iPhone housing replacement'))
	assert.ok(table.includes('$140–$270'))
})

test('home page presents the calculator before contact and replaces the empty zero estimate with guidance', async () => {
	const html = await htmlFor({ path: '/' })
	assert.ok(html.indexOf('id="quote"') < html.indexOf('id="contactLinks"'))
	assert.ok(html.includes('Select your model and repair to see an estimate.'))
	assert.ok(!html.includes('Time: 0 mins'))
	assert.ok(html.includes('12-month repair warranty'))
})

test('the calculator initially shows Budget quality on the screen and battery buttons', async () => {
	for (const path of ['/', '/repair-prices/']) {
		const html = await htmlFor({ path })
		const buttons = html.matchAll(/<button[^>]*data-service="([^"]+)"[^>]*>(.*?)<\/button>/gs)
		const labels = Object.fromEntries(
			Array.from(buttons, ([, service, label]) => [service, label.replace(/<[^>]*>/g, '')]),
		)
		assert.match(labels.screen, /Screen\s*\(LCD\)/, path)
		assert.match(labels.battery, /Battery\s*\(STANDARD\)/, path)
	}
})

test('calculator fallback stays readable without JavaScript and hydrates as text', async () => {
	for (const page of pages.filter(
		({ name, key }) => name === 'home' || name === 'prices' || key,
	)) {
		const html = await htmlFor(page)
		const fallback = html.match(/<noscript>([^<]+)<\/noscript>/)?.[1]
		assert.ok(fallback?.includes(business.displayPhone), page.path)
		assert.ok(html.includes(`href="tel:${business.phone}"`), page.path)
	}
})

test('legacy URLs resolve to each canonical directory without a catch-all or redirect loop', async () => {
	const routes = JSON.parse(await readFile('dist/render-routes.json', 'utf8'))
	const redirects = new Map(routes.map(({ source, destination }) => [source, destination]))
	assert.equal(redirects.size, routes.length)
	assert.equal(redirects.get('/calculator'), '/repair-prices/')
	assert.equal(redirects.get('/calculator/'), '/repair-prices/')
	for (const { source, type, destination } of routes) {
		assert.equal(type, 'redirect')
		assert.ok(!source.includes('*') && !redirects.has(destination))
		assert.equal(pageForPath(destination).path, destination)
	}
	for (const page of pages.filter(({ path }) => path !== '/')) {
		assert.ok(page.path.endsWith('/'))
		const legacy = page.path.slice(0, -1)
		assert.equal(redirects.get(legacy), page.path)
		assert.equal(pageForPath(legacy + '?a=b#quote'), page)
		const html = await htmlFor(page)
		assert.ok(html.includes(`data-prerendered="${page.path}"`), page.path)
		assert.equal(await readFile(`dist${legacy}.html`, 'utf8'), html)
	}
})

test('service pages show current estimates, compatible models and a phone link before hydration', async () => {
	for (const service of services) {
		const html = await htmlFor(service)
		const body = html.split('<main')[1].split('</main>')[0]
		const time = formatRepairTime(REPAIR_TIME_MINUTES[service.key])
		assert.ok(body.includes('$' + getRepairPriceRange(service.key).min + '</dd>'), service.path)
		assert.ok(body.includes(time + '</dd>'), service.path)
		assert.ok(
			service.sections.some(({ text }) => text.includes(time)),
			service.path,
		)
		assert.ok(body.includes('Select your iPhone model'))
		const models = [...body.matchAll(/<option[^>]*>iPhone ([^<]+)<\/option>/g)].map(
			(match) => match[1],
		)
		assert.deepEqual(models, modelsForService(service.key))
		assert.ok(body.includes('href="tel:' + business.phone + '"'))
		assert.ok(!body.includes('Get a repair estimate</a>'))
	}
})
