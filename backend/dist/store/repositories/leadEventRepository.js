"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadEventRepository = void 0;
const node_path_1 = __importDefault(require("node:path"));
const shared_1 = require("@iw/shared");
const jsonFileStore_1 = require("../fileStore/jsonFileStore");
class LeadEventRepository {
    store = new jsonFileStore_1.JsonFileStore(node_path_1.default.join(process.cwd(), "data", "leadEvents.json"), { byId: {}, byLeadId: {} });
    append(event) {
        const validated = shared_1.LeadEventSchema.parse(event);
        const snapshot = this.store.read();
        snapshot.byId[validated.id] = validated;
        snapshot.byLeadId[validated.leadId] = [
            ...(snapshot.byLeadId[validated.leadId] ?? []),
            validated.id,
        ];
        this.store.write(snapshot);
        return validated;
    }
    listByLeadId(leadId) {
        const snapshot = this.store.read();
        const ids = snapshot.byLeadId[leadId] ?? [];
        return ids.map((id) => snapshot.byId[id]).filter(Boolean);
    }
}
exports.LeadEventRepository = LeadEventRepository;
