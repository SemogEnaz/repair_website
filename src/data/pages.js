import { services } from './services.js'
import { business } from './business.js'

// Vue Router, prerendering, metadata and the sitemap all use these paths.
export const pages = [
	{
		name: 'home',
		path: '/',
		title: 'iPhone Repair Clayton | Screen, Battery & Back Glass Repairs',
		description: `iPhone screen, battery, back glass and charging port repairs in Clayton. Compare online estimates and book at ${business.street}. Call ${business.displayPhone}.`,
		label: 'Home',
	},
	...services,
	{
		name: 'prices',
		path: '/repair-prices/',
		title: 'iPhone Repair Prices Clayton | Instant Repair Estimate',
		description:
			'Compare iPhone screen, battery, back glass and charging port repair estimates in Clayton. Select your model and parts options, then request an appointment.',
		label: 'Repair prices',
	},
	{
		name: 'contact',
		path: '/contact/',
		title: 'Contact iPhone Repair Clayton | Phone, Hours & Directions',
		description: `Call or WhatsApp ${business.displayPhone} to book an iPhone repair. Visit ${business.shortAddress} by appointment. Open daily, ${business.dailyHours}.`,
		label: 'Contact',
	},
	{
		name: 'about',
		path: '/about/',
		title: 'About iPhone Repair Clayton | Local Repairs & Warranty',
		description: `Learn about iPhone Repair Clayton, our repair process, parts and 12-month repair warranty. Find us at ${business.street}, ${business.suburb}, by appointment.`,
		label: 'About',
	},
	{
		name: 'buy',
		path: '/buy/',
		title: 'Second-Hand iPhones Clayton | Buy & Trade In',
		description:
			'Browse available second-hand iPhones for pickup in Clayton. View current Marketplace listings or contact iPhone Repair Clayton about an iPhone trade-in.',
		label: 'Buy & trade in',
	},
	{
		name: 'battery',
		path: '/battery/',
		title: 'iPhone Battery Health Guide | iPhone Repair Clayton',
		description:
			'Understand iPhone Battery Health, common signs of battery ageing and when to consider replacement. Explore local battery repair options in Clayton.',
		label: 'Battery health guide',
	},
]
export const calculatorRedirect = {
	path: '/calculator',
	destination: pages.find((page) => page.name === 'prices').path,
}

export const notFoundPage = {
	path: '/404',
	title: 'Page Not Found | iPhone Repair Clayton',
	description: 'Find iPhone repairs, prices and contact information for iPhone Repair Clayton.',
	noindex: true,
}

export function pageForPath(path) {
	const cleanPath = path.split(/[?#]/)[0].replace(/\/*$/, '/')
	return pages.find((page) => page.path === cleanPath) || notFoundPage
}
