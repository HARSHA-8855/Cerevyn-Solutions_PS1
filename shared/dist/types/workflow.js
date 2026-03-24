"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowRunSchema = exports.WorkflowExecutedStepSchema = exports.WorkflowRunStatusSchema = exports.ActionPlanSchema = exports.ActionPlanStepSchema = exports.WorkflowDefinitionSchema = exports.WorkflowStepDefinitionSchema = exports.WorkflowStepTypeSchema = void 0;
const zod_1 = require("zod");
exports.WorkflowStepTypeSchema = zod_1.z.enum([
    "updateCrm",
    "sendEmail",
    "sendSms",
]);
exports.WorkflowStepDefinitionSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    type: exports.WorkflowStepTypeSchema,
    whenExpression: zod_1.z.string().min(1).optional(),
    params: zod_1.z.record(zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.boolean(), zod_1.z.null()])).optional(),
});
exports.WorkflowDefinitionSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    version: zod_1.z.string().min(1),
    entryStepId: zod_1.z.string().min(1),
    steps: zod_1.z.array(exports.WorkflowStepDefinitionSchema).min(1),
});
// "AI dynamic decision-making" produces an ActionPlan (whitelisted steps + param overrides).
exports.ActionPlanStepSchema = zod_1.z.object({
    stepId: zod_1.z.string().min(1),
    paramsOverride: zod_1.z
        .record(zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.boolean(), zod_1.z.null()]))
        .optional(),
});
exports.ActionPlanSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    selectedSteps: zod_1.z.array(exports.ActionPlanStepSchema).min(1).max(3),
    trace: zod_1.z
        .array(zod_1.z.object({
        at: zod_1.z.string().datetime(),
        message: zod_1.z.string().max(4000),
    }))
        .optional(),
});
exports.WorkflowRunStatusSchema = zod_1.z.enum(["running", "completed", "failed"]);
exports.WorkflowExecutedStepSchema = zod_1.z.object({
    stepId: zod_1.z.string().min(1),
    type: exports.WorkflowStepTypeSchema,
    startedAt: zod_1.z.string().datetime(),
    finishedAt: zod_1.z.string().datetime().optional(),
    input: zod_1.z.any().optional(),
    output: zod_1.z.any().optional(),
    error: zod_1.z
        .object({
        name: zod_1.z.string().min(1),
        message: zod_1.z.string().min(1),
        stack: zod_1.z.string().optional(),
    })
        .optional(),
});
exports.WorkflowRunSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    workflowId: zod_1.z.string().min(1),
    leadId: zod_1.z.string().min(1),
    eventId: zod_1.z.string().min(1),
    status: exports.WorkflowRunStatusSchema,
    entryStepId: zod_1.z.string().min(1),
    currentStepId: zod_1.z.string().min(1).optional(),
    completedStepIds: zod_1.z.array(zod_1.z.string().min(1)).default([]),
    executedSteps: zod_1.z.array(exports.WorkflowExecutedStepSchema).default([]),
    decisionTrace: zod_1.z
        .array(zod_1.z.object({
        at: zod_1.z.string().datetime(),
        message: zod_1.z.string().max(4000),
    }))
        .default([]),
    lastError: zod_1.z.string().optional(),
    createdAt: zod_1.z.string().datetime(),
    updatedAt: zod_1.z.string().datetime(),
});
