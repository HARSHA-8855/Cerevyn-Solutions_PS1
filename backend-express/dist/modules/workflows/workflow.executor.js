"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowExecutor = void 0;
const workflow_schema_1 = require("./workflow.schema");
const workflow_repository_1 = require("./workflow.repository");
const workflow_utils_1 = require("./workflow.utils");
const sendgridEmail_action_1 = require("./actions/sendgridEmail.action");
const workflow_decision_1 = require("./workflow.decision");
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function shouldRunStep(step, context) {
    if (step.conditions && step.conditions.expressions.length > 0) {
        const results = await Promise.all(step.conditions.expressions.map((expr) => (0, workflow_utils_1.evaluateCondition)(expr, context)));
        return step.conditions.operator === "all" ? results.every(Boolean) : results.some(Boolean);
    }
    if (step.condition)
        return (0, workflow_utils_1.evaluateCondition)(step.condition, context);
    return true;
}
async function executeStep(step, context) {
    const params = (0, workflow_utils_1.renderParams)(step.params ?? {}, context);
    if (step.type === "send_email") {
        const to = String(params.to ?? "");
        const subject = String(params.subject ?? "");
        const body = String(params.body ?? "");
        const result = await (0, sendgridEmail_action_1.sendEmailViaSendGrid)({ to, subject, body });
        return { ...result, output: { to, subject } };
    }
    throw new Error(`Unsupported step type: ${step.type}`);
}
async function runSingleWorkflowExecution(workflow, input) {
    const definition = workflow_schema_1.workflowDefinitionSchema.parse(workflow.definition);
    const execution = await workflow_repository_1.workflowRepository.createExecution({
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
    const leadDecision = await (0, workflow_decision_1.computeLeadDecision)(definition, {
        lead: input.lead,
        event: { type: input.event, metadata: input.metadata ?? {} },
    });
    context.decision = leadDecision;
    await workflow_repository_1.workflowRepository.attachExecutionDecision(execution.id, {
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
                await workflow_repository_1.workflowRepository.logAction({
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
            let lastError;
            let completed = false;
            while (attempt < retryConfig.maxAttempts && !completed) {
                attempt += 1;
                try {
                    const result = await executeStep(step, context);
                    await workflow_repository_1.workflowRepository.logAction({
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
                }
                catch (stepError) {
                    lastError = stepError;
                    const message = stepError instanceof Error ? stepError.message : String(stepError);
                    const hasRemainingAttempt = attempt < retryConfig.maxAttempts;
                    await workflow_repository_1.workflowRepository.logAction({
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
                const mustStop = retryConfig.onFailure === "stop" ||
                    (retryConfig.onFailure !== "continue" && definition.settings.stopOnFailure);
                if (mustStop)
                    throw lastError ?? new Error("Step failed after max retries");
            }
        }
        await workflow_repository_1.workflowRepository.markExecutionCompleted(execution.id);
        return execution.id;
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        await workflow_repository_1.workflowRepository.markExecutionFailed(execution.id, message);
        return execution.id;
    }
}
exports.workflowExecutor = {
    async handleEvent(input) {
        const workflows = await workflow_repository_1.workflowRepository.findByTriggerEvent(input.event);
        if (workflows.length === 0) {
            return { executions: [] };
        }
        const executionIds = [];
        for (const workflow of workflows) {
            const executionId = await runSingleWorkflowExecution({ id: workflow.id, definition: workflow.definition }, input);
            executionIds.push(executionId);
        }
        return { executions: executionIds };
    },
};
