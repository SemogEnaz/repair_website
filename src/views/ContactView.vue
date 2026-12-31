<template>
	<main id="main-content" class="flex flex-col gap-5 p-5">
		<Contact heading-tag="h1" />
		<RouterLink :to="{ name: 'prices' }" class="tech-button text-center text-balance px-4 py-3"
			>Check repair prices before booking</RouterLink
		>
		<BusinessDetails />
	</main>
</template>
<script setup>
import Contact from '@/components/HomePage/Contact.vue'
import BusinessDetails from '@/components/BusinessDetails.vue'
</script>
