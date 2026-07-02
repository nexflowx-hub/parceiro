# Deployment Guide — Parceiros Institucionais

Step-by-step guide to deploy the Partner Recruitment Platform to production on **Vercel + Supabase**.

---

## 0. Prerequisites

| Tool            | Why                                       | Where to get it                              |
| --------------- | ----------------------------------------- | -------------------------------------------- |
| GitHub account  | Host the repo; Vercel auto-deploys from it | [github.com](https://github.com)             |
| Vercel account  | Hosts the Next.js app                     | [vercel.com](https://vercel.com)             |
| Supabase account | Hosts Postgres + Storage                 | [supabase.com](https://supabase.com)         |
| Bun 1.1+ (opt.) | Local dev / faster installs               | [bun.sh](https://bun.sh)                     |
| Node.js 20+     | Alternative runtime                       | [nodejs.org](https://nodejs.org)             |

---

## 1. Supabase setup

### 1.1 Create the project
1. Sign in at [supabase.com](https://supabase.com) → **New project**.
2. Name it (e.g. `parceiros-prod`), set a strong DB password (save it!), pick the **EU-West / Frankfurt** region (closest to Portugal).
3. Wait ~2 minutes for provisioning.

### 1.2 Run the SQL migrations
Open **SQL Editor → New query** and run these files **in order** (copy-paste each file's contents):

| # | File                              | Purpose                                                                              |
|---|-----------------------------------|--------------------------------------------------------------------------------------|
| 1 | `supabase/migrations/0001_init.sql` | Creates `applications`, `documents`, `conversations` tables + indexes + updated_at trigger. |
| 2 | `supabase/migrations/0002_rls_policies.sql` | Enables RLS + policies (anon INSERT for public, authenticated full access for admin). |
| 3 | `supabase/storage.sql`            | Creates the `partner-documents` storage bucket (public read, 10 MB cap) + storage policies. |
| 4 | (optional) `supabase/seed.sql`    | Inserts 7 sample applications + 1 conversation for testing.                          |

> **CLI alternative**: install the [Supabase CLI](https://supabase.com/docs/guides/cli), then `supabase link --project-ref <ref>` and `supabase db push`.

### 1.3 Verify
Run these in the SQL Editor to confirm:

```sql
-- Tables exist
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
-- expect: applications, documents, conversations

-- RLS enabled
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = true;
-- expect: 3 rows

-- Bucket exists
SELECT id, name, public, file_size_limit FROM storage.buckets WHERE id = 'partner-documents';

-- Seed (optional)
SELECT count(*) FROM applications;       -- expect 7 if seed.sql ran
```

### 1.4 Collect API keys
In **Project Settings → API**, copy:

| Value                                | Goes to env var              | Notes                                    |
| ------------------------------------ | ---------------------------- | ---------------------------------------- |
| Project URL                          | `SUPABASE_URL`               | e.g. `https://abc123.supabase.co`        |
| `anon` public key                    | `SUPABASE_ANON_KEY`          | Safe for browser                         |
| `service_role` secret key            | `SUPABASE_SERVICE_ROLE_KEY`  | ⚠️ **server-only, never expose**         |

### 1.5 Get the production DATABASE_URL
**Project Settings → Database → Connection string → URI**. Format:

```
postgresql://postgres:<DB_PASSWORD>@db.<project-ref>.supabase.co:5432/postgres
```

> Tip: For serverless (Vercel), use the **connection pooler** URL (port `6543`, mode `?pgbouncer=true`) to avoid exhausting the direct-connection pool. See [Supabase docs](https://supabase.com/docs/guides/database/connecting-to-postgres).

---

## 2. Environment variables

In your repo root, the `.env.example` file lists all required vars. For local dev, copy it:

```bash
cp .env.example .env
```

| Variable                     | Required | Dev default                | Production value                                  |
| ---------------------------- | -------- | -------------------------- | ------------------------------------------------- |
| `DATABASE_URL`               | ✅       | `file:./db/custom.db`       | Supabase Postgres URI                             |
| `ADMIN_PASSWORD`             | ✅       | `parceiros2024`             | **change to a strong password**                   |
| `NEXT_PUBLIC_SITE_URL`       | ✅       | `http://localhost:3000`     | `https://your-domain.vercel.app`                  |
| `SUPABASE_URL`               | ⚠️ prod  | —                          | Supabase Project URL                              |
| `SUPABASE_ANON_KEY`          | ⚠️ prod  | —                          | Supabase anon public key                          |
| `SUPABASE_SERVICE_ROLE_KEY`  | ⚠️ prod  | —                          | Supabase service_role secret (server-only)        |
| `OPENAI_API_KEY`             | ❌ opt.  | —                          | Set only if swapping AI provider to OpenAI        |
| `NEXTAUTH_SECRET`            | ❌ resv.  | dummy                      | 32-byte random (for future NextAuth migration)    |
| `NEXTAUTH_URL`               | ❌ resv.  | `http://localhost:3000`     | Production URL (for future NextAuth)              |

---

## 3. Vercel deployment

### 3.1 Push to GitHub
```bash
git init
git remote add origin git@github.com:<you>/partner-recruitment.git
git add .
git commit -m "feat: partner recruitment platform"
git push -u origin main
```

### 3.2 Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new).
2. Select your GitHub repo.
3. **Framework preset**: Next.js (auto-detected).
4. **Install command**: `bun install` (auto-detected from `vercel.json`).
5. **Build command**: `next build` (auto-detected).
6. **Root directory**: leave empty (project is at repo root).

### 3.3 Set environment variables
In **Vercel → Project Settings → Environment Variables**, add each variable from §2 with the **Production** value. Set them for **all environments** (Production, Preview, Development) unless you have a reason to differentiate.

> ⚠️ **Critical**: set `DATABASE_URL` to the Supabase Postgres URI (not the SQLite file path used in dev). Vercel's build will run `prisma generate` against this — make sure the connection works.

### 3.4 Deploy
Click **Deploy**. Vercel will:
1. Install deps (`bun install`).
2. Run `next build` (which calls `prisma generate` automatically).
3. Deploy to a `*.vercel.app` URL.

### 3.5 Custom domain (optional)
**Project Settings → Domains → Add**. Enter your domain (e.g. `parceiros.pt`) and follow the DNS instructions. Update `NEXT_PUBLIC_SITE_URL` to match.

---

## 4. Post-deploy verification

Run through this checklist:

| # | Test                                              | Expected result                                                |
|---|---------------------------------------------------|----------------------------------------------------------------|
| 1 | Visit `/`                                          | Landing page loads (hero, partner types, areas, benefits).     |
| 2 | Toggle theme (top-right)                          | Light ↔ dark works.                                            |
| 3 | Click "Iniciar Avaliação"                         | 7-step wizard opens.                                           |
| 4 | Complete wizard + submit                          | Qualification Result shows (A+/A/B/C/D + score + category).    |
| 5 | Click "Falar com Consultor Virtual"               | Chat widget opens; AI replies in pt-PT.                        |
| 6 | Visit `/admin`                                    | Login screen.                                                  |
| 7 | Login with production `ADMIN_PASSWORD`             | Dashboard loads.                                               |
| 8 | Verify the new application appears                | In both Lista and Pipeline tabs.                               |
| 9 | Drag the application across Kanban columns        | Status updates persist on refresh.                             |
| 10 | Click a candidate → Detail Sheet → Documents      | Documents are downloadable (from Supabase Storage).            |
| 11 | Click Detail → Conversa IA                        | Chat history shows.                                            |
| 12 | In Supabase Dashboard → Table Editor → applications | The new row is visible.                                        |
| 13 | In Supabase → Storage → partner-documents         | Uploaded files are visible.                                    |

If anything fails:
- **Build errors**: check Vercel build logs. Most often a missing env var or Prisma client not regenerated (`bunx prisma generate`).
- **500 errors in API**: check Vercel **Runtime Logs**. Often a missing `SUPABASE_SERVICE_ROLE_KEY` or wrong `DATABASE_URL`.
- **CORS / RLS errors**: ensure RLS policies from `0002_rls_policies.sql` are applied. The service-role key bypasses RLS, so the admin panel should still work.

---

## 5. Swapping the AI provider to OpenAI

The Virtual Consultant (`Consultor Virtual`) defaults to **`z-ai-web-dev-sdk`** (no key needed). To use **OpenAI** instead:

### 5.1 Install the OpenAI SDK
```bash
bun add openai
```

### 5.2 Set the API key
- Local dev: add `OPENAI_API_KEY="sk-..."` to your `.env`.
- Production: add it to Vercel env vars.

### 5.3 Update `src/lib/ai.ts`
The provider is isolated in a single function — `chatConsultant(history, userMessage)`. Edit it to branch on the env var:

```ts
// src/lib/ai.ts (illustrative — adapt to your existing structure)
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function chatConsultant(history, userMessage) {
  if (openai) {
    // OpenAI path
    const res = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT_PT_PT },
        ...history,
        { role: "user", content: userMessage },
      ],
    });
    return res.choices[0]?.message?.content ?? FALLBACK_REPLY;
  }

  // Default path: z-ai-web-dev-sdk
  // ... existing code ...
}
```

### 5.4 No client changes needed
The chat widget (`AIConsultantWidget`) calls `/api/chat`, which calls `chatConsultant()` server-side. The client bundle never sees the API key.

### 5.5 Verify
After deploying, open `/`, click "Falar com Consultor Virtual", and send a message. The reply should come from OpenAI. Check Vercel Runtime Logs to confirm OpenAI is being invoked.

---

## 6. Maintenance

### 6.1 Backup the database
**Supabase Dashboard → Database → Backups** — daily automatic backups are enabled by default on paid plans; for the free tier, take periodic manual snapshots.

### 6.2 Rotate the service-role key
If the `SUPABASE_SERVICE_ROLE_KEY` is ever leaked:
1. **Supabase → Project Settings → API → Reset service_role key**.
2. Update Vercel env vars.
3. Redeploy.

### 6.3 Change the admin password
Update the `ADMIN_PASSWORD` env var in Vercel and redeploy. Existing admin cookies (7-day) will stop working immediately because the cookie value is derived from the password.

### 6.4 Migrate admin auth to Supabase Auth (future)
The RLS policies are already written for the `authenticated` role. To swap:
1. Create an `admins` table or use Supabase Auth with a custom claim.
2. Replace the cookie check in `src/lib/admin-auth.ts` with a Supabase session check.
3. Update the Next.js API routes to validate the Supabase session instead of the cookie.
4. The `/admin` login page becomes a Supabase Auth sign-in form.

No schema or RLS changes are required.

---

## 7. Troubleshooting

| Symptom                                                | Likely cause                                              | Fix                                                          |
| ------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------ |
| Build fails with `Prisma could not locate the Query Engine` | Prisma client not generated                              | Add `postinstall: "prisma generate"` to package.json, or set `PRISMA_ENGINES_MIRROR`. |
| Build fails on Vercel but works locally                | Env var mismatch                                          | Verify all §2 env vars are set for the Production env in Vercel. |
| `fetch("/api/...")` returns 401 on `/admin`             | Cookie expired or `ADMIN_PASSWORD` was changed            | Log in again.                                                |
| File upload returns 500                                 | Supabase Storage bucket missing or policies not applied   | Re-run `supabase/storage.sql`.                               |
| AI Consultant doesn't reply                             | `z-ai-web-dev-sdk` unavailable in the deployment env      | Check Vercel Runtime Logs; the `ai.ts` file has a fallback reply. |
| Kanban drag-and-drop not working                        | JavaScript not loaded (hydration error)                  | Check browser console; usually a missing env var.            |

---

## 8. Rollback

To roll back a Vercel deployment:
1. **Vercel → Project → Deployments**.
2. Find the last known-good deployment.
3. Click the **⋯** menu → **Promote to Production**.

To roll back a Supabase migration (rare):
1. Write a `0003_rollback_<issue>.sql` reverting the change.
2. Run it via the SQL Editor.
3. (For schema-breaking changes) Restore from a Supabase backup.

---

**End of DEPLOYMENT.md**
