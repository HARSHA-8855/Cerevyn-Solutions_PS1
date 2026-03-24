import { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";

export const workflowEventsRepository = {
  async createIfNotExists(payload: {
    idempotencyKey: string;
    eventType: string;
    leadId: string;
    data: unknown;
    maxAttempts?: number;
  }) {
    try {
      const event = await prisma.workflowEvent.create({
        data: {
          idempotencyKey: payload.idempotencyKey,
          eventType: payload.eventType,
          leadId: payload.leadId,
          payload: payload.data as Prisma.InputJsonValue,
          status: "queued",
          maxAttempts: payload.maxAttempts ?? 3,
        },
      });
      return { event, deduplicated: false };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes("Unique constraint failed") || message.includes("idempotencyKey")) {
        const existing = await prisma.workflowEvent.findUnique({
          where: { idempotencyKey: payload.idempotencyKey },
        });
        return { event: existing, deduplicated: true };
      }
      throw error;
    }
  },

  markQueued(eventId: string, queueJobId?: string) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: { status: "queued", queueJobId: queueJobId ?? null },
    });
  },

  markProcessing(eventId: string, attempts: number) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: { status: "processing", attempts, lastError: null },
    });
  },

  markCompleted(eventId: string) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: { status: "completed", processedAt: new Date(), lastError: null },
    });
  },

  markRetry(eventId: string, errorMessage: string, attempts: number) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: { status: "retrying", lastError: errorMessage, attempts },
    });
  },

  markDeadLetter(eventId: string, errorMessage: string, attempts: number) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: {
        status: "dead_letter",
        lastError: errorMessage,
        attempts,
        processedAt: new Date(),
      },
    });
  },

  async findById(eventId: string) {
    return prisma.workflowEvent.findUnique({ where: { id: eventId } });
  },

  resetForRequeue(eventId: string) {
    return prisma.workflowEvent.update({
      where: { id: eventId },
      data: {
        status: "queued",
        attempts: 0,
        lastError: null,
        processedAt: null,
      },
    });
  },
};

