import { Link } from "wouter";
import { BarChart2, HelpCircle, Zap, BookOpen, Flame, AlertTriangle, Star, ChevronRight } from "lucide-react";
import { useGetProgress, useGetWeakPoints, useGetRecommendations } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from "recharts";

export default function Statistiques() {
  const { data: progress, isLoading } = useGetProgress();
  const { data: weakPoints } = useGetWeakPoints();
  const { data: recommendations } = useGetRecommendations();

  if (isLoading) return <StatsSkeleton />;

  const correctRate = progress && progress.totalQuestionsAnswered > 0
    ? Math.round((progress.correctAnswers / progress.totalQuestionsAnswered) * 100)
    : 0;

  const hours = progress ? Math.round(progress.totalTimeSpentMinutes / 60 * 10) / 10 : 0;

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500/30 rounded flex items-center justify-center">
          <BarChart2 size={16} className="text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">STATISTIQUES</h1>
          <p className="text-xs text-muted-foreground font-mono">PROGRESSION DÉTAILLÉE</p>
        </div>
      </div>

      {/* Global stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Questions répondues", value: progress?.totalQuestionsAnswered ?? 0, icon: <HelpCircle size={14} className="text-purple-400" />, sub: `${correctRate}% réussite` },
          { label: "Scénarios résolus", value: progress?.totalScenariosSolved ?? 0, icon: <Zap size={14} className="text-amber-400" />, sub: "Mode panne" },
          { label: "Heures de formation", value: `${hours}h`, icon: <BookOpen size={14} className="text-blue-400" />, sub: `${progress?.totalTimeSpentMinutes ?? 0} minutes` },
          { label: "Série active", value: `${progress?.currentStreak ?? 0}j`, icon: <Flame size={14} className="text-red-400" />, sub: `Record: ${progress?.bestStreak ?? 0}j` },
        ].map((stat, i) => (
          <div key={i} className="bg-card border border-border rounded p-3">
            <div className="flex items-center gap-1.5 mb-2">{stat.icon}<span className="text-[10px] text-muted-foreground font-mono uppercase">{stat.label}</span></div>
            <div className="text-2xl font-bold font-mono">{stat.value}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Recent activity chart */}
      {progress?.recentActivity && progress.recentActivity.length > 0 && (
        <div className="bg-card border border-border rounded p-4">
          <h2 className="text-xs font-semibold font-mono text-muted-foreground uppercase tracking-wider mb-3">ACTIVITÉ RÉCENTE</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progress.recentActivity.map(a => ({
                date: a.date.slice(5, 10),
                type: a.type,
                score: a.score,
              }))}>
                <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#6B7280" }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2937", borderRadius: 4, fontSize: 11 }} />
                <Area type="monotone" dataKey="score" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.15} name="Score %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Category progress */}
      {progress?.categoriesProgress && progress.categoriesProgress.length > 0 && (
        <div className="bg-card border border-border rounded p-4">
          <h2 className="text-xs font-semibold font-mono text-muted-foreground uppercase tracking-wider mb-3">PROGRESSION PAR CATÉGORIE</h2>
          <div className="space-y-3">
            {progress.categoriesProgress.map(cat => (
              <div key={cat.categoryId} data-testid={`stats-cat-${cat.categoryId}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium">{cat.categoryName}</span>
                  <div className="flex gap-3 text-[10px] font-mono">
                    <span className="text-purple-400">{cat.questionsAnswered} réponses</span>
                    <span className={cn("font-bold", cat.percentage >= 70 ? "text-emerald-400" : cat.percentage >= 50 ? "text-amber-400" : "text-red-400")}>
                      {cat.percentage}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{
                    width: `${cat.percentage}%`,
                    backgroundColor: cat.percentage >= 70 ? "#10B981" : cat.percentage >= 50 ? "#F59E0B" : "#EF4444"
                  }} />
                </div>
                {cat.lastActivity && (
                  <div className="text-[9px] text-muted-foreground mt-0.5">Dernière activité: {new Date(cat.lastActivity).toLocaleDateString("fr-FR")}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weak points */}
      {weakPoints && weakPoints.length > 0 && (
        <div className="bg-card border border-amber-500/20 rounded p-4 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <h2 className="text-xs font-semibold font-mono text-amber-400 uppercase tracking-wider">POINTS FAIBLES À TRAVAILLER</h2>
          </div>
          <div className="space-y-2">
            {weakPoints.map(wp => (
              <div key={wp.categoryId} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <div className="text-xs font-medium">{wp.categoryName}</div>
                  <div className="text-[10px] text-muted-foreground">{wp.questionsAttempted} tentatives • {wp.lastError ?? "Erreurs récurrentes"}</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs font-bold text-red-400">{wp.errorRate}% erreurs</div>
                  <Link href="/quiz">
                    <button className="text-[10px] bg-purple-500/20 border border-purple-500/30 text-purple-400 px-2 py-1 rounded hover:bg-purple-500/30 transition-colors">
                      S'ENTRAÎNER
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="bg-card border border-border rounded p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Star size={14} className="text-primary" />
            <h2 className="text-xs font-semibold font-mono uppercase tracking-wider">RECOMMANDATIONS PERSONNALISÉES</h2>
          </div>
          <div className="space-y-2">
            {recommendations.map(rec => (
              <Link key={rec.id} href={rec.type === "scenario_practice" ? "/panne" : rec.type === "sheet_review" ? "/apprendre" : "/quiz"}>
                <div className="flex items-center justify-between py-2 px-3 rounded bg-secondary/50 hover:bg-secondary cursor-pointer transition-all border border-transparent hover:border-border">
                  <div>
                    <div className="text-xs font-medium">{rec.title}</div>
                    <div className="text-[10px] text-muted-foreground">{rec.description}</div>
                  </div>
                  <ChevronRight size={14} className="text-muted-foreground ml-2" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!progress?.totalQuestionsAnswered && !progress?.totalScenariosSolved && (
        <div className="text-center py-8 text-muted-foreground">
          <BarChart2 size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Pas encore d'activité. Commencez par un quiz ou un scénario !</p>
          <div className="flex gap-3 justify-center mt-4">
            <Link href="/quiz"><button className="bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs px-4 py-2 rounded">Faire un quiz</button></Link>
            <Link href="/panne"><button className="bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs px-4 py-2 rounded">Mode panne</button></Link>
          </div>
        </div>
      )}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3"><Skeleton className="h-8 w-8" /><div><Skeleton className="h-6 w-40" /><Skeleton className="h-3 w-28 mt-1" /></div></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[0,1,2,3].map(i=><Skeleton key={i} className="h-20 rounded" />)}</div>
      <Skeleton className="h-56 rounded" />
      <Skeleton className="h-48 rounded" />
    </div>
  );
}
