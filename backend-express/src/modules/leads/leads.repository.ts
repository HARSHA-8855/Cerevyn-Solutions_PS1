import { prisma } from "../../db/prisma";
import { CreateLeadInput, UpdateLeadStatusInput } from "./leads.schema";

export const leadsRepository = {
  create(data: CreateLeadInput) {
    return prisma.lead.create({ data });
  },

  findAll(params?: { search?: string; status?: string; page?: number; pageSize?: number }) {
    const page = params?.page && params.page > 0 ? params.page : 1;
    const pageSize = params?.pageSize && params.pageSize > 0 ? params.pageSize : 20;
    const skip = (page - 1) * pageSize;
    const search = params?.search?.trim();

    return prisma.lead.findMany({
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

  countAll(params?: { search?: string; status?: string }) {
    const search = params?.search?.trim();
    return prisma.lead.count({
      where: {
        status: params?.status || undefined,
        OR: search
          ? [{ name: { contains: search } }, { phone: { contains: search } }]
          : undefined,
      },
    });
  },

  findById(id: string) {
    return prisma.lead.findUnique({ where: { id } });
  },

  updateStatus(id: string, data: UpdateLeadStatusInput) {
    return prisma.lead.update({
      where: { id },
      data: { status: data.status },
    });
  },
};

