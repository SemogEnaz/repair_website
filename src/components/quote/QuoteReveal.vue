<template>
	<component :is="tag" class="reveal" :inert="!open">
		<Transition name="reveal" :appear="appear">
			<component :is="tag" v-if="open" class="min-h-0">
				<slot />
			</component>
		</Transition>
	</component>
</template>

<script setup>
defineProps({
	open: Boolean,
	appear: Boolean,
	tag: { type: String, default: 'div' },
})
</script>

<style scoped>
.reveal {
	display: grid;
	grid-template-rows: 1fr;
}
.reveal[inert] {
	grid-template-rows: 0fr;
}
@media (prefers-reduced-motion: no-preference) {
	/* Keep the content mounted for the full time the grid row is shrinking. */
	.reveal {
		--reveal-duration: 320ms;
		transition: grid-template-rows var(--reveal-duration) ease-in-out;
	}
	.reveal-enter-active,
	.reveal-leave-active {
		overflow: clip;
		overflow-clip-margin: 12px;
		transition: opacity var(--reveal-duration) ease-out;
	}
	.reveal-enter-active {
		transition-timing-function: ease-in;
	}
	.reveal-enter-from,
	.reveal-leave-to {
		opacity: 0;
	}
}
</style>
