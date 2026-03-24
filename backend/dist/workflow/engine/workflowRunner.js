"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowRunner = void 0;
const node_crypto_1 = require("node:crypto");
const common_1 = require("@nestjs/common");
const shared_1 = require("@iw/shared");
const conditionEvaluator_1 = require("../conditions/conditionEvaluator");
const stepRegistry_1 = require("../steps/stepRegistry");
let WorkflowRunner = class WorkflowRunner {
    conditionEvaluator;
    stepRegistry;
    constructor(conditionEvaluator, stepRegistry) {
        this.conditionEvaluator = conditionEvaluator;
        this.stepRegistry = stepRegistry;
    }
    async run(input) {
        const { workflow, lead, event, actionPlan } = input;
        const now = () => new Date().toISOString();
        const runBase = {
            id: (0, node_crypto_1.randomUUID)(),
            workflowId: workflow.id,
            leadId: lead.id,
            eventId: event.id,
            status: "running",
            entryStepId: workflow.entryStepId,
            currentStepId: workflow.entryStepId,
            completedStepIds: [],
            executedSteps: [],
            decisionTrace: (actionPlan?.trace ?? []),
            lastError: undefined,
            createdAt: now(),
            updatedAt: now(),
        };
        const allowedStepIds = new Set(workflow.steps.map((s) => s.id));
        // v1: either run LLM-selected step ids, or fall back to a single entry step attempt.
        const orderedStepIds = actionPlan && actionPlan.selectedSteps.length > 0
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
                if (!stepDef)
                    continue;
                runBase.currentStepId = stepId;
                // Evaluate optional whenExpression.
                const passesWhen = stepDef.whenExpression
                    ? this.conditionEvaluator.evaluate(stepDef.whenExpression, { lead, event })
                    : true;
                if (!passesWhen) {
                    runBase.executedSteps.push(shared_1.WorkflowExecutedStepSchema.parse({
                        stepId: stepDef.id,
                        type: stepDef.type,
                        startedAt: now(),
                        finishedAt: now(),
                        input: { lead, event },
                        output: { skipped: true, reason: "whenExpression=false" },
                        error: undefined,
                    }));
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
                    run: runBase,
                });
                const finishedAt = now();
                runBase.executedSteps.push(shared_1.WorkflowExecutedStepSchema.parse({
                    stepId: stepDef.id,
                    type: stepDef.type,
                    startedAt,
                    finishedAt,
                    input: { lead, event, params: mergedParams },
                    output,
                }));
                runBase.completedStepIds.push(stepDef.id);
                runBase.updatedAt = finishedAt;
            }
            runBase.status = "completed";
            runBase.updatedAt = now();
            return shared_1.WorkflowRunSchema.parse(runBase);
        }
        catch (err) {
            runBase.status = "failed";
            runBase.lastError = err?.message ?? String(err);
            runBase.updatedAt = now();
            return shared_1.WorkflowRunSchema.parse(runBase);
        }
    }
};
exports.WorkflowRunner = WorkflowRunner;
exports.WorkflowRunner = WorkflowRunner = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [conditionEvaluator_1.ConditionEvaluator,
        stepRegistry_1.StepRegistry])
], WorkflowRunner);
