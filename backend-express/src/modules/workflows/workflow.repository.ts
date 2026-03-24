import { prisma } from "../../db/prisma";
import { CreateWorkflowInput } from "./workflow.schema";

export const workflowRepository = {
  create(data: CreateWorkflowInput) {
    return prisma.workflow.create({ data });
  },

  findAll(params?: { search?: string; active?: string; page?: number; pageSize?: number }) {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const pageSize = params?.pageSize && params.pageSize > 0 ? params.pageSize : 20;
    const skip = (page - 1) * pageSize;
    const search = params?.search?.trim();

    return prisma.workflow.findMany({
      where: {
        isActive:
          params?.active === undefined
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

  countAll(params?: { search?: string; active?: string }) {
    const search = params?.search?.trim();
    return prisma.workflow.count({
      where: {
        isActive:
          params?.active === undefined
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

  findById(id: string) {
    return prisma.workflow.findUnique({ where: { id } });
  },

  async createVersionFromWorkflow(workflowId: string) {
    const existing = await prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!existing) return null;

    const latest = await prisma.workflow.findFirst({
      where: { name: existing.name },
      orderBy: { version: "desc" },
    });

    const newVersion = (latest?.version ?? existing.version) + 1;
    return prisma.workflow.create({
      data: {
        name: existing.name,
        triggerEvent: existing.triggerEvent,
        isActive: false,
        version: newVersion,
        definition: existing.definition as any,
      },
    });
  },

  async publishWorkflow(workflowId: string) {
    const existing = await prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!existing) return null;

    await prisma.workflow.updateMany({
      where: { name: existing.name, triggerEvent: existing.triggerEvent },
      data: { isActive: false },
    });

    return prisma.workflow.update({
      where: { id: workflowId },
      data: { isActive: true },
    });
  },

  findByTriggerEvent(triggerEvent: string) {
    return prisma.workflow.findMany({
      where: { triggerEvent, isActive: true },
      orderBy: [{ version: "desc" }, { createdAt: "desc" }],
    });
  },

  createExecution(payload: { workflowId: string; leadId: string; triggerEvent: string }) {
    return prisma.workflowExecution.create({
      data: {
        workflowId: payload.workflowId,
        leadId: payload.leadId,
        triggerEvent: payload.triggerEvent,
        status: "running",
      },
    });
  },

  attachExecutionDecision(
    executionId: string,
    payload: { decisionScore: number; decisionSegment: string },
  ) {
    return prisma.workflowExecution.update({
      where: { id: executionId },
      data: {
        decisionScore: payload.decisionScore,
        decisionSegment: payload.decisionSegment,
      },
    });
  },

  markExecutionCompleted(executionId: string) {
    return prisma.workflowExecution.update({
      where: { id: executionId },
      data: { status: "completed", finishedAt: new Date() },
    });
  },

  markExecutionFailed(executionId: string, errorMessage: string) {
    return prisma.workflowExecution.update({
      where: { id: executionId },
      data: { status: "failed", finishedAt: new Date(), errorMessage },
    });
  },

  logAction(payload: {
    executionId: string;
    stepId: string;
    actionType: string;
    status: string;
    attempt?: number;
    maxAttempts?: number;
    payload: unknown;
    provider?: string;
    providerRef?: string;
    errorMessage?: string;
  }) {
    return prisma.actionLog.create({
      data: {
        executionId: payload.executionId,
        stepId: payload.stepId,
        actionType: payload.actionType,
        status: payload.status,
        attempt: payload.attempt ?? 1,
        maxAttempts: payload.maxAttempts ?? 1,
        payload: payload.payload as any,
        provider: payload.provider,
        providerRef: payload.providerRef,
        errorMessage: payload.errorMessage,
      },
    });
  },

  listExecutionsByLeadId(leadId: string) {
    return prisma.workflowExecution.findMany({
      where: { leadId },
      include: { actions: true, workflow: true },
      orderBy: { startedAt: "desc" },
    });
  },

  listExecutions(params?: {
    limit?: number;
    page?: number;
    status?: string;
    segment?: string;
    workflowId?: string;
  }) {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const limit = params?.limit && params.limit > 0 ? params.limit : 50;
    const skip = (page - 1) * limit;
    return prisma.workflowExecution.findMany({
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

  countExecutions(params?: { status?: string; segment?: string; workflowId?: string }) {
    return prisma.workflowExecution.count({
      where: {
        status: params?.status || undefined,
        decisionSegment: params?.segment || undefined,
        workflowId: params?.workflowId || undefined,
      },
    });
  },

  getExecutionById(executionId: string) {
    return prisma.workflowExecution.findUnique({
      where: { id: executionId },
      include: { actions: true, workflow: true, lead: true },
    });
  },
};

