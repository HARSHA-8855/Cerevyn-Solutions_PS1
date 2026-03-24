import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { env } from "../../config/env";
import { LoginInput } from "./auth.schema";
import { authRepository } from "./auth.repository";

type AuthTokenPayload = {
  sub: string;
  role: "admin" | "operator" | "viewer";
  email: string;
};

type RefreshPayload = {
  jti: string;
  sub: string;
  role: "admin" | "operator" | "viewer";
  email: string;
  type: "refresh";
};

type AuthUser = {
  sub: string;
  role: "admin" | "operator" | "viewer";
  email: string;
  password: string;
};

const users: AuthUser[] = [
  {
    sub: "admin-user",
    role: "admin",
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  },
  {
    sub: "operator-user",
    role: "operator",
    email: env.OPERATOR_EMAIL,
    password: env.OPERATOR_PASSWORD,
  },
  {
    sub: "viewer-user",
    role: "viewer",
    email: env.VIEWER_EMAIL,
    password: env.VIEWER_PASSWORD,
  },
];

function signAccessToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export const authService = {
  async login(input: LoginInput) {
    const user = users.find((x) => x.email === input.email && x.password === input.password);
    if (!user) {
      return null;
    }

    const payload: AuthTokenPayload = {
      sub: user.sub,
      role: user.role,
      email: user.email,
    };

    const accessToken = signAccessToken(payload);
    const jti = randomUUID();
    const refreshTokenPayload: RefreshPayload = {
      jti,
      sub: user.sub,
      role: user.role,
      email: user.email,
      type: "refresh",
    };
    const refreshToken = jwt.sign(refreshTokenPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });

    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await authRepository.createRefreshToken({
      jti,
      userEmail: user.email,
      role: user.role,
      expiresAt: refreshExpiry,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: env.JWT_EXPIRES_IN,
      user: { email: user.email, role: user.role },
    };
  },

  verifyToken(token: string) {
    return jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload & jwt.JwtPayload;
  },

  async refresh(refreshToken: string) {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as RefreshPayload & jwt.JwtPayload;
    if (payload.type !== "refresh" || !payload.jti) return null;
    const tokenRecord = await authRepository.findRefreshTokenByJti(payload.jti);
    if (!tokenRecord) return null;
    if (tokenRecord.revokedAt) return null;
    if (tokenRecord.expiresAt.getTime() < Date.now()) return null;

    await authRepository.revokeByJti(payload.jti);

    const newJti = randomUUID();
    const accessPayload: AuthTokenPayload = {
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
    };
    const nextRefreshPayload: RefreshPayload = {
      jti: newJti,
      sub: payload.sub,
      role: payload.role,
      email: payload.email,
      type: "refresh",
    };

    const accessToken = signAccessToken(accessPayload);
    const nextRefreshToken = jwt.sign(nextRefreshPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
    const refreshExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await authRepository.createRefreshToken({
      jti: newJti,
      userEmail: payload.email,
      role: payload.role,
      expiresAt: refreshExpiry,
    });

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      tokenType: "Bearer",
      expiresIn: env.JWT_EXPIRES_IN,
      user: { email: payload.email, role: payload.role },
    };
  },

  async logout(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as RefreshPayload & jwt.JwtPayload;
      if (!payload.jti) return false;
      await authRepository.revokeByJti(payload.jti);
      return true;
    } catch {
      return false;
    }
  },

  async logoutAll(userEmail: string) {
    await authRepository.revokeAllByUser(userEmail);
    return true;
  },

  listUsers() {
    return users.map((u) => ({
      sub: u.sub,
      email: u.email,
      role: u.role,
    }));
  },

  updateUserRole(email: string, role: "admin" | "operator" | "viewer") {
    const user = users.find((u) => u.email === email);
    if (!user) return null;
    user.role = role;
    return {
      sub: user.sub,
      email: user.email,
      role: user.role,
    };
  },
};

