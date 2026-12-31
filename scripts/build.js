import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { business } from '../src/data/business.js'
import { calculatorRedirect, pages, notFoundPage } from '../src/data/pages.js'
import { renderHead, escapeHtml } from '../src/utils/seo.js'

function pageStyles(modules, manifest, template) {
	const files = new Set([...modules].flatMap((id) => manifest[id] ?? []))
	return [...files]
		.filter((file) => file.endsWith('.css') && !template.includes(file))
		.map((file) => `<link rel="stylesheet" href="${file}">`)
		.join('\n')
}

async function writePage(page, html) {
	if (page.noindex) return writeFile('dist/404.html', html)

	// Render serves directory indexes. Vite preview also needs flat files for legacy URLs.
	await mkdir(`dist${page.path}`, { recursive: true })
	await writeFile(`dist${page.path}index.html`, html)
	if (page.path !== '/') await writeFile(`dist${page.path.slice(0, -1)}.html`, html)
}

async function prerenderPages() {
	const { render } = await import('../dist-ssr/entry-server.js')
	const template = await readFile('dist/index.html', 'utf8')
	const manifest = JSON.parse(await readFile('dist/.vite/ssr-manifest.json', 'utf8'))
	if (!template.includes('<!--seo-head-->') || !template.includes('<div id="app"></div>')) {
		throw new Error('Missing head or app placeholder in index.html')
	}

	for (const page of [...pages, notFoundPage]) {
		const { html: content, modules } = await render(page.path)
		const styles = pageStyles(modules, manifest, template)
		const html = template
			.replace('<!--seo-head-->', () => `${renderHead(page)}\n${styles}`)
			.replace(
				'<div id="app"></div>',
				() => `<div id="app" data-prerendered="${page.path}">${content}</div>`,
			)
		await writePage(page, html)
	}
}

async function writeSitemap() {
	const urls = pages.map(
		(page) => `  <url><loc>${escapeHtml(business.url + page.path)}</loc></url>`,
	)
	const sitemap = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
	].join('\n')
	await writeFile('dist/sitemap.xml', sitemap + '\n')
	await writeFile(
		'dist/robots.txt',
		`User-agent: *\nAllow: /\n\nSitemap: ${business.url}/sitemap.xml\n`,
	)
}

async function writeRenderRoutes() {
	// Only map known pages. A catch-all would also match missing pages and assets.
	const routes = [
		{
			type: 'redirect',
			source: calculatorRedirect.path,
			destination: calculatorRedirect.destination,
		},
		{
			type: 'redirect',
			source: calculatorRedirect.path + '/',
			destination: calculatorRedirect.destination,
		},
		...pages
			.filter((page) => page.path !== '/')
			.map(({ path }) => ({
				type: 'redirect',
				source: path.slice(0, -1),
				destination: path,
			})),
	]
	const instructions = [
		'# Render routing for this build',
		'',
		'Use the existing static site. Run `npm ci && npm run build` and publish `dist`.',
		'Replace old page rewrites with these redirects. Remove the `/* → /index.html` fallback.',
		'Existing files (including assets, robots.txt and sitemap.xml) should remain directly accessible.',
		'',
		'| Source | Destination | Action |',
		'| --- | --- | --- |',
		...routes.map((route) => `| ${route.source} | ${route.destination} | Redirect |`),
		'',
		'After redeploying, run `npm run verify:site` to check the initial HTML without JavaScript.',
		'',
	]
	await writeFile('dist/render-routes.json', JSON.stringify(routes, null, 2) + '\n')
	await writeFile('dist/render-routing.md', instructions.join('\n'))
}

try {
	await build({ build: { ssrManifest: true } })
	await build({ build: { ssr: 'src/entry-server.js', outDir: 'dist-ssr', copyPublicDir: false } })
	await prerenderPages()
	await writeSitemap()
	await writeRenderRoutes()
	console.log(`Prerendered ${pages.length} indexable pages and a 404 page.`)
} finally {
	await rm('dist-ssr', { recursive: true, force: true })
	await rm('dist/.vite', { recursive: true, force: true })
}
