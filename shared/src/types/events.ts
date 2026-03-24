import { z } from "zod";

const NewLeadPayloadSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  status: z.string().min(1),
  interestLevel: z.number().int().min(0).max(10),
});

const StatusChangedPayloadSchema = z.object({
  fromStatus: z.string().min(1),
  toStatus: z.string().min(1),
});

const LeadEventBaseSchema = z.object({
  id: z.string().min(1),
  leadId: z.string().min(1),
  occurredAt: z.string().datetime(),
});

export const NewLeadEventSchema = LeadEventBaseSchema.extend({
  type: z.literal("new_lead"),
  payload: NewLeadPayloadSchema,
});

export const StatusChangedEventSchema = LeadEventBaseSchema.extend({
  type: z.literal("status_changed"),
  payload: StatusChangedPayloadSchema,
});

export const LeadEventSchema = z.discriminatedUnion("type", [
  NewLeadEventSchema,
  StatusChangedEventSchema,
]);

export type LeadEvent = z.infer<typeof LeadEventSchema>;

