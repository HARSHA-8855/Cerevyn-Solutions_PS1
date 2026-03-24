import { z } from "zod";
export declare const WorkflowStepTypeSchema: z.ZodEnum<["updateCrm", "sendEmail", "sendSms"]>;
export type WorkflowStepType = z.infer<typeof WorkflowStepTypeSchema>;
export declare const WorkflowStepDefinitionSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["updateCrm", "sendEmail", "sendSms"]>;
    whenExpression: z.ZodOptional<z.ZodString>;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "updateCrm" | "sendEmail" | "sendSms";
    params?: Record<string, string | number | boolean | null> | undefined;
    whenExpression?: string | undefined;
}, {
    id: string;
    type: "updateCrm" | "sendEmail" | "sendSms";
    params?: Record<string, string | number | boolean | null> | undefined;
    whenExpression?: string | undefined;
}>;
export type WorkflowStepDefinition = z.infer<typeof WorkflowStepDefinitionSchema>;
export declare const WorkflowDefinitionSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    version: z.ZodString;
    entryStepId: z.ZodString;
    steps: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["updateCrm", "sendEmail", "sendSms"]>;
        whenExpression: z.ZodOptional<z.ZodString>;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        type: "updateCrm" | "sendEmail" | "sendSms";
        params?: Record<string, string | number | boolean | null> | undefined;
        whenExpression?: string | undefined;
    }, {
        id: string;
        type: "updateCrm" | "sendEmail" | "sendSms";
        params?: Record<string, string | number | boolean | null> | undefined;
        whenExpression?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    version: string;
    entryStepId: string;
    steps: {
        id: string;
        type: "updateCrm" | "sendEmail" | "sendSms";
        params?: Record<string, string | number | boolean | null> | undefined;
        whenExpression?: string | undefined;
    }[];
}, {
    id: string;
    name: string;
    version: string;
    entryStepId: string;
    steps: {
        id: string;
        type: "updateCrm" | "sendEmail" | "sendSms";
        params?: Record<string, string | number | boolean | null> | undefined;
        whenExpression?: string | undefined;
    }[];
}>;
export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;
export declare const ActionPlanStepSchema: z.ZodObject<{
    stepId: z.ZodString;
    paramsOverride: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
}, "strip", z.ZodTypeAny, {
    stepId: string;
    paramsOverride?: Record<string, string | number | boolean | null> | undefined;
}, {
    stepId: string;
    paramsOverride?: Record<string, string | number | boolean | null> | undefined;
}>;
export declare const ActionPlanSchema: z.ZodObject<{
    id: z.ZodString;
    selectedSteps: z.ZodArray<z.ZodObject<{
        stepId: z.ZodString;
        paramsOverride: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
    }, "strip", z.ZodTypeAny, {
        stepId: string;
        paramsOverride?: Record<string, string | number | boolean | null> | undefined;
    }, {
        stepId: string;
        paramsOverride?: Record<string, string | number | boolean | null> | undefined;
    }>, "many">;
    trace: z.ZodOptional<z.ZodArray<z.ZodObject<{
        at: z.ZodString;
        message: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        message: string;
        at: string;
    }, {
        message: string;
        at: string;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    selectedSteps: {
        stepId: string;
        paramsOverride?: Record<string, string | number | boolean | null> | undefined;
    }[];
    trace?: {
        message: string;
        at: string;
    }[] | undefined;
}, {
    id: string;
    selectedSteps: {
        stepId: string;
        paramsOverride?: Record<string, string | number | boolean | null> | undefined;
    }[];
    trace?: {
        message: string;
        at: string;
    }[] | undefined;
}>;
export type ActionPlan = z.infer<typeof ActionPlanSchema>;
export declare const WorkflowRunStatusSchema: z.ZodEnum<["running", "completed", "failed"]>;
export type WorkflowRunStatus = z.infer<typeof WorkflowRunStatusSchema>;
export declare const WorkflowExecutedStepSchema: z.ZodObject<{
    stepId: z.ZodString;
    type: z.ZodEnum<["updateCrm", "sendEmail", "sendSms"]>;
    startedAt: z.ZodString;
    finishedAt: z.ZodOptional<z.ZodString>;
    input: z.ZodOptional<z.ZodAny>;
    output: z.ZodOptional<z.ZodAny>;
    error: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        message: z.ZodString;
        stack: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        message: string;
        stack?: string | undefined;
    }, {
        name: string;
        message: string;
        stack?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    type: "updateCrm" | "sendEmail" | "sendSms";
    stepId: string;
    startedAt: string;
    finishedAt?: string | undefined;
    input?: any;
    output?: any;
    error?: {
        name: string;
        message: string;
        stack?: string | undefined;
    } | undefined;
}, {
    type: "updateCrm" | "sendEmail" | "sendSms";
    stepId: string;
    startedAt: string;
    finishedAt?: string | undefined;
    input?: any;
    output?: any;
    error?: {
        name: string;
        message: string;
        stack?: string | undefined;
    } | undefined;
}>;
export declare const WorkflowRunSchema: z.ZodObject<{
    id: z.ZodString;
    workflowId: z.ZodString;
    leadId: z.ZodString;
    eventId: z.ZodString;
    status: z.ZodEnum<["running", "completed", "failed"]>;
    entryStepId: z.ZodString;
    currentStepId: z.ZodOptional<z.ZodString>;
    completedStepIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    executedSteps: z.ZodDefault<z.ZodArray<z.ZodObject<{
        stepId: z.ZodString;
        type: z.ZodEnum<["updateCrm", "sendEmail", "sendSms"]>;
        startedAt: z.ZodString;
        finishedAt: z.ZodOptional<z.ZodString>;
        input: z.ZodOptional<z.ZodAny>;
        output: z.ZodOptional<z.ZodAny>;
        error: z.ZodOptional<z.ZodObject<{
            name: z.ZodString;
            message: z.ZodString;
            stack: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            message: string;
            stack?: string | undefined;
        }, {
            name: string;
            message: string;
            stack?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        type: "updateCrm" | "sendEmail" | "sendSms";
        stepId: string;
        startedAt: string;
        finishedAt?: string | undefined;
        input?: any;
        output?: any;
        error?: {
            name: string;
            message: string;
            stack?: string | undefined;
        } | undefined;
    }, {
        type: "updateCrm" | "sendEmail" | "sendSms";
        stepId: string;
        startedAt: string;
        finishedAt?: string | undefined;
        input?: any;
        output?: any;
        error?: {
            name: string;
            message: string;
            stack?: string | undefined;
        } | undefined;
    }>, "many">>;
    decisionTrace: z.ZodDefault<z.ZodArray<z.ZodObject<{
        at: z.ZodString;
        message: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        message: string;
        at: string;
    }, {
        message: string;
        at: string;
    }>, "many">>;
    lastError: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    status: "running" | "completed" | "failed";
    createdAt: string;
    updatedAt: string;
    leadId: string;
    entryStepId: string;
    workflowId: string;
    eventId: string;
    completedStepIds: string[];
    executedSteps: {
        type: "updateCrm" | "sendEmail" | "sendSms";
        stepId: string;
        startedAt: string;
        finishedAt?: string | undefined;
        input?: any;
        output?: any;
        error?: {
            name: string;
            message: string;
            stack?: string | undefined;
        } | undefined;
    }[];
    decisionTrace: {
        message: string;
        at: string;
    }[];
    currentStepId?: string | undefined;
    lastError?: string | undefined;
}, {
    id: string;
    status: "running" | "completed" | "failed";
    createdAt: string;
    updatedAt: string;
    leadId: string;
    entryStepId: string;
    workflowId: string;
    eventId: string;
    currentStepId?: string | undefined;
    completedStepIds?: string[] | undefined;
    executedSteps?: {
        type: "updateCrm" | "sendEmail" | "sendSms";
        stepId: string;
        startedAt: string;
        finishedAt?: string | undefined;
        input?: any;
        output?: any;
        error?: {
            name: string;
            message: string;
            stack?: string | undefined;
        } | undefined;
    }[] | undefined;
    decisionTrace?: {
        message: string;
        at: string;
    }[] | undefined;
    lastError?: string | undefined;
}>;
export type WorkflowRun = z.infer<typeof WorkflowRunSchema>;
