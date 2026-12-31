<template>
	<fieldset class="min-w-0 mt-1">
		<legend class="mb-4 text-center w-full text-sm font-semibold">Compare repair totals</legend>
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
		<details v-if="parts.oled" class="screen-guide mt-2">
			<summary>Compare LCD and OLED</summary>
			<table class="screen-comparison mt-1">
				<caption class="sr-only">
					Our Budget LCD and Premium OLED replacement screens
				</caption>
				<thead>
					<tr>
						<th scope="col">Our screens</th>
						<th scope="col">LCD</th>
						<th scope="col">OLED</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in screenComparison" :key="row.feature">
						<th scope="row">{{ row.feature }}</th>
						<td v-for="type in ['lcd', 'oled']" :key="type">
							<span v-if="typeof row[type] === 'boolean'" class="feature-answer">
								<svg viewBox="0 0 16 16" aria-hidden="true">
									<path
										:d="row[type] ? 'M2 8l4 4 8-8' : 'M3 3l10 10M13 3L3 13'"
									/>
								</svg>
								{{ row[type] ? 'Yes' : 'No' }}
							</span>
							<template v-else>{{ row[type] }}</template>
						</td>
					</tr>
				</tbody>
			</table>
			<p class="mt-2 text-center text-xs tech-soft">
				Features vary by iPhone model and screen.
			</p>
		</details>
		<p class="warranty mt-2 text-center text-xs tech-muted">
			12-month repair warranty on both options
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
		</button>
	</fieldset>
</template>

<script setup>
import { computed } from 'vue'
import { screenComparison } from '@/data/services.js'

const isPremium = defineModel({ type: Boolean, required: true })
const { parts } = defineProps({ parts: { type: Object, required: true } })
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
.screen-guide summary {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 44px;
	padding: 0 0.625rem;
	color: #93c5fd;
	font-size: 0.875rem;
	font-weight: 600;
	cursor: pointer;
	list-style: none;
}
.screen-guide summary::-webkit-details-marker {
	display: none;
}
.screen-guide summary:focus-visible {
	outline-offset: -2px;
	border-radius: var(--radius-md);
}
.screen-guide summary::after {
	content: '';
	width: 0.625rem;
	height: 0.625rem;
	border-right: 2px solid;
	border-bottom: 2px solid;
	transform: translateY(-2px) rotate(45deg);
}
.screen-guide[open] summary::after {
	transform: translateY(2px) rotate(225deg);
}
.screen-guide:not([open]) + .warranty {
	margin-top: 0;
}
.screen-comparison {
	width: 100%;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
	overflow: hidden;
	border: 1px solid var(--line);
	border-radius: var(--radius-md);
	background: var(--surface-1);
	font-size: clamp(0.75rem, 3.5vw, 0.875rem);
	line-height: 1.3;
	text-align: center;
}
.screen-comparison :is(th, td) {
	padding: 0.4375rem 0.1875rem;
}
.screen-comparison th:first-child {
	width: 45%;
	padding-left: clamp(0.5rem, 2.5vw, 1rem);
	text-align: left;
}
.screen-comparison thead {
	background: var(--surface-3);
}
.screen-comparison tbody :is(th, td) {
	border-top: 1px solid var(--line);
}
.screen-comparison tbody th {
	color: var(--muted);
	font-weight: 500;
}
.screen-comparison td {
	color: #fda4af;
	font-weight: 700;
}
.screen-comparison tr > :last-child {
	background: rgb(16 185 129 / 10%);
	color: #6ee7b7;
}
.feature-answer {
	display: inline-flex;
	align-items: center;
	gap: 0.25em;
	vertical-align: middle;
}
.feature-answer svg {
	width: 1em;
	height: 1em;
	fill: none;
	stroke: currentColor;
	stroke-width: 2.4;
	stroke-linecap: round;
	stroke-linejoin: round;
}
.upgrade {
	width: 100%;
	min-height: 44px;
	margin-top: 0.75rem;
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
