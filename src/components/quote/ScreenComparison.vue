<template>
	<button
		type="button"
		class="screen-toggle"
		:aria-controls="tableId"
		:aria-expanded="expanded"
		@click="expanded = !expanded"
	>
		Compare LCD and OLED
	</button>
	<QuoteReveal :id="tableId" :open="expanded" class="overflow-clip">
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
								<path :d="row[type] ? 'M2 8l4 4 8-8' : 'M3 3l10 10M13 3L3 13'" />
							</svg>
							{{ row[type] ? 'Yes' : 'No' }}
						</span>
						<template v-else>{{ row[type] }}</template>
					</td>
				</tr>
			</tbody>
		</table>
		<p class="pt-1.5 pb-1 text-center text-xs tech-soft">
			Features vary by iPhone model and screen.
		</p>
	</QuoteReveal>
</template>

<script setup>
import { ref, useId } from 'vue'
import { screenComparison } from '@/data/services.js'
import QuoteReveal from './QuoteReveal.vue'

const tableId = useId()
const expanded = ref(false)
</script>

<style scoped>
.screen-toggle {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
	min-height: 44px;
	/* Balance the space above and below the label while keeping a full tap target. */
	padding: 0.5rem 0.625rem 0;
	color: #93c5fd;
	font-size: 0.875rem;
	font-weight: 600;
	cursor: pointer;
	background: transparent;
}
.screen-toggle:focus-visible {
	outline-offset: -4px;
}
.screen-toggle::after {
	content: '';
	width: 0.625rem;
	height: 0.625rem;
	border-right: 2px solid;
	border-bottom: 2px solid;
	transform: translateY(-2px) rotate(45deg);
}
.screen-toggle[aria-expanded='true']::after {
	transform: translateY(2px) rotate(225deg);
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
@media (prefers-reduced-motion: no-preference) {
	.screen-toggle::after {
		transition: transform 240ms ease;
	}
}
</style>
