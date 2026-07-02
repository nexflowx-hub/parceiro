"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  ExternalLink,
  Search,
  LayoutList,
  KanbanSquare,
  Users,
  RefreshCw,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { KANBAN_COLUMNS, type ScoreLevel } from "@/lib/constants";
import { AdminLogin } from "@/components/admin/admin-login";
import {
  ApplicationDetail,
  scoreBadgeClass,
  statusBadgeClass,
} from "@/components/admin/application-detail";
import { KanbanBoard, type KanbanApplication } from "@/components/admin/kanban-board";

interface AdminApplication {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  profileType: string;
  score: string;
  status: string;
}

const SCORE_OPTIONS: ScoreLevel[] = ["A+", "A", "B", "C", "D"];
const STATUS_OPTIONS = [...KANBAN_COLUMNS, "Rejeitado"] as const;

type View = "lista" | "pipeline";

export default function AdminPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [authed, setAuthed] = useState<boolean | null>(null);
  const [view, setView] = useState<View>("lista");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [qInput, setQInput] = useState<string>("");
  const [q, setQ] = useState<string>("");
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setQ(qInput.trim()), 300);
    return () => clearTimeout(t);
  }, [qInput]);

  const reload = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (view === "pipeline") {
      params.set("view", "kanban");
    } else if (statusFilter !== "all") {
      params.set("status", statusFilter);
    }
    if (scoreFilter !== "all") params.set("score", scoreFilter);
    if (q) params.set("q", q);

    try {
      const res = await fetch(`/api/admin/applications?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthed(false);
        setApplications([]);
        return;
      }
      if (!res.ok) {
        toast({
          title: "Erro",
          description: "Não foi possível carregar as candidaturas.",
          variant: "destructive",
        });
        return;
      }
      const json = await res.json();
      setApplications(json.applications ?? []);
      setAuthed(true);
    } catch {
      toast({
        title: "Erro de ligação",
        description: "Verifique a sua ligação de rede.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [view, statusFilter, scoreFilter, q, toast]);

  // Initial auth check
  useEffect(() => {
    reload();
  }, []);

  // Refetch on filter / view changes (only when authed)
  const firstLoad = useRef(true);
  useEffect(() => {
    if (authed !== true) return;
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    reload();
  }, [view, statusFilter, scoreFilter, q, authed, reload]);

  const kanbanApps: KanbanApplication[] = useMemo(
    () =>
      applications.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        email: a.email,
        city: a.city,
        profileType: a.profileType,
        score: a.score,
        status: a.status,
      })),
    [applications],
  );

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setAuthed(false);
    setApplications([]);
    toast({ title: "Sessão terminada" });
  }

  function handleSelect(id: string) {
    setSelectedId(id);
    setDetailOpen(true);
  }

  function handleLoginSuccess() {
    setAuthed(true);
    firstLoad.current = true;
    reload();
  }

  // Loading state during initial auth check
  if (authed === null) {
    return (
      <div className="bg-grid flex min-h-screen items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="text-primary size-6 animate-spin" />
          <p className="text-muted-foreground text-sm">A verificar acesso…</p>
        </div>
      </div>
    );
  }

  if (!authed) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-background flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
              <Users className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold sm:text-lg">
                Painel de Administração
              </h1>
              <p className="text-muted-foreground hidden text-xs sm:block">
                Gestão de candidaturas a parceiros
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/")}
            >
              <ExternalLink className="size-4" />
              <span className="hidden sm:inline">Ver site</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Terminar sessão</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {/* Filters bar */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
              <Input
                placeholder="Pesquisar por nome ou email…"
                className="pl-9"
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
              />
            </div>
            <Select value={scoreFilter} onValueChange={setScoreFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os scores</SelectItem>
                {SCORE_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    Score {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {view === "lista" && (
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os estados</SelectItem>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm tabular-nums">
              {applications.length}{" "}
              {applications.length === 1 ? "candidatura" : "candidaturas"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={reload}
              disabled={loading}
              aria-label="Atualizar"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList className="mb-4">
            <TabsTrigger value="lista">
              <LayoutList className="size-4" />
              Lista
            </TabsTrigger>
            <TabsTrigger value="pipeline">
              <KanbanSquare className="size-4" />
              Pipeline
            </TabsTrigger>
          </TabsList>

          {/* Lista view */}
          <TabsContent value="lista" className="mt-0">
            <Card className="overflow-hidden p-0">
              {loading ? (
                <div className="space-y-2 p-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="custom-scroll max-h-[70vh] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 z-10 bg-card">
                      <TableRow>
                        <TableHead className="min-w-[180px]">Nome</TableHead>
                        <TableHead className="min-w-[200px]">Email</TableHead>
                        <TableHead className="min-w-[120px]">Perfil</TableHead>
                        <TableHead className="min-w-[80px]">Score</TableHead>
                        <TableHead className="min-w-[130px]">Estado</TableHead>
                        <TableHead className="min-w-[120px]">Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((a) => (
                        <TableRow
                          key={a.id}
                          onClick={() => handleSelect(a.id)}
                          className="cursor-pointer"
                        >
                          <TableCell className="font-medium">
                            {a.fullName}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {a.email}
                          </TableCell>
                          <TableCell>
                            <span className="bg-secondary text-secondary-foreground rounded-md px-2 py-0.5 text-xs font-medium">
                              {a.profileType}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={cn(
                                "px-1.5 py-0 text-[10px] font-bold",
                                scoreBadgeClass(a.score),
                              )}
                            >
                              {a.score}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[11px] font-semibold",
                                statusBadgeClass(a.status),
                              )}
                            >
                              {a.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs">
                            {formatDateShort(a.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Pipeline view */}
          <TabsContent value="pipeline" className="mt-0">
            {loading ? (
              <KanbanBoard
                applications={[]}
                onSelect={handleSelect}
                loading
              />
            ) : (
              <KanbanBoard
                applications={kanbanApps}
                onSelect={handleSelect}
                onUpdated={reload}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto w-full max-w-7xl px-4 py-4 text-xs sm:px-6">
          Painel de Administração · Programa de Parceiros Institucionais ·{" "}
          {new Date().getFullYear()}
        </div>
      </footer>

      {/* Detail Sheet */}
      <ApplicationDetail
        applicationId={selectedId}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onUpdated={reload}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="bg-muted text-muted-foreground flex size-12 items-center justify-center rounded-full">
        <Inbox className="size-6" />
      </div>
      <div>
        <p className="font-medium">Sem candidaturas</p>
        <p className="text-muted-foreground text-sm">
          Não foram encontradas candidaturas com os filtros atuais.
        </p>
      </div>
    </div>
  );
}

function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}
