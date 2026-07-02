"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Upload,
  FileText,
  X,
  User,
  Briefcase,
  Sparkles,
  Target,
  Building2,
  Mail,
  Phone,
  Globe,
  Linkedin,
  MapPin,
  Send,
} from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/ui-store";
import {
  PROFILE_OPTIONS,
  EXPERIENCE_OPTIONS,
  INTEREST_OPTIONS,
  OBJECTIVE_OPTIONS,
  LEGAL_OPTIONS,
  DOCUMENT_TYPES,
} from "@/lib/constants";
import {
  computeScore,
  suggestPartnerCategory,
  type ScoreResult,
} from "@/lib/scoring";
import { QualificationResult } from "./qualification-result";

interface UploadedDoc {
  fileType: string;
  fileUrl: string;
  name: string;
}

const STEP_TITLES = [
  "Qual o seu perfil?",
  "Experiência Empresarial",
  "Áreas de Interesse",
  "Objetivo Principal",
  "Estrutura Jurídica",
  "Informações de Contacto",
  "Documentos",
];

const STEP_DESCRIPTIONS = [
  "Indique o tipo de perfil que melhor descreve a sua situação atual.",
  "Há quanto tempo opera neste setor ou atividade?",
  "Selecione as áreas em que tem interesse (seleção múltipla).",
  "Qual é o seu objetivo principal ao integrar o programa de parceiros?",
  "Qual é a sua situação jurídica atual?",
  "Como podemos entrar em contacto consigo?",
  "Anexe os documentos relevantes. Esta etapa é opcional.",
];

const STEP_ICONS = [User, Briefcase, Sparkles, Target, Building2, Mail, FileText];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailValid = (e: string) => EMAIL_RE.test(e.trim());

