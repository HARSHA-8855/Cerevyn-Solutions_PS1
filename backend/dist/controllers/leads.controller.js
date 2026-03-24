"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadsController = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const shared_1 = require("@iw/shared");
const leadRepository_1 = require("../store/repositories/leadRepository");
const workflowRunRepository_1 = require("../store/repositories/workflowRunRepository");
const workflowEngine_1 = require("../workflow/engine/workflowEngine");
const workflowRunner_1 = require("../workflow/engine/workflowRunner");
const llmDecider_1 = require("../workflow/decisioning/llmDecider");
const node_crypto_1 = require("node:crypto");
const CreateLeadDtoSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    phone: zod_1.z.string().min(1),
    status: zod_1.z.string().min(1),
    interestLevel: zod_1.z.number().int().min(0).max(10),
});
const UpdateLeadStatusDtoSchema = zod_1.z.object({
    status: zod_1.z.string().min(1),
});
let LeadsController = class LeadsController {
    leadRepo;
    runRepo;
    workflowLoader;
    workflowRunner;
    decider;
    constructor(leadRepo, runRepo, workflowLoader, workflowRunner, decider) {
        this.leadRepo = leadRepo;
        this.runRepo = runRepo;
        this.workflowLoader = workflowLoader;
        this.workflowRunner = workflowRunner;
        this.decider = decider;
    }
    async createLead(body) {
        const dto = CreateLeadDtoSchema.parse(body);
        const lead = await this.leadRepo.create(dto);
        const event = shared_1.LeadEventSchema.parse({
            id: (0, node_crypto_1.randomUUID)(),
            leadId: lead.id,
            occurredAt: new Date().toISOString(),
            type: "new_lead",
            payload: dto,
        });
        const workflow = this.workflowLoader.loadFromFileSync("leads-onboarding-v1.json");
        const candidateStepIds = workflow.steps.map((s) => s.id);
        const actionPlan = await this.decider.decide({ workflow, lead, event, candidateStepIds });
        const run = await this.workflowRunner.run({ workflow, lead, event, actionPlan });
        await this.runRepo.upsert(run);
        return { lead, event, actionPlan, run };
    }
    async listLeads() {
        return { leads: await this.leadRepo.list() };
    }
    async getLead(id) {
        const lead = await this.leadRepo.getById(id);
        if (!lead)
            return { lead: null };
        const runs = await this.runRepo.listByLeadId(id);
        return { lead, runs };
    }
    async updateStatus(id, body) {
        const dto = UpdateLeadStatusDtoSchema.parse(body);
        const before = await this.leadRepo.getById(id);
        if (!before) {
            return { error: "Lead not found" };
        }
        const lead = await this.leadRepo.updateStatus(id, dto.status);
        const event = shared_1.LeadEventSchema.parse({
            id: (0, node_crypto_1.randomUUID)(),
            leadId: lead.id,
            occurredAt: new Date().toISOString(),
            type: "status_changed",
            payload: { fromStatus: before.status, toStatus: lead.status },
        });
        const workflow = this.workflowLoader.loadFromFileSync("leads-onboarding-v1.json");
        const candidateStepIds = workflow.steps.map((s) => s.id);
        const actionPlan = await this.decider.decide({ workflow, lead, event, candidateStepIds });
        const run = await this.workflowRunner.run({ workflow, lead, event, actionPlan });
        await this.runRepo.upsert(run);
        return { lead, event, actionPlan, run };
    }
};
exports.LeadsController = LeadsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LeadsController.prototype, "createLead", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LeadsController.prototype, "listLeads", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LeadsController.prototype, "getLead", null);
__decorate([
    (0, common_1.Post)(":id/status"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LeadsController.prototype, "updateStatus", null);
exports.LeadsController = LeadsController = __decorate([
    (0, common_1.Controller)("leads"),
    __metadata("design:paramtypes", [leadRepository_1.LeadRepository,
        workflowRunRepository_1.WorkflowRunRepository,
        workflowEngine_1.WorkflowDefinitionLoader,
        workflowRunner_1.WorkflowRunner,
        llmDecider_1.LlmDecider])
], LeadsController);
