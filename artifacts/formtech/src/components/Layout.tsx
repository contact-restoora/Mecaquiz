import { useState } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, HelpCircle, Zap, BarChart2, Menu, X, Settings, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/apprendre", label: "APPRENDRE", icon: BookOpen, color: "text-blue-400", activeBg: "bg-blue-500/10 border-blue-500/30", activeText: "text-blue-400" },
  { path: "/quiz", label: "QUIZ", icon: HelpCircle, color: "text-purple-400", activeBg: "bg-purple-500/10 border-purple-500/30", activeText: "text-purple-400" },
  { path: "/panne", label: "MODE PANNE", icon: Zap, color: "text-amber-400", activeBg: "bg-amber-500/10 border-amber-500/30", activeText: "text-amber-400" },
  { path: "/statistiques", label: "STATS", icon: BarChart2, color: "text-emerald-400", activeBg: "bg-emerald-500/10 border-emerald-500/30", activeText: "text-emerald-400" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 border-r border-border bg-card shrink-0 fixed top-0 bottom-0 left-0 z-30">
        <div className="p-4 border-b border-border">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground tracking-wider">FORMTECH</div>
                <div className="text-xs text-muted-foreground font-mono">INDUSTRIE</div>
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <Link href="/">
            <div data-testid="nav-dashboard" className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded cursor-pointer text-sm font-medium transition-all border",
              location === "/"
                ? "bg-primary/10 border-primary/30 text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary"
            )}>
              <BarChart2 size={16} />
              <span>Tableau de bord</span>
            </div>
          </Link>

          <div className="pt-2 pb-1">
            <div className="text-xs font-mono text-muted-foreground px-3 py-1 tracking-widest uppercase">Modules</div>
          </div>

          {navItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <div data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded cursor-pointer text-sm font-medium transition-all border",
                isActive(item.path)
                  ? cn(item.activeBg, item.activeText)
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}>
                <item.icon size={16} className={isActive(item.path) ? item.activeText : ""} />
                <span>{item.label}</span>
                {isActive(item.path) && <ChevronRight size={14} className="ml-auto opacity-50" />}
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground font-mono">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>SYSTÈME OPÉRATIONNEL</span>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-wider">FORMTECH</span>
          </div>
        </Link>
        <button
          data-testid="button-mobile-menu"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded hover:bg-secondary transition-colors"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-card border-r border-border p-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-primary rounded flex items-center justify-center">
                  <Zap size={14} className="text-white" />
                </div>
                <span className="font-bold tracking-wider">FORMTECH INDUSTRIE</span>
              </div>
              <button onClick={() => setSidebarOpen(false)}><X size={18} /></button>
            </div>
            <nav className="space-y-1">
              <Link href="/" onClick={() => setSidebarOpen(false)}>
                <div className={cn("flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium border transition-all",
                  location === "/" ? "bg-primary/10 border-primary/30 text-primary" : "border-transparent text-muted-foreground")}>
                  <BarChart2 size={16} />Tableau de bord
                </div>
              </Link>
              {navItems.map((item) => (
                <Link key={item.path} href={item.path} onClick={() => setSidebarOpen(false)}>
                  <div className={cn("flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium border transition-all",
                    isActive(item.path) ? cn(item.activeBg, item.activeText) : "border-transparent text-muted-foreground")}>
                    <item.icon size={16} />{item.label}
                  </div>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-56">
        <div className="md:hidden h-14" />
        {children}
        {/* Mobile Bottom Nav */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30 grid grid-cols-4">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <div data-testid={`mobile-nav-${item.path.replace("/", "")}`} className={cn(
                "flex flex-col items-center py-2.5 px-1 text-xs transition-all",
                isActive(item.path) ? item.activeText : "text-muted-foreground"
              )}>
                <item.icon size={20} className="mb-0.5" />
                <span className="font-mono truncate text-[10px]">{item.label.split(" ")[0]}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="md:hidden h-16" />
      </main>
    </div>
  );
}
