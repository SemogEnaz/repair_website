<template>
	<main id="main-content" class="flex flex-col gap-5 p-5">
		<Hero />
		<RepairCalculator />
		<Contact />
		<RepairServices />
		<BusinessDetails />
		<BlogLinks />
	</main>
</template>

<script setup>
import Hero from '@/components/HomePage/Hero.vue'
import Contact from '@/components/HomePage/Contact.vue'
import RepairCalculator from '@/components/quote/RepairCalculator.vue'
import BlogLinks from '@/components/HomePage/BlogLinks.vue'
import RepairServices from '@/components/HomePage/RepairServices.vue'
import BusinessDetails from '@/components/BusinessDetails.vue'
</script>
