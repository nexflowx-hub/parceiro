-- ============================================================================
-- Partner Recruitment Platform — Sample seed data (PostgreSQL / Supabase)
-- File: supabase/seed.sql
--
-- Mirrors prisma/seed.ts (dev). Run AFTER 0001_init.sql and 0002_rls_policies.sql.
-- Safe to re-run: each insert is guarded by NOT EXISTS on (full_name, email).
--
-- Usage (Supabase SQL editor):
--   1. Run supabase/migrations/0001_init.sql
--   2. Run supabase/migrations/0002_rls_policies.sql
--   3. (Optional) Run this file.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Sample applications (matches the 7 demo records used in dev)
-- `id` is omitted so Postgres uses the default gen_random_uuid().
-- ----------------------------------------------------------------------------

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Ana Margarida Silva', 'ana.silva@exemplo.pt', '+351 912 345 678', 'Portugal', 'Lisboa',
       'linkedin.com/in/anasilva', NULL,
       'Empresa', 'Mais de 5 anos', '["Formação","Tecnologia"]'::jsonb, 'Expansão Empresarial', 'Empresa Ativa',
       'A+', 'Novo', now() - interval '6 days'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Ana Margarida Silva' AND a.email = 'ana.silva@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'João Pedro Costa', 'joao.costa@exemplo.pt', '+351 913 222 111', 'Portugal', 'Porto',
       NULL, 'costamarketing.pt',
       'Marketing Digital', '2 a 5 anos', '["Marketing","IA"]'::jsonb, 'Negócio Principal', 'ENI Ativo',
       'A', 'Qualificação', now() - interval '5 days'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'João Pedro Costa' AND a.email = 'joao.costa@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Mariana Ferreira', 'mariana@exemplo.pt', '+351 911 888 777', 'Portugal', 'Coimbra',
       'linkedin.com/in/marianaf', NULL,
       'ENI', 'Menos de 2 anos', '["Produtos Físicos","E-commerce"]'::jsonb, 'Rendimento Adicional', 'ENI Ativo',
       'B', 'Reunião', now() - interval '4 days'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Mariana Ferreira' AND a.email = 'mariana@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Rui Almeida', 'rui.almeida@exemplo.pt', '+351 914 555 444', 'Portugal', 'Braga',
       NULL, NULL,
       'Investidor', 'Mais de 5 anos', '["Investimento","Tecnologia"]'::jsonb, 'Investimento', 'Empresa Ativa',
       'A+', 'Documentação', now() - interval '3 days'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Rui Almeida' AND a.email = 'rui.almeida@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Sofia Mendes', 'sofia.mendes@exemplo.pt', '+351 915 666 333', 'Portugal', 'Faro',
       'linkedin.com/in/sofiam', 'agrosofia.pt',
       'Empresa', '2 a 5 anos', '["Agricultura","Produtos Físicos"]'::jsonb, 'Expansão Empresarial', 'Empresa Ativa',
       'A', 'Aprovado', now() - interval '2 days'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Sofia Mendes' AND a.email = 'sofia.mendes@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Tiago Ribeiro', 'tiago@exemplo.pt', '+351 916 777 222', 'Portugal', 'Aveiro',
       NULL, NULL,
       'Empresário', '2 a 5 anos', '["Consultoria","Tecnologia"]'::jsonb, 'Negócio Principal', 'Empresa Ativa',
       'B', 'Onboarding', now() - interval '1 day'
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Tiago Ribeiro' AND a.email = 'tiago@exemplo.pt'
);

INSERT INTO public.applications
    (full_name, email, phone, country, city, linkedin, website,
     profile_type, experience_level, interests, objective, legal_structure,
     score, status, created_at)
SELECT 'Carla Sousa', 'carla.sousa@exemplo.pt', '+351 917 111 999', 'Portugal', 'Setúbal',
       NULL, NULL,
       'Marketing Digital', 'Nenhuma', '["Marketing"]'::jsonb, 'Rendimento Adicional', 'Ainda Não Tenho',
       'C', 'Novo', now()
WHERE NOT EXISTS (
    SELECT 1 FROM public.applications a WHERE a.full_name = 'Carla Sousa' AND a.email = 'carla.sousa@exemplo.pt'
);

-- ----------------------------------------------------------------------------
-- Sample conversation for the first seeded application (Ana Margarida Silva)
-- ----------------------------------------------------------------------------
INSERT INTO public.conversations (application_id, sender, message, created_at)
SELECT a.id, 'user', 'Olá, gostaria de saber mais sobre o programa de parceiros.', now() - interval '6 days'
FROM public.applications a
WHERE a.email = 'ana.silva@exemplo.pt'
  AND NOT EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.application_id = a.id AND c.sender = 'user'
  )
LIMIT 1;

INSERT INTO public.conversations (application_id, sender, message, created_at)
SELECT a.id, 'assistant',
       'Olá! O programa integra projetos de formação, tecnologia, marketing digital e comércio. Posso ajudar a identificar a categoria certa para si.',
       now() - interval '6 days'
FROM public.applications a
WHERE a.email = 'ana.silva@exemplo.pt'
  AND NOT EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.application_id = a.id AND c.sender = 'assistant'
  )
LIMIT 1;

-- ----------------------------------------------------------------------------
-- Done
-- ----------------------------------------------------------------------------
-- Verify:
--   SELECT count(*) FROM public.applications;       -- expect 7
--   SELECT count(*) FROM public.conversations;      -- expect 2

-- End of seed.sql
