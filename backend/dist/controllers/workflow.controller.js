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
exports.WorkflowController = void 0;
const common_1 = require("@nestjs/common");
const workflowRunRepository_1 = require("../store/repositories/workflowRunRepository");
let WorkflowController = class WorkflowController {
    runRepo;
    constructor(runRepo) {
        this.runRepo = runRepo;
    }
    async getRun(id) {
        const run = await this.runRepo.getById(id);
        return { run: run ?? null };
    }
    async listRuns(leadId) {
        if (!leadId)
            return { runs: [] };
        const runs = await this.runRepo.listByLeadId(leadId);
        return { runs };
    }
};
exports.WorkflowController = WorkflowController;
__decorate([
    (0, common_1.Get)("runs/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "getRun", null);
__decorate([
    (0, common_1.Get)("runs"),
    __param(0, (0, common_1.Query)("leadId")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkflowController.prototype, "listRuns", null);
exports.WorkflowController = WorkflowController = __decorate([
    (0, common_1.Controller)("workflow"),
    __metadata("design:paramtypes", [workflowRunRepository_1.WorkflowRunRepository])
], WorkflowController);
