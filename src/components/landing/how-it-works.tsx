"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Handshake,
  type LucideIcon,
} from "lucide-react";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Candidatura",
    description:
      "Submeta a sua candidatura através da avaliação inteligente. Leva menos de 5 minutos e identifica o perfil de parceria mais adequado.",
    icon: FileText,
  },
  {
    number: "02",
    title: "Avaliação",
    description:
      "A nossa plataforma analisa o seu perfil, experiência e objetivos, gerando um score automático e uma recomendação de categoria.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Reunião Estratégica",
    description:
      "Candidatos aprovados são agendados com a equipa de parceiros para alinhar objetivos, áreas de atuação e modelo de colaboração.",
    icon: CalendarCheck,
  },
  {
    number: "04",
    title: "Integração",
    description:
      "Acesso a programas, ferramentas, formação e rede. Onboarding estruturado para começar a operar com confiança.",
    icon: Handshake,
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Como Funciona
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Quatro passos para se tornar parceiro
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Um processo transparente e estruturado, da candidatura à
            integração, com avaliação inteligente em todas as etapas.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Connecting line on desktop */}
          <div
            className="pointer-events-none absolute left-0 right-0 top-12 hidden h-px lg:block"
            style={{
              background:
                "linear-gradient(to right, transparent, var(--border) 15%, var(--border) 85%, transparent)",
            }}
            aria-hidden="true"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="group relative flex flex-col rounded-xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-premium"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="relative flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-3xl font-bold tracking-tight text-muted-foreground/30">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
