import test from 'node:test'
import assert from 'node:assert/strict'
import { sendRepairRequest } from '../src/api/repairRequests.js'

const payload = {
	model: '15',
	services: ['screen'],
	isPremium: true,
	phone: '0412 345 678',
	price: 140,
}
const config = { url: 'https://example.invalid/quote', clientKey: 'test-client' }

test('repair form sends the complete quote once and requires positive confirmation', async () => {
	const calls = []
	const result = await sendRepairRequest(payload, {
		...config,
		request: async (url, options) => {
			calls.push({ url, options })
			return Response.json({ success: true })
		},
	})
	assert.deepEqual(result, { success: true })
	assert.equal(calls.length, 1)
	const [{ url, options }] = calls
	assert.equal(url, config.url)
	assert.equal(options.method, 'POST')
	assert.deepEqual(JSON.parse(options.body), payload)
	assert.equal(options.headers['x-api-key'], config.clientKey)
	assert.ok(options.signal instanceof AbortSignal)
})

test('the form only displays backend details for validation failures', async () => {
	const result = await sendRepairRequest(payload, {
		...config,
		request: async () => Response.json({ error: 'Check your phone number' }, { status: 400 }),
	})
	assert.deepEqual(result, { success: false, error: 'Check your phone number' })
	for (const request of [
		async () => Response.json({ error: 'internal exception' }, { status: 500 }),
		async () => new Response('not JSON'),
		async () => Response.json({}),
		async () => {
			throw new Error('offline')
		},
	]) {
		assert.deepEqual(await sendRepairRequest(payload, { ...config, request }), {
			success: false,
		})
	}
})
