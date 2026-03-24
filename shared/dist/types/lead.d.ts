import { z } from "zod";
export declare const LeadSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    phone: z.ZodString;
    status: z.ZodString;
    interestLevel: z.ZodNumber;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
    createdAt: string;
    updatedAt: string;
}, {
    id: string;
    name: string;
    phone: string;
    status: string;
    interestLevel: number;
    createdAt: string;
    updatedAt: string;
}>;
export type Lead = z.infer<typeof LeadSchema>;
