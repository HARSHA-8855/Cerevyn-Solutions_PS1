import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import {
  ActionPlan,
  Lead,
  LeadEvent,
  WorkflowDefinition,
  WorkflowExecutedStepSchema,
  WorkflowRun,
  WorkflowRunSchema,
} from "@iw/shared";
import { ConditionEvaluator } from "../conditions/conditionEvaluator";
import { StepRegistry } from "../steps/stepRegistry";

type WorkflowRunInput = {
  workflow: WorkflowDefinition;
  lead: Lead;
  event: LeadEvent;
  actionPlan?: ActionPlan;
};

@Injectable()
export class WorkflowRunner {
  constructor(
    private readonly conditionEvaluator: ConditionEvaluator,
    private readonly stepRegistry: StepRegistry,
  ) {}

  async run(input: WorkflowRunInput): Promise<WorkflowRun> {
    const { workflow, lead, event, actionPlan } = input;
    const now = () => new Date().toISOString();

    const runBase: WorkflowRun = {
      id: randomUUID(),
      workflowId: workflow.id,
      leadId: lead.id,
      eventId: event.id,
      status: "running",
      entryStepId: workflow.entryStepId,
      currentStepId: workflow.entryStepId,
      completedStepIds: [] as string[],
      executedSteps: [] as any,
      decisionTrace: (actionPlan?.trace ?? []) as any,
      lastError: undefined,
      createdAt: now(),
      updatedAt: now(),
    };

    const allowedStepIds = new Set(workflow.steps.map((s) => s.id));

    // v1: either run LLM-selected step ids, or fall back to a single entry step attempt.
    const orderedStepIds: string[] =
      actionPlan && actionPlan.selectedSteps.length > 0
        ? actionPlan.selectedSteps.map((s) => s.stepId)
        : [workflow.entryStepId];

    for (const stepId of orderedStepIds) {
      if (!allowedStepIds.has(stepId)) {
        // Guardrail: never execute steps outside the workflow.
        throw new Error(`ActionPlan tried to execute unknown stepId: ${stepId}`);
      }
    }

    const stepById = new Map(workflow.steps.map((s) => [s.id, s]));

    try {
      for (const stepId of orderedStepIds) {
        const stepDef = stepById.get(stepId);
        if (!stepDef) continue;

        runBase.currentStepId = stepId;

        // Evaluate optional whenExpression.
        const passesWhen = stepDef.whenExpression
          ? this.conditionEvaluator.evaluate(stepDef.whenExpression, { lead, event })
          : true;

        if (!passesWhen) {
          runBase.executedSteps.push(
            WorkflowExecutedStepSchema.parse({
              stepId: stepDef.id,
              type: stepDef.type,
              startedAt: now(),
              finishedAt: now(),
              input: { lead, event },
              output: { skipped: true, reason: "whenExpression=false" },
              error: undefined,
            }),
          );
          continue;
        }

        const handler = this.stepRegistry.getHandler(stepDef.type);

        const planStep = actionPlan?.selectedSteps.find((s) => s.stepId === stepId);
        const paramsOverride = planStep?.paramsOverride ?? {};
        const mergedParams = { ...(stepDef.params ?? {}), ...paramsOverride };

        const startedAt = now();
        const output = await handler.execute({
          lead,
          event,
          workflow,
          step: stepDef,
          params: mergedParams,
          run: runBase as any,
        });
        const finishedAt = now();

        runBase.executedSteps.push(
          WorkflowExecutedStepSchema.parse({
            stepId: stepDef.id,
            type: stepDef.type,
            startedAt,
            finishedAt,
            input: { lead, event, params: mergedParams },
            output,
          }),
        );
        runBase.completedStepIds.push(stepDef.id);
        runBase.updatedAt = finishedAt;
      }

      runBase.status = "completed";
      runBase.updatedAt = now();
      return WorkflowRunSchema.parse(runBase);
    } catch (err: any) {
      runBase.status = "failed";
      runBase.lastError = err?.message ?? String(err);
      runBase.updatedAt = now();
      return WorkflowRunSchema.parse(runBase);
    }
  }
}

