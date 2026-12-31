<template>
	<div class="service-grid grid w-full grid-cols-2 gap-2">
		<button
			v-for="service in available"
			:key="service"
			type="button"
			class="service-button w-full"
			:aria-pressed="quote.services.includes(service)"
			@click="$emit('toggle', service)"
		>
			<span
				class="service-label"
				:class="{ 'has-premium-feature': service === 'battery' && showDiagnostics }"
			>
				<span>{{ serviceLabel(service) }}</span>
				<span
					v-if="service === 'screen'"
					class="screen-tag"
					:class="{ oled: screenTag === '(OLED)', empty: !screenTag }"
				>
					<Transition name="fade" mode="out-in">
						<span v-if="screenTag" :key="screenTag">{{ screenTag }}</span>
					</Transition>
				</span>
				<span
					v-if="service === 'battery' && features.diagnostics"
					class="premium-feature"
					:aria-hidden="!showDiagnostics"
				>
					<span class="premium-feature-clip">
						<span class="premium-feature-text">(DIAGNOSABLE)</span>
					</span>
				</span>
			</span>
		</button>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { getAvailableRepairServices } from '@/utils/pricing.js'
import { premiumFeatures, serviceLabel } from '@/utils/repairQuote.js'

const { quote } = defineProps({ quote: { type: Object, required: true } })
defineEmits(['toggle'])

const available = computed(() => getAvailableRepairServices(quote.model))
const features = computed(() => premiumFeatures(quote.model))
const showDiagnostics = computed(() => quote.isPremium && features.value.diagnostics)
const screenTag = computed(() => {
	if (!quote.isPremium) return '(LCD)'
	return features.value.oled ? '(OLED)' : ''
})
</script>

<style scoped>
.service-button:last-child:nth-child(odd) {
	grid-column: 1 / -1;
}
.service-grid .service-button {
	min-width: 0;
	padding: 10px 4px;
	font-size: 0.9375rem;
}
@media (max-width: 480px) {
	.service-grid .service-label.has-premium-feature {
		flex-direction: column;
		align-items: center;
		transform: none;
	}
	.service-label.has-premium-feature .premium-feature-text {
		padding-left: 0;
	}
}
@media (max-width: 360px) {
	.service-grid .service-button {
		font-size: 0.85rem;
	}
}
.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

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
	font-size: 0.75em;
	font-weight: 400;
	opacity: 0.65;
	white-space: nowrap;
	transition:
		width 400ms ease-in-out,
		margin 400ms ease-in-out;
}
.screen-tag.oled {
	width: 4.2em;
}
.screen-tag.empty {
	width: 0;
	margin-left: 0;
}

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
	transition:
		opacity 250ms ease,
		transform 250ms ease;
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

.service-button {
	border: 1px solid rgba(148, 163, 184, 0.16);
	border-radius: var(--radius-md);
	background: var(--surface-3);
	transition:
		transform 0.2s ease,
		border-color 0.2s ease,
		background 0.2s ease;
}

.service-button[aria-pressed='true'] {
	font-weight: 700;
	border-color: rgba(191, 219, 254, 0.6);
	background: linear-gradient(135deg, var(--accent), #2563eb);
	box-shadow: var(--shadow-blue);
}

.service-button:hover {
	border-color: rgba(147, 197, 253, 0.42);
	transform: translateY(-1px);
}
</style>
