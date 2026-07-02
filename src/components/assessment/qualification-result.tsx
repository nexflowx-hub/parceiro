"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Trophy,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { SCORE_META, type ScoreLevel } from "@/lib/constants";
import { useUIStore } from "@/lib/ui-store";
import type { ScoreResult } from "@/lib/scoring";
import { cn } from "@/lib/utils";

interface QualificationResultProps {
  result: ScoreResult;
  suggestedCategory: string;
  applicationId?: string;
  onClose?: () => void;
}

// Map a SCORE_META tone to concrete Tailwind class tokens.
// Emerald/green = top tier; amber = moderate; orange = needs review; red = not eligible.
const TONE_CLASSES: Record<string, {
  badgeBg: string;
  badgeText: string;
  badgeRing: string;
  glow: string;
  bar: string;
  softBg: string;
  softText: string;
}> = {
  emerald: {
    badgeBg: "bg-emerald-500",
    badgeText: "text-white",
    badgeRing: "ring-emerald-200 dark:ring-emerald-500/30",
    glow: "shadow-[0_0_0_8px_oklch(0.55_0.13_158/0.12)]",
    bar: "[&>[data-slot=progress-indicator]]:bg-emerald-500",
    softBg: "bg-emerald-50 dark:bg-emerald-500/10",
    softText: "text-emerald-700 dark:text-emerald-300",
  },
  green: {
    badgeBg: "bg-emerald-600",
    badgeText: "text-white",
    badgeRing: "ring-emerald-200 dark:ring-emerald-500/30",
    glow: "shadow-[0_0_0_8px_oklch(0.55_0.13_158/0.12)]",
    bar: "[&>[data-slot=progress-indicator]]:bg-emerald-600",
    softBg: "bg-emerald-50 dark:bg-emerald-500/10",
    softText: "text-emerald-700 dark:text-emerald-300",
  },
  amber: {
    badgeBg: "bg-amber-500",
    badgeText: "text-white",
    badgeRing: "ring-amber-200 dark:ring-amber-500/30",
    glow: "shadow-[0_0_0_8px_oklch(0.75_0.18_70/0.14)]",
    bar: "[&>[data-slot=progress-indicator]]:bg-amber-500",
    softBg: "bg-amber-50 dark:bg-amber-500/10",
    softText: "text-amber-700 dark:text-amber-300",
  },
  orange: {
    badgeBg: "bg-orange-500",
    badgeText: "text-white",
    badgeRing: "ring-orange-200 dark:ring-orange-500/30",
    glow: "shadow-[0_0_0_8px_oklch(0.7_0.18_50/0.14)]",
    bar: "[&>[data-slot=progress-indicator]]:bg-orange-500",
    softBg: "bg-orange-50 dark:bg-orange-500/10",
    softText: "text-orange-700 dark:text-orange-300",
  },
  red: {
    badgeBg: "bg-red-500",
    badgeText: "text-white",
    badgeRing: "ring-red-200 dark:ring-red-500/30",
    glow: "shadow-[0_0_0_8px_oklch(0.6_0.2_25/0.14)]",
    bar: "[&>[data-slot=progress-indicator]]:bg-red-500",
    softBg: "bg-red-50 dark:bg-red-500/10",
    softText: "text-red-700 dark:text-red-300",
  },
};

// Per-item theoretical max — keeps breakdown bars visually meaningful.
const BREAKDOWN_MAX: Record<string, number> = {
  Perfil: 25,
  Experiência: 28,
  "Estrutura Jurídica": 22,
  Objetivo: 14,
  "Áreas de Interesse": 16,
};

export function QualificationResult({
  result,
  suggestedCategory,
  applicationId,
  onClose,
}: QualificationResultProps) {
  const level = result.level as ScoreLevel;
  const meta = SCORE_META[level] ?? SCORE_META.C;
  const tone = TONE_CLASSES[meta.tone] ?? TONE_CLASSES.emerald;
  const openConsultant = useUIStore((s) => s.openConsultant);

  // "Falar com Consultor" should open the consultant and then close the
  // wizard so the two dialogs don't overlap.
  const handleConsultant = () => {
    openConsultant();
    onClose?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-6"
    >
      {/* Header — score badge + label */}
      <div className="flex flex-col items-center text-center gap-3 pt-2">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.05, type: "spring", bounce: 0.4 }}
          className={cn(
            "relative flex items-center justify-center size-24 rounded-full ring-4",
            tone.badgeBg,
            tone.badgeText,
            tone.badgeRing,
            tone.glow
          )}
        >
          <span className="text-4xl font-bold tracking-tight">{level}</span>
          <Sparkles className="absolute -top-1 -right-1 size-5 fill-white/80 text-white/80" />
        </motion.div>

        <div className="space-y-1">
          <h3 className="text-xl font-semibold">{meta.label}</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {meta.description}
          </p>
        </div>

        {applicationId ? (
          <Badge variant="outline" className="text-xs font-normal">
            Candidatura #{applicationId.slice(-6).toUpperCase()}
          </Badge>
        ) : null}
      </div>

      {/* Numeric score progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Target className="size-3.5" />
            Pontuação Global
          </span>
          <span className="font-semibold tabular-nums">
            {result.numeric}
            <span className="text-muted-foreground">/100</span>
          </span>
        </div>
        <Progress
          value={result.numeric}
          className={cn("h-2.5", tone.bar)}
        />
      </div>

      {/* Breakdown bars */}
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Detalhe da Avaliação
        </p>
        <div className="grid gap-2.5">
          {result.breakdown.map((item, idx) => {
            const max = BREAKDOWN_MAX[item.label] ?? 30;
            const pct = Math.min(100, Math.round((item.value / max) * 100));
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.05, duration: 0.25 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground/80">{item.label}</span>
                  <span className="font-medium tabular-nums text-muted-foreground">
                    {item.value}
                    <span className="text-muted-foreground/60">/{max}</span>
                  </span>
                </div>
                <Progress
                  value={pct}
                  className={cn("h-1.5", tone.bar)}
                />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Suggested partner category */}
      <Card
        className={cn(
          "border-dashed py-4 gap-3",
          tone.softBg,
          "border-foreground/10"
        )}
      >
        <CardContent className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg",
              tone.softBg,
              tone.softText
            )}
          >
            <Trophy className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Categoria Sugerida</p>
            <p className="font-semibold leading-tight truncate">
              {suggestedCategory}
            </p>
          </div>
          <CheckCircle2
            className={cn("size-5 shrink-0", tone.softText)}
          />
        </CardContent>
      </Card>

      {/* CTAs */}
      <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
        <Button
          variant="ghost"
          onClick={onClose}
          className="sm:flex-1"
        >
          Fechar
        </Button>
        <Button
          onClick={handleConsultant}
          className="sm:flex-1"
        >
          <MessageCircle className="size-4" />
          Falar com Consultor
        </Button>
      </div>
    </motion.div>
  );
}
