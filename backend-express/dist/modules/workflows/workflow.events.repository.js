"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowEventsRepository = void 0;
const prisma_1 = require("../../db/prisma");
exports.workflowEventsRepository = {
    async createIfNotExists(payload) {
        try {
            const event = await prisma_1.prisma.workflowEvent.create({
                data: {
                    idempotencyKey: payload.idempotencyKey,
                    eventType: payload.eventType,
                    leadId: payload.leadId,
                    payload: payload.data,
                    status: "queued",
                    maxAttempts: payload.maxAttempts ?? 3,
                },
            });
            return { event, deduplicated: false };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            if (message.includes("Unique constraint failed") || message.includes("idempotencyKey")) {
                const existing = await prisma_1.prisma.workflowEvent.findUnique({
                    where: { idempotencyKey: payload.idempotencyKey },
                });
                return { event: existing, deduplicated: true };
            }
            throw error;
        }
    },
    markQueued(eventId, queueJobId) {
        return prisma_1.prisma.workflowEvent.update({
            where: { id: eventId },
            data: { status: "queued", queueJobId: queueJobId ?? null },
        });
    },
    markProcessing(eventId, attempts) {
        return prisma_1.prisma.workflowEvent.update({
            where: { id: eventId },
            data: { status: "processing", attempts, lastError: null },
        });
    },
    markCompleted(eventId) {
        return prisma_1.prisma.workflowEvent.update({
            where: { id: eventId },
            data: { status: "completed", processedAt: new Date(), lastError: null },
        });
    },
    markRetry(eventId, errorMessage, attempts) {
        return prisma_1.prisma.workflowEvent.update({
            where: { id: eventId },
            data: { status: "retrying", lastError: errorMessage, attempts },
        });
    },
    markDeadLetter(eventId, errorMessage, attempts) {
        return prisma_1.prisma.workflowEvent.update({
            where: { id: eventId },
            data: {
                status: "dead_letter",
                lastError: errorMessage,
                attempts,
                processedAt: new Date(),
            },
        });
    },
    async findById(eventId) {
        return prisma_1.prisma.workflowEvent.findUnique({ where: { id: eventId } });
    },
    resetForRequeue(eventId) {
        return prisma_1.prisma.workflowEvent.update({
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
