const { validateRepairRequest, formatRepairRequest } = require('./repairRequest')

const allowedOrigins = new Set([
	'https://iphonerepairclayton.com',
	'http://localhost:5173',
	'https://repair-website-zczp.onrender.com',
])

function withRequestChecks(clientKey, handle) {
	return async (req, res) => {
		const origin = req.headers.origin
		if (!allowedOrigins.has(origin)) return res.status(403).send('Forbidden')

		res.set('Access-Control-Allow-Origin', origin)
		res.set('Vary', 'Origin')
		if (req.method === 'OPTIONS') {
			res.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
			res.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key')
			return res.status(204).send('')
		}

		// Compatibility with the public web client. This header is not user authentication.
		if (!clientKey || req.headers['x-api-key'] !== clientKey) {
			return res.status(403).json({ success: false, error: 'Unauthorized' })
		}
		return handle(req, res)
	}
}

function createHandlers({ clientKey, notify }) {
	async function sendRepairRequest(req, res) {
		if (req.method !== 'POST') {
			res.set('Allow', 'POST, OPTIONS')
			return res.status(405).json({ success: false, error: 'Method not allowed' })
		}

		const { details, error } = validateRepairRequest(req.body)
		if (error) return res.status(400).json({ success: false, error })

		try {
			await notify(formatRepairRequest(details))
			return res.status(200).json({ success: true })
		} catch {
			// Provider errors can include a bot URL or customer details.
			console.error('Unable to deliver the repair notification')
			return res.status(500).json({ success: false, error: 'Unable to send repair request' })
		}
	}

	return {
		sendRepairRequest: withRequestChecks(clientKey, sendRepairRequest),
		doorChime: withRequestChecks(clientKey, (_req, res) =>
			res.status(200).json({ message: 'Door chime sent' }),
		),
	}
}

module.exports = { createHandlers }
