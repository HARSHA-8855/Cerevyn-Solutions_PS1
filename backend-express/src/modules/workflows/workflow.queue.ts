import { Job, Queue, Worker } from "bullmq";
import { env } from "../../config/env";
import { workflowExecutor, WorkflowTriggerEvent } from "./workflow.executor";
import { workflowEventsRepository } from "./workflow.events.repository";

const QUEUE_NAME = "workflow-events";

type WorkflowQueuePayload = {
  eventRecordId: string;
  event: WorkflowTriggerEvent;
  lead: {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
  };
  metadata?: Record<string, unknown>;
};

let queue: Queue<WorkflowQueuePayload, any, string> | null = null;
let worker: Worker<WorkflowQueuePayload, any, string> | null = null;

function queueEnabled() {
  return Boolean(env.REDIS_URL) && env.WORKFLOW_QUEUE_ENABLED === true;
}

async function processQueuePayload(payload: WorkflowQueuePayload, attempts: number) {
  await workflowEventsRepository.markProcessing(payload.eventRecordId, attempts);
  await workflowExecutor.handleEvent({
    event: payload.event,
    lead: payload.lead,
    metadata: payload.metadata,
  });
  await workflowEventsRepository.markCompleted(payload.eventRecordId);
}

async function enqueueOrRun(
  input: WorkflowQueuePayload & { maxAttempts: number },
): Promise<"queue" | "direct"> {
  if (queue && queueEnabled()) {
    const job = await queue.add(
      "workflow-event",
      {
        eventRecordId: input.eventRecordId,
        event: input.event,
        lead: input.lead,
        metadata: input.metadata,
      },
      {
        attempts: input.maxAttempts,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: 200,
        removeOnFail: 500,
      },
    );
    await workflowEventsRepository.markQueued(input.eventRecordId, String(job.id));
    return "queue";
  }

  await processQueuePayload(
    {
      eventRecordId: input.eventRecordId,
      event: input.event,
      lead: input.lead,
      metadata: input.metadata,
    },
    1,
  );
  return "direct";
}

async function handleFailedJob(job: Job<WorkflowQueuePayload> | undefined, error: Error) {
  if (!job) return;
  const attemptsMade = job.attemptsMade || 1;
  if (attemptsMade >= (job.opts.attempts ?? 3)) {
    await workflowEventsRepository.markDeadLetter(job.data.eventRecordId, error.message, attemptsMade);
  } else {
    await workflowEventsRepository.markRetry(job.data.eventRecordId, error.message, attemptsMade);
  }
}

export async function initializeWorkflowQueue() {
  if (!queueEnabled()) {
    // eslint-disable-next-line no-console
    console.log("[workflow-queue] disabled (set REDIS_URL + WORKFLOW_QUEUE_ENABLED=true to enable)");
    return;
  }

  const connection = { url: env.REDIS_URL! };
  queue = new Queue<WorkflowQueuePayload>(QUEUE_NAME, { connection });
  worker = new Worker<WorkflowQueuePayload>(
    QUEUE_NAME,
    async (job) => {
      await processQueuePayload(job.data, job.attemptsMade + 1);
    },
    {
      connection,
      concurrency: 5,
    },
  );

  worker.on("failed", handleFailedJob);
  // eslint-disable-next-line no-console
  console.log("[workflow-queue] enabled");
}

export async function dispatchWorkflowEvent(payload: {
  idempotencyKey: string;
  event: WorkflowTriggerEvent;
  lead: {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
  };
  metadata?: Record<string, unknown>;
  maxAttempts?: number;
}) {
  const created = await workflowEventsRepository.createIfNotExists({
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
    return { deduplicated: true, eventId: null, mode: "none" as const };
  }

  if (created.deduplicated) {
    return { deduplicated: true, eventId: created.event.id, mode: "existing" as const };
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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    await workflowEventsRepository.markDeadLetter(created.event.id, message, 1);
    throw error;
  }
}

export async function requeueDeadLetterEvent(eventId: string) {
  const eventRecord = await workflowEventsRepository.findById(eventId);
  if (!eventRecord) return { ok: false as const, reason: "not_found" as const };
  if (eventRecord.status !== "dead_letter") return { ok: false as const, reason: "not_dead_letter" as const };

  const payload = eventRecord.payload as {
    lead: WorkflowQueuePayload["lead"];
    metadata?: Record<string, unknown>;
  };

  await workflowEventsRepository.resetForRequeue(eventRecord.id);
  try {
    const mode = await enqueueOrRun({
      eventRecordId: eventRecord.id,
      event: eventRecord.eventType as WorkflowTriggerEvent,
      lead: payload.lead,
      metadata: payload.metadata,
      maxAttempts: eventRecord.maxAttempts,
    });
    return { ok: true as const, mode };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    await workflowEventsRepository.markDeadLetter(eventRecord.id, message, 1);
    return { ok: false as const, reason: "failed_requeue" as const, message };
  }
}

