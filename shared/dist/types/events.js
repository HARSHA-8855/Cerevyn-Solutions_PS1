"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadEventSchema = exports.StatusChangedEventSchema = exports.NewLeadEventSchema = void 0;
const zod_1 = require("zod");
const NewLeadPayloadSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    phone: zod_1.z.string().min(1),
    status: zod_1.z.string().min(1),
    interestLevel: zod_1.z.number().int().min(0).max(10),
});
const StatusChangedPayloadSchema = zod_1.z.object({
    fromStatus: zod_1.z.string().min(1),
    toStatus: zod_1.z.string().min(1),
});
const LeadEventBaseSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    leadId: zod_1.z.string().min(1),
    occurredAt: zod_1.z.string().datetime(),
});
exports.NewLeadEventSchema = LeadEventBaseSchema.extend({
    type: zod_1.z.literal("new_lead"),
    payload: NewLeadPayloadSchema,
});
exports.StatusChangedEventSchema = LeadEventBaseSchema.extend({
    type: zod_1.z.literal("status_changed"),
    payload: StatusChangedPayloadSchema,
});
exports.LeadEventSchema = zod_1.z.discriminatedUnion("type", [
    exports.NewLeadEventSchema,
    exports.StatusChangedEventSchema,
]);
