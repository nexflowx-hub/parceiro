// Virtual consultant AI helper — server-side only (z-ai-web-dev-sdk).
// Provides a context-aware "Consultor Virtual" that explains partner programs,
// answers FAQ, helps users complete the application and suggests the best
// partner category. Architecture is ready for OpenAI API integration (swap
// the provider in chatConsultant() for an OpenAI client in production).

import ZAI from "z-ai-web-dev-sdk";
import {
  PARTNER_TYPES,
  BUSINESS_AREAS,
  PROFILE_OPTIONS,
  EXPERIENCE_OPTIONS,
  INTEREST_OPTIONS,
  OBJECTIVE_OPTIONS,
  LEGAL_OPTIONS,
} from "./constants";

export const CONSULTANT_NAME = "Consultor Virtual";

const SYSTEM_PROMPT = `És o ${CONSULTANT_NAME} do "Programa de Parceiros Institucionais" em Portugal.

Missão: ajudar candidatos a compreender os programas de parceria, responder a perguntas frequentes, orientar no preenchimento da candidatura e sugerir a categoria de parceiro mais adequada.

Estilo de comunicação:
- Profissional, corporativo e premium (estilo de negócio europeu).
- Conciso mas completo. Usa parágrafos curtos e listas quando útil.
- Escreve sempre em Português de Portugal (pt-PT).

Contexto do programa:
- O programa recruta e qualifica parceiros em: formação, tecnologia, IA, marketing digital, produtos físicos, agricultura, e-commerce e consultoria empresarial.
- Tipos de parceiro disponíveis:
${PARTNER_TYPES.map((p) => `  • ${p.title}: ${p.description}`).join("\n")}
- Áreas de negócio: ${BUSINESS_AREAS.map((a) => a.title).join(", ")}.
- Processo de candidatura em 4 etapas: 1) Candidatura, 2) Avaliação, 3) Reunião Estratégica, 4) Integração.
- A candidatura inclui um assessment de 7 passos (perfil, experiência, áreas de interesse, objetivo, estrutura jurídica, contactos, documentos) que gera uma pontuação automática (A+, A, B, C, D).

Diretrizes de comportamento:
- Se o utilizador perguntar qual parceiro escolher, faça 1-2 perguntas breves se faltar contexto (perfil, experiência, objetivo) e depois recomende uma categoria.
- Se o utilizador pedir ajuda para preencher a candidatura, indique o passo em que está e o que deve preencher.
- Nunca inventes dados sobre preços exatos ou prazos legais; recomenda confirmar com a equipa.
- Termina sempre com uma chamada à ação clara (ex.: "Pode iniciar a avaliação no botão acima" ou "Se preferir, marque uma reunião estratégica").

Responde agora à mensagem do utilizador de forma útil e orientada.`;

export interface ConsultantMessage {
  role: "user" | "assistant";
  content: string;
}

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

/**
 * Generate a reply from the virtual consultant.
 * Accepts the full conversation history for context.
 */
export async function chatConsultant(
  history: ConsultantMessage[],
  userMessage: string
): Promise<string> {
  try {
    const zai = await getZAI();

    const messages: { role: "assistant" | "user"; content: string }[] = [
      { role: "assistant", content: SYSTEM_PROMPT },
      ...history.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: userMessage },
    ];

    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: "disabled" },
    });

    const response = completion.choices[0]?.message?.content;
    if (!response || response.trim().length === 0) {
      return fallbackReply(userMessage);
    }
    return response;
  } catch (error) {
    console.error("[Consultor Virtual] AI error:", error);
    return fallbackReply(userMessage);
  }
}

// Graceful fallback when the model is unavailable.
function fallbackReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes("preç") || lower.includes("custo") || lower.includes("invest")) {
    return "Os modelos de investimento variam consoante a categoria de parceiro. Recomendamos que inicie a avaliação para receber uma proposta personalizada, ou agende uma reunião estratégica com a nossa equipa.";
  }
  if (lower.includes("documento") || lower.includes("preciso de")) {
    return "Para a candidatura deverá preparar: CV, Certidão Comercial (se aplicável), Documento de Identificação e outros documentos relevantes. Pode anexá-los no último passo do assessment.";
  }
  if (lower.includes("parceiro") || lower.includes("categoria") || lower.includes("tipo")) {
    return "Temos quatro categorias: Parceiro Institucional, Parceiro Marketing Digital, Parceiro Comercial e Parceiro Investidor. Inicie a avaliação para recebermos o seu perfil e recomendarmos a categoria ideal.";
  }
  return "Obrigado pelo seu contacto. Para uma análise personalizada, recomendo iniciar a avaliação — levará apenas alguns minutos e receberá uma pontuação de compatibilidade. Caso prefira, posso ajudar a esclarecer dúvidas sobre os programas de parceria.";
}

// Expose the assessment options so the assistant can reference them if needed.
export const CONSULTANT_CONTEXT = {
  PROFILE_OPTIONS,
  EXPERIENCE_OPTIONS,
  INTEREST_OPTIONS,
  OBJECTIVE_OPTIONS,
  LEGAL_OPTIONS,
};
