// Shared platform data & types — used across landing, wizard, admin and AI.

import {
  Building2,
  Megaphone,
  ShoppingCart,
  Coins,
  GraduationCap,
  Cpu,
  Sparkles,
  Package,
  Sprout,
  Globe,
  Briefcase,
  Network,
  Headphones,
  ServerCog,
  GraduationCap as TrainIcon,
  Truck,
  Wrench,
  Bot,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type ScoreLevel = "A+" | "A" | "B" | "C" | "D";

export const SCORE_META: Record<
  ScoreLevel,
  { label: string; description: string; tone: string }
> = {
  "A+": {
    label: "Excelente Compatibilidade",
    description:
      "Perfil ideal para integração imediata. Acesso prioritário a todos os programas.",
    tone: "emerald",
  },
  A: {
    label: "Alta Compatibilidade",
    description:
      "Forte potencial de parceria. Segue para reunião estratégica de integração.",
    tone: "green",
  },
  B: {
    label: "Compatibilidade Moderada",
    description:
      "Compatível com ajustes. Acompanhamento personalizado recomendado.",
    tone: "amber",
  },
  C: {
    label: "Necessita Avaliação",
    description:
      "Requer análise adicional pela equipa de parceiros antes de avançar.",
    tone: "orange",
  },
  D: {
    label: "Não Elegível",
    description:
      "Neste momento não cumpre os requisitos mínimos. Poderá reaplicar futuramente.",
    tone: "red",
  },
};

export const CANDIDATE_STATUSES = [
  "Novo",
  "Em Avaliação",
  "Reunião Agendada",
  "Aprovado",
  "Rejeitado",
  "Onboarding",
] as const;
export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export const KANBAN_COLUMNS = [
  "Novo",
  "Qualificação",
  "Reunião",
  "Documentação",
  "Aprovado",
  "Onboarding",
] as const;
export type KanbanColumn = (typeof KANBAN_COLUMNS)[number];

export interface PartnerType {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
  benefits: string[];
  requirements: string[];
  accent: string;
}

export const PARTNER_TYPES: PartnerType[] = [
  {
    id: "institutional",
    title: "Parceiro Institucional",
    icon: Building2,
    description:
      "Instituições, câmaras, associações e entidades que pretendem integrar projetos estruturados de formação, tecnologia e comércio.",
    benefits: [
      "Acesso a programas cofinanciados",
      "Reconhecimento institucional conjunto",
      "Rede de contactsos europeia",
      "Co-branding em iniciativas",
    ],
    requirements: [
      "Entidade legalmente constituída",
      "Capacidade operacional mínima",
      "Alinhamento estratégico com os programas",
    ],
    accent: "emerald",
  },
  {
    id: "marketing",
    title: "Parceiro Marketing Digital",
    icon: Megaphone,
    description:
      "Profissionais e agências de marketing digital que querem operar campanhas, funis e automações com tecnologia própria.",
    benefits: [
      "Ferramentas de IA conversacional",
      "Comissões escalonadas",
      "Suporte técnico dedicado",
      "Formação contínua em performance",
    ],
    requirements: [
      "Experiência comprovada em digital",
      "Portfólio ou casos de estudo",
      "Disponibilidade para certificação",
    ],
    accent: "teal",
  },
  {
    id: "commercial",
    title: "Parceiro Comercial",
    icon: ShoppingCart,
    description:
      "Comerciantes e distribuidores que pretendem comercializar produtos físicos e digitais com logística integrada.",
    benefits: [
      "Catálogo de produtos pronto",
      "Logística e fulfillment",
      "Margens competitivas",
      "Apoio comercial regional",
    ],
    requirements: [
      "Estrutura comercial ativa",
      "Capacidade de stock ou dropshipping",
      "Registo fiscal adequado",
    ],
    accent: "amber",
  },
  {
    id: "investor",
    title: "Parceiro Investidor",
    icon: Coins,
    description:
      "Investidores que pretendem participar no crescimento de projetos de tecnologia, formação e comércio em expansão.",
    benefits: [
      "Acesso a projetos curados",
      "Reporting financeiro transparente",
      "Participação em rondas estratégicas",
      "Acompanhamento por consultor dedicado",
    ],
    requirements: [
      "Capacidade de investimento",
      "Perfil de risco qualificado",
      "Disponibilidade para due diligence",
    ],
    accent: "lime",
  },
];

export interface BusinessArea {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
}

export const BUSINESS_AREAS: BusinessArea[] = [
  {
    id: "formacao",
    title: "Formação e Cursos",
    icon: GraduationCap,
    description: "Cursos certificados e academias profissionais.",
  },
  {
    id: "tecnologia",
    title: "Tecnologia e IA",
    icon: Cpu,
    description: "Plataformas, automações e IA conversacional.",
  },
  {
    id: "marketing",
    title: "Marketing Digital",
    icon: Sparkles,
    description: "Funis, tráfego pago e gestão de comunidades.",
  },
  {
    id: "produtos",
    title: "Produtos Físicos",
    icon: Package,
    description: "Distribuição e comércio de bens físicos.",
  },
  {
    id: "agricultura",
    title: "Agricultura",
    icon: Sprout,
    description: "Produtos agroalimentares e bioeconomia.",
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    icon: Globe,
    description: "Lojas online e marketplaces integrados.",
  },
  {
    id: "consultoria",
    title: "Consultoria Empresarial",
    icon: Briefcase,
    description: "Apoio à transformação e crescimento.",
  },
];

export interface Benefit {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
}

export const BENEFITS: Benefit[] = [
  {
    id: "operacao",
    title: "Operação Estruturada",
    icon: Network,
    description: "Modelos de negócio prontos a operar, com processos definidos.",
  },
  {
    id: "apoio",
    title: "Apoio Comercial",
    icon: Headphones,
    description: "Equipas dedicadas ao sucesso comercial de cada parceiro.",
  },
  {
    id: "tecnologia",
    title: "Tecnologia",
    icon: ServerCog,
    description: "Plataformas e infraestrutura tecnológica incluídas.",
  },
  {
    id: "formacao",
    title: "Formação",
    icon: TrainIcon,
    description: "Capacitação contínua para equipas e parceiros.",
  },
  {
    id: "logistica",
    title: "Logística",
    icon: Truck,
    description: "Gestão de stock, fulfillment e entrega integrados.",
  },
  {
    id: "ferramentas",
    title: "Ferramentas Digitais",
    icon: Wrench,
    description: "Stack completo de ferramentas para escalar.",
  },
  {
    id: "ia",
    title: "IA Conversacional",
    icon: Bot,
    description: "Assistentes inteligentes para vendas e apoio.",
  },
  {
    id: "crescimento",
    title: "Crescimento Escalável",
    icon: TrendingUp,
    description: "Modelo desenhado para crescer de forma sustentada.",
  },
];

// Assessment wizard options
export const PROFILE_OPTIONS = [
  "Empresário",
  "Empresa",
  "ENI",
  "Marketing Digital",
  "Investidor",
  "Outro",
] as const;

export const EXPERIENCE_OPTIONS = [
  "Nenhuma",
  "Menos de 2 anos",
  "2 a 5 anos",
  "Mais de 5 anos",
] as const;

export const INTEREST_OPTIONS = [
  "Formação",
  "Tecnologia",
  "IA",
  "Marketing",
  "Produtos Físicos",
  "Agricultura",
  "Investimento",
] as const;

export const OBJECTIVE_OPTIONS = [
  "Rendimento Adicional",
  "Negócio Principal",
  "Investimento",
  "Expansão Empresarial",
] as const;

export const LEGAL_OPTIONS = [
  "Empresa Ativa",
  "ENI Ativo",
  "Ainda Não Tenho",
] as const;

export const DOCUMENT_TYPES = [
  { id: "cv", label: "CV" },
  { id: "commercial_certificate", label: "Certidão Comercial" },
  { id: "id_document", label: "Documento de Identificação" },
  { id: "other", label: "Outros" },
] as const;
