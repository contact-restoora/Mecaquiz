import { useParams, useLocation } from "wouter";
import { Zap, Play, Clock, Wrench, ArrowLeft, Shield, BarChart2, AlertTriangle, ChevronRight } from "lucide-react";
import { useGetScenario, useStartScenarioSession } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const LEVEL_LABELS: Record<number, string> = {
  1:"Débutant",2:"Novice",3:"Intermédiaire",4:"Confirmé",5:"Avancé",
  6:"Expert",7:"Senior",8:"Spécialiste",9:"Maître",10:"Expert Total",
};
const LEVEL_COLORS: Record<number, string> = {
  1:"#10B981",2:"#22D3EE",3:"#3B82F6",4:"#6366F1",5:"#8B5CF6",
  6:"#A855F7",7:"#D97706",8:"#EF4444",9:"#DC2626",10:"#991B1B",
};

export default function PanneScenario() {
  const params = useParams<{ id: string }>();
  const scenarioId = Number(params.id);
  const [, navigate] = useLocation();
  const startSession = useStartScenarioSession();

  const { data: scenario, isLoading } = useGetScenario(scenarioId);

  if (isLoading || !scenario) return <ScenarioSkeleton />;

  const levelColor = LEVEL_COLORS[scenario.level] ?? "#F59E0B";

  const handleStart = () => {
    startSession.mutate({ id: scenarioId }, {
      onSuccess: (session) => navigate(`/panne/session/${session.id}`),
    });
  };

  const SCORE_AXES = [
    { icon: "🦺", label: "Sécurité", desc: "EPI, consignation, procédures de sécurité" },
    { icon: "🧠", label: "Logique", desc: "Démarche de diagnostic, méthodologie" },
    { icon: "🔧", label: "Outils", desc: "Choix et utilisation des outils adaptés" },
    { icon: "⭐", label: "Qualité", desc: "Rigueur, contrôles, retour d'expérience" },
  ];

  const INTERVENTION_STEPS = [
    "Réception de l'appel opérateur","Analyse des symptômes","Consultation historique machine",
    "Consultation dernières interventions","Préparation de l'intervention","Choix des EPI",
    "Choix du matériel","Choix des outils","Consignation des énergies",
    "Inspection visuelle","Contrôles et mesures","Diagnostic",
    "Choix de la réparation","Réparation","Remontage",
    "Contrôles après intervention","Remise en service","Validation de production",
    "Retour d'expérience","Explication pédagogique",
  ];

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto pb-8 space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button
          data-testid="button-back-scenario"
          onClick={() => navigate("/panne")}
          className="mt-1 p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border"
              style={{ color: levelColor, borderColor: `${levelColor}40`, backgroundColor: `${levelColor}15` }}>
              NIVEAU {scenario.level} — {LEVEL_LABELS[scenario.level]}
            </span>
            <span className="text-[10px] font-mono bg-secondary border border-border px-2 py-0.5 rounded text-muted-foreground">
              {scenario.categoryName}
            </span>
          </div>
          <h1 className="text-lg font-bold">{scenario.title}</h1>
        </div>
      </div>

      {/* Operator call */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={14} className="text-amber-400" />
          <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">📞 APPEL DE L'OPÉRATEUR</span>
        </div>
        <p className="text-sm leading-relaxed">{scenario.operatorCall}</p>
      </div>

      {/* Context */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <div>
          <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wide">SYMPTÔME SIGNALÉ</div>
          <p className="text-sm text-muted-foreground leading-relaxed">{scenario.symptom}</p>
        </div>
        <div className="border-t border-border pt-3">
          <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wide">MACHINE / ENVIRONNEMENT</div>
          <p className="text-xs text-muted-foreground">{scenario.machine} — {scenario.environment}</p>
        </div>
        {scenario.machineHistory && (
          <div className="border-t border-border pt-3">
            <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wide">HISTORIQUE MACHINE</div>
            <p className="text-xs text-muted-foreground leading-relaxed">{scenario.machineHistory}</p>
          </div>
        )}
        {scenario.lastInterventions && (
          <div className="border-t border-border pt-3">
            <div className="text-xs font-mono text-muted-foreground mb-1 uppercase tracking-wide">DERNIÈRES INTERVENTIONS</div>
            <p className="text-xs text-muted-foreground leading-relaxed">{scenario.lastInterventions}</p>
          </div>
        )}
      </div>

      {/* Available equipment */}
      {scenario.availableTools && scenario.availableTools.length > 0 && (
        <div className="bg-card border border-border rounded p-4 space-y-3">
          <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider">ÉQUIPEMENTS DISPONIBLES</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div>
              <div className="text-[10px] font-mono text-blue-400 mb-1.5 uppercase">OUTILS</div>
              <div className="space-y-0.5">
                {scenario.availableTools.map(t => <div key={t} className="text-[11px] text-muted-foreground">• {t}</div>)}
              </div>
            </div>
            {scenario.availableEpi && scenario.availableEpi.length > 0 && (
              <div>
                <div className="text-[10px] font-mono text-emerald-400 mb-1.5 uppercase">EPI</div>
                <div className="space-y-0.5">
                  {scenario.availableEpi.map(e => <div key={e} className="text-[11px] text-muted-foreground">• {e}</div>)}
                </div>
              </div>
            )}
            {scenario.availableMeasurements && scenario.availableMeasurements.length > 0 && (
              <div>
                <div className="text-[10px] font-mono text-purple-400 mb-1.5 uppercase">MESURES</div>
                <div className="space-y-0.5">
                  {scenario.availableMeasurements.map(m => <div key={m} className="text-[11px] text-muted-foreground">• {m}</div>)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded p-3 text-center">
          <Clock size={16} className="text-muted-foreground mx-auto mb-1" />
          <div className="text-lg font-bold font-mono">{scenario.estimatedMinutes}</div>
          <div className="text-[10px] text-muted-foreground">minutes estimées</div>
        </div>
        <div className="bg-card border border-border rounded p-3 text-center">
          <Wrench size={16} className="text-muted-foreground mx-auto mb-1" />
          <div className="text-lg font-bold font-mono">{scenario.steps?.length ?? "?"}</div>
          <div className="text-[10px] text-muted-foreground">étapes</div>
        </div>
      </div>

      {/* Score axes */}
      <div className="bg-card border border-border rounded p-4 space-y-3">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <BarChart2 size={12} />CRITÈRES D'ÉVALUATION
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {SCORE_AXES.map(axis => (
            <div key={axis.key} className="flex items-start gap-2 p-2 bg-secondary/50 rounded border border-border">
              <span className="text-base">{axis.icon}</span>
              <div><div className="text-xs font-semibold">{axis.label}</div><div className="text-[10px] text-muted-foreground leading-snug">{axis.desc}</div></div>
            </div>
          ))}
        </div>
        <div className="text-[10px] text-muted-foreground bg-secondary/30 rounded p-2 leading-relaxed">
          💡 Plusieurs méthodes correctes sont possibles. Le système évalue la logique, pas uniquement la réponse finale.
        </div>
      </div>

      {/* Steps overview */}
      <div className="bg-card border border-border rounded p-4 space-y-2">
        <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider">LES 20 ÉTAPES DE L'INTERVENTION</h2>
        <div className="grid grid-cols-1 gap-0.5">
          {INTERVENTION_STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-2 text-[10px] text-muted-foreground py-0.5">
              <span className="font-mono text-amber-400/60 w-4 shrink-0">{String(i+1).padStart(2,"0")}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        data-testid="button-start-scenario"
        onClick={handleStart}
        disabled={startSession.isPending}
        className="w-full flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 rounded transition-colors text-sm tracking-widest uppercase disabled:opacity-50"
      >
        <Play size={16} />
        {startSession.isPending ? "DÉMARRAGE..." : "DÉMARRER L'INTERVENTION"}
      </button>
    </div>
  );
}

function ScenarioSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-5 max-w-3xl mx-auto">
      <div className="flex gap-3"><Skeleton className="h-8 w-8 rounded" /><div className="flex-1"><Skeleton className="h-5 w-24 mb-1" /><Skeleton className="h-7 w-64" /></div></div>
      <Skeleton className="h-24 rounded" />
      <Skeleton className="h-28 rounded" />
      <div className="grid grid-cols-2 gap-3"><Skeleton className="h-20 rounded" /><Skeleton className="h-20 rounded" /></div>
      <Skeleton className="h-14 rounded" />
    </div>
  );
}
