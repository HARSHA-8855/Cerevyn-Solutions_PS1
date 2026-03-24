"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLeadStatusSchema = exports.createLeadSchema = void 0;
const zod_1 = require("zod");
exports.createLeadSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    phone: zod_1.z.string().min(5),
    status: zod_1.z.string().min(1),
    interestLevel: zod_1.z.number().int().min(0).max(10),
});
exports.updateLeadStatusSchema = zod_1.z.object({
    status: zod_1.z.string().min(1),
});
