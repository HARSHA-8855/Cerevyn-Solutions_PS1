"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crmLeadUpdateSchema = exports.crmLeadSchema = void 0;
const zod_1 = require("zod");
exports.crmLeadSchema = zod_1.z.object({
    externalId: zod_1.z.string().min(1).optional(),
    name: zod_1.z.string().min(1),
    phone: zod_1.z.string().min(5),
    email: zod_1.z.string().email().optional(),
    status: zod_1.z.string().min(1),
    interestLevel: zod_1.z.number().int().min(0).max(10),
    source: zod_1.z.string().optional(),
});
exports.crmLeadUpdateSchema = exports.crmLeadSchema.partial().refine((payload) => Object.keys(payload).length > 0, "At least one field is required for update");
