import { business } from '../data/business.js'

export function loadClarity() {
	if (!import.meta.env.PROD || window.location.origin !== business.url) return

	try {
		if (localStorage.getItem('admin-mode') === 'true') return
	} catch {
		// Leave recording off if the browser blocks storage.
		return
	}

	// Queue events until the asynchronous Clarity script takes over.
	window.clarity ??= function clarity() {
		clarity.q ??= []
		clarity.q.push(arguments)
	}
	const script = document.createElement('script')
	script.async = true
	script.src = 'https://www.clarity.ms/tag/wrzr8gzxb0'
	document.head.appendChild(script)
}
