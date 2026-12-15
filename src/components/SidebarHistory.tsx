'use client';

import { useEffect, useState } from 'react';
import { RecipePayload } from '@/types/recipe';
import { Plus, Eye, Trash2 } from 'lucide-react';

interface SidebarHistoryProps {
  onSelectRecipe: (recipe: RecipePayload) => void;
  selectedTitle?: string;
  onNewChat: () => void;
}

export default function SidebarHistory({ onSelectRecipe, selectedTitle, onNewChat }: SidebarHistoryProps) {
  const [history, setHistory] = useState<RecipePayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/history');
      if (!res.ok) throw new Error('Failed to load history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this recipe?')) return;
    
    try {
      const res = await fetch(`/api/recipe/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete recipe');
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete recipe');
    }
  };

  const handleView = (e: React.MouseEvent, item: RecipePayload) => {
    e.stopPropagation();
    onSelectRecipe(item);
  };

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-border bg-card/50 backdrop-blur-sm md:fixed md:left-0 md:top-0 md:z-40">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Recipe History</h2>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {history.length}
        </span>
      </div>

      <div className="border-b border-border p-3">
        <button
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </button>
      </div>

      {error && (
        <div className="mx-4 mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground">
          No recipes yet. Generate your first recipe to see it here.
        </div>
      ) : (
        <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
          {history.map((item) => (
            <div
              key={item.id}
              className={`
                group relative flex flex-col gap-1 rounded-lg px-4 py-3 transition-all duration-200
                hover:bg-accent hover:shadow-sm
                ${selectedTitle === item.title ? 'bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20' : 'text-foreground'}
              `}
            >
              <button
                onClick={() => onSelectRecipe(item)}
                className="w-full text-left"
              >
                <span className="truncate text-sm font-medium leading-snug block pr-16">{item.title}</span>
                <span className="text-xs text-muted-foreground">
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                </span>
              </button>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={(e) => handleView(e, item)}
                  className="rounded-md p-1.5 hover:bg-background"
                  title="View recipe"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => handleDelete(e, item.id)}
                  className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                  title="Delete recipe"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </nav>
      )}
    </aside>
  );
}