# Database Setup

This project uses Prisma with PostgreSQL (recommended: Neon serverless Postgres).

Required environment variable:
- DATABASE_URL: your Postgres connection string

After setting DATABASE_URL:
1) Generate Prisma client (handled automatically in your environment if supported).
2) Run migrations (if using Prisma Migrate in your flow) to create tables defined in prisma/schema.prisma.

Quick connectivity test:
- Visit /api/health to verify DB connection works (expects { ok: true }).
