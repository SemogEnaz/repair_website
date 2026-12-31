export const PHONE_REQUIRED_MESSAGE =
	'Please enter a phone number so I can contact you for further details. Thank you!'

export const PHONE_INVALID_MESSAGE =
	'Please enter a real phone number using digits only. Spaces, brackets, dashes and +61 are okay.'

export const MAX_PHONE_LENGTH = 32
const ALLOWED_PHONE_CHARACTERS = /^\+?[\d() -]+$/
const AU_LOCAL_PHONE_PATTERN = /^0[23478]\d{8}$/
const AU_COUNTRY_PHONE_PATTERN = /^61[23478]\d{8}$/
const INTERNATIONAL_PHONE_PATTERN = /^[1-9]\d{7,14}$/

export function sanitizePhoneInput(value) {
	const phone = String(value ?? '').replace(/[^\d+() -]/g, '')

	const prefix = phone.startsWith('+') ? '+' : ''
	const number = phone.replace(/\+/g, '').replace(/ +/g, ' ')
	return (prefix + number).slice(0, MAX_PHONE_LENGTH)
}

function hasValidPhoneShape(phone, digits) {
	return (
		AU_LOCAL_PHONE_PATTERN.test(digits) ||
		AU_COUNTRY_PHONE_PATTERN.test(digits) ||
		(phone.startsWith('+') && INTERNATIONAL_PHONE_PATTERN.test(digits))
	)
}

export function validatePhoneNumber(value) {
	const phone = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
	const digits = phone.replace(/\D/g, '')

	if (!phone) {
		return {
			isValid: false,
			message: PHONE_REQUIRED_MESSAGE,
		}
	}

	if (
		phone.length > MAX_PHONE_LENGTH ||
		!ALLOWED_PHONE_CHARACTERS.test(phone) ||
		!hasValidPhoneShape(phone, digits) ||
		/^(\d)\1+$/.test(digits)
	) {
		return {
			isValid: false,
			message: PHONE_INVALID_MESSAGE,
		}
	}

	return {
		isValid: true,
		message: '',
		phone,
		digits,
	}
}
