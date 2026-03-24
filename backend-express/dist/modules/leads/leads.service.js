"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leadsService = void 0;
const leads_repository_1 = require("./leads.repository");
exports.leadsService = {
    createLead(payload) {
        return leads_repository_1.leadsRepository.create(payload);
    },
    async listLeads(params) {
        const [leads, total] = await Promise.all([
            leads_repository_1.leadsRepository.findAll(params),
            leads_repository_1.leadsRepository.countAll(params),
        ]);
        return { leads, total };
    },
    async getLeadById(id) {
        return leads_repository_1.leadsRepository.findById(id);
    },
    updateLeadStatus(id, payload) {
        return leads_repository_1.leadsRepository.updateStatus(id, payload);
    },
};
