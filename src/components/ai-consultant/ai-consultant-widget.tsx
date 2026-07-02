"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/ui-store";

type Sender = "user" | "assistant";
interface Msg {
  sender: Sender;
  content: string;
}

const STORAGE_KEY = "consultant-messages";

const GREETING =
  "Olá! Sou o Consultor Virtual. Posso ajudar a escolher a categoria de parceiro ideal e orientar a sua candidatura. Como posso ajudar?";

const QUICK_REPLIES = [
  "Que tipo de parceiro sou?",
  "Que documentos preciso?",
  "Quanto custa?",
];

/**
 * Floating AI consultant widget.
 * - Self-manages visibility via `useUIStore.consultantOpen`.
 * - Renders once at the page root (mounted by the orchestrator).
 * - All AI calls go through /api/chat (server-only z-ai-web-dev-sdk).
 */
export function AIConsultantWidget() {
  const open = useUIStore((s) => s.consultantOpen);
  const openConsultant = useUIStore((s) => s.openConsultant);
  const closeConsultant = useUIStore((s) => s.closeConsultant);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load persisted conversation
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Msg[];
        if (Array.isArray(parsed)) {
          setMessages(
            parsed.filter(
              (m) =>
                m &&
                (m.sender === "user" || m.sender === "assistant") &&
                typeof m.content === "string"
            )
          );
        }
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore quota errors
    }
  }, [messages, hydrated]);

  // Auto-scroll on new messages / typing
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  // Focus input when opening
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 260);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeConsultant();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeConsultant]);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Msg = { sender: "user", content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const history = nextMessages.map((m) => ({
        role: m.sender,
        content: m.content,
      }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, message: trimmed }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(errBody?.error || "Falha na comunicação");
      }

      const data = (await res.json()) as { reply?: string };
      const reply = (data.reply ?? "").trim();
      if (!reply) throw new Error("Sem resposta do consultor");

      setMessages((prev) => [
        ...prev,
        { sender: "assistant", content: reply },
      ]);
    } catch (err) {
      console.error("[Consultor Virtual]", err);
      toast.error("Não foi possível obter resposta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  }

  const showGreeting = hydrated && messages.length === 0;
  const showQuickReplies = showGreeting && !loading;

  return (
    <>
      <Toaster position="top-center" richColors closeButton />

      {/* Floating action button */}
      <motion.button
        type="button"
        aria-label={open ? "Fechar Consultor Virtual" : "Abrir Consultor Virtual"}
        aria-expanded={open}
        onClick={() => (open ? closeConsultant() : openConsultant())}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className={cn(
          "fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full",
          "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white",
          "shadow-premium focus-visible:outline-none focus-visible:ring-2",
          "focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        )}
      >
        {!open && (
          <span
            aria-hidden
            className="absolute inset-0 animate-ping rounded-full bg-emerald-500/40"
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="relative"
            >
              <X className="size-6" />
            </motion.span>
          ) : (
            <motion.span
              key="bot"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="relative"
            >
              <Bot className="size-7" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Tooltip */}
        <span
          className={cn(
            "pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md",
            "bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-md",
            "sm:block"
          )}
        >
          Consultor Virtual
        </span>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Consultor Virtual"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-border/70",
              "bg-card text-card-foreground shadow-premium",
              "bottom-24 right-5 w-[min(92vw,400px)] h-[min(70vh,600px)]"
            )}
          >
            {/* Glass header */}
            <div className="glass flex items-center gap-3 border-b border-border/60 px-4 py-3">
              <div className="relative shrink-0">
                <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm">
                  <Bot className="size-5" />
                </div>
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-emerald-500"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-tight">
                  Consultor Virtual
                </p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
                  Online · responde em segundos
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Fechar conversa"
                onClick={closeConsultant}
                className="size-8 rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <X className="size-4" />
              </Button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="custom-scroll flex-1 space-y-3 overflow-y-auto bg-background/40 p-4"
            >
              {showGreeting && (
                <MessageBubble
                  msg={{ sender: "assistant", content: GREETING }}
                />
              )}

              {messages.map((m, i) => (
                <MessageBubble key={`${i}-${m.sender}`} msg={m} />
              ))}

              {loading && <TypingIndicator />}
            </div>

            {/* Quick replies (only when conversation is empty) */}
            {showQuickReplies && (
              <div className="flex flex-wrap gap-2 border-t border-border/60 px-3 py-2.5">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input bar */}
            <div className="flex items-center gap-2 border-t border-border/60 bg-card px-3 py-3">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Escreva a sua mensagem..."
                aria-label="Mensagem para o Consultor Virtual"
                disabled={loading}
                className="h-10 flex-1 rounded-full bg-background"
                maxLength={1000}
              />
              <Button
                size="icon"
                onClick={() => handleSend(input)}
                disabled={loading || !input.trim()}
                aria-label="Enviar mensagem"
                className="size-10 shrink-0 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm hover:from-emerald-600 hover:to-emerald-800"
              >
                <Send className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Avatar() {
  return (
    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm">
      <Bot className="size-4" />
    </div>
  );
}

function MessageBubble({ msg }: { msg: Msg }) {
  const isUser = msg.sender === "user";
  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="flex justify-end"
      >
        <div className="max-w-[82%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-gradient-to-br from-emerald-500 to-emerald-700 px-3.5 py-2.5 text-sm text-white shadow-sm">
          {msg.content}
        </div>
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="flex items-start gap-2"
    >
      <Avatar />
      <div className="max-w-[82%] whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm border border-border/60 bg-card px-3.5 py-2.5 text-sm text-card-foreground shadow-sm">
        {msg.content}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2" aria-live="polite">
      <Avatar />
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border/60 bg-card px-3.5 py-3 shadow-sm">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="size-1.5 animate-bounce rounded-full bg-emerald-500/70"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export default AIConsultantWidget;
