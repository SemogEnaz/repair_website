<template>
	<fieldset class="min-w-0 mt-3">
		<legend class="mb-3 text-center w-full text-sm font-semibold">Compare repair totals</legend>
		<div class="grid grid-cols-2 gap-2">
			<label
				v-for="premium in [false, true]"
				:key="String(premium)"
				class="tier"
				:class="{ selected: isPremium === premium }"
			>
				<span class="flex items-center gap-2 font-bold">
					<input
						v-model="isPremium"
						type="radio"
						name="quality"
						:value="premium"
						class="size-4 accent-blue-400"
					/>
					{{ premium ? 'Premium' : 'Budget' }}
				</span>
				<strong class="price mt-1">${{ premium ? parts.premium : parts.budget }}</strong>
				<span v-if="premium" class="recommendation mt-1">Recommended</span>
				<span v-else class="tech-muted text-xs mt-1">Lowest price</span>
				<QuoteReveal tag="span" :open="parts.screen" appear class="overflow-clip">
					<span class="detail">{{ premium ? premiumScreen : 'LCD screen' }}</span>
				</QuoteReveal>
				<QuoteReveal tag="span" :open="parts.battery" appear class="overflow-clip">
					<span class="detail">{{ premium ? premiumBattery : 'Standard battery' }}</span>
				</QuoteReveal>
			</label>
		</div>
		<QuoteReveal :open="parts.oled" class="overflow-clip">
			<ScreenComparison />
		</QuoteReveal>
		<p class="warranty text-center text-xs tech-muted" :class="{ 'mt-2': !parts.oled }">
			12-month repair warranty on both options
		</p>
		<QuoteReveal :open="showUpgrade">
			<button class="upgrade" type="button" @click="isPremium = true">
				Upgrade to {{ parts.oled && !parts.battery ? 'OLED' : 'Premium' }} for ${{
					parts.difference
				}}
				more
			</button>
		</QuoteReveal>
	</fieldset>
</template>

<script setup>
import { computed } from 'vue'
import QuoteReveal from './QuoteReveal.vue'
import ScreenComparison from './ScreenComparison.vue'

const isPremium = defineModel({ type: Boolean, required: true })
const { parts } = defineProps({ parts: { type: Object, required: true } })
const showUpgrade = computed(() => !isPremium.value && parts.difference > 0)
const premiumScreen = computed(() => (parts.oled ? 'OLED screen' : 'Premium screen'))
const premiumBattery = computed(() =>
	parts.diagnostics ? 'Diagnosable battery' : 'Premium battery',
)
</script>

<style scoped>
.tier {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	text-align: left;
	border: 1px solid var(--line);
	border-radius: var(--radius-md);
	padding: clamp(8px, 2.8vw, 16px);
	background: var(--surface-2);
	cursor: pointer;
	font-size: 0.9375rem;
}
.tier.selected {
	border-color: var(--accent-strong);
	background: rgb(37 99 235 / 19%);
	box-shadow: inset 0 0 0 1px var(--accent-strong);
}
.tier:focus-within {
	outline: 2px solid #bfdbfe;
	outline-offset: 2px;
}
.price {
	font-size: 1.65rem;
	line-height: 1.2;
	font-variant-numeric: tabular-nums;
}
.detail {
	display: block;
	padding-top: 4px;
	font-size: 0.8125rem;
	line-height: 1.35;
	color: var(--muted);
}
@media (prefers-reduced-motion: no-preference) {
	.tier {
		transition:
			background-color 200ms ease,
			border-color 200ms ease,
			box-shadow 200ms ease;
	}
	.detail {
		animation: detail-rise var(--reveal-duration) ease-out;
	}
	@keyframes detail-rise {
		from {
			transform: translateY(0.35rem);
		}
	}
	.warranty {
		transition: margin-top var(--reveal-duration) ease-in-out;
	}
}
.recommendation {
	color: #93c5fd;
	font-size: 0.75rem;
	line-height: 1rem;
	font-weight: 700;
}
@media (max-width: 379px) {
	.tier {
		padding-inline: 7px;
	}
	.detail {
		font-size: 0.75rem;
		letter-spacing: -0.025em;
	}
}
.upgrade {
	display: block;
	width: 100%;
	min-height: 44px;
	margin-top: 0.625rem;
	padding: 10px 8px;
	border: 1px solid var(--accent-strong);
	border-radius: var(--radius-md);
	background: linear-gradient(110deg, #1e40af, #1d4ed8);
	box-shadow:
		inset 0 1px 0 rgb(255 255 255 / 15%),
		0 0 16px rgb(59 130 246 / 40%);
	font-size: clamp(0.8125rem, 4vw, 0.875rem);
	text-wrap: balance;
	font-weight: 700;
	color: white;
	cursor: pointer;
	transition:
		box-shadow 160ms ease,
		border-color 160ms ease;
}
.upgrade:hover,
.upgrade:focus-visible {
	border-color: #bfdbfe;
	box-shadow: 0 0 22px rgb(59 130 246 / 65%);
}
.upgrade:active {
	background: #1e3a8a;
	box-shadow: inset 0 2px 5px rgb(0 0 0 / 25%);
}
</style>
