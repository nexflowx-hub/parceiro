"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Building2, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { useUIStore } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Como Funciona", href: "#how-it-works" },
  { label: "Parceiros", href: "#partners" },
  { label: "Áreas", href: "#areas" },
  { label: "Benefícios", href: "#benefits" },
];

function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      className={cn(
        "group flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        className,
      )}
      aria-label="Programa de Parceiros Institucionais — início"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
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
    </a>
  );
}

function NavLink({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  return (
    <a
      href={item.href}
      onClick={onNavigate}
      className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:min-h-0"
    >
      {item.label}
    </a>
  );
}

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const openWizard = useUIStore((s) => s.openWizard);

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-40 w-full border-b glass"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        {/* Desktop nav */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />

          {/* Desktop CTA */}
          <Button
            type="button"
            size="sm"
            className="hidden h-9 px-5 md:inline-flex"
            onClick={openWizard}
          >
            Iniciar Avaliação
          </Button>

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11 text-foreground md:hidden"
                aria-label="Abrir menu de navegação"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader className="px-6 pt-6">
                <SheetTitle className="text-left">Navegação</SheetTitle>
              </SheetHeader>
              <nav
                aria-label="Navegação móvel"
                className="flex flex-col gap-1 px-4 pt-2"
              >
                {NAV_ITEMS.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <a
                      href={item.href}
                      className="inline-flex min-h-12 items-center rounded-lg px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                      {item.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto px-4 pb-6">
                <SheetClose asChild>
                  <Button
                    type="button"
                    size="lg"
                    className="h-12 w-full"
                    onClick={() => {
                      setOpen(false);
                      openWizard();
                    }}
                  >
                    Iniciar Avaliação
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
