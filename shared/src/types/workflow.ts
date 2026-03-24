import { z } from "zod";

export const WorkflowStepTypeSchema = z.enum([
  "updateCrm",
  "sendEmail",
  "sendSms",
]);

export type WorkflowStepType = z.infer<typeof WorkflowStepTypeSchema>;

export const WorkflowStepDefinitionSchema = z.object({
  id: z.string().min(1),
  type: WorkflowStepTypeSchema,
  whenExpression: z.string().min(1).optional(),
  params: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
});

export type WorkflowStepDefinition = z.infer<typeof WorkflowStepDefinitionSchema>;

export const WorkflowDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.string().min(1),
  entryStepId: z.string().min(1),
  steps: z.array(WorkflowStepDefinitionSchema).min(1),
});

export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;

// "AI dynamic decision-making" produces an ActionPlan (whitelisted steps + param overrides).
export const ActionPlanStepSchema = z.object({
  stepId: z.string().min(1),
  paramsOverride: z
    .record(z.union([z.string(), z.number(), z.boolean(), z.null()]))
    .optional(),
});

export const ActionPlanSchema = z.object({
  id: z.string().min(1),
  selectedSteps: z.array(ActionPlanStepSchema).min(1).max(3),
  trace: z
    .array(
      z.object({
        at: z.string().datetime(),
        message: z.string().max(4000),
      })
    )
    .optional(),
});

export type ActionPlan = z.infer<typeof ActionPlanSchema>;

export const WorkflowRunStatusSchema = z.enum(["running", "completed", "failed"]);
export type WorkflowRunStatus = z.infer<typeof WorkflowRunStatusSchema>;

export const WorkflowExecutedStepSchema = z.object({
  stepId: z.string().min(1),
  type: WorkflowStepTypeSchema,
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime().optional(),
  input: z.any().optional(),
  output: z.any().optional(),
  error: z
    .object({
      name: z.string().min(1),
      message: z.string().min(1),
      stack: z.string().optional(),
    })
    .optional(),
});

export const WorkflowRunSchema = z.object({
  id: z.string().min(1),
  workflowId: z.string().min(1),
  leadId: z.string().min(1),
  eventId: z.string().min(1),
  status: WorkflowRunStatusSchema,
  entryStepId: z.string().min(1),
  currentStepId: z.string().min(1).optional(),
  completedStepIds: z.array(z.string().min(1)).default([]),
  executedSteps: z.array(WorkflowExecutedStepSchema).default([]),
  decisionTrace: z
    .array(
      z.object({
        at: z.string().datetime(),
        message: z.string().max(4000),
      })
    )
    .default([]),
  lastError: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type WorkflowRun = z.infer<typeof WorkflowRunSchema>;

