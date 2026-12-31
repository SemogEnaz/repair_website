// The deployed endpoint expects a public client identifier with each request.
export async function sendRepairRequest(
	payload,
	{
		url = import.meta.env?.VITE_API_URL,
		clientKey = import.meta.env?.VITE_QUOTE_CLIENT_KEY,
		request = fetch,
	} = {},
) {
	if (!url || !clientKey) return { success: false }

	const controller = new AbortController()
	const timeout = setTimeout(() => controller.abort(), 15_000)
	try {
		const response = await request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'x-api-key': clientKey },
			body: JSON.stringify(payload),
			signal: controller.signal,
		})
		const result = await response.json()
		if (response.ok && result?.success === true) return { success: true }
		if (response.status === 400 && typeof result?.error === 'string') {
			return { success: false, error: result.error }
		}
		return { success: false }
	} catch {
		// A timeout or unreadable response does not mean a second send is safe.
		return { success: false }
	} finally {
		clearTimeout(timeout)
	}
}
