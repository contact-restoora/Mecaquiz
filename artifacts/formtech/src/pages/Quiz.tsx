import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { HelpCircle, Play, ChevronRight, Layers, BookOpen } from "lucide-react";
import { useGetCategories, useGetCategory, useCreateQuizSession } from "@workspace/api-client-react";
import type { Category } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const DIFFICULTY_LABELS = ["", "Débutant", "Novice", "Intermédiaire", "Confirmé", "Avancé"];
const QUESTION_COUNTS = [5, 10, 15, 20, 30];

export default function Quiz() {
  const [, navigate] = useLocation();
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const preselectedCategoryId = params.get("categoryId") ? Number(params.get("categoryId")) : null;

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(preselectedCategoryId);
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const createSession = useCreateQuizSession();

  const { data: rootCategories, isLoading: loadingRoot } = useGetCategories({}, {
    query: { enabled: selectedCategoryId === null }
  });
  const { data: selectedCategory, isLoading: loadingSelected } = useGetCategory(selectedCategoryId!, {
    query: { enabled: selectedCategoryId !== null }
  });

  const displayCategories = selectedCategoryId ? selectedCategory?.children : rootCategories;
  const isLoading = selectedCategoryId ? loadingSelected : loadingRoot;

  const handleLaunch = () => {
    createSession.mutate({
      data: {
        categoryId: selectedCategoryId,
        questionCount,
        difficulty: difficulty ?? undefined,
      }
    }, {
      onSuccess: (session) => navigate(`/quiz/session/${session.id}`),
    });
  };

  const handleCategoryClick = (cat: Category) => {
    if (cat.childrenCount > 0 || cat.questionCount > 0) {
      setSelectedCategoryId(cat.id);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-8 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-purple-500/20 border border-purple-500/30 rounded flex items-center justify-center">
          <HelpCircle size={16} className="text-purple-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">QUIZ</h1>
          <p className="text-xs text-muted-foreground font-mono">SÉLECTIONNEZ LE PÉRIMÈTRE ET LANCEZ</p>
        </div>
      </div>

      {/* Category selection */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-muted-foreground font-mono uppercase tracking-wider">1. PÉRIMÈTRE DU QUIZ</h2>
          {selectedCategoryId && (
            <button onClick={() => setSelectedCategoryId(null)} className="text-xs text-muted-foreground hover:text-foreground">
              Tout remettre à zéro
            </button>
          )}
        </div>

        {/* Selected scope indicator */}
        <div className={cn(
          "flex items-center gap-2 px-3 py-2 rounded border text-sm",
          selectedCategoryId ? "border-purple-500/30 bg-purple-500/10 text-purple-400" : "border-border bg-secondary text-muted-foreground"
        )}>
          <BookOpen size={14} />
          <span className="font-medium">
            {selectedCategoryId ? (selectedCategory?.name ?? "Chargement...") : "Toutes les catégories"}
          </span>
          {selectedCategory && (
            <span className="ml-auto text-xs font-mono">{selectedCategory.questionCount} questions</span>
          )}
        </div>

        {/* Category tree */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[0,1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 rounded" />)}
          </div>
        ) : displayCategories && displayCategories.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {displayCategories.map(cat => (
              <button
                key={cat.id}
                data-testid={`quiz-cat-${cat.id}`}
                onClick={() => handleCategoryClick(cat)}
                disabled={cat.questionCount === 0 && cat.childrenCount === 0}
                className={cn(
                  "text-left p-2.5 rounded border transition-all text-xs",
                  selectedCategoryId === cat.id
                    ? "border-purple-500/50 bg-purple-500/15 text-purple-300"
                    : cat.questionCount > 0 || cat.childrenCount > 0
                    ? "border-border bg-secondary hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-purple-300"
                    : "border-border bg-secondary/50 opacity-40 cursor-not-allowed"
                )}
              >
                <div className="font-medium mb-1 truncate">{cat.name}</div>
                <div className="text-muted-foreground font-mono">
                  {cat.childrenCount > 0 && `${cat.childrenCount} sc. `}{cat.questionCount > 0 && `${cat.questionCount} Q`}
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Question count */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h2 className="text-xs font-semibold text-muted-foreground font-mono uppercase tracking-wider">2. NOMBRE DE QUESTIONS</h2>
        <div className="flex gap-2 flex-wrap">
          {QUESTION_COUNTS.map(n => (
            <button
              key={n}
              data-testid={`quiz-count-${n}`}
              onClick={() => setQuestionCount(n)}
              className={cn(
                "px-4 py-2 rounded border text-sm font-mono font-bold transition-all",
                questionCount === n
                  ? "border-purple-500/50 bg-purple-500/20 text-purple-300"
                  : "border-border bg-secondary text-muted-foreground hover:border-purple-500/30 hover:text-purple-400"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h2 className="text-xs font-semibold text-muted-foreground font-mono uppercase tracking-wider">3. NIVEAU DE DIFFICULTÉ (OPTIONNEL)</h2>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setDifficulty(null)}
            className={cn("px-3 py-1.5 rounded border text-xs transition-all",
              difficulty === null ? "border-purple-500/50 bg-purple-500/20 text-purple-300" : "border-border bg-secondary text-muted-foreground hover:border-purple-500/30"
            )}
          >Tous</button>
          {DIFFICULTY_LABELS.slice(1).map((label, i) => (
            <button
              key={i + 1}
              data-testid={`quiz-diff-${i + 1}`}
              onClick={() => setDifficulty(i + 1)}
              className={cn("px-3 py-1.5 rounded border text-xs transition-all",
                difficulty === i + 1 ? "border-purple-500/50 bg-purple-500/20 text-purple-300" : "border-border bg-secondary text-muted-foreground hover:border-purple-500/30"
              )}
            >
              {i + 1} — {label}
            </button>
          ))}
        </div>
      </div>

      {/* Launch */}
      <button
        data-testid="button-launch-quiz"
        onClick={handleLaunch}
        disabled={createSession.isPending}
        className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm tracking-widest uppercase"
      >
        {createSession.isPending ? (
          <span className="font-mono text-sm">PRÉPARATION...</span>
        ) : (
          <>
            <Play size={16} />
            LANCER LE QUIZ — {questionCount} QUESTIONS
          </>
        )}
      </button>
    </div>
  );
}
