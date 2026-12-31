<template>
  <section id="quote" class="tech-panel calculator flex flex-col items-center gap-3 px-4 py-5 sm:p-10" :class="{ 'my-6': headingTag !== 'h1' }">

    <component :is="headingTag" class="text-3xl sm:text-4xl font-bold tracking-tight text-center">
      Price Calculator
    </component>
    <noscript><p class="tech-muted">Enable JavaScript to calculate an estimate, or <a href="tel:+61411969004" class="underline">call 0411 969 004</a> for a quote.</p></noscript>

    <!-- Column Titles (desktop only) -->
    <div class="tech-card hidden sm:flex w-full gap-4 justify-evenly p-4 text-sm">
      <p class="w-1/3 text-center">iPhone Model</p>
      <p class="w-1/3 text-center">Services</p>
      <p class="w-1/3 text-center">Price & Time</p>
    </div>

    <!-- Main Content -->
    <div class="tech-card flex flex-col sm:flex-row w-full gap-4 p-4">

      <!-- Calculator and Submission form-->
      <div class="flex flex-col w-full gap-3">

        <!-- Just Calculator -->
        <!-- Cant send the alert ref down but we can send a funciton that changes the alert ref of the parent -->
        <fieldset :disabled="isSubmitting" class="min-w-0">
          <QuoteGenerator v-model="quote" :Alert="(...args) => alertRef?.trigger(...args)"/>
        </fieldset>

        <!-- Selected services summary -->
        <RouterLink v-if="quote.model && !quote.services.length" to="/contact/" class="tech-button py-2">Contact us for iPhone {{ quote.model }} pricing</RouterLink>
        <ServiceSummary :quote="quote"/>

        <!-- Contact form information -->
		 <SubmitQuoteTelegram v-if="!quote.model || quote.services.length" :quote="quote" :Alert="(...args) => alertRef?.trigger(...args)" @submitting="isSubmitting = $event"/>

      </div>

    </div>

    <div>
      <p class="tech-soft text-xs text-center">
        *Further communications may take place over facebook, whatsapp or other messaging platforms. This form is just an initial estimate and isn't a binding quote.
      </p>
    </div>

  </section>

  <Alert ref="alertRef" />

</template>

<script setup>
import { ref, watch } from 'vue'
import { getAvailableRepairServices } from '@/utils/pricing'
import Alert from '../Alert.vue'
import ServiceSummary from './CalculatorComponents/ServiceSummary.vue';
import QuoteGenerator from './CalculatorComponents/QuoteGenerator.vue';
//import SubmitQuoteMessenger from './CalculatorComponents/SubmitQuote/SubmitQuoteMessenger.vue';
import SubmitQuoteTelegram from './CalculatorComponents/SubmitQuote/SubmitQuoteTelegram.vue';

defineProps({ headingTag: { type: String, default: 'h2' } });

// ---------------- DATA ----------------

const alertRef = ref(null);
const isSubmitting = ref(false);

const services = getAvailableRepairServices('')

const quote = ref({
  model: '',
  services: services,
  selectedServices: services.map(() => false),
  isPremium: false,
  price: 0,
  time: '',
});


watch(() => [quote.value.model, ...getAvailableRepairServices(quote.value.model)].join('|'), () => {
  const services = getAvailableRepairServices(quote.value.model)
  const selected = new Set(
    quote.value.services.filter((_, index) => quote.value.selectedServices[index]),
  )
  quote.value = {
    ...quote.value,
    services,
    selectedServices: services.map((service) => selected.has(service)),
  }
}, { flush: 'sync' });

</script>

<style scoped>

.price-card {
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-md);
  background:
    radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.22), transparent 58%),
    rgba(15, 23, 42, 0.62);
}

.caret {
  width: 6px;
  height: 6px;
  border-right: 2px solid white;
  border-bottom: 2px solid white;
  transform: rotate(45deg);
  transition: transform 0.25s ease;
}

.caret.open {
  transform: rotate(225deg);
}

input[type="checkbox"] {
  position: relative;
  width: 72px;
  height: 38px;
  appearance: none;
  -webkit-appearance: none;

  background: linear-gradient(
    180deg,
    rgba(30, 41, 59, 0.95),
    rgba(15, 23, 42, 0.95)
  );

  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 999px;

  cursor: pointer;
  transition: all 0.25s ease;

  box-shadow:
    inset 0 1px 2px rgba(255,255,255,0.05),
    inset 0 -2px 6px rgba(0,0,0,0.35),
    0 0 0 rgba(59,130,246,0);
}

input[type="checkbox"]::before {
  content: "";

  position: absolute;
  top: 3px;
  left: 3px;

  width: 30px;
  height: 30px;
  border-radius: 50%;

  background: linear-gradient(
    180deg,
    rgba(255,255,255,0.95),
    rgba(226,232,240,0.95)
  );

  transition: all 0.25s ease;

  box-shadow:
    0 2px 8px rgba(0,0,0,0.35),
    inset 0 1px 1px rgba(255,255,255,0.4);
}

input[type="checkbox"]:checked {
  background: linear-gradient(135deg, var(--accent), #2563eb);
  border-color: rgba(191, 219, 254, 0.6);
  box-shadow:
    0 0 16px rgba(59,130,246,0.25),
    inset 0 1px 2px rgba(255,255,255,0.08);
}

input[type="checkbox"]:checked::before {
  transform: translateX(34px);
}

.label-wrapper {
  min-width: 80px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

</style>
