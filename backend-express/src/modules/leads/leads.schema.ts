import { z } from "zod";

export const createLeadSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional(),
  status: z.enum(["New", "Contacted", "Qualified"]),
  interestLevel: z.number().int().min(0).max(10),
});

export const updateLeadStatusSchema = z.object({
  status: z.string().min(1),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadStatusInput = z.infer<typeof updateLeadStatusSchema>;

