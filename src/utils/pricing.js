import { REPAIR_SERVICE, SUPPORTED_MODELS } from '../../functions/shared/repairs.mjs'

export { REPAIR_SERVICE, SUPPORTED_MODELS }

export const REPAIR_TIME_MINUTES = Object.freeze({
	[REPAIR_SERVICE.SCREEN]: 40,
	[REPAIR_SERVICE.BATTERY]: 40,
	[REPAIR_SERVICE.BACK_GLASS]: 75,
	[REPAIR_SERVICE.HOUSING]: 120,
	[REPAIR_SERVICE.CHARGE_PORT]: 60,
})

// All repair prices in AUD. A single number applies to both quality tiers.
const basePrices = {
	screen: { budget: 100, premium: 140 },
	battery: { budget: 100, premium: 120 },
	housing: 170,
	'charge port': 150,
}
const rearGlassPrices = { ...basePrices, 'back glass': 120, housing: 140 }
const series16And17 = {
	...rearGlassPrices,
	screen: { budget: 110, premium: 170 },
	battery: { budget: 110, premium: 140 },
}
const proMaxPrices = {
	...series16And17,
	screen: { budget: 120, premium: 220 },
	battery: { budget: 110, premium: 170 },
	housing: 270,
}

// Use the same model labels as the picker. Unlisted supported models use basePrices.
const modelPrices = {
	14: rearGlassPrices,
	'14 Plus': rearGlassPrices,
	15: rearGlassPrices,
	'15 Plus': rearGlassPrices,
	'15 Pro': rearGlassPrices,
	'15 Pro Max': rearGlassPrices,
	'16e': { ...series16And17, housing: 200 },
	16: { ...series16And17, housing: 220 },
	'16 Plus': { ...series16And17, housing: 240 },
	'16 Pro': { ...series16And17, housing: 270 },
	'16 Pro Max': proMaxPrices,
	'17e': { ...series16And17, housing: 200 },
	17: { ...series16And17, housing: 220 },
	'17 Pro': { ...series16And17, housing: 270 },
	'17 Pro Max': proMaxPrices,
}

// All matching discounts stack, including the additional three-repair discount.
const bundleDiscounts = [
	{ services: ['back glass', 'housing'], amount: 10 },
	{ services: ['screen', 'housing'], amount: 20 },
	{ services: ['housing', 'charge port'], amount: 70 },
	{ services: ['screen', 'housing', 'battery'], amount: 30 },
]
const premiumScreenAndPortMinimum = 250

const catalogue = new Map(
	SUPPORTED_MODELS.map((model) => [normalizeModelName(model), modelPrices[model] ?? basePrices]),
)

export function normalizeModelName(value) {
	return String(value ?? '')
		.trim()
		.toLowerCase()
		.replace(/^iphone\s*/, '')
		.replace(/[^a-z0-9]/g, '')
}

function pricesFor(model) {
	// Before a model is chosen, show the common repairs without quoting them.
	return model ? (catalogue.get(normalizeModelName(model)) ?? {}) : basePrices
}

export function getAvailableRepairServices(model) {
	const prices = pricesFor(model)
	return Object.values(REPAIR_SERVICE).filter((service) => Object.hasOwn(prices, service))
}

export function getSelectedServices(quote) {
	if (!quote?.model || !Array.isArray(quote.services)) return []
	const selected = new Set(quote.services.map((service) => String(service).trim().toLowerCase()))
	// Filtering in catalogue order also drops duplicates and unsupported repairs.
	return getAvailableRepairServices(quote.model).filter((service) => selected.has(service))
}

function servicePrice(rate, isPremium) {
	return typeof rate === 'number' ? rate : rate[isPremium ? 'premium' : 'budget']
}

export function calculateRepairPrice(quote) {
	const services = getSelectedServices(quote)
	if (!services.length) return 0

	const prices = pricesFor(quote.model)
	let total = 0
	for (const service of services) total += servicePrice(prices[service], quote.isPremium)
	for (const discount of bundleDiscounts) {
		if (discount.services.every((service) => services.includes(service))) {
			total -= discount.amount
		}
	}
	if (quote.isPremium && services.includes('screen') && services.includes('charge port')) {
		return Math.max(total, premiumScreenAndPortMinimum)
	}
	return Math.max(total, 0)
}

export function getRepairPriceRange(service, isPremium = false) {
	const prices = []
	for (const rates of catalogue.values()) {
		if (Object.hasOwn(rates, service)) prices.push(servicePrice(rates[service], isPremium))
	}
	return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
}

export function calculateRepairTime(quote) {
	const services = getSelectedServices(quote)
	let minutes = 0
	for (const service of services) {
		// Battery work overlaps with screen replacement.
		if (service === 'battery' && services.includes('screen')) continue
		minutes += REPAIR_TIME_MINUTES[service]
	}
	return Math.min(minutes, REPAIR_TIME_MINUTES.housing)
}

export function formatRepairTime(minutes) {
	if (minutes < 60) return `${minutes} mins`
	const hours = Math.floor(minutes / 60)
	const remainder = minutes % 60
	return `${hours} ${hours === 1 ? 'hr' : 'hrs'}${remainder ? ` ${remainder} mins` : ''}`
}
