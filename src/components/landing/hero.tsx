"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/lib/ui-store";
import { EASE_PREMIUM } from "@/lib/motion";

const TRUST_STATS: { value: string; label: string }[] = [
  { value: "4", label: "Tipos de Parceiro" },
  { value: "7", label: "Áreas de Negócio" },
  { value: "IA", label: "Avaliação Inteligente" },
  { value: "360°", label: "Integração Estruturada" },
];

const PARTNER_CHIPS = ["Institucional", "Marketing", "Comercial", "Investidor"];

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_PREMIUM },
  },
};

/**
 * Decorative premium "score gauge" glass card shown on desktop.
 * Purely visual — built with divs.
 */
function ScoreMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.8, ease: EASE_PREMIUM, delay: 0.25 }}
      aria-hidden="true"
      className="relative mx-auto w-full max-w-sm"
    >
      {/* Floating mini card on top */}
      <div className="absolute -right-4 -top-4 z-10 hidden rounded-xl border bg-card p-3 shadow-premium sm:block">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Sparkles className="size-3.5" />
          </span>
          <div className="leading-none">
            <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Avaliação IA
            </p>
            <p className="text-xs font-semibold text-foreground">Concluída</p>
          </div>
        </div>
      </div>

      {/* Main glass card */}
      <div className="relative overflow-hidden rounded-2xl border bg-card/80 p-6 shadow-premium backdrop-blur-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Resultado da Avaliação
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Perfil de Parceiro
            </p>
          </div>
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
            Pronto
          </span>
        </div>

        {/* Score gauge */}
        <div className="flex items-center gap-5">
          <div className="relative flex size-24 items-center justify-center">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(var(--primary) 0deg, var(--primary) 295deg, color-mix(in oklch, var(--muted-foreground) 20%, transparent) 295deg, color-mix(in oklch, var(--muted-foreground) 20%, transparent) 360deg)",
              }}
            />
            <div className="absolute inset-[6px] rounded-full bg-card" />
            <div className="relative flex flex-col items-center">
              <span className="text-2xl font-bold tracking-tight text-primary">
                A+
              </span>
              <span className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                Score
              </span>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Compatibilidade</span>
              <span className="font-semibold text-foreground">82%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: "82%" }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Recomendado</span>
              <span className="font-semibold text-foreground">Imediato</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary/70"
                style={{ width: "95%" }}
              />
            </div>
          </div>
        </div>

        {/* Partner chips */}
        <div className="mt-6 border-t pt-4">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Tipos de Parceiro Disponíveis
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PARTNER_CHIPS.map((chip) => (
              <span
                key={chip}
                className="rounded-md border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-foreground/80"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function Hero() {
  const openWizard = useUIStore((s) => s.openWizard);
  const openConsultant = useUIStore((s) => s.openConsultant);

  return (
    <section
      id="top"
      className="relative overflow-hidden"
      aria-label="Apresentação do programa"
    >
      {/* Background grid */}
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-60"
        style={{
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      {/* Emerald radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 20% 10%, color-mix(in oklch, var(--primary) 22%, transparent), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full opacity-40 blur-3xl"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--primary) 35%, transparent), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col items-start"
        >
          {/* Eyebrow badge */}
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Programa de Parceiros Institucionais
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={itemVariants}
            className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Torne-se{" "}
            <span className="text-gradient">Parceiro Institucional</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Participe numa rede de negócios em expansão nas áreas de formação,
            tecnologia, comércio eletrónico e marketing digital — com projetos
            já estruturados e prontos a operar.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          >
            <Button
              type="button"
              size="lg"
              className="h-12 px-6 text-base"
              onClick={openWizard}
            >
              Iniciar Avaliação
              <ArrowRight className="size-4" />
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="h-12 px-6 text-base"
              onClick={openConsultant}
            >
              <MessageSquare className="size-4" />
              Falar com Consultor Virtual
            </Button>
          </motion.div>

          {/* Trust stats */}
          <motion.dl
            variants={itemVariants}
            className="mt-10 grid w-full grid-cols-2 gap-4 border-t pt-6 sm:grid-cols-4 sm:gap-6"
          >
            {TRUST_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="text-2xl font-bold tracking-tight text-foreground">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-xs text-muted-foreground">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* Decorative score mockup */}
        <div className="relative">
          <ScoreMockup />
        </div>
      </div>
    </section>
  );
}
