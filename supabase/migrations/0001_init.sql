-- ============================================================================
-- Partner Recruitment Platform — Initial schema (PostgreSQL / Supabase)
-- Migration: 0001_init.sql
--
-- Mirrors the Prisma schema used in dev (prisma/schema.prisma):
--   - applications  (partner candidate applications + auto-computed score)
--   - documents     (uploaded assessment files: CV, certidão, ID, outros)
--   - conversations (AI consultant chat messages)
--
-- Conventions:
--   - snake_case column names (Prisma maps camelCase model fields to these)
--   - uuid primary keys (gen_random_uuid) — Supabase/Postgres native
--   - timestamptz for all timestamps
--   - jsonb for interests (array of strings)
--   - ON DELETE CASCADE for child tables (matches Prisma schema)
--
-- Idempotent: uses CREATE TABLE IF NOT EXISTS.
-- Requires: pgcrypto extension for gen_random_uuid() (enabled by default on
-- Supabase; enable explicitly on vanilla Postgres: `CREATE EXTENSION pgcrypto;`).
-- ============================================================================

-- Ensure gen_random_uuid() is available (Supabase enables pgcrypto by default).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Table: applications
-- A single partner candidate application (one per candidate/submission).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
    id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at       timestamptz NOT NULL DEFAULT now(),

    -- Identity & contact
    full_name        text        NOT NULL,
    email            text        NOT NULL,
    phone            text        NOT NULL,
    country          text        NOT NULL,
    city             text        NOT NULL,
    linkedin         text,
    website          text,

    -- Assessment answers
    profile_type     text        NOT NULL,                 -- e.g. "Empresa", "ENI", "Marketing Digital", "Investidor", "Empresário"
    experience_level text        NOT NULL,                 -- e.g. "Nenhuma", "Menos de 2 anos", "2 a 5 anos", "Mais de 5 anos"
    interests        jsonb       NOT NULL DEFAULT '[]'::jsonb,  -- array of strings, e.g. ["Tecnologia","Formação"]
    objective        text        NOT NULL,                 -- e.g. "Negócio Principal", "Expansão Empresarial", "Investimento"
    legal_structure  text        NOT NULL,                 -- e.g. "ENI Ativo", "Empresa Ativa", "Ainda Não Tenho"

    -- Auto-computed qualification result
    score            text        NOT NULL DEFAULT 'C',     -- "A+" | "A" | "B" | "C" | "D"
    status           text        NOT NULL DEFAULT 'Novo'   -- Novo | Qualificação | Reunião | Documentação | Aprovado | Onboarding | Rejeitado
);

COMMENT ON TABLE  public.applications IS 'Partner candidate applications with auto-computed qualification score.';
COMMENT ON COLUMN public.applications.interests IS 'JSON array of selected interest strings, e.g. ["Tecnologia","Formação"].';
COMMENT ON COLUMN public.applications.score     IS 'Computed qualification level: A+ | A | B | C | D.';
COMMENT ON COLUMN public.applications.status    IS 'CRM pipeline status. Rejeitado is excluded from the Kanban board.';

-- ----------------------------------------------------------------------------
-- Table: documents
-- Files uploaded during the assessment wizard (CV, commercial certificate,
-- ID document, others). Belongs to exactly one application.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.documents (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id  uuid        NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    file_url        text        NOT NULL,                  -- public URL in Supabase Storage bucket "partner-documents"
    file_type       text        NOT NULL,                  -- cv | commercial_certificate | id_document | other
    created_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.documents IS 'Documents attached to an application (CV, certidão, ID, outros).';
COMMENT ON COLUMN public.documents.file_type IS 'cv | commercial_certificate | id_document | other';

-- ----------------------------------------------------------------------------
-- Table: conversations
-- AI Consultant (Consultor Virtual) chat messages. May be anonymous
-- (application_id NULL — pre-submission chat) or scoped to an application.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
    id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id  uuid        REFERENCES public.applications(id) ON DELETE CASCADE,  -- nullable: anonymous chats
    message         text        NOT NULL,
    sender          text        NOT NULL,                  -- "user" | "assistant"
    created_at      timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE  public.conversations IS 'AI consultant (Consultor Virtual) chat messages. Anonymous chats have NULL application_id.';
COMMENT ON COLUMN public.conversations.sender IS 'user | assistant';

-- ----------------------------------------------------------------------------
-- Indexes
-- Chosen for the admin CRM query patterns:
--   - list/filter by status, score
--   - order by created_at (newest first)
--   - join documents/conversations by application_id
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_applications_status     ON public.applications (status);
CREATE INDEX IF NOT EXISTS idx_applications_score      ON public.applications (score);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON public.applications (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_documents_application_id     ON public.documents (application_id);
CREATE INDEX IF NOT EXISTS idx_conversations_application_id ON public.conversations (application_id);

-- Optional: index for filtering conversations by sender (analytics).
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON public.conversations (created_at DESC);

-- ----------------------------------------------------------------------------
-- Optional: updated_at trigger
-- Adds an updated_at column to applications and auto-maintains it on UPDATE.
-- Useful for change-tracking. Safe to skip if not needed.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name   = 'applications'
          AND column_name  = 'updated_at'
    ) THEN
        ALTER TABLE public.applications ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
    END IF;
END$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_applications_set_updated_at ON public.applications;
CREATE TRIGGER trg_applications_set_updated_at
    BEFORE UPDATE ON public.applications
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

COMMENT ON COLUMN public.applications.updated_at IS 'Last modification timestamp (auto-maintained by trigger).';

-- End of migration 0001_init.sql
