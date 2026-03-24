"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crmController = void 0;
const crm_schema_1 = require("./crm.schema");
const crm_service_1 = require("./crm.service");
exports.crmController = {
    async createLead(req, res) {
        const payload = crm_schema_1.crmLeadSchema.parse(req.body);
        const lead = await crm_service_1.crmService.createLead(payload);
        return res.status(201).json({
            success: true,
            message: "Lead created in CRM",
            data: lead,
        });
    },
    async updateLead(req, res) {
        const payload = crm_schema_1.crmLeadUpdateSchema.parse(req.body);
        const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const lead = await crm_service_1.crmService.updateLead(leadId, payload);
        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "CRM lead not found",
            });
        }
        return res.json({
            success: true,
            message: "CRM lead updated",
            data: lead,
        });
    },
    async getLead(req, res) {
        const leadId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const lead = await crm_service_1.crmService.getLead(leadId);
        if (!lead) {
            return res.status(404).json({
                success: false,
                message: "CRM lead not found",
            });
        }
        return res.json({
            success: true,
            message: "CRM lead fetched",
            data: lead,
        });
    },
};
