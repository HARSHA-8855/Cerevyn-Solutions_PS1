import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./db/prisma";
import { initializeWorkflowQueue } from "./modules/workflows/workflow.queue";

const app = createApp();

async function bootstrap() {
  await initializeWorkflowQueue();
  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Express API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", error);
  process.exit(1);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});


