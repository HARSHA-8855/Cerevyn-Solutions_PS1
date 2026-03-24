import { Module } from "@nestjs/common";
import { WorkflowDefinitionLoader } from "./engine/workflowEngine";
import { ConditionEvaluator } from "./conditions/conditionEvaluator";
import { StepRegistry } from "./steps/stepRegistry";
import { WorkflowRunner } from "./engine/workflowRunner";
import { MockCRMClient } from "../integrations/crm/mockCrmClient";
import { MockMessagingClient } from "../integrations/messaging/mockMessagingClient";
import { UpdateCrmStep } from "./steps/stepHandlers/updateCrmStep";
import { SendEmailStep } from "./steps/stepHandlers/sendEmailStep";
import { SendSmsStep } from "./steps/stepHandlers/sendSmsStep";
import { WorkflowStepHandlersBootstrap } from "./workflowStepHandlersBootstrap";
import { LlmDecider } from "./decisioning/llmDecider";

@Module({
  providers: [
    WorkflowDefinitionLoader,
    ConditionEvaluator,
    StepRegistry,
    WorkflowRunner,
    LlmDecider,
    MockCRMClient,
    MockMessagingClient,
    { provide: "CRM_CLIENT", useExisting: MockCRMClient },
    { provide: "MESSAGING_CLIENT", useExisting: MockMessagingClient },
    UpdateCrmStep,
    SendEmailStep,
    SendSmsStep,
    WorkflowStepHandlersBootstrap,
  ],
  exports: [WorkflowRunner, StepRegistry, ConditionEvaluator, WorkflowDefinitionLoader, LlmDecider],
})
export class WorkflowModule {}

