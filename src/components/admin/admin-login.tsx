"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface AdminLoginProps {
  onSuccess?: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) {
      toast({
        title: "Palavra-passe obrigatória",
        description: "Introduza a palavra-passe de administrador.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        toast({
          title: "Sessão iniciada",
          description: "Bem-vindo ao painel de administração.",
        });
        onSuccess?.();
      } else {
        const data = await res.json().catch(() => ({}));
        toast({
          title: "Acesso negado",
          description: data?.error || "Palavra-passe incorreta.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Erro de ligação",
        description: "Não foi possível contactar o servidor.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-grid relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-50/40 via-transparent to-transparent dark:from-emerald-950/20" />
      <Card className="relative w-full max-w-md border-border/60 shadow-premium">
        <CardHeader className="space-y-3">
          <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-xl">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <CardTitle className="text-xl">Painel de Administração</CardTitle>
            <CardDescription className="mt-1">
              Introduza a palavra-passe para aceder à gestão de candidaturas.
            </CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Palavra-passe</Label>
              <div className="relative">
                <Lock className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  A entrar…
                </>
              ) : (
                "Entrar"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground w-full"
              onClick={() => router.push("/")}
            >
              <ArrowLeft className="size-4" />
              Voltar ao site
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
