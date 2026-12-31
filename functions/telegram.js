async function sendTelegramMessage(
	message,
	{ botToken = process.env.BOT_TOKEN, chatId = process.env.CHAT_ID, request = fetch } = {},
) {
	if (!botToken || !chatId) throw new Error('Telegram is not configured')

	const response = await request(`https://api.telegram.org/bot${botToken}/sendMessage`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ chat_id: chatId, text: message }),
		signal: AbortSignal.timeout(10_000),
	})
	if (!response.ok || (await response.json())?.ok !== true) {
		throw new Error('Telegram did not confirm delivery')
	}
}

module.exports = { sendTelegramMessage }
