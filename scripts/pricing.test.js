import test from 'node:test'
import assert from 'node:assert/strict'
import { buildRepairRequest, toggleRepair } from '../src/utils/repairQuote.js'
import repairRequest from '../functions/repairRequest.js'
import {
	calculateRepairPrice,
	getAvailableRepairServices,
	SUPPORTED_MODELS,
} from '../src/utils/pricing.js'

const housingOnlyModels = [
	'11',
	'11 Pro',
	'11 Pro Max',
	'12',
	'12 Mini',
	'12 Pro',
	'12 Pro Max',
	'13',
	'13 Mini',
	'13 Pro',
	'13 Pro Max',
	'14 Pro',
	'14 Pro Max',
]
const backGlassModels = ['14', '14 Plus', '15', '15 Plus', '15 Pro', '15 Pro Max']

function price(model, services, isPremium = false) {
	return calculateRepairPrice({ model, services, isPremium })
}

test('iPhone 11 through 15 have $100 budget and $120 premium batteries', () => {
	for (const model of [...housingOnlyModels, ...backGlassModels]) {
		assert.equal(price(model, ['battery']), 100, model)
		assert.equal(price(model, ['battery'], true), 120, model)
	}
})

test('11–13 series and 14 Pro models offer $170 housing without glass-only repairs', () => {
	for (const model of housingOnlyModels) {
		assert.deepEqual(getAvailableRepairServices(model), [
			'screen',
			'battery',
			'housing',
			'charge port',
		])
		assert.equal(price(model, ['housing']), 170, model)
		assert.equal(price(model, ['housing'], true), 170, model)
		assert.equal(price(model, ['back glass']), 0, 'Unavailable repairs must not be charged')
	}
})

test('14, 14 Plus and the 15 series offer $120 back glass and fixed-price housing', () => {
	for (const model of backGlassModels) {
		assert.deepEqual(getAvailableRepairServices(model), [
			'screen',
			'battery',
			'back glass',
			'housing',
			'charge port',
		])
		assert.equal(price(model, ['back glass']), 120, model)
		assert.equal(price(model, ['back glass'], true), 120, model)
		assert.equal(price(model, ['housing']), 140, model)
		assert.equal(price(model, ['housing'], true), 140, model)
	}
	assert.equal(price('iPhone 15 Pro Max', ['housing']), 140)
	assert.equal(price('iPhone 14 Pro Max', ['housing']), 170)
})

test('iPhone 16 and 17 models offer the listed single repairs in both parts qualities', () => {
	const cases = [
		// Model, budget/premium screen, budget/premium battery, housing
		['16e', 110, 170, 110, 140, 200],
		['16', 110, 170, 110, 140, 220],
		['16 Plus', 110, 170, 110, 140, 240],
		['16 Pro', 110, 170, 110, 140, 270],
		['16 Pro Max', 120, 220, 110, 170, 270],
		['17e', 110, 170, 110, 140, 200],
		['17', 110, 170, 110, 140, 220],
		['17 Pro', 110, 170, 110, 140, 270],
		['17 Pro Max', 120, 220, 110, 170, 270],
	]
	for (const [model, screen, premiumScreen, battery, premiumBattery, housing] of cases) {
		assert.ok(SUPPORTED_MODELS.includes(model), model)
		for (const [service, budget, premium] of [
			['screen', screen, premiumScreen],
			['battery', battery, premiumBattery],
			['back glass', 120, 120],
			['housing', housing, housing],
		]) {
			assert.equal(price(model, [service]), budget, model + ' budget ' + service)
			assert.equal(price(model, [service], true), premium, model + ' premium ' + service)
		}
	}
})

test('charging port repairs cost $150 for every model and quality tier', () => {
	for (const model of SUPPORTED_MODELS) {
		assert.equal(price(model, ['charge port']), 150, model)
		assert.equal(price(model, ['charge port'], true), 150, model)
	}
})

test('bundle discounts are preserved and premium screen plus charging exceeds the floor', () => {
	assert.equal(price('13', ['screen', 'housing']), 250)
	assert.equal(price('13', ['housing', 'charge port']), 250)
	assert.equal(price('13', ['screen', 'housing', 'battery']), 320)
	assert.equal(price('13', ['screen', 'housing', 'battery'], true), 380)
	assert.equal(price('15', ['screen', 'housing']), 220)
	assert.equal(price('15', ['screen', 'charge port'], true), 290)
	assert.equal(price('15', ['screen', 'back glass']), 220)
	assert.equal(price('15', ['back glass', 'charge port']), 270)
})

test('back glass and housing cost $250 on supported iPhone 14 and 15 models', () => {
	for (const model of backGlassModels) {
		assert.equal(price(model, ['back glass', 'housing']), 250, model)
		assert.equal(price(model, ['back glass', 'housing'], true), 250, model)
		assert.equal(price(model, ['screen', 'back glass', 'housing']), 330, model)
		assert.equal(price(model, ['housing', 'back glass', 'charge port']), 330, model)
		for (const isPremium of [false, true]) {
			for (const service of ['back glass', 'housing']) {
				const both = { model, services: ['back glass', 'housing'], isPremium }
				const otherService = service === 'housing' ? 'back glass' : 'housing'
				const onlyOne = toggleRepair(both, otherService)
				assert.equal(calculateRepairPrice(onlyOne), price(model, [service], isPremium))
			}
		}
	}
})

test('every available repair combination has a valid price and passes the enquiry validator', () => {
	for (const model of SUPPORTED_MODELS) {
		const combinations = [[]]
		for (const service of getAvailableRepairServices(model)) {
			combinations.push(...combinations.map((selected) => [...selected, service]))
		}
		for (const services of combinations) {
			if (!services.length) continue
			for (const isPremium of [false, true]) {
				const quote = { model, services, isPremium }
				const payload = buildRepairRequest(quote, '0412 345 678')
				assert.deepEqual(payload.services, services)
				assert.ok(
					Number.isFinite(payload.price) && payload.price > 0,
					JSON.stringify(quote),
				)
				assert.deepEqual(repairRequest.validateRepairRequest(payload), { details: payload })
			}
		}
	}
})

test('quotes cannot double-charge duplicate services and empty quotes remain zero', () => {
	assert.equal(price('15', ['back glass', 'housing', 'back glass']), 250)
	assert.equal(price('15', ['battery', 'battery'], true), 120)
	assert.equal(price('', ['battery']), 0)
	assert.equal(price('15', []), 0)
})
