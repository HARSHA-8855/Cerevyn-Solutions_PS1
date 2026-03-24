# Intelligent Workflow Automation System

This project is an AI-powered **Workflow Orchestration Engine**, designed to connect different platforms (CRM, Email, SMS, Slack) so that when a specific event happens in your business, a dynamic sequence of automated actions runs reliably in the background.

## 🚀 Tech Stack
- **Frontend**: Next.js (React), visually stunning glassmorphism dashboard.
- **Backend API**: Express.js (Node.js).
- **Database**: SQLite (via Prisma ORM).
- **Rule Engine**: Dynamic logic evaluation using `jexl` (e.g., `lead.interestLevel > 7`).

---

## 📖 Simple Use Case: "High Interest Lead Routing"
**Scenario:** A customer fills out a contact form on your website. They are very enthusiastic, resulting in an "Interest Level" score of `8/10`.

1. **The System Catches It:** Adding the lead to the database triggers a `new_lead` event.
2. **The Decision Engine evaluates the lead:** The engine mathematically checks against workflow rules. Because their interest `8` is higher than the "Hot Lead" threshold of `7`, they are classified as **"hot"**.
3. **Automated Actions Execute Sequentially:**
   - **Action 1 (Send Email):** The engine talks to SendGrid and immediately emails the lead a priority onboarding link.
   - **Action 2 (Send SMS):** The engine talks to Twilio (Mock API) and sends a welcome text.
   - **Action 3 (CRM Sync):** The engine updates their status in the internal CRM database to "Qualified."
   - **Action 4 (Slack Alert):** A notification is pushed to the sales channel alerting the team.

*If a "Cold" lead (Interest level: 3) comes in, the dynamic logic evaluates their segment as "cold," skipping aggressive SMS alerts and placing them in a slower nurture queue.*

---

## ⚙️ The Execution Workflow (Under the Hood)
From a technical execution perspective, here is what happens in the backend architecture:

1. **Trigger Phase:** 
   When the `leads` API receives a payload, it calls `dispatchWorkflowEvent('new_lead')`.
2. **Retrieval Phase:** 
   The Executor (`workflow.executor.ts`) queries the database for active workflows listening for the `new_lead` trigger.
3. **Scoring Phase:**
   The engine builds a runtime "context object" representing the lead. It runs the mathematical scoring algorithm configured in the database definition. Depending on the score calculation, it assigns a dynamic decision segment: `hot`, `warm`, or `cold`.
4. **Step Evaluation Phase (Conditional Logic):**
   The executor iterates over every step in the workflow (Email, SMS, CRM Update). Before running a step, it evaluates the step's condition string (`"decision.segment == 'hot'"`). If it evaluates to `true`, the action fires. If `false`, the step is intelligently skipped.
5. **Execution & Retry Resiliency:**
   If a network step temporarily fails, the engine utilizes an **Exponential Backoff** retry system. It intercepts the error, waits for a calculated delay, and retries the action up to a `maxAttempts` limit before marking the workflow as failed.
6. **Logging & Monitoring:** 
   Every single attempt, success, or failure drops an immutable record into the `ActionLog` and `WorkflowExecution` database tables. These tables are continuously polled by the Next.js React frontend to generate real-time visual trace logs.

## 🛠️ Running Locally
1. Clone the repository.
2. Start the Backend API:
   ```bash
   cd backend-express
   npm install
   npx prisma db push
   npm run dev
   ```
3. Start the Frontend Dashboard:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Access the dashboard at `http://localhost:3000` (or `http://localhost:3001` if port in use).
