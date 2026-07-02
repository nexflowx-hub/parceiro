-- ============================================================================
-- Partner Recruitment Platform — Row Level Security (RLS) policies
-- Migration: 0002_rls_policies.sql
--
-- Design rationale
-- ----------------
-- The Next.js app talks to Supabase via two roles:
--   1. anon          — used by the public site when a candidate is filling out
--                      the assessment wizard or chatting with the AI consultant.
--                      Anonymous users must be able to SUBMIT applications,
--                      upload documents and persist chat messages. They must
--                      NOT be able to read other candidates' data.
--   2. authenticated — used by the admin CRM. Authenticated users (admins)
--                      have full read/write access to all partner data.
--
-- Production deployment note
-- --------------------------
-- In the current Next.js codebase, all DB access goes through Prisma using the
-- service role key (server-side only). RLS therefore does not gate the admin
-- panel today — these policies are a defence-in-depth layer for any future
-- client-side Supabase calls (e.g. the chat widget persisting directly) and
-- for the day admin auth migrates from cookie-based to Supabase Auth.
--
-- Idempotent: DROP POLICY IF EXISTS before each CREATE.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Enable RLS on all three tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.applications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- applications
-- ----------------------------------------------------------------------------

-- anon can INSERT a new application (public submission via the wizard).
DROP POLICY IF EXISTS "applications_anon_insert" ON public.applications;
CREATE POLICY "applications_anon_insert"
    ON public.applications
    FOR INSERT
    TO anon
    WITH CHECK (true);
COMMENT ON POLICY "applications_anon_insert" ON public.applications IS
    'Public candidates can submit applications via the assessment wizard (anon INSERT).';

-- authenticated (admin) can read all applications.
DROP POLICY IF EXISTS "applications_auth_select" ON public.applications;
CREATE POLICY "applications_auth_select"
    ON public.applications
    FOR SELECT
    TO authenticated
    USING (true);
COMMENT ON POLICY "applications_auth_select" ON public.applications IS
    'Admins (authenticated) can read all applications for the CRM.';

-- authenticated (admin) can update applications (status, score, ...).
DROP POLICY IF EXISTS "applications_auth_update" ON public.applications;
CREATE POLICY "applications_auth_update"
    ON public.applications
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);
COMMENT ON POLICY "applications_auth_update" ON public.applications IS
    'Admins (authenticated) can update application status / score.';

-- authenticated (admin) can delete applications.
DROP POLICY IF EXISTS "applications_auth_delete" ON public.applications;
CREATE POLICY "applications_auth_delete"
    ON public.applications
    FOR DELETE
    TO authenticated
    USING (true);
COMMENT ON POLICY "applications_auth_delete" ON public.applications IS
    'Admins (authenticated) can delete applications.';

-- ----------------------------------------------------------------------------
-- documents
-- ----------------------------------------------------------------------------

-- anon can INSERT documents (uploaded during the wizard, before submission).
DROP POLICY IF EXISTS "documents_anon_insert" ON public.documents;
CREATE POLICY "documents_anon_insert"
    ON public.documents
    FOR INSERT
    TO anon
    WITH CHECK (true);
COMMENT ON POLICY "documents_anon_insert" ON public.documents IS
    'Candidates can attach documents to their application during submission.';

-- authenticated (admin) can read all documents (download in CRM detail view).
DROP POLICY IF EXISTS "documents_auth_select" ON public.documents;
CREATE POLICY "documents_auth_select"
    ON public.documents
    FOR SELECT
    TO authenticated
    USING (true);
COMMENT ON POLICY "documents_auth_select" ON public.documents IS
    'Admins can read (download) all documents.';

-- authenticated (admin) can delete documents (remove uploaded files).
DROP POLICY IF EXISTS "documents_auth_delete" ON public.documents;
CREATE POLICY "documents_auth_delete"
    ON public.documents
    FOR DELETE
    TO authenticated
    USING (true);
COMMENT ON POLICY "documents_auth_delete" ON public.documents IS
    'Admins can delete documents.';

-- ----------------------------------------------------------------------------
-- conversations
-- ----------------------------------------------------------------------------

-- anon can INSERT conversation messages (chat widget logs to DB).
DROP POLICY IF EXISTS "conversations_anon_insert" ON public.conversations;
CREATE POLICY "conversations_anon_insert"
    ON public.conversations
    FOR INSERT
    TO anon
    WITH CHECK (true);
COMMENT ON POLICY "conversations_anon_insert" ON public.conversations IS
    'AI consultant chat widget persists user/assistant messages (anon INSERT).';

-- authenticated (admin) can read all conversations (CRM detail view).
DROP POLICY IF EXISTS "conversations_auth_select" ON public.conversations;
CREATE POLICY "conversations_auth_select"
    ON public.conversations
    FOR SELECT
    TO authenticated
    USING (true);
COMMENT ON POLICY "conversations_auth_select" ON public.conversations IS
    'Admins can read all AI consultant conversations for candidate detail view.';

-- authenticated (admin) can delete conversations (GDPR / right-to-erasure).
DROP POLICY IF EXISTS "conversations_auth_delete" ON public.conversations;
CREATE POLICY "conversations_auth_delete"
    ON public.conversations
    FOR DELETE
    TO authenticated
    USING (true);
COMMENT ON POLICY "conversations_auth_delete" ON public.conversations IS
    'Admins can delete conversations (GDPR right-to-erasure).';

-- ----------------------------------------------------------------------------
-- Verification helpers (run manually to inspect)
-- ----------------------------------------------------------------------------
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
-- SELECT polname, polcmd, array_to_string(polroles, ', ') AS roles, polqual, polwithcheck
--   FROM pg_policy WHERE polrelid IN (
--     'public.applications'::regclass,
--     'public.documents'::regclass,
--     'public.conversations'::regclass
--   );

-- End of migration 0002_rls_policies.sql
