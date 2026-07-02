"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { KANBAN_COLUMNS } from "@/lib/constants";
import { scoreBadgeClass } from "@/components/admin/application-detail";

export interface KanbanApplication {
  id: string;
  fullName: string;
  email: string;
  city: string;
  profileType: string;
  score: string;
  status: string;
}

interface KanbanBoardProps {
  applications: KanbanApplication[];
  onSelect: (id: string) => void;
  onUpdated?: () => void;
  loading?: boolean;
}

export function KanbanBoard({
  applications,
  onSelect,
  onUpdated,
  loading = false,
}: KanbanBoardProps) {
  const [items, setItems] = useState<KanbanApplication[]>(applications);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    setItems(applications);
  }, [applications]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const byColumn = useMemo(() => {
    const map: Record<string, KanbanApplication[]> = {};
    for (const col of KANBAN_COLUMNS) map[col] = [];
    for (const app of items) {
      if (map[app.status]) map[app.status].push(app);
    }
    return map;
  }, [items]);

  const activeApp = activeId
    ? items.find((a) => a.id === activeId) ?? null
    : null;

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  async function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const targetColumn = String(over.id);
    const app = items.find((a) => a.id === active.id);
    if (!app || app.status === targetColumn) return;

    const prevStatus = app.status;
    // Optimistic update
    setItems((prev) =>
      prev.map((a) =>
        a.id === app.id ? { ...a, status: targetColumn } : a,
      ),
    );

    try {
      const res = await fetch(`/api/admin/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetColumn }),
      });
      if (!res.ok) {
        throw new Error("patch-failed");
      }
      onUpdated?.();
    } catch {
      // Revert
      setItems((prev) =>
        prev.map((a) =>
          a.id === app.id ? { ...a, status: prevStatus } : a,
        ),
      );
    }
  }

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto p-2">
        {KANBAN_COLUMNS.map((col) => (
          <div key={col} className="w-[280px] shrink-0 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="custom-scroll flex gap-4 overflow-x-auto p-2 pb-4">
        {KANBAN_COLUMNS.map((col) => (
          <Column
            key={col}
            name={col}
            apps={byColumn[col]}
            onSelect={onSelect}
          />
        ))}
      </div>
      <DragOverlay>
        {activeApp ? (
          <Card
            app={activeApp}
            dragging
            onSelect={() => {}}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  name,
  apps,
  onSelect,
}: {
  name: string;
  apps: KanbanApplication[];
  onSelect: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: name });

  return (
    <div className="flex w-[280px] shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="inline-block size-2 rounded-full"
            style={dotStyle(name)}
          />
          <h3 className="text-sm font-semibold">{name}</h3>
        </div>
        <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium tabular-nums">
          {apps.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "custom-scroll flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto rounded-xl border bg-muted/30 p-2 transition-colors",
          isOver && "border-primary/50 bg-primary/5 ring-primary/20 ring-1",
        )}
      >
        {apps.length === 0 ? (
          <div className="text-muted-foreground/60 flex flex-1 items-center justify-center py-8 text-xs">
            Vazio
          </div>
        ) : (
          apps.map((app) => (
            <Card key={app.id} app={app} onSelect={onSelect} />
          ))
        )}
      </div>
    </div>
  );
}

function Card({
  app,
  onSelect,
  dragging = false,
}: {
  app: KanbanApplication;
  onSelect: (id: string) => void;
  dragging?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: app.id,
      data: { status: app.status },
    });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onSelect(app.id)}
      className={cn(
        "group bg-card hover:border-primary/40 relative cursor-grab rounded-lg border p-3 shadow-sm transition-all active:cursor-grabbing",
        "hover:shadow-md",
        dragging && "shadow-lg ring-primary/20 ring-2",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight">
            {app.fullName}
          </p>
          <p className="text-muted-foreground mt-0.5 flex items-center gap-1 truncate text-xs">
            <MapPin className="size-3" />
            {app.city}
          </p>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "shrink-0 px-1.5 py-0 text-[10px] font-bold",
            scoreBadgeClass(app.score),
          )}
        >
          {app.score}
        </Badge>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-[11px] font-medium">
          {app.profileType}
        </span>
        <GripVertical className="text-muted-foreground/40 group-hover:text-muted-foreground/70 size-3.5 transition-colors" />
      </div>
      {/* hidden semantic status badge for screen readers / consistency */}
      <span className="sr-only">Estado: {app.status}</span>
      <span className="sr-only">Score: {app.score}</span>
    </div>
  );
}

/** Inline accent dot color per column — small visual cue. */
function dotStyle(name: string): React.CSSProperties {
  const colors: Record<string, string> = {
    Novo: "oklch(0.7 0.02 250)",
    Qualificação: "oklch(0.6 0.13 158)",
    Reunião: "oklch(0.75 0.15 80)",
    Documentação: "oklch(0.6 0.11 180)",
    Aprovado: "oklch(0.6 0.14 150)",
    Onboarding: "oklch(0.7 0.16 130)",
    Rejeitado: "oklch(0.6 0.2 25)",
  };
  return { backgroundColor: colors[name] ?? "oklch(0.7 0.02 250)" };
}
