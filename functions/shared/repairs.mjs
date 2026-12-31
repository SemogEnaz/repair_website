// Shared by the Vue calculator and the separately deployed Firebase function.
export const REPAIR_SERVICE = Object.freeze({
	SCREEN: 'screen',
	BATTERY: 'battery',
	BACK_GLASS: 'back glass',
	HOUSING: 'housing',
	CHARGE_PORT: 'charge port',
})

export const SUPPORTED_MODELS = Object.freeze([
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
	'14',
	'14 Plus',
	'14 Pro',
	'14 Pro Max',
	'15',
	'15 Plus',
	'15 Pro',
	'15 Pro Max',
	'16e',
	'16',
	'16 Plus',
	'16 Pro',
	'16 Pro Max',
	'17e',
	'17',
	'17 Pro',
	'17 Pro Max',
])

export function hasPartsChoice(services) {
	return services.includes(REPAIR_SERVICE.SCREEN) || services.includes(REPAIR_SERVICE.BATTERY)
}

export function partsQualityLabel(services, isPremium) {
	if (!hasPartsChoice(services)) return 'Not applicable'
	if (isPremium === undefined) return 'Not specified — confirm with customer'
	return isPremium ? 'Premium' : 'Budget'
}
