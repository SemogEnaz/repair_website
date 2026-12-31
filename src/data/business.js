const street = '2 Greenfield Drive'
const suburb = 'Clayton'
const region = 'VIC'
const postcode = '3168'
const shortAddress = `${street}, ${suburb} ${region} ${postcode}`
const address = `${shortAddress}, Australia`
const displayPhone = '0411 969 004'
const phone = displayPhone.replace(/\s/g, '').replace(/^0/, '+61')
const opens = '09:00'
const closes = '20:00'

function formatTime(time) {
	const [hours, minutes] = time.split(':').map(Number)
	const clock = hours % 12 || 12
	const suffix = hours < 12 ? 'am' : 'pm'
	return minutes ? `${clock}:${time.slice(-2)} ${suffix}` : `${clock} ${suffix}`
}

const dailyHours = `${formatTime(opens)}–${formatTime(closes)}`

export function whatsappLink(message) {
	return `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}`
}

export const business = Object.freeze({
	name: 'iPhone Repair Clayton',
	url: 'https://iphonerepairclayton.com',
	phone,
	displayPhone,
	street,
	suburb,
	region,
	postcode,
	shortAddress,
	address,
	opens,
	closes,
	dailyHours,
	hours: `Monday–Sunday, ${dailyHours}`,
	visitNote: 'Repairs by appointment. Please confirm your repair time before visiting.',
	googleProfile: 'https://share.google/gN6bCEVwtiARtTuSt',
	maps: 'https://www.google.com/maps?cid=13368272868264682418',
	directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
	facebook: 'https://www.facebook.com/iphonerepairclayton',
	marketplace: 'https://www.facebook.com/marketplace/profile/100077201046828/',
	whatsapp: whatsappLink("Hi, I'd like to enquire about an iPhone repair."),
})
