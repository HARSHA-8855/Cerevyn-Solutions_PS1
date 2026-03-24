"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowRepository = void 0;
const prisma_1 = require("../../db/prisma");
exports.workflowRepository = {
    create(data) {
        return prisma_1.prisma.workflow.create({ data });
    },
    findAll(params) {
        const page = params?.page && params.page > 0 ? params.page : 1;
        const pageSize = params?.pageSize && params.pageSize > 0 ? params.pageSize : 20;
        const skip = (page - 1) * pageSize;
        const search = params?.search?.trim();
        return prisma_1.prisma.workflow.findMany({
            where: {
                isActive: params?.active === undefined
                    ? undefined
                    : params.active === "true"
                        ? true
                        : params.active === "false"
                            ? false
                            : undefined,
                OR: search
                    ? [{ name: { contains: search } }, { triggerEvent: { contains: search } }]
                    : undefined,
            },
            orderBy: [{ name: "asc" }, { version: "desc" }],
            take: pageSize,
            skip,
        });
    },
    countAll(params) {
        const search = params?.search?.trim();
        return prisma_1.prisma.workflow.count({
            where: {
                isActive: params?.active === undefined
                    ? undefined
                    : params.active === "true"
                        ? true
                        : params.active === "false"
                            ? false
                            : undefined,
                OR: search
                    ? [{ name: { contains: search } }, { triggerEvent: { contains: search } }]
                    : undefined,
            },
        });
    },
    findById(id) {
        return prisma_1.prisma.workflow.findUnique({ where: { id } });
    },
    async createVersionFromWorkflow(workflowId) {
        const existing = await prisma_1.prisma.workflow.findUnique({ where: { id: workflowId } });
        if (!existing)
            return null;
        const latest = await prisma_1.prisma.workflow.findFirst({
            where: { name: existing.name },
            orderBy: { version: "desc" },
        });
        const newVersion = (latest?.version ?? existing.version) + 1;
        return prisma_1.prisma.workflow.create({
            data: {
                name: existing.name,
                triggerEvent: existing.triggerEvent,
                isActive: false,
                version: newVersion,
                definition: existing.definition,
            },
        });
    },
    async publishWorkflow(workflowId) {
        const existing = await prisma_1.prisma.workflow.findUnique({ where: { id: workflowId } });
        if (!existing)
            return null;
        await prisma_1.prisma.workflow.updateMany({
            where: { name: existing.name, triggerEvent: existing.triggerEvent },
            data: { isActive: false },
        });
        return prisma_1.prisma.workflow.update({
            where: { id: workflowId },
            data: { isActive: true },
        });
    },
    findByTriggerEvent(triggerEvent) {
        return prisma_1.prisma.workflow.findMany({
            where: { triggerEvent, isActive: true },
            orderBy: [{ version: "desc" }, { createdAt: "desc" }],
        });
    },
    createExecution(payload) {
        return prisma_1.prisma.workflowExecution.create({
            data: {
                workflowId: payload.workflowId,
                leadId: payload.leadId,
                triggerEvent: payload.triggerEvent,
                status: "running",
            },
        });
    },
    attachExecutionDecision(executionId, payload) {
        return prisma_1.prisma.workflowExecution.update({
            where: { id: executionId },
            data: {
                decisionScore: payload.decisionScore,
                decisionSegment: payload.decisionSegment,
            },
        });
    },
    markExecutionCompleted(executionId) {
        return prisma_1.prisma.workflowExecution.update({
            where: { id: executionId },
            data: { status: "completed", finishedAt: new Date() },
        });
    },
    markExecutionFailed(executionId, errorMessage) {
        return prisma_1.prisma.workflowExecution.update({
            where: { id: executionId },
            data: { status: "failed", finishedAt: new Date(), errorMessage },
        });
    },
    logAction(payload) {
        return prisma_1.prisma.actionLog.create({
            data: {
                executionId: payload.executionId,
                stepId: payload.stepId,
                actionType: payload.actionType,
                status: payload.status,
                attempt: payload.attempt ?? 1,
                maxAttempts: payload.maxAttempts ?? 1,
                payload: payload.payload,
                provider: payload.provider,
                providerRef: payload.providerRef,
                errorMessage: payload.errorMessage,
            },
        });
    },
    listExecutionsByLeadId(leadId) {
        return prisma_1.prisma.workflowExecution.findMany({
            where: { leadId },
            include: { actions: true, workflow: true },
            orderBy: { startedAt: "desc" },
        });
    },
    listExecutions(params) {
        const page = params?.page && params.page > 0 ? params.page : 1;
        const limit = params?.limit && params.limit > 0 ? params.limit : 50;
        const skip = (page - 1) * limit;
        return prisma_1.prisma.workflowExecution.findMany({
            where: {
                status: params?.status || undefined,
                decisionSegment: params?.segment || undefined,
                workflowId: params?.workflowId || undefined,
            },
            include: { actions: true, workflow: true, lead: true },
            orderBy: { startedAt: "desc" },
            take: limit,
            skip,
        });
    },
    countExecutions(params) {
        return prisma_1.prisma.workflowExecution.count({
            where: {
                status: params?.status || undefined,
                decisionSegment: params?.segment || undefined,
                workflowId: params?.workflowId || undefined,
            },
        });
    },
    getExecutionById(executionId) {
        return prisma_1.prisma.workflowExecution.findUnique({
            where: { id: executionId },
            include: { actions: true, workflow: true, lead: true },
        });
    },
};
