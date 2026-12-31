import { business } from '../data/business.js'
import { pageForPath } from '../data/pages.js'

export function structuredData(page) {
	if (page.noindex) return null
	const url = business.url + page.path
	const graph = [
		{
			'@type': 'LocalBusiness',
			'@id': `${business.url}/#business`,
			name: business.name,
			url: `${business.url}/`,
			telephone: business.phone,
			description:
				'iPhone screen, battery, back glass and charging port repairs in Clayton by appointment.',
			address: {
				'@type': 'PostalAddress',
				streetAddress: business.street,
				addressLocality: business.suburb,
				addressRegion: business.region,
				postalCode: business.postcode,
				addressCountry: 'AU',
			},
			openingHoursSpecification: [
				{
					'@type': 'OpeningHoursSpecification',
					dayOfWeek: [
						'Monday',
						'Tuesday',
						'Wednesday',
						'Thursday',
						'Friday',
						'Saturday',
						'Sunday',
					],
					opens: business.opens,
					closes: business.closes,
				},
			],
			hasMap: business.maps,
			sameAs: [business.googleProfile, business.facebook],
		},
		{
			'@type': 'WebSite',
			'@id': `${business.url}/#website`,
			url: `${business.url}/`,
			name: business.name,
			inLanguage: 'en-AU',
			publisher: { '@id': `${business.url}/#business` },
		},
		{
			'@type': 'WebPage',
			'@id': `${url}#webpage`,
			url,
			name: page.title,
			description: page.description,
			inLanguage: 'en-AU',
			isPartOf: { '@id': `${business.url}/#website` },
			about: { '@id': `${business.url}/#business` },
		},
	]
	if (page.path !== '/') {
		graph.push({
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Home', item: `${business.url}/` },
				{ '@type': 'ListItem', position: 2, name: page.label, item: url },
			],
		})
	}
	if (page.key) {
		graph.push({
			'@type': 'Service',
			'@id': `${url}#service`,
			name: page.heading,
			serviceType: page.label,
			url,
			description: page.summary,
			provider: { '@id': `${business.url}/#business` },
			areaServed: { '@type': 'Place', name: 'Clayton, Victoria' },
		})
	}
	return { '@context': 'https://schema.org', '@graph': graph }
}

export function escapeHtml(value) {
	return String(value).replace(
		/[&<>"']/g,
		(character) =>
			({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character],
	)
}

export function renderHead(page) {
	const data = structuredData(page)
	return `<title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}">
    <meta name="robots" content="${page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
    ${page.noindex ? '' : `<link rel="canonical" href="${business.url}${page.path}">`}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${business.name}">
    <meta property="og:locale" content="en_AU">
    <meta property="og:title" content="${escapeHtml(page.title)}">
    <meta property="og:description" content="${escapeHtml(page.description)}">
    <meta property="og:url" content="${business.url}${page.path}">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${escapeHtml(page.title)}">
    <meta name="twitter:description" content="${escapeHtml(page.description)}">
    ${data ? `<script id="structured-data" type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}`
}

export function updateHead(path) {
	const page = pageForPath(path)
	// One owner for metadata, shared by the static build and browser navigation.
	document.head
		.querySelectorAll(
			'title, meta[name="description"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], #structured-data',
		)
		.forEach((element) => element.remove())
	document.head.insertAdjacentHTML('beforeend', renderHead(page))
}
