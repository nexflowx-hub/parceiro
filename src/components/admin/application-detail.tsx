"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Globe,
  FileText,
  Download,
  Loader2,
  CalendarDays,
  Briefcase,
  Target,
  Scale,
  User as UserIcon,
  Bot,
  MessageSquare,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  SCORE_META,
  KANBAN_COLUMNS,
  DOCUMENT_TYPES,
  type ScoreLevel,
} from "@/lib/constants";

// ---- shared badge helpers (duplicated across admin components for autonomy) ----

const TONE_CLASSES: Record<string, string> = {
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  green: "bg-green-100 text-green-800 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30",
  amber: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  orange: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
  red: "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
};

const STATUS_CLASSES: Record<string, string> = {
  Novo: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
  Qualificação: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  Reunião: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  Documentação: "bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30",
  Aprovado: "bg-green-100 text-green-800 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30",
  Onboarding: "bg-lime-100 text-lime-800 border-lime-200 dark:bg-lime-500/15 dark:text-lime-300 dark:border-lime-500/30",
  Rejeitado: "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
};

export function scoreBadgeClass(score: string): string {
  const tone = SCORE_META[score as ScoreLevel]?.tone ?? "slate";
  return TONE_CLASSES[tone] ?? "bg-slate-100 text-slate-700 border-slate-200";
}

