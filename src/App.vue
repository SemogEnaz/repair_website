<template>
	<div class="app-shell flex flex-col">
		<a href="#main-content" class="skip-link">Skip to content</a>
		<header class="px-5 pt-5">
			<div
				class="tech-panel app-header px-3 py-5 sm:p-6 flex flex-col items-center gap-3 text-center"
			>
				<p class="tech-eyebrow text-balance">iPhone repairs by appointment</p>
				<RouterLink
					to="/"
					class="text-[clamp(1.5rem,7.6vw,1.875rem)] sm:text-5xl font-bold leading-tight tracking-tight"
				>
					{{ business.name }}
				</RouterLink>

				<div
					class="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs sm:text-base sm:mb-2"
				>
					<a
						:href="business.directions"
						target="_blank"
						rel="noopener noreferrer"
						class="tech-muted hover:text-blue-300 transition"
						@click="trackContact('directions')"
						>{{ business.shortAddress }}</a
					>
					<a
						:href="`tel:${business.phone}`"
						class="tech-muted whitespace-nowrap hover:text-blue-300 transition"
						@click="trackContact('phone')"
						>{{ business.displayPhone }}</a
					>
				</div>

				<nav
					aria-label="Main"
					class="hidden sm:flex w-full gap-3 items-center justify-center"
				>
					<RouterLink
						v-for="item in navigation"
						:key="item.name"
						:to="{ name: item.name }"
						class="nav-item button-shape w-full text-center"
						active-class="nav-active"
					>
						{{ item.label }}</RouterLink
					>
				</nav>
			</div>
		</header>

		<Breadcrumbs />
		<RouterView />
		<footer class="mx-5 mb-6 p-5 border-t border-slate-700 text-sm tech-soft">
			<p class="font-bold">{{ business.name }}</p>
			<p class="mt-2">{{ business.hours }} · By appointment</p>
			<nav class="flex flex-wrap gap-x-5 gap-y-3 mt-4" aria-label="Footer">
				<RouterLink :to="{ name: 'prices' }" class="underline">Repair prices</RouterLink>
				<RouterLink :to="{ name: 'contact' }" class="underline"
					>Contact &amp; directions</RouterLink
				>
				<RouterLink :to="{ name: 'about' }" class="underline"
					>About &amp; warranty</RouterLink
				>
				<a
					:href="business.googleProfile"
					target="_blank"
					rel="noopener noreferrer"
					class="underline"
					>Google reviews</a
				>
			</nav>
		</footer>

		<div
			class="bottom-bar fixed bottom-0 left-0 w-full bg-slate-900/95 backdrop-blur-md border-t border-slate-700 z-50"
		>
			<nav aria-label="Mobile navigation" class="grid grid-cols-4 py-1">
				<RouterLink
					v-for="item in navigation"
					:key="item.name"
					:to="{ name: item.name }"
					class="nav-item text-4xl"
					active-class="nav-active"
				>
					{{ item.icon }}<span class="text-base">{{ item.label }}</span></RouterLink
				>
			</nav>
		</div>
	</div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import Breadcrumbs from './components/Breadcrumbs.vue'
import { business } from './data/business.js'
import { trackContact } from './utils/analytics.js'

const navigation = [
	{ name: 'home', label: 'Home', icon: '🏠' },
	{ name: 'prices', label: 'Prices', icon: '🛠️' },
	{ name: 'contact', label: 'Contact', icon: '☎️' },
	{ name: 'buy', label: 'Buy', icon: '📱' },
]
</script>

<style scoped>
.button-shape {
	padding: 10px 15px;
	text-align: center;
}

.app-header {
	overflow: hidden;
	position: relative;
}

.app-header::after {
	position: absolute;
	top: -80px;
	right: -80px;
	width: 190px;
	height: 190px;
	border-radius: 999px;
	background: rgba(96, 165, 250, 0.16);
	content: '';
	filter: blur(4px);
}

.app-header > * {
	position: relative;
	z-index: 1;
}

.bottom-bar {
	display: none;
	padding-bottom: env(safe-area-inset-bottom, 0px);
}

@media (max-width: 639px) {
	.app-shell {
		padding-bottom: calc(90px + env(safe-area-inset-bottom, 0px));
	}

	.bottom-bar {
		display: block;
	}
}

.nav-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	color: #94a3b8;
	padding: 6px 0;
	border-radius: 10px;
	transition: all 0.2s ease;
}

.nav-active {
	color: #60a5fa;
	background: rgba(59, 130, 246, 0.12);
	box-shadow: 0 0 20px rgba(59, 130, 246, 0.25);
	transform: translateY(-1px);
	font-weight: bold;
}
</style>
