"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRepository = void 0;
const prisma_1 = require("../../db/prisma");
exports.authRepository = {
    createRefreshToken(payload) {
        return prisma_1.prisma.refreshToken.create({ data: payload });
    },
    findRefreshTokenByJti(jti) {
        return prisma_1.prisma.refreshToken.findUnique({ where: { jti } });
    },
    revokeByJti(jti) {
        return prisma_1.prisma.refreshToken.update({
            where: { jti },
            data: { revokedAt: new Date() },
        });
    },
    revokeAllByUser(userEmail) {
        return prisma_1.prisma.refreshToken.updateMany({
            where: { userEmail, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    },
};
