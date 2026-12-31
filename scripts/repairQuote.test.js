import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateRepairTime, formatRepairTime, getRepairPriceRange } from '../src/utils/pricing.js'
import {
	buildRepairRequest,
	compareParts,
	getPartsQualityLabel,
	getRepairWhatsAppUrl,
	createQuote,
	modelsForService,
	toggleRepair,
	withQuoteModel,
} from '../src/utils/repairQuote.js'

function quote(services, isPremium = false, model = '15') {
	return { model, services, isPremium, price: 999 }
}

test('public price ranges exclude unavailable repairs and include Premium batteries', () => {
	assert.deepEqual(getRepairPriceRange('back glass'), { min: 120, max: 120 })
	assert.deepEqual(getRepairPriceRange('battery'), { min: 100, max: 110 })
	assert.deepEqual(getRepairPriceRange('battery', true), { min: 120, max: 170 })
	assert.deepEqual(getRepairPriceRange('housing'), { min: 140, max: 270 })
	assert.equal(getRepairPriceRange('unavailable'), null)
})

test('enquiries carry the chosen quality and recalculate the price instead of using stale display state', () => {
	assert.deepEqual(buildRepairRequest(quote(['battery'], true), '0400 000 000'), {
		model: '15',
		services: ['battery'],
		isPremium: true,
		price: 120,
		phone: '0400 000 000',
	})
	assert.equal(buildRepairRequest(quote(['battery']), '').price, 100)
	assert.equal(getPartsQualityLabel(quote(['battery'], true)), 'Premium')
	assert.equal(getPartsQualityLabel(quote(['screen'])), 'Budget')
	assert.equal(getPartsQualityLabel(quote(['housing'], true)), 'Not applicable')
})

test('WhatsApp includes the same repair estimate, quality and time without adding contact form data', () => {
	const details = { ...quote(['screen', 'battery'], true), phone: '0400 000 000' }
	const url = new URL(getRepairWhatsAppUrl(details))
	const message = url.searchParams.get('text')
	assert.equal(url.origin + url.pathname, 'https://wa.me/61411969004')
	for (const expected of ['iPhone 15', 'screen + battery', 'Premium', '$260 AUD', '40 mins']) {
		assert.ok(message.includes(expected), expected)
	}
	assert.ok(!message.includes(details.phone))
	assert.equal(getRepairWhatsAppUrl(quote(['screen'], false, '')), null)
	assert.equal(getRepairWhatsAppUrl(quote([])), null)
})

test('repair times agree for single repairs, overlap, unavailable services and empty selections', () => {
	assert.equal(calculateRepairTime(quote(['back glass'])), 75)
	assert.equal(formatRepairTime(75), '1 hr 15 mins')
	assert.equal(calculateRepairTime(quote(['screen', 'battery'])), 40)
	assert.equal(calculateRepairTime(quote(['housing', 'battery'])), 120)
	assert.equal(calculateRepairTime(quote(['back glass'], false, '11')), 0)
	assert.equal(calculateRepairTime(quote(['screen'], false, '')), 0)
	assert.equal(calculateRepairTime(quote([])), 0)
})

test('comparison prices match both enquiries, including discounts and model-specific upgrades', () => {
	for (const [model, repairs, budget, premium] of [
		['15 Pro', ['screen'], 100, 140],
		['15 Pro', ['battery'], 100, 120],
		['15 Pro', ['screen', 'battery', 'housing'], 290, 350],
		['16', ['screen'], 110, 170],
		['17 Pro Max', ['screen'], 120, 220],
	]) {
		const request = quote(repairs, false, model)
		const parts = compareParts(request)
		assert.equal(parts.budget, budget)
		assert.equal(parts.premium, premium)
		assert.equal(parts.difference, premium - budget)
		for (const isPremium of [false, true]) {
			const choice = { ...request, isPremium }
			const price = isPremium ? premium : budget
			assert.equal(buildRepairRequest(choice, '').price, price)
			assert.ok(
				new URL(getRepairWhatsAppUrl(choice)).searchParams
					.get('text')
					.includes('$' + price + ' AUD'),
			)
		}
	}
})

test('comparison only offers supported features and excludes fixed-price services', () => {
	assert.equal(compareParts(quote([])), null)
	assert.equal(compareParts(quote(['screen'], false, '')), null)
	assert.equal(compareParts(quote(['charge port', 'housing', 'back glass'])), null)
	const both = ['screen', 'battery']
	for (const model of ['11', '11 Pro', '11 Pro Max']) {
		const comparison = compareParts(quote(both, false, model))
		assert.equal(comparison.oled, model !== '11')
		assert.equal(comparison.diagnostics, false)
	}
	assert.equal(compareParts(quote(both)).diagnostics, true)
	assert.equal(compareParts(quote(['battery'])).oled, false)
	assert.equal(compareParts(quote(['screen'])).diagnostics, false)
})

test('model picker applies the requested service once and never quotes unavailable back glass', () => {
	const empty = createQuote()
	for (const repair of ['screen', 'battery', 'charge port', 'back glass']) {
		for (const model of modelsForService(repair)) {
			const selected = withQuoteModel(empty, model, repair)
			assert.deepEqual(buildRepairRequest(selected, '').services, [repair])
			const cleared = toggleRepair(selected, repair)
			assert.deepEqual(
				buildRepairRequest(withQuoteModel(cleared, '16', repair), '').services,
				[],
			)
		}
	}
	assert.ok(!modelsForService('back glass').includes('14 Pro'))
	assert.ok(modelsForService('back glass').includes('14'))
	const glass = withQuoteModel(empty, '15', 'back glass')
	assert.equal(buildRepairRequest(withQuoteModel(glass, '14 Pro'), '').price, 0)
})

test('selections survive model changes by name even when back glass changes the service order', () => {
	const initial = withQuoteModel(createQuote(), '15', 'charge port')
	const selected = toggleRepair(toggleRepair(initial, 'housing'), 'back glass')
	const changed = withQuoteModel(selected, '13')
	assert.deepEqual(changed.services, ['housing', 'charge port'])
	assert.deepEqual(withQuoteModel(changed, '17').services, changed.services)
	assert.deepEqual(initial.services, ['charge port'])
	assert.deepEqual(toggleRepair(createQuote(), 'screen'), createQuote())
	assert.deepEqual(toggleRepair(changed, 'back glass'), changed)
})
