To enable Prisma persistence:
1) Add DATABASE_URL in Project Settings (e.g., Neon Postgres).
2) Run a migration (I can generate scripts in /scripts if you ask).
These APIs will automatically use Prisma when DATABASE_URL exists; otherwise they use the in-memory fallback.
