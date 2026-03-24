-- AlterTable
ALTER TABLE "WorkflowExecution" ADD COLUMN "decisionScore" INTEGER;
ALTER TABLE "WorkflowExecution" ADD COLUMN "decisionSegment" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ActionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "executionId" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL DEFAULT 1,
    "maxAttempts" INTEGER NOT NULL DEFAULT 1,
    "payload" JSONB NOT NULL,
    "provider" TEXT,
    "providerRef" TEXT,
    "errorMessage" TEXT,
    "executedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ActionLog_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "WorkflowExecution" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ActionLog" ("actionType", "errorMessage", "executedAt", "executionId", "id", "payload", "provider", "providerRef", "status", "stepId") SELECT "actionType", "errorMessage", "executedAt", "executionId", "id", "payload", "provider", "providerRef", "status", "stepId" FROM "ActionLog";
DROP TABLE "ActionLog";
ALTER TABLE "new_ActionLog" RENAME TO "ActionLog";
CREATE INDEX "ActionLog_executionId_idx" ON "ActionLog"("executionId");
CREATE INDEX "ActionLog_actionType_status_idx" ON "ActionLog"("actionType", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
