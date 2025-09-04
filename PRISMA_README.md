# Enabling Prisma (optional)

This project runs without integrations or env vars by default (in-memory repositories).
When you’re ready to persist data:

1) Add an environment variable DATABASE_URL (e.g. Neon/Postgres).
2) Ensure your Prisma schema includes `Internship` and `UserProfile` models compatible with lib/repository.ts.
3) Access your app as usual. The repository layer will automatically use Prisma when `DATABASE_URL` is present.

No UI changes required. APIs keep the same shapes:
- Internships: GET/POST /api/internships, PATCH/DELETE /api/internships/[id], POST /api/internships/upload
- Profile: GET/POST /api/profile
- Recommendations: POST /api/recommendations (unchanged)
- Stats: GET /api/stats (if implemented)

If you want me to wire migrations or verify the schema, say: "prepare prisma schema".
