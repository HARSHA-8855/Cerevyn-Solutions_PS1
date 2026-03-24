"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailViaSendGrid = sendEmailViaSendGrid;
const mail_1 = __importDefault(require("@sendgrid/mail"));
const env_1 = require("../../../config/env");
async function sendEmailViaSendGrid(input) {
    if (!env_1.env.SENDGRID_API_KEY || !env_1.env.SENDGRID_FROM_EMAIL) {
        throw new Error("SendGrid is not configured. Set SENDGRID_API_KEY and SENDGRID_FROM_EMAIL.");
    }
    mail_1.default.setApiKey(env_1.env.SENDGRID_API_KEY);
    // Ops visibility: log outbound envelope, never log API key.
    // eslint-disable-next-line no-console
    console.log("[sendgrid] sending email", {
        to: input.to,
        from: env_1.env.SENDGRID_FROM_EMAIL,
        subject: input.subject,
    });
    const response = await mail_1.default.send({
        to: input.to,
        from: env_1.env.SENDGRID_FROM_EMAIL,
        subject: input.subject,
        text: input.body,
    });
    const headers = response?.[0]?.headers;
    return {
        provider: "sendgrid",
        providerRef: headers?.["x-message-id"] ?? undefined,
    };
}
