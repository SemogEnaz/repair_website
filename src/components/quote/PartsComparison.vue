<template>
	<fieldset class="min-w-0">
		<legend class="mb-2 text-center w-full text-sm font-semibold">Compare repair totals</legend>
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
				<strong class="price">${{ premium ? parts.premium : parts.budget }}</strong>
				<span v-if="premium" class="recommendation">Recommended</span>
				<span v-else class="tech-muted text-xs">Lowest price</span>
				<span v-if="parts.screen" class="detail">
					{{ premium ? premiumScreen : 'LCD screen' }}
				</span>
				<span v-if="parts.battery" class="detail">
					{{ premium ? premiumBattery : 'Standard battery' }}
				</span>
			</label>
		</div>
		<p class="mt-2 text-center text-xs tech-muted">
			Both options include a 12-month repair warranty.
		</p>
		<button
			v-if="!isPremium && parts.difference > 0"
			class="upgrade"
			type="button"
			@click="isPremium = true"
		>
			Upgrade to {{ parts.oled && !parts.battery ? 'OLED' : 'Premium' }} for ${{
				parts.difference
			}}
			more
			<span aria-hidden="true"> →</span>
		</button>
	</fieldset>
</template>

<script setup>
import { computed } from 'vue'

const isPremium = defineModel({ type: Boolean, required: true })
const { parts } = defineProps({ parts: { type: Object, required: true } })
const premiumScreen = computed(() =>
	parts.oled ? 'OLED for deeper blacks and richer colours' : 'Premium screen',
)
const premiumBattery = computed(() =>
	parts.diagnostics ? 'Battery with diagnostic support' : 'Premium battery',
)
</script>

<style scoped>
.tier {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	text-align: left;
	gap: 4px;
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
	font-size: 0.8125rem;
	line-height: 1.35;
	color: var(--muted);
}
.recommendation {
	color: #93c5fd;
	font-size: 0.75rem;
	font-weight: 700;
}
.upgrade {
	width: 100%;
	padding: 10px 0;
	font-size: 0.875rem;
	font-weight: 700;
	color: #93c5fd;
}
.upgrade:hover {
	text-decoration: underline;
}
</style>
