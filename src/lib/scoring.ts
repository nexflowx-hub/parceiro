// Qualification scoring engine.
// Deterministic, transparent rules that map assessment answers to a score level.

import type { ScoreLevel } from "./constants";

export interface AssessmentAnswers {
  profileType: string;
  experienceLevel: string;
  interests: string[];
  objective: string;
  legalStructure: string;
}

interface ProfileWeights {
  [key: string]: number;
}

const PROFILE_WEIGHTS: ProfileWeights = {
  Empresa: 25,
  Empresário: 22,
  ENI: 18,
  "Marketing Digital": 20,
  Investidor: 24,
  Outro: 10,
};

const EXPERIENCE_WEIGHTS: ProfileWeights = {
  Nenhuma: 5,
  "Menos de 2 anos": 12,
  "2 a 5 anos": 20,
  "Mais de 5 anos": 28,
};

const LEGAL_WEIGHTS: ProfileWeights = {
  "Empresa Ativa": 22,
  "ENI Ativo": 16,
  "Ainda Não Tenho": 6,
};

const OBJECTIVE_WEIGHTS: ProfileWeights = {
  "Negócio Principal": 14,
  "Expansão Empresarial": 13,
  Investimento: 11,
  "Rendimento Adicional": 9,
};

export interface ScoreResult {
  level: ScoreLevel;
  numeric: number; // 0-100
  breakdown: { label: string; value: number }[];
}

export function computeScore(answers: AssessmentAnswers): ScoreResult {
  const profile = PROFILE_WEIGHTS[answers.profileType] ?? 10;
  const experience = EXPERIENCE_WEIGHTS[answers.experienceLevel] ?? 8;
  const legal = LEGAL_WEIGHTS[answers.legalStructure] ?? 6;
  const objective = OBJECTIVE_WEIGHTS[answers.objective] ?? 9;
  // interests: each adds a little, capped
  const interests = Math.min(answers.interests.length, 4) * 4;

  const breakdown = [
    { label: "Perfil", value: profile },
    { label: "Experiência", value: experience },
    { label: "Estrutura Jurídica", value: legal },
    { label: "Objetivo", value: objective },
    { label: "Áreas de Interesse", value: interests },
  ];

  const raw = breakdown.reduce((sum, b) => sum + b.value, 0);
  // Normalise to 0-100 (max ≈ 25+28+22+14+16 = 105)
  const numeric = Math.min(100, Math.round((raw / 105) * 100));

  let level: ScoreLevel = "D";
  if (numeric >= 85) level = "A+";
  else if (numeric >= 72) level = "A";
  else if (numeric >= 55) level = "B";
  else if (numeric >= 38) level = "C";
  else level = "D";

  return { level, numeric, breakdown };
}

// Suggest the best partner category based on answers.
export function suggestPartnerCategory(answers: AssessmentAnswers): string {
  if (answers.profileType === "Investidor" || answers.objective === "Investimento") {
    return "Parceiro Investidor";
  }
  if (answers.profileType === "Marketing Digital" || answers.interests.includes("Marketing")) {
    return "Parceiro Marketing Digital";
  }
  if (
    answers.interests.includes("Produtos Físicos") ||
    answers.interests.includes("Agricultura") ||
    answers.interests.includes("E-commerce".toLowerCase())
  ) {
    return "Parceiro Comercial";
  }
  if (answers.profileType === "Empresa" || answers.legalStructure === "Empresa Ativa") {
    return "Parceiro Institucional";
  }
  return "Parceiro Institucional";
}
