import express from "express";
import { apiRouter } from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import { applySecurityMiddleware } from "./middlewares/security.middleware";

export function createApp() {
  const app = express();
  applySecurityMiddleware(app);

  app.use("/api/v1", apiRouter);
  app.use(errorHandler);

  return app;
}

