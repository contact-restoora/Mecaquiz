import { useState } from "react";
import { Link } from "wouter";
import { Zap, ChevronRight, Clock, Star, CheckCircle, Filter, Wrench } from "lucide-react";
import { useGetScenarios } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const LEVEL_LABELS: Record<number, string> = {
  1:"Débutant", 2:"Novice", 3:"Intermédiaire", 4:"Confirmé", 5:"Avancé",
  6:"Expert", 7:"Senior", 8:"Spécialiste", 9:"Maître", 10:"Expert Total",
};
const LEVEL_COLORS: Record<number, string> = {
  1:"#10B981", 2:"#22D3EE", 3:"#3B82F6", 4:"#6366F1", 5:"#8B5CF6",
  6:"#A855F7", 7:"#D97706", 8:"#EF4444", 9:"#DC2626", 10:"#991B1B",
};

export default function Panne() {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);

  const { data: scenarios, isLoading } = useGetScenarios({
    level: selectedLevel ?? undefined,
    limit: 30,
  });

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-8 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-amber-500/20 border border-amber-500/30 rounded flex items-center justify-center">
          <Zap size={16} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">MODE PANNE</h1>
          <p className="text-xs text-muted-foreground font-mono">SIMULATION D'INTERVENTIONS RÉELLES • 10 NIVEAUX • 2500+ SCÉNARIOS</p>
        </div>
      </div>

      {/* Level selector */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h2 className="text-xs font-semibold font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <Filter size={12} />NIVEAU DE DIFFICULTÉ
        </h2>
        <div className="grid grid-cols-5 md:grid-cols-11 gap-1.5">
          <button
            onClick={() => setSelectedLevel(null)}
            className={cn("py-2 rounded border text-xs font-mono font-bold transition-all",
              selectedLevel === null ? "border-amber-500/50 bg-amber-500/20 text-amber-300" : "border-border bg-secondary text-muted-foreground hover:border-amber-500/30"
            )}
          >TOUS</button>
          {Object.entries(LEVEL_LABELS).map(([lvl, label]) => {
            const level = Number(lvl);
            const color = LEVEL_COLORS[level];
            return (
              <button
                key={level}
                data-testid={`filter-level-${level}`}
                onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                className={cn("py-2 rounded border text-xs font-mono font-bold transition-all",
                  selectedLevel === level
                    ? "text-white"
                    : "border-border bg-secondary text-muted-foreground hover:text-amber-400"
                )}
                style={selectedLevel === level ? { borderColor: color, backgroundColor: color + "30", color } : undefined}
              >
                {level}
              </button>
            );
          })}
        </div>
        {selectedLevel && (
          <div className="text-xs font-mono" style={{ color: LEVEL_COLORS[selectedLevel] }}>
            Niveau {selectedLevel} — {LEVEL_LABELS[selectedLevel]}
          </div>
        )}
      </div>

      {/* Scenarios */}
      {isLoading ? (
        <div className="space-y-3">{[0,1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded" />)}</div>
      ) : scenarios && scenarios.length > 0 ? (
        <div className="space-y-3">
          <div className="text-xs font-mono text-muted-foreground">{scenarios.length} scénarios disponibles</div>
          {scenarios.map((scenario) => {
            const levelColor = LEVEL_COLORS[scenario.level] ?? "#F59E0B";
            return (
              <Link key={scenario.id} href={`/panne/scenario/${scenario.id}`}>
                <div
                  data-testid={`card-scenario-${scenario.id}`}
                  className="bg-card border border-border rounded p-4 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span
                          className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
                          style={{ color: levelColor, borderColor: `${levelColor}40`, backgroundColor: `${levelColor}15` }}
                        >
                          NIV.{scenario.level} — {LEVEL_LABELS[scenario.level]}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded border border-border">
                          {scenario.categoryName}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground bg-secondary px-2 py-0.5 rounded border border-border">
                          {scenario.environment}
                        </span>
                        {scenario.completionRate > 0 && (
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                            <CheckCircle size={9} />{Math.round(scenario.completionRate)}% de réussite
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-sm mb-1 group-hover:text-amber-400 transition-colors">{scenario.title}</div>
                      <div className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        <span className="text-amber-400/70">Symptôme : </span>{scenario.symptom}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground shrink-0 mt-1 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-[10px] text-muted-foreground font-mono">
                    <span className="flex items-center gap-1"><Clock size={9} />{scenario.estimatedMinutes} min</span>
                    <span className="flex items-center gap-1"><Wrench size={9} />{scenario.machine}</span>
                    {scenario.tags && scenario.tags.length > 0 && (
                      <span className="text-muted-foreground">{scenario.tags.slice(0, 2).join(", ")}</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Zap size={32} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">Aucun scénario disponible</div>
          <button onClick={() => setSelectedLevel(null)} className="mt-3 text-amber-400 text-xs hover:underline">
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </div>
  );
}
