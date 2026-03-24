import { z } from "zod";
export declare const NewLeadEventSchema: z.ZodObject<{
    id: z.ZodString;
    leadId: z.ZodString;
    occurredAt: z.ZodString;
} & {
    type: z.ZodLiteral<"new_lead">;
    payload: z.ZodObject<{
        name: z.ZodString;
        phone: z.ZodString;
        status: z.ZodString;
        interestLevel: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    }, {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "new_lead";
    leadId: string;
    occurredAt: string;
    payload: {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    };
}, {
    id: string;
    type: "new_lead";
    leadId: string;
    occurredAt: string;
    payload: {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    };
}>;
export declare const StatusChangedEventSchema: z.ZodObject<{
    id: z.ZodString;
    leadId: z.ZodString;
    occurredAt: z.ZodString;
} & {
    type: z.ZodLiteral<"status_changed">;
    payload: z.ZodObject<{
        fromStatus: z.ZodString;
        toStatus: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        fromStatus: string;
        toStatus: string;
    }, {
        fromStatus: string;
        toStatus: string;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "status_changed";
    leadId: string;
    occurredAt: string;
    payload: {
        fromStatus: string;
        toStatus: string;
    };
}, {
    id: string;
    type: "status_changed";
    leadId: string;
    occurredAt: string;
    payload: {
        fromStatus: string;
        toStatus: string;
    };
}>;
export declare const LeadEventSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    id: z.ZodString;
    leadId: z.ZodString;
    occurredAt: z.ZodString;
} & {
    type: z.ZodLiteral<"new_lead">;
    payload: z.ZodObject<{
        name: z.ZodString;
        phone: z.ZodString;
        status: z.ZodString;
        interestLevel: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    }, {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "new_lead";
    leadId: string;
    occurredAt: string;
    payload: {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    };
}, {
    id: string;
    type: "new_lead";
    leadId: string;
    occurredAt: string;
    payload: {
        name: string;
        phone: string;
        status: string;
        interestLevel: number;
    };
}>, z.ZodObject<{
    id: z.ZodString;
    leadId: z.ZodString;
    occurredAt: z.ZodString;
} & {
    type: z.ZodLiteral<"status_changed">;
    payload: z.ZodObject<{
        fromStatus: z.ZodString;
        toStatus: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        fromStatus: string;
        toStatus: string;
    }, {
        fromStatus: string;
        toStatus: string;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "status_changed";
    leadId: string;
    occurredAt: string;
    payload: {
        fromStatus: string;
        toStatus: string;
    };
}, {
    id: string;
    type: "status_changed";
    leadId: string;
    occurredAt: string;
    payload: {
        fromStatus: string;
        toStatus: string;
    };
}>]>;
export type LeadEvent = z.infer<typeof LeadEventSchema>;
