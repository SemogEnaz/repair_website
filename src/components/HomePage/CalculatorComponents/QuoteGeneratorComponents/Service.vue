<template>
  <div class="service-grid grid w-full grid-cols-2 gap-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      @click="toggleService(option.position)"
      :aria-pressed="Boolean(quote.selectedServices[option.position])"
      :class="[
        'service-button w-full py-2',
        option.fullRow ? 'col-span-2' : '',
        quote.selectedServices[option.position] ? 'selected font-bold' : '',
      ]"
    >
      <span class="service-label" :class="{
        'has-premium-feature': option.value !== REPAIR_SERVICE.SCREEN && option.featureVisible && option.premiumFeature,
      }">
        <span>{{ option.label }}</span>
        <span v-if="option.value === REPAIR_SERVICE.SCREEN" class="screen-tag"
          :class="{ oled: option.premiumFeature === '(OLED)', empty: !option.premiumFeature }">
          <Transition name="fade" mode="out-in">
            <span v-if="option.premiumFeature" :key="option.premiumFeature">{{ option.premiumFeature }}</span>
          </Transition>
        </span>
        <span v-else-if="option.premiumFeature" class="premium-feature" :aria-hidden="!option.featureVisible">
          <span class="premium-feature-clip">
            <span class="premium-feature-text">{{ option.premiumFeature }}</span>
          </span>
        </span>
      </span>
    </button>
  </div>
</template>

<script setup lang="js">
import { computed } from 'vue';
import { REPAIR_SERVICE } from '@/utils/pricing';
import { premiumFeatures } from '@/utils/repairQuote.js';
const quote = defineModel('quote');
const { Alert } = defineProps(['Alert']);

const premiumTags = computed(() => {
  const { oled, diagnostics } = premiumFeatures(quote.value.model)
  return {
    [REPAIR_SERVICE.SCREEN]: oled ? '(OLED)' : '',
    [REPAIR_SERVICE.BATTERY]: diagnostics ? '(DIAGNOSABLE)' : '',
  }
})

const options = computed(() =>
  quote.value.services.map((service, index) => ({
    label: service.charAt(0).toUpperCase() + service.slice(1),
    value: service,
    fullRow: index === quote.value.services.length - 1 && index % 2 === 0,
    premiumFeature: service === REPAIR_SERVICE.SCREEN && !quote.value.isPremium ? '(LCD)' : premiumTags.value[service],
    featureVisible: service === REPAIR_SERVICE.SCREEN || (quote.value.isPremium && premiumTags.value[service]),
    position: index,
  }))
);

const toggleService = (index) => {
  if (!quote.value.model) {
    Alert('Please select an iPhone model first!')
    return
  }

  const updatedServices = [...quote.value.selectedServices]
  updatedServices[index] = !updatedServices[index]

  quote.value = {
    ...quote.value,
    selectedServices: updatedServices
  }

}

</script>

<style lang="css" scoped>
.service-grid .service-button {
  min-width: 0;
  padding: 10px 4px;
  font-size: 0.9375rem;
}
@media (max-width: 480px) {
  .service-label.has-premium-feature {
    flex-direction: column;
    align-items: center;
    transform: none !important;
  }
  .service-label.has-premium-feature .premium-feature-text { padding-left: 0; }
}
@media (max-width: 360px) {
  .service-grid .service-button { font-size: .85rem; }
}
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.service-label {
  --indicator-gap: 0.35rem;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  transform: translateX(0);
  transition: transform 450ms ease 250ms;
}

.service-label.has-premium-feature {
  transform: translateX(6px);
  transition-delay: 0ms;
}

/* The centred inline group moves Screen as the tag grows or shrinks. */
.screen-tag {
  display: inline-flex;
  justify-content: flex-start;
  width: 3.3em;
  margin-left: var(--indicator-gap);
  font-size: .75em;
  font-weight: 400;
  opacity: .65;
  white-space: nowrap;
  transition: width 400ms ease-in-out, margin 400ms ease-in-out;
}
.screen-tag.oled { width: 4.2em; }
.screen-tag.empty { width: 0; margin-left: 0; }

.premium-feature {
  display: inline-grid;
  grid-template-columns: 0fr;
  font-size: 0.75em;
  font-weight: 400;
  transition: grid-template-columns 450ms ease 250ms;
}

.premium-feature-clip {
  min-width: 0;
  overflow: hidden;
}

.premium-feature-text {
  display: block;
  padding-left: var(--indicator-gap);
  opacity: 0;
  transform: translateY(0.65em);
  white-space: nowrap;
  transition: opacity 250ms ease, transform 250ms ease;
}

.has-premium-feature .premium-feature {
  grid-template-columns: 1fr;
  transition-delay: 0ms;
}

.has-premium-feature .premium-feature-text {
  opacity: 0.65;
  transform: translateY(0);
  transition-duration: 350ms;
  transition-delay: 450ms;
}

@media (prefers-reduced-motion: reduce) {
  .screen-tag,
  .screen-tag > span,
  .service-label,
  .premium-feature,
  .premium-feature-text {
    transition: none;
  }
}

.selector-button,
.service-button {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: var(--radius-md);
  background: var(--surface-3);
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.selector-button.selected,
.service-button.selected {
  border-color: rgba(191, 219, 254, 0.6);
  background: linear-gradient(135deg, var(--accent), #2563eb);
  box-shadow: var(--shadow-blue);
}

.selector-button:hover,
.service-button:hover {
  border-color: rgba(147, 197, 253, 0.42);
  transform: translateY(-1px);
}
</style>
