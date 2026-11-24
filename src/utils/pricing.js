import { shallowRef } from 'vue'

export const REPAIR_SERVICE = Object.freeze({
  SCREEN: 'screen',
  BATTERY: 'battery',
  BACK_GLASS: 'back glass',
  HOUSING: 'housing',
  CHARGE_PORT: 'charge port',
})

export const SUPPORTED_MODELS = Object.freeze([
  '11', '11 Pro', '11 Pro Max',
  '12', '12 Mini', '12 Pro', '12 Pro Max',
  '13', '13 Mini', '13 Pro', '13 Pro Max',
  '14', '14 Plus', '14 Pro', '14 Pro Max',
  '15', '15 Plus', '15 Pro', '15 Pro Max',
  '16e', '16', '16 Plus', '16 Pro', '16 Pro Max',
  '17e', '17', '17 Pro', '17 Pro Max'
])

export const REPAIR_TIME_MINUTES = Object.freeze({
  [REPAIR_SERVICE.SCREEN]: 40,
  [REPAIR_SERVICE.BATTERY]: 40,
  [REPAIR_SERVICE.BACK_GLASS]: 75,
  [REPAIR_SERVICE.HOUSING]: 120,
  [REPAIR_SERVICE.CHARGE_PORT]: 60,
})

const PRICE_QUALITY = Object.freeze({
  BUDGET: 'budget',
  PREMIUM: 'premium',
})

// Build-time prices for prerendering and local development. A loaded database
// catalogue replaces this snapshot entirely, so removed repairs stay unavailable.
const basePrices = { screen: [80, 120], battery: [80, 100], housing: 150, 'charge port': 120 }
const rearGlassPrices = { ...basePrices, 'back glass': 100, housing: 120 }
const series16 = { ...rearGlassPrices, screen: [90, 150], battery: [90, 120] }
const snapshot = Object.fromEntries(SUPPORTED_MODELS.map(model => {
  const key = normalizeModelName(model)
  let prices = basePrices
  if (key.startsWith('16') || key.startsWith('17')) {
    const variant = key.slice(2)
    const housing = { e: 180, '': 200, plus: 220, pro: 250, promax: 250 }
    prices = { ...series16, housing: housing[variant] }
    if (variant === 'promax') prices = { ...prices, screen: [100, 200], battery: [90, 150] }
  } else if (key.startsWith('15') || ['14', '14plus'].includes(key)) prices = rearGlassPrices
  return [key, prices]
}))
const catalogue = shallowRef(snapshot)

export function loadRepairRates(rows) {
  const prices = {}
  for (const { model, service, budget, premium } of rows) {
    if (!SUPPORTED_MODELS.includes(model) || !Object.values(REPAIR_SERVICE).includes(service)) continue
    if (![budget, premium].every(value => Number.isInteger(value) && value > 0)) continue
    const key = normalizeModelName(model)
    prices[key] ??= {}
    prices[key][service] = [budget, premium]
  }
  catalogue.value = prices
}

const BUNDLE_DISCOUNTS = Object.freeze([
  {
    services: [REPAIR_SERVICE.BACK_GLASS, REPAIR_SERVICE.HOUSING],
    amount: 10,
  },
  {
    services: [REPAIR_SERVICE.SCREEN, REPAIR_SERVICE.HOUSING],
    amount: 20,
  },
  {
    services: [REPAIR_SERVICE.HOUSING, REPAIR_SERVICE.CHARGE_PORT],
    amount: 70,
  },
  {
    services: [
      REPAIR_SERVICE.SCREEN,
      REPAIR_SERVICE.HOUSING,
      REPAIR_SERVICE.BATTERY,
    ],
    amount: 30,
  },
])

const BUNDLE_PRICE_FLOORS = Object.freeze([
  {
    services: [REPAIR_SERVICE.SCREEN, REPAIR_SERVICE.CHARGE_PORT],
    quality: PRICE_QUALITY.PREMIUM,
    price: 250,
  },
])

export function normalizeModelName(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/^iphone\s*/, '')
    .replace(/[^a-z0-9]+/g, '')
}

export function getAvailableRepairServices(model) {
  const prices = getModelRepairPrices(model)
  return Object.values(REPAIR_SERVICE).filter((service) => Object.hasOwn(prices, service))
}

export function calculateRepairPrice(quote) {
  const selectedServices = getSelectedServices(quote)

  if (!quote?.model || !selectedServices.length) return 0

  const quality = quote.isPremium ? PRICE_QUALITY.PREMIUM : PRICE_QUALITY.BUDGET
  const prices = getModelRepairPrices(quote.model)
  const selectedSet = new Set(selectedServices)

  const serviceTotal = selectedServices.reduce((total, service) => {
    return total + getServicePrice(prices, service, quality)
  }, 0)

  const discountedTotal = serviceTotal - getBundleDiscount(selectedSet)
  const bundledTotal = applyBundlePriceFloors(discountedTotal, selectedSet, quality)

  return Math.max(bundledTotal, 0)
}

export function getSelectedServices(quote) {
  if (!Array.isArray(quote?.services) || !Array.isArray(quote?.selectedServices)) {
    return []
  }

  const availableServices = new Set(getAvailableRepairServices(quote.model))
  const selected = quote.services
    .filter((_, index) => quote.selectedServices[index])
    .map(normalizeServiceName)
    .filter((service) => availableServices.has(service))

  return [...new Set(selected)]
}

// Only quote services on models where the calculator actually offers them.
export function getRepairPriceRange(service, isPremium = false) {
  const prices = SUPPORTED_MODELS
    .filter((model) => getAvailableRepairServices(model).includes(service))
    .map((model) => calculateRepairPrice({
      model, services: [service], selectedServices: [true], isPremium,
    }))

  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
}

export function calculateRepairTime(quote) {
  if (!quote?.model) return 0
  const selected = getSelectedServices(quote)
  const hasScreen = selected.includes(REPAIR_SERVICE.SCREEN)
  const total = selected.reduce((minutes, service) => {
    if (service === REPAIR_SERVICE.BATTERY && hasScreen) return minutes
    return minutes + REPAIR_TIME_MINUTES[service]
  }, 0)
  return Math.min(total, REPAIR_TIME_MINUTES[REPAIR_SERVICE.HOUSING])
}

export function formatRepairTime(minutes) {
  if (minutes < 60) return `${minutes} mins`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return `${hours} ${hours === 1 ? 'hr' : 'hrs'}${remainder ? ` ${remainder} mins` : ''}`
}

function normalizeServiceName(value) {
  return String(value ?? '').trim().toLowerCase()
}

function getModelRepairPrices(model) {
  return model ? catalogue.value[normalizeModelName(model)] ?? {} : basePrices
}

function getServicePrice(prices, service, quality) {
  const price = prices[service]
  return Array.isArray(price) ? price[quality === PRICE_QUALITY.PREMIUM ? 1 : 0] : price
}

function getBundleDiscount(selectedSet) {
  return BUNDLE_DISCOUNTS.reduce((total, rule) => {
    if (!hasAllServices(selectedSet, rule.services)) return total

    return total + rule.amount
  }, 0)
}

function applyBundlePriceFloors(total, selectedSet, quality) {
  return BUNDLE_PRICE_FLOORS.reduce((currentTotal, rule) => {
    if (!hasAllServices(selectedSet, rule.services)) return currentTotal
    if (rule.quality && rule.quality !== quality) return currentTotal

    return Math.max(currentTotal, rule.price)
  }, total)
}

function hasAllServices(selectedSet, services) {
  return services.every((service) => selectedSet.has(service))
}
