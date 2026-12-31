const test = require('node:test')
const assert = require('node:assert/strict')
const { createHandlers } = require('./handlers')
const { formatRepairRequest, validateRepairRequest } = require('./repairRequest')
const { sendTelegramMessage } = require('./telegram')

const details = { model: '15', services: ['battery'], phone: '0400 000 000', price: 100 }
const headers = { origin: 'https://iphonerepairclayton.com', 'x-api-key': 'test-key' }

test('Telegram messages distinguish Budget, Premium and legacy enquiries', () => {
	assert.match(formatRepairRequest({ ...details, isPremium: true }), /Parts quality: Premium/)
	assert.match(formatRepairRequest({ ...details, isPremium: false }), /Parts quality: Budget/)
	assert.match(formatRepairRequest(details), /Not specified — confirm with customer/)
	assert.match(
		formatRepairRequest({ ...details, services: ['housing'], isPremium: true }),
		/Not applicable/,
	)
})

async function request(overrides = {}, clientKey = 'test-key', notify) {
	const sent = []
	const { sendRepairRequest } = createHandlers({
		clientKey,
		notify: notify ?? ((message) => sent.push(message)),
	})
	const response = {
		headers: {},
		set(name, value) {
			this.headers[name] = value
		},
		status(code) {
			this.statusCode = code
			return this
		},
		json(data) {
			this.body = data
		},
		send(data) {
			this.body = data
		},
	}
	await sendRepairRequest({ method: 'POST', headers, body: details, ...overrides }, response)
	return { response, sent }
}

test('the endpoint normalizes the request and sends one complete message', async () => {
	const body = { ...details, services: [' Battery ', 'battery'], isPremium: true, price: 120 }
	const { response, sent } = await request({ body })
	assert.equal(response.statusCode, 200)
	assert.equal(response.body.success, true)
	assert.equal(sent.length, 1)
	assert.match(sent[0], /Services: battery\n/)
	assert.match(sent[0], /Parts quality: Premium/)
	assert.match(sent[0], /Estimate: \$120\.00 AUD/)
})

test('invalid requests cannot send a notification', async () => {
	for (const invalid of [
		{ model: 'unknown' },
		{ services: [] },
		{ services: ['unknown'] },
		{ isPremium: 'false' },
		{ phone: 'please call me' },
		{ phone: ['0412 345 678'] },
		{ phone: { toString: '0412 345 678' } },
		{ price: -1 },
		{ price: 3001 },
		{ price: 'free' },
	]) {
		const { response, sent } = await request({ body: { ...details, ...invalid } })
		assert.equal(response.statusCode, 400)
		assert.equal(sent.length, 0)
	}
	assert.ok(validateRepairRequest(null).error)
})

test('method and client checks happen before notifications, including preflight', async () => {
	for (const [options, status, key] of [
		[{ method: 'OPTIONS' }, 204],
		[{ method: 'GET' }, 405],
		[{ headers: { ...headers, origin: 'https://example.invalid' } }, 403],
		[{ headers: { origin: headers.origin } }, 403],
		[{ headers: { origin: headers.origin } }, 403, ''],
	]) {
		const { response, sent } = await request(options, key)
		assert.equal(response.statusCode, status)
		assert.equal(sent.length, 0)
	}
})

test('Telegram must confirm successful delivery', async () => {
	const config = { botToken: 'test-bot', chatId: 'test-chat' }
	await sendTelegramMessage('hello', {
		...config,
		request: async (_url, options) => {
			assert.deepEqual(JSON.parse(options.body), { chat_id: config.chatId, text: 'hello' })
			return Response.json({ ok: true })
		},
	})
	for (const response of [
		Response.json({ ok: false }),
		new Response('invalid'),
		new Response('', { status: 502 }),
	]) {
		await assert.rejects(
			sendTelegramMessage('hello', { ...config, request: async () => response }),
		)
	}
})

test('a failed delivery does not confirm the enquiry or expose the provider error', async (t) => {
	const log = t.mock.method(console, 'error', () => {})
	const { response } = await request({}, 'test-key', async () => {
		throw new Error('private provider details')
	})
	assert.equal(response.statusCode, 500)
	assert.deepEqual(response.body, { success: false, error: 'Unable to send repair request' })
	assert.equal(log.mock.callCount(), 1)
	assert.doesNotMatch(JSON.stringify(log.mock.calls[0].arguments), /private provider details/)
})
