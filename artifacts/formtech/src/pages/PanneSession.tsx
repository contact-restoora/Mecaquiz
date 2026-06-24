import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { AlertTriangle, CheckCircle, XCircle, ChevronRight, Shield, Wrench, Eye, Zap, HelpCircle, BookOpen } from "lucide-react";
import {
  useGetScenarioSession,
  useGetScenario,
  useSubmitScenarioStep,
  useCompleteScenarioSession,
} from "@workspace/api-client-react";
import type { ScenarioStep } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const STEP_TYPE_ICONS: Record<string, React.ReactNode> = {
  epi: <Shield size={14} className="text-emerald-400" />,
  consignation: <Zap size={14} className="text-amber-400" />,
  inspection: <Eye size={14} className="text-blue-400" />,
  diagnostic: <HelpCircle size={14} className="text-purple-400" />,
  reparation: <Wrench size={14} className="text-orange-400" />,
  controle: <CheckCircle size={14} className="text-emerald-400" />,
  default: <ChevronRight size={14} className="text-muted-foreground" />,
};

export default function PanneSession() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = Number(params.sessionId);
  const [, navigate] = useLocation();

  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [stepFeedback, setStepFeedback] = useState<{
    isCorrect: boolean; isPartiallyCorrect: boolean;
    feedback: string; explanation?: string | null; hint?: string | null;
    scoreEarned: number; nextStep: number; sessionComplete: boolean;
  } | null>(null);
  const [startTime, setStartTime] = useState(Date.now());

  const { data: sessionData, refetch } = useGetScenarioSession(sessionId);
  const submitStep = useSubmitScenarioStep();
  const completeSession = useCompleteScenarioSession();

  const currentStepNumber = sessionData?.currentStep ?? 1;
  const scenarioId = sessionData?.scenarioId;

  const { data: scenarioDetail } = useGetScenario(scenarioId!, {
    query: { enabled: !!scenarioId }
  });

  const currentStep: ScenarioStep | undefined = scenarioDetail?.steps?.find(s => s.stepNumber === currentStepNumber);
  const totalSteps = sessionData?.totalSteps ?? (scenarioDetail?.steps?.length ?? 0);
  const progress = totalSteps > 0 ? ((currentStepNumber - 1) / totalSteps) * 100 : 0;
  const isLastStep = currentStepNumber >= totalSteps;
  const isMultiple = currentStep?.isMultipleValid ?? false;

  useEffect(() => {
    setSelectedOptions([]);
    setAnswered(false);
    setStepFeedback(null);
    setStartTime(Date.now());
  }, [currentStepNumber]);

  const toggleOption = (idx: number) => {
    if (answered) return;
    if (isMultiple) {
      setSelectedOptions(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
    } else {
      setSelectedOptions([idx]);
    }
  };

  const handleSubmit = () => {
    if (answered || selectedOptions.length === 0) return;
    setAnswered(true);
    const elapsed = Math.round((Date.now() - startTime) / 1000);

    submitStep.mutate({
      id: sessionId,
      data: {
        stepNumber: currentStepNumber,
        chosenOptions: selectedOptions,
        timeSpentSeconds: elapsed,
      }
    }, {
      onSuccess: (result) => {
        setStepFeedback(result as typeof stepFeedback);
        refetch();
      }
    });
  };

  const handleNext = () => {
    if (isLastStep || stepFeedback?.sessionComplete) {
      completeSession.mutate({ id: sessionId }, {
        onSuccess: (result) => {
          sessionStorage.setItem(`scenario_result_${sessionId}`, JSON.stringify(result));
          navigate(`/panne/resultats/${sessionId}`);
        }
      });
    } else {
      setAnswered(false);
      setSelectedOptions([]);
      setStepFeedback(null);
    }
  };

  if (!sessionData || !currentStep) return <SessionSkeleton />;

  const safetyScore = sessionData.maxScore > 0 ? Math.round((sessionData.score / sessionData.maxScore) * 100) : 0;
  const stepIcon = STEP_TYPE_ICONS[currentStep.type] ?? STEP_TYPE_ICONS.default;
  const isSecurityStep = ["epi", "consignation"].includes(currentStep.type);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 max-w-3xl mx-auto pb-8 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-amber-500/20 border border-amber-500/30 rounded flex items-center justify-center">
            <Zap size={14} className="text-amber-400" />
          </div>
          <span className="text-xs font-mono text-muted-foreground">INTERVENTION EN COURS</span>
        </div>
        <div className="text-xs font-mono text-muted-foreground">
          ÉTAPE {currentStepNumber}/{totalSteps}
        </div>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Live score */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-card border border-border rounded p-2 text-center">
          <div className="text-sm">🦺</div>
          <div className={cn("text-xs font-bold font-mono", safetyScore >= 70 ? "text-emerald-400" : safetyScore >= 50 ? "text-amber-400" : "text-red-400")}>{safetyScore}%</div>
          <div className="text-[9px] text-muted-foreground">Score</div>
        </div>
        <div className="bg-card border border-border rounded p-2 text-center">
          <div className="text-sm">📊</div>
          <div className="text-xs font-bold font-mono text-blue-400">{currentStepNumber}/{totalSteps}</div>
          <div className="text-[9px] text-muted-foreground">Étape</div>
        </div>
        <div className="bg-card border border-border rounded p-2 text-center">
          <div className="text-sm">⏱️</div>
          <div className="text-xs font-bold font-mono text-muted-foreground">{sessionData.scenarioTitle.slice(0, 8)}..</div>
          <div className="text-[9px] text-muted-foreground">Scénario</div>
        </div>
      </div>

      {/* Step type badge */}
      <div className="flex items-center gap-2 flex-wrap">
        {stepIcon}
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wide">{currentStep.title}</span>
        {isSecurityStep && (
          <span className="text-[10px] font-mono text-red-400 flex items-center gap-1 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded">
            <AlertTriangle size={9} />SÉCURITÉ CRITIQUE
          </span>
        )}
        {isMultiple && (
          <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 rounded">PLUSIEURS RÉPONSES POSSIBLES</span>
        )}
      </div>

      {/* Step question */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <p className="text-sm font-medium leading-relaxed">{currentStep.description}</p>
        {currentStep.hint && !answered && (
          <div className="bg-secondary/60 border border-border rounded p-2.5 text-xs text-muted-foreground leading-relaxed">
            <span className="font-mono text-[10px] text-amber-400 uppercase">💡 INDICE: </span>
            {currentStep.hint}
          </div>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2">
        {currentStep.options.map((option, idx) => {
          const isSelected = selectedOptions.includes(idx);
          const isCorrectOpt = answered && currentStep.correctOptions.includes(idx);
          const isWrongOpt = answered && isSelected && !currentStep.correctOptions.includes(idx);

          let style = "border-border bg-card hover:border-amber-500/40 hover:bg-amber-500/5";
          if (answered) {
            if (isCorrectOpt) style = "border-emerald-500/50 bg-emerald-500/10";
            else if (isWrongOpt) style = "border-red-500/50 bg-red-500/10";
            else style = "border-border bg-card opacity-40";
          } else if (isSelected) {
            style = "border-amber-500/50 bg-amber-500/15";
          }

          return (
            <button
              key={idx}
              data-testid={`step-option-${idx}`}
              onClick={() => toggleOption(idx)}
              disabled={answered}
              className={cn("w-full text-left flex items-center gap-3 p-3 rounded border transition-all text-sm", style, !answered && "cursor-pointer")}
            >
              <span className={cn("shrink-0 w-5 h-5 rounded font-mono text-[10px] flex items-center justify-center border font-bold",
                answered && isCorrectOpt ? "bg-emerald-500 border-emerald-400 text-white" :
                answered && isWrongOpt ? "bg-red-500 border-red-400 text-white" :
                isSelected ? "bg-amber-500/30 border-amber-500 text-amber-300" :
                "border-border text-muted-foreground bg-secondary"
              )}>
                {answered && isCorrectOpt ? <CheckCircle size={10} /> :
                 answered && isWrongOpt ? <XCircle size={10} /> :
                 String.fromCharCode(65 + idx)}
              </span>
              {option}
            </button>
          );
        })}
      </div>

      {/* Submit button (before answering) */}
      {!answered && (
        <button
          data-testid="button-submit-step"
          onClick={handleSubmit}
          disabled={selectedOptions.length === 0 || submitStep.isPending}
          className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold py-3 rounded transition-colors text-sm tracking-wider uppercase"
        >
          {submitStep.isPending ? "VALIDATION..." : "VALIDER MA DÉCISION"}
        </button>
      )}

      {/* Feedback */}
      {answered && stepFeedback && (
        <div className={cn("rounded border p-4 space-y-3",
          stepFeedback.isCorrect ? "border-emerald-500/30 bg-emerald-500/10" :
          stepFeedback.isPartiallyCorrect ? "border-amber-500/30 bg-amber-500/10" :
          "border-red-500/30 bg-red-500/10"
        )}>
          <div className="flex items-center gap-2">
            {stepFeedback.isCorrect ? (
              <><CheckCircle size={15} className="text-emerald-400" /><span className="text-sm font-bold text-emerald-400">BONNE DÉCISION</span></>
            ) : stepFeedback.isPartiallyCorrect ? (
              <><AlertTriangle size={15} className="text-amber-400" /><span className="text-sm font-bold text-amber-400">RÉPONSE PARTIELLE</span></>
            ) : (
              <><XCircle size={15} className="text-red-400" /><span className="text-sm font-bold text-red-400">MAUVAISE DÉCISION</span></>
            )}
            <span className="ml-auto text-xs font-mono text-muted-foreground">+{stepFeedback.scoreEarned.toFixed(1)} pts</span>
          </div>

          <p className="text-xs text-muted-foreground">{stepFeedback.feedback}</p>

          {stepFeedback.explanation && (
            <div className="border-t border-border/50 pt-2">
              <div className="text-[10px] font-mono text-amber-400 uppercase tracking-wide mb-1">📖 EXPLICATION PÉDAGOGIQUE</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{stepFeedback.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Next button (after answering) */}
      {answered && (
        <button
          data-testid="button-next-step"
          onClick={handleNext}
          disabled={completeSession.isPending}
          className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3.5 rounded transition-colors text-sm tracking-wider uppercase"
        >
          {isLastStep || stepFeedback?.sessionComplete
            ? (completeSession.isPending ? "CALCUL..." : "VOIR LES RÉSULTATS")
            : <>ÉTAPE SUIVANTE <ChevronRight size={14} /></>}
        </button>
      )}
    </div>
  );
}

function SessionSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      <div className="flex justify-between"><Skeleton className="h-7 w-40" /><Skeleton className="h-5 w-16" /></div>
      <Skeleton className="h-2 rounded-full" />
      <div className="grid grid-cols-3 gap-2">{[0,1,2].map(i=><Skeleton key={i} className="h-16 rounded" />)}</div>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-24 rounded" />
      {[0,1,2,3].map(i=><Skeleton key={i} className="h-12 rounded" />)}
      <Skeleton className="h-12 rounded" />
    </div>
  );
}
