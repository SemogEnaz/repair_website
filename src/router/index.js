import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import { calculatorRedirect, pages } from '@/data/pages.js'
import HomePage from '@/views/HomePage.vue'

const views = {
	home: HomePage,
	about: () => import('@/views/AboutView.vue'),
	buy: () => import('@/views/BuyView.vue'),
	battery: () => import('@/views/Blogs/BatteryRepair.vue'),
	contact: () => import('@/views/ContactView.vue'),
	prices: () => import('@/views/PricesView.vue'),
}

function routeForPage(page) {
	if (page.key) {
		return {
			path: page.path,
			component: () => import('@/views/ServiceView.vue'),
			props: { service: page },
		}
	}
	return { name: page.name, path: page.path, component: views[page.name] }
}

export function createSiteRouter(server = false) {
	const createHistory = server ? createMemoryHistory : createWebHistory
	return createRouter({
		history: createHistory(import.meta.env.BASE_URL),
		routes: [
			...pages.map(routeForPage),
			{ path: calculatorRedirect.path, redirect: calculatorRedirect.destination },
			{
				path: '/:pathMatch(.*)*',
				name: 'not-found',
				component: () => import('@/views/NotFoundView.vue'),
			},
		],
		scrollBehavior(to, from, savedPosition) {
			if (to.hash) return { el: to.hash, behavior: 'smooth' }
			return savedPosition ?? { top: 0 }
		},
	})
}
