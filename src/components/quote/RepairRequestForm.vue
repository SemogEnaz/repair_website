<template>
	<form class="flex flex-col" @submit.prevent="submit" :aria-busy="submitting" novalidate>
		<div class="flex flex-col gap-2 text-center">
			<p class="tech-eyebrow">Submit your repair details</p>
			<input
				id="quote-phone"
				:value="phone"
				:disabled="submitting"
				type="tel"
				aria-label="Your phone number"
				inputmode="tel"
				autocomplete="tel"
				:maxlength="MAX_PHONE_LENGTH"
				placeholder="Your phone number 04..."
				:aria-invalid="Boolean(phoneError)"
				:aria-describedby="phoneError ? 'quote-phone-error' : undefined"
				class="w-full px-3 py-2 border rounded-md bg-slate-800/50 focus:outline-none focus:ring-2"
				:class="
					phoneError
						? 'border-red-400 focus:ring-red-400'
						: 'border-slate-600 focus:ring-blue-400'
				"
				@blur="showPhoneError = true"
				@input="updatePhone"
			/>
			<p v-if="phoneError" id="quote-phone-error" class="text-sm text-red-200 text-left">
				{{ phoneError }}
			</p>
		</div>

		<button
			class="tech-button mt-3 disabled:opacity-60 disabled:cursor-wait"
			type="submit"
			:disabled="submitting"
		>
			{{ submitting ? 'Sending…' : 'Send My Repair Details' }}
		</button>
		<p
			v-if="status"
			role="status"
			class="mt-3 text-sm text-center"
			:class="status.failure ? 'text-red-200' : 'tech-muted'"
		>
			{{ status.message }}
		</p>
		<QuoteReveal :open="Boolean(whatsappUrl) && !submitting">
			<a
				:href="whatsappUrl"
				target="_blank"
				rel="noopener noreferrer"
				class="tech-button secondary mt-3 w-full text-center"
				@click="trackContact('whatsapp')"
			>
				Send this estimate via WhatsApp
			</a>
			<p class="tech-soft mt-3 text-xs text-center">
				Your model, repairs, parts quality and estimate will be filled in. Review the
				message before sending.
			</p>
		</QuoteReveal>
	</form>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
	MAX_PHONE_LENGTH,
	sanitizePhoneInput,
	validatePhoneNumber,
} from '../../../functions/shared/phone.mjs'
import { sendRepairRequest } from '@/api/repairRequests.js'
import { business } from '@/data/business.js'
import { trackQuoteSuccess, trackContact } from '@/utils/analytics.js'
import { buildRepairRequest, getRepairWhatsAppUrl } from '@/utils/repairQuote.js'
import QuoteReveal from './QuoteReveal.vue'

const { quote } = defineProps({ quote: { type: Object, required: true } })
const submitting = defineModel('submitting', { type: Boolean, required: true })
const emit = defineEmits(['notice'])

const phone = ref('')
const showPhoneError = ref(false)
const status = ref(null)
const validation = computed(() => validatePhoneNumber(phone.value))
const phoneError = computed(() => showPhoneError.value && validation.value.message)
const whatsappUrl = computed(() => getRepairWhatsAppUrl(quote))

watch([whatsappUrl, phone], () => {
	status.value = null
})

function updatePhone(event) {
	// Strip invalid characters even if the cleaned value hasn't changed.
	const input = event.target
	input.value = sanitizePhoneInput(input.value)
	phone.value = input.value
}

async function submit() {
	if (submitting.value) return
	if (!quote.model) return emit('notice', { message: 'Please select an iPhone model.' })
	if (!quote.services.length) {
		return emit('notice', { message: 'Please select at least one repair service.' })
	}
	showPhoneError.value = true
	if (phoneError.value) return emit('notice', { message: phoneError.value })

	const payload = buildRepairRequest(quote, validation.value.phone)
	status.value = null
	submitting.value = true
	try {
		const result = await sendRepairRequest(payload)
		if (result.success) {
			trackQuoteSuccess()
			status.value = {
				message:
					"Thanks! I'll message you to confirm the repair details and arrange a time. Please wait for confirmation before visiting.",
			}
		} else {
			status.value = {
				failure: true,
				message:
					result.error ||
					`We couldn't confirm your request. Please use the WhatsApp button below or call ${business.displayPhone} to check before resubmitting.`,
			}
		}
		emit('notice', status.value)
	} finally {
		submitting.value = false
	}
}
</script>

<style scoped>
.tech-button {
	min-height: 46px;
	padding: 10px 8px;
	font-size: clamp(0.875rem, 4.25vw, 1rem);
}
</style>
