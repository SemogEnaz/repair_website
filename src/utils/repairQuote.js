import { whatsappLink } from '../data/business.js'
import { hasPartsChoice, partsQualityLabel } from '../../functions/shared/repairs.mjs'
import {
	SUPPORTED_MODELS,
	calculateRepairPrice,
	calculateRepairTime,
	formatRepairTime,
	getAvailableRepairServices,
	getSelectedServices,
	normalizeModelName,
} from './pricing.js'

export function modelsForService(service) {
	if (!service) return SUPPORTED_MODELS
	return SUPPORTED_MODELS.filter((model) => getAvailableRepairServices(model).includes(service))
}

// Only store the customer's choices. Prices, times and available repairs are derived.
export function createQuote() {
	return { model: '', services: [], isPremium: false }
}

export function withQuoteModel(quote, model, presetService) {
	// Apply the page's repair once. Later model changes respect the customer's edits.
	const services = !quote.model && presetService ? [presetService] : quote.services
	return { ...quote, model, services: getSelectedServices({ model, services }) }
}

export function toggleRepair(quote, service) {
	const services = new Set(quote.services)
	if (services.has(service)) services.delete(service)
	else services.add(service)

	return {
		...quote,
		services: getSelectedServices({ model: quote.model, services: [...services] }),
	}
}

export function serviceLabel(service) {
	return service.charAt(0).toUpperCase() + service.slice(1)
}

export function premiumFeatures(model) {
	const key = normalizeModelName(model)
	return {
		oled: Boolean(key) && key !== '11',
		diagnostics: Boolean(key) && !key.startsWith('11'),
	}
}

export function compareParts(quote) {
	const selected = getSelectedServices(quote)
	if (!hasPartsChoice(selected)) return null

	// Compare complete estimates so bundle discounts match the enquiry.
	const budget = calculateRepairPrice({ ...quote, isPremium: false })
	const premium = calculateRepairPrice({ ...quote, isPremium: true })
	const screen = selected.includes('screen')
	const battery = selected.includes('battery')
	const features = premiumFeatures(quote.model)
	return {
		budget,
		premium,
		difference: premium - budget,
		screen,
		battery,
		oled: screen && features.oled,
		diagnostics: battery && features.diagnostics,
	}
}

export function getPartsQualityLabel(quote) {
	return partsQualityLabel(getSelectedServices(quote), Boolean(quote.isPremium))
}

export function buildRepairRequest(quote, phone) {
	return {
		model: quote.model,
		services: getSelectedServices(quote),
		isPremium: Boolean(quote.isPremium),
		price: calculateRepairPrice(quote),
		phone,
	}
}

export function getRepairWhatsAppUrl(quote) {
	const services = getSelectedServices(quote)
	if (!services.length) return null

	const message = [
		"Hi Zane, I'd like to enquire about this repair:",
		`Model: iPhone ${quote.model}`,
		`Services: ${services.join(' + ')}`,
		`Parts quality: ${getPartsQualityLabel(quote)}`,
		`Estimate: $${calculateRepairPrice(quote)} AUD`,
		`Estimated repair time: ${formatRepairTime(calculateRepairTime(quote))}`,
		'Could you confirm the final quote, parts availability and a suitable appointment?',
	].join('\n')
	return whatsappLink(message)
}
