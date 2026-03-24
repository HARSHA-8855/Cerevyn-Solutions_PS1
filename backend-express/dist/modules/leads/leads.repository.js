"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leadsRepository = void 0;
const prisma_1 = require("../../db/prisma");
exports.leadsRepository = {
    create(data) {
        return prisma_1.prisma.lead.create({ data });
    },
    findAll(params) {
        const page = params?.page && params.page > 0 ? params.page : 1;
        const pageSize = params?.pageSize && params.pageSize > 0 ? params.pageSize : 20;
        const skip = (page - 1) * pageSize;
        const search = params?.search?.trim();
        return prisma_1.prisma.lead.findMany({
            where: {
                status: params?.status || undefined,
                OR: search
                    ? [{ name: { contains: search } }, { phone: { contains: search } }]
                    : undefined,
            },
            orderBy: { createdAt: "desc" },
            take: pageSize,
            skip,
        });
    },
    countAll(params) {
        const search = params?.search?.trim();
        return prisma_1.prisma.lead.count({
            where: {
                status: params?.status || undefined,
                OR: search
                    ? [{ name: { contains: search } }, { phone: { contains: search } }]
                    : undefined,
            },
        });
    },
    findById(id) {
        return prisma_1.prisma.lead.findUnique({ where: { id } });
    },
    updateStatus(id, data) {
        return prisma_1.prisma.lead.update({
            where: { id },
            data: { status: data.status },
        });
    },
};
