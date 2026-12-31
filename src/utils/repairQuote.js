import { business } from '../data/business.js'
import {
  REPAIR_SERVICE, SUPPORTED_MODELS, calculateRepairPrice, calculateRepairTime, formatRepairTime,
  getAvailableRepairServices, getSelectedServices, normalizeModelName,
} from './pricing.js'

export function modelsForService(service) {
  return service
    ? SUPPORTED_MODELS.filter((model) => getAvailableRepairServices(model).includes(service))
    : SUPPORTED_MODELS
}

// Apply the page's repair once. Later model changes respect the customer's edits.
export function withQuoteModel(quote, model, presetService) {
  const services = getAvailableRepairServices(model)
  const selected = new Set(getSelectedServices(quote))
  if (!quote.model && presetService) selected.add(presetService)
  return {
    ...quote,
    model,
    services,
    selectedServices: services.map((service) => selected.has(service)),
  }
}

export function premiumFeatures(model) {
  const key = normalizeModelName(model)
  return {
    oled: Boolean(key) && key !== '11',
    diagnostics: Boolean(key) && !key.startsWith('11'),
  }
}

export function compareParts(quote) {
  const selected = getSelectedServices(quote)
  const screen = selected.includes(REPAIR_SERVICE.SCREEN)
  const battery = selected.includes(REPAIR_SERVICE.BATTERY)
  if (!quote.model || (!screen && !battery)) return null

  // Compare complete estimates so that bundles use the same discounts as the enquiry.
  const budget = calculateRepairPrice({ ...quote, isPremium: false })
  const premium = calculateRepairPrice({ ...quote, isPremium: true })
  const features = premiumFeatures(quote.model)
  return {
    budget,
    premium,
    difference: premium - budget,
    screen,
    battery,
    oled: screen && features.oled,
    diagnostics: battery && features.diagnostics,
  }
}

export function getPartsQualityLabel(quote) {
  const hasQualityOption = getSelectedServices(quote).some((service) =>
    service === REPAIR_SERVICE.SCREEN || service === REPAIR_SERVICE.BATTERY,
  )
  return hasQualityOption ? (quote.isPremium ? 'Premium' : 'Budget') : 'Not applicable'
}

export function buildRepairRequest(quote, phone) {
  return {
    model: quote.model,
    services: getSelectedServices(quote),
    isPremium: Boolean(quote.isPremium),
    price: calculateRepairPrice(quote),
    phone,
  }
}

export function getRepairWhatsAppUrl(quote) {
  if (!quote?.model || !getSelectedServices(quote).length) return null
  const message = [
    `Hi Zane, I'd like to enquire about this repair:`,
    `Model: iPhone ${quote.model}`,
    `Services: ${getSelectedServices(quote).join(' + ')}`,
    `Parts quality: ${getPartsQualityLabel(quote)}`,
    `Estimate: $${calculateRepairPrice(quote)} AUD`,
    `Estimated repair time: ${formatRepairTime(calculateRepairTime(quote))}`,
    'Could you confirm the final quote, parts availability and a suitable appointment?',
  ].join('\n')
  return `https://wa.me/${business.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
