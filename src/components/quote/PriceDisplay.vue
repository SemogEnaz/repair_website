<template>
	<div
		class="price-card w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-3 px-2"
	>
		<template v-if="finalPrice">
			<span class="sr-only" role="status"
				>Estimated total ${{ finalPrice }}, {{ formattedTime }}</span
			>
			<p
				aria-hidden="true"
				class="rolling-price flex min-h-10 items-center font-bold text-3xl sm:text-4xl"
			>
				${{ animatedPrice }}
			</p>
			<p aria-hidden="true" class="tech-muted text-sm text-center">
				About {{ formattedTime }}
			</p>
		</template>
		<p v-else class="tech-muted flex min-h-10 items-center text-sm text-center">
			Select your model and repair to see an estimate.
		</p>
	</div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { calculateRepairPrice, calculateRepairTime, formatRepairTime } from '@/utils/pricing.js'

const { quote } = defineProps({ quote: { type: Object, required: true } })
const formattedTime = computed(() => formatRepairTime(calculateRepairTime(quote)))
const finalPrice = computed(() => calculateRepairPrice(quote))
const animatedPrice = ref(0)

watch(
	finalPrice,
	(end, previous, onCleanup) => {
		if (
			import.meta.env.SSR ||
			!end ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			animatedPrice.value = end
			return
		}

		const start = animatedPrice.value
		const startTime = performance.now()
		const durationMs = 450
		let frame
		function animate(now) {
			const progress = Math.min(Math.max(now - startTime, 0) / durationMs, 1)
			const eased = 1 - (1 - progress) ** 3
			animatedPrice.value = Math.round(start + (end - start) * eased)
			if (progress < 1) frame = requestAnimationFrame(animate)
		}
		frame = requestAnimationFrame(animate)
		onCleanup(() => cancelAnimationFrame(frame))
	},
	{ immediate: true },
)
</script>

<style scoped>
.rolling-price {
	font-variant-numeric: tabular-nums;
	letter-spacing: -0.04em;
	text-shadow:
		0 0 18px rgba(59, 130, 246, 0.28),
		0 0 36px rgba(37, 99, 235, 0.18);
	transition:
		transform 0.2s ease,
		text-shadow 0.2s ease;
	font-family: 'SF Pro Display', 'Avenir Next', system-ui, sans-serif;
}

.price-card {
	border: 1px solid var(--line-strong);
	border-radius: var(--radius-md);
	background:
		radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.22), transparent 58%),
		rgba(15, 23, 42, 0.62);
}
</style>
