const { onRequest } = require("firebase-functions/v2/https");
const { validatePhoneNumber } = require("./phoneValidation");
const { formatRepairRequest } = require("./repairRequest");
require("dotenv").config();

const botToken = process.env.BOT_TOKEN;
const chatId = process.env.CHAT_ID;
const allowedModels = new Set([
  "11",
  "11 Pro",
  "11 Pro Max",
  "12",
  "12 Mini",
  "12 Pro",
  "12 Pro Max",
  "13",
  "13 Mini",
  "13 Pro",
  "13 Pro Max",
  "14",
  "14 Plus",
  "14 Pro",
  "14 Pro Max",
  "15",
  "15 Plus",
  "15 Pro",
  "15 Pro Max",
  "16e",
  "16",
  "16 Plus",
  "16 Pro",
  "16 Pro Max",
  "17e", "17", "17 Pro", "17 Pro Max",
]);
const allowedServices = new Set(["screen", "battery", "back glass", "housing", "charge port"]);
const maxRepairPrice = 3000;

// checks origin location as middle ware
const allowedOrigins = [
  "https://iphonerepairclayton.com",
  "http://localhost:5173",
  "https://repair-website-zczp.onrender.com",
];

function withRequestSecurity(handler) {
  return async (req, res) => {
    try {
      const origin = req.headers.origin;

      // Allow browser preflight request
      if (req.method === "OPTIONS") {
        if (allowedOrigins.includes(origin)) {
          res.set("Access-Control-Allow-Origin", origin);
          res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
          res.set("Access-Control-Allow-Headers", "Content-Type, x-api-key");
          return res.status(204).send("");
        }

        return res.status(403).send("Forbidden");
      }

      // Block requests from unknown frontend origins
      if (!allowedOrigins.includes(origin)) {
        return res.status(403).send("Forbidden");
      }

      // Set CORS header for allowed origins
      res.set("Access-Control-Allow-Origin", origin);

      // Make sure request is only coming from our frontend or trusted sources
      const secret = req.headers["x-api-key"];

      if (secret !== process.env.FUNCTION_SECRET) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      return handler(req, res);
    } catch (err) {
		console.error(err);
		return res.status(500).json({ error: err.message });
    }
  }
}

async function sendMessage(message) {
  if (!botToken || !chatId) {
    throw new Error("Telegram is not configured");
  }

  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message
    })
  });

  const responseText = await response.text();
  let responseBody = null;

  try {
    responseBody = JSON.parse(responseText);
  } catch {
    // Telegram can return non-JSON text on upstream errors.
  }

  if (!response.ok || responseBody?.ok === false) {
    throw new Error("Telegram message failed");
  }
}

function normalizeQuoteText(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ");
}

function validateSelectedServices(services) {
  if (!Array.isArray(services)) return null;

  const normalizedServices = [
    ...new Set(services.map((service) => normalizeQuoteText(service).toLowerCase())),
  ];

  if (!normalizedServices.length) return null;

  return normalizedServices.every((service) => allowedServices.has(service))
    ? normalizedServices
    : null;
}

function normalizeRepairPrice(price) {
  const normalizedPrice = Number(price);

  if (!Number.isFinite(normalizedPrice) || normalizedPrice < 0) return 0;

  return Math.min(normalizedPrice, maxRepairPrice);
}

exports.sendRepairRequest = onRequest({ cors: true }, withRequestSecurity(async (req, res) => {
  try {

    let { model, services, phone, price, isPremium } = req.body || {};
    model = normalizeQuoteText(model);
    services = validateSelectedServices(services);
    price = normalizeRepairPrice(price);
    const phoneValidation = validatePhoneNumber(phone);

    // Basic validation & early returns
    if (!allowedModels.has(model) || !services) return res.status(400).json({ success: false, error: "Invalid quote details. Please refresh and try again." });
    // Missing quality is allowed for visitors using the previous frontend version.
    if (isPremium !== undefined && typeof isPremium !== 'boolean') return res.status(400).json({ success: false, error: "Invalid parts quality. Please refresh and try again." });
    if (!phoneValidation.isValid) return res.status(400).json({ success: false, error: phoneValidation.message });

    phone = phoneValidation.phone;

    const message = formatRepairRequest({ model, services, phone, price, isPremium });

    await sendMessage(message)

    res.status(200).json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Unable to send repair request" });
  }})
);

exports.doorChime = onRequest({ cors: true }, withRequestSecurity(async (req, res) => {
    return res.status(200).json({
      message: "Door chime sent"
    })
}))
