import { business } from './business.js'
import { REPAIR_TIME_MINUTES, REPAIR_SERVICE, formatRepairTime } from '../utils/pricing.js'

// Ratings describe the replacement screens offered in the calculator.
export const screenComparison = [
	{ feature: 'Quality', lcd: 'Poor', oled: 'High' },
	{ feature: 'Visible in sunlight', lcd: false, oled: true },
	{ feature: 'Auto-brightness', lcd: false, oled: true },
	{ feature: 'Refresh rate', lcd: 'Poor', oled: 'High' },
	{ feature: 'Bezels', lcd: 'Very thick', oled: 'Thin' },
]

export const services = [
	{
		path: '/iphone-screen-repair-clayton/',
		key: 'screen',
		label: 'iPhone screen repair',
		title: 'iPhone Screen Repair Clayton | Screen Replacement',
		heading: 'iPhone screen repair in Clayton',
		description: `Cracked iPhone screen? Compare screen replacement estimates and parts options at iPhone Repair Clayton. Call ${business.displayPhone} to book at ${business.street}.`,
		summary:
			'Cracked glass, display lines or unresponsive touch? Explore screen replacement and compare budget and premium parts.',
		intro: 'Select your model to compare screen options and request a repair time.',
		sections: [
			{
				heading: 'Is a screen replacement the right repair?',
				text: 'Tell us whether the glass is cracked, the display shows lines or dark areas, or the touch screen has stopped responding. These details help us assess the repair. If the phone does not turn on at all, the problem may involve more than the screen.',
			},
			{
				heading: 'Budget and premium screen options',
				text: 'Choose Budget LCD for the lowest price or Premium OLED for better outdoor visibility and thinner screen borders. Select your iPhone above to see the available options. Both include a 12-month repair warranty.',
			},
			{
				heading: 'Repair time and preparation',
				text: `A screen replacement usually takes ${formatRepairTime(REPAIR_TIME_MINUTES[REPAIR_SERVICE.SCREEN])}. We confirm part availability and the repair time when you book. Back up your iPhone beforehand if you can and let us know about any other damage.`,
			},
		],
		faqs: [
			{
				question: 'How much does an iPhone screen replacement cost?',
				answer: 'The estimate depends on your selected parts option and any additional repairs. Use the calculator to select your model and compare options. We confirm the final quote after discussing the damage.',
			},
			{
				question: 'Can you repair an iPhone with a black screen?',
				answer: 'A black screen can have several causes. Tell us whether the phone rings, vibrates or responds to charging so we can discuss the next step before you book a screen replacement.',
			},
		],
	},
	{
		path: '/iphone-battery-replacement-clayton/',
		key: 'battery',
		label: 'iPhone battery replacement',
		title: 'iPhone Battery Replacement Clayton | Prices & Booking',
		heading: 'iPhone battery replacement in Clayton',
		description: `iPhone battery draining quickly? Get a battery replacement estimate from iPhone Repair Clayton. Appointment repairs at ${business.street}. Call ${business.displayPhone}.`,
		summary:
			'Battery draining quickly or struggling to last the day? Check replacement estimates and what to tell us before your appointment.',
		intro: 'Select your model to compare battery prices and request an appointment.',
		sections: [
			{
				heading: 'What to tell us about your battery',
				text: 'Send your iPhone model, the Battery Health information shown in Settings, and a short description of what is happening. Mention unexpected shutdowns, charging problems or whether the battery life changed suddenly. Battery drain can also involve apps, software or other hardware.',
			},
			{
				heading: 'Replacement estimates and timing',
				text: `Allow about ${formatRepairTime(REPAIR_TIME_MINUTES[REPAIR_SERVICE.BATTERY])} for a battery replacement. We confirm the timing when you book, including any additional repairs.`,
			},
			{
				heading: 'Before your appointment',
				text: 'Back up your iPhone if possible. Let us know if the phone has had previous repairs or if its screen or back glass is damaged, so we can discuss the work before you visit.',
			},
		],
		faqs: [
			{
				question: 'Does low Battery Health mean I need a new iPhone?',
				answer: 'Not necessarily. Replacing an ageing battery may help you keep using your current iPhone. The right option depends on its overall condition and whether other repairs are needed.',
			},
			{
				question: 'Will a new battery fix every shutdown or battery-drain issue?',
				answer: 'No. A worn battery can contribute to these problems, but software and other hardware faults can also cause them. Describe the symptoms before booking so we can discuss the likely repair.',
			},
		],
	},
	{
		path: '/iphone-back-glass-repair-clayton/',
		key: 'back glass',
		label: 'iPhone back glass repair',
		title: 'iPhone Back Glass Repair Clayton | Replacement Quotes',
		heading: 'iPhone back glass repair in Clayton',
		description: `Broken iPhone back glass? Get a replacement estimate and confirm repair options with iPhone Repair Clayton. Book an appointment on ${business.displayPhone}.`,
		summary:
			'Broken rear glass? Send your model and a photo of the damage to discuss replacement options and the repair time.',
		intro: 'Select your model for a glass-only estimate. Send a photo of the damage before you visit.',
		sections: [
			{
				heading: 'Show us the damage before you visit',
				text: 'Send your iPhone model and a clear photo of the back of the phone. Mention any damage around the cameras, a bent frame, or problems with charging. This helps us discuss whether back glass replacement covers the damage you want repaired.',
			},
			{
				heading: 'How long does back glass repair take?',
				text: `Allow about ${formatRepairTime(REPAIR_TIME_MINUTES[REPAIR_SERVICE.BACK_GLASS])} for back glass repair. Parts availability and the condition of your phone can affect the time required. Confirm the available option and collection time before your appointment.`,
			},
			{
				heading: 'Combining repairs',
				text: 'If the front screen or battery also needs attention, select the additional services in the calculator. It will show the current combined estimate. We confirm the scope of work before starting your repair.',
			},
		],
		faqs: [
			{
				question: 'Is back glass replacement the same as screen replacement?',
				answer: 'No. Back glass is the rear surface of the iPhone; screen replacement concerns the display on the front. Choose the damaged part in the calculator, or send a photo if you are unsure.',
			},
			{
				question: 'Can I get a quote before bringing the phone in?',
				answer: 'Yes. Use the online estimate calculator and contact us with your model and photos. The estimate is a starting point; we confirm the repair details and final quote before work begins.',
			},
		],
	},
	{
		path: '/iphone-charging-port-repair-clayton/',
		key: 'charge port',
		label: 'iPhone charging port repair',
		title: 'iPhone Charging Port Repair Clayton | Charging Problems',
		heading: 'iPhone charging port repair in Clayton',
		description: `iPhone not charging or cable connection unreliable? Discuss charging port repairs with iPhone Repair Clayton. Get an estimate and call ${business.displayPhone} to book.`,
		summary:
			'Phone not charging or cable connection unreliable? Discuss the symptoms and check a charging port repair estimate.',
		intro: 'Select your model for an estimate. We’ll check what’s causing the charging issue before replacing the port.',
		sections: [
			{
				heading: 'Describe the charging problem',
				text: 'Let us know whether the cable feels loose, charging cuts in and out, or the phone does not respond at all. Mention whether a different compatible cable and charger work, and whether the phone has suffered a drop or liquid exposure.',
			},
			{
				heading: 'A charging problem is not always a port fault',
				text: 'The cable, power adapter, battery and other internal components can also affect charging. An online estimate cannot diagnose the cause. We discuss your symptoms and confirm the repair required before work begins.',
			},
			{
				heading: 'Charging port estimates and booking',
				text: `Allow about ${formatRepairTime(REPAIR_TIME_MINUTES[REPAIR_SERVICE.CHARGE_PORT])} for a charging port replacement. We confirm parts availability, the quote and a time to visit us at ${business.street}.`,
			},
		],
		faqs: [
			{
				question: 'Do I need a new charging port if my iPhone will not charge?',
				answer: 'Not necessarily. A cable, charger, battery or other fault can produce similar symptoms. Tell us what you have tried and how the phone behaves before booking a replacement.',
			},
			{
				question: 'Can you check a charging issue alongside another repair?',
				answer: 'Tell us about the charging issue when requesting your screen, battery or back glass repair. You can select multiple services in the calculator, and we will confirm which work is needed.',
			},
		],
	},
]
