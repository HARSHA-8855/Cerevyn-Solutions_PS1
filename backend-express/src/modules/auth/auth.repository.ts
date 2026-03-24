import { prisma } from "../../db/prisma";

export const authRepository = {
  createRefreshToken(payload: {
    jti: string;
    userEmail: string;
    role: string;
    expiresAt: Date;
  }) {
    return prisma.refreshToken.create({ data: payload });
  },

  findRefreshTokenByJti(jti: string) {
    return prisma.refreshToken.findUnique({ where: { jti } });
  },

  revokeByJti(jti: string) {
    return prisma.refreshToken.update({
      where: { jti },
      data: { revokedAt: new Date() },
    });
  },

  revokeAllByUser(userEmail: string) {
    return prisma.refreshToken.updateMany({
      where: { userEmail, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
};

