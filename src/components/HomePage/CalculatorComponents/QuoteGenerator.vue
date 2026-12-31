<template>
  <div class="flex flex-col gap-3">
    <Model :model-value="quote.model" :preset-service="presetService"
      @update:model-value="quote = withQuoteModel(quote, $event, presetService)" />
    <template v-if="!presetService || quote.model">
      <Service v-model:quote="quote" :Alert="Alert" />
      <Quality v-model="quote" />
      <PriceDisplay :quote="quote" />
      <p class="tech-muted text-center text-xs">Genuine screens &amp; batteries on request</p>
    </template>
  </div>
</template>

<script setup>
import Model from './QuoteGeneratorComponents/Model.vue'
import Service from './QuoteGeneratorComponents/Service.vue'
import PriceDisplay from './QuoteGeneratorComponents/PriceDisplay.vue'
import Quality from './QuoteGeneratorComponents/Quality.vue'
import { withQuoteModel } from '@/utils/repairQuote.js'

const quote = defineModel()
defineProps({
  presetService: String,
  Alert: { type: Function, required: true },
})
</script>
