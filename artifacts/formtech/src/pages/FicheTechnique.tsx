import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { ChevronDown, ChevronUp, ArrowLeft, HelpCircle, FileText, AlertTriangle, Wrench, CheckCircle, XCircle, Info, BookOpen } from "lucide-react";
import { useGetSheet, useGetCategory } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  content: string;
  defaultOpen?: boolean;
  highlight?: "warning" | "success" | "info" | "danger";
}

function Section({ title, icon, content, defaultOpen = false, highlight }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const colorMap = {
    warning: "border-amber-500/30 bg-amber-500/5",
    success: "border-emerald-500/30 bg-emerald-500/5",
    info: "border-blue-500/30 bg-blue-500/5",
    danger: "border-red-500/30 bg-red-500/5",
    default: "border-border bg-card",
  };
  const headerColorMap = {
    warning: "text-amber-400",
    success: "text-emerald-400",
    info: "text-blue-400",
    danger: "text-red-400",
    default: "text-foreground",
  };

  return (
    <div className={cn("rounded border overflow-hidden", colorMap[highlight ?? "default"])}>
      <button
        data-testid={`section-toggle-${title.toLowerCase().replace(/\s+/g, "-")}`}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors"
      >
        <div className={cn("flex items-center gap-2 text-sm font-semibold", headerColorMap[highlight ?? "default"])}>
          {icon}
          <span className="uppercase tracking-wide text-xs">{title}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
      </button>
      {open && (
        <div className="px-3 pb-3">
          <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line border-t border-border/50 pt-3">
            {content}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FicheTechnique() {
  const params = useParams<{ categoryId: string }>();
  const categoryId = Number(params.categoryId);
  const [, navigate] = useLocation();

  const { data: sheet, isLoading, error } = useGetSheet(categoryId, {
    query: { enabled: !!categoryId }
  });
  const { data: category } = useGetCategory(categoryId, {
    query: { enabled: !!categoryId }
  });

  if (isLoading) return <FicheSkeleton />;
  if (error || !sheet) {
    return (
      <div className="p-6 text-center">
        <FileText size={32} className="mx-auto mb-3 text-muted-foreground opacity-30" />
        <div className="text-sm text-muted-foreground">Fiche technique non disponible</div>
        <button onClick={() => navigate("/apprendre")} className="mt-4 text-blue-400 text-sm hover:underline">
          Retour aux catégories
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto pb-8 space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button
          data-testid="button-back-fiche"
          onClick={() => navigate("/apprendre")}
          className="mt-1 p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <div className="text-xs text-muted-foreground font-mono mb-1 flex items-center gap-1.5">
            <BookOpen size={10} />
            FICHE TECHNIQUE
          </div>
          <h1 className="text-xl font-bold text-blue-400">{sheet.categoryName}</h1>
          {category?.breadcrumb && category.breadcrumb.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 flex-wrap">
              {category.breadcrumb.map((b, i) => (
                <span key={b.id} className="flex items-center gap-1">
                  {i > 0 && <span>›</span>}
                  <span>{b.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        <Link href={`/quiz?categoryId=${categoryId}`}>
          <button data-testid="button-quiz-from-fiche" className="flex items-center gap-1.5 bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs px-3 py-2 rounded hover:bg-purple-500/30 transition-colors whitespace-nowrap">
            <HelpCircle size={12} />
            Faire le quiz
          </button>
        </Link>
      </div>

      {/* Definition highlight */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded p-4">
        <div className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-1.5">DÉFINITION</div>
        <div className="text-sm leading-relaxed">{sheet.definition}</div>
      </div>

      {/* Sections */}
      <div className="space-y-2">
        <Section title="Fonction" icon={<Info size={14} />} content={sheet.function} defaultOpen={true} highlight="info" />
        <Section title="Principe de fonctionnement" icon={<BookOpen size={14} />} content={sheet.principle} defaultOpen={true} />
        <Section title="Description technique" icon={<FileText size={14} />} content={sheet.technicalDescription} />
        <Section title="Variantes existantes" icon={<Wrench size={14} />} content={sheet.variants} />
        <Section title="Avantages" icon={<CheckCircle size={14} />} content={sheet.advantages} highlight="success" />
        <Section title="Inconvénients" icon={<XCircle size={14} />} content={sheet.disadvantages} highlight="danger" />
        <Section title="Matériaux utilisés" icon={<Info size={14} />} content={sheet.materials} />
        <Section title="Critères de choix" icon={<CheckCircle size={14} />} content={sheet.selectionCriteria} />
        <Section title="Cas d'utilisation" icon={<CheckCircle size={14} />} content={sheet.useCases} highlight="success" />
        <Section title="Cas où ne pas utiliser" icon={<XCircle size={14} />} content={sheet.nonUseCases} highlight="danger" />
        <Section title="Modes de défaillance" icon={<AlertTriangle size={14} />} content={sheet.failureModes} highlight="warning" />
        <Section title="Symptômes observables" icon={<AlertTriangle size={14} />} content={sheet.symptoms} highlight="warning" />
        <Section title="Causes possibles" icon={<AlertTriangle size={14} />} content={sheet.causes} highlight="warning" />
        <Section title="Méthodes de diagnostic" icon={<Wrench size={14} />} content={sheet.diagnosticMethods} />
        <Section title="Montage" icon={<Wrench size={14} />} content={sheet.installation} />
        <Section title="Démontage" icon={<Wrench size={14} />} content={sheet.dismounting} />
        <Section title="Erreurs fréquentes" icon={<XCircle size={14} />} content={sheet.commonErrors} highlight="danger" />
        <Section title="Fréquence de maintenance" icon={<Info size={14} />} content={sheet.maintenanceFrequency} />
        <Section title="Normes et standards" icon={<FileText size={14} />} content={sheet.standards} />
        <Section title="Sécurité" icon={<AlertTriangle size={14} />} content={sheet.safetyNotes} highlight="warning" />
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Link href={`/quiz?categoryId=${categoryId}`}>
          <button data-testid="button-quiz-bottom" className="w-full flex items-center justify-center gap-2 bg-purple-500/20 border border-purple-500/30 text-purple-400 text-sm py-3 rounded hover:bg-purple-500/30 transition-colors">
            <HelpCircle size={14} />
            Quiz sur ce sujet
          </button>
        </Link>
        <button onClick={() => navigate("/apprendre")} className="w-full flex items-center justify-center gap-2 bg-secondary border border-border text-muted-foreground text-sm py-3 rounded hover:bg-secondary/80 transition-colors">
          <BookOpen size={14} />
          Autres fiches
        </button>
      </div>
    </div>
  );
}

function FicheSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded" /><div><Skeleton className="h-6 w-48 mb-1" /><Skeleton className="h-3 w-32" /></div></div>
      <Skeleton className="h-20 rounded" />
      {[0,1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 rounded" />)}
    </div>
  );
}
