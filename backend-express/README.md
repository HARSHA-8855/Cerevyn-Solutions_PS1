# Workflow Automation Backend (Express)

Professional starter backend with:
- Express + TypeScript
- Prisma + SQLite
- Modular folder structure
- Lead REST API

## Folder structure

```txt
backend-express/
  prisma/
    schema.prisma
  src/
    app.ts
    server.ts
    config/
      env.ts
    db/
      prisma.ts
    middlewares/
      errorHandler.ts
    routes/
      index.ts
    modules/
      leads/
        leads.schema.ts
        leads.repository.ts
        leads.service.ts
        leads.controller.ts
        leads.routes.ts
```

## Setup

1. Copy env:
   - `copy .env.example .env` (Windows)
2. Generate Prisma client:
   - `npm run prisma:generate`
3. Run migration:
   - `npm run prisma:migrate`
4. Start dev server:
   - `npm run dev`

## API routes

- `GET /api/v1/health`
- `POST /api/v1/leads`
- `GET /api/v1/leads`
- `GET /api/v1/leads/:id`
- `PATCH /api/v1/leads/:id/status`

### Sample create lead payload

```json
{
  "name": "Jane Doe",
  "phone": "+1-555-1234",
  "status": "New",
  "interestLevel": 8
}
```

