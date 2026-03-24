"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeWorkflowQueue = initializeWorkflowQueue;
exports.dispatchWorkflowEvent = dispatchWorkflowEvent;
exports.requeueDeadLetterEvent = requeueDeadLetterEvent;
const bullmq_1 = require("bullmq");
const env_1 = require("../../config/env");
const workflow_executor_1 = require("./workflow.executor");
const workflow_events_repository_1 = require("./workflow.events.repository");
const QUEUE_NAME = "workflow-events";
let queue = null;
let worker = null;
function queueEnabled() {
    return Boolean(env_1.env.REDIS_URL) && env_1.env.WORKFLOW_QUEUE_ENABLED === true;
}
async function processQueuePayload(payload, attempts) {
    await workflow_events_repository_1.workflowEventsRepository.markProcessing(payload.eventRecordId, attempts);
    await workflow_executor_1.workflowExecutor.handleEvent({
        event: payload.event,
        lead: payload.lead,
        metadata: payload.metadata,
    });
    await workflow_events_repository_1.workflowEventsRepository.markCompleted(payload.eventRecordId);
}
async function enqueueOrRun(input) {
    if (queue && queueEnabled()) {
        const job = await queue.add("workflow-event", {
            eventRecordId: input.eventRecordId,
            event: input.event,
            lead: input.lead,
            metadata: input.metadata,
        }, {
            attempts: input.maxAttempts,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            removeOnComplete: 200,
            removeOnFail: 500,
        });
        await workflow_events_repository_1.workflowEventsRepository.markQueued(input.eventRecordId, String(job.id));
        return "queue";
    }
    await processQueuePayload({
        eventRecordId: input.eventRecordId,
        event: input.event,
        lead: input.lead,
        metadata: input.metadata,
    }, 1);
    return "direct";
}
async function handleFailedJob(job, error) {
    if (!job)
        return;
    const attemptsMade = job.attemptsMade || 1;
    if (attemptsMade >= (job.opts.attempts ?? 3)) {
        await workflow_events_repository_1.workflowEventsRepository.markDeadLetter(job.data.eventRecordId, error.message, attemptsMade);
    }
    else {
        await workflow_events_repository_1.workflowEventsRepository.markRetry(job.data.eventRecordId, error.message, attemptsMade);
    }
}
async function initializeWorkflowQueue() {
    if (!queueEnabled()) {
        // eslint-disable-next-line no-console
        console.log("[workflow-queue] disabled (set REDIS_URL + WORKFLOW_QUEUE_ENABLED=true to enable)");
        return;
    }
    const connection = { url: env_1.env.REDIS_URL };
    queue = new bullmq_1.Queue(QUEUE_NAME, { connection });
    worker = new bullmq_1.Worker(QUEUE_NAME, async (job) => {
        await processQueuePayload(job.data, job.attemptsMade + 1);
    }, {
        connection,
        concurrency: 5,
    });
    worker.on("failed", handleFailedJob);
    // eslint-disable-next-line no-console
    console.log("[workflow-queue] enabled");
}
async function dispatchWorkflowEvent(payload) {
    const created = await workflow_events_repository_1.workflowEventsRepository.createIfNotExists({
        idempotencyKey: payload.idempotencyKey,
        eventType: payload.event,
        leadId: payload.lead.id,
        data: {
            lead: payload.lead,
            metadata: payload.metadata ?? {},
        },
        maxAttempts: payload.maxAttempts ?? 3,
    });
    if (!created.event) {
        return { deduplicated: true, eventId: null, mode: "none" };
    }
    if (created.deduplicated) {
        return { deduplicated: true, eventId: created.event.id, mode: "existing" };
    }
    try {
        const mode = await enqueueOrRun({
            eventRecordId: created.event.id,
            event: payload.event,
            lead: payload.lead,
            metadata: payload.metadata,
            maxAttempts: payload.maxAttempts ?? 3,
        });
        return { deduplicated: false, eventId: created.event.id, mode };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        await workflow_events_repository_1.workflowEventsRepository.markDeadLetter(created.event.id, message, 1);
        throw error;
    }
}
async function requeueDeadLetterEvent(eventId) {
    const eventRecord = await workflow_events_repository_1.workflowEventsRepository.findById(eventId);
    if (!eventRecord)
        return { ok: false, reason: "not_found" };
    if (eventRecord.status !== "dead_letter")
        return { ok: false, reason: "not_dead_letter" };
    const payload = eventRecord.payload;
    await workflow_events_repository_1.workflowEventsRepository.resetForRequeue(eventRecord.id);
    try {
        const mode = await enqueueOrRun({
            eventRecordId: eventRecord.id,
            event: eventRecord.eventType,
            lead: payload.lead,
            metadata: payload.metadata,
            maxAttempts: eventRecord.maxAttempts,
        });
        return { ok: true, mode };
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        await workflow_events_repository_1.workflowEventsRepository.markDeadLetter(eventRecord.id, message, 1);
        return { ok: false, reason: "failed_requeue", message };
    }
}
