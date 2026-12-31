const { validatePhoneNumber } = require('./shared/phone.mjs')
const { REPAIR_SERVICE, SUPPORTED_MODELS, partsQualityLabel } = require('./shared/repairs.mjs')

const allowedServices = new Set(Object.values(REPAIR_SERVICE))
const invalidQuote = 'Invalid quote details. Please refresh and try again.'

function cleanText(value) {
	return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

function validateRepairRequest(body) {
	const model = cleanText(body?.model)
	if (!SUPPORTED_MODELS.includes(model) || !Array.isArray(body.services)) {
		return { error: invalidQuote }
	}

	const services = [...new Set(body.services.map((service) => cleanText(service).toLowerCase()))]
	if (!services.length || !services.every((service) => allowedServices.has(service))) {
		return { error: invalidQuote }
	}

	// Older versions of the form omitted parts quality.
	const { isPremium, price } = body
	if (isPremium !== undefined && typeof isPremium !== 'boolean') {
		return { error: 'Invalid parts quality. Please refresh and try again.' }
	}
	// This is an estimate supplied by the customer, never a payment amount.
	if (!Number.isFinite(price) || price <= 0 || price > 3000) return { error: invalidQuote }

	const phone = validatePhoneNumber(body.phone)
	if (!phone.isValid) return { error: phone.message }

	return { details: { model, services, phone: phone.phone, price, isPremium } }
}

function formatRepairRequest({ model, services, phone, price, isPremium }, now = new Date()) {
	const quality = partsQualityLabel(services, isPremium)
	const localTime = { timeZone: 'Australia/Melbourne' }

	return [
		'🔧 New Repair Request',
		'',
		`📱 Model: ${model}`,
		`🛠 Services: ${services.join(', ')}`,
		`⭐ Parts quality: ${quality}`,
		`💰 Estimate: $${price.toFixed(2)} AUD`,
		'',
		`📞 Phone: ${phone}`,
		'',
		`🗓️ Date Created: ${now.toLocaleDateString('en-AU', localTime)}`,
		`⏰ Time Created: ${now.toLocaleTimeString('en-AU', localTime)}`,
	].join('\n')
}

module.exports = { formatRepairRequest, validateRepairRequest }
