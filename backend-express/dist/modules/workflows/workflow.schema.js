"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWorkflowSchema = exports.workflowDefinitionSchema = exports.workflowStepSchema = void 0;
const zod_1 = require("zod");
const conditionGroupSchema = zod_1.z.object({
    operator: zod_1.z.enum(["all", "any"]).default("all"),
    expressions: zod_1.z.array(zod_1.z.string().min(1)).min(1),
});
exports.workflowStepSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    type: zod_1.z.enum(["send_email"]),
    condition: zod_1.z.string().min(1).default("true").optional(),
    conditions: conditionGroupSchema.optional(),
    params: zod_1.z.record(zod_1.z.string(), zod_1.z.any()).default({}),
    retry: zod_1.z
        .object({
        maxAttempts: zod_1.z.number().int().min(1).max(10).default(3),
        backoffMs: zod_1.z.number().int().min(0).default(1000),
        onFailure: zod_1.z.enum(["stop", "continue"]).default("stop"),
    })
        .default({
        maxAttempts: 3,
        backoffMs: 1000,
        onFailure: "stop",
    }),
});
exports.workflowDefinitionSchema = zod_1.z.object({
    trigger: zod_1.z.object({
        event: zod_1.z.enum(["new_lead", "status_changed"]),
    }),
    settings: zod_1.z
        .object({
        stopOnFailure: zod_1.z.boolean().default(true),
        defaultRetry: zod_1.z
            .object({
            maxAttempts: zod_1.z.number().int().min(1).max(10).default(3),
            backoffMs: zod_1.z.number().int().min(0).default(1000),
            onFailure: zod_1.z.enum(["stop", "continue"]).default("stop"),
        })
            .default({
            maxAttempts: 3,
            backoffMs: 1000,
            onFailure: "stop",
        }),
        scoring: zod_1.z
            .object({
            hotThreshold: zod_1.z.number().int().min(0).max(100).default(70),
            coldThreshold: zod_1.z.number().int().min(0).max(100).default(40),
            rules: zod_1.z
                .array(zod_1.z.object({
                expression: zod_1.z.string().min(1),
                points: zod_1.z.number().int().min(-100).max(100),
            }))
                .default([
                { expression: "lead.interestLevel > 7", points: 60 },
                { expression: "lead.status == 'Qualified'", points: 25 },
                { expression: "event.type == 'new_lead'", points: 10 },
            ]),
        })
            .default({
            hotThreshold: 70,
            coldThreshold: 40,
            rules: [
                { expression: "lead.interestLevel > 7", points: 60 },
                { expression: "lead.status == 'Qualified'", points: 25 },
                { expression: "event.type == 'new_lead'", points: 10 },
            ],
        }),
    })
        .default({
        stopOnFailure: true,
        defaultRetry: { maxAttempts: 3, backoffMs: 1000, onFailure: "stop" },
        scoring: {
            hotThreshold: 70,
            coldThreshold: 40,
            rules: [
                { expression: "lead.interestLevel > 7", points: 60 },
                { expression: "lead.status == 'Qualified'", points: 25 },
                { expression: "event.type == 'new_lead'", points: 10 },
            ],
        },
    }),
    steps: zod_1.z.array(exports.workflowStepSchema).min(1),
});
exports.createWorkflowSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    triggerEvent: zod_1.z.enum(["new_lead", "status_changed"]),
    isActive: zod_1.z.boolean().default(true),
    version: zod_1.z.number().int().positive().default(1),
    definition: exports.workflowDefinitionSchema,
});
