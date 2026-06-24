import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { CheckCircle, XCircle, ChevronRight, Lightbulb, AlertTriangle, Wrench, HelpCircle } from "lucide-react";
import {
  useGetQuizSession,
  useSubmitQuizAnswer,
  useCompleteQuizSession,
} from "@workspace/api-client-react";
import type { QuizQuestion } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const FORMAT_LABELS: Record<string, string> = {
  qcm: "QCM",
  vrai_faux: "VRAI / FAUX",
  association: "ASSOCIATION",
  identification: "IDENTIFICATION",
  cas_pratique: "CAS PRATIQUE",
  diagnostic: "MINI-DIAGNOSTIC",
  outil: "CHOIX D'OUTIL",
  methode: "CHOIX DE MÉTHODE",
};

export default function QuizSession() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = Number(params.sessionId);
  const [, navigate] = useLocation();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctAnswer: number | null;
    explanation: string;
    wrongExplanations?: string[];
    industrialApplication?: string | null;
    commonErrors?: string | null;
    bestPractices?: string | null;
  } | null>(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [results, setResults] = useState<unknown>(null);

  const { data: session, isLoading } = useGetQuizSession(sessionId);
  const submitAnswer = useSubmitQuizAnswer();
  const completeSession = useCompleteQuizSession();

  const questions = session?.questions ?? [];
  const currentQuestion: QuizQuestion | undefined = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  useEffect(() => {
    setSelectedIndex(null);
    setAnswered(false);
    setFeedback(null);
    setStartTime(Date.now());
  }, [currentIndex]);

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedIndex(idx);
    setAnswered(true);
    const elapsed = Math.round((Date.now() - startTime) / 1000);

    submitAnswer.mutate({
      id: sessionId,
      data: {
        questionId: currentQuestion!.id,
        answerIndex: idx,
        timeSpentSeconds: elapsed,
      }
    }, {
      onSuccess: (result) => setFeedback(result as typeof feedback),
    });
  };

  const handleSelectBool = (val: boolean) => {
    if (answered) return;
    setSelectedIndex(val ? 1 : 0);
    setAnswered(true);
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    submitAnswer.mutate({
      id: sessionId,
      data: {
        questionId: currentQuestion!.id,
        answerIndex: null,
        answerBool: val,
        timeSpentSeconds: elapsed,
      }
    }, {
      onSuccess: (result) => setFeedback(result as typeof feedback),
    });
  };

  const handleNext = () => {
    if (isLast) {
      completeSession.mutate({ id: sessionId }, {
        onSuccess: (summary) => {
          sessionStorage.setItem(`quiz_result_${sessionId}`, JSON.stringify(summary));
          navigate(`/quiz/resultats/${sessionId}`);
        },
      });
    } else {
      setCurrentIndex(i => i + 1);
    }
  };

  if (isLoading || !currentQuestion) return <QuizSessionSkeleton />;

  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isVraiFaux = currentQuestion.format === "vrai_faux";
  const isCorrect = feedback?.isCorrect ?? false;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 max-w-3xl mx-auto pb-8 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-purple-500/20 border border-purple-500/30 rounded flex items-center justify-center">
            <HelpCircle size={14} className="text-purple-400" />
          </div>
          <span className="text-xs font-mono text-muted-foreground">QUIZ EN COURS</span>
        </div>
        <span className="text-xs font-mono text-muted-foreground">{currentIndex + 1} / {questions.length}</span>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Type badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] font-mono bg-purple-500/20 border border-purple-500/30 text-purple-400 px-2 py-0.5 rounded">
          {FORMAT_LABELS[currentQuestion.format] ?? currentQuestion.format.toUpperCase()}
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">
          Niveau {currentQuestion.difficulty} • {currentQuestion.categoryName}
        </span>
      </div>

      {/* Question */}
      <div className="bg-card border border-border rounded p-4">
        <p className="text-sm leading-relaxed font-medium">{currentQuestion.question}</p>
      </div>

      {/* Answers */}
      {isVraiFaux ? (
        <div className="grid grid-cols-2 gap-3">
          {[{ label: "VRAI", val: true }, { label: "FAUX", val: false }].map(({ label, val }) => {
            const isSelected = answered && selectedIndex === (val ? 1 : 0);
            const isCorrectOpt = answered && feedback?.correctAnswer === null && feedback.isCorrect === val;
            let style = "border-border bg-card hover:border-purple-500/40";
            if (answered) {
              if (currentQuestion.correctBool === val) style = "border-emerald-500/50 bg-emerald-500/10";
              else if (isSelected) style = "border-red-500/50 bg-red-500/10";
              else style = "border-border bg-card opacity-50";
            }
            return (
              <button
                key={label}
                data-testid={`bool-option-${label.toLowerCase()}`}
                onClick={() => handleSelectBool(val)}
                disabled={answered}
                className={cn("py-4 rounded border text-sm font-bold transition-all", style)}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrectOpt = feedback !== null && feedback.correctAnswer === idx;
            const isWrongOpt = answered && isSelected && !isCorrectOpt;
            let style = "border-border bg-card hover:border-purple-500/40 hover:bg-purple-500/5";
            if (answered) {
              if (isCorrectOpt) style = "border-emerald-500/50 bg-emerald-500/10";
              else if (isWrongOpt) style = "border-red-500/50 bg-red-500/10";
              else style = "border-border bg-card opacity-50";
            }
            return (
              <button
                key={idx}
                data-testid={`answer-option-${idx}`}
                onClick={() => handleSelectOption(idx)}
                disabled={answered}
                className={cn("w-full text-left flex items-center gap-3 p-3 rounded border transition-all", style, !answered && "cursor-pointer")}
              >
                <span className={cn("shrink-0 w-6 h-6 rounded font-mono text-xs flex items-center justify-center border font-bold",
                  answered && isCorrectOpt ? "bg-emerald-500 border-emerald-400 text-white" :
                  answered && isWrongOpt ? "bg-red-500 border-red-400 text-white" :
                  "border-border text-muted-foreground bg-secondary"
                )}>
                  {answered && isCorrectOpt ? <CheckCircle size={12} /> :
                   answered && isWrongOpt ? <XCircle size={12} /> :
                   String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm">{option}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback */}
      {answered && feedback && (
        <div className={cn("rounded border p-4 space-y-3", isCorrect ? "border-emerald-500/30 bg-emerald-500/10" : "border-red-500/30 bg-red-500/10")}>
          <div className="flex items-center gap-2">
            {isCorrect ? <CheckCircle size={15} className="text-emerald-400" /> : <XCircle size={15} className="text-red-400" />}
            <span className={cn("text-sm font-bold", isCorrect ? "text-emerald-400" : "text-red-400")}>
              {isCorrect ? "BONNE RÉPONSE !" : "MAUVAISE RÉPONSE"}
            </span>
            {!isCorrect && feedback.correctAnswer !== null && (
              <span className="text-xs text-emerald-400 ml-1">✓ {currentQuestion.options[feedback.correctAnswer]}</span>
            )}
          </div>

          {feedback.explanation && (
            <div>
              <div className="flex items-center gap-1.5 mb-1"><Lightbulb size={11} className="text-amber-400" /><span className="text-[10px] font-mono text-amber-400 uppercase tracking-wide">EXPLICATION</span></div>
              <p className="text-xs text-muted-foreground leading-relaxed">{feedback.explanation}</p>
            </div>
          )}

          {!isCorrect && feedback.wrongExplanations && feedback.wrongExplanations.length > 0 && (
            <div className="border-t border-border/50 pt-2">
              <div className="text-[10px] font-mono text-red-400 uppercase tracking-wide mb-1">POURQUOI C'EST INCORRECT</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{feedback.wrongExplanations[selectedIndex ?? 0]}</p>
            </div>
          )}

          {feedback.industrialApplication && (
            <div className="border-t border-border/50 pt-2">
              <div className="flex items-center gap-1.5 mb-1"><Wrench size={11} className="text-blue-400" /><span className="text-[10px] font-mono text-blue-400 uppercase tracking-wide">APPLICATION TERRAIN</span></div>
              <p className="text-xs text-muted-foreground leading-relaxed">{feedback.industrialApplication}</p>
            </div>
          )}

          {feedback.commonErrors && (
            <div className="border-t border-border/50 pt-2">
              <div className="flex items-center gap-1.5 mb-1"><AlertTriangle size={11} className="text-amber-400" /><span className="text-[10px] font-mono text-amber-400 uppercase tracking-wide">ERREURS FRÉQUENTES</span></div>
              <p className="text-xs text-muted-foreground leading-relaxed">{feedback.commonErrors}</p>
            </div>
          )}

          {feedback.bestPractices && (
            <div className="border-t border-border/50 pt-2">
              <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wide mb-1">BONNES PRATIQUES</div>
              <p className="text-xs text-muted-foreground leading-relaxed">{feedback.bestPractices}</p>
            </div>
          )}
        </div>
      )}

      {answered && (
        <button
          data-testid="button-next-question"
          onClick={handleNext}
          disabled={completeSession.isPending}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3.5 rounded transition-colors text-sm tracking-wider uppercase"
        >
          {isLast ? (completeSession.isPending ? "CALCUL..." : "VOIR LES RÉSULTATS") : <>QUESTION SUIVANTE <ChevronRight size={14} /></>}
        </button>
      )}
    </div>
  );
}

function QuizSessionSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      <div className="flex justify-between"><Skeleton className="h-7 w-32" /><Skeleton className="h-5 w-16" /></div>
      <Skeleton className="h-2 rounded-full" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-24 rounded" />
      {[0,1,2,3].map(i => <Skeleton key={i} className="h-12 rounded" />)}
    </div>
  );
}
