"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crmService = void 0;
const node_crypto_1 = require("node:crypto");
const crmStore = new Map();
function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
exports.crmService = {
    async createLead(payload) {
        await wait(120);
        const now = new Date().toISOString();
        const record = {
            id: (0, node_crypto_1.randomUUID)(),
            ...payload,
            createdAt: now,
            updatedAt: now,
        };
        crmStore.set(record.id, record);
        return record;
    },
    async updateLead(id, payload) {
        await wait(120);
        const existing = crmStore.get(id);
        if (!existing)
            return null;
        const updated = {
            ...existing,
            ...payload,
            updatedAt: new Date().toISOString(),
        };
        crmStore.set(id, updated);
        return updated;
    },
    async getLead(id) {
        await wait(80);
        return crmStore.get(id) ?? null;
    },
};
