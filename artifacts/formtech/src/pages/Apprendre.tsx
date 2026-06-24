import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronRight, BookOpen, HelpCircle, FileText, Search, X, ArrowLeft, Layers } from "lucide-react";
import { useGetCategories, useGetCategory, useSearchCategories } from "@workspace/api-client-react";
import type { Category } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const MODULE_ICONS: Record<string, string> = {
  "mecanique": "⚙️", "hydraulique": "💧", "pneumatique": "💨",
  "lubrification": "🛢️", "outillage": "🔧", "metrologie": "📐",
  "diagnostic": "🔍", "industrie-lourde": "🏭",
};
const MODULE_COLORS: Record<string, string> = {
  "mecanique": "#2563EB", "hydraulique": "#0EA5E9", "pneumatique": "#6366F1",
  "lubrification": "#F59E0B", "outillage": "#EF4444", "metrologie": "#10B981",
  "diagnostic": "#8B5CF6", "industrie-lourde": "#D97706",
};

export default function Apprendre() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [, navigate] = useLocation();

  const { data: rootCategories, isLoading: loadingRoot } = useGetCategories({}, {
    query: { enabled: selectedCategoryId === null }
  });

  const { data: selectedCategory, isLoading: loadingSelected } = useGetCategory(selectedCategoryId!, {
    query: { enabled: selectedCategoryId !== null, queryKey: ["/api/categories", selectedCategoryId] }
  });

  const { data: searchResults } = useSearchCategories({ q: searchQuery }, {
    query: { enabled: searchQuery.length > 2 }
  });

  const displayCategories = selectedCategoryId ? selectedCategory?.children : rootCategories;
  const breadcrumb = selectedCategory?.breadcrumb ?? [];
  const isLoading = selectedCategoryId ? loadingSelected : loadingRoot;

  const handleCategoryClick = (cat: Category) => {
    if (cat.childrenCount > 0) {
      setSelectedCategoryId(cat.id);
    } else if (cat.hasSheet) {
      navigate(`/apprendre/fiche/${cat.id}`);
    }
  };

  const goUp = () => {
    if (selectedCategory?.parentId) {
      setSelectedCategoryId(selectedCategory.parentId);
    } else {
      setSelectedCategoryId(null);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-8 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-500/20 border border-blue-500/30 rounded flex items-center justify-center">
          <BookOpen size={16} className="text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">APPRENDRE</h1>
          <p className="text-xs text-muted-foreground font-mono">BASE DE CONNAISSANCES TECHNIQUES</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          data-testid="input-search-categories"
          type="search"
          placeholder="Rechercher une pièce, un composant..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-secondary border border-border rounded py-2 pl-8 pr-8 text-sm focus:outline-none focus:border-primary/50 font-mono placeholder:text-muted-foreground"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Search Results */}
      {searchQuery.length > 2 && searchResults && (
        <div className="bg-card border border-border rounded overflow-hidden">
          <div className="px-3 py-2 border-b border-border text-xs text-muted-foreground font-mono">
            {searchResults.length} résultats pour "{searchQuery}"
          </div>
          {searchResults.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground text-center">Aucun résultat trouvé</div>
          ) : (
            <div className="divide-y divide-border">
              {searchResults.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setSearchQuery(""); handleCategoryClick(cat); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-secondary transition-colors text-left"
                >
                  <span className="text-sm">{cat.name}</span>
                  {cat.hasSheet && <FileText size={12} className="text-blue-400 ml-auto" />}
                  {cat.childrenCount > 0 && <span className="text-xs text-muted-foreground ml-auto font-mono">{cat.childrenCount} sous-cat.</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Breadcrumb */}
      {selectedCategoryId && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
          <button onClick={() => setSelectedCategoryId(null)} className="hover:text-blue-400 transition-colors">Accueil</button>
          {breadcrumb.map((b) => (
            <span key={b.id} className="flex items-center gap-1.5">
              <ChevronRight size={10} />
              <button onClick={() => setSelectedCategoryId(b.id)} className="hover:text-blue-400 transition-colors">{b.name}</button>
            </span>
          ))}
          {selectedCategory && (
            <span className="flex items-center gap-1.5">
              <ChevronRight size={10} />
              <span className="text-blue-400 font-medium">{selectedCategory.name}</span>
            </span>
          )}
        </div>
      )}

      {/* Back button */}
      {selectedCategoryId && (
        <button
          data-testid="button-back-category"
          onClick={goUp}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} />
          Retour
        </button>
      )}

      {/* Current category info */}
      {selectedCategory && (
        <div className="bg-card border border-blue-500/20 rounded p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-blue-400">{selectedCategory.name}</div>
              {selectedCategory.description && (
                <div className="text-xs text-muted-foreground mt-0.5">{selectedCategory.description}</div>
              )}
            </div>
            <div className="flex gap-3 text-right">
              <div className="text-xs text-muted-foreground text-right">
                <div className="font-mono text-foreground text-sm">{selectedCategory.questionCount}</div>
                questions
              </div>
              {selectedCategory.hasSheet && (
                <Link href={`/apprendre/fiche/${selectedCategory.id}`}>
                  <button data-testid="button-voir-fiche" className="flex items-center gap-1.5 bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs px-2.5 py-1.5 rounded hover:bg-blue-500/30 transition-colors">
                    <FileText size={12} />
                    Fiche
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Category Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[0,1,2,3,4,5].map(i => <Skeleton key={i} className="h-24 rounded" />)}
        </div>
      ) : displayCategories && displayCategories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayCategories.map((cat) => {
            const color = cat.color ?? MODULE_COLORS[cat.slug] ?? "#2563EB";
            return (
              <button
                key={cat.id}
                data-testid={`card-category-${cat.id}`}
                onClick={() => handleCategoryClick(cat)}
                className="text-left bg-card border border-border rounded p-4 hover:border-blue-500/40 transition-all hover:bg-blue-500/5 group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="text-sm font-semibold group-hover:text-blue-400 transition-colors">{cat.name}</div>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {cat.hasSheet && <FileText size={12} className="text-blue-400" />}
                    {cat.childrenCount > 0 ? <ChevronRight size={14} className="text-muted-foreground" /> : null}
                  </div>
                </div>
                {cat.description && (
                  <div className="text-[11px] text-muted-foreground mb-2 line-clamp-1">{cat.description}</div>
                )}
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
                  {cat.childrenCount > 0 && (
                    <span className="flex items-center gap-1"><Layers size={10} />{cat.childrenCount} sous-catégories</span>
                  )}
                  {cat.questionCount > 0 && (
                    <span className="flex items-center gap-1"><HelpCircle size={10} />{cat.questionCount} questions</span>
                  )}
                  {cat.hasSheet && (
                    <span className="flex items-center gap-1 text-blue-400"><FileText size={10} />Fiche disponible</span>
                  )}
                </div>
                <div className="mt-2.5 h-0.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full w-0 group-hover:w-full transition-all duration-500" style={{ backgroundColor: color }} />
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Layers size={32} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">Aucune sous-catégorie disponible</div>
          {selectedCategory?.hasSheet && (
            <Link href={`/apprendre/fiche/${selectedCategory.id}`}>
              <button className="mt-4 bg-blue-500/20 border border-blue-500/30 text-blue-400 text-sm px-4 py-2 rounded hover:bg-blue-500/30 transition-colors">
                Voir la fiche technique
              </button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
