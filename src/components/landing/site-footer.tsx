"use client";

import * as React from "react";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

interface FooterLink {
  label: string;
  href: string;
}

const PROGRAM_LINKS: FooterLink[] = [
  { label: "Como Funciona", href: "#how-it-works" },
  { label: "Tipos de Parceiro", href: "#partners" },
  { label: "Áreas de Negócio", href: "#areas" },
  { label: "Benefícios", href: "#benefits" },
];

const PARTNER_LINKS: FooterLink[] = [
  { label: "Parceiro Institucional", href: "#partners" },
  { label: "Parceiro Marketing", href: "#partners" },
  { label: "Parceiro Comercial", href: "#partners" },
  { label: "Parceiro Investidor", href: "#partners" },
];

const LEGAL_LINKS: FooterLink[] = [
  { label: "Política de Privacidade", href: "#" },
  { label: "Termos", href: "#" },
];

function FooterLinkColumn({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
        {title}
      </h3>
      <ul className="flex flex-col gap-2">
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className="inline-flex min-h-9 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer
      role="contentinfo"
      className="border-t bg-background"
      aria-label="Rodapé"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand + description */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <Building2 className="size-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-sm font-semibold tracking-tight text-foreground">
                  Parceiros
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  Institucionais
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Plataforma de recrutamento de parceiros institucionais em
              Portugal. Integre projetos de comércio, formação, tecnologia e
              marketing digital já estruturados.
            </p>

            <ul className="mt-6 flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                <span>Portugal</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-primary" aria-hidden="true" />
                <a
                  href="mailto:parceiros@institucionais.pt"
                  className="transition-colors hover:text-foreground"
                >
                  parceiros@institucionais.pt
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-primary" aria-hidden="true" />
                <span>+351 210 000 000</span>
              </li>
            </ul>
          </div>

          {/* Link columns */}
          <FooterLinkColumn title="Programa" links={PROGRAM_LINKS} />
          <FooterLinkColumn title="Parceiros" links={PARTNER_LINKS} />
          <FooterLinkColumn title="Contacto" links={LEGAL_LINKS} />
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            © 2025 Programa de Parceiros Institucionais · Portugal
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="inline-flex min-h-9 items-center text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
