import { Link } from "wouter";
import { BookOpen, HelpCircle, Zap, BarChart2, TrendingUp, Clock, Target, Flame, ChevronRight, AlertTriangle, Star } from "lucide-react";
import { useGetDashboard, useGetRecommendations, useGetWeakPoints } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const LEVEL_LABELS: Record<number, string> = {
  1: "Débutant", 2: "Novice", 3: "Intermédiaire", 4: "Confirmé", 5: "Avancé",
  6: "Expert", 7: "Senior", 8: "Spécialiste", 9: "Maître", 10: "Expert Total",
};

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();
  const { data: recommendations } = useGetRecommendations();
  const { data: weakPoints } = useGetWeakPoints();

  if (isLoading) return <DashboardSkeleton />;

  const stats = dashboard?.userStats;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-xs text-muted-foreground font-mono mt-0.5">SYSTÈME DE FORMATION INDUSTRIELLE</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          EN LIGNE
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        <Link href="/apprendre">
          <div data-testid="button-apprendre" className="bg-blue-500/10 border border-blue-500/30 rounded p-3 cursor-pointer hover:bg-blue-500/20 transition-all group">
            <BookOpen size={20} className="text-blue-400 mb-2" />
            <div className="text-xs font-bold text-blue-400 tracking-wider">APPRENDRE</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{dashboard?.totalCategories ?? 0} catégories</div>
          </div>
        </Link>
        <Link href="/quiz">
          <div data-testid="button-quiz" className="bg-purple-500/10 border border-purple-500/30 rounded p-3 cursor-pointer hover:bg-purple-500/20 transition-all group">
            <HelpCircle size={20} className="text-purple-400 mb-2" />
            <div className="text-xs font-bold text-purple-400 tracking-wider">QUIZ</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{dashboard?.totalQuestions ?? 0} questions</div>
          </div>
        </Link>
        <Link href="/panne">
          <div data-testid="button-panne" className="bg-amber-500/10 border border-amber-500/30 rounded p-3 cursor-pointer hover:bg-amber-500/20 transition-all group">
            <Zap size={20} className="text-amber-400 mb-2" />
            <div className="text-xs font-bold text-amber-400 tracking-wider">MODE PANNE</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{dashboard?.totalScenarios ?? 0} scénarios</div>
          </div>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={<Target size={16} className="text-blue-400" />} label="Questions répondues" value={stats?.questionsAnswered ?? 0} sub={`${stats?.correctRate ?? 0}% de réussite`} color="blue" />
        <StatCard icon={<Zap size={16} className="text-amber-400" />} label="Scénarios résolus" value={stats?.scenariosSolved ?? 0} sub={`Score moy. ${stats?.averageScore ?? 0}%`} color="amber" />
        <StatCard icon={<Clock size={16} className="text-emerald-400" />} label="Heures de formation" value={`${stats?.timeSpentHours ?? 0}h`} sub="Temps total" color="emerald" />
        <StatCard icon={<Flame size={16} className="text-red-400" />} label="Série en cours" value={`${stats?.streak ?? 0}j`} sub="jours consécutifs" color="red" />
      </div>

      {/* Category Breakdown */}
      {dashboard?.categoryBreakdown && dashboard.categoryBreakdown.length > 0 && (
        <div className="bg-card border border-border rounded p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold tracking-wide">PROGRESSION PAR MODULE</h2>
            <Link href="/statistiques">
              <span className="text-xs text-muted-foreground hover:text-primary cursor-pointer flex items-center gap-1">Détails <ChevronRight size={12} /></span>
            </Link>
          </div>
          <div className="space-y-2.5">
            {dashboard.categoryBreakdown.map((cat) => (
              <div key={cat.categoryId} data-testid={`progress-cat-${cat.categoryId}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground font-mono">{cat.name}</span>
                  <span className="text-xs font-bold" style={{ color: cat.color }}>{cat.questionsTotal} Q</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(cat.correctRate, 100)}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Activity Chart */}
      {dashboard?.weeklyActivity && (
        <div className="bg-card border border-border rounded p-4">
          <h2 className="text-sm font-semibold tracking-wide mb-3">ACTIVITÉ 7 DERNIERS JOURS</h2>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.weeklyActivity} barSize={14}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6B7280" }} tickFormatter={(v) => v.slice(5)} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid #1F2937", borderRadius: 4, fontSize: 11 }}
                  labelStyle={{ color: "#E8EDF2" }}
                />
                <Bar dataKey="questionsAnswered" fill="hsl(221 83% 53%)" radius={[2, 2, 0, 0]} name="Questions" />
                <Bar dataKey="scenariosSolved" fill="hsl(32 95% 44%)" radius={[2, 2, 0, 0]} name="Scénarios" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500 inline-block" />Questions</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500 inline-block" />Scénarios</span>
          </div>
        </div>
      )}

      {/* Level Progress */}
      {dashboard?.levelProgress && (
        <div className="bg-card border border-border rounded p-4">
          <h2 className="text-sm font-semibold tracking-wide mb-3">NIVEAUX MODE PANNE</h2>
          <div className="grid grid-cols-5 gap-2">
            {dashboard.levelProgress.map((lp) => (
              <div key={lp.level} className={`rounded p-2 border text-center ${lp.scenariosSolved > 0 ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-secondary/50"}`}>
                <div className={`text-lg font-bold font-mono ${lp.scenariosSolved > 0 ? "text-amber-400" : "text-muted-foreground"}`}>{lp.level}</div>
                <div className="text-[9px] text-muted-foreground mt-0.5">{lp.scenariosTotal}sc</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weak Points */}
      {weakPoints && weakPoints.length > 0 && (
        <div className="bg-card border border-amber-500/20 rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-amber-400" />
            <h2 className="text-sm font-semibold tracking-wide text-amber-400">POINTS À AMÉLIORER</h2>
          </div>
          <div className="space-y-2">
            {weakPoints.slice(0, 3).map((wp) => (
              <div key={wp.categoryId} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                <div>
                  <div className="text-xs font-medium">{wp.categoryName}</div>
                  {wp.lastError && <div className="text-[10px] text-muted-foreground truncate max-w-[200px]">{wp.lastError}</div>}
                </div>
                <div className="text-xs font-bold text-red-400">{wp.errorRate}% erreurs</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div className="bg-card border border-border rounded p-4">
          <div className="flex items-center gap-2 mb-3">
            <Star size={14} className="text-primary" />
            <h2 className="text-sm font-semibold tracking-wide">RECOMMANDATIONS</h2>
          </div>
          <div className="space-y-2">
            {recommendations.map((rec) => (
              <Link key={rec.id} href={rec.type === "scenario_practice" ? "/panne" : "/quiz"}>
                <div className="flex items-center justify-between py-2 px-3 rounded bg-secondary/50 hover:bg-secondary cursor-pointer transition-all border border-transparent hover:border-border">
                  <div>
                    <div className="text-xs font-medium">{rec.title}</div>
                    <div className="text-[10px] text-muted-foreground">{rec.description}</div>
                  </div>
                  <ChevronRight size={14} className="text-muted-foreground shrink-0 ml-2" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub: string; color: string }) {
  return (
    <div className="bg-card border border-border rounded p-3">
      <div className="flex items-center gap-1.5 mb-2">{icon}<span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wide">{label}</span></div>
      <div className="text-2xl font-bold font-mono">{value}</div>
      <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div><Skeleton className="h-6 w-48 mb-1" /><Skeleton className="h-3 w-36" /></div>
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="grid grid-cols-3 gap-3">{[0,1,2].map(i => <Skeleton key={i} className="h-24 rounded" />)}</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[0,1,2,3].map(i => <Skeleton key={i} className="h-20 rounded" />)}</div>
      <Skeleton className="h-40 rounded" />
    </div>
  );
}
