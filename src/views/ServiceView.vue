<template>
	<main id="main-content" class="p-5">
		<section class="tech-panel px-3 py-6 sm:p-8 text-center !backdrop-filter-none">
			<p class="tech-eyebrow">Repairs by appointment</p>
			<h1 class="text-3xl sm:text-4xl font-bold mt-2 tracking-tight">
				{{ service.heading }}
			</h1>
			<dl class="grid grid-cols-2 max-w-sm mx-auto mt-5 divide-x divide-slate-600">
				<div>
					<dt class="tech-muted text-sm">Starting price</dt>
					<dd class="text-xl min-[360px]:text-2xl font-bold">${{ startingPrice }}</dd>
				</div>
				<div>
					<dt class="tech-muted text-sm">Estimated time</dt>
					<dd class="text-xl min-[360px]:text-2xl font-bold">{{ repairTime }}</dd>
				</div>
			</dl>
			<p class="tech-muted mt-4 mx-auto max-w-xl leading-relaxed">{{ service.intro }}</p>
			<RepairCalculator :key="service.key" :preset-service="service.key" />
			<p v-if="service.key === REPAIR_SERVICE.BACK_GLASS" class="tech-muted mt-3 text-sm">
				Model missing? You may need a
				<RouterLink :to="{ name: 'prices' }" class="text-blue-300 underline"
					>housing replacement</RouterLink
				>.
			</p>
			<a
				:href="`tel:${business.phone}`"
				class="tech-button secondary mt-3 w-full max-w-xl px-5 py-3"
				@click="trackContact('phone')"
				>Call {{ business.displayPhone }}</a
			>
		</section>
		<section
			v-for="section in service.sections"
			:key="section.heading"
			class="tech-card p-6 mt-4"
		>
			<h2 class="text-xl font-bold">{{ section.heading }}</h2>
			<p class="tech-muted mt-3 leading-relaxed">{{ section.text }}</p>
		</section>
		<section class="tech-panel p-6 mt-5">
			<h2 class="text-xl min-[360px]:text-2xl font-bold">Common questions</h2>
			<div v-for="faq in service.faqs" :key="faq.question" class="mt-5">
				<h3 class="font-bold">{{ faq.question }}</h3>
				<p class="tech-muted mt-2 leading-relaxed">{{ faq.answer }}</p>
			</div>
			<RouterLink
				v-if="service.key === 'battery'"
				:to="{ name: 'battery' }"
				class="inline-block text-blue-300 underline mt-5"
				>Read our iPhone battery health guide</RouterLink
			>
		</section>
		<BusinessDetails />
		<nav class="tech-card p-6" aria-label="Other repair services">
			<h2 class="text-xl font-bold">Other iPhone repairs</h2>
			<ul class="mt-3 space-y-3">
				<li
					v-for="other in services.filter((item) => item.path !== service.path)"
					:key="other.path"
				>
					<RouterLink :to="other.path" class="text-blue-300 underline"
						>{{ other.label }} in Clayton</RouterLink
					>
				</li>
			</ul>
		</nav>
	</main>
</template>
<script setup>
import { computed } from 'vue'
import RepairCalculator from '@/components/quote/RepairCalculator.vue'
import {
	REPAIR_SERVICE,
	REPAIR_TIME_MINUTES,
	formatRepairTime,
	getRepairPriceRange,
} from '@/utils/pricing.js'
import { business } from '@/data/business.js'
import { services } from '@/data/services.js'
import { trackContact } from '@/utils/analytics.js'
import BusinessDetails from '@/components/BusinessDetails.vue'
const { service } = defineProps({ service: { type: Object, required: true } })
const startingPrice = computed(() => getRepairPriceRange(service.key).min)
const repairTime = computed(() => formatRepairTime(REPAIR_TIME_MINUTES[service.key]))
</script>
