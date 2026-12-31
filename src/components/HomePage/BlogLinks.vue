<template>
	<section class="tech-panel my-6 flex flex-col items-center px-4 py-8 gap-3 text-center">
		<h2 class="text-2xl sm:text-4xl font-bold leading-tight tracking-tight">
			iPhone repair advice
		</h2>
		<RouterLink :to="{ name: 'battery' }" class="tech-button p-3 secondary w-full sm:w-2/3">
			Understanding iPhone battery health
		</RouterLink>
	</section>
</template>
