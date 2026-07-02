-- ============================================================================
-- Partner Recruitment Platform — Storage bucket & policies
-- File: supabase/storage.sql
--
-- Creates the `partner-documents` storage bucket (public read) and policies
-- allowing anonymous candidates to upload documents during the assessment
-- wizard, while only authenticated admins can delete them.
--
-- Run AFTER 0001_init.sql (tables are referenced by storage object metadata,
-- but the bucket itself does not depend on tables). Run on Supabase via the
-- SQL editor.
--
-- NOTE: Supabase Storage uses the `storage.buckets` and `storage.objects`
-- tables in the `storage` schema (managed by Supabase). RLS on those tables
-- governs who can read/write objects.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Create the bucket
--    public = true  -> files are readable by anyone with the URL (anon).
--    file_size_limit = 10 MB (matches the /api/upload route's 10 MB cap).
--    allowed_mime_types left open (CVs can be PDF/DOC, ID can be image/PDF).
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, created_at, updated_at)
VALUES (
    'partner-documents',
    'partner-documents',
    true,
    10485760,                        -- 10 MB
    now(),
    now()
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = EXCLUDED.file_size_limit,
    updated_at = now();

COMMENT ON TABLE storage.buckets IS 'Managed by Supabase. The partner-documents bucket stores candidate-uploaded files.';

-- ----------------------------------------------------------------------------
-- 2. RLS policies on storage.objects for the partner-documents bucket
-- ----------------------------------------------------------------------------

-- Enable RLS on storage.objects (Supabase enables this by default — idempotent).
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- (a) Public READ for objects in the partner-documents bucket.
--     Anyone with the file URL (anon or authenticated) can GET the file.
DROP POLICY IF EXISTS "partner_documents_public_read" ON storage.objects;
CREATE POLICY "partner_documents_public_read"
    ON storage.objects
    FOR SELECT
    TO public
    USING (bucket_id = 'partner-documents');
COMMENT ON POLICY "partner_documents_public_read" ON storage.objects IS
    'Public read access for files in the partner-documents bucket (files are accessible by URL).';

-- (b) Anon (candidate) can INSERT objects into the partner-documents bucket.
--     This lets the assessment wizard upload CV / ID / certidão before the
--     candidate has authenticated.
DROP POLICY IF EXISTS "partner_documents_anon_insert" ON storage.objects;
CREATE POLICY "partner_documents_anon_insert"
    ON storage.objects
    FOR INSERT
    TO anon
    WITH CHECK (bucket_id = 'partner-documents');
COMMENT ON POLICY "partner_documents_anon_insert" ON storage.objects IS
    'Anonymous candidates can upload documents during the assessment wizard.';

-- (c) Authenticated (admin) can UPDATE objects in partner-documents
--     (e.g. to replace or rename). Not strictly required, useful for ops.
DROP POLICY IF EXISTS "partner_documents_auth_update" ON storage.objects;
CREATE POLICY "partner_documents_auth_update"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'partner-documents')
    WITH CHECK (bucket_id = 'partner-documents');
COMMENT ON POLICY "partner_documents_auth_update" ON storage.objects IS
    'Admins can update (replace / rename) documents in partner-documents.';

-- (d) Authenticated (admin) can DELETE objects in partner-documents
--     (removing uploaded files when a candidate is rejected or for GDPR).
DROP POLICY IF EXISTS "partner_documents_auth_delete" ON storage.objects;
CREATE POLICY "partner_documents_auth_delete"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'partner-documents');
COMMENT ON POLICY "partner_documents_auth_delete" ON storage.objects IS
    'Admins can delete documents (GDPR right-to-erasure, candidate rejection).';

-- ----------------------------------------------------------------------------
-- 3. Verification helpers (run manually)
-- ----------------------------------------------------------------------------
-- List bucket:
--   SELECT id, name, public, file_size_limit FROM storage.buckets WHERE id = 'partner-documents';
-- List policies:
--   SELECT polname, polcmd, array_to_string(polroles, ', ') AS roles
--     FROM pg_policy WHERE polrelid = 'storage.objects'::regclass;

-- ----------------------------------------------------------------------------
-- 4. Storage path convention (document, not enforced by SQL)
-- ----------------------------------------------------------------------------
-- Suggested object path layout:
--   partner-documents/<application_id>/<file_type>/<uuid>.<ext>
-- e.g.
--   partner-documents/3f9c.../cv/b8a1....pdf
-- This keeps files grouped per candidate and per document type. The Next.js
-- /api/upload route can construct the path client-supplied or based on the
-- newly created application's id.

-- End of storage.sql
