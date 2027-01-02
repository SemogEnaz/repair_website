<template>
	<section id="quote" :class="presetService ? 'mt-5' : 'tech-panel p-3 sm:p-8'">
		<component
			v-if="!presetService"
			:is="headingTag"
			class="mb-4 text-3xl sm:text-4xl font-bold tracking-tight text-center"
		>
			Price Calculator
		</component>
		<!-- Browsers with JavaScript parse noscript contents as a single text node. -->
		<noscript>{{ fallbackMessage }}</noscript>

		<div class="mx-auto flex max-w-xl flex-col gap-3">
			<fieldset :disabled="isSubmitting" class="min-w-0 flex flex-col">
				<ModelPicker
					:model-value="quote.model"
					:preset-service="presetService"
					@update:model-value="chooseModel"
				/>
				<ServicePicker
					v-if="showRepairs"
					class="mt-3"
					:quote="quote"
					@toggle="chooseService"
				/>
				<QuoteReveal :open="Boolean(parts)">
					<PartsComparison v-model="quote.isPremium" :parts="parts" />
				</QuoteReveal>
				<template v-if="showRepairs">
					<PriceDisplay class="mt-3" :quote="quote" />
					<p class="tech-muted mt-3 text-center text-xs">
						Genuine screens &amp; batteries on request
					</p>
					<QuoteReveal :open="quote.services.length > 0">
						<p class="mt-3 text-center text-balance text-sm sm:text-base">
							<span class="whitespace-nowrap">iPhone {{ quote.model }}</span>
							<template v-for="(service, index) in quote.services" :key="service">
								{{ index === 0 ? ' · ' : ' + '
								}}<span class="whitespace-nowrap">{{ serviceLabel(service) }}</span>
							</template>
							<span v-if="parts" class="whitespace-nowrap">
								· {{ getPartsQualityLabel(quote) }} parts</span
							>
						</p>
					</QuoteReveal>
				</template>
			</fieldset>

			<template v-if="showRepairs">
				<RepairRequestForm
					v-model:submitting="isSubmitting"
					:quote="quote"
					@notice="notice = $event"
				/>
				<p class="tech-soft text-xs text-center">
					This is an estimate. We'll confirm the final price and appointment before you
					visit.
				</p>
			</template>
		</div>
	</section>
	<QuoteAlert v-if="notice" v-bind="notice" @close="notice = null" />
</template>

<script setup>
import { computed, ref } from 'vue'
import { business } from '@/data/business.js'
import {
	compareParts,
	createQuote,
	getPartsQualityLabel,
	serviceLabel,
	toggleRepair,
	withQuoteModel,
} from '@/utils/repairQuote.js'
import ModelPicker from './ModelPicker.vue'
import PartsComparison from './PartsComparison.vue'
import PriceDisplay from './PriceDisplay.vue'
import QuoteAlert from './QuoteAlert.vue'
import QuoteReveal from './QuoteReveal.vue'
import RepairRequestForm from './RepairRequestForm.vue'
import ServicePicker from './ServicePicker.vue'

const { presetService, headingTag = 'h2' } = defineProps({
	presetService: String,
	headingTag: String,
})

const fallbackMessage = `Enable JavaScript to calculate an estimate, or call ${business.displayPhone} for a quote.`
const quote = ref(createQuote())
const isSubmitting = ref(false)
const notice = ref(null)
const showRepairs = computed(() => !presetService || Boolean(quote.value.model))
const parts = computed(() => compareParts(quote.value))

function chooseModel(model) {
	quote.value = withQuoteModel(quote.value, model, presetService)
}

function chooseService(service) {
	if (!quote.value.model) {
		notice.value = { message: 'Please select an iPhone model first!' }
		return
	}
	quote.value = toggleRepair(quote.value, service)
}
</script>
