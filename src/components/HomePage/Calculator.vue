<template>
  <section id="quote" :class="presetService ? 'mt-5' : ['tech-panel p-3 sm:p-8', { 'my-6': headingTag !== 'h1' }]">
    <component v-if="!presetService" :is="headingTag" class="mb-4 text-3xl sm:text-4xl font-bold tracking-tight text-center">
      Price Calculator
    </component>
    <noscript><p class="tech-muted">Enable JavaScript to calculate an estimate, or <a href="tel:+61411969004" class="underline">call 0411 969 004</a> for a quote.</p></noscript>

    <div class="mx-auto flex max-w-xl flex-col gap-3">
      <fieldset :disabled="isSubmitting" class="min-w-0">
        <QuoteGenerator v-model="quote" :preset-service="presetService" :Alert="showAlert" />
      </fieldset>
      <template v-if="!presetService || quote.model">
        <ServiceSummary :quote="quote" />
        <SubmitQuoteTelegram :quote="quote" :Alert="showAlert" @submitting="isSubmitting = $event" />
        <p class="tech-soft text-xs text-center">
          This is an estimate. We'll confirm the final price and appointment before you visit.
        </p>
      </template>
    </div>
  </section>
  <Alert ref="alertRef" />
</template>

<script setup>
import { ref } from 'vue'
import { withQuoteModel } from '@/utils/repairQuote.js'
import Alert from '../Alert.vue'
import ServiceSummary from './CalculatorComponents/ServiceSummary.vue'
import QuoteGenerator from './CalculatorComponents/QuoteGenerator.vue'
import SubmitQuoteTelegram from './CalculatorComponents/SubmitQuote/SubmitQuoteTelegram.vue'

defineProps({
  headingTag: { type: String, default: 'h2' },
  presetService: String,
})

const alertRef = ref(null)
const isSubmitting = ref(false)
const quote = ref(withQuoteModel({ isPremium: false }, ''))

function showAlert(...args) {
  alertRef.value?.trigger(...args)
}
</script>
