<template>
	<dialog
		ref="dialog"
		class="tech-card alert-box p-6 text-center"
		:class="{ 'alert-box-failure': failure }"
		aria-labelledby="quote-alert-message"
		@close="$emit('close')"
	>
		<p id="quote-alert-message" class="text-lg font-semibold mb-4">{{ message }}</p>
		<form method="dialog">
			<button autofocus class="tech-button w-full" :class="{ 'failure-button': failure }">
				OK
			</button>
		</form>
	</dialog>
</template>

<script setup>
import { onMounted, useTemplateRef } from 'vue'

defineProps({ message: { type: String, required: true }, failure: Boolean })
defineEmits(['close'])

const dialog = useTemplateRef('dialog')
onMounted(() => dialog.value.showModal())
</script>

<style scoped>
.alert-box::backdrop {
	background: rgb(0 0 0 / 60%);
}
.alert-box {
	margin: auto;
	max-width: min(90%, 32rem);
	color: var(--text);
	box-shadow: 0 0 40px rgba(59, 130, 246, 0.25);
}

.alert-box-failure {
	border-color: rgba(248, 113, 113, 0.74);
	background:
		linear-gradient(145deg, rgba(69, 10, 10, 0.92), rgba(15, 23, 42, 0.74)),
		rgba(30, 41, 59, 0.86);
	box-shadow:
		0 0 0 1px rgba(248, 113, 113, 0.16),
		0 0 42px rgba(220, 38, 38, 0.28);
}

.failure-button {
	border-color: rgba(254, 202, 202, 0.5);
	background: linear-gradient(135deg, rgba(220, 38, 38, 0.96), rgba(153, 27, 27, 0.96)), #dc2626;
	box-shadow: 0 16px 42px rgba(220, 38, 38, 0.24);
}
</style>
