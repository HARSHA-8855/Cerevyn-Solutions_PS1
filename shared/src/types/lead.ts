import { z } from "zod";

export const LeadSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  status: z.string().min(1),
  interestLevel: z.number().int().min(0).max(10),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Lead = z.infer<typeof LeadSchema>;

