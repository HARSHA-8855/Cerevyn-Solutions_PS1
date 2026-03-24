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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowRunRepository = void 0;
const common_1 = require("@nestjs/common");
const shared_1 = require("@iw/shared");
const jsonFileStore_1 = require("../fileStore/jsonFileStore");
const defaultRunsFile = { runsById: {}, runIdsByLeadId: {} };
let WorkflowRunRepository = class WorkflowRunRepository {
    store;
    fileName = "workflowRuns.json";
    constructor(store) {
        this.store = store;
    }
    async upsert(run) {
        const validated = shared_1.WorkflowRunSchema.parse(run);
        await this.store.update(this.fileName, defaultRunsFile, (current) => {
            current.runsById[validated.id] = validated;
            const list = current.runIdsByLeadId[validated.leadId] ?? [];
            if (!list.includes(validated.id))
                list.unshift(validated.id);
            current.runIdsByLeadId[validated.leadId] = list;
            return current;
        });
        return validated;
    }
    async getById(id) {
        const data = await this.store.read(this.fileName, defaultRunsFile);
        const run = data.runsById[id];
        return run ? shared_1.WorkflowRunSchema.parse(run) : undefined;
    }
    async listByLeadId(leadId) {
        const data = await this.store.read(this.fileName, defaultRunsFile);
        const ids = data.runIdsByLeadId[leadId] ?? [];
        return ids
            .map((id) => data.runsById[id])
            .filter(Boolean)
            .map((r) => shared_1.WorkflowRunSchema.parse(r));
    }
};
exports.WorkflowRunRepository = WorkflowRunRepository;
exports.WorkflowRunRepository = WorkflowRunRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jsonFileStore_1.JsonFileStore])
], WorkflowRunRepository);
