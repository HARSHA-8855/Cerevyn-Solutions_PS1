"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowModule = void 0;
const common_1 = require("@nestjs/common");
const workflowEngine_1 = require("./engine/workflowEngine");
const conditionEvaluator_1 = require("./conditions/conditionEvaluator");
const stepRegistry_1 = require("./steps/stepRegistry");
const workflowRunner_1 = require("./engine/workflowRunner");
const mockCrmClient_1 = require("../integrations/crm/mockCrmClient");
const mockMessagingClient_1 = require("../integrations/messaging/mockMessagingClient");
const updateCrmStep_1 = require("./steps/stepHandlers/updateCrmStep");
const sendEmailStep_1 = require("./steps/stepHandlers/sendEmailStep");
const sendSmsStep_1 = require("./steps/stepHandlers/sendSmsStep");
const workflowStepHandlersBootstrap_1 = require("./workflowStepHandlersBootstrap");
const llmDecider_1 = require("./decisioning/llmDecider");
let WorkflowModule = class WorkflowModule {
};
exports.WorkflowModule = WorkflowModule;
exports.WorkflowModule = WorkflowModule = __decorate([
    (0, common_1.Module)({
        providers: [
            workflowEngine_1.WorkflowDefinitionLoader,
            conditionEvaluator_1.ConditionEvaluator,
            stepRegistry_1.StepRegistry,
            workflowRunner_1.WorkflowRunner,
            llmDecider_1.LlmDecider,
            mockCrmClient_1.MockCRMClient,
            mockMessagingClient_1.MockMessagingClient,
            { provide: "CRM_CLIENT", useExisting: mockCrmClient_1.MockCRMClient },
            { provide: "MESSAGING_CLIENT", useExisting: mockMessagingClient_1.MockMessagingClient },
            updateCrmStep_1.UpdateCrmStep,
            sendEmailStep_1.SendEmailStep,
            sendSmsStep_1.SendSmsStep,
            workflowStepHandlersBootstrap_1.WorkflowStepHandlersBootstrap,
        ],
        exports: [workflowRunner_1.WorkflowRunner, stepRegistry_1.StepRegistry, conditionEvaluator_1.ConditionEvaluator, workflowEngine_1.WorkflowDefinitionLoader],
    })
], WorkflowModule);
