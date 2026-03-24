"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockCRMClient = void 0;
const common_1 = require("@nestjs/common");
let MockCRMClient = class MockCRMClient {
    records = new Map();
    async upsertLead(lead) {
        const existing = this.records.get(lead.id);
        if (existing) {
            existing.data = { ...existing.data, ...lead };
            return;
        }
        this.records.set(lead.id, {
            leadId: lead.id,
            data: { ...lead },
        });
    }
    async updateLead(leadId, updates) {
        const existing = this.records.get(leadId);
        if (!existing) {
            this.records.set(leadId, { leadId, data: { ...updates } });
            return updates;
        }
        existing.data = { ...existing.data, ...updates };
        return updates;
    }
    async getLead(leadId) {
        return this.records.get(leadId)?.data;
    }
};
exports.MockCRMClient = MockCRMClient;
exports.MockCRMClient = MockCRMClient = __decorate([
    (0, common_1.Injectable)()
], MockCRMClient);