export function AssessmentWizard() {
  const wizardOpen = useUIStore((s) => s.wizardOpen);
  const closeWizard = useUIStore((s) => s.closeWizard);

  const [step, setStep] = useState(1);
  const [profileType, setProfileType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [objective, setObjective] = useState("");
  const [legalStructure, setLegalStructure] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Portugal");
  const [city, setCity] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [website, setWebsite] = useState("");

  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const [result, setResult] = useState<ScoreResult | null>(null);
  const [suggestedCategory, setSuggestedCategory] = useState("");
  const [applicationId, setApplicationId] = useState<string | undefined>(undefined);

  // Reset all wizard state to initial values.
  const resetState = () => {
    setStep(1);
    setProfileType("");
    setExperienceLevel("");
    setInterests([]);
    setObjective("");
    setLegalStructure("");
    setFullName("");
    setEmail("");
    setPhone("");
    setCountry("Portugal");
    setCity("");
    setLinkedin("");
    setWebsite("");
    setDocuments([]);
    setUploading({});
    setSubmitting(false);
    setResult(null);
    setSuggestedCategory("");
    setApplicationId(undefined);
  };

  // Reset state whenever the wizard closes (after a short delay so the
  // close animation completes without flashing empty content).
  useEffect(() => {
    if (wizardOpen) return;
    const t = window.setTimeout(resetState, 250);
    return () => window.clearTimeout(t);
  }, [wizardOpen]);

  const toggleInterest = (opt: string) => {
    setInterests((prev) =>
      prev.includes(opt) ? prev.filter((i) => i !== opt) : [...prev, opt]
    );
  };

  const canContinue = (() => {
    switch (step) {
      case 1:
        return !!profileType;
      case 2:
        return !!experienceLevel;
      case 3:
        return interests.length > 0;
      case 4:
        return !!objective;
      case 5:
        return !!legalStructure;
      case 6:
        return (
          !!fullName.trim() &&
          emailValid(email) &&
          !!phone.trim() &&
          !!city.trim()
        );
      case 7:
        return true;
      default:
        return false;
    }
  })();

  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const handleNext = () => {
    if (step === 7) {
      void handleSubmit();
    } else {
      setStep((s) => Math.min(7, s + 1));
    }
  };

  const handleFileChange = async (
    fileType: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading((p) => ({ ...p, [fileType]: true }));
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("fileType", fileType);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Não foi possível carregar o ficheiro."
        );
      }
      setDocuments((prev) => {
        const filtered = prev.filter((d) => d.fileType !== fileType);
        return [
          ...filtered,
          { fileType, fileUrl: data.fileUrl, name: file.name },
        ];
      });
      toast.success("Ficheiro carregado", { description: file.name });
    } catch (err) {
      toast.error("Erro no upload", {
        description:
          err instanceof Error ? err.message : "Tente novamente.",
      });
    } finally {
      setUploading((p) => ({ ...p, [fileType]: false }));
      // reset input value so the same file can be selected again
      e.target.value = "";
    }
  };

  const removeDoc = (fileType: string) => {
    setDocuments((prev) => prev.filter((d) => d.fileType !== fileType));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const scoreResult = computeScore({
        profileType,
        experienceLevel,
        interests,
        objective,
        legalStructure,
      });
      const category = suggestPartnerCategory({
        profileType,
        experienceLevel,
        interests,
        objective,
        legalStructure,
      });

      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim() || "Portugal",
        city: city.trim(),
        linkedin: linkedin.trim() || undefined,
        website: website.trim() || undefined,
        profileType,
        experienceLevel,
        interests: JSON.stringify(interests),
        objective,
        legalStructure,
        score: scoreResult.level,
        documents: documents.map((d) => ({
          fileType: d.fileType,
          fileUrl: d.fileUrl,
        })),
      };

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Não foi possível submeter a candidatura."
        );
      }

      setResult(scoreResult);
      setSuggestedCategory(category);
      setApplicationId(data.id);
      toast.success("Candidatura submetida!", {
        description: `Nível de qualificação: ${scoreResult.level} (${scoreResult.numeric}/100)`,
      });
    } catch (err) {
      toast.error("Erro ao submeter", {
        description:
          err instanceof Error ? err.message : "Tente novamente.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const CurrentStepIcon = STEP_ICONS[step - 1];
  const isResult = !!result;

  return (
    <>
      {/* Sonner toaster mounted here so toasts work regardless of layout */}
      <SonnerToaster richColors position="top-center" />

      <Dialog
        open={wizardOpen}
        onOpenChange={(o) => {
          if (!o) closeWizard();
        }}
      >
        <DialogContent
          className="max-w-2xl sm:max-w-2xl max-h-[90vh] p-0 gap-0 overflow-hidden flex flex-col"
        >
          {/* Header — title + progress (hidden when result is shown) */}
          <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {isResult ? (
                  <Sparkles className="size-5" />
                ) : (
                  <CurrentStepIcon className="size-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-lg font-semibold">
                  {isResult ? "Resultado da Avaliação" : STEP_TITLES[step - 1]}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                  {isResult
                    ? "Análise concluída com base nas suas respostas."
                    : STEP_DESCRIPTIONS[step - 1]}
                </DialogDescription>
              </div>
            </div>

            {!isResult && (
              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs font-medium tabular-nums text-muted-foreground shrink-0">
                  Passo {step} de 7
                </span>
                <Progress
                  value={Math.round((step / 7) * 100)}
                  className="h-1.5 flex-1"
                />
              </div>
            )}
          </DialogHeader>

          {/* Body — step content (scrollable) */}
          <div className="flex-1 overflow-y-auto custom-scroll px-6 py-5">
            {isResult ? (
              <QualificationResult
                result={result}
                suggestedCategory={suggestedCategory}
                applicationId={applicationId}
                onClose={closeWizard}
              />
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="min-h-[260px]"
                >
                  {step === 1 && (
                    <StepCards
                      options={PROFILE_OPTIONS as readonly string[]}
                      value={profileType}
                      onSelect={setProfileType}
                    />
                  )}
                  {step === 2 && (
                    <StepCards
                      options={EXPERIENCE_OPTIONS as readonly string[]}
                      value={experienceLevel}
                      onSelect={setExperienceLevel}
                    />
                  )}
                  {step === 3 && (
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map((opt) => {
                        const selected = interests.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleInterest(opt)}
                            aria-pressed={selected}
                            className={cn(
                              "rounded-full border px-4 py-2 text-sm font-medium transition-all",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                              selected
                                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                : "border-border bg-background hover:border-primary/50 hover:bg-accent/50"
                            )}
                          >
                            <span className="flex items-center gap-1.5">
                              {selected && <Check className="size-3.5" />}
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {step === 4 && (
                    <StepCards
                      options={OBJECTIVE_OPTIONS as readonly string[]}
                      value={objective}
                      onSelect={setObjective}
                    />
                  )}
                  {step === 5 && (
                    <StepCards
                      options={LEGAL_OPTIONS as readonly string[]}
                      value={legalStructure}
                      onSelect={setLegalStructure}
                    />
                  )}
                  {step === 6 && (
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="az-fullName">
                          Nome completo <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="az-fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ex.: João Silva"
                          autoComplete="name"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="az-email">
                            Email <span className="text-destructive">*</span>
                          </Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                              id="az-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="joao@empresa.pt"
                              autoComplete="email"
                              className="pl-9"
                              aria-invalid={
                                email.length > 0 && !emailValid(email)
                                  ? "true"
                                  : undefined
                              }
                            />
                          </div>
                          {email.length > 0 && !emailValid(email) && (
                            <p className="text-xs text-destructive">
                              Introduza um email válido.
                            </p>
                          )}
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="az-phone">
                            Telefone <span className="text-destructive">*</span>
                          </Label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                              id="az-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+351 912 345 678"
                              autoComplete="tel"
                              className="pl-9"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="az-country">País</Label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                              id="az-country"
                              value={country}
                              onChange={(e) => setCountry(e.target.value)}
                              className="pl-9"
                            />
                          </div>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="az-city">
                            Cidade <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="az-city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Ex.: Lisboa"
                          />
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="az-linkedin">LinkedIn</Label>
                          <div className="relative">
                            <Linkedin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                              id="az-linkedin"
                              value={linkedin}
                              onChange={(e) => setLinkedin(e.target.value)}
                              placeholder="linkedin.com/in/joao"
                              className="pl-9"
                            />
                          </div>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="az-website">Website</Label>
                          <div className="relative">
                            <Globe className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                              id="az-website"
                              value={website}
                              onChange={(e) => setWebsite(e.target.value)}
                              placeholder="www.empresa.pt"
                              className="pl-9"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {step === 7 && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground">
                        Pode anexar documentos now ou enviar mais tarde. Tamanho
                        máximo por ficheiro: 10MB.
                      </p>
                      {DOCUMENT_TYPES.map((dt) => {
                        const doc = documents.find((d) => d.fileType === dt.id);
                        const isUploading = !!uploading[dt.id];
                        return (
                          <div
                            key={dt.id}
                            className="flex items-center justify-between gap-3 rounded-lg border p-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                <FileText className="size-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium leading-tight">
                                  {dt.label}
                                </p>
                                {doc ? (
                                  <p className="text-xs text-muted-foreground truncate max-w-[180px] sm:max-w-[260px]">
                                    {doc.name}
                                  </p>
                                ) : (
                                  <p className="text-xs text-muted-foreground">
                                    Opcional
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {doc ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeDoc(dt.id)}
                                  disabled={isUploading}
                                >
                                  <X className="size-4" />
                                  Remover
                                </Button>
                              ) : (
                                <label
                                  className={cn(
                                    buttonVariants({
                                      variant: "outline",
                                      size: "sm",
                                    }),
                                    "cursor-pointer"
                                  )}
                                >
                                  <Input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleFileChange(dt.id, e)
                                    }
                                    disabled={isUploading}
                                  />
                                  {isUploading ? (
                                    <Loader2 className="size-4 animate-spin" />
                                  ) : (
                                    <Upload className="size-4" />
                                  )}
                                  Anexar
                                </label>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Footer — navigation (hidden when result is shown) */}
          {!isResult && (
            <DialogFooter className="px-6 py-4 border-t flex-row justify-between gap-2 shrink-0">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={step === 1}
              >
                <ChevronLeft className="size-4" />
                Voltar
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canContinue || submitting}
                className="min-w-[160px]"
              >
                {submitting && step === 7 ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    A submeter...
                  </>
                ) : step === 7 ? (
                  <>
                    <Send className="size-4" />
                    Submeter Avaliação
                  </>
                ) : (
                  <>
                    Continuar
                    <ChevronRight className="size-4" />
                  </>
                )}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ---------------- Small reusable single-select cards step ---------------- */

function StepCards({
  options,
  value,
  onSelect,
}: {
  options: readonly string[];
  value: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div className="grid gap-2.5">
      {options.map((opt) => {
        const selected = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onSelect(opt)}
            aria-pressed={selected}
            className={cn(
              "group flex items-center justify-between gap-3 rounded-lg border p-4 text-left transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              selected
                ? "border-primary bg-primary/5 ring-1 ring-primary shadow-sm"
                : "border-border hover:border-primary/40 hover:bg-accent/40"
            )}
          >
            <span className="font-medium text-sm sm:text-base">{opt}</span>
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-transparent group-hover:border-primary/50"
              )}
            >
              <Check className="size-3.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
