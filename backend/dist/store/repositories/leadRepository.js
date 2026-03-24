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
exports.LeadRepository = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const shared_1 = require("@iw/shared");
const jsonFileStore_1 = require("../fileStore/jsonFileStore");
const defaultLeadsFile = { leadsById: {} };
let LeadRepository = class LeadRepository {
    store;
    fileName = "leads.json";
    constructor(store) {
        this.store = store;
    }
    async create(input) {
        const now = new Date().toISOString();
        const lead = shared_1.LeadSchema.parse({
            ...input,
            id: (0, node_crypto_1.randomUUID)(),
            createdAt: now,
            updatedAt: now,
        });
        await this.store.update(this.fileName, defaultLeadsFile, (current) => {
            current.leadsById[lead.id] = lead;
            return current;
        });
        return lead;
    }
    async getById(id) {
        const data = await this.store.read(this.fileName, defaultLeadsFile);
        const lead = data.leadsById[id];
        return lead ? shared_1.LeadSchema.parse(lead) : undefined;
    }
    async list() {
        const data = await this.store.read(this.fileName, defaultLeadsFile);
        return Object.values(data.leadsById).map((l) => shared_1.LeadSchema.parse(l));
    }
    async updateStatus(id, status) {
        const updated = await this.store.update(this.fileName, defaultLeadsFile, (current) => {
            const existing = current.leadsById[id];
            if (!existing)
                throw new Error(`Lead not found: ${id}`);
            const next = shared_1.LeadSchema.parse({
                ...existing,
                status,
                updatedAt: new Date().toISOString(),
            });
            current.leadsById[id] = next;
            return current;
        });
        return shared_1.LeadSchema.parse(updated.leadsById[id]);
    }
};
exports.LeadRepository = LeadRepository;
exports.LeadRepository = LeadRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jsonFileStore_1.JsonFileStore])
], LeadRepository);
