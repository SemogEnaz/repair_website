const { onRequest } = require('firebase-functions/v2/https')
const { createHandlers } = require('./handlers')
const { sendTelegramMessage } = require('./telegram')

require('dotenv').config()

const handlers = createHandlers({
	clientKey: process.env.FUNCTION_SECRET,
	notify: sendTelegramMessage,
})

// CORS and preflight are handled once in handlers.js.
exports.sendRepairRequest = onRequest(handlers.sendRepairRequest)
exports.doorChime = onRequest(handlers.doorChime)
