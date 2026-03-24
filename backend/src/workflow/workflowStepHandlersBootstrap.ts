import { Injectable, OnModuleInit } from "@nestjs/common";
import { StepRegistry } from "./steps/stepRegistry";
import { UpdateCrmStep } from "./steps/stepHandlers/updateCrmStep";
import { SendEmailStep } from "./steps/stepHandlers/sendEmailStep";
import { SendSmsStep } from "./steps/stepHandlers/sendSmsStep";

/**
 * Registers all step handlers into the `StepRegistry` once Nest has constructed them.
 */
@Injectable()
export class WorkflowStepHandlersBootstrap implements OnModuleInit {
  constructor(
    private readonly registry: StepRegistry,
    private readonly updateCrmStep: UpdateCrmStep,
    private readonly sendEmailStep: SendEmailStep,
    private readonly sendSmsStep: SendSmsStep,
  ) {}

  onModuleInit() {
    this.registry.register(this.updateCrmStep);
    this.registry.register(this.sendEmailStep);
    this.registry.register(this.sendSmsStep);
  }
}

