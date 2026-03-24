import { NextFunction, Request, Response } from "express";
import { authService } from "../modules/auth/auth.service";

declare global {
  namespace Express {
    interface Request {
      user?: {
        sub: string;
        role: "admin" | "operator" | "viewer";
        email: string;
      };
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const payload = authService.verifyToken(token);
    req.user = {
      sub: String(payload.sub),
      role: String(payload.role) as "admin" | "operator" | "viewer",
      email: String(payload.email),
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requireRole(...allowed: Array<"admin" | "operator" | "viewer">) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  };
}

