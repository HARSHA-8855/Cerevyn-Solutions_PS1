"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSmsViaProvider = sendSmsViaProvider;
const env_1 = require("../../../config/env");
async function sendSmsViaProvider(input) {
    if (!env_1.env.SMS_API_URL || !env_1.env.SMS_API_KEY) {
        throw new Error("SMS provider is not configured. Set SMS_API_URL and SMS_API_KEY.");
    }
    const response = await fetch(env_1.env.SMS_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env_1.env.SMS_API_KEY}`,
        },
        body: JSON.stringify({
            to: input.to,
            message: input.message,
        }),
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`SMS provider failed: ${response.status} ${errorText}`);
    }
    const body = (await response.json().catch(() => ({})));
    return {
        provider: "sms-http",
        providerRef: body.id,
    };
}
