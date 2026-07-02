"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Check, ShieldCheck } from "lucide-react";
import { PARTNER_TYPES } from "@/lib/constants";

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1 },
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

export function PartnerTypes() {
  return (
    <section
      id="partners"
      aria-labelledby="partners-heading"
      className="relative bg-muted/30 py-16 sm:py-24"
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
            Tipos de Parceiro
          </p>
          <h2
            id="partners-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Encontre o modelo certo para si
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Quatro categorias de parceria, cada uma desenhada para um perfil,
            objetivo e nível de envolvimento específicos.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {PARTNER_TYPES.map((partner) => {
            const Icon = partner.icon;
            return (
              <motion.article
                key={partner.id}
                variants={itemVariants}
                className="group flex flex-col rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-premium"
              >
                {/* Icon + title */}
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="text-base font-semibold leading-tight tracking-tight text-foreground">
                    {partner.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {partner.description}
                </p>

                {/* Benefits */}
                <div className="mt-5">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    Benefícios
                  </p>
                  <ul className="space-y-1.5">
                    {partner.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2 text-sm text-foreground/90"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span className="leading-snug">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Requirements */}
                <div className="mt-5 border-t pt-4">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    Requisitos
                  </p>
                  <ul className="space-y-1.5">
                    {partner.requirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