export function statusBadgeClass(status: string): string {
  return STATUS_CLASSES[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
}

// ---- types ----

interface DocumentItem {
  id: string;
  fileUrl: string;
  fileType: string;
  createdAt: string;
}

interface ConversationItem {
  id: string;
  message: string;
  sender: string;
  createdAt: string;
}

interface ApplicationDetail {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  linkedin: string | null;
  website: string | null;
  profileType: string;
  experienceLevel: string;
  interests: string;
  objective: string;
  legalStructure: string;
  score: string;
  status: string;
  documents: DocumentItem[];
  conversations: ConversationItem[];
}

interface ApplicationDetailProps {
  applicationId: string | null;
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function parseInterests(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return v.map((x) => String(x));
  } catch {
    /* ignore */
  }
  return [];
}

function docTypeLabel(id: string): string {
  return DOCUMENT_TYPES.find((d) => d.id === id)?.label ?? "Documento";
}

export function ApplicationDetail({
  applicationId,
  open,
  onClose,
  onUpdated,
}: ApplicationDetailProps) {
  const [data, setData] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [localStatus, setLocalStatus] = useState<string>("");
  const { toast } = useToast();

  const load = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/applications/${applicationId}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        toast({
          title: "Sessão expirada",
          description: "Inicie sessão novamente.",
          variant: "destructive",
        });
        return;
      }
      if (!res.ok) {
        toast({
          title: "Erro",
          description: "Não foi possível carregar a candidatura.",
          variant: "destructive",
        });
        return;
      }
      const json = await res.json();
      setData(json.application);
      setLocalStatus(json.application?.status ?? "");
    } catch {
      toast({
        title: "Erro de ligação",
        description: "Verifique a sua ligação de rede.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [applicationId, toast]);

  useEffect(() => {
    if (open && applicationId) {
      setData(null);
      load();
    }
  }, [open, applicationId, load]);

  async function handleStatusChange(newStatus: string) {
    if (!data || newStatus === data.status) return;
    setSavingStatus(true);
    const prev = data.status;
    setLocalStatus(newStatus);
    try {
      const res = await fetch(`/api/admin/applications/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        toast({
          title: "Erro ao atualizar",
          description: j?.error || "Tente novamente.",
          variant: "destructive",
        });
        setLocalStatus(prev);
        return;
      }
      const json = await res.json();
      setData(json.application);
      setLocalStatus(json.application.status);
      toast({
        title: "Estado atualizado",
        description: `Candidatura movida para "${newStatus}".`,
      });
      onUpdated?.();
    } catch {
      toast({
        title: "Erro de ligação",
        variant: "destructive",
      });
      setLocalStatus(prev);
    } finally {
      setSavingStatus(false);
    }
  }

  const interests = data ? parseInterests(data.interests) : [];

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:w-[640px] sm:max-w-2xl"
      >
        {loading || !data ? (
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b p-6">
              <SheetTitle className="sr-only">A carregar candidatura</SheetTitle>
              <SheetDescription className="sr-only">
                A carregar os detalhes da candidatura.
              </SheetDescription>
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="mt-2 h-4 w-1/2" />
            </SheetHeader>
            <div className="custom-scroll flex-1 space-y-6 overflow-y-auto p-6">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-40 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <SheetHeader className="border-b p-6 pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pr-6">
                <div className="min-w-0 space-y-1.5">
                  <SheetTitle className="text-xl leading-tight">
                    {data.fullName}
                  </SheetTitle>
                  <SheetDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="size-3.5" />
                      {data.email}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3.5" />
                      {data.phone}
                    </span>
                  </SheetDescription>
                </div>
                <div className="flex flex-shrink-0 items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("px-2 py-1 text-xs font-semibold", scoreBadgeClass(data.score))}
                  >
                    Score {data.score}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn("px-2 py-1 text-xs font-semibold", statusBadgeClass(data.status))}
                  >
                    {data.status}
                  </Badge>
                </div>
              </div>
            </SheetHeader>

            {/* Scrollable body */}
            <div className="custom-scroll flex-1 space-y-6 overflow-y-auto p-6">
              {/* Contact info */}
              <section className="space-y-2">
                <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Contacto & Localização
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <InfoRow icon={<MapPin className="size-4" />} label="Localização" value={`${data.city}, ${data.country}`} />
                  <InfoRow icon={<CalendarDays className="size-4" />} label="Submetido em" value={formatDate(data.createdAt)} />
                  {data.linkedin && (
                    <a
                      href={data.linkedin.startsWith("http") ? data.linkedin : `https://${data.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:bg-accent flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm transition-colors"
                    >
                      <Linkedin className="text-muted-foreground size-4" />
                      <span className="truncate text-primary hover:underline">{data.linkedin}</span>
                    </a>
                  )}
                  {data.website && (
                    <a
                      href={data.website.startsWith("http") ? data.website : `https://${data.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:bg-accent flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-sm transition-colors"
                    >
                      <Globe className="text-muted-foreground size-4" />
                      <span className="truncate text-primary hover:underline">{data.website}</span>
                    </a>
                  )}
                </div>
              </section>

              <Separator />

              {/* Profile section */}
              <section className="space-y-2">
                <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Perfil
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <InfoRow icon={<UserIcon className="size-4" />} label="Tipo de Perfil" value={data.profileType} />
                  <InfoRow icon={<Briefcase className="size-4" />} label="Experiência" value={data.experienceLevel} />
                  <InfoRow icon={<Target className="size-4" />} label="Objetivo" value={data.objective} />
                  <InfoRow icon={<Scale className="size-4" />} label="Estrutura Legal" value={data.legalStructure} />
                </div>
              </section>

              {/* Interests */}
              {interests.length > 0 && (
                <>
                  <Separator />
                  <section className="space-y-2">
                    <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      Áreas de Interesse
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {interests.map((it) => (
                        <Badge key={it} variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                          {it}
                        </Badge>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* Documents */}
              <Separator />
              <section className="space-y-2">
                <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Documentos ({data.documents.length})
                </h3>
                {data.documents.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    Sem documentos submetidos.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {data.documents.map((doc) => (
                      <li key={doc.id}>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:bg-accent flex items-center justify-between gap-3 rounded-md border px-3 py-2 transition-colors"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileText className="text-primary size-4 shrink-0" />
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-medium">
                                {docTypeLabel(doc.fileType)}
                              </span>
                              <span className="text-muted-foreground truncate text-xs">
                                {formatDate(doc.createdAt)}
                              </span>
                            </span>
                          </span>
                          <Download className="text-muted-foreground size-4 shrink-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* AI conversation */}
              <Separator />
              <section className="space-y-3">
                <h3 className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                  <MessageSquare className="size-3.5" />
                  Conversa com Consultor IA
                </h3>
                {data.conversations.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    Sem histórico de conversa.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.conversations.map((m) => {
                      const isUser = m.sender === "user";
                      return (
                        <div
                          key={m.id}
                          className={cn(
                            "flex items-start gap-2",
                            isUser ? "justify-start" : "justify-end",
                          )}
                        >
                          {!isUser && (
                            <div className="bg-primary/10 text-primary mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                              <Bot className="size-3.5" />
                            </div>
                          )}
                          <div
                            className={cn(
                              "max-w-[80%] rounded-2xl px-3 py-2 text-sm",
                              isUser
                                ? "bg-muted rounded-bl-sm"
                                : "bg-primary text-primary-foreground rounded-br-sm",
                            )}
                          >
                            <p className="whitespace-pre-wrap break-words">{m.message}</p>
                            <p
                              className={cn(
                                "mt-1 text-[10px]",
                                isUser ? "text-muted-foreground" : "text-primary-foreground/70",
                              )}
                            >
                              {formatDate(m.createdAt)}
                            </p>
                          </div>
                          {isUser && (
                            <div className="bg-muted text-muted-foreground mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                              <UserIcon className="size-3.5" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* Status control footer */}
            <div className="border-t p-4">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="status-select"
                  className="text-muted-foreground text-sm font-medium whitespace-nowrap"
                >
                  Estado
                </label>
                <Select
                  value={localStatus}
                  onValueChange={handleStatusChange}
                  disabled={savingStatus}
                >
                  <SelectTrigger id="status-select" className="flex-1">
                    <SelectValue placeholder="Mudar estado…" />
                  </SelectTrigger>
                  <SelectContent>
                    {KANBAN_COLUMNS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                    <SelectItem value="Rejeitado">Rejeitado</SelectItem>
                  </SelectContent>
                </Select>
                {savingStatus && (
                  <Loader2 className="text-muted-foreground size-4 animate-spin" />
                )}
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                Alterar o estado atualiza a candidatura no pipeline.
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground mt-2 w-full"
                onClick={() => {
                  onClose();
                  onUpdated?.();
                }}
              >
                Fechar e atualizar lista
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5">
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span className="text-muted-foreground text-xs">{label}</span>
        <span className="truncate text-sm font-medium">{value}</span>
      </span>
    </div>
  );
}
