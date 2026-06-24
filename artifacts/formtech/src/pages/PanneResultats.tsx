import { Link, useParams, useLocation } from "wouter";
import { RotateCcw, BarChart2, Shield, AlertTriangle, Star, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";

export default function PanneResultats() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = Number(params.sessionId);
  const [, navigate] = useLocation();

  const raw = sessionStorage.getItem(`scenario_result_${sessionId}`);
  const result = raw ? JSON.parse(raw) as {
    sessionId: number;
    scenarioTitle: string;
    level: number;
    score: number;
    maxScore: number;
    percentage: number;
    grade: string;
    timeSpentSeconds: number;
    stepsCompleted: number;
    safetyScore: number;
    logicScore: number;
    toolsScore: number;
    pedagogicalExplanation: string;
    improvementAreas?: string[];
  } : null;

  if (!result) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="text-sm text-muted-foreground">Résultats non disponibles.</div>
        <button onClick={() => navigate("/panne")} className="text-amber-400 text-sm hover:underline">Retour aux scénarios</button>
      </div>
    );
  }

  const globalScore = Math.round(result.percentage);
  const scoreData = [
    { axis: "Sécurité", score: Math.round(result.safetyScore) },
    { axis: "Logique", score: Math.round(result.logicScore) },
    { axis: "Outils", score: Math.round(result.toolsScore) },
    { axis: "Qualité", score: Math.round((result.safetyScore + result.logicScore + result.toolsScore) / 3) },
  ];

  const getScoreColor = (s: number) => s >= 80 ? "text-emerald-400" : s >= 60 ? "text-amber-400" : "text-red-400";
  const getScoreBg = (s: number) => s >= 80 ? "border-emerald-500/30 bg-emerald-500/10" : s >= 60 ? "border-amber-500/30 bg-amber-500/10" : "border-red-500/30 bg-red-500/10";
  const getScoreLabel = (s: number) => {
    if (s >= 90) return { label: "INTERVENTION EXEMPLAIRE", icon: "🏆" };
    if (s >= 75) return { label: "TRÈS BONNE INTERVENTION", icon: "⭐" };
    if (s >= 60) return { label: "BONNE INTERVENTION", icon: "✅" };
    if (s >= 45) return { label: "INTERVENTION ACCEPTABLE", icon: "⚠️" };
    return { label: "À AMÉLIORER", icon: "📚" };
  };
  const { label, icon } = getScoreLabel(globalScore);

  const axes = [
    { key: "safetyScore", label: "Sécurité", icon: "🦺", score: Math.round(result.safetyScore) },
    { key: "logicScore", label: "Logique", icon: "🧠", score: Math.round(result.logicScore) },
    { key: "toolsScore", label: "Outils", icon: "🔧", score: Math.round(result.toolsScore) },
    { key: "grade", label: "Note", icon: "⭐", score: result.grade === "A" ? 95 : result.grade === "B" ? 80 : result.grade === "C" ? 65 : result.grade === "D" ? 50 : 30 },
  ];

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto pb-8 space-y-5">
      <div className="text-center py-4 space-y-2">
        <div className="text-5xl">{icon}</div>
        <div className={cn("text-4xl font-bold font-mono", getScoreColor(globalScore))}>{globalScore}%</div>
        <div className={cn("text-sm font-bold tracking-widest", getScoreColor(globalScore))}>{label}</div>
        {result.scenarioTitle && <div className="text-xs text-muted-foreground font-mono">{result.scenarioTitle}</div>}
        <div className="text-xs text-muted-foreground font-mono">Note: {result.grade} • {result.stepsCompleted} étapes • {Math.round(result.timeSpentSeconds / 60)} min</div>
      </div>

      {/* Score breakdown */}
      <div className="grid grid-cols-2 gap-3">
        {axes.map(axis => (
          <div key={axis.key} className={cn("rounded border p-3", getScoreBg(axis.score))}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">{axis.icon}</span>
              <span className="text-xs font-semibold">{axis.label}</span>
            </div>
            <div className={cn("text-2xl font-bold font-mono", getScoreColor(axis.score))}>
              {axis.key === "grade" ? result.grade : `${axis.score}%`}
            </div>
            <div className="mt-1.5 h-1 bg-secondary rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${axis.score}%`, backgroundColor: axis.score >= 80 ? "#10B981" : axis.score >= 60 ? "#F59E0B" : "#EF4444" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Radar */}
      <div className="bg-card border border-border rounded p-4">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">PROFIL DE COMPÉTENCES</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={scoreData}>
              <PolarGrid stroke="#1F2937" />
              <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fill: "#6B7280" }} />
              <Radar dataKey="score" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Improvement areas */}
      {result.improvementAreas && result.improvementAreas.length > 0 && (
        <div className="bg-card border border-amber-500/20 rounded p-4 space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <h2 className="text-xs font-mono text-amber-400 uppercase tracking-wider">POINTS À AMÉLIORER</h2>
          </div>
          {result.improvementAreas.map((area, i) => (
            <div key={i} className="text-xs text-muted-foreground leading-relaxed">• {area}</div>
          ))}
        </div>
      )}

      {/* Pedagogical explanation */}
      {result.pedagogicalExplanation && (
        <div className="bg-card border border-blue-500/20 rounded p-4 space-y-2">
          <div className="flex items-center gap-2">
            <BookOpen size={14} className="text-blue-400" />
            <h2 className="text-xs font-mono text-blue-400 uppercase tracking-wider">EXPLICATION PÉDAGOGIQUE</h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{result.pedagogicalExplanation}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button data-testid="button-refaire-scenario" onClick={() => navigate("/panne")}
          className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded transition-colors text-xs tracking-wider uppercase">
          <RotateCcw size={14} />AUTRE SCÉNARIO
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
