<template>
	<span class="flex items-center sm:gap-2 gap-1"
		><span :class="`dot-${color}`" aria-hidden="true" class="dot"></span>{{ message }}</span
	>
</template>

<script setup>
defineProps({
	message: { type: String, required: true },
	color: { type: String, default: 'blue' },
})
</script>

<style lang="css" scoped>
.dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: rgb(var(--dot-color));
	box-shadow:
		0 0 4px rgba(var(--dot-color), 1),
		0 0 8px rgba(var(--dot-color), 0.95),
		0 0 16px rgba(var(--dot-color), 0.7);
}

.dot-blue {
	--dot-color: 59, 130, 246;
}
.dot-green {
	--dot-color: 34, 197, 94;
}
.dot-amber {
	--dot-color: 245, 158, 11;
}
.dot-red {
	--dot-color: 239, 68, 68;
}
</style>
