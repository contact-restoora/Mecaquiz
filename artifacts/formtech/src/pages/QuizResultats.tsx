import { Link, useParams, useLocation } from "wouter";
import { CheckCircle, XCircle, RotateCcw, BarChart2, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";

export default function QuizResultats() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = Number(params.sessionId);
  const [, navigate] = useLocation();

  // Load from sessionStorage (saved by QuizSession on complete)
  const raw = sessionStorage.getItem(`quiz_result_${sessionId}`);
  const summary = raw ? JSON.parse(raw) as {
    sessionId: number;
    score: number;
    totalQuestions: number;
    percentage: number;
    timeSpentSeconds: number;
    correctAnswers: number;
    incorrectAnswers: number;
    categoryPerformance: Array<{ categoryId: number; categoryName: string; correct: number; total: number }>;
  } : null;

  if (!summary) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="text-sm text-muted-foreground">Résultats non disponibles.</div>
        <button onClick={() => navigate("/quiz")} className="text-purple-400 text-sm hover:underline">Retour au quiz</button>
      </div>
    );
  }

  const score = Math.round(summary.percentage);
  const correct = summary.correctAnswers;
  const total = summary.totalQuestions;

  const getScoreColor = (s: number) => s >= 80 ? "text-emerald-400" : s >= 60 ? "text-amber-400" : "text-red-400";
  const getScoreLabel = (s: number) => {
    if (s >= 90) return { label: "EXCELLENT", icon: "🏆" };
    if (s >= 75) return { label: "TRÈS BIEN", icon: "⭐" };
    if (s >= 60) return { label: "BIEN", icon: "✅" };
    if (s >= 45) return { label: "MOYEN", icon: "⚠️" };
    return { label: "À AMÉLIORER", icon: "📚" };
  };
  const { label, icon } = getScoreLabel(score);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-8 space-y-5">
      <div className="text-center space-y-2 py-4">
        <div className="text-4xl">{icon}</div>
        <div className={cn("text-3xl font-bold font-mono", getScoreColor(score))}>{score}%</div>
        <div className={cn("text-sm font-bold tracking-widest", getScoreColor(score))}>{label}</div>
        <div className="text-xs text-muted-foreground font-mono">{correct} / {total} BONNES RÉPONSES</div>
      </div>

      <div className="bg-card border border-border rounded p-4">
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart innerRadius="60%" outerRadius="90%"
              data={[{ value: score, fill: score >= 80 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444" }]}
              startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" background={{ fill: "#1F2937" }} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded p-2.5">
            <CheckCircle size={16} className="text-emerald-400" />
            <div><div className="text-lg font-bold font-mono text-emerald-400">{correct}</div><div className="text-[10px] text-muted-foreground">correctes</div></div>
          </div>
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded p-2.5">
            <XCircle size={16} className="text-red-400" />
            <div><div className="text-lg font-bold font-mono text-red-400">{total - correct}</div><div className="text-[10px] text-muted-foreground">incorrectes</div></div>
          </div>
        </div>
      </div>

      {summary.categoryPerformance && summary.categoryPerformance.length > 0 && (
        <div className="bg-card border border-border rounded p-4 space-y-3">
          <h2 className="text-xs font-semibold font-mono text-muted-foreground uppercase tracking-wider">PERFORMANCE PAR CATÉGORIE</h2>
          {summary.categoryPerformance.map(cat => {
            const rate = cat.total > 0 ? Math.round((cat.correct / cat.total) * 100) : 0;
            return (
              <div key={cat.categoryId}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">{cat.categoryName}</span>
                  <span className={cn("text-xs font-bold font-mono", rate >= 70 ? "text-emerald-400" : rate >= 50 ? "text-amber-400" : "text-red-400")}>{cat.correct}/{cat.total}</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${rate}%`, backgroundColor: rate >= 70 ? "#10B981" : rate >= 50 ? "#F59E0B" : "#EF4444" }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button data-testid="button-refaire-quiz" onClick={() => navigate("/quiz")}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded transition-colors text-xs tracking-wider uppercase">
          <RotateCcw size={14} />NOUVEAU QUIZ
        </button>
        <Link href="/statistiques">
          <button className="w-full flex items-center justify-center gap-2 bg-secondary border border-border text-muted-foreground font-bold py-3 rounded hover:border-primary/50 hover:text-foreground transition-colors text-xs tracking-wider uppercase">
            <BarChart2 size={14} />STATISTIQUES
          </button>
        </Link>
      </div>
    </div>
  );
}
