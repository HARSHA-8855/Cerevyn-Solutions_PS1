import { z } from "zod";

const conditionGroupSchema = z.object({
  operator: z.enum(["all", "any"]).default("all"),
  expressions: z.array(z.string().min(1)).min(1),
});

export const workflowStepSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["send_email", "send_sms", "update_crm", "slack_message"]),
  condition: z.string().min(1).default("true").optional(),
  conditions: conditionGroupSchema.optional(),
  params: z.record(z.string(), z.any()).default({}),
  retry: z
    .object({
      maxAttempts: z.number().int().min(1).max(10).default(3),
      backoffMs: z.number().int().min(0).default(1000),
      onFailure: z.enum(["stop", "continue"]).default("stop"),
    })
    .default({
      maxAttempts: 3,
      backoffMs: 1000,
      onFailure: "stop",
    }),
});

export const workflowDefinitionSchema = z.object({
  trigger: z.object({
    event: z.enum(["new_lead", "status_changed"]),
  }),
  settings: z
    .object({
      stopOnFailure: z.boolean().default(true),
      defaultRetry: z
        .object({
          maxAttempts: z.number().int().min(1).max(10).default(3),
          backoffMs: z.number().int().min(0).default(1000),
          onFailure: z.enum(["stop", "continue"]).default("stop"),
        })
        .default({
          maxAttempts: 3,
          backoffMs: 1000,
          onFailure: "stop",
        }),
      scoring: z
        .object({
          hotThreshold: z.number().int().min(0).max(100).default(70),
          coldThreshold: z.number().int().min(0).max(100).default(40),
          rules: z
            .array(
              z.object({
                expression: z.string().min(1),
                points: z.number().int().min(-100).max(100),
              }),
            )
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
  steps: z.array(workflowStepSchema).min(1),
});

export const createWorkflowSchema = z.object({
  name: z.string().min(1),
  triggerEvent: z.enum(["new_lead", "status_changed"]),
  isActive: z.boolean().default(true),
  version: z.number().int().positive().default(1),
  definition: workflowDefinitionSchema,
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;
export type WorkflowStep = z.infer<typeof workflowStepSchema>;
export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;

