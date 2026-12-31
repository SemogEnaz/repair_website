# Repair enquiry validation

A customer once used the phone field to send a message, leaving no usable number for a reply. The form gives immediate feedback and Firebase validates each request before sending a notification.

## From the browser to Telegram

1. [RepairRequestForm.vue](../src/components/quote/RepairRequestForm.vue) uses a telephone input and removes unsupported characters from typed or pasted text. The form checks for a model, at least one repair and a valid number before submitting.
2. [phone.mjs](../functions/shared/phone.mjs) supplies the same phone checks to both the form and Firebase. It normalises whitespace and accepts Australian local numbers, Australian country codes and international numbers with a leading `+`. The validator rejects prose, repeated signs, implausible lengths and all-repeated digits.
3. [repairRequests.js](../src/api/repairRequests.js) posts the quote once. A validation error can be shown to the customer. An interrupted request might already have reached Telegram, so the form avoids automatic retries.
4. [handlers.js](../functions/handlers.js) checks the origin, request method and public client header. [repairRequest.js](../functions/repairRequest.js) checks the model and service names against [repairs.mjs](../functions/shared/repairs.mjs), removes duplicate services and validates the phone again. The estimate must be a positive number up to $3,000. Parts quality must be a boolean when provided. Older requests without it ask the repairer to confirm the quality.
5. [telegram.js](../functions/telegram.js) requires a successful HTTP response and an explicit delivery confirmation from Telegram. Provider errors are kept out of customer responses and logs because they can contain a bot token or phone number.

## What to verify manually

A plausible number can belong to someone else. The browser supplies the estimate. The function checks the range but does not recalculate the total or check each model and repair pairing. Confirm the customer, available parts and final price before booking.

The client header is visible in the browser. It provides no user authentication. The form has no rate limit or automated spam challenge. If repeated valid-looking submissions become a problem, consider server-side rate limiting before adding extra steps for customers.

## Testing

Run `npm --prefix functions test` to exercise the phone rules, HTTP handler and Telegram responses with simulated delivery. Run `npm run test:pricing` to check the payload for each available repair combination against the backend validator. Run `npm run test:quote` for selection changes, customer messages and browser request handling.
