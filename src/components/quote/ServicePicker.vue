<template>
	<div class="service-grid grid w-full grid-cols-12 gap-2">
		<button
			v-for="service in available"
			:key="service"
			type="button"
			class="service-button col-span-6 w-full"
			:data-service="service"
			:aria-pressed="quote.services.includes(service)"
			@click="$emit('toggle', service)"
		>
			<span class="service-label">
				<span>{{ serviceLabel(service) }}</span>
				<span
					v-for="(tag, tier) in qualityTags[service]"
					:key="tier"
					class="quality-tag"
					:aria-hidden="!tag || tier !== selectedTier"
				>
					<span>{{ tag }}</span>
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
const selectedTier = computed(() => (quote.isPremium ? 'premium' : 'budget'))
const qualityTags = computed(() => {
	const { oled, diagnostics } = premiumFeatures(quote.model)
	return {
		screen: { budget: '(LCD)', premium: oled ? '(OLED)' : '' },
		battery: { budget: '(STANDARD)', premium: diagnostics ? '(DIAGNOSABLE)' : '' },
	}
})
</script>

<style scoped>
.service-grid {
	container-type: inline-size;
}
.service-button:last-child:nth-child(odd) {
	grid-column: 1 / -1;
}
.service-grid .service-button {
	min-width: 0;
	min-height: 44px;
	padding: 10px 4px;
	font-size: clamp(0.8125rem, 4.5cqi, 0.9375rem);
}
/* Reserve the space in both tiers so the buttons stay still during an upgrade. */
@container (width < 18rem) {
	[data-service='screen'] {
		grid-column: span 5;
	}
	[data-service='battery'] {
		grid-column: span 7;
	}
}
@container (width < 15.5rem) {
	[data-service='screen'],
	[data-service='battery'] {
		grid-column: 1 / -1;
	}
}

.service-label {
	display: inline-flex;
	align-items: baseline;
	justify-content: center;
	white-space: nowrap;
}

/* Let the tag's natural width centre the pair, even while switching tiers. */
.quality-tag {
	display: inline-grid;
	grid-template-columns: 1fr;
	margin-left: 0.35rem;
	font-size: 0.75em;
	font-weight: 400;
	opacity: 0.8;
}
[data-service='battery'] .quality-tag {
	font-size: 0.72em;
}
.quality-tag > span {
	min-width: 0;
	overflow: clip;
}
.quality-tag[aria-hidden='true'] {
	grid-template-columns: 0fr;
	margin-left: 0;
	opacity: 0;
	transform: translateY(0.45em);
}

@media (prefers-reduced-motion: no-preference) {
	.quality-tag {
		transition:
			grid-template-columns 280ms ease-in-out 80ms,
			margin-left 280ms ease-in-out 80ms,
			opacity 180ms ease 240ms,
			transform 180ms ease 240ms;
	}
	.quality-tag[aria-hidden='true'] {
		transition-delay: 80ms, 80ms, 0ms, 0ms;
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
