import { workflowDefinitionSchema, WorkflowDefinition, WorkflowStep } from "./workflow.schema";
import { workflowRepository } from "./workflow.repository";
import { evaluateCondition, renderParams } from "./workflow.utils";
import { sendEmailViaSendGrid } from "./actions/sendgridEmail.action";
import { sendTwilioSms } from "./actions/sendTwilioSms.action";
import { updateCrmLead } from "./actions/updateCrm.action";
import { computeLeadDecision } from "./workflow.decision";

export type WorkflowTriggerEvent = "new_lead" | "status_changed";

type ExecuteTriggerInput = {
  event: WorkflowTriggerEvent;
  lead: {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
  };
  metadata?: Record<string, unknown>;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function shouldRunStep(step: WorkflowStep, context: Record<string, unknown>): Promise<boolean> {
  if (step.conditions && step.conditions.expressions.length > 0) {
    const results = await Promise.all(
      step.conditions.expressions.map((expr) => evaluateCondition(expr, context)),
    );
    return step.conditions.operator === "all" ? results.every(Boolean) : results.some(Boolean);
  }
  if (step.condition) return evaluateCondition(step.condition, context);
  return true;
}

async function executeStep(
  step: WorkflowStep,
  context: Record<string, unknown>,
): Promise<{ provider?: string; providerRef?: string; output?: unknown }> {
  const params = renderParams(step.params ?? {}, context);

  if (step.type === "send_email") {
    const to = String(params.to ?? "");
    const subject = String(params.subject ?? "");
    const body = String(params.body ?? "");
    const result = await sendEmailViaSendGrid({ to, subject, body });
    return { ...result, output: { to, subject } };
  }

  if (step.type === "send_sms") {
    const to = String(params.to ?? "");
    const message = String(params.message ?? "");
    const result = await sendTwilioSms({ to, message });
    return { ...result, output: { to, message } };
  }

  if (step.type === "update_crm") {
    const leadId = String(params.leadId ?? context.lead?.["id" as keyof typeof context.lead] ?? "");
    if (!leadId) throw new Error("Missing leadId for update_crm");
    const result = await updateCrmLead({ leadId, status: params.status, interestLevel: params.interestLevel });
    return { ...result, output: { leadId, status: params.status } };
  }

  if (step.type === "slack_message") {
    const channel = String(params.channel ?? "");
    const text = String(params.text ?? "");
    console.log(`[Slack Mock] Posted to ${channel}: ${text}`);
    return { provider: "slack", providerRef: `ts-${Date.now()}`, output: { channel, text } };
  }

  throw new Error(`Unsupported step type: ${step.type}`);
}

async function runSingleWorkflowExecution(
  workflow: { id: string; definition: unknown },
  input: ExecuteTriggerInput,
) {
  const definition: WorkflowDefinition = workflowDefinitionSchema.parse(workflow.definition);
  const execution = await workflowRepository.createExecution({
    workflowId: workflow.id,
    leadId: input.lead.id,
    triggerEvent: input.event,
  });

  const context = {
    lead: input.lead,
    event: {
      type: input.event,
      metadata: input.metadata ?? {},
    },
    decision: {
      score: 0,
      segment: "warm",
    },
  };

  const leadDecision = await computeLeadDecision(definition, {
    lead: input.lead,
    event: { type: input.event, metadata: input.metadata ?? {} },
  });
  context.decision = leadDecision;
  await workflowRepository.attachExecutionDecision(execution.id, {
    decisionScore: leadDecision.score,
    decisionSegment: leadDecision.segment,
  });

  try {
    for (const step of definition.steps) {
      const retryConfig = {
        maxAttempts: step.retry?.maxAttempts ?? definition.settings.defaultRetry.maxAttempts,
        backoffMs: step.retry?.backoffMs ?? definition.settings.defaultRetry.backoffMs,
        onFailure: step.retry?.onFailure ?? definition.settings.defaultRetry.onFailure,
      };

      const shouldRun = await shouldRunStep(step, context);
      if (!shouldRun) {
        await workflowRepository.logAction({
          executionId: execution.id,
          stepId: step.id,
          actionType: step.type,
          status: "skipped",
          attempt: 1,
          maxAttempts: retryConfig.maxAttempts,
          payload: {
            params: step.params,
            decision: leadDecision,
            reason: "condition_not_matched",
          },
        });
        continue;
      }

      let attempt = 0;
      let lastError: unknown;
      let completed = false;
      while (attempt < retryConfig.maxAttempts && !completed) {
        attempt += 1;
        try {
          const result = await executeStep(step, context);
          await workflowRepository.logAction({
            executionId: execution.id,
            stepId: step.id,
            actionType: step.type,
            status: "success",
            attempt,
            maxAttempts: retryConfig.maxAttempts,
            payload: {
              params: step.params,
              decision: leadDecision,
            },
            provider: result.provider,
            providerRef: result.providerRef,
          });
          completed = true;
        } catch (stepError: unknown) {
          lastError = stepError;
          const message = stepError instanceof Error ? stepError.message : String(stepError);
          const hasRemainingAttempt = attempt < retryConfig.maxAttempts;

          await workflowRepository.logAction({
            executionId: execution.id,
            stepId: step.id,
            actionType: step.type,
            status: hasRemainingAttempt ? "retrying" : "failed",
            attempt,
            maxAttempts: retryConfig.maxAttempts,
            payload: {
              params: step.params,
              decision: leadDecision,
            },
            errorMessage: message,
          });

          if (hasRemainingAttempt) {
            await sleep(retryConfig.backoffMs);
          }
        }
      }

      if (!completed) {
        const mustStop =
          retryConfig.onFailure === "stop" ||
          (retryConfig.onFailure !== "continue" && definition.settings.stopOnFailure);
        if (mustStop) throw lastError ?? new Error("Step failed after max retries");
      }
    }

    await workflowRepository.markExecutionCompleted(execution.id);
    return execution.id;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    await workflowRepository.markExecutionFailed(execution.id, message);
    return execution.id;
  }
}

export const workflowExecutor = {
  async handleEvent(input: ExecuteTriggerInput) {
    const workflows = await workflowRepository.findByTriggerEvent(input.event);
    if (workflows.length === 0) {
      return { executions: [] as string[] };
    }

    const executionIds: string[] = [];
    for (const workflow of workflows) {
      const executionId = await runSingleWorkflowExecution(
        { id: workflow.id, definition: workflow.definition },
        input,
      );
      executionIds.push(executionId);
    }

    return { executions: executionIds };
  },
};

