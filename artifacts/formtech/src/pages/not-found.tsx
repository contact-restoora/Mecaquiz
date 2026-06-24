import { Link } from "wouter";
import { AlertTriangle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
      <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded flex items-center justify-center">
        <AlertTriangle size={28} className="text-amber-400" />
      </div>
      <div>
        <div className="text-4xl font-bold font-mono text-muted-foreground">404</div>
        <h1 className="text-lg font-bold mt-1">Page introuvable</h1>
        <p className="text-sm text-muted-foreground mt-1">Cette page n'existe pas ou a été déplacée.</p>
      </div>
      <Link href="/">
        <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-4 py-2.5 rounded transition-colors text-sm">
          <Home size={14} />
          Retour au tableau de bord
        </button>
      </Link>
    </div>
  );
}
