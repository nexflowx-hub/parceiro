# Parceiros Institucionais — Partner Recruitment Platform

> Plataforma premium de recrutamento e qualificação de parceiros institucionais para Portugal. Candidatos submetem candidaturas através de um wizard de avaliação de 7 passos, um Consultor Virtual (IA) orienta a escolha da categoria, e um painel de administração com Kanban gere o pipeline de qualificação. Tudo armazenado numa base de dados (SQLite em dev / Supabase Postgres em produção).

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748?logo=prisma)](https://www.prisma.io/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e?logo=supabase)](https://supabase.com/)

---

## Índice

1. [O que está feito (arquitetura técnica)](#1-o-que-está-feito)
2. [Stack tecnológico](#2-stack-tecnológico)
3. [Estrutura do projeto](#3-estrutura-do-projeto)
4. [Como ligar a uma base de dados](#4-como-ligar-a-uma-base-de-dados) ← **guia DB**
5. [Início rápido (local)](#5-início-rápido-local)
6. [Variáveis de ambiente](#6-variáveis-de-ambiente)
7. [Acesso ao painel de administração](#7-acesso-ao-painel-de-administração)
8. [Referência da API](#8-referência-da-api)
9. [Consultor Virtual (IA)](#9-consultor-virtual-ia)
10. [SEO, metadados e branding](#10-seo-metadados-e-branding)
11. [Deploy (Vercel + Supabase)](#11-deploy-vercel--supabase)

---

## 1. O que está feito

### Site público (`/`)
- **Hero** — headline "Torne-se Parceiro Institucional" com gradiente, glow esmeralda, CTAs duplos (Iniciar Avaliação / Falar com Consultor Virtual) e mockup de score A+.
- **Como Funciona** — processo de 4 passos (Candidatura → Avaliação → Reunião Estratégica → Integração).
- **Tipos de Parceiro** — 4 cartões (Institucional, Marketing Digital, Comercial, Investidor) com benefícios e requisitos.
- **Áreas de Negócio** — 7 cartões (Formação, Tecnologia/IA, Marketing, Produtos Físicos, Agricultura, E-commerce, Consultoria).
- **Benefícios** — 8 cartões.
- **Wizard de Avaliação** (7 passos): perfil → experiência → áreas de interesse (multi-select) → objetivo → estrutura jurídica → contactos → upload de documentos. Calcula um **score automático (A+/A/B/C/D)** e armazena tudo na base de dados.
- **Resultado de Qualificação** — badge de score, barra de compatibilidade 0-100, breakdown por categoria, e categoria sugerida.
- **Consultor Virtual** — widget flutuante de IA (context-aware, pt-PT) que explica programas, responde FAQ e sugere a melhor categoria de parceiro.

### Painel de administração (`/admin`)
- **Login** protegido por palavra-passe (cookie httpOnly).
- **Vista Lista** — tabela de candidaturas com filtros por score, estado e pesquisa.
- **Vista Pipeline** — Kanban board (6 colunas: Novo, Qualificação, Reunião, Documentação, Aprovado, Onboarding) com drag-and-drop (dnd-kit) que atualiza o estado.
- **Perfil do candidato** — painel lateral com contactos, perfil, áreas de interesse, documentos, histórico de conversa com a IA, e alteração de estado inline.
- Estados: Novo, Em Avaliação, Reunião Agendada, Aprovado, Rejeitado, Onboarding.

### Funcionalidades transversais
- **Dark / Light mode** (next-themes, persistido).
- **Mobile-first responsivo** (breakpoints Tailwind, menu hamburger, dialogs adaptados).
- **Animações profissionais** (framer-motion) com suporte a `prefers-reduced-motion`.
- **SEO otimizado** — metadados completos, OpenGraph, Twitter Cards, sitemap.xml, robots.txt, manifest, JSON-LD.
- **Branding** — logo, favicon (16/32/SVG), apple-touch-icon, OG image 1200×630.

---

## 2. Stack tecnológico

| Camada | Tecnologia |
|---|---|
| Framework | **Next.js 16** (App Router, Server Components) |
| Linguagem | **TypeScript 5** (strict) |
| UI | **Tailwind CSS 4** + **shadcn/ui** (componentes Radix) + **lucide-react** (ícones) |
| Animações | **framer-motion** (com `MotionConfig reducedMotion="user"`) |
| Estado | **Zustand** (UI store) + fetch nativo |
| Base de dados | **Prisma ORM** — SQLite (dev) / Postgres (prod via Supabase) |
| IA | **z-ai-web-dev-sdk** (server-only) — arquitetura pronta para OpenAI |
| Tema | **next-themes** (dark/light) |
| Drag-and-drop | **@dnd-kit/core** + **@dnd-kit/sortable** (Kanban) |
| Deploy | **Vercel** (Next.js standalone) |

---

## 3. Estrutura do projeto

```
src/
├── app/
│   ├── layout.tsx              # Root layout: SEO metadata, ThemeProvider, JSON-LD
│   ├── page.tsx                # Landing page (compõe todas as secções + overlays)
│   ├── globals.css             # Tema esmeralda (light/dark), utilitários premium
│   ├── icon.svg                # Favicon SVG (gerado por convenção Next.js)
│   ├── sitemap.ts              # sitemap.xml dinâmico
│   ├── robots.ts               # robots.txt dinâmico (disallow /admin, /api)
│   ├── manifest.ts             # PWA manifest (theme_color esmeralda)
│   ├── admin/
│   │   └── page.tsx            # Painel de administração (login + dashboard + Kanban)
│   └── api/
│       ├── applications/route.ts          # POST (criar candidatura) + GET (listar)
│       ├── applications/[id]/route.ts     # GET (detalhe) + PATCH (atualizar estado)
│       ├── upload/route.ts                # POST upload de documentos
│       ├── chat/route.ts                  # POST → Consultor Virtual (IA)
│       ├── conversations/route.ts         # GET histórico de conversas
│       └── admin/
│           ├── login/route.ts             # POST login (cookie httpOnly)
│           ├── logout/route.ts            # POST logout
│           └── applications/[route + [id]] # APIs protegidas do admin
├── components/
│   ├── landing/                # Hero, HowItWorks, PartnerTypes, BusinessAreas, Benefits, Header, Footer
│   ├── assessment/             # AssessmentWizard (7 passos) + QualificationResult
│   ├── ai-consultant/          # AIConsultantWidget (FAB + chat panel)
│   ├── admin/                  # AdminLogin, ApplicationDetail, KanbanBoard
│   ├── reveal.tsx              # Wrapper de animação reutilizável (reduced-motion aware)
│   ├── theme-provider.tsx      # next-themes + MotionConfig
│   └── ui/                     # shadcn/ui (já instalado)
├── lib/
│   ├── db.ts                   # Cliente Prisma (singleton)
│   ├── constants.ts            # Dados partilhados (partner types, áreas, opções, score meta)
│   ├── scoring.ts              # Motor de pontuação → A+/A/B/C/D
│   ├── ai.ts                   # Consultor Virtual (z-ai-web-dev-sdk, server-only)
│   ├── admin-auth.ts           # Helpers de auth do admin
│   ├── motion.ts               # Variants de animação partilhadas
│   ├── ui-store.ts             # Zustand store (abrir wizard / consultor)
│   └── utils.ts                # cn() helper
└── prisma/
    └── schema.prisma           # Schema: Application, Document, Conversation

supabase/
├── migrations/
│   ├── 0001_init.sql           # Schema Postgres (tabelas + índices + FKs)
│   └── 0002_rls_policies.sql   # Row Level Security (anon INSERT, auth CRUD)
├── seed.sql                    # Dados de demonstração
└── storage.sql                 # Bucket "partner-documents" + policies
```

---

## 4. Como ligar a uma base de dados

A aplicação usa **Prisma ORM**, por isso funciona com **qualquer base de dados suportada pelo Prisma** mudando apenas a `DATABASE_URL` e o `provider` no schema. Vêm duas configurações prontas:

### Opção A — SQLite (desenvolvimento local, zero config) ✅ padrão

Já configurada. Não precisa de instalar nada.

```env
# .env
DATABASE_URL="file:./dev.db"
```

```prisma
// prisma/schema.prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

```bash
bun run db:push    # cria as tabelas no ficheiro SQLite
```

> Limitação do SQLite: o campo `interests` é guardado como string JSON (SQLite não tem tipo lista nativo). A app faz `JSON.parse`/`JSON.stringify` automaticamente.

### Opção B — Supabase Postgres (produção recomendada) 🚀

**Passo 1 — Criar projeto Supabase**
1. Ir a [supabase.com](https://supabase.com) → New Project.
2. Escolher nome, região (Europa, perto de Portugal) e palavra-passe forte.

**Passo 2 — Criar o schema**
- No Supabase Studio → **SQL Editor** → colar o conteúdo de `supabase/migrations/0001_init.sql` → Run.
- (Opcional) colar `supabase/migrations/0002_rls_policies.sql` para ativar Row Level Security.
- (Opcional) colar `supabase/storage.sql` para criar o bucket `partner-documents`.

Isto cria 3 tabelas: `applications`, `documents`, `conversations` — com chaves estrangeiras, índices e timestamps.

**Passo 3 — Obter a connection string**
- Supabase Studio → **Project Settings → Database → Connection string → URI**.
- Formato: `postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`
- Para Prisma, usar o **pooler (Transaction mode)** e adicionar `?pgbouncer=true&connection_limit=1`.

**Passo 4 — Configurar o `.env`**

```env
DATABASE_URL="postgresql://postgres.abcdefg:palavra_passe@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.abcdefg:palavra_passe@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
SUPABASE_URL="https://abcdefg.supabase.co"
SUPABASE_ANON_KEY="eyJ...anon_key..."
SUPABASE_SERVICE_ROLE_KEY="eyJ...service_role_key..."
```

**Passo 5 — Mudar o provider do Prisma para postgresql**

Editar `prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")   // necessário para migrações com PgBouncer
}
```

**Passo 6 — Sincronizar**

```bash
bun run db:push    # ou: bun run db:migrate dev --name init
```

A partir daqui, toda a app (API routes, admin, wizard) passa a ler/escrever no Postgres do Supabase **sem alterar código** — o Prisma abstrai a diferença. O campo `interests` passa a ser `jsonb` real no Postgres.

> **Upload de ficheiros:** em dev, os documentos vão para `public/uploads/`. Para usar o Storage do Supabase em produção, substitui a lógica em `src/app/api/upload/route.ts` pelo SDK `@supabase/supabase-js` (bucket `partner-documents` já definido em `supabase/storage.sql`).

### Opção C — Outra base de dados (Postgres auto-hospedado, MySQL, etc.)

Como usamos Prisma, basta:

1. Mudar `provider` no schema (`postgresql`, `mysql`, ou `mongodb`).
2. Definir `DATABASE_URL` com a string de conexão correta.
3. `bun run db:push`.

Exemplo Postgres auto-hospedado:
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/parceiros"
```

### Esquema de dados (3 tabelas)

| `applications` | `documents` | `conversations` |
|---|---|---|
| id (uuid) | id (uuid) | id (uuid) |
| created_at | application_id → applications.id (FK CASCADE) | application_id → applications.id (FK CASCADE, nullable) |
| full_name, email, phone | file_url | message |
| country, city, linkedin, website | file_type (cv\|commercial_certificate\|id_document\|other) | sender (user\|assistant) |
| profile_type, experience_level | created_at | created_at |
| interests (jsonb/text) | | |
| objective, legal_structure | | |
| **score** (A+\|A\|B\|C\|D) | | |
| **status** (Novo\|Em Avaliação\|Reunião Agendada\|Aprovado\|Rejeitado\|Onboarding) | | |

---

## 5. Início rápido (local)

Pré-requisitos: **Node.js 18+** e **Bun** ([instalar](https://bun.sh)).

```bash
# 1. Instalar dependências
bun install

# 2. Copiar variáveis de ambiente
cp .env.example .env
# (o padrão SQLite já funciona sem alterações)

# 3. Criar a base de dados + tabelas
bun run db:push

# 4. (Opcional) Dados de demonstração para o admin
bun run prisma/seed.ts

# 5. Arrancar o servidor de desenvolvimento
bun run dev
```

Abrir [http://localhost:3000](http://localhost:3000) (ou usar o painel Preview).

```bash
bun run lint      # verificar qualidade de código
bun run db:push   # sincronizar schema após editar prisma/schema.prisma
```

---

## 6. Variáveis de ambiente

Ver [`.env.example`](./.env.example) para a lista completa. As essenciais:

| Variável | Descrição | Default dev |
|---|---|---|
| `DATABASE_URL` | String de conexão Prisma (SQLite ou Postgres) | `file:./dev.db` |
| `ADMIN_PASSWORD` | Palavra-passe do painel `/admin` | `parceiros2024` |
| `NEXT_PUBLIC_SITE_URL` | URL do site (SEO/sitemap) | `https://parceiros-institucionais.pt` |
| `SUPABASE_URL` | URL do projeto Supabase (opcional em dev) | — |
| `SUPABASE_ANON_KEY` | Chave anónima do Supabase | — |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-only) | — |
| `OPENAI_API_KEY` | Para swap do Consultor Virtual para OpenAI | — |

---

## 7. Acesso ao painel de administração

1. Navegar para `/admin`.
2. Inserir a palavra-passe (default: `parceiros2024`, override via `ADMIN_PASSWORD`).
3. Um cookie httpOnly (7 dias) é definido; todas as APIs `/api/admin/*` verificam-no.

> **Produção:** esta auth é leve (demo). Para produção, integrar com Supabase Auth ou NextAuth.js — o helper está em `src/lib/admin-auth.ts`.

---

## 8. Referência da API

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/applications` | Criar candidatura (com score). Body: dados do wizard. |
| `GET` | `/api/applications` | Listar candidaturas (newest first). |
| `GET` | `/api/applications/[id]` | Detalhe + documentos + conversas. |
| `PATCH` | `/api/applications/[id]` | Atualizar estado/score. |
| `POST` | `/api/upload` | Upload de documento (FormData). |
| `POST` | `/api/chat` | Consultor Virtual (IA). Body: `{ messages, message }`. |
| `GET` | `/api/conversations?applicationId=` | Histórico de conversa de um candidato. |
| `POST` | `/api/admin/login` | Login admin. |
| `POST` | `/api/admin/logout` | Logout admin. |
| `GET` | `/api/admin/applications` | Listar (protegido) — filtros `?score=`, `?status=`, `?q=`. |
| `GET/PATCH` | `/api/admin/applications/[id]` | Detalhe/atualizar (protegido). |

---

## 9. Consultor Virtual (IA)

- Ficheiro: `src/lib/ai.ts` (server-only).
- Usa **z-ai-web-dev-sdk** com um system prompt em **pt-PT**, context-aware sobre os tipos de parceiro, áreas e processo.
- Tem fallback gracioso se o modelo falhar.
- **Arquitetura pronta para OpenAI:** para trocar, editar `chatConsultant()` em `src/lib/ai.ts` para usar o SDK OpenAI com a mesma assinatura. Definir `OPENAI_API_KEY`. O widget (`/api/chat`) não precisa de mudanças.

---

## 10. SEO, metadados e branding

- **Metadata** completa em `src/app/layout.tsx` (title template, descrição, keywords, OpenGraph, Twitter Cards, canonical).
- **JSON-LD** (`Organization`) injetado no `<head>`.
- **sitemap.xml** gerado por `src/app/sitemap.ts`.
- **robots.txt** gerado por `src/app/robots.ts` (permite `/`, bloqueia `/admin` e `/api`).
- **manifest.webmanifest** (PWA) com `theme_color` esmeralda.
- **Favicon:** `src/app/icon.svg` + `public/favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`.
- **OG image:** `public/og-image.png` (1200×630, branding esmeralda).
- **Logo:** `public/logo.svg` (marca esmeralda com glyph de rede de parceria).
- `theme-color` adapta-se a light/dark.

---

## 11. Deploy (Vercel + Supabase)

### Vercel
1. Push do repositório para GitHub.
2. Em [vercel.com](https://vercel.com) → New Project → importar o repo.
3. Framework: Next.js (auto-detectado). Build command e output já configurados (`output: "standalone"` no `next.config.ts`).
4. Definir Environment Variables (ver secção 6; usar a `DATABASE_URL` do Supabase).
5. Deploy.

### Supabase
1. Seguir a [Opção B da secção 4](#opção-b--supabase-postgres-produção-recomendada-).
2. As migrations em `supabase/migrations/` criam o schema + RLS.
3. `supabase/storage.sql` cria o bucket de documentos.

### GitHub Actions
O workflow `.github/workflows/deploy.yml` corre lint + build em cada push para `main`.

---

## Licença

MIT © Programa de Parceiros Institucionais
