import { z } from "zod";

export const crmLeadSchema = z.object({
  externalId: z.string().min(1).optional(),
  name: z.string().min(1),
  phone: z.string().min(5),
  email: z.string().email().optional(),
  status: z.string().min(1),
  interestLevel: z.number().int().min(0).max(10),
  source: z.string().optional(),
});

export const crmLeadUpdateSchema = crmLeadSchema.partial().refine(
  (payload) => Object.keys(payload).length > 0,
  "At least one field is required for update",
);

export type CrmLeadInput = z.infer<typeof crmLeadSchema>;
export type CrmLeadUpdateInput = z.infer<typeof crmLeadUpdateSchema>;

