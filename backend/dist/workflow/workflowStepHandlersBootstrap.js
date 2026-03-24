"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowStepHandlersBootstrap = void 0;
/**
 * Registers all step handlers into the `StepRegistry` once Nest has constructed them.
 */
class WorkflowStepHandlersBootstrap {
    registry;
    updateCrmStep;
    sendEmailStep;
    sendSmsStep;
    constructor(registry, updateCrmStep, sendEmailStep, sendSmsStep) {
        this.registry = registry;
        this.updateCrmStep = updateCrmStep;
        this.sendEmailStep = sendEmailStep;
        this.sendSmsStep = sendSmsStep;
    }
    onModuleInit() {
        this.registry.register(this.updateCrmStep);
        this.registry.register(this.sendEmailStep);
        this.registry.register(this.sendSmsStep);
    }
}
exports.WorkflowStepHandlersBootstrap = WorkflowStepHandlersBootstrap;
