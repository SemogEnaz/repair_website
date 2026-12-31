<template>
	<label class="model-picker tech-button">
		<span class="sr-only">Select your iPhone model</span>
		<select v-model="model" class="w-full cursor-pointer appearance-none px-8 py-3 text-center">
			<option disabled value="">Select your iPhone model</option>
			<option v-for="phone in models" :key="phone" :value="phone">iPhone {{ phone }}</option>
		</select>
	</label>
</template>

<script setup>
import { computed } from 'vue'
import { modelsForService } from '@/utils/repairQuote.js'

const model = defineModel({ type: String, required: true })
const props = defineProps({ presetService: String })
const models = computed(() => modelsForService(props.presetService))
</script>

<style scoped>
.model-picker {
	position: relative;
	width: 100%;
	min-width: 0;
}
.model-picker::after {
	position: absolute;
	right: 16px;
	content: '';
	width: 8px;
	height: 8px;
	border: solid white;
	border-width: 0 2px 2px 0;
	transform: translateY(-2px) rotate(45deg);
	pointer-events: none;
}
select {
	font-size: 1rem;
	text-align-last: center;
}
select:focus-visible {
	outline: 2px solid #bfdbfe;
	outline-offset: 3px;
}
option {
	color: var(--text);
	background: #0f172a;
}
@media (max-width: 390px) {
	select {
		padding-inline: 6px 24px;
		font-size: 0.9rem;
	}
	.model-picker::after {
		right: 10px;
	}
}
</style>
